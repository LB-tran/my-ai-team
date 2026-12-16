import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';
import { pino } from 'pino';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import { env } from '@/models/env';

/** Đường dẫn bị che trong mọi bản ghi log (mục 8.11): cookie, token, mật khẩu. */
export const REDACT_PATHS = [
  'req.headers.cookie',
  'req.headers.authorization',
  'req.headers["x-csrf-token"]',
  'res.headers["set-cookie"]',
  '*.password',
  '*.newPassword',
  '*.currentPassword',
  '*.passwordHash',
  '*.token',
  '*.csrfToken',
  '*.temporaryPassword',
  'password',
  'newPassword',
  'currentPassword',
  'token',
];

export function createLogger(enabled = true): Logger {
  return pino({
    level: enabled ? env.LOG_LEVEL : 'silent',
    redact: { paths: REDACT_PATHS, censor: '[REDACTED]' },
  });
}

/** pino-http: chỉ ghi method, đường dẫn (không query), mã trạng thái, thời gian; KHÔNG ghi thân request. */
export function requestLogger(logger: Logger): RequestHandler {
  return pinoHttp({
    logger,
    genReqId: (_req, res) => {
      const id = randomUUID();
      res.setHeader('X-Request-Id', id);
      return id;
    },
    autoLogging: { ignore: (req) => req.url === '/api/healthz' },
    customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'),
    serializers: {
      req: (req: { id?: unknown; method?: string; url?: string; remoteAddress?: string }) => ({
        id: req.id,
        method: req.method,
        url: typeof req.url === 'string' ? req.url.split('?')[0] : undefined,
        remoteAddress: req.remoteAddress,
      }),
      res: (res: { statusCode?: number }) => ({ statusCode: res.statusCode }),
    },
  });
}
