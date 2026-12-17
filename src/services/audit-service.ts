/**
 * Nhật ký hệ thống — ARCHITECTURE.md mục 8.11.
 * - Thay đổi nghiệp vụ: truyền `tx` để nhật ký ghi CÙNG transaction (nghiệp vụ rollback thì nhật ký cũng rollback,
 *   và không thể có thay đổi mà không có nhật ký).
 * - `detail` luôn đi qua sanitizeAuditDetail: bỏ mọi khóa nhạy cảm (mật khẩu, token, cookie, hash…).
 */
import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import type { Actor } from '@/auth/context';
import { normalizeMeta } from '@/auth/context';
import type { AuditAction, AuditLog, Paginated, PageQuery } from '@/core/domain';
import { normalizePage } from '@/core/domain';
import { escapeLike } from '@/core/like';

type Db = Prisma.TransactionClient | typeof prisma;

export type AuditEntry = {
  action: AuditAction;
  /** null khi không xác định được người dùng (vd đăng nhập thất bại). */
  actor: Actor | null;
  /** Bắt buộc với sự kiện không có actor để lưu tên đăng nhập đã thử. */
  actorUsername?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  detail?: unknown;
  /** Ghi đè ip/userAgent (mặc định lấy từ actor). */
  ip?: string | null;
  userAgent?: string | null;
};

/**
 * Quy tắc lọc khóa (quyết định 13.22) — thà loại nhầm còn hơn để lọt bí mật:
 *  1) Khóa chứa bất kỳ chuỗi con nào trong SENSITIVE_KEY (không phân biệt hoa thường) → LOẠI.
 *     Bao gồm mật khẩu, token, bí mật, hash, cookie, CSRF, Authorization, thông tin xác thực, "sid", "session".
 *  2) Ngoại lệ DUY NHẤT: khóa nằm trong danh sách cố định SAFE_COUNT_KEYS **và** giá trị là số nguyên
 *     không âm → giữ lại (chỉ là số đếm, vd `revokedSessions`). Khóa đúng tên nhưng giá trị không phải số
 *     (chuỗi, đối tượng…) vẫn bị loại, nên không thể dùng ngoại lệ này để lọt mã phiên.
 */
const SENSITIVE_KEY = /pass|pwd|token|secret|cookie|session|sid|csrf|hash|authorization|credential|bearer|otp/i;
const SAFE_COUNT_KEYS: ReadonlySet<string> = new Set(['revokedSessions', 'revokedSessionCount', 'sessionCount']);

function isSafeCount(key: string, value: unknown): boolean {
  return SAFE_COUNT_KEYS.has(key) && typeof value === 'number' && Number.isInteger(value) && value >= 0;
}
const MAX_STRING = 500;
const MAX_ARRAY = 200;
const MAX_DEPTH = 6;

/** Loại bỏ khóa nhạy cảm, cắt chuỗi dài, giới hạn độ sâu/kích thước; chuyển bigint/Date/Decimal sang chuỗi. */
export function sanitizeAuditDetail(value: unknown, depth = 0): Prisma.InputJsonValue | null {
  if (value === null || value === undefined) return null;
  if (depth > MAX_DEPTH) return '[…]';
  switch (typeof value) {
    case 'string':
      return value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…` : value;
    case 'number':
      return Number.isFinite(value) ? value : null;
    case 'boolean':
      return value;
    case 'bigint':
      return value.toString();
    case 'object': {
      if (value instanceof Date) return value.toISOString();
      if (Array.isArray(value)) {
        return value.slice(0, MAX_ARRAY).map((v) => sanitizeAuditDetail(v, depth + 1)) as Prisma.InputJsonValue;
      }
      // Prisma Decimal và đối tượng có toJSON khác
      const maybe = value as { toJSON?: () => unknown; constructor?: { name?: string } };
      if (typeof maybe.toJSON === 'function' && maybe.constructor?.name !== 'Object') {
        return sanitizeAuditDetail(maybe.toJSON(), depth + 1);
      }
      const out: Record<string, Prisma.InputJsonValue | null> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        if (SENSITIVE_KEY.test(k) && !isSafeCount(k, v)) continue;
        out[k] = sanitizeAuditDetail(v, depth + 1);
      }
      return out as Prisma.InputJsonValue;
    }
    default:
      return null;
  }
}

/** Ghi một dòng nhật ký. Dùng `db = tx` để ghi trong transaction nghiệp vụ. */
export async function writeAudit(db: Db, entry: AuditEntry): Promise<void> {
  const meta = normalizeMeta(entry.ip ?? entry.actor?.ip ?? null, entry.userAgent ?? entry.actor?.userAgent ?? null);
  const detail = sanitizeAuditDetail(entry.detail);
  await db.auditLog.create({
    data: {
      action: entry.action,
      actorId: entry.actor?.userId ?? null,
      actorUsername: (entry.actor?.username ?? entry.actorUsername ?? null)?.slice(0, 50) ?? null,
      entityType: entry.entityType?.slice(0, 40) ?? null,
      entityId: entry.entityId?.slice(0, 40) ?? null,
      ...(detail === null ? {} : { detail }),
      ip: meta.ip,
      userAgent: meta.userAgent,
    },
  });
}

/** Ghi nhật ký ngoài transaction. */
export function recordAudit(entry: AuditEntry): Promise<void> {
  return writeAudit(prisma, entry);
}

/** Tạo bản ghi diff `{ field: { from, to } }` chỉ cho các trường thay đổi. */
export function diffFields<T extends Record<string, unknown>>(before: T, after: Partial<T>, keys: readonly (keyof T)[]): Record<string, { from: unknown; to: unknown }> {
  const out: Record<string, { from: unknown; to: unknown }> = {};
  for (const k of keys) {
    if (!(k in after)) continue;
    const a = before[k];
    const b = after[k];
    const norm = (x: unknown): unknown => (x instanceof Date ? x.toISOString() : x ?? null);
    if (norm(a) !== norm(b)) out[String(k)] = { from: norm(a), to: norm(b) };
  }
  return out;
}

// ---------- Đọc nhật ký ----------

export type AuditLogFilter = PageQuery & {
  actorId?: string;
  action?: string;
  from?: Date;
  to?: Date;
};

export async function listAuditLogs(filter: AuditLogFilter = {}): Promise<Paginated<AuditLog>> {
  const { page, pageSize, skip, take } = normalizePage(filter);
  const where: Prisma.AuditLogWhereInput = {
    ...(filter.actorId ? { actorId: filter.actorId } : {}),
    // action: khớp chính xác, hoặc tiền tố khi kết thúc bằng '.' (vd "report.")
    ...(filter.action ? (filter.action.endsWith('.') ? { action: { startsWith: escapeLike(filter.action) } } : { action: filter.action }) : {}),
    ...(filter.from || filter.to ? { createdAt: { ...(filter.from ? { gte: filter.from } : {}), ...(filter.to ? { lte: filter.to } : {}) } } : {}),
  };
  const [total, rows] = await prisma.$transaction([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
      include: { actor: { select: { id: true, username: true, fullName: true } } },
    }),
  ]);
  return {
    data: rows.map((r) => ({
      id: r.id,
      createdAt: r.createdAt.toISOString(),
      actor: r.actor ? { id: r.actor.id, username: r.actor.username, fullName: r.actor.fullName } : null,
      actorUsername: r.actorUsername,
      action: r.action,
      entityType: r.entityType,
      entityId: r.entityId,
      detail: r.detail ?? null,
      ip: r.ip,
    })),
    meta: { page, pageSize, total },
  };
}
