/**
 * Middleware xác thực/phân quyền cho Express 5 — ARCHITECTURE.md mục 8.2, 8.3, 8.5, 8.6.
 *
 * Thứ tự gắn khuyến nghị (xem báo cáo bàn giao):
 *   cookieParser() → express.json() → authenticate → [route đăng nhập: verifyLoginRequest]
 *   → csrfProtection → enforcePasswordChange → routes (requireAuth / requirePermission)
 */
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { env } from '@/models/env';
import { csrfInvalid, forbidden, passwordChangeRequired, unauthenticated } from '@/core/errors';
import { canAny } from '@/core/permissions';
import type { Permission } from '@/core/permissions';
import type { Actor, AuthContext, RequestMeta } from './context';
import { normalizeMeta } from './context';
import { CSRF_HEADER, csrfTokensEqual } from './csrf';
import { SESSION_COOKIE, clearSessionCookie, validateSession } from './session';

export type { Actor, AuthContext, RequestMeta } from './context';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Có giá trị khi request mang phiên hợp lệ (gắn bởi `authenticate`). */
      auth?: AuthContext;
    }
  }
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** ip/userAgent của request (ip phụ thuộc `app.set('trust proxy', env.TRUST_PROXY)`). */
export function requestMeta(req: Request): RequestMeta {
  const ua = req.get('user-agent');
  return normalizeMeta(req.ip ?? req.socket?.remoteAddress ?? null, ua ?? null);
}

/** Actor của request đã xác thực; ném 401 nếu chưa đăng nhập. Dùng trong controller. */
export function getActor(req: Request): Actor {
  if (!req.auth) throw unauthenticated();
  return req.auth.actor;
}

/** Lấy AuthContext; ném 401 nếu chưa đăng nhập. */
export function getAuth(req: Request): AuthContext {
  if (!req.auth) throw unauthenticated();
  return req.auth;
}

function readCookie(req: Request, name: string): string | undefined {
  const parsed = (req as Request & { cookies?: Record<string, unknown> }).cookies;
  if (parsed && typeof parsed[name] === 'string') return parsed[name] as string;
  // Dự phòng khi chưa gắn cookie-parser.
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

/**
 * Đọc cookie `bnc_sid`, kiểm tra phiên, NẠP LẠI người dùng từ CSDL và gắn `req.auth`.
 * Không có/không hợp lệ → để trống `req.auth` (và xóa cookie hỏng); việc chặn do requireAuth.
 */
export const authenticate: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    req.auth = undefined;
    const token = readCookie(req, SESSION_COOKIE);
    if (token) {
      const auth = await validateSession(token, requestMeta(req));
      if (auth) req.auth = auth;
      else clearSessionCookie(res);
    }
    next();
  } catch (err) {
    next(err);
  }
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  next(req.auth ? undefined : unauthenticated());
};

/** Yêu cầu đăng nhập và có ÍT NHẤT MỘT trong các quyền (vd `report.read.all` hoặc `report.read.own`). */
export function requirePermission(...permissions: Permission[]): RequestHandler {
  if (permissions.length === 0) throw new Error('requirePermission cần ít nhất một quyền');
  return (req, _res, next) => {
    if (!req.auth) return next(unauthenticated());
    // Vai trò lấy từ CSDL (authenticate), không bao giờ từ client.
    return next(canAny(req.auth.user.role, permissions) ? undefined : forbidden());
  };
}

/** Yêu cầu có ĐỦ mọi quyền trong danh sách. */
export function requireAllPermissions(...permissions: Permission[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) return next(unauthenticated());
    return next(permissions.every((p) => canAny(req.auth!.user.role, [p])) ? undefined : forbidden());
  };
}

/** Lý do phép kiểm tra nguồn gốc từ chối (quyết định 44). */
type OriginRejectReason = 'origin-not-allowed' | 'cross-site';

/**
 * Kiểm tra nguồn gốc yêu cầu (quyết định 43); trả `null` nếu cho phép, ngược lại trả lý do:
 * - `Origin` (nếu có) phải bằng đúng một phần tử của `env.APP_ORIGINS` — so sánh chuỗi chính xác,
 *   không chuẩn hóa, không khớp tiền tố/hậu tố → sai: `'origin-not-allowed'`.
 * - `Sec-Fetch-Site` (nếu có) chỉ chấp nhận `same-origin`/`none`; `cross-site` và mọi giá trị khác
 *   luôn bị chặn → `'cross-site'`. Ngoại lệ `same-site`: chỉ khi danh sách có ĐÚNG MỘT origin
 *   (cấu hình triển khai thật) và `Origin` có mặt, thuộc danh sách. Danh sách hơn một origin
 *   (bản thử Codespaces) → `same-site` luôn bị chặn, bất kể `Origin` (quyết định 45(b), INFO-24).
 * Origin được kiểm trước: Origin lạ luôn cho lý do `'origin-not-allowed'`.
 */
