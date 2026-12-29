// Giao diện tĩnh từ dist/client và trả index.html cho đường dẫn của SPA (chép từ hệ thống cũ).
import type { Socket } from 'node:net';
import path from 'node:path';
import express from 'express';
import type { Express, Request, Response } from 'express';
import { isClientAbort } from './client-abort';

const MOT_NAM = 31_536_000;
// Số yêu cầu tệp tĩnh nối ống tối đa được hoãn trên một kết nối; vượt thì đóng kết nối.
const HOAN_TOI_DA = 16;
const dangHoan = new WeakMap<Socket, number>();

/** Đường dẫn thuộc /api không bao giờ mở tệp. */
const laApi = (p: string): boolean => /^\/api(?:\/|$)/i.test(p);

export function ganGiaoDien(app: Express, thuMuc: string): void {
  const trangChu = path.join(thuMuc, 'index.html');
  // Yêu cầu nối ống: chỉ mở tệp khi phản hồi của chính nó đã tới lượt giữ kết nối.
  app.use((req: Request, res: Response, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || laApi(req.path) || res.socket) return next();
    const sock = req.socket;
    if (sock.destroyed) return undefined;
    const n = (dangHoan.get(sock) ?? 0) + 1;
    if (n > HOAN_TOI_DA) {
      sock.destroy();
      return undefined;
    }
    dangHoan.set(sock, n);
    res.once('socket', () => {
      dangHoan.set(sock, Math.max(0, (dangHoan.get(sock) ?? 1) - 1));
      next();
    });
    return undefined;
  });

  const tinh = express.static(thuMuc, {
    index: false,
    redirect: false,
    fallthrough: true,
    setHeaders(res, tep) {
      if (tep.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
      // Tệp trong assets/ có mã băm trong tên.
      else if (tep.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', `public, max-age=${MOT_NAM}, immutable`);
      } else res.setHeader('Cache-Control', 'public, max-age=3600');
    },
  });
  app.use((req: Request, res: Response, next) => (laApi(req.path) ? next() : tinh(req, res, next)));

  app.use((req: Request, res: Response, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || laApi(req.path) || path.extname(req.path) !== '') return next();
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(trangChu, (err?: NodeJS.ErrnoException & { status?: number }) => {
      if (!err || isClientAbort(err, req, res)) return;
      if (res.headersSent) return next(err);
      // Range/tiền điều kiện sai của client → 400; thiếu hoặc không đọc được index.html → 500.
      const loiClient = err.code !== 'ENOENT' && typeof err.status === 'number' && err.status >= 400 && err.status <= 499;
      return next(loiClient ? err : new Error(`Không phục vụ được index.html (${err.code ?? 'lỗi không rõ'})`));
    });
  });
}
