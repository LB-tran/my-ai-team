/**
 * Kiểu ngữ cảnh người thực hiện (actor) dùng cho mọi service.
 * Tách khỏi middleware.ts để service không phải phụ thuộc Express.
 */
import type { Role, SessionUser } from '@/core/domain';

/** Ai đang thao tác + thông tin mạng để ghi nhật ký. */
export type Actor = {
  userId: string;
  username: string;
  role: Role;
  unitId: string | null;
  ip: string | null;
  userAgent: string | null;
};

/** Thông tin mạng của request khi chưa có người dùng (vd đăng nhập). */
export type RequestMeta = { ip: string | null; userAgent: string | null };

/** Được gắn vào `req.auth` bởi middleware `authenticate`. */
export type AuthContext = {
  user: SessionUser;
  sessionId: string;
  csrfToken: string;
  actor: Actor;
};

export const MAX_IP_LENGTH = 64;
export const MAX_USER_AGENT_LENGTH = 400;

export function normalizeMeta(ip: string | null | undefined, userAgent: string | null | undefined): RequestMeta {
  return {
    ip: ip ? ip.slice(0, MAX_IP_LENGTH) : null,
    userAgent: userAgent ? userAgent.slice(0, MAX_USER_AGENT_LENGTH) : null,
  };
}
