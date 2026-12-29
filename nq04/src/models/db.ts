// Kết nối CSDL (ARCHITECTURE.md mục 5.4). Import tệp này không tự mở CSDL nào.
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../../prisma/generated/client';
import { chuanBiCsdl } from './duong-dan';
import { env } from './env';

export * from '../../prisma/generated/client';

// Tạo client theo URL "file:..." và thiết lập PRAGMA. Test dùng hàm này để mở CSDL tạm riêng.
export async function taoDb(url: string): Promise<PrismaClient> {
  const client = new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: chuanBiCsdl(url) }),
  });
  try {
    await client.$queryRaw`PRAGMA journal_mode = WAL`;
    await client.$queryRaw`PRAGMA busy_timeout = 5000`;
    // Để "INSERT OR REPLACE" cũng kích hoạt trigger chặn xóa nhật ký.
    await client.$executeRaw`PRAGMA recursive_triggers = ON`;
    const [dong] = await client.$queryRaw<{ foreign_keys: number | bigint }[]>`PRAGMA foreign_keys`;
    if (Number(dong?.foreign_keys) !== 1) {
      throw new Error('CSDL chưa bật kiểm khóa ngoại (PRAGMA foreign_keys). Dừng khởi động.');
    }
  } catch (loi) {
    await client.$disconnect();
    throw loi;
  }
  return client;
}

let dungChung: Promise<PrismaClient> | undefined;

// Client mặc định dùng chung, mở ở lần gọi đầu tiên.
export function layDb(): Promise<PrismaClient> {
  dungChung ??= taoDb(env.DATABASE_URL).catch((loi: unknown) => {
    dungChung = undefined;
    throw loi;
  });
  return dungChung;
}

export async function dongDb(): Promise<void> {
  const dangMo = dungChung;
  dungChung = undefined;
  if (dangMo) await (await dangMo).$disconnect();
}
