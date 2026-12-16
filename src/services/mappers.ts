/**
 * Ánh xạ bản ghi Prisma → DTO mục 7.2 và tiện ích dùng chung cho các service.
 */
import { prisma, Prisma } from '@/models/db';
import type { Period, PeriodProgress, Ref, ReportSummary, User } from '@/core/domain';
import { conflict, fieldError } from '@/core/errors';

export type Db = Prisma.TransactionClient | typeof prisma;

// ---------- Giá trị ----------

/** Decimal | string | number | null → number | null (Decimal(18,2) biểu diễn chính xác đủ cho JSON). */
export function toNumber(v: Prisma.Decimal | string | number | bigint | null | undefined): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const n = Number(typeof v === 'bigint' ? v.toString() : v.toString());
  return Number.isFinite(n) ? n : null;
}

export const iso = (d: Date): string => d.toISOString();
export const isoOrNull = (d: Date | null | undefined): string | null => (d ? d.toISOString() : null);
/** Cột @db.Date → 'YYYY-MM-DD' (Prisma trả Date ở 00:00 UTC). */
export const dateOnly = (d: Date | null | undefined): string | null => (d ? d.toISOString().slice(0, 10) : null);

/** 'YYYY-MM-DD' | Date → Date 00:00 UTC cho cột @db.Date. Ném lỗi validation nếu sai. */
export function parseDateOnly(v: string | Date, path: string): Date {
  const bad = () => fieldError(path, 'Ngày không hợp lệ (định dạng YYYY-MM-DD).');
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) throw bad();
    return new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate()));
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) throw bad();
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.toISOString().slice(0, 10) !== v) throw bad();
  return d;
}

export const ref = (x: { id: string; code: string; name: string }): Ref => ({ id: x.id, code: x.code, name: x.name });

// ---------- Lỗi Prisma ----------

export function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
}
export function isForeignKeyViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && (e.code === 'P2003' || e.code === 'P2014');
}
/** Bọc thao tác ghi: trùng khóa → 409 CONFLICT với thông báo tiếng Việt. */
export async function withUniqueGuard<T>(fn: () => Promise<T>, message: string): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (isUniqueViolation(e)) throw conflict(message);
    throw e;
  }
}

// ---------- User ----------

export const userDtoInclude = { unit: { select: { id: true, code: true, name: true } } } as const;
type UserRow = Prisma.UserGetPayload<{ include: typeof userDtoInclude }>;

export function toUserDto(u: UserRow, now = Date.now()): User {
  return {
    id: u.id,
    username: u.username,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    position: u.position,
    role: u.role,
    unit: u.unit ? ref(u.unit) : null,
    isActive: u.isActive,
    mustChangePassword: u.mustChangePassword,
    isLocked: !!u.lockedUntil && u.lockedUntil.getTime() > now,
    lastLoginAt: isoOrNull(u.lastLoginAt),
    createdAt: iso(u.createdAt),
  };
}

// ---------- Tiến độ kỳ ----------

export const emptyProgress = (): PeriodProgress => ({ total: 0, notStarted: 0, draft: 0, submitted: 0, returned: 0, approved: 0, late: 0 });

/** Tiến độ của nhiều kỳ trong MỘT truy vấn SQL (COUNT ... FILTER). */
export async function progressByPeriod(periodIds: readonly string[], db: Db = prisma): Promise<Map<string, PeriodProgress>> {
  const map = new Map<string, PeriodProgress>();
  if (periodIds.length === 0) return map;
  const rows = await db.$queryRaw<
    Array<{ periodId: string; total: number; not_started: number; draft: number; submitted: number; returned: number; approved: number; late: number }>
  >`
    SELECT r."periodId",
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE r.status = 'DRAFT' AND r."firstEditedAt" IS NULL)::int AS not_started,
      COUNT(*) FILTER (WHERE r.status = 'DRAFT' AND r."firstEditedAt" IS NOT NULL)::int AS draft,
      COUNT(*) FILTER (WHERE r.status = 'SUBMITTED')::int AS submitted,
      COUNT(*) FILTER (WHERE r.status = 'RETURNED')::int AS returned,
      COUNT(*) FILTER (WHERE r.status = 'APPROVED')::int AS approved,
      COUNT(*) FILTER (WHERE r."isLate" AND r.status IN ('SUBMITTED', 'APPROVED'))::int AS late
    FROM "Report" r
    WHERE r."periodId" IN (${Prisma.join(periodIds as string[])})
    GROUP BY r."periodId"`;
  for (const r of rows) {
    map.set(r.periodId, {
      total: r.total,
      notStarted: r.not_started,
      draft: r.draft,
      submitted: r.submitted,
      returned: r.returned,
      approved: r.approved,
      late: r.late,
    });
  }
  return map;
}

// ---------- Period ----------

export const periodDtoInclude = { template: { select: { id: true, code: true, name: true, periodType: true } } } as const;
export type PeriodRow = Prisma.ReportPeriodGetPayload<{ include: typeof periodDtoInclude }>;

export function toPeriodDto(p: PeriodRow, progress: PeriodProgress | undefined): Period {
  return {
    id: p.id,
    template: { id: p.template.id, code: p.template.code, name: p.template.name, periodType: p.template.periodType },
    year: p.year,
    index: p.index,
    name: p.name,
    dataFrom: dateOnly(p.dataFrom),
    dataTo: dateOnly(p.dataTo),
    dueAt: iso(p.dueAt),
    status: p.status,
    openedAt: isoOrNull(p.openedAt),
    closedAt: isoOrNull(p.closedAt),
    progress: progress ?? emptyProgress(),
  };
}

export async function toPeriodDtos(rows: PeriodRow[], db: Db = prisma): Promise<Period[]> {
  const progress = await progressByPeriod(rows.map((r) => r.id), db);
  return rows.map((r) => toPeriodDto(r, progress.get(r.id)));
}

// ---------- ReportSummary ----------

export const reportSummaryInclude = {
  period: { select: { id: true, name: true, dueAt: true, status: true, template: { select: { id: true, code: true, name: true } } } },
  unit: { select: { id: true, code: true, name: true } },
} as const;
export type ReportSummaryRow = Prisma.ReportGetPayload<{ include: typeof reportSummaryInclude }>;

export function toReportSummary(r: ReportSummaryRow): ReportSummary {
  return {
    id: r.id,
    period: {
      id: r.period.id,
      name: r.period.name,
      dueAt: iso(r.period.dueAt),
      status: r.period.status,
      template: ref(r.period.template),
    },
    unit: ref(r.unit),
    status: r.status,
    started: r.firstEditedAt !== null || r.status !== 'DRAFT',
    isLate: r.isLate,
    version: r.version,
    submittedAt: isoOrNull(r.submittedAt),
    reviewedAt: isoOrNull(r.reviewedAt),
    updatedAt: iso(r.updatedAt),
  };
}
