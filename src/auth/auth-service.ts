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

// ---------------------------------------------------------------------------------------------
// Khóa tài khoản — quyết định 26 (SEC-005): GIỮ CHỖ lượt thử nguyên tử TRƯỚC khi xác minh mật khẩu.
//
// Mỗi bước là MỘT lệnh UPDATE có điều kiện (PostgreSQL khóa dòng và đánh giá lại WHERE trên phiên bản
// dòng mới nhất), nên không có kiểu đọc-rồi-ghi và không cần khóa trong bộ nhớ tiến trình:
//   (R) giữ chỗ : WHERE chưa khóa AND failedLoginCount < MAX            SET failedLoginCount += 1
//   (L) khóa    : WHERE chưa khóa AND failedLoginCount >= MAX           SET lockedUntil = now+T, failedLoginCount = 0
//   (S) đúng    : WHERE chưa khóa [AND isActive]                        SET failedLoginCount = 0, lockedUntil = null …
//   (H) tự phục hồi: WHERE chưa khóa AND failedLoginCount >= MAX AND updatedAt < now − STALE  SET như (L)
// "chưa khóa" = lockedUntil IS NULL OR lockedUntil <= now.
//
// Bất biến: chỉ yêu cầu giữ được chỗ (R thành công) mới được xác minh mật khẩu với kết quả được dùng.
// Bộ đếm chỉ tăng qua (R), chỉ giảm về 0 qua (L)/(H) — đồng thời đặt khóa — hoặc qua (S) — chỉ khi có
// lần xác minh ĐÚNG. Vì (R) yêu cầu bộ đếm < MAX, trong một chu kỳ không có lần xác minh đúng thì tối đa
// MAX lần (R) thành công; khi bộ đếm chạm MAX, mọi (R) sau đó thất bại cho tới khi (L)/(H) đặt khóa rồi
// khóa hết hạn. Do đó số lần xác minh mang kết quả giữa hai lần mở khóa ≤ MAX với mọi cách đan xen.
// ---------------------------------------------------------------------------------------------

/** Lượt giữ chỗ "treo" (tiến trình dừng giữa chừng) lâu hơn ngưỡng này thì được coi là kẹt. */
const STALE_RESERVATION_MS = 2 * 60_000;
/** id không bao giờ khớp (cuid không rỗng) — dùng cho lệnh ghi rỗng giữ số vòng CSDL đồng nhất (INFO-17). */
const NO_ROW_ID = '';

const notLocked = (now: Date): Prisma.UserWhereInput => ({ OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }] });
const lockData = (now: Date) => ({ failedLoginCount: 0, lockedUntil: new Date(now.getTime() + env.LOGIN_LOCK_MINUTES * 60_000) });

/** (R) Giữ chỗ một lượt thử. true = được phép xác minh mật khẩu. */
async function reserveAttempt(userId: string): Promise<boolean> {
  const now = new Date();
  const r = await prisma.user.updateMany({
    where: { id: userId, failedLoginCount: { lt: env.LOGIN_MAX_FAILURES }, ...notLocked(now) },
    data: { failedLoginCount: { increment: 1 } },
  });
  return r.count === 1;
}

/** (L) Sau lần xác minh SAI: khóa nếu bộ đếm đã chạm ngưỡng. true = chính lần này kích hoạt khóa. */
async function lockIfThresholdReached(userId: string): Promise<boolean> {
  const now = new Date();
  const r = await prisma.user.updateMany({
    where: { id: userId, failedLoginCount: { gte: env.LOGIN_MAX_FAILURES }, ...notLocked(now) },
    data: lockData(now),
  });
  return r.count === 1;
}

/**
 * (H) Khi không giữ được chỗ: nếu bộ đếm chạm ngưỡng mà không có khóa và không có lượt giữ chỗ nào trong
 * STALE_RESERVATION_MS (tức không còn yêu cầu nào đang xác minh) → đặt khóa có thời hạn như bình thường,
 * để tài khoản không kẹt vĩnh viễn. Điều kiện `updatedAt` tránh khóa nhầm khi các lượt hợp lệ còn đang chạy.
 */
