import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import type { Actor } from '@/auth/context';
import type { Paginated, PageQuery, Unit } from '@/core/domain';
import { normalizePage } from '@/core/domain';
import { fieldError, notFound } from '@/core/errors';
import { diffFields, writeAudit } from '@/services/audit-service';
import { ref, withUniqueGuard } from '@/services/mappers';
import { containsAny, defined } from './helpers';

const include = { unitType: { select: { id: true, code: true, name: true } }, _count: { select: { users: true } } } as const;
type Row = Prisma.UnitGetPayload<{ include: typeof include }>;

export const toUnitDto = (r: Row): Unit => ({
  id: r.id,
  code: r.code,
  name: r.name,
  shortName: r.shortName,
  unitType: ref(r.unitType),
  email: r.email,
  phone: r.phone,
  address: r.address,
  sortOrder: r.sortOrder,
  isActive: r.isActive,
  userCount: r._count.users,
});

export type UnitInput = {
  code: string;
  name: string;
  shortName?: string | null;
  unitTypeId: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  sortOrder?: number;
  isActive?: boolean;
};
export type UnitFilter = PageQuery & { search?: string; unitTypeId?: string; isActive?: boolean };

export async function listUnits(filter: UnitFilter): Promise<Paginated<Unit>> {
  const { page, pageSize, skip, take } = normalizePage(filter);
  const where: Prisma.UnitWhereInput = {
    ...(filter.unitTypeId ? { unitTypeId: filter.unitTypeId } : {}),
    ...(filter.isActive === undefined ? {} : { isActive: filter.isActive }),
    ...(filter.search ? { OR: containsAny(['code', 'name', 'shortName'], filter.search) as Prisma.UnitWhereInput[] } : {}),
  };
  const [total, rows] = await prisma.$transaction([
    prisma.unit.count({ where }),
    prisma.unit.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }], skip, take, include }),
  ]);
  return { data: rows.map(toUnitDto), meta: { page, pageSize, total } };
}

export async function getUnit(id: string): Promise<Unit> {
  const r = await prisma.unit.findUnique({ where: { id }, include });
  if (!r) throw notFound('Không tìm thấy đơn vị.');
  return toUnitDto(r);
}

async function assertUnitType(tx: Prisma.TransactionClient, unitTypeId: string, mustBeActive: boolean): Promise<void> {
  const t = await tx.unitType.findUnique({ where: { id: unitTypeId }, select: { isActive: true } });
  if (!t) throw fieldError('unitTypeId', 'Loại đơn vị không tồn tại.');
  if (mustBeActive && !t.isActive) throw fieldError('unitTypeId', 'Loại đơn vị đã ngừng hoạt động.');
}

export async function createUnit(input: UnitInput, actor: Actor): Promise<Unit> {
  const id = await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        await assertUnitType(tx, input.unitTypeId, true);
        const r = await tx.unit.create({
          data: {
            code: input.code,
            name: input.name,
            shortName: input.shortName ?? null,
            unitTypeId: input.unitTypeId,
            email: input.email ?? null,
            phone: input.phone ?? null,
            address: input.address ?? null,
            sortOrder: input.sortOrder ?? 0,
            isActive: input.isActive ?? true,
          },
        });
        await writeAudit(tx, { action: 'unit.create', actor, entityType: 'Unit', entityId: r.id, detail: { code: r.code, name: r.name, unitTypeId: r.unitTypeId } });
        return r.id;
      }),
    'Mã đơn vị đã tồn tại.',
  );
  return getUnit(id);
}

export async function updateUnit(id: string, input: Partial<UnitInput>, actor: Actor): Promise<Unit> {
  await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const before = await tx.unit.findUnique({ where: { id } });
        if (!before) throw notFound('Không tìm thấy đơn vị.');
        const data = defined(input);
        if (data.unitTypeId !== undefined && data.unitTypeId !== before.unitTypeId) await assertUnitType(tx, data.unitTypeId, true);
        await tx.unit.update({ where: { id }, data });
        await writeAudit(tx, {
          action: 'unit.update',
          actor,
          entityType: 'Unit',
          entityId: id,
          detail: { code: before.code, changes: diffFields(before, data, ['code', 'name', 'shortName', 'unitTypeId', 'email', 'phone', 'address', 'sortOrder', 'isActive']) },
        });
      }),
    'Mã đơn vị đã tồn tại.',
  );
  return getUnit(id);
}
