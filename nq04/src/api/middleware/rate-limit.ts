import type { Request, RequestHandler, Response } from 'express';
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
 * Đọc tệp Excel danh mục và xuất tệp: tối đa 30 lượt mỗi 15 phút cho một TÀI KHOẢN (nhiều đơn vị có thể chung IP).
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

/** "Sao lưu ngay": mỗi lượt đọc lại cả kho tệp nên chỉ 6 lượt mỗi giờ cho một tài khoản (mục 21.14 điểm 2). */
export const gioiHanSaoLuu = (): RequestHandler =>
  rateLimit({
    windowMs: 60 * 60_000,
    limit: 6,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => `tk:${req.auth!.nguoi.taiKhoanId}`,
    validate: { xForwardedForHeader: false, trustProxy: false },
    handler: (_req, _res, next) => next(rateLimited('Đã sao lưu quá 6 lượt trong một giờ. Chờ rồi thử lại.')),
  });

export interface ChanXuatTep {
  /** Bộ đếm lượt dùng CHUNG cho mọi tuyến xuất. */
  gioiHan: RequestHandler;
  /** Mỗi tài khoản một tệp đang dựng tại một thời điểm, tính chung mọi tuyến xuất. */
  motLuot: (xuLy: (req: Request, res: Response) => Promise<void>) => RequestHandler;
}

/** Chặn chung của bốn tệp xuất cho Ban (mục 20.10). Tạo MỘT lần cho mỗi ứng dụng. */
export function taoChanXuatTep(): ChanXuatTep {
  const dangDung = new Set<number>();
  return {
    gioiHan: gioiHanTepExcel(),
    motLuot: (xuLy) => async (req, res) => {
      const id = req.auth!.nguoi.taiKhoanId;
      if (dangDung.has(id)) throw rateLimited('Tài khoản này đang xuất một tệp khác. Chờ xong rồi xuất tiếp.');
      dangDung.add(id);
      try {
        await xuLy(req, res);
      } finally {
        dangDung.delete(id);
      }
    },
  };
}
