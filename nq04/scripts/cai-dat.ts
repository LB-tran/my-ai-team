// Cài đặt: cập nhật cấu trúc CSDL rồi tạo đúng một tài khoản quantri (mục 10.2).
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { taoDb } from '@/models/db';
import { THU_MUC_GOC } from '@/models/duong-dan';
import { env } from '@/models/env';
import { CAU_CSDL_BI_KHOA, LoiLenh, chayLenh, laCsdlBiKhoa, nhapMatKhauQuanTri } from './chung';

// Còn migration chưa áp dụng? Đóng kết nối ngay, vì Prisma không migrate được khi CSDL đang bị giữ.
async function canCapNhat(): Promise<boolean> {
  const db = await taoDb(env.DATABASE_URL);
  try {
    const daChay = await db.$queryRaw<{ migration_name: string }[]>`
      SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
    const ten = new Set(daChay.map((d) => d.migration_name));
    return readdirSync(path.join(THU_MUC_GOC, 'prisma', 'migrations'), { withFileTypes: true }).some(
      (t) => t.isDirectory() && !ten.has(t.name),
    );
  } catch {
    return true; // CSDL mới, chưa có bảng theo dõi migration
  } finally {
    await db.$disconnect();
  }
}

// Gọi thẳng Prisma bằng node để chạy được cả trên Windows.
async function capNhatCsdl(): Promise<void> {
  if (!(await canCapNhat())) return;
  const goi = createRequire(import.meta.url).resolve('prisma/package.json');
  const r = spawnSync(process.execPath, [path.join(path.dirname(goi), 'build', 'index.js'), 'migrate', 'deploy'], {
    cwd: THU_MUC_GOC,
    env: { ...process.env, DATABASE_URL: env.DATABASE_URL },
    encoding: 'utf8',
  });
  if (r.status !== 0 && laCsdlBiKhoa({ message: r.stderr + r.stdout })) throw new LoiLenh(CAU_CSDL_BI_KHOA);
  if (r.status !== 0) throw new LoiLenh(`Không tạo được cơ sở dữ liệu.\n${r.stdout ?? ''}${r.stderr ?? ''}`);
}

await chayLenh(async (dv) => {
  if (await dv.taiKhoan.daCoQuanTri()) {
    console.log('Tài khoản quantri đã có. Không thay đổi gì.');
    console.log('Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri');
    return;
  }
  await dv.taiKhoan.taoQuanTriBanDau(await nhapMatKhauQuanTri());
  console.log('Đã tạo tài khoản quantri.');
}, capNhatCsdl);
