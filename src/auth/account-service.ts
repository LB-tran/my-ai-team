/**
 * Quản lý tài khoản (quyền `user.manage`) — ARCHITECTURE.md mục 7.3 "Người dùng", 8.1, 8.2.
 */
import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import type { CreateUserResult, Paginated, PageQuery, Role, User } from '@/core/domain';
import { ROLES, USERNAME_PATTERN, normalizePage } from '@/core/domain';
import { escapeLike } from '@/core/like';
import { conflict, fieldError, forbidden, notFound, validationError } from '@/core/errors';
import { can, roleRequiresUnit } from '@/core/permissions';
import { diffFields, writeAudit } from '@/services/audit-service';
import { toUserDto, userDtoInclude, withUniqueGuard } from '@/services/mappers';
import type { Actor } from './context';
import { normalizeUsername } from './auth-service';
import { generateTemporaryPassword, hashPassword } from './password';
import { revokeUserSessions } from './session';

type Tx = Prisma.TransactionClient;

/** Khóa advisory dùng tuần tự hóa các thay đổi có thể làm mất ADMIN cuối cùng. */
const ADMIN_GUARD_LOCK_KEY = 0x0b_c0_ad_01;

function assertManager(actor: Actor): void {
  // Phòng thủ chiều sâu: middleware đã kiểm tra, service kiểm tra lại.
  if (!can(actor.role, 'user.manage')) throw forbidden();
}

/** Chuẩn hóa chuỗi tùy chọn: trim, rỗng → null. */
function opt(v: string | null | undefined): string | null | undefined {
  if (v === undefined) return undefined;
  if (v === null) return null;
  const t = v.trim();
  return t === '' ? null : t;
}

async function assertActiveUnit(tx: Tx, unitId: string): Promise<void> {
  const unit = await tx.unit.findUnique({ where: { id: unitId }, select: { isActive: true } });
  if (!unit) throw fieldError('unitId', 'Đơn vị không tồn tại.');
  if (!unit.isActive) throw fieldError('unitId', 'Đơn vị đã ngừng hoạt động.');
}

// ---------- Đọc ----------

export type UserFilter = PageQuery & { search?: string; role?: Role; unitId?: string; isActive?: boolean };

export async function listUsers(filter: UserFilter, actor: Actor): Promise<Paginated<User>> {
  assertManager(actor);
  const { page, pageSize, skip, take } = normalizePage(filter);
  // Quyết định 13.20: so khớp theo nghĩa đen — escape \\, %, _ trước khi đưa vào LIKE.
  const rawSearch = filter.search?.trim();
  const search = rawSearch ? escapeLike(rawSearch) : undefined;
  const where: Prisma.UserWhereInput = {
    ...(filter.role ? { role: filter.role } : {}),
    ...(filter.unitId ? { unitId: filter.unitId } : {}),
    ...(filter.isActive !== undefined ? { isActive: filter.isActive } : {}),
    ...(search
      ? {
          OR: [
            { username: { contains: search, mode: 'insensitive' } },
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
  const [total, rows] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, include: userDtoInclude, orderBy: [{ username: 'asc' }], skip, take }),
  ]);
  const now = Date.now();
  return { data: rows.map((u) => toUserDto(u, now)), meta: { page, pageSize, total } };
}

export async function getUser(id: string, actor: Actor): Promise<User> {
  assertManager(actor);
  const u = await prisma.user.findUnique({ where: { id }, include: userDtoInclude });
  if (!u) throw notFound('Không tìm thấy người dùng.');
  return toUserDto(u);
}

// ---------- Tạo ----------

export type CreateUserInput = {
  username: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  position?: string | null;
  role: Role;
  unitId?: string | null;
};

