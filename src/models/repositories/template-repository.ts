import { prisma } from '@/models/db';
import type { PeriodType, Prisma } from '@/models/db';
import type { Actor } from '@/auth/context';
import type { TemplateDetail, TemplateSummary } from '@/core/domain';
import { fieldError, notFound, validationError } from '@/core/errors';
import { diffFields, writeAudit } from '@/services/audit-service';
import { effectiveUnitIds } from '@/services/period-service';
import { ref, withUniqueGuard } from '@/services/mappers';
import { defined } from './helpers';
import { indicatorInclude, toIndicatorDto } from './indicator-repository';

type SummaryRow = Prisma.ReportTemplateGetPayload<{ include: { _count: { select: { indicators: true } } } }>;

const toSummary = (r: SummaryRow, unitCount: number): TemplateSummary => ({
  id: r.id,
  code: r.code,
  name: r.name,
  description: r.description,
  periodType: r.periodType,
  isActive: r.isActive,
  indicatorCount: r._count.indicators,
  unitCount,
});

export async function listTemplates(filter: { isActive?: boolean }): Promise<TemplateSummary[]> {
  const rows = await prisma.reportTemplate.findMany({
    where: filter.isActive === undefined ? {} : { isActive: filter.isActive },
    orderBy: [{ periodType: 'asc' }, { code: 'asc' }],
    include: { _count: { select: { indicators: true } } },
  });
  return Promise.all(rows.map(async (r) => toSummary(r, (await effectiveUnitIds(r.id)).length)));
}

export async function getTemplate(id: string): Promise<TemplateDetail> {
  const r = await prisma.reportTemplate.findUnique({
    where: { id },
    include: {
      _count: { select: { indicators: true } },
      indicators: { include: { indicator: { include: indicatorInclude } }, orderBy: [{ sortOrder: 'asc' }, { indicator: { code: 'asc' } }] },
      unitTypes: { include: { unitType: { select: { id: true, code: true, name: true, sortOrder: true } } } },
      units: { include: { unit: { select: { id: true, code: true, name: true, sortOrder: true } } } },
    },
  });
  if (!r) throw notFound('Không tìm thấy biểu mẫu.');
  const bySort = <T extends { sortOrder: number; code: string }>(a: T, b: T): number => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code);
  return {
    ...toSummary(r, (await effectiveUnitIds(id)).length),
    indicators: r.indicators.map((l) => ({ indicator: toIndicatorDto(l.indicator), sortOrder: l.sortOrder, isRequired: l.isRequired })),
    assignments: {
      unitTypes: r.unitTypes.map((l) => l.unitType).sort(bySort).map(ref),
      units: r.units.map((l) => l.unit).sort(bySort).map(ref),
    },
  };
}

export type TemplateCreateInput = { code: string; name: string; description?: string | null; periodType: PeriodType };
export type TemplateUpdateInput = { name?: string; description?: string | null; isActive?: boolean };

export async function createTemplate(input: TemplateCreateInput, actor: Actor): Promise<TemplateDetail> {
  const id = await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const r = await tx.reportTemplate.create({
          data: { code: input.code, name: input.name, description: input.description ?? null, periodType: input.periodType },
        });
        await writeAudit(tx, { action: 'template.create', actor, entityType: 'ReportTemplate', entityId: r.id, detail: { code: r.code, name: r.name, periodType: r.periodType } });
        return r.id;
      }),
    'Mã biểu mẫu đã tồn tại.',
  );
  return getTemplate(id);
}

export async function updateTemplate(id: string, input: TemplateUpdateInput, actor: Actor): Promise<TemplateDetail> {
  await prisma.$transaction(async (tx) => {
    const before = await tx.reportTemplate.findUnique({ where: { id } });
    if (!before) throw notFound('Không tìm thấy biểu mẫu.');
    const data = defined(input);
    await tx.reportTemplate.update({ where: { id }, data });
    await writeAudit(tx, {
      action: 'template.update',
      actor,
      entityType: 'ReportTemplate',
      entityId: id,
      detail: { code: before.code, changes: diffFields(before, data, ['name', 'description', 'isActive']) },
    });
  });
  return getTemplate(id);
}