async function healStuckCounter(userId: string): Promise<void> {
  const now = new Date();
  await prisma.user.updateMany({
    where: {
      id: userId,
      failedLoginCount: { gte: env.LOGIN_MAX_FAILURES },
      updatedAt: { lt: new Date(now.getTime() - STALE_RESERVATION_MS) },
      ...notLocked(now),
    },
    data: lockData(now),
  });
}

/** Lệnh ghi không khớp dòng nào — để mọi nhánh thất bại có cùng số vòng CSDL (INFO-17). */
async function noopWrite(): Promise<void> {
  await prisma.user.updateMany({ where: { id: NO_ROW_ID }, data: { failedLoginCount: 0 } });
}

class LostRaceError extends Error {}

/**
 * Đăng nhập. Mọi thất bại (sai tài khoản, sai mật khẩu, bị khóa, bị vô hiệu, đơn vị ngừng) đều ném
 * INVALID_CREDENTIALS giống hệt nhau; lý do thật chỉ ghi vào AuditLog.
 * Mọi nhánh: 1 lần đọc người dùng, 2 lệnh ghi có điều kiện, ĐÚNG 1 lần verify argon2, 1 bản ghi nhật ký.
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
  /** Xác minh giả: chạy đúng một lần argon2, kết quả bị bỏ. */
  const dummyVerify = async (): Promise<void> => {
    await verifyPassword(await dummyHash(), password);
  };

  const wellFormed = username.length > 0 && username.length <= 50 && password.length > 0 && password.length <= PASSWORD_MAX_LENGTH * 2;
  const user = wellFormed
    ? await prisma.user.findUnique({ where: { username }, include: { unit: { select: { id: true, code: true, name: true, isActive: true } } } })
    : null;

  // Các nhánh không đủ điều kiện: KHÔNG giữ chỗ, không cộng bộ đếm (13.16), xác minh giả một lần.
  if (!user || !user.isActive || (user.role === 'UNIT_USER' && (!user.unit || !user.unit.isActive))) {
    await noopWrite();
    await dummyVerify();
    await noopWrite();
    if (!user) return fail(wellFormed ? 'UNKNOWN_USER' : 'MALFORMED', null);
    if (!user.isActive) return fail('INACTIVE', user.id);
    return fail(user.unit ? 'UNIT_INACTIVE' : 'NO_UNIT', user.id);
  }

  if (!(await reserveAttempt(user.id))) {
    // Đang khóa hoặc đã hết lượt trong chu kỳ: không có lần xác minh nào mang kết quả.
    await dummyVerify();
    await healStuckCounter(user.id);
    return fail('LOCKED', user.id);
  }

  if (!(await verifyPassword(user.passwordHash, password))) {
    const lockedNow = await lockIfThresholdReached(user.id);
    return fail('BAD_PASSWORD', user.id, lockedNow ? { locked: true } : {});
  }

  const newHash = needsRehash(user.passwordHash) ? await hashPassword(password) : null;
  let session: Awaited<ReturnType<typeof createSession>>;
  try {
    session = await prisma.$transaction(async (tx) => {
      const now = new Date();
      // (S) Chỉ ghi nhận thành công khi HIỆN không bị khóa: không xóa khóa vừa được các yêu cầu sai song song đặt.
      const r = await tx.user.updateMany({
        where: { id: user.id, isActive: true, ...notLocked(now) },
        data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: now, ...(newHash ? { passwordHash: newHash } : {}) },
      });
      if (r.count !== 1) throw new LostRaceError();
      const s = await createSession(user.id, m, tx);
      await writeAudit(tx, {
        action: 'auth.login.success',
        actor: { userId: user.id, username: user.username, role: user.role, unitId: user.unitId, ip: m.ip, userAgent: m.userAgent },
        entityType: 'Session',
        entityId: s.sessionId,
      });
      return s;
    });
  } catch (e) {
    if (e instanceof LostRaceError) return fail('LOCKED', user.id);
    throw e;
  }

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

