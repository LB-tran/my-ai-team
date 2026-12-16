/**
 * Kỳ báo cáo — ARCHITECTURE.md mục 6.1, 6.2.
 * Mọi chuyển trạng thái kỳ dùng compare-and-set (`updateMany where status = X`) trong transaction:
 * hai request mở/khóa đồng thời chỉ một request thành công.
 */
import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import type { Paginated, PageQuery, Period, PeriodProgressResult, PeriodStatus } from '@/core/domain';
import { normalizePage } from '@/core/domain';
import { conflict, fieldError, forbidden, invalidState, notFound, validationError } from '@/core/errors';
import { can } from '@/core/permissions';
import type { Permission } from '@/core/permissions';
import { isValidPeriodYear, periodIndexError, periodName } from '@/core/period';
import type { Actor } from '@/auth/context';
import { diffFields, writeAudit } from './audit-service';
import type { Db } from './mappers';
import {
  emptyProgress,
  parseDateOnly,
  periodDtoInclude,
  progressByPeriod,
  reportSummaryInclude,
  toPeriodDto,
  toPeriodDtos,
  toReportSummary,
  withUniqueGuard,
} from './mappers';

function assertCan(actor: Actor, perm: Permission): void {
  if (!can(actor.role, perm)) throw forbidden();
}

async function loadPeriodDto(id: string, db: Db = prisma): Promise<Period> {
  const p = await db.reportPeriod.findUnique({ where: { id }, include: periodDtoInclude });
  if (!p) throw notFound('Không tìm thấy kỳ báo cáo.');
  const progress = await progressByPeriod([id], db);
  return toPeriodDto(p, progress.get(id));
}

/**
 * Đơn vị hiệu lực của biểu mẫu (mục 6.1): đơn vị đang hoạt động thuộc khối được giao ∪ đơn vị được giao riêng.
 */
export async function effectiveUnitIds(templateId: string, db: Db = prisma): Promise<string[]> {
  const units = await db.unit.findMany({
    where: {
      isActive: true,
      OR: [{ unitType: { templates: { some: { templateId } } } }, { templates: { some: { templateId } } }],
    },
    select: { id: true },
    orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
  });
  return units.map((u) => u.id);
}

// ---------- Đọc ----------

export type PeriodFilter = PageQuery & { templateId?: string; year?: number; status?: PeriodStatus };

export async function listPeriods(filter: PeriodFilter, actor: Actor): Promise<Paginated<Period>> {
  assertCan(actor, 'period.read');
  const { page, pageSize, skip, take } = normalizePage(filter);
  const where: Prisma.ReportPeriodWhereInput = {
    ...(filter.templateId ? { templateId: filter.templateId } : {}),
    ...(filter.year !== undefined ? { year: filter.year } : {}),
    ...(filter.status ? { status: filter.status } : {}),
  };
  const [total, rows] = await prisma.$transaction([
    prisma.reportPeriod.count({ where }),
    prisma.reportPeriod.findMany({
      where,
      include: periodDtoInclude,
      orderBy: [{ year: 'desc' }, { dueAt: 'desc' }, { index: 'desc' }, { id: 'asc' }],
      skip,
      take,
    }),
  ]);
  return { data: await toPeriodDtos(rows), meta: { page, pageSize, total } };
}

export async function getPeriod(id: string, actor: Actor): Promise<Period> {
  assertCan(actor, 'period.read');
  return loadPeriodDto(id);
}

/** `GET /periods/:id/progress` — tổng hợp tiến độ + toàn bộ báo cáo của kỳ (sắp theo khối, đơn vị). */
export async function getPeriodProgress(id: string, actor: Actor): Promise<PeriodProgressResult> {
  assertCan(actor, 'period.read');
  const exists = await prisma.reportPeriod.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound('Không tìm thấy kỳ báo cáo.');
  const [progress, reports] = await Promise.all([
    progressByPeriod([id]),
    prisma.report.findMany({
      where: { periodId: id },
      include: reportSummaryInclude,
      orderBy: [{ unit: { unitType: { sortOrder: 'asc' } } }, { unit: { sortOrder: 'asc' } }, { unit: { code: 'asc' } }],
    }),
  ]);
  return { summary: progress.get(id) ?? emptyProgress(), reports: reports.map(toReportSummary) };
}

// ---------- Tạo / sửa ----------

export type CreatePeriodInput = {
  templateId: string;
  year: number;
  index: number;
  dueAt: Date | string;
  dataFrom?: string | Date | null;
  dataTo?: string | Date | null;
};

function parseDueAt(v: Date | string): Date {
  const d = v instanceof Date ? v : new Date(v);
  if (Number.isNaN(d.getTime())) throw fieldError('dueAt', 'Hạn nộp không hợp lệ.');
  return d;
}

function checkDataRange(from: Date | null, to: Date | null): void {
  if (from && to && from.getTime() > to.getTime()) {
    throw validationError([{ path: 'dataTo', message: 'Ngày kết thúc kỳ số liệu phải sau ngày bắt đầu.' }], 'Ngày kết thúc kỳ số liệu phải sau ngày bắt đầu.');
  }
}

