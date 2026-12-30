import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { rateLimited } from '@/core/errors';

/** Đăng nhập: tối đa `limit` yêu cầu mỗi 15 phút cho một IP (mục 6.3 điểm 4). */
export const loginRateLimit = (limit: number): RequestHandler =>
  rateLimit({
    windowMs: 15 * 60_000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    // TRUST_PROXY do người cài đặt quyết định; không in cảnh báo vì header do client tự gửi.
    validate: { xForwardedForHeader: false, trustProxy: false },
    handler: (_req, _res, next) => next(rateLimited()),
  });

/**
 * Đọc và xuất tệp Excel danh mục: tối đa 30 lượt mỗi 15 phút cho một TÀI KHOẢN (nhiều đơn vị có thể chung IP).
 * Gắn sau kiểm quyền, nên luôn có req.auth. Mỗi lần gọi tạo một bộ đếm riêng.
 */
export const gioiHanTepExcel = (): RequestHandler =>
  rateLimit({
    windowMs: 15 * 60_000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => `tk:${req.auth!.nguoi.taiKhoanId}`,
    validate: { xForwardedForHeader: false, trustProxy: false },
    handler: (_req, _res, next) => next(rateLimited()),
  });
