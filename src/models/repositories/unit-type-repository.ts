import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import type { Actor } from '@/auth/context';
import type { UnitType } from '@/core/domain';
import { notFound } from '@/core/errors';
import { diffFields, writeAudit } from '@/services/audit-service';
import { withUniqueGuard } from '@/services/mappers';
import { defined } from './helpers';

const include = { _count: { select: { units: true } } } as const;
type Row = Prisma.UnitTypeGetPayload<{ include: typeof include }>;

export const toUnitTypeDto = (r: Row): UnitType => ({
  id: r.id,
  code: r.code,
  name: r.name,
  sortOrder: r.sortOrder,
  isActive: r.isActive,
  unitCount: r._count.units,
});

export type UnitTypeInput = { code: string; name: string; sortOrder?: number; isActive?: boolean };

export async function listUnitTypes(filter: { isActive?: boolean }): Promise<UnitType[]> {
  const rows = await prisma.unitType.findMany({
    where: filter.isActive === undefined ? {} : { isActive: filter.isActive },
    orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
    include,
  });
  return rows.map(toUnitTypeDto);
}

async function load(id: string): Promise<UnitType> {
  const r = await prisma.unitType.findUnique({ where: { id }, include });
  if (!r) throw notFound('Không tìm thấy loại đơn vị.');
  return toUnitTypeDto(r);
}

export async function createUnitType(input: UnitTypeInput, actor: Actor): Promise<UnitType> {
  const id = await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const r = await tx.unitType.create({
          data: { code: input.code, name: input.name, sortOrder: input.sortOrder ?? 0, isActive: input.isActive ?? true },
        });
        await writeAudit(tx, { action: 'unit_type.create', actor, entityType: 'UnitType', entityId: r.id, detail: { code: r.code, name: r.name } });
        return r.id;
      }),
    'Mã loại đơn vị đã tồn tại.',
  );
  return load(id);
}

export async function updateUnitType(id: string, input: Partial<UnitTypeInput>, actor: Actor): Promise<UnitType> {
  await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const before = await tx.unitType.findUnique({ where: { id } });
        if (!before) throw notFound('Không tìm thấy loại đơn vị.');
        const data = defined(input);
        await tx.unitType.update({ where: { id }, data });
        await writeAudit(tx, {
          action: 'unit_type.update',
          actor,
          entityType: 'UnitType',
          entityId: id,
          detail: { code: before.code, changes: diffFields(before, data, ['code', 'name', 'sortOrder', 'isActive']) },
        });
      }),
    'Mã loại đơn vị đã tồn tại.',
  );
  return load(id);
}