export async function createPeriod(input: CreatePeriodInput, actor: Actor): Promise<Period> {
  assertCan(actor, 'period.manage');
  if (!isValidPeriodYear(input.year)) throw fieldError('year', 'Năm phải từ 2000 đến 2100.');
  const template = await prisma.reportTemplate.findUnique({ where: { id: input.templateId }, select: { id: true, periodType: true, isActive: true } });
  if (!template) throw fieldError('templateId', 'Biểu mẫu không tồn tại.');
  if (!template.isActive) throw fieldError('templateId', 'Biểu mẫu đã ngừng sử dụng.');
  const idxErr = periodIndexError(template.periodType, input.index);
  if (idxErr) throw fieldError('index', idxErr);

  const dueAt = parseDueAt(input.dueAt);
  const dataFrom = input.dataFrom ? parseDateOnly(input.dataFrom, 'dataFrom') : null;
  const dataTo = input.dataTo ? parseDateOnly(input.dataTo, 'dataTo') : null;
  checkDataRange(dataFrom, dataTo);

  const id = await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const p = await tx.reportPeriod.create({
          data: {
            templateId: template.id,
            year: input.year,
            index: input.index,
            name: periodName(template.periodType, input.year, input.index),
            dueAt,
            dataFrom,
            dataTo,
            status: 'DRAFT',
            createdById: actor.userId,
          },
          select: { id: true, name: true },
        });
        await writeAudit(tx, {
          action: 'period.create',
          actor,
          entityType: 'ReportPeriod',
          entityId: p.id,
          detail: { templateId: template.id, year: input.year, index: input.index, name: p.name, dueAt },
        });
        return p.id;
      }),
    'Kỳ báo cáo này đã tồn tại cho biểu mẫu.',
  );
  return loadPeriodDto(id);
}

export type UpdatePeriodInput = { dueAt?: Date | string; dataFrom?: string | Date | null; dataTo?: string | Date | null };

/**
 * Sửa hạn nộp / kỳ số liệu. Không cho sửa khi kỳ đã khóa sổ.
 * Đổi hạn nộp KHÔNG tính lại `isLate` của báo cáo đã gửi (giữ nguyên sự thật tại thời điểm gửi).
 */
export async function updatePeriod(id: string, input: UpdatePeriodInput, actor: Actor): Promise<Period> {
  assertCan(actor, 'period.manage');
  await prisma.$transaction(async (tx) => {
    const before = await tx.reportPeriod.findUnique({ where: { id } });
    if (!before) throw notFound('Không tìm thấy kỳ báo cáo.');
    if (before.status === 'CLOSED') throw invalidState('Kỳ báo cáo đã khóa sổ, không thể sửa.');
    const data: Prisma.ReportPeriodUpdateInput = {};
    if (input.dueAt !== undefined) data.dueAt = parseDueAt(input.dueAt);
    if (input.dataFrom !== undefined) data.dataFrom = input.dataFrom ? parseDateOnly(input.dataFrom, 'dataFrom') : null;
    if (input.dataTo !== undefined) data.dataTo = input.dataTo ? parseDateOnly(input.dataTo, 'dataTo') : null;
    const from = data.dataFrom !== undefined ? (data.dataFrom as Date | null) : before.dataFrom;
    const to = data.dataTo !== undefined ? (data.dataTo as Date | null) : before.dataTo;
    checkDataRange(from, to);
    // CAS theo trạng thái để không ghi đè lên kỳ vừa bị khóa sổ đồng thời.
    const r = await tx.reportPeriod.updateMany({ where: { id, status: before.status }, data: data as Prisma.ReportPeriodUpdateManyMutationInput });
    if (r.count === 0) throw invalidState('Kỳ báo cáo vừa thay đổi trạng thái. Vui lòng tải lại.');
    const changes = diffFields(before as unknown as Record<string, unknown>, data as Record<string, unknown>, ['dueAt', 'dataFrom', 'dataTo']);
    if (Object.keys(changes).length > 0) {
      await writeAudit(tx, { action: 'period.update', actor, entityType: 'ReportPeriod', entityId: id, detail: { changes } });
    }
  });
  return loadPeriodDto(id);
}

// ---------- Chuyển trạng thái ----------

async function casStatus(tx: Prisma.TransactionClient, id: string, from: PeriodStatus, data: Prisma.ReportPeriodUpdateManyMutationInput): Promise<void> {
  const r = await tx.reportPeriod.updateMany({ where: { id, status: from }, data });
  if (r.count === 1) return;
  const cur = await tx.reportPeriod.findUnique({ where: { id }, select: { status: true } });
  if (!cur) throw notFound('Không tìm thấy kỳ báo cáo.');
  const msg: Record<PeriodStatus, string> = {
    DRAFT: 'Chỉ mở được kỳ báo cáo chưa mở.',
    OPEN: 'Chỉ khóa sổ được kỳ báo cáo đang mở.',
    CLOSED: 'Chỉ mở lại được kỳ báo cáo đã khóa sổ.',
  };
  throw invalidState(msg[from]);
}

