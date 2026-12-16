/**
 * Đăng nhập / đăng xuất / đổi mật khẩu — ARCHITECTURE.md mục 8.1, 8.2, 8.4.
 */
import { randomBytes } from 'node:crypto';
import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import { env } from '@/models/env';
import type { AuthPayload } from '@/core/domain';
import { PASSWORD_MAX_LENGTH, USERNAME_PATTERN } from '@/core/domain';
import { invalidCredentials, validationError, notFound } from '@/core/errors';
import type { ValidationIssue } from '@/core/errors';
import { writeAudit, recordAudit } from '@/services/audit-service';
import type { Actor, AuthContext, RequestMeta } from './context';
import { normalizeMeta } from './context';
import { hashPassword, needsRehash, validatePasswordPolicy, verifyPassword } from './password';
import { createSession, revokeSession, revokeUserSessions, toSessionUser } from './session';

type Db = Prisma.TransactionClient | typeof prisma;

/**
 * Hash giả để luôn chạy verify kể cả khi không có tài khoản → thời gian xử lý đồng nhất,
 * không dò được tên đăng nhập tồn tại qua thời gian phản hồi. Tạo một lần, lười.
 */
let dummyHashPromise: Promise<string> | null = null;
function dummyHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword(randomBytes(24).toString('base64url')).catch((e: unknown) => {
      dummyHashPromise = null;
      throw e;
    });
  }
  return dummyHashPromise;
}
/** Gọi khi khởi động server để lần đăng nhập đầu tiên không chậm hơn bình thường. */
export async function warmUpAuth(): Promise<void> {
  await dummyHash();
}

/** Chuẩn hóa tên đăng nhập: NFC, bỏ khoảng trắng 2 đầu, chữ thường. */
export function normalizeUsername(username: string): string {
  return username.normalize('NFC').trim().toLowerCase();
}

export type LoginInput = { username: string; password: string };
export type LoginResult = { token: string; auth: AuthPayload; sessionId: string; expiresAt: Date };

/**
 * Tăng bộ đếm sai và khóa khi đạt ngưỡng. Thao tác nguyên tử ở CSDL (increment) nên an toàn
 * khi nhiều request sai đồng thời. Khi khóa, bộ đếm về 0 để sau hạn khóa người dùng có lại N lần thử.
 * @returns true nếu lần sai này làm tài khoản bị khóa.
 */
async function registerFailure(userId: string, db: Db = prisma): Promise<boolean> {
  const u = await db.user.update({
    where: { id: userId },
    data: { failedLoginCount: { increment: 1 } },
    select: { failedLoginCount: true },
  });
  if (u.failedLoginCount < env.LOGIN_MAX_FAILURES) return false;
  const r = await db.user.updateMany({
    where: { id: userId, failedLoginCount: { gte: env.LOGIN_MAX_FAILURES } },
    data: { failedLoginCount: 0, lockedUntil: new Date(Date.now() + env.LOGIN_LOCK_MINUTES * 60_000) },
  });
  return r.count > 0;
}

/**
 * Đăng nhập. Mọi thất bại (sai tài khoản, sai mật khẩu, bị khóa, bị vô hiệu) đều ném
 * INVALID_CREDENTIALS giống hệt nhau; lý do thật chỉ ghi vào AuditLog.
 * Controller: set cookie bằng `setSessionCookie(res, result.token)` và trả `{ data: result.auth }`.
 */
export async function login(input: LoginInput, meta: RequestMeta): Promise<LoginResult> {
  const m = normalizeMeta(meta.ip, meta.userAgent);
  const username = normalizeUsername(typeof input.username === 'string' ? input.username : '');
  const password = typeof input.password === 'string' ? input.password : '';
  // INFO-14 (quyết định 13.21): chỉ lưu tên đăng nhập đã thử khi đúng dạng tên đăng nhập — tránh lưu
  // mật khẩu người dùng gõ nhầm vào ô tên đăng nhập.
  const attempted = USERNAME_PATTERN.test(username) ? username : null;

  const fail = async (reason: string, userId: string | null, extra: Record<string, unknown> = {}): Promise<never> => {
    await recordAudit({
      action: 'auth.login.failure',
      actor: null,
      actorUsername: attempted,
      entityType: userId ? 'User' : null,
      entityId: userId,
      detail: { reason, ...extra },
      ip: m.ip,
      userAgent: m.userAgent,
    });
    throw invalidCredentials();
  };

  const wellFormed = username.length > 0 && username.length <= 50 && password.length > 0 && password.length <= PASSWORD_MAX_LENGTH * 2;
  const user = wellFormed
    ? await prisma.user.findUnique({ where: { username }, include: { unit: { select: { id: true, code: true, name: true, isActive: true } } } })
    : null;

  // Luôn verify đúng một lần (thật hoặc giả) trước mọi nhánh trả lỗi.
  const ok = user ? await verifyPassword(user.passwordHash, password) : (await verifyPassword(await dummyHash(), password), false);

  if (!user) return fail(wellFormed ? 'UNKNOWN_USER' : 'MALFORMED', null);
  if (!user.isActive) return fail('INACTIVE', user.id);
  // INFO-07 (quyết định 13.16): cán bộ của đơn vị đã ngừng hoạt động không đăng nhập được. Cùng lỗi, cùng
  // một lần verify như mọi nhánh khác; không cộng bộ đếm, không sửa dữ liệu tài khoản.
  if (user.role === 'UNIT_USER' && (!user.unit || !user.unit.isActive)) return fail(user.unit ? 'UNIT_INACTIVE' : 'NO_UNIT', user.id);
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    // Không cộng dồn khi đang khóa (tránh kẻ tấn công kéo dài khóa vô hạn).
    return fail('LOCKED', user.id);
  }
  if (!ok) {
    const lockedNow = await registerFailure(user.id);
    return fail('BAD_PASSWORD', user.id, lockedNow ? { locked: true } : {});
  }

  const newHash = needsRehash(user.passwordHash) ? await hashPassword(password) : null;
  const now = new Date();
  const session = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: now, ...(newHash ? { passwordHash: newHash } : {}) },
    });
    const s = await createSession(user.id, m, tx);
    await writeAudit(tx, {
      action: 'auth.login.success',
      actor: { userId: user.id, username: user.username, role: user.role, unitId: user.unitId, ip: m.ip, userAgent: m.userAgent },
      entityType: 'Session',
      entityId: s.sessionId,
    });
    return s;
  });

  return {
    token: session.token,
    sessionId: session.sessionId,
    expiresAt: session.expiresAt,
    auth: { user: toSessionUser(user), csrfToken: session.csrfToken },
  };
}