function originRejection(req: Request): OriginRejectReason | null {
  const origin = req.get('origin');
  const originListed = origin !== undefined && env.APP_ORIGINS.includes(origin);
  if (origin !== undefined && !originListed) return 'origin-not-allowed';
  // Trình duyệt hiện đại gửi Sec-Fetch-Site; chặn yêu cầu chéo trang rõ ràng.
  const site = req.get('sec-fetch-site');
  if (site !== undefined && site !== 'same-origin' && site !== 'none') {
    // 'same-site' chỉ được qua khi danh sách có đúng một origin và Origin có mặt, khớp chính xác
    // (vd dev Vite proxy). Với hơn một origin, trang ở Codespace khác là cùng site (app.github.dev
    // không thuộc danh sách hậu tố công khai) và Origin có thể bị viết lại → luôn chặn (quyết định 45(b)).
    const sameSiteException = site === 'same-site' && env.APP_ORIGINS.length === 1 && originListed;
    if (!sameSiteException) return 'cross-site';
  }
  return null;
}

const ORIGIN_REJECT_MESSAGE = 'Từ chối yêu cầu: không qua kiểm tra nguồn gốc';
const LOG_ORIGIN_MAX = 200;
const LOG_SEC_FETCH_SITE_MAX = 40;

/** Phần tối thiểu của bộ ghi log pino mà pino-http gắn vào `req.log`. */
type WarnLogger = { warn: (obj: Record<string, unknown>, msg: string) => void };

/**
 * Ghi MỘT dòng warn chẩn đoán qua bộ ghi log của chính yêu cầu (quyết định 44).
 * Chỉ ba trường có cấu trúc; giá trị của client không nối vào thông điệp; không ghi cookie/token/thân.
 * Không có `req.log` (middleware gọi trực tiếp trong test) → bỏ qua. Lỗi khi ghi log không được
 * làm đổi phản hồi nên bị nuốt.
 */
function logOriginRejection(req: Request, reason: OriginRejectReason): void {
  const log = (req as { log?: Partial<WarnLogger> }).log;
  if (typeof log?.warn !== 'function') return;
  const origin = req.get('origin');
  const site = req.get('sec-fetch-site');
  try {
    log.warn(
      {
        origin: origin === undefined ? null : origin.slice(0, LOG_ORIGIN_MAX),
        secFetchSite: site === undefined ? null : site.slice(0, LOG_SEC_FETCH_SITE_MAX),
        reason,
      },
      ORIGIN_REJECT_MESSAGE,
    );
  } catch {
    // Bỏ qua: log chẩn đoán không được ảnh hưởng tới kết quả xử lý yêu cầu.
  }
}

/** `true` nếu qua kiểm tra nguồn gốc; nếu không, ghi log chẩn đoán (quyết định 44) và trả `false`. */
function originAllowed(req: Request): boolean {
  const reason = originRejection(req);
  if (reason === null) return true;
  logOriginRejection(req, reason);
  return false;
}

/**
 * CSRF cho mọi method thay đổi dữ liệu: bắt buộc header `X-CSRF-Token` khớp token của phiên
 * (so sánh thời gian hằng) và Origin (nếu có) bằng đúng một phần tử của APP_ORIGINS (quyết định 43).
 * Không gắn cho `POST /auth/login` (dùng `verifyLoginRequest`).
 */
export const csrfProtection: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();
  if (!req.auth) return next(unauthenticated());
  if (!originAllowed(req)) return next(csrfInvalid());
  const provided = req.get(CSRF_HEADER);
  return next(csrfTokensEqual(req.auth.csrfToken, provided) ? undefined : csrfInvalid());
};

/**
 * Bảo vệ `POST /auth/login` (chưa có phiên nên không có CSRF token): bắt buộc
 * `Content-Type: application/json` (form HTML chéo trang không gửi được) và Origin (nếu có)
 * bằng đúng một phần tử của APP_ORIGINS (quyết định 43).
 */
export const verifyLoginRequest: RequestHandler = (req, _res, next) => {
  if (!req.is('application/json')) return next(csrfInvalid());
  if (!originAllowed(req)) return next(csrfInvalid());
  return next();
};

/**
 * Yêu cầu có Content-Type JSON cho method thay đổi dữ liệu KHI request có thân (mục 7.1).
 * Request không có thân (vd POST /logout) được cho qua.
 */
export const requireJsonBody: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();
  const hasBody = req.headers['transfer-encoding'] !== undefined || Number(req.headers['content-length'] ?? 0) > 0;
  if (hasBody && !req.is('application/json')) return next(csrfInvalid('Yêu cầu phải có Content-Type: application/json.'));
  return next();
};

const PASSWORD_CHANGE_ALLOWED_DEFAULT = ['/api/auth/me', '/api/auth/logout', '/api/auth/change-password'];

/**
 * Khi `mustChangePassword`, mọi API trừ danh sách cho phép trả 403 PASSWORD_CHANGE_REQUIRED (mục 8.5).
 * So khớp trên đường dẫn đầy đủ (baseUrl + path), không phân biệt hoa thường, bỏ "/" cuối —
 * khớp cách định tuyến mặc định của Express. Đường dẫn mã hóa lạ (%xx) không khớp → bị chặn (đóng mặc định).
 */
export function enforcePasswordChange(options: { allow?: string[] } = {}): RequestHandler {
  const allow = new Set((options.allow ?? PASSWORD_CHANGE_ALLOWED_DEFAULT).map((p) => p.toLowerCase().replace(/\/+$/, '')));
  return (req, _res, next) => {
    if (!req.auth?.user.mustChangePassword) return next();
    const path = `${req.baseUrl}${req.path}`.toLowerCase().replace(/\/+$/, '');
    return next(allow.has(path) ? undefined : passwordChangeRequired());
  };
}
