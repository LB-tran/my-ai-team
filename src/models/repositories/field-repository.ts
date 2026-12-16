import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import type { Actor } from '@/auth/context';
import type { Field } from '@/core/domain';
import { notFound } from '@/core/errors';
import { diffFields, writeAudit } from '@/services/audit-service';
import { withUniqueGuard } from '@/services/mappers';
import { defined } from './helpers';

const include = { _count: { select: { indicators: true } } } as const;
type Row = Prisma.FieldGetPayload<{ include: typeof include }>;

export const toFieldDto = (r: Row): Field => ({
  id: r.id,
  code: r.code,
  name: r.name,
  sortOrder: r.sortOrder,
  isActive: r.isActive,
  indicatorCount: r._count.indicators,
});

export type FieldInput = { code: string; name: string; sortOrder?: number; isActive?: boolean };

export async function listFields(filter: { isActive?: boolean }): Promise<Field[]> {
  const rows = await prisma.field.findMany({
    where: filter.isActive === undefined ? {} : { isActive: filter.isActive },
    orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
    include,
  });
  return rows.map(toFieldDto);
}

async function load(id: string): Promise<Field> {
  const r = await prisma.field.findUnique({ where: { id }, include });
  if (!r) throw notFound('Không tìm thấy lĩnh vực.');
  return toFieldDto(r);
}

export async function createField(input: FieldInput, actor: Actor): Promise<Field> {
  const id = await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const r = await tx.field.create({ data: { code: input.code, name: input.name, sortOrder: input.sortOrder ?? 0, isActive: input.isActive ?? true } });
        await writeAudit(tx, { action: 'field.create', actor, entityType: 'Field', entityId: r.id, detail: { code: r.code, name: r.name } });
        return r.id;
      }),
    'Mã lĩnh vực đã tồn tại.',
  );
  return load(id);
}

export async function updateField(id: string, input: Partial<FieldInput>, actor: Actor): Promise<Field> {
  await withUniqueGuard(
    () =>
      prisma.$transaction(async (tx) => {
        const before = await tx.field.findUnique({ where: { id } });
        if (!before) throw notFound('Không tìm thấy lĩnh vực.');
        const data = defined(input);
        await tx.field.update({ where: { id }, data });
        await writeAudit(tx, {
          action: 'field.update',
          actor,
          entityType: 'Field',
          entityId: id,
          detail: { code: before.code, changes: diffFields(before, data, ['code', 'name', 'sortOrder', 'isActive']) },
        });
      }),
    'Mã lĩnh vực đã tồn tại.',
  );
  return load(id);
}
