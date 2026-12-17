import { existsSync } from 'node:fs';
import type { Socket } from 'node:net';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import type { Express, Request, Response } from 'express';
import type { Logger } from 'pino';
import { authenticate, csrfProtection, enforcePasswordChange, requireJsonBody, verifyLoginRequest } from '@/auth/middleware';
import { loginHandler } from '@/controllers/auth-controller';
import { loginBody } from '@/models/schemas/auth';
import { validate } from '@/models/schemas/validate';
import { env } from '@/models/env';
import { isClientAbort } from './middleware/client-abort';
import { apiNotFound, errorHandler } from './middleware/error-handler';
import { createLogger, requestLogger } from './middleware/logger';
import { generalRateLimit, loginRateLimit } from './middleware/rate-limit';
import type { RateLimitOptions } from './middleware/rate-limit';
import { noStore, securityHeaders } from './middleware/security';
import { createApiRouter } from './routes';

export type AppOptions = {
  /** Ghi đè ngưỡng giới hạn tần suất (dùng cho kiểm thử). */
  rateLimit?: RateLimitOptions;
  /** false = tắt log HTTP (kiểm thử). Mặc định true. */
  logging?: boolean;
  /** Thư mục SPA đã build. Mặc định `dist/client` tính từ thư mục làm việc. */
  staticDir?: string;
  logger?: Logger;
};

const ONE_YEAR = 31_536_000;
/** Số yêu cầu tệp tĩnh nối ống tối đa được hoãn trên một kết nối (13.34); vượt thì đóng kết nối. */
const MAX_DEFERRED_PER_CONNECTION = 16;
const deferredPerConnection = new WeakMap<Socket, number>();

/**
 * Đường dẫn thuộc /api (không phân biệt hoa thường). MỘT phép thử dùng chung cho bộ hoãn, phần phục vụ tệp tĩnh và
 * fallback SPA (13.34): yêu cầu như thế không bao giờ mở tệp, mà đi tiếp tới phần xử lý /api. Nhờ vậy mọi yêu cầu có
 * thể mở tệp đều đã qua bộ hoãn — kể cả `/api/../assets/x` mà `send` sẽ chuẩn hóa thành tệp thật.
 */
const isApiPath = (p: string): boolean => /^\/api(?:\/|$)/i.test(p);

function mountSpa(app: Express, dir: string): void {
  const indexFile = path.join(dir, 'index.html');
  // INFO-20 (13.34): với yêu cầu nối ống (pipelining), phản hồi còn xếp hàng chưa có socket (`res.socket === null`).
  // Chỉ mở tệp khi phản hồi của CHÍNH nó đã tới lượt giữ kết nối; nếu kết nối đóng trước thì không bao giờ mở tệp
  // (không rò mô tả tệp). Số yêu cầu bị hoãn trên MỘT kết nối bị giới hạn (WeakMap theo socket, không giữ tham chiếu
  // mạnh, không gắn listener lên socket); vượt ngưỡng thì đóng kết nối. Không ảnh hưởng /api và method khác.
  app.use((req: Request, res: Response, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || isApiPath(req.path) || res.socket) return next();
    const sock = req.socket;
    // Kết nối đã bị đóng (kể cả các yêu cầu còn lại của cùng khối dữ liệu đang phân tích): không làm gì thêm.
    if (sock.destroyed) return undefined;
    const n = (deferredPerConnection.get(sock) ?? 0) + 1;
    if (n > MAX_DEFERRED_PER_CONNECTION) {
      sock.destroy();
      return undefined;
    }
    deferredPerConnection.set(sock, n);
    res.once('socket', () => {
      deferredPerConnection.set(sock, Math.max(0, (deferredPerConnection.get(sock) ?? 1) - 1));
      next();
    });
    return undefined;
  });
  const serveStatic = express.static(dir, {
    index: false,
    fallthrough: true,
    setHeaders(res, filePath) {
      if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
      else if (filePath.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', `public, max-age=${ONE_YEAR}, immutable`);
      else res.setHeader('Cache-Control', 'public, max-age=3600');
    },
  });
  // /api không bao giờ được phục vụ như tệp tĩnh (kể cả sau khi `send` chuẩn hóa `..`/`%2F`): chuyển thẳng tới /api.
  app.use((req: Request, res: Response, next) => (isApiPath(req.path) ? next() : serveStatic(req, res, next)));
  // Fallback cho router phía client: chỉ với GET/HEAD, không thuộc /api, không phải tệp có đuôi.
  app.use((req: Request, res: Response, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || isApiPath(req.path) || path.extname(req.path) !== '') return next();
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(indexFile, (err?: NodeJS.ErrnoException & { status?: number }) => {
      if (!err) return;
      // Client đã ngắt kết nối thật (13.30/13.32): không còn ai để trả lời → im lặng, không log từ warn trở lên.
      if (isClientAbort(err, req, res)) return;
      // Header đã gửi mà vẫn lỗi (không phải client hủy): chuyển cho errorHandler — ghi log rồi đóng kết nối, không để treo.
      if (res.headersSent) return next(err);
      // Tiền điều kiện/Range của client (4xx) → 400 chung (13.14). ENOENT của sendFile cũng mang status 404 nhưng là lỗi máy chủ.
      const clientError = err.code !== 'ENOENT' && typeof err.status === 'number' && err.status >= 400 && err.status <= 499;
      // Còn lại (thiếu/không đọc được index.html: ENOENT, EACCES, EISDIR, ETIMEDOUT hệ tệp, mã lạ…) → 500 + log error (13.27).
      return next(clientError ? err : new Error(`Không phục vụ được index.html (${err.code ?? 'lỗi không rõ'})`));
    });
  });
}

export function createApp(options: AppOptions = {}): Express {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);
  app.disable('x-powered-by');

  const logger = options.logger ?? createLogger(options.logging ?? true);
  app.use(requestLogger(logger));
  app.use(securityHeaders());
  app.use('/api', noStore);

  app.get('/api/healthz', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const staticDir = options.staticDir ?? path.resolve(process.cwd(), 'dist', 'client');
  if (existsSync(path.join(staticDir, 'index.html'))) mountSpa(app, staticDir);

  app.use('/api', generalRateLimit(options.rateLimit?.general));
  app.use(cookieParser());
  app.use(express.json({ limit: '200kb' }));
  app.use('/api', authenticate, requireJsonBody);

  // Đăng nhập: chưa có phiên nên không có CSRF token — dùng verifyLoginRequest (đặt TRƯỚC csrfProtection).
  app.post('/api/auth/login', loginRateLimit(options.rateLimit?.login), verifyLoginRequest, validate({ body: loginBody }), loginHandler);

  app.use('/api', csrfProtection, enforcePasswordChange(), createApiRouter());
  app.use('/api', apiNotFound);
  // Ngoài /api: không khớp tệp tĩnh/SPA → 404 văn bản thuần (không dùng trang lỗi mặc định).
  app.use((_req, res) => {
    res.status(404).type('text/plain; charset=utf-8').send('Không tìm thấy.');
  });
  app.use(errorHandler);
  return app;
}
