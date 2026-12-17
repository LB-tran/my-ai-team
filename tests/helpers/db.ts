/**
 * Tiện ích CSDL cho test: làm sạch dữ liệu và tạo dữ liệu mẫu tối thiểu.
 * Chỉ import SAU khi tests/setup/env.ts đã gán DATABASE_URL = TEST_DATABASE_URL (vitest setupFiles đảm bảo).
 */
import { prisma } from '@/models/db';
import { env } from '@/models/env';
import { hashPassword } from '@/auth/password';
import { createSession } from '@/auth/session';
import type { Actor } from '@/auth/context';
import type { AggregationMethod, ChildRule, PeriodType, Role, ValueType } from '@/core/domain';
import { createPeriod, openPeriod } from '@/services/period-service';
import { approveReport, returnReport, saveReportValues, submitReport } from '@/services/report-service';

export { prisma };

/** Mật khẩu GIẢ cố định dùng cho mọi tài khoản test — không phải bí mật thật. */
export const TEST_PASSWORD = 'Kiem-Thu#2026xY';
/** Mật khẩu GIẢ thứ hai (đổi mật khẩu). */
export const TEST_PASSWORD_2 = 'Doi-Moi#2027zW9';

/** Chặn cuối: không bao giờ TRUNCATE nếu không phải CSDL kiểm thử. */
async function assertTestDatabase(): Promise<void> {
  if (!env.isTest) throw new Error('[tests] NODE_ENV phải là test.');
  const rows = await prisma.$queryRaw<Array<{ db: string }>>`SELECT current_database()::text AS db`;
  const db = rows[0]?.db ?? '';
  if (!db.endsWith('_test')) throw new Error(`[tests] TỪ CHỐI TRUNCATE: đang kết nối CSDL "${db}" (không kết thúc bằng _test).`);
}

/** Xóa sạch dữ liệu mọi bảng nghiệp vụ (danh sách cố định). KHÔNG dùng prisma migrate reset. */
export async function resetDb(): Promise<void> {
  await assertTestDatabase();
  await prisma.$executeRaw`TRUNCATE TABLE
    "AuditLog", "ReportHistory", "ReportValue", "Report", "PeriodIndicator", "ReportPeriod",
    "TemplateUnit", "TemplateUnitType", "TemplateIndicator", "ReportTemplate",
    "Indicator", "Field", "Session", "User", "Unit", "UnitType"
    RESTART IDENTITY CASCADE`;
}

let seq = 0;
/** Hậu tố duy nhất trong một lần chạy (mã, tên đăng nhập). */
export function uniq(): string {
  seq += 1;
  return `${Date.now().toString(36)}${seq.toString(36)}`.toUpperCase();
}

let cachedHash: Promise<string> | undefined;
export function testPasswordHash(): Promise<string> {
  cachedHash ??= hashPassword(TEST_PASSWORD);
  return cachedHash;
}

// ---------- Danh mục ----------

export async function makeUnitType(over: { code?: string; name?: string; sortOrder?: number; isActive?: boolean } = {}) {
  const code = over.code ?? `KHOI_${uniq()}`;
  return prisma.unitType.create({ data: { code, name: over.name ?? `Khối ${code}`, sortOrder: over.sortOrder ?? 0, isActive: over.isActive ?? true } });
}

export async function makeUnit(unitTypeId: string, over: { code?: string; name?: string; sortOrder?: number; isActive?: boolean; shortName?: string | null } = {}) {
  const code = over.code ?? `DV_${uniq()}`;
  return prisma.unit.create({
    data: { code, name: over.name ?? `Đơn vị ${code}`, shortName: over.shortName ?? null, unitTypeId, sortOrder: over.sortOrder ?? 0, isActive: over.isActive ?? true },
  });
}

export type TestUser = Awaited<ReturnType<typeof makeUser>>;

export async function makeUser(
  role: Role,
  over: { username?: string; unitId?: string | null; isActive?: boolean; mustChangePassword?: boolean; fullName?: string; passwordHash?: string } = {},
) {
  const username = over.username ?? `u${uniq().toLowerCase()}`;
  return prisma.user.create({
    data: {
      username,
      passwordHash: over.passwordHash ?? (await testPasswordHash()),
      fullName: over.fullName ?? `Người dùng ${username}`,
      role,
      unitId: over.unitId ?? null,
      isActive: over.isActive ?? true,
      mustChangePassword: over.mustChangePassword ?? false,
      passwordChangedAt: new Date(),
    },
  });
}