/** Tạo người dùng với mật khẩu tạm (trả bản rõ DUY NHẤT một lần, không ghi vào log). */
export async function createUser(input: CreateUserInput, actor: Actor): Promise<CreateUserResult> {
  assertManager(actor);
  const username = normalizeUsername(input.username ?? '');
  if (!USERNAME_PATTERN.test(username)) {
    throw fieldError('username', 'Tên đăng nhập 3–50 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm, gạch ngang, gạch dưới.');
  }
  if (!(ROLES as readonly string[]).includes(input.role)) throw fieldError('role', 'Vai trò không hợp lệ.');
  const fullName = input.fullName?.trim() ?? '';
  if (!fullName) throw fieldError('fullName', 'Họ tên là bắt buộc.');
  const unitId = opt(input.unitId) ?? null;
  if (roleRequiresUnit(input.role) && !unitId) throw fieldError('unitId', 'Cán bộ đơn vị phải gắn với một đơn vị.');
  if (!roleRequiresUnit(input.role) && unitId) throw fieldError('unitId', 'Chỉ tài khoản cán bộ đơn vị mới gắn đơn vị.');

  const temporaryPassword = generateTemporaryPassword(username);
  const passwordHash = await hashPassword(temporaryPassword);

  const user = await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        if (unitId) await assertActiveUnit(tx, unitId);
        const u = await tx.user.create({
          data: {
            username,
            passwordHash,
            fullName,
            email: opt(input.email) ?? null,
            phone: opt(input.phone) ?? null,
            position: opt(input.position) ?? null,
            role: input.role,
            unitId,
            mustChangePassword: true,
          },
          include: userDtoInclude,
        });
        await writeAudit(tx, {
          action: 'user.create',
          actor,
          entityType: 'User',
          entityId: u.id,
          detail: { username, fullName, role: input.role, unitId },
        });
        return u;
      }),
    'Tên đăng nhập đã tồn tại.',
  );
  return { user: toUserDto(user), temporaryPassword };
}

// ---------- Sửa ----------

export type UpdateUserInput = {
  fullName?: string;
  email?: string | null;
  phone?: string | null;
  position?: string | null;
  role?: Role;
  unitId?: string | null;
  isActive?: boolean;
};

/**
 * Quy tắc: không tự vô hiệu/đổi vai trò/đổi đơn vị của chính mình; không làm mất ADMIN hoạt động cuối cùng;
 * vai trò ↔ đơn vị nhất quán; đổi vai trò/đơn vị/vô hiệu → thu hồi mọi phiên của người đó.
 */
