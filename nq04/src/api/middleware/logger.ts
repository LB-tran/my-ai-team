import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';
import { pino, stdSerializers } from 'pino';
import type { DestinationStream, Logger } from 'pino';
import { pinoHttp } from 'pino-http';

const CHE = '[REDACTED]';

const REDACT = [
  'req.headers.cookie',
  'req.headers.authorization',
  'req.headers["x-csrf-token"]',
  'res.headers["set-cookie"]',
  'password',
  'matKhau',
  'matKhauHienTai',
  'matKhauMoi',
  'matKhauTam',
  'token',
  'csrfToken',
  '*.matKhau',
  '*.matKhauHienTai',
  '*.matKhauMoi',
  '*.matKhauTam',
  '*.matKhauBam',
  '*.token',
  '*.tokenBam',
  '*.csrfToken',
];

/** Bỏ query và che token phiếu giao nằm trong đường dẫn. */
export const cheDuongDan = (url: string): string =>
  url.split('?')[0]!.replace(/(phieu-giao\/+)[^/]+/gi, `$1${CHE}`);

// Thông báo lỗi của Prisma có thể chép lại tham số truy vấn (bản băm, csrfToken): chỉ ghi tên, mã, ngăn xếp.
function gonLoi(err: unknown): unknown {
  if (!(err instanceof Error)) return { type: typeof err };
  if (!err.name.startsWith('Prisma')) return stdSerializers.err(err);
  return {
    type: err.name,
    code: (err as Error & { code?: unknown }).code,
    stack: err.stack?.split('\n').filter((d) => /^\s+at /.test(d)).join('\n'),
  };
}

export function createLogger(level = 'info', dich?: DestinationStream): Logger {
  return pino({ level, redact: { paths: REDACT, censor: CHE }, serializers: { err: gonLoi } }, dich);
}

/** Chỉ ghi phương thức, đường dẫn, mã trạng thái, thời gian, IP. Không ghi header hay thân. */
export function requestLogger(logger: Logger): RequestHandler {
  return pinoHttp({
    logger,
    wrapSerializers: false,
    genReqId: (_req, res) => {
      const id = randomUUID();
      res.setHeader('X-Request-Id', id);
      return id;
    },
    customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'),
    serializers: {
      req: (req: { id?: unknown; method?: string; originalUrl?: string; url?: string; ip?: string }) => ({
        id: req.id,
        method: req.method,
        url: cheDuongDan(req.originalUrl ?? req.url ?? ''),
        ip: req.ip,
      }),
      res: (res: { statusCode?: number }) => ({ statusCode: res.statusCode }),
      err: gonLoi,
    },
  });
}
