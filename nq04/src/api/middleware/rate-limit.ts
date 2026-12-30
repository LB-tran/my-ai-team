import type { Request, RequestHandler, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { rateLimited } from '@/core/errors';
import { gioThat } from '@/core/thoi-gian';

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

// ---------- Giới hạn chung khi mở ra Internet (mục 22.3) ----------

const NAM_PHUT = 5 * 60_000;
const BO_QUA: RequestHandler = (_req, _res, next) => next();

const cauQuaNhanh = (conMs: number): string =>
  `Thao tác quá nhanh. Chờ khoảng ${Math.max(1, Math.ceil(conMs / 60_000))} phút rồi thử lại.`;

/** `limit` bằng 0 là tắt. Vượt: 429 kèm Retry-After. Không khai `theo` thì đếm theo địa chỉ mạng. */
function gioiHanChung(vao: {
  windowMs: number;
  limit: number;
  theo?: (req: Request) => string;
  boQua?: (req: Request) => boolean;
  /** Chỉ đếm phản hồi mà hàm này coi là không thành công. */
  chiDemHong?: (res: Response) => boolean;
}): RequestHandler {
  if (vao.limit === 0) return BO_QUA;
  const { theo, boQua, chiDemHong } = vao;
  return rateLimit({
    windowMs: vao.windowMs,
    limit: vao.limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, trustProxy: false },
    ...(theo ? { keyGenerator: theo } : {}),
    ...(boQua ? { skip: boQua } : {}),
    ...(chiDemHong
      ? { skipSuccessfulRequests: true, requestWasSuccessful: (_req: Request, res: Response) => !chiDemHong(res) }
      : {}),
    handler: (req, _res, next) => {
      const luc = (req as Request & { rateLimit?: { resetTime?: Date } }).rateLimit?.resetTime;
      next(rateLimited(cauQuaNhanh(luc ? luc.getTime() - gioThat().getTime() : vao.windowMs)));
    },
  });
}

/** Mọi /api, trước khi xét đăng nhập. */
export const gioiHanApiTheoIp = (limit: number): RequestHandler => gioiHanChung({ windowMs: NAM_PHUT, limit });

const theoTaiKhoan = (req: Request): string => `tk:${req.auth!.nguoi.taiKhoanId}`;

/** Sau khi đã nhận phiên; yêu cầu chưa đăng nhập không tính ở đây. */
export const gioiHanApiTheoTaiKhoan = (limit: number): RequestHandler =>
  gioiHanChung({ windowMs: NAM_PHUT, limit, theo: theoTaiKhoan, boQua: (req) => !req.auth });

/**
 * Sáu đường dẫn tổng hợp dùng chung một bộ đếm (INFO-87). Gắn sau kiểm quyền. Mức 120 không cấu hình được; chỉ tắt
 * cùng với giới hạn theo tài khoản (API_GIOI_HAN_TAI_KHOAN=0).
 */
export const gioiHanTongHop = (gioiHanTaiKhoan: number): RequestHandler =>
  gioiHanChung({ windowMs: NAM_PHUT, limit: gioiHanTaiKhoan === 0 ? 0 : 120, theo: theoTaiKhoan });

/** Chỉ đếm lần đăng nhập bị từ chối (401: sai mật khẩu, đang tạm khóa, tài khoản đã khóa). */
export const gioiHanDangNhapSai = (limit: number): RequestHandler =>
  gioiHanChung({ windowMs: 15 * 60_000, limit, chiDemHong: (res) => res.statusCode === 401 });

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