export async function updateUser(id: string, input: UpdateUserInput, actor: Actor): Promise<User> {
  assertManager(actor);
  if (input.role !== undefined && !(ROLES as readonly string[]).includes(input.role)) throw fieldError('role', 'Vai trò không hợp lệ.');
  if (input.fullName !== undefined && input.fullName.trim() === '') throw fieldError('fullName', 'Họ tên là bắt buộc.');

  const updated = await prisma.$transaction(async (tx) => {
    // Tuần tự hóa mọi cập nhật người dùng có thể ảnh hưởng ADMIN (2 admin hạ quyền nhau đồng thời).
    await tx.$queryRaw`SELECT 1 AS ok FROM (SELECT pg_advisory_xact_lock(${ADMIN_GUARD_LOCK_KEY}::bigint)) AS l`;
    const before = await tx.user.findUnique({ where: { id } });
    if (!before) throw notFound('Không tìm thấy người dùng.');

    const isSelf = before.id === actor.userId;
    const newRole: Role = input.role ?? before.role;
    const newActive = input.isActive ?? before.isActive;
    if (isSelf && input.isActive === false) throw validationError([{ path: 'isActive', message: 'Không thể tự vô hiệu hóa tài khoản của mình.' }], 'Không thể tự vô hiệu hóa tài khoản của mình.');
    if (isSelf && newRole !== before.role) throw validationError([{ path: 'role', message: 'Không thể tự thay đổi vai trò của mình.' }], 'Không thể tự thay đổi vai trò của mình.');

    // Vai trò ↔ đơn vị
    let newUnitId: string | null;
    if (roleRequiresUnit(newRole)) {
      newUnitId = input.unitId === undefined ? before.unitId : opt(input.unitId) ?? null;
      if (!newUnitId) throw fieldError('unitId', 'Cán bộ đơn vị phải gắn với một đơn vị.');
      if (newUnitId !== before.unitId) await assertActiveUnit(tx, newUnitId);
    } else {
      if (input.unitId) throw fieldError('unitId', 'Chỉ tài khoản cán bộ đơn vị mới gắn đơn vị.');
      newUnitId = null;
    }
    if (isSelf && newUnitId !== before.unitId) throw fieldError('unitId', 'Không thể tự thay đổi đơn vị của mình.');

    // ADMIN hoạt động cuối cùng
    const losesAdmin = before.role === 'ADMIN' && before.isActive && (newRole !== 'ADMIN' || !newActive);
    if (losesAdmin) {
      const others = await tx.user.count({ where: { role: 'ADMIN', isActive: true, id: { not: before.id } } });
      if (others === 0) throw conflict('Không thể vô hiệu hóa hoặc hạ quyền quản trị viên hoạt động cuối cùng.');
    }

    const data: Prisma.UserUncheckedUpdateInput = {};
    if (input.fullName !== undefined) data.fullName = input.fullName.trim();
    if (input.email !== undefined) data.email = opt(input.email) ?? null;
    if (input.phone !== undefined) data.phone = opt(input.phone) ?? null;
    if (input.position !== undefined) data.position = opt(input.position) ?? null;
    if (newRole !== before.role) data.role = newRole;
    if (newUnitId !== before.unitId) data.unitId = newUnitId;
    if (newActive !== before.isActive) data.isActive = newActive;

    const after = await tx.user.update({ where: { id }, data, include: userDtoInclude });
    const changes = diffFields(before as unknown as Record<string, unknown>, after as unknown as Record<string, unknown>, [
      'fullName',
      'email',
      'phone',
      'position',
      'role',
      'unitId',
      'isActive',
    ]);

    const mustRevoke = newRole !== before.role || newUnitId !== before.unitId || (before.isActive && !newActive);
    const revoked = mustRevoke ? await revokeUserSessions(id, { db: tx }) : 0;

    if (Object.keys(changes).length > 0) {
      await writeAudit(tx, { action: 'user.update', actor, entityType: 'User', entityId: id, detail: { changes, revokedSessions: revoked } });
    }
    return after;
  });
  return toUserDto(updated);
}

/** Đặt lại mật khẩu: sinh mật khẩu tạm, buộc đổi, mở khóa, thu hồi mọi phiên. */
export async function resetPassword(id: string, actor: Actor): Promise<{ temporaryPassword: string }> {
  assertManager(actor);
  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, username: true } });
  if (!target) throw notFound('Không tìm thấy người dùng.');
  const temporaryPassword = generateTemporaryPassword(target.username);
  const passwordHash = await hashPassword(temporaryPassword);
  await prisma.$transaction(async (tx) => {
    const r = await tx.user.updateMany({
      where: { id },
      data: { passwordHash, mustChangePassword: true, failedLoginCount: 0, lockedUntil: null, passwordChangedAt: new Date() },
    });
    if (r.count === 0) throw notFound('Không tìm thấy người dùng.');
    const revoked = await revokeUserSessions(id, { db: tx });
    await writeAudit(tx, { action: 'user.reset_password', actor, entityType: 'User', entityId: id, detail: { username: target.username, revokedSessions: revoked } });
  });
  return { temporaryPassword };
}

/** Mở khóa tài khoản bị khóa do nhập sai mật khẩu. */
export async function unlockUser(id: string, actor: Actor): Promise<User> {
  assertManager(actor);
  const u = await prisma.$transaction(async (tx) => {
    const before = await tx.user.findUnique({ where: { id }, select: { lockedUntil: true, failedLoginCount: true } });
    if (!before) throw notFound('Không tìm thấy người dùng.');
    const after = await tx.user.update({ where: { id }, data: { failedLoginCount: 0, lockedUntil: null }, include: userDtoInclude });
    await writeAudit(tx, {
      action: 'user.unlock',
      actor,
      entityType: 'User',
      entityId: id,
      detail: { wasLocked: !!before.lockedUntil && before.lockedUntil.getTime() > Date.now(), failedLoginCount: before.failedLoginCount },
    });
    return after;
  });
  return toUserDto(u);
}
