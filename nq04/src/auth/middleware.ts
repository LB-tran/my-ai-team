// Middleware xác thực, phân quyền, chống giả mạo yêu cầu cho Express 5 (ARCHITECTURE.md mục 6.3, 6.4).
//
// Thứ tự gắn:
//   kiemHost → cookieParser() → [route đăng nhập: giới hạn tần suất → express.json() → verifyLoginRequest]
//   → authenticate → csrfProtection → enforcePasswordChange → express.json() → route (requireAuth / requirePermission)
// authenticate và csrfProtection chỉ đọc header, nên đặt trước bộ đọc thân: người lạ không bắt máy chủ đọc thân lớn được.
import type { Request, RequestHandler } from 'express';
import { AppError, csrfInvalid, forbidden, passwordChangeRequired, unauthenticated } from '@/core/errors';
import { coMotTrongCacQuyen } from '@/core/permissions';
import type { QuyenHan } from '@/core/permissions';
import type { Db } from '@/services/giao-dich';
import type { CauHinhXacThuc, NguCanhXacThuc } from './context';
import { CSRF_HEADER, csrfKhop } from './csrf';
import { COOKIE_PHIEN, kiemTraPhien, xoaCookiePhien } from './session';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Có giá trị khi yêu cầu mang phiên hợp lệ (do `authenticate` gắn). */
      auth?: NguCanhXacThuc;
      /** Chế độ Internet: nguồn duy nhất được gửi lệnh ghi, `https://<Host>` với Host đã qua ALLOWED_HOSTS (do `kiemHost` gắn). */
      nguonInternet?: string;
    }
  }
}

const PHUONG_THUC_DOC = new Set(['GET', 'HEAD', 'OPTIONS']);

/** IP của yêu cầu; phụ thuộc `app.set('trust proxy', env.TRUST_PROXY)`. */
export const ipCua = (req: Request): string | null => req.ip ?? null;

/** Ngữ cảnh của yêu cầu đã đăng nhập; chưa đăng nhập thì ném 401. Dùng trong controller. */
export function layAuth(req: Request): NguCanhXacThuc {
  if (!req.auth) throw unauthenticated();
  return req.auth;
}

export const requireAuth: RequestHandler = (req, _res, next) => next(req.auth ? undefined : unauthenticated());

/** Đã đăng nhập và có ÍT NHẤT MỘT trong các quyền hạn. */
export function requirePermission(...quyenHan: [QuyenHan, ...QuyenHan[]]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) return next(unauthenticated());
    return next(coMotTrongCacQuyen(req.auth.nguoi.quyen, quyenHan) ? undefined : forbidden());
  };
}

/**
 * Cùng nguồn: so với Host của chính yêu cầu, vì máy trong mạng nội bộ vào bằng nhiều địa chỉ.
 * Proxy đứng trước (nếu có) phải giữ nguyên header Host.
 * Chế độ Internet (mục 22.2): bên ngoài luôn là https, không dựa req.protocol vì có đường hầm không gửi X-Forwarded-Proto.
 */
function cungNguon(req: Request): boolean {
  const origin = req.get('origin');
  if (origin !== undefined) {
    const host = req.get('host');
    if (!host || origin.toLowerCase() !== (req.nguonInternet ?? `${req.protocol}://${host}`).toLowerCase()) return false;
  }
  const site = req.get('sec-fetch-site');
  return site === undefined || site === 'same-origin';
}

/** Cho mọi yêu cầu thay đổi dữ liệu, trừ đăng nhập (dùng `verifyLoginRequest`). */
export const csrfProtection: RequestHandler = (req, _res, next) => {
  if (PHUONG_THUC_DOC.has(req.method)) return next();
  if (!req.auth) return next(unauthenticated());
  return next(cungNguon(req) && csrfKhop(req.auth.csrfToken, req.get(CSRF_HEADER)) ? undefined : csrfInvalid());
};

/** Cho `POST /api/auth/login`: chưa có phiên nên không có CSRF token; biểu mẫu HTML chéo trang không gửi được JSON. */
export const verifyLoginRequest: RequestHandler = (req, _res, next) =>
  next(req.is('application/json') && cungNguon(req) ? undefined : csrfInvalid());

const DUOC_GOI_KHI_PHAI_DOI = new Set([
  '/api/auth/me',
  '/api/auth/logout',
  '/api/auth/change-password',
  '/api/auth/hoat-dong',
  '/api/he-thong/trang-thai',
]);

/**
 * Còn `phaiDoiMatKhau` thì chặn mọi API ngoài danh sách trên. So cả baseUrl nên gắn ở `/api` hay ở gốc đều đúng;
 * không phân biệt hoa thường và bỏ "/" cuối như cách định tuyến của Express. Đường dẫn lạ thì bị chặn.
 */
export const enforcePasswordChange: RequestHandler = (req, _res, next) => {
  if (!req.auth?.toi.phaiDoiMatKhau) return next();
  const duongDan = `${req.baseUrl}${req.path}`.toLowerCase().replace(/\/+$/, '');
  return next(DUOC_GOI_KHI_PHAI_DOI.has(duongDan) ? undefined : passwordChangeRequired());
};

/** Các middleware cần CSDL hoặc cấu hình. */
export function taoMiddlewareXacThuc(db: Db, cauHinh: CauHinhXacThuc) {
  const hostChoPhep = new Set(cauHinh.ALLOWED_HOSTS);

  /** ALLOWED_HOSTS ghi "ten-may" thì nhận mọi cổng; ghi "ten-may:3004" thì chỉ nhận đúng cổng đó. */
  const kiemHost: RequestHandler = (req, _res, next) => {
    // Chế độ Internet mà danh sách trống thì không nhận Host nào (máy chủ vốn đã từ chối khởi động).
    if (hostChoPhep.size === 0 && !cauHinh.CHAY_TREN_INTERNET) return next();
    const host = (req.get('host') ?? '').toLowerCase();
    if (hostChoPhep.has(host) || hostChoPhep.has(host.replace(/:\d+$/, ''))) {
      if (cauHinh.CHAY_TREN_INTERNET) req.nguonInternet = `https://${host}`;
      return next();
    }
    return next(new AppError('VALIDATION_ERROR', 'Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.'));
  };

  /** Đọc cookie, nạp lại tài khoản từ CSDL, gắn `req.auth`. Không chặn: việc chặn là của requireAuth. */
  const authenticate: RequestHandler = async (req, res, next) => {
    req.auth = undefined;
    const token: unknown = req.cookies?.[COOKIE_PHIEN];
    if (token !== undefined) {
      const auth = await kiemTraPhien(db, cauHinh, token, ipCua(req));
      if (auth) req.auth = auth;
      else xoaCookiePhien(req, res, cauHinh);
    }
    next();
  };

  return { kiemHost, authenticate, requireAuth, requirePermission, csrfProtection, verifyLoginRequest, enforcePasswordChange };
}
