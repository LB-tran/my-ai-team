import { prisma } from '@/models/db';
import type { AggregationMethod, ChildRule, Prisma, ValueType } from '@/models/db';
import type { Actor } from '@/auth/context';
import type { Indicator } from '@/core/domain';
import { checkIndicatorTree } from '@/core/indicator-tree';
import { conflict, fieldError, notFound } from '@/core/errors';
import { diffFields, writeAudit } from '@/services/audit-service';
import { ref, withUniqueGuard } from '@/services/mappers';
import { containsAny, defined } from './helpers';

export const indicatorInclude = { field: { select: { id: true, code: true, name: true } } } as const;
type Row = Prisma.IndicatorGetPayload<{ include: typeof indicatorInclude }>;

export const toIndicatorDto = (r: Row): Indicator => ({
  id: r.id,
  code: r.code,
  name: r.name,
  field: ref(r.field),
  parentId: r.parentId,
  unitLabel: r.unitLabel,
  valueType: r.valueType,
  aggregation: r.aggregation,
  childRule: r.childRule,
  cumulative: r.cumulative,
  description: r.description,
  sortOrder: r.sortOrder,
  isActive: r.isActive,
});

export type IndicatorInput = {
  code: string;
  name: string;
  fieldId: string;
  parentId?: string | null;
  unitLabel: string;
  valueType: ValueType;
  aggregation: AggregationMethod;
  childRule: ChildRule;
  cumulative?: boolean;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
};

export async function listIndicators(filter: { fieldId?: string; search?: string; isActive?: boolean }): Promise<Indicator[]> {
  const where: Prisma.IndicatorWhereInput = {
    ...(filter.fieldId ? { fieldId: filter.fieldId } : {}),
    ...(filter.isActive === undefined ? {} : { isActive: filter.isActive }),
    ...(filter.search ? { OR: containsAny(['code', 'name'], filter.search) as Prisma.IndicatorWhereInput[] } : {}),
  };
  const rows = await prisma.indicator.findMany({
    where,
    include: indicatorInclude,
    orderBy: [{ field: { sortOrder: 'asc' } }, { field: { code: 'asc' } }, { sortOrder: 'asc' }, { code: 'asc' }],
  });
  return rows.map(toIndicatorDto);
}

async function load(id: string): Promise<Indicator> {
  const r = await prisma.indicator.findUnique({ where: { id }, include: indicatorInclude });
  if (!r) throw notFound('Không tìm thấy chỉ tiêu.');
  return toIndicatorDto(r);
}

/** Kiểm tra lĩnh vực + cây chỉ tiêu (cha cùng lĩnh vực, không vòng, ≤ 3 cấp). */
async function assertTree(tx: Prisma.TransactionClient, candidate: { id: string | null; fieldId: string; parentId: string | null }): Promise<void> {
  const field = await tx.field.findUnique({ where: { id: candidate.fieldId }, select: { id: true } });
  if (!field) throw fieldError('fieldId', 'Lĩnh vực không tồn tại.');
  const nodes = await tx.indicator.findMany({ select: { id: true, fieldId: true, parentId: true } });
  const res = checkIndicatorTree(nodes, candidate);
  if (!res.ok) throw fieldError(res.path, res.message);
}

export async function createIndicator(input: IndicatorInput, actor: Actor): Promise<Indicator> {
  const id = await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const parentId = input.parentId ?? null;
        await assertTree(tx, { id: null, fieldId: input.fieldId, parentId });
        const r = await tx.indicator.create({
          data: {
            code: input.code,
            name: input.name,
            fieldId: input.fieldId,
            parentId,
            unitLabel: input.unitLabel,
            valueType: input.valueType,
            aggregation: input.aggregation,
            childRule: input.childRule,
            cumulative: input.cumulative ?? true,
            description: input.description ?? null,
            sortOrder: input.sortOrder ?? 0,
            isActive: input.isActive ?? true,
          },
        });
        await writeAudit(tx, { action: 'indicator.create', actor, entityType: 'Indicator', entityId: r.id, detail: { code: r.code, name: r.name, fieldId: r.fieldId, parentId } });
        return r.id;
      }),
    'Mã chỉ tiêu đã tồn tại.',
  );
  return load(id);
}

export async function updateIndicator(id: string, input: Partial<IndicatorInput>, actor: Actor): Promise<Indicator> {
  await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const before = await tx.indicator.findUnique({ where: { id } });
        if (!before) throw notFound('Không tìm thấy chỉ tiêu.');
        const data = defined(input);
        // 13.17: không đổi valueType khi đã có số liệu hoặc đã nằm trong ảnh chụp của kỳ.
        if (data.valueType !== undefined && data.valueType !== before.valueType) {
          const [values, snapshots] = await Promise.all([
            tx.reportValue.count({ where: { indicatorId: id } }),
            tx.periodIndicator.count({ where: { indicatorId: id } }),
          ]);
          if (values > 0 || snapshots > 0) {
            throw conflict('Không thể đổi kiểu giá trị của chỉ tiêu đã có số liệu hoặc đã được dùng trong kỳ báo cáo.');
          }
        }
        const fieldId = data.fieldId ?? before.fieldId;
        const parentId = input.parentId === undefined ? before.parentId : input.parentId;
        if (fieldId !== before.fieldId || parentId !== before.parentId) await assertTree(tx, { id, fieldId, parentId });
        await tx.indicator.update({ where: { id }, data: { ...data, ...(input.parentId === undefined ? {} : { parentId }) } });
        await writeAudit(tx, {
          action: 'indicator.update',
          actor,
          entityType: 'Indicator',
          entityId: id,
          detail: {
            code: before.code,
            changes: diffFields(before, { ...data, parentId }, ['code', 'name', 'fieldId', 'parentId', 'unitLabel', 'valueType', 'aggregation', 'childRule', 'cumulative', 'description', 'sortOrder', 'isActive']),
          },
        });
      }),
    'Mã chỉ tiêu đã tồn tại.',
  );
  return load(id);
}
