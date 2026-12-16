/**
 * Phiên đăng nhập — ARCHITECTURE.md mục 8.2.
 * - Token 32 byte CSPRNG chỉ nằm trong cookie; CSDL chỉ lưu SHA-256 (lộ CSDL không dùng lại được phiên).
 * - Hết hạn nhàn rỗi (lastSeenAt + SESSION_IDLE_MINUTES) và tuyệt đối (expiresAt).
 * - lastSeenAt chỉ được ghi khi đã cũ hơn ngưỡng tiết chế → không ghi CSDL mỗi request.
 */
import { createHash, randomBytes } from 'node:crypto';
import type { CookieOptions, Response } from 'express';
import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import { env } from '@/models/env';
import { permissionsOf } from '@/core/permissions';
import type { SessionUser } from '@/core/domain';
import { generateCsrfToken } from './csrf';
import type { AuthContext, RequestMeta } from './context';
import { normalizeMeta } from './context';

export const SESSION_COOKIE = 'bnc_sid';
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

type Db = Prisma.TransactionClient | typeof prisma;

const idleMs = (): number => env.SESSION_IDLE_MINUTES * 60_000;
const absoluteMs = (): number => env.SESSION_ABSOLUTE_HOURS * 3_600_000;
/** Ngưỡng ghi lastSeenAt: tối đa 60 giây, và không quá 1/10 thời gian nhàn rỗi. */
const touchThrottleMs = (): number => Math.min(60_000, Math.floor(idleMs() / 10));

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function generateSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export type CreatedSession = { token: string; csrfToken: string; sessionId: string; expiresAt: Date };

/** Tạo phiên mới (đăng nhập luôn tạo phiên mới — chống session fixation). */
export async function createSession(userId: string, meta: RequestMeta, db: Db = prisma): Promise<CreatedSession> {
  const token = generateSessionToken();
  const csrfToken = generateCsrfToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + absoluteMs());
  const m = normalizeMeta(meta.ip, meta.userAgent);
  // Dọn phiên đã hết hạn/thu hồi của chính người dùng để bảng không phình.
  await db.session.deleteMany({
    where: {
      userId,
      OR: [{ expiresAt: { lt: now } }, { revokedAt: { not: null } }, { lastSeenAt: { lt: new Date(now.getTime() - idleMs()) } }],
    },
  });
  const s = await db.session.create({
    data: { tokenHash: hashSessionToken(token), csrfToken, userId, ip: m.ip, userAgent: m.userAgent, createdAt: now, lastSeenAt: now, expiresAt },
    select: { id: true },
  });
  return { token, csrfToken, sessionId: s.id, expiresAt };
}

const userInclude = { unit: { select: { id: true, code: true, name: true, isActive: true } } } as const;

export function toSessionUser(u: {
  id: string;
  username: string;
  fullName: string;
  role: SessionUser['role'];
  mustChangePassword: boolean;
  unit: { id: string; code: string; name: string } | null;
}): SessionUser {
  return {
    id: u.id,
    username: u.username,
    fullName: u.fullName,
    role: u.role,
    unit: u.unit ? { id: u.unit.id, code: u.unit.code, name: u.unit.name } : null,
    mustChangePassword: u.mustChangePassword,
    permissions: permissionsOf(u.role),
  };
}

/**
 * Kiểm tra token cookie; trả AuthContext (người dùng nạp lại từ CSDL) hoặc null.
 * Không ném lỗi với token sai định dạng/hết hạn.
 */
export async function validateSession(token: string | null | undefined, meta: RequestMeta): Promise<AuthContext | null> {
  if (typeof token !== 'string' || !TOKEN_RE.test(token)) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: { include: userInclude } },
  });
  if (!session) return null;
  const now = Date.now();
  if (session.revokedAt || session.expiresAt.getTime() <= now || session.lastSeenAt.getTime() + idleMs() <= now) {
    return null;
  }
  const u = session.user;
  // Tài khoản bị vô hiệu, hoặc cán bộ đơn vị mà đơn vị đã ngừng hoạt động (quyết định 13.16)
  // → thu hồi phiên ngay ở request này. Không sửa dữ liệu tài khoản.
  if (!u.isActive || (u.role === 'UNIT_USER' && (!u.unit || !u.unit.isActive))) {
    await revokeSession(session.id);
    return null;
  }

  if (now - session.lastSeenAt.getTime() >= touchThrottleMs()) {
    // updateMany có điều kiện: nhiều request song song chỉ một request thực sự ghi.
    await prisma.session.updateMany({
      where: { id: session.id, revokedAt: null, lastSeenAt: { lt: new Date(now - touchThrottleMs() + 1) } },
      data: { lastSeenAt: new Date(now) },
    });
  }

  const m = normalizeMeta(meta.ip, meta.userAgent);
  return {
    user: toSessionUser(u),
    sessionId: session.id,
    csrfToken: session.csrfToken,
    actor: { userId: u.id, username: u.username, role: u.role, unitId: u.unitId, ip: m.ip, userAgent: m.userAgent },
  };
}

export async function revokeSession(sessionId: string, db: Db = prisma): Promise<void> {
  await db.session.updateMany({ where: { id: sessionId, revokedAt: null }, data: { revokedAt: new Date() } });
}

/** Thu hồi mọi phiên còn hiệu lực của người dùng (trừ `exceptSessionId` nếu có). Trả số phiên bị thu hồi. */
export async function revokeUserSessions(userId: string, opts: { exceptSessionId?: string; db?: Db } = {}): Promise<number> {
  const db = opts.db ?? prisma;
  const r = await db.session.updateMany({
    where: { userId, revokedAt: null, ...(opts.exceptSessionId ? { id: { not: opts.exceptSessionId } } : {}) },
    data: { revokedAt: new Date() },
  });
  return r.count;
}

/** Xóa phiên đã hết hạn/thu hồi quá `olderThanHours` giờ (dùng cho tác vụ dọn dẹp định kỳ). */
export async function purgeExpiredSessions(olderThanHours = 24): Promise<number> {
  const cutoff = new Date(Date.now() - olderThanHours * 3_600_000);
  const r = await prisma.session.deleteMany({
    where: { OR: [{ expiresAt: { lt: cutoff } }, { revokedAt: { lt: cutoff } }, { lastSeenAt: { lt: new Date(cutoff.getTime() - idleMs()) } }] },
  });
  return r.count;
}

// ---------- Cookie ----------

export function sessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'strict',
    path: '/',
    maxAge: absoluteMs(),
  };
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
}

export function clearSessionCookie(res: Response): void {
  const { maxAge: _ignored, ...opts } = sessionCookieOptions();
  res.clearCookie(SESSION_COOKIE, opts);
}
