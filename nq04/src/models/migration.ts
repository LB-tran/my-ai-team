// Migration nào trong prisma/migrations chưa được áp dụng vào CSDL, và CSDL có migration nào
// mà mã không biết (ARCHITECTURE.md mục 17.11.2, 17.11.20). Chỉ đọc.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import type { PrismaClient } from './db';
import { THU_MUC_GOC } from './duong-dan';

export const CAU_CSDL_MOI_HON =
  'Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.';

const trongMa = (): string[] =>
  readdirSync(path.join(THU_MUC_GOC, 'prisma', 'migrations'), { withFileTypes: true })
    .filter((t) => t.isDirectory())
    .map((t) => t.name);

// CSDL mới chưa có bảng theo dõi migration. Lỗi khác (CSDL bị khóa, hỏng) thì để ném ra.
async function coBangTheoDoi(db: PrismaClient): Promise<boolean> {
  const dong = await db.$queryRaw<unknown[]>`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '_prisma_migrations'`;
  return dong.length > 0;
}

export async function migrationConThieu(db: PrismaClient): Promise<string[]> {
  if (!(await coBangTheoDoi(db))) return trongMa();
  const daChay = await db.$queryRaw<{ migration_name: string }[]>`
    SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
  const ten = new Set(daChay.map((d) => d.migration_name));
  return trongMa().filter((t) => !ten.has(t));
}

/** Kể cả migration đang dở: bản mới hơn đã bắt đầu đổi cấu trúc. */
export async function migrationKhongBiet(db: PrismaClient): Promise<string[]> {
  if (!(await coBangTheoDoi(db))) return [];
  const dong = await db.$queryRaw<{ migration_name: string }[]>`
    SELECT migration_name FROM _prisma_migrations WHERE rolled_back_at IS NULL`;
  const biet = new Set(trongMa());
  return dong.map((d) => d.migration_name).filter((t) => !biet.has(t));
}