/**
 * Đổi mật khẩu của chính mình. Lỗi → VALIDATION_ERROR với details theo trường
 * (không dùng 401 để client không bị đẩy về trang đăng nhập).
 *
 * Thứ tự (quyết định 26, 13.15): giữ chỗ → xác minh currentPassword → (đúng) đặt lại bộ đếm có điều kiện
 * "hiện không bị khóa" → kiểm chính sách newPassword → ghi mật khẩu mới (compare-and-set "chưa bị khóa").
 *  - Không giữ được chỗ → lỗi "tạm khóa" tại currentPassword, KHÔNG xác minh, bất kể mật khẩu đúng hay sai.
 *  - Sai → nếu chạm ngưỡng thì khóa và thu hồi MỌI phiên (kể cả phiên hiện tại).
 *  - Đúng nhưng đã bị khóa bởi yêu cầu song song → lỗi "tạm khóa", không đổi mật khẩu.
 *  - Lỗi ở newPassword chỉ xuất hiện với yêu cầu đã giữ được chỗ (nằm trong ngưỡng), và không tính là lần sai.
 * Thất bại không ghi nhật ký (giữ danh sách mã hành động mục 8).
 * Thành công: bỏ cờ mustChangePassword, thu hồi mọi phiên KHÁC phiên hiện tại.
 */
export async function changePassword(auth: AuthContext, input: ChangePasswordInput): Promise<void> {
  const actor: Actor = auth.actor;
  const user = await prisma.user.findUnique({ where: { id: actor.userId } });
  if (!user || !user.isActive) throw notFound();

  const lockedError = () => validationError([{ path: 'currentPassword', message: LOCKED_CHANGE_MESSAGE }], LOCKED_CHANGE_MESSAGE);
  const current = typeof input.currentPassword === 'string' ? input.currentPassword : '';
  const next = typeof input.newPassword === 'string' ? input.newPassword : '';

  if (!(await reserveAttempt(user.id))) {
    await healStuckCounter(user.id);
    throw lockedError();
  }

  if (!(await verifyPassword(user.passwordHash, current))) {
    if (await lockIfThresholdReached(user.id)) await revokeUserSessions(user.id);
    throw validationError([{ path: 'currentPassword', message: 'Mật khẩu hiện tại không đúng.' }], 'Mật khẩu hiện tại không đúng.');
  }

  // Đúng: đặt lại bộ đếm TRƯỚC khi kiểm chính sách để người dùng hợp lệ gõ mật khẩu mới chưa đạt
  // nhiều lần không tự khóa mình. Không thỏa "hiện không bị khóa" → các yêu cầu sai song song đã khóa.
  const reset = await prisma.user.updateMany({
    where: { id: user.id, isActive: true, ...notLocked(new Date()) },
    data: { failedLoginCount: 0, lockedUntil: null },
  });
  if (reset.count !== 1) throw lockedError();

  const issues: ValidationIssue[] = validatePasswordPolicy(next, { username: user.username }).map((i) => ({ path: 'newPassword', message: i.message }));
  if (issues.length === 0 && (next === current || (await verifyPassword(user.passwordHash, next)))) {
    issues.push({ path: 'newPassword', message: 'Mật khẩu mới phải khác mật khẩu hiện tại.' });
  }
  if (issues.length > 0) throw validationError(issues, issues[0]?.message);

  const newHash = await hashPassword(next);
  await prisma.$transaction(async (tx) => {
    const now = new Date();
    const r = await tx.user.updateMany({
      where: { id: user.id, isActive: true, ...notLocked(now) },
      data: { passwordHash: newHash, mustChangePassword: false, passwordChangedAt: now, failedLoginCount: 0, lockedUntil: null },
    });
    if (r.count === 0) throw lockedError();
    const revoked = await revokeUserSessions(user.id, { exceptSessionId: auth.sessionId, db: tx });
    await writeAudit(tx, { action: 'auth.password.change', actor, entityType: 'User', entityId: user.id, detail: { revokedSessions: revoked } });
  });
}
