import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { rateLimited } from '@/core/errors';

export type LimitOptions = { windowMs: number; limit: number };
export type RateLimitOptions = { login?: Partial<LimitOptions>; general?: Partial<LimitOptions> };

const DEFAULT_LOGIN: LimitOptions = { windowMs: 15 * 60_000, limit: 20 };
const DEFAULT_GENERAL: LimitOptions = { windowMs: 60_000, limit: 600 };

function make(o: LimitOptions, skipSuccessful = false): RequestHandler {
  return rateLimit({
    windowMs: o.windowMs,
    limit: o.limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: skipSuccessful,
    // Lỗi chuẩn mục 7.1 (429 RATE_LIMITED) qua errorHandler.
    handler: (_req, _res, next) => next(rateLimited()),
  });
}

/** Giới hạn đăng nhập theo IP (chỉ tính các lần không thành công). */
export const loginRateLimit = (o: Partial<LimitOptions> = {}): RequestHandler => make({ ...DEFAULT_LOGIN, ...o }, true);
export const generalRateLimit = (o: Partial<LimitOptions> = {}): RequestHandler => make({ ...DEFAULT_GENERAL, ...o });
