// Cài đặt: cập nhật cấu trúc CSDL rồi tạo đúng một tài khoản quantri (mục 10.2).
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { taoDb } from '@/models/db';
import { napDuLieuGocDot3 } from '@/models/du-lieu-goc';
import { THU_MUC_GOC } from '@/models/duong-dan';
import { env } from '@/models/env';
import { CAU_CSDL_MOI_HON, migrationConThieu, migrationKhongBiet } from '@/models/migration';
import { CAU_CSDL_BI_KHOA, LoiLenh, chayLenh, laCsdlBiKhoa, nhapMatKhauQuanTri } from './chung';

// Còn migration chưa áp dụng? Đóng kết nối ngay, vì Prisma không migrate được khi CSDL đang bị giữ.
async function canCapNhat(): Promise<boolean> {
  const db = await taoDb(env.DATABASE_URL);
  try {
    // CSDL của bản mới hơn: dừng trước mọi lệnh ghi. Không đọc được thì cũng dừng, không đoán.
    if ((await migrationKhongBiet(db)).length > 0) throw new LoiLenh(CAU_CSDL_MOI_HON);
    return (await migrationConThieu(db)).length > 0;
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

await chayLenh(async (dv, db) => {
  // Chỉ nạp khi còn trống. Không gọi dv.khoiDong(): nó dọn tệp tạm của máy chủ đang chạy.
  const danhMuc = await dv.danhMuc.khoiTao();
  if (danhMuc.soNhom > 0) console.log(`Đã nạp danh mục: ${danhMuc.soNhom} nhóm, ${danhMuc.soNhiemVu} nhiệm vụ.`);
  const dot3 = await napDuLieuGocDot3(db);
  if (dot3.soChiTieu + dot3.soKy + dot3.soCauHinh > 0) {
    console.log(`Đã nạp biểu số liệu quý: ${dot3.soChiTieu} chỉ tiêu, ${dot3.soKy} kỳ quý, ${dot3.soCauHinh} ngưỡng cảnh báo.`);
  }
  if (await dv.taiKhoan.daCoQuanTri()) {
    console.log('Tài khoản quantri đã có. Không thay đổi gì.');
    console.log('Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri');
    return;
  }
  await dv.taiKhoan.taoQuanTriBanDau(await nhapMatKhauQuanTri());
  console.log('Đã tạo tài khoản quantri.');
}, capNhatCsdl);