/**
 * Mở kỳ (DRAFT → OPEN) trong MỘT transaction: CAS trạng thái → chụp TemplateIndicator (chỉ tiêu đang hoạt động)
 * thành PeriodIndicator → tạo Report DRAFT cho mọi đơn vị hiệu lực. Lỗi ở bất kỳ bước nào → rollback toàn bộ.
 */
export async function openPeriod(id: string, actor: Actor): Promise<Period> {
  assertCan(actor, 'period.manage');
  await prisma.$transaction(
    async (tx) => {
      const period = await tx.reportPeriod.findUnique({ where: { id }, include: { template: { select: { id: true, isActive: true } } } });
      if (!period) throw notFound('Không tìm thấy kỳ báo cáo.');
      await casStatus(tx, id, 'DRAFT', { status: 'OPEN', openedAt: new Date(), closedAt: null });
      if (!period.template.isActive) throw conflict('Biểu mẫu đã ngừng sử dụng, không thể mở kỳ.');

      const links = await tx.templateIndicator.findMany({
        where: { templateId: period.templateId, indicator: { isActive: true } },
        select: { indicatorId: true, sortOrder: true, isRequired: true },
      });
      if (links.length === 0) throw conflict('Biểu mẫu chưa có chỉ tiêu đang hoạt động, không thể mở kỳ.');
      const unitIds = await effectiveUnitIds(period.templateId, tx);
      if (unitIds.length === 0) throw conflict('Biểu mẫu chưa được giao cho đơn vị nào đang hoạt động, không thể mở kỳ.');

      // Kỳ có thể đã từng có PeriodIndicator (dữ liệu cũ) → làm sạch rồi chụp lại.
      await tx.periodIndicator.deleteMany({ where: { periodId: id } });
      await tx.periodIndicator.createMany({
        data: links.map((l) => ({ periodId: id, indicatorId: l.indicatorId, sortOrder: l.sortOrder, isRequired: l.isRequired })),
      });
      const created = await tx.report.createMany({
        data: unitIds.map((unitId) => ({ periodId: id, unitId, status: 'DRAFT' as const })),
        skipDuplicates: true,
      });
      await writeAudit(tx, {
        action: 'period.open',
        actor,
        entityType: 'ReportPeriod',
        entityId: id,
        detail: { indicators: links.length, reportsCreated: created.count },
      });
    },
    { timeout: 30_000 },
  );
  return loadPeriodDto(id);
}

/** Khóa sổ (OPEN → CLOSED): đơn vị không sửa/gửi/rút được nữa; Ban vẫn duyệt được báo cáo đã gửi. */
export async function closePeriod(id: string, actor: Actor): Promise<Period> {
  assertCan(actor, 'period.manage');
  await prisma.$transaction(async (tx) => {
    await casStatus(tx, id, 'OPEN', { status: 'CLOSED', closedAt: new Date() });
    await writeAudit(tx, { action: 'period.close', actor, entityType: 'ReportPeriod', entityId: id });
  });
  return loadPeriodDto(id);
}

/** Mở lại (CLOSED → OPEN). */
export async function reopenPeriod(id: string, actor: Actor): Promise<Period> {
  assertCan(actor, 'period.manage');
  await prisma.$transaction(async (tx) => {
    await casStatus(tx, id, 'CLOSED', { status: 'OPEN', closedAt: null });
    await writeAudit(tx, { action: 'period.reopen', actor, entityType: 'ReportPeriod', entityId: id });
  });
  return loadPeriodDto(id);
}

/**
 * Đồng bộ đơn vị (chỉ khi kỳ OPEN): thêm Report cho đơn vị mới được giao; không xóa báo cáo đã có
 * (kể cả của đơn vị đã bị vô hiệu/bỏ giao — giữ nguyên dữ liệu lịch sử).
 */
export async function syncPeriodUnits(id: string, actor: Actor): Promise<Period> {
  assertCan(actor, 'period.manage');
  await prisma.$transaction(async (tx) => {
    // Khóa chia sẻ dòng kỳ để không chạy song song với khóa sổ.
    const rows = await tx.$queryRaw<Array<{ templateId: string; status: string }>>`
      SELECT "templateId", status::text AS status FROM "ReportPeriod" WHERE id = ${id} FOR SHARE`;
    const p = rows[0];
    if (!p) throw notFound('Không tìm thấy kỳ báo cáo.');
    if (p.status !== 'OPEN') throw invalidState('Chỉ đồng bộ đơn vị khi kỳ báo cáo đang mở.');
    const unitIds = await effectiveUnitIds(p.templateId, tx);
    const created = unitIds.length
      ? await tx.report.createMany({ data: unitIds.map((unitId) => ({ periodId: id, unitId, status: 'DRAFT' as const })), skipDuplicates: true })
      : { count: 0 };
    await writeAudit(tx, { action: 'period.sync_units', actor, entityType: 'ReportPeriod', entityId: id, detail: { reportsCreated: created.count } });
  });
  return loadPeriodDto(id);
}