export function actorOf(u: { id: string; username: string; role: Role; unitId: string | null }): Actor {
  return { userId: u.id, username: u.username, role: u.role, unitId: u.unitId, ip: '127.0.0.1', userAgent: 'vitest' };
}

export async function makeField(over: { code?: string; name?: string } = {}) {
  const code = over.code ?? `LV_${uniq()}`;
  return prisma.field.create({ data: { code, name: over.name ?? `Lĩnh vực ${code}` } });
}

export async function makeIndicator(
  fieldId: string,
  over: {
    code?: string;
    name?: string;
    parentId?: string | null;
    valueType?: ValueType;
    aggregation?: AggregationMethod;
    childRule?: ChildRule;
    cumulative?: boolean;
    isActive?: boolean;
    sortOrder?: number;
    unitLabel?: string;
  } = {},
) {
  const code = over.code ?? `CT_${uniq()}`;
  return prisma.indicator.create({
    data: {
      code,
      name: over.name ?? `Chỉ tiêu ${code}`,
      fieldId,
      parentId: over.parentId ?? null,
      unitLabel: over.unitLabel ?? 'vụ',
      valueType: over.valueType ?? 'INTEGER',
      aggregation: over.aggregation ?? 'SUM',
      childRule: over.childRule ?? 'NONE',
      cumulative: over.cumulative ?? true,
      isActive: over.isActive ?? true,
      sortOrder: over.sortOrder ?? 0,
    },
  });
}

export async function makeTemplate(opts: {
  code?: string;
  name?: string;
  periodType?: PeriodType;
  isActive?: boolean;
  indicators?: Array<{ id: string; isRequired?: boolean; sortOrder?: number }>;
  unitTypeIds?: string[];
  unitIds?: string[];
}) {
  const code = opts.code ?? `BM_${uniq()}`;
  const t = await prisma.reportTemplate.create({
    data: { code, name: opts.name ?? `Biểu mẫu ${code}`, periodType: opts.periodType ?? 'MONTH', isActive: opts.isActive ?? true },
  });
  if (opts.indicators?.length) {
    await prisma.templateIndicator.createMany({
      data: opts.indicators.map((i, idx) => ({ templateId: t.id, indicatorId: i.id, isRequired: i.isRequired ?? true, sortOrder: i.sortOrder ?? (idx + 1) * 10 })),
    });
  }
  if (opts.unitTypeIds?.length) await prisma.templateUnitType.createMany({ data: opts.unitTypeIds.map((unitTypeId) => ({ templateId: t.id, unitTypeId })) });
  if (opts.unitIds?.length) await prisma.templateUnit.createMany({ data: opts.unitIds.map((unitId) => ({ templateId: t.id, unitId })) });
  return t;
}

/** Thời điểm tương lai (hạn nộp chưa tới). */
export const FUTURE = (): Date => new Date(Date.now() + 30 * 86_400_000);
/** Thời điểm quá khứ (đã quá hạn). */
export const PAST = (): Date => new Date(Date.now() - 86_400_000);

/** Tạo kỳ (DRAFT) bằng service; `open = true` thì mở luôn. */
export async function makePeriod(
  templateId: string,
  actor: Actor,
  opts: { year?: number; index?: number; dueAt?: Date; open?: boolean } = {},
) {
  const p = await createPeriod({ templateId, year: opts.year ?? 2026, index: opts.index ?? 1, dueAt: opts.dueAt ?? FUTURE() }, actor);
  if (opts.open ?? true) await openPeriod(p.id, actor);
  return prisma.reportPeriod.findUniqueOrThrow({ where: { id: p.id } });
}

export async function reportOf(periodId: string, unitId: string) {
  return prisma.report.findUniqueOrThrow({ where: { periodId_unitId: { periodId, unitId } } });
}

export type ValueMap = Record<string, number | null>;

/**
 * Đưa báo cáo tới trạng thái mong muốn bằng CHÍNH các service nghiệp vụ (giữ đúng bất biến).
 * `values`: indicatorId → số.
 */
