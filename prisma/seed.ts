/**
 * Nạp dữ liệu ban đầu (idempotent) — chạy bằng `npm run db:seed`.
 *  - Luôn: tạo tài khoản ADMIN đầu tiên (SEED_ADMIN_USERNAME / SEED_ADMIN_PASSWORD) nếu chưa có ADMIN nào.
 *  - SEED_DEMO_DATA=true: nạp /mocks, tài khoản mẫu (SEED_DEMO_PASSWORD) và số liệu trình diễn
 *    được tạo bằng CHÍNH các service nghiệp vụ để giữ đúng bất biến.
 * Không bao giờ in mật khẩu ra log.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeUsername } from '@/auth/auth-service';
import type { Actor } from '@/auth/context';
import { hashPassword, validatePasswordPolicy } from '@/auth/password';
import { USERNAME_PATTERN } from '@/core/domain';
import type { Role } from '@/core/domain';
import { isAppError } from '@/core/errors';
import { disconnectDb, prisma } from '@/models/db';
import type { AggregationMethod, ChildRule, PeriodType, ValueType } from '@/models/db';
import { env } from '@/models/env';
import { closePeriod, createPeriod, openPeriod } from '@/services/period-service';
import { approveReport, returnReport, saveReportValues, submitReport } from '@/services/report-service';

const MOCKS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'mocks');

class SeedError extends Error {}

function log(msg: string): void {
  console.log(`[seed] ${msg}`);
}

// ---------------------------------------------------------------- Tài khoản quản trị

async function seedAdmin(): Promise<void> {
  const existing = await prisma.user.count({ where: { role: 'ADMIN' } });
  if (existing > 0) {
    log('Đã có tài khoản ADMIN — bỏ qua bước tạo quản trị viên.');
    return;
  }
  const rawUsername = env.SEED_ADMIN_USERNAME;
  const password = env.SEED_ADMIN_PASSWORD;
  if (!rawUsername || !password) {
    throw new SeedError('Chưa có tài khoản ADMIN: cần đặt SEED_ADMIN_USERNAME và SEED_ADMIN_PASSWORD trong môi trường.');
  }
  const username = normalizeUsername(rawUsername);
  if (!USERNAME_PATTERN.test(username)) {
    throw new SeedError('SEED_ADMIN_USERNAME không hợp lệ (3–50 ký tự: chữ thường, số, dấu chấm, gạch dưới, gạch nối).');
  }
  const issues = validatePasswordPolicy(password, { username });
  if (issues.length > 0) {
    throw new SeedError(`SEED_ADMIN_PASSWORD không đạt chính sách mật khẩu: ${issues.map((i) => i.message).join(' ')}`);
  }
  await prisma.user.create({
    data: {
      username,
      passwordHash: await hashPassword(password),
      fullName: 'Quản trị hệ thống',
      role: 'ADMIN',
      mustChangePassword: true,
      passwordChangedAt: new Date(),
    },
  });
  log(`Đã tạo tài khoản ADMIN "${username}" (bắt buộc đổi mật khẩu ở lần đăng nhập đầu).`);
}

// ---------------------------------------------------------------- Danh mục từ /mocks

type MockUnitType = { code: string; name: string; sortOrder: number };
type MockUnit = { code: string; name: string; shortName: string | null; unitTypeCode: string; sortOrder: number };
type MockField = { code: string; name: string; sortOrder: number };
type MockIndicator = {
  code: string;
  name: string;
  fieldCode: string;
  parentCode: string | null;
  unitLabel: string;
  valueType: ValueType;
  aggregation: AggregationMethod;
  childRule: ChildRule;
  cumulative?: boolean;
  description: string | null;
  sortOrder: number;
};
type MockTemplate = {
  code: string;
  name: string;
  description: string | null;
  periodType: PeriodType;
  indicators: Array<{ code: string; isRequired: boolean }>;
  unitTypeCodes: string[];
  unitCodes: string[];
};

async function readMock<T>(file: string): Promise<T[]> {
  const raw = await readFile(path.join(MOCKS_DIR, file), 'utf8');
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data)) throw new SeedError(`mocks/${file} phải là mảng JSON.`);
  return data as T[];
}

function need<T>(map: Map<string, T>, code: string, what: string): T {
  const v = map.get(code);
  if (v === undefined) throw new SeedError(`Mã ${what} "${code}" không có trong dữ liệu mẫu.`);
  return v;
}

async function seedCatalog(): Promise<{ units: Array<{ id: string; code: string; name: string; shortName: string | null; unitTypeCode: string }> }> {
  const [unitTypes, units, fields, indicators, templates] = await Promise.all([
    readMock<MockUnitType>('unit-types.json'),
    readMock<MockUnit>('units.json'),
    readMock<MockField>('fields.json'),
    readMock<MockIndicator>('indicators.json'),
    readMock<MockTemplate>('templates.json'),
  ]);

  const typeIds = new Map<string, string>();
  for (const t of unitTypes) {
    const r = await prisma.unitType.upsert({
      where: { code: t.code },
      create: { code: t.code, name: t.name, sortOrder: t.sortOrder },
      update: { name: t.name, sortOrder: t.sortOrder },
    });
    typeIds.set(t.code, r.id);
  }

  const unitRows: Array<{ id: string; code: string; name: string; shortName: string | null; unitTypeCode: string }> = [];
  for (const u of units) {
    const unitTypeId = need(typeIds, u.unitTypeCode, 'loại đơn vị');
    const r = await prisma.unit.upsert({
      where: { code: u.code },
      create: { code: u.code, name: u.name, shortName: u.shortName, unitTypeId, sortOrder: u.sortOrder },
      update: { name: u.name, shortName: u.shortName, unitTypeId, sortOrder: u.sortOrder },
    });
    unitRows.push({ id: r.id, code: r.code, name: r.name, shortName: r.shortName, unitTypeCode: u.unitTypeCode });
  }

  const fieldIds = new Map<string, string>();
  for (const f of fields) {
    const r = await prisma.field.upsert({
      where: { code: f.code },
      create: { code: f.code, name: f.name, sortOrder: f.sortOrder },
      update: { name: f.name, sortOrder: f.sortOrder },
    });
    fieldIds.set(f.code, r.id);
  }

  // Chỉ tiêu: 2 lượt (tạo/cập nhật rồi gán cha) để không phụ thuộc thứ tự trong tệp.
  const indicatorIds = new Map<string, string>();
  for (const i of indicators) {
    const data = {
      name: i.name,
      fieldId: need(fieldIds, i.fieldCode, 'lĩnh vực'),
      unitLabel: i.unitLabel,
      valueType: i.valueType,
      aggregation: i.aggregation,
      childRule: i.childRule,
      cumulative: i.cumulative ?? true,
      description: i.description,
      sortOrder: i.sortOrder,
    };
    const r = await prisma.indicator.upsert({ where: { code: i.code }, create: { code: i.code, ...data }, update: data });
    indicatorIds.set(i.code, r.id);
  }
  for (const i of indicators) {
    await prisma.indicator.update({
      where: { code: i.code },
      data: { parentId: i.parentCode ? need(indicatorIds, i.parentCode, 'chỉ tiêu cha') : null },
    });
  }

  for (const t of templates) {
    const tpl = await prisma.reportTemplate.upsert({
      where: { code: t.code },
      create: { code: t.code, name: t.name, description: t.description, periodType: t.periodType },
      update: { name: t.name, description: t.description },
    });
    if (tpl.periodType !== t.periodType) throw new SeedError(`Biểu mẫu ${t.code} đã tồn tại với loại kỳ khác (${tpl.periodType}).`);
    await prisma.$transaction([
      prisma.templateIndicator.deleteMany({ where: { templateId: tpl.id } }),
      prisma.templateIndicator.createMany({
        data: t.indicators.map((x, idx) => ({
          templateId: tpl.id,
          indicatorId: need(indicatorIds, x.code, 'chỉ tiêu'),
          sortOrder: (idx + 1) * 10,
          isRequired: x.isRequired,
        })),
      }),
      prisma.templateUnitType.deleteMany({ where: { templateId: tpl.id } }),
      prisma.templateUnitType.createMany({ data: t.unitTypeCodes.map((c) => ({ templateId: tpl.id, unitTypeId: need(typeIds, c, 'loại đơn vị') })) }),
      prisma.templateUnit.deleteMany({ where: { templateId: tpl.id } }),
      prisma.templateUnit.createMany({ data: t.unitCodes.map((c) => ({ templateId: tpl.id, unitId: unitRows.find((u) => u.code === c)?.id ?? need(new Map<string, string>(), c, 'đơn vị') })) }),
    ]);
  }

  log(`Danh mục: ${unitTypes.length} loại đơn vị, ${units.length} đơn vị, ${fields.length} lĩnh vực, ${indicators.length} chỉ tiêu, ${templates.length} biểu mẫu.`);
  return { units: unitRows };
}

// ---------------------------------------------------------------- Tài khoản mẫu

type DemoAccounts = { officer: Actor; unitActors: Map<string, Actor> };

async function seedDemoUsers(units: Array<{ id: string; code: string; name: string; shortName: string | null }>): Promise<DemoAccounts> {
  const password = env.SEED_DEMO_PASSWORD;
  if (!password) throw new SeedError('SEED_DEMO_DATA=true cần SEED_DEMO_PASSWORD.');
  const issues = validatePasswordPolicy(password, { username: 'chuyenvien' });
  if (issues.length > 0) throw new SeedError(`SEED_DEMO_PASSWORD không đạt chính sách mật khẩu: ${issues.map((i) => i.message).join(' ')}`);
  // Dùng chung một hash cho mọi tài khoản mẫu (chỉ để chạy thử).
  const passwordHash = await hashPassword(password);

  async function ensure(username: string, fullName: string, role: Role, unitId: string | null): Promise<Actor> {
    if (!USERNAME_PATTERN.test(username)) throw new SeedError(`Tên đăng nhập mẫu không hợp lệ: ${username}`);
    const existing = await prisma.user.findUnique({ where: { username } });
    const u =
      existing ??
      (await prisma.user.create({
        data: { username, passwordHash, fullName, role, unitId, mustChangePassword: false, passwordChangedAt: new Date() },
      }));
    return { userId: u.id, username: u.username, role: u.role, unitId: u.unitId, ip: null, userAgent: 'seed' };
  }

  const officer = await ensure('chuyenvien', 'Chuyên viên tổng hợp (mẫu)', 'BNC_OFFICER', null);
  await ensure('lanhdao', 'Lãnh đạo Ban (mẫu)', 'BNC_VIEWER', null);
  const unitActors = new Map<string, Actor>();
  for (const u of units) {
    unitActors.set(u.id, await ensure(u.code.toLowerCase(), `Cán bộ ${u.shortName ?? u.name} (mẫu)`, 'UNIT_USER', u.id));
  }
  log(`Tài khoản mẫu: chuyenvien, lanhdao và ${units.length} tài khoản đơn vị (tên đăng nhập = mã đơn vị viết thường).`);
  return { officer, unitActors };
}

// ---------------------------------------------------------------- Số liệu trình diễn

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
/** mulberry32 — bộ sinh số giả ngẫu nhiên có seed cố định. */
function rng(seed: string): () => number {
  let a = hashString(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type PInd = { id: string; code: string; parentId: string | null; valueType: ValueType; childRule: ChildRule; isRequired: boolean; sortOrder: number };

const UNIT_SCALE: Record<string, number> = { KHOI_NOI_CHINH: 12, DANG_UY_TRUC_THUOC: 6, SO_NGANH: 5, XA_PHUONG: 4 };

/** Sinh số liệu hợp lệ (tính bằng "cent" nguyên để SUM_EQ_PARENT chính xác), tôn trọng mọi quy tắc cha–con. */
function generateValues(inds: PInd[], rand: () => number, scale: number, partial: boolean): Array<{ indicatorId: string; value: number | null }> {
  const present = new Set(inds.map((i) => i.id));
  const children = new Map<string, PInd[]>();
  for (const i of inds) if (i.parentId && present.has(i.parentId)) children.set(i.parentId, [...(children.get(i.parentId) ?? []), i]);
  const cents = new Map<string, number | null>();

  // Số nguyên: bội của 100 cent; thập phân: cent bất kỳ.
  const draw = (i: PInd, max: number): number => {
    const raw = Math.floor(rand() * (max + 1));
    return i.valueType === 'INTEGER' ? Math.floor(raw / 100) * 100 : raw;
  };
  const base = (i: PInd): number =>
    i.valueType === 'INTEGER' ? Math.round(scale * (3 + rand() * 40)) * 100 : Math.round(scale * (50 + rand() * 4000)) * 100 + Math.floor(rand() * 100);

  /** cap = giới hạn trên do cha quy định (null = không ràng buộc). */
  const gen = (i: PInd, cap: number | null): void => {
    const kids = children.get(i.id) ?? [];
    if (!i.isRequired && rand() < 0.3) {
      cents.set(i.id, null);
      for (const k of kids) gen(k, null);
      return;
    }
    if (kids.length > 0 && i.childRule === 'SUM_EQ_PARENT') {
      for (const k of kids) gen(k, null);
      cents.set(i.id, kids.reduce((sum, k) => sum + (cents.get(k.id) ?? 0), 0));
      return;
    }
    const v = cap === null ? base(i) : draw(i, cap);
    cents.set(i.id, v);
    const kidCap = i.childRule === 'EACH_LE_PARENT' ? v : i.childRule === 'SUM_LE_PARENT' ? Math.floor(v / Math.max(kids.length, 1)) : null;
    for (const k of kids) gen(k, kidCap);
  };
  for (const i of inds.filter((x) => !x.parentId || !present.has(x.parentId))) gen(i, null);

  const out = inds.map((i) => {
    const c = cents.get(i.id);
    return { indicatorId: i.id, value: c === undefined || c === null ? null : c / 100 };
  });
  if (!partial) return out;
  // Bản nháp: chỉ điền khoảng nửa đầu danh sách.
  const half = Math.ceil(out.length / 2);
  return out.map((o, idx) => (idx < half ? o : { ...o, value: null }));
}

type Plan = 'notStarted' | 'draft' | 'submitted' | 'approved' | 'returned';

type PeriodPlan = {
  templateCode: string;
  year: number;
  index: number;
  due: string; // ISO
  dataFrom: string;
  dataTo: string;
  close: boolean;
  /** Quyết định trạng thái mục tiêu của đơn vị thứ n. */
  plan: (n: number) => Plan;
};

const PERIOD_PLANS: PeriodPlan[] = [
  { templateCode: 'BM_THANG', year: 2026, index: 9, due: '2026-10-10T16:59:59Z', dataFrom: '2026-09-01', dataTo: '2026-09-30', close: true, plan: (n) => (n % 10 === 0 ? 'notStarted' : n % 10 === 1 ? 'submitted' : 'approved') },
  { templateCode: 'BM_THANG', year: 2026, index: 10, due: '2026-11-10T16:59:59Z', dataFrom: '2026-10-01', dataTo: '2026-10-31', close: true, plan: (n) => (n % 9 === 0 ? 'notStarted' : 'approved') },
  // Tháng 11: còn mở, vài đơn vị chưa gửi / bị trả lại → có báo cáo quá hạn trên bảng điều khiển.
  { templateCode: 'BM_THANG', year: 2026, index: 11, due: '2026-12-10T16:59:59Z', dataFrom: '2026-11-01', dataTo: '2026-11-30', close: false, plan: (n) => (n % 8 === 0 ? 'draft' : n % 8 === 4 ? 'returned' : n % 11 === 3 ? 'notStarted' : 'approved') },
  { templateCode: 'BM_THANG', year: 2026, index: 12, due: '2027-01-10T16:59:59Z', dataFrom: '2026-12-01', dataTo: '2026-12-31', close: false, plan: (n) => (['notStarted', 'draft', 'submitted', 'approved', 'returned', 'submitted', 'approved'] as const)[n % 7] as Plan },
  { templateCode: 'BM_QUY', year: 2026, index: 3, due: '2026-10-20T16:59:59Z', dataFrom: '2026-07-01', dataTo: '2026-09-30', close: true, plan: (n) => (n % 12 === 5 ? 'notStarted' : n % 12 === 7 ? 'submitted' : 'approved') },
  { templateCode: 'BM_QUY', year: 2026, index: 4, due: '2027-01-20T16:59:59Z', dataFrom: '2026-10-01', dataTo: '2026-12-31', close: false, plan: (n) => (['approved', 'notStarted', 'submitted', 'draft', 'approved', 'returned', 'submitted', 'notStarted'] as const)[n % 8] as Plan },
];

async function seedDemoReports(accounts: DemoAccounts, unitOrder: Map<string, number>, unitTypeByUnit: Map<string, string>): Promise<void> {
  const officer = accounts.officer;
  for (const pp of PERIOD_PLANS) {
    const template = await prisma.reportTemplate.findUnique({ where: { code: pp.templateCode } });
    if (!template) throw new SeedError(`Thiếu biểu mẫu ${pp.templateCode}.`);
    let period = await prisma.reportPeriod.findUnique({ where: { templateId_year_index: { templateId: template.id, year: pp.year, index: pp.index } } });
    if (!period) {
      const created = await createPeriod({ templateId: template.id, year: pp.year, index: pp.index, dueAt: pp.due, dataFrom: pp.dataFrom, dataTo: pp.dataTo }, officer);
      period = await prisma.reportPeriod.findUniqueOrThrow({ where: { id: created.id } });
    }
    if (period.status === 'DRAFT') await openPeriod(period.id, officer);
    period = await prisma.reportPeriod.findUniqueOrThrow({ where: { id: period.id } });

    const pinds = await prisma.periodIndicator.findMany({ where: { periodId: period.id }, include: { indicator: true }, orderBy: { sortOrder: 'asc' } });
    const inds: PInd[] = pinds.map((p) => ({
      id: p.indicatorId,
      code: p.indicator.code,
      parentId: p.indicator.parentId,
      valueType: p.indicator.valueType,
      childRule: p.indicator.childRule,
      isRequired: p.isRequired,
      sortOrder: p.sortOrder,
    }));

    if (period.status === 'OPEN') {
      const reports = await prisma.report.findMany({ where: { periodId: period.id } });
      reports.sort((a, b) => (unitOrder.get(a.unitId) ?? 0) - (unitOrder.get(b.unitId) ?? 0));
      let touched = 0;
      for (const [n, rep] of reports.entries()) {
        const target = pp.plan(n);
        // Idempotent: chỉ xử lý báo cáo chưa ai nhập.
        if (target === 'notStarted' || rep.status !== 'DRAFT' || rep.firstEditedAt !== null) continue;
        const unitActor = accounts.unitActors.get(rep.unitId);
        if (!unitActor) throw new SeedError('Thiếu tài khoản đơn vị mẫu.');
        const rand = rng(`${pp.templateCode}|${pp.year}|${pp.index}|${rep.unitId}`);
        const scale = UNIT_SCALE[unitTypeByUnit.get(rep.unitId) ?? ''] ?? 4;
        const values = generateValues(inds, rand, scale, target === 'draft');
        const note = rand() < 0.3 ? 'Số liệu tổng hợp từ báo cáo của các đơn vị trực thuộc (dữ liệu mẫu).' : null;
        try {
          let detail = await saveReportValues(rep.id, { version: rep.version, note, values }, unitActor);
          if (target === 'draft') {
            touched++;
            continue;
          }
          detail = await submitReport(rep.id, { version: detail.version }, unitActor);
          if (target === 'approved') await approveReport(rep.id, { note: 'Đã kiểm tra, số liệu phù hợp.' }, officer);
          if (target === 'returned') await returnReport(rep.id, { reason: 'Đề nghị rà soát lại số liệu vụ việc đã giải quyết và bổ sung thuyết minh.' }, officer);
        } catch (e) {
          if (isAppError(e)) throw new SeedError(`Tạo số liệu mẫu thất bại (${pp.templateCode} ${pp.index}/${pp.year}, đơn vị ${rep.unitId}): ${e.code} ${e.message} ${JSON.stringify(e.details ?? '')}`);
          throw e;
        }
        touched++;
      }
      log(`Kỳ ${period.name} (${pp.templateCode}): xử lý ${touched} báo cáo.`);
    }

    // Hạn nộp đã qua → làm thời điểm nộp/duyệt thực tế hợp lý (dữ liệu mẫu), chỉ khi chưa có giờ giả lập.
    if (period.dueAt.getTime() < Date.now()) await backdate(period.id, period.dueAt);

    if (pp.close && period.status === 'OPEN') {
      await closePeriod(period.id, officer);
      log(`Đã khóa sổ ${period.name} (${pp.templateCode}).`);
    }
  }
}

/**
 * Dữ liệu mẫu: dịch thời điểm gửi/duyệt về quanh hạn nộp cho kỳ đã qua hạn (service dùng đồng hồ thật nên mọi
 * báo cáo mẫu đều "nộp muộn"). Khoảng 12% báo cáo giữ trạng thái nộp muộn.
 */
async function backdate(periodId: string, dueAt: Date): Promise<void> {
  const reports = await prisma.report.findMany({ where: { periodId, status: { in: ['SUBMITTED', 'APPROVED', 'RETURNED'] } } });
  const DAY = 86_400_000;
  for (const r of reports) {
    // Đã chỉnh trước đó (không còn là "vừa gửi hôm nay") thì bỏ qua.
    if (!r.submittedAt || r.submittedAt.getTime() < dueAt.getTime() - 20 * DAY) continue;
    const rand = rng(`late|${r.id}`);
    const late = rand() < 0.12;
    const submittedAt = new Date(dueAt.getTime() + (late ? 1 + Math.floor(rand() * 3) : -(1 + Math.floor(rand() * 8))) * DAY - Math.floor(rand() * 8) * 3_600_000);
    const reviewedAt = r.reviewedAt ? new Date(Math.min(submittedAt.getTime() + (1 + Math.floor(rand() * 3)) * DAY, Date.now())) : null;
    await prisma.$transaction([
      prisma.report.update({ where: { id: r.id }, data: { submittedAt, isLate: late, ...(reviewedAt ? { reviewedAt } : {}) } }),
      prisma.reportHistory.updateMany({ where: { reportId: r.id, action: 'SUBMIT' }, data: { createdAt: submittedAt } }),
      ...(reviewedAt ? [prisma.reportHistory.updateMany({ where: { reportId: r.id, action: 'APPROVE' }, data: { createdAt: reviewedAt } })] : []),
    ]);
  }
}

// ---------------------------------------------------------------- main

async function main(): Promise<void> {
  // 13.18: từ chối ngay từ đầu (trước khi ghi bất cứ gì) khi nạp dữ liệu mẫu ở production.
  if (env.SEED_DEMO_DATA && env.isProduction && !env.SEED_DEMO_ALLOW_PRODUCTION) {
    throw new SeedError('Từ chối nạp dữ liệu mẫu (SEED_DEMO_DATA=true) khi NODE_ENV=production. Tắt SEED_DEMO_DATA, hoặc đặt SEED_DEMO_ALLOW_PRODUCTION=true nếu thật sự muốn.');
  }
  await seedAdmin();
  if (!env.SEED_DEMO_DATA) {
    log('SEED_DEMO_DATA không bật — bỏ qua dữ liệu mẫu.');
    return;
  }
  const { units } = await seedCatalog();
  const accounts = await seedDemoUsers(units);
  const ordered = await prisma.unit.findMany({ orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }], select: { id: true } });
  const unitOrder = new Map(ordered.map((u, i) => [u.id, i]));
  const unitTypeByUnit = new Map(units.map((u) => [u.id, u.unitTypeCode]));
  await seedDemoReports(accounts, unitOrder, unitTypeByUnit);
  log('Hoàn tất.');
}

main()
  .catch((err: unknown) => {
    if (err instanceof SeedError) console.error(`[seed] LỖI: ${err.message}`);
    else console.error('[seed] LỖI không xác định:', err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDb());