/** Đăng xuất: thu hồi phiên hiện tại. Controller gọi thêm `clearSessionCookie(res)` rồi trả 204. */
export async function logout(auth: AuthContext): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await revokeSession(auth.sessionId, tx);
    await writeAudit(tx, { action: 'auth.logout', actor: auth.actor, entityType: 'Session', entityId: auth.sessionId });
  });
}

/** AuthPayload cho `GET /auth/me` (người dùng đã được nạp lại từ CSDL trong `authenticate`). */
export function getAuthPayload(auth: AuthContext): AuthPayload {
  return { user: auth.user, csrfToken: auth.csrfToken };
}

export type ChangePasswordInput = { currentPassword: string; newPassword: string };

/** Thông báo khi tài khoản đang tạm khóa ở endpoint đổi mật khẩu (quyết định 13.15). */
const LOCKED_CHANGE_MESSAGE = 'Tài khoản đang tạm khóa do nhập sai mật khẩu nhiều lần. Vui lòng thử lại sau.';

const isLocked = (lockedUntil: Date | null, now = Date.now()): boolean => !!lockedUntil && lockedUntil.getTime() > now;

/**
 * Đổi mật khẩu của chính mình. Lỗi → VALIDATION_ERROR với details theo trường
 * (không dùng 401 để client không bị đẩy về trang đăng nhập).
 *
 * Chống dò mật khẩu bằng phiên bị đánh cắp (SEC-003, quyết định 13.15):
 *  - Tài khoản đang khóa (`lockedUntil > now`) → từ chối NGAY, không xác minh mật khẩu, không đổi bộ đếm.
 *  - Nhập sai mật khẩu hiện tại được tính vào bộ đếm khóa; lần sai làm KÍCH HOẠT khóa thu hồi MỌI phiên
 *    (kể cả phiên hiện tại) → request kế tiếp nhận 401.
 *  - Bước ghi cuối là compare-and-set "chưa bị khóa": request sai chạy song song vừa kích hoạt khóa
 *    thì request đúng không thể chen vào đổi mật khẩu và xóa trạng thái khóa.
 * Thất bại không ghi nhật ký (giữ danh sách mã hành động mục 8).
 * Thành công: bỏ cờ mustChangePassword, thu hồi mọi phiên KHÁC phiên hiện tại.
 */
export async function changePassword(auth: AuthContext, input: ChangePasswordInput): Promise<void> {
  const actor: Actor = auth.actor;
  const user = await prisma.user.findUnique({ where: { id: actor.userId } });
  if (!user || !user.isActive) throw notFound();

  const lockedError = () => validationError([{ path: 'currentPassword', message: LOCKED_CHANGE_MESSAGE }], LOCKED_CHANGE_MESSAGE);
  if (isLocked(user.lockedUntil)) throw lockedError();

  const current = typeof input.currentPassword === 'string' ? input.currentPassword : '';
  const next = typeof input.newPassword === 'string' ? input.newPassword : '';

  if (!(await verifyPassword(user.passwordHash, current))) {
    const lockedNow = await registerFailure(user.id);
    if (lockedNow) await revokeUserSessions(user.id);
    throw validationError([{ path: 'currentPassword', message: 'Mật khẩu hiện tại không đúng.' }], 'Mật khẩu hiện tại không đúng.');
  }

  const issues: ValidationIssue[] = validatePasswordPolicy(next, { username: user.username }).map((i) => ({ path: 'newPassword', message: i.message }));
  if (issues.length === 0 && (next === current || (await verifyPassword(user.passwordHash, next)))) {
    issues.push({ path: 'newPassword', message: 'Mật khẩu mới phải khác mật khẩu hiện tại.' });
  }
  if (issues.length > 0) throw validationError(issues, issues[0]?.message);

  const newHash = await hashPassword(next);
  await prisma.$transaction(async (tx) => {
    const now = new Date();
    const r = await tx.user.updateMany({
      where: { id: user.id, isActive: true, OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }] },
      data: { passwordHash: newHash, mustChangePassword: false, passwordChangedAt: now, failedLoginCount: 0, lockedUntil: null },
    });
    if (r.count === 0) throw lockedError();
    const revoked = await revokeUserSessions(user.id, { exceptSessionId: auth.sessionId, db: tx });
    await writeAudit(tx, { action: 'auth.password.change', actor, entityType: 'User', entityId: user.id, detail: { revokedSessions: revoked } });
  });
}