export async function driveReport(
  reportId: string,
  values: ValueMap,
  target: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'RETURNED',
  actors: { unit: Actor; reviewer?: Actor },
): Promise<void> {
  const r = await prisma.report.findUniqueOrThrow({ where: { id: reportId } });
  const saved = await saveReportValues(
    reportId,
    { version: r.version, values: Object.entries(values).map(([indicatorId, value]) => ({ indicatorId, value })) },
    actors.unit,
  );
  if (target === 'DRAFT') return;
  await submitReport(reportId, { version: saved.version }, actors.unit);
  if (target === 'SUBMITTED') return;
  if (!actors.reviewer) throw new Error('driveReport: cần reviewer');
  if (target === 'APPROVED') await approveReport(reportId, {}, actors.reviewer);
  else await returnReport(reportId, { reason: 'Đề nghị rà soát lại số liệu (test).' }, actors.reviewer);
}

// ---------- Phiên ----------

export type Sess = { cookie: string; csrf: string; token: string; sessionId: string; userId: string };

/** Tạo phiên trực tiếp qua lớp auth (nhanh, không qua argon2). Dùng cho test không nhằm kiểm tra đăng nhập. */
export async function sessionFor(user: { id: string }): Promise<Sess> {
  const s = await createSession(user.id, { ip: '127.0.0.1', userAgent: 'vitest' });
  return { cookie: `bnc_sid=${s.token}`, csrf: s.csrfToken, token: s.token, sessionId: s.sessionId, userId: user.id };
}

// ---------- Bối cảnh chuẩn ----------

/**
 * Bối cảnh tối thiểu dùng lại ở nhiều bộ test:
 *  - 2 khối: K1 (đơn vị A, B), K2 (đơn vị C)
 *  - 4 vai trò + tài khoản đơn vị cho A, B, C
 *  - 1 lĩnh vực, 2 chỉ tiêu (bắt buộc INTEGER, tùy chọn DECIMAL), 1 biểu mẫu tháng giao cho K1 + K2
 */
export async function seedWorld() {
  const k1 = await makeUnitType({ code: 'K1', name: 'Khối nội chính', sortOrder: 1 });
  const k2 = await makeUnitType({ code: 'K2', name: 'Khối xã phường', sortOrder: 2 });
  const unitA = await makeUnit(k1.id, { code: 'DV_A', name: 'Đơn vị A', sortOrder: 1 });
  const unitB = await makeUnit(k1.id, { code: 'DV_B', name: 'Đơn vị B', sortOrder: 2 });
  const unitC = await makeUnit(k2.id, { code: 'DV_C', name: 'Đơn vị C', sortOrder: 3 });

  const admin = await makeUser('ADMIN', { username: 'quantri.test' });
  const officer = await makeUser('BNC_OFFICER', { username: 'chuyenvien.test' });
  const viewer = await makeUser('BNC_VIEWER', { username: 'lanhdao.test' });
  const userA = await makeUser('UNIT_USER', { username: 'donvi.a', unitId: unitA.id });
  const userB = await makeUser('UNIT_USER', { username: 'donvi.b', unitId: unitB.id });
  const userC = await makeUser('UNIT_USER', { username: 'donvi.c', unitId: unitC.id });

  const field = await makeField({ code: 'LV1', name: 'Phòng, chống tham nhũng' });
  const indReq = await makeIndicator(field.id, { code: 'CT_REQ', name: 'Số vụ việc', valueType: 'INTEGER', sortOrder: 10 });
  const indOpt = await makeIndicator(field.id, { code: 'CT_OPT', name: 'Số tiền thu hồi', valueType: 'DECIMAL', unitLabel: 'triệu đồng', sortOrder: 20 });
  const template = await makeTemplate({
    code: 'BM_THANG',
    name: 'Biểu mẫu tháng',
    periodType: 'MONTH',
    indicators: [
      { id: indReq.id, isRequired: true },
      { id: indOpt.id, isRequired: false },
    ],
    unitTypeIds: [k1.id, k2.id],
  });

  return { k1, k2, unitA, unitB, unitC, admin, officer, viewer, userA, userB, userC, field, indReq, indOpt, template };
}
export type World = Awaited<ReturnType<typeof seedWorld>>;