export type TemplateIndicatorItem = { indicatorId: string; sortOrder: number; isRequired: boolean };

/** Thay toàn bộ danh sách chỉ tiêu của biểu mẫu (không ảnh hưởng kỳ đã mở nhờ PeriodIndicator). */
export async function setTemplateIndicators(id: string, items: TemplateIndicatorItem[], actor: Actor): Promise<TemplateDetail> {
  await prisma.$transaction(async (tx) => {
    const t = await tx.reportTemplate.findUnique({ where: { id }, select: { id: true, code: true } });
    if (!t) throw notFound('Không tìm thấy biểu mẫu.');

    const issues = [] as { path: string; message: string }[];
    const seen = new Set<string>();
    items.forEach((it, i) => {
      if (seen.has(it.indicatorId)) issues.push({ path: `items.${i}.indicatorId`, message: 'Chỉ tiêu bị trùng trong danh sách.' });
      seen.add(it.indicatorId);
    });
    const [existing, current] = await Promise.all([
      tx.indicator.findMany({ where: { id: { in: [...seen] } }, select: { id: true, isActive: true } }),
      tx.templateIndicator.findMany({ where: { templateId: id }, select: { indicatorId: true } }),
    ]);
    const known = new Map(existing.map((e) => [e.id, e.isActive]));
    const already = new Set(current.map((c) => c.indicatorId));
    items.forEach((it, i) => {
      if (!known.has(it.indicatorId)) issues.push({ path: `items.${i}.indicatorId`, message: 'Chỉ tiêu không tồn tại.' });
      else if (!known.get(it.indicatorId) && !already.has(it.indicatorId)) issues.push({ path: `items.${i}.indicatorId`, message: 'Chỉ tiêu đã ngừng hoạt động.' });
    });
    if (issues.length > 0) throw validationError(issues, issues[0]?.message);

    await tx.templateIndicator.deleteMany({ where: { templateId: id } });
    if (items.length > 0) {
      await tx.templateIndicator.createMany({ data: items.map((it) => ({ templateId: id, indicatorId: it.indicatorId, sortOrder: it.sortOrder, isRequired: it.isRequired })) });
    }
    await writeAudit(tx, { action: 'template.set_indicators', actor, entityType: 'ReportTemplate', entityId: id, detail: { code: t.code, count: items.length } });
  });
  return getTemplate(id);
}

/** Thay toàn bộ phạm vi giao biểu mẫu (theo khối và theo đơn vị). */
export async function setTemplateAssignments(id: string, input: { unitTypeIds: string[]; unitIds: string[] }, actor: Actor): Promise<TemplateDetail> {
  const unitTypeIds = [...new Set(input.unitTypeIds)];
  const unitIds = [...new Set(input.unitIds)];
  await prisma.$transaction(async (tx) => {
    const t = await tx.reportTemplate.findUnique({ where: { id }, select: { id: true, code: true } });
    if (!t) throw notFound('Không tìm thấy biểu mẫu.');
    const [types, units] = await Promise.all([
      tx.unitType.findMany({ where: { id: { in: unitTypeIds } }, select: { id: true } }),
      tx.unit.findMany({ where: { id: { in: unitIds } }, select: { id: true } }),
    ]);
    if (types.length !== unitTypeIds.length) throw fieldError('unitTypeIds', 'Có loại đơn vị không tồn tại.');
    if (units.length !== unitIds.length) throw fieldError('unitIds', 'Có đơn vị không tồn tại.');

    await tx.templateUnitType.deleteMany({ where: { templateId: id } });
    await tx.templateUnit.deleteMany({ where: { templateId: id } });
    if (unitTypeIds.length > 0) await tx.templateUnitType.createMany({ data: unitTypeIds.map((unitTypeId) => ({ templateId: id, unitTypeId })) });
    if (unitIds.length > 0) await tx.templateUnit.createMany({ data: unitIds.map((unitId) => ({ templateId: id, unitId })) });
    await writeAudit(tx, {
      action: 'template.set_assignments',
      actor,
      entityType: 'ReportTemplate',
      entityId: id,
      detail: { code: t.code, unitTypes: unitTypeIds.length, units: unitIds.length },
    });
  });
  return getTemplate(id);
}
