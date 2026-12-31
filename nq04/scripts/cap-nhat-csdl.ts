// Cập nhật cấu trúc CSDL cho cai-dat và db:migrate (ARCHITECTURE.md mục 19.12 điểm 6, INFO-68).
// Người chạy không rành kỹ thuật: không in đường dẫn tệp hay chữ của Prisma ra màn hình.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { isAppError } from '@/core/errors';
import { taoDb } from '@/models/db';
import type { PrismaClient } from '@/models/db';
import { CAU_PHUC_HOI_DO, THU_MUC_GOC, dangPhucHoiDo, thieuTepCsdl } from '@/models/duong-dan';
import { env } from '@/models/env';
import { CAU_CSDL_MOI_HON, migrationConThieu, migrationKhongBiet } from '@/models/migration';
import { tinhLaiTenKhongDau } from '@/services/quan-tri-don-vi-service';
import { cauHinhSaoLuuTu, taoSaoLuuService } from '@/services/sao-luu-service';
import { CAU_CSDL_BI_KHOA, LoiLenh, laCsdlBiKhoa } from './chung';
import { gioVn } from './sao-luu-chung';

const CUOI_CAU = 'Cách làm từng bước: tệp docs/HUONG-DAN-CAP-NHAT.md.';

const cauChuaDoi = (ma: string): string =>
  [
    'CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG THÀNH CÔNG. Dữ liệu chưa bị đổi.',
    'Đừng mở hệ thống lúc này, và đừng xóa thư mục du-lieu. Việc cần làm:',
    '  1. Đóng cửa sổ chay.bat (nếu đang mở) rồi chạy lại cai-dat.bat.',
    '  2. Nếu vẫn hỏng: chụp màn hình này và gửi người hỗ trợ. Không cần phục hồi vì dữ liệu chưa đổi.',
    CUOI_CAU,
    `Mã lỗi: ${ma}`,
  ].join('\n');

const cauChuaRo = (ma: string): string =>
  [
    'CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT. Chưa xác định được dữ liệu đã đổi đến đâu.',
    'Đừng mở hệ thống, đừng chạy lại và đừng xóa thư mục du-lieu. Việc cần làm:',
    '  Chạy phuc-hoi.bat, chọn bản mới nhất ghi "Trước khi cập nhật phần mềm" (phục hồi xong tự cập nhật lại),',
    '  hoặc chụp màn hình này và gửi người hỗ trợ.',
    CUOI_CAU,
    `Mã lỗi: ${ma}`,
  ].join('\n');

// Gọi thẳng Prisma bằng node để chạy được cả trên Windows. Đầu ra chỉ giữ lại để lấy mã lỗi.
// Bật khi gọi từ lệnh phục hồi: Prisma chạy ở nhóm tiến trình riêng để Ctrl+C không tới được nó (không dùng trên
// Windows, ở đó tách ra sẽ mở thêm cửa sổ).
let tachRieng = false;

function prisma(...lenh: string[]): { hong: boolean; ra: string } {
  const goi = createRequire(import.meta.url).resolve('prisma/package.json');
  const r = spawnSync(process.execPath, [path.join(path.dirname(goi), 'build', 'index.js'), 'migrate', ...lenh], {
    cwd: THU_MUC_GOC,
    env: { ...process.env, DATABASE_URL: env.DATABASE_URL },
    encoding: 'utf8',
    ...(tachRieng && process.platform !== 'win32' ? { detached: true } : {}),
  });
  return { hong: r.status !== 0, ra: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}

/**
 * Chắc chắn migration dở dang này chưa để lại gì: cả tệp SQL nằm trong một giao dịch (nên chỉ có "làm hết" hoặc
 * "không làm gì") VÀ không bảng nào nó tạo đang có (migration chỉ thêm cột: không cột nào) (loại trường hợp đã COMMIT nhưng chưa kịp ghi là xong).
 */
async function chuaDeLaiGi(db: PrismaClient, ten: string): Promise<boolean> {
  const sql = readFileSync(path.join(THU_MUC_GOC, 'prisma', 'migrations', ten, 'migration.sql'), 'utf8');
  const lenh = sql
    .split(/\r?\n/)
    .map((d) => d.trim())
    .filter((d) => d !== '' && !d.startsWith('--'));
  const motGiaoDich = lenh[0] === 'BEGIN;' && lenh.at(-1) === 'COMMIT;' && lenh.filter((d) => d === 'COMMIT;').length === 1;
  const bangTao = [...sql.matchAll(/^CREATE TABLE "(\w+)"/gm)].map((m) => m[1]!);
  const cotThem = [...sql.matchAll(/^ALTER TABLE "(\w+)" ADD COLUMN "(\w+)"/gm)].map((m) => ({ bang: m[1]!, cot: m[2]! }));
  // Không nhận ra migration tạo gì thì không kết luận được.
  if (!motGiaoDich || bangTao.length + cotThem.length === 0) return false;
  // Trong một giao dịch nên xét một loại dấu vết là đủ: có bảng mới thì xét bảng; migration chỉ thêm cột thì xét cột.
  const co = await db.$queryRaw<{ name: string }[]>`SELECT name FROM sqlite_master WHERE type = 'table'`;
  if (co.some((b) => bangTao.includes(b.name))) return false;
  if (bangTao.length > 0) return true;
  const cotDangCo = await db.$queryRaw<{ bang: string; cot: string }[]>`
    SELECT m.name AS bang, p.name AS cot FROM sqlite_master AS m JOIN pragma_table_info(m.name) AS p WHERE m.type = 'table'`;
  if (cotDangCo.some((c) => cotThem.some((t) => t.bang === c.bang && t.cot === c.cot))) return false;
  return true;
}

/** Đóng kết nối ngay sau khi đọc, vì Prisma không migrate được khi CSDL đang bị giữ. */
async function docTrangThai(): Promise<{ conThieu: boolean; doDang: string[]; anToan: boolean; daCaiDat: boolean }> {
  const db = await taoDb(env.DATABASE_URL);
  try {
    // CSDL của bản mới hơn: dừng trước mọi lệnh ghi. Không đọc được thì cũng dừng, không đoán.
    if ((await migrationKhongBiet(db)).length > 0) throw new LoiLenh(CAU_CSDL_MOI_HON);
    if ((await migrationConThieu(db)).length === 0) return { conThieu: false, doDang: [], anToan: true, daCaiDat: true };
    const coBang = await db.$queryRaw<unknown[]>`SELECT 1 FROM sqlite_master WHERE name = '_prisma_migrations'`;
    const dong =
      coBang.length === 0
        ? []
        : await db.$queryRaw<{ migration_name: string }[]>`
            SELECT DISTINCT migration_name FROM _prisma_migrations WHERE finished_at IS NULL AND rolled_back_at IS NULL`;
    const doDang = dong.map((d) => d.migration_name);
    let anToan = true;
    for (const ten of doDang) anToan &&= await chuaDeLaiGi(db, ten);
    // Chưa có bảng tài khoản thì chưa cài đặt xong: chưa có gì để giữ.
    const bangTaiKhoan = await db.$queryRaw<unknown[]>`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'tai_khoan'`;
    return { conThieu: true, doDang, anToan, daCaiDat: bangTaiKhoan.length > 0 };
  } finally {
    await db.$disconnect();
  }
}

/** Đọc hỏng (tệp CSDL hỏng, không mở được...) cũng phải ra câu tiếng Việt. */
async function docHoacBao(): ReturnType<typeof docTrangThai> {
  try {
    return await docTrangThai();
  } catch (e) {
    if (e instanceof LoiLenh) throw e;
    if (laCsdlBiKhoa(e)) throw new LoiLenh(CAU_CSDL_BI_KHOA);
    const ma = (e as { code?: unknown }).code;
    throw new LoiLenh(cauChuaRo(typeof ma === 'string' ? ma : 'không đọc được cơ sở dữ liệu'));
  }
}

/** Chụp bản "trước cập nhật". Không chụp được thì dừng, không chạy migration (mục 21.7). */
async function saoLuuTruocCapNhat(): Promise<void> {
  try {
    const kq = await taoSaoLuuService(cauHinhSaoLuuTu(env)).chup({ lyDo: 'truoc_cap_nhat' });
    // Không in tên tệp (INFO-68): lệnh phục hồi cho chọn theo số thứ tự và giờ.
    const [ngay, gio] = gioVn(kq.ban.luc).split(' ');
    console.log(`Đã sao lưu dữ liệu trước khi cập nhật: bản lúc ${gio} ngày ${ngay}.`);
    if (kq.tepThieu.length > 0) {
      console.log(`CHÚ Ý: ${kq.tepThieu.length} tệp PDF không có bản sao đúng trong bản sao lưu này. Báo người hỗ trợ.`);
    }
  } catch (e) {
    throw new LoiLenh(
      [
        'CHƯA CẬP NHẬT CƠ SỞ DỮ LIỆU vì không sao lưu được trước khi cập nhật. Dữ liệu chưa bị đổi.',
        isAppError(e) ? e.message : 'Sao lưu không thành công.',
        'Xử lý lý do trên rồi chạy lại cai-dat.bat. Đừng xóa thư mục du-lieu.',
        CUOI_CAU,
      ].join('\n'),
    );
  }
}

/** INFO-94: tên không dấu của đơn vị phải khớp cách tính hiện tại. Chạy lại nhiều lần không sao. */
async function tinhLaiTen(): Promise<void> {
  const db = await taoDb(env.DATABASE_URL);
  try {
    const so = await tinhLaiTenKhongDau(db);
    if (so > 0) console.log(`Đã tính lại tên tìm kiếm của ${so} đơn vị.`);
  } finally {
    await db.$disconnect();
  }
}

/**
 * Trả true nếu vừa áp dụng migration. `saoLuu: false` chỉ dành cho lệnh phục hồi: dữ liệu vừa chép từ bản sao lưu ra
 * nên không chụp thêm.
 */
export async function capNhatCsdl({ saoLuu = true }: { saoLuu?: boolean } = {}): Promise<boolean> {
  tachRieng = !saoLuu;
  // Phục hồi dở mà tạo CSDL mới thì người dùng tưởng mất hết dữ liệu.
  if (dangPhucHoiDo(env.DATABASE_URL)) throw new LoiLenh(CAU_PHUC_HOI_DO);
  // Hỏi trước khi mở: mở tệp chưa có sẽ tạo ra CSDL rỗng.
  const coTepTruoc = !thieuTepCsdl(env.DATABASE_URL);
  const truoc = await docHoacBao();
  if (!truoc.conThieu) {
    await tinhLaiTen();
    return false;
  }

  if (truoc.doDang.length > 0 && !truoc.anToan) {
    throw new LoiLenh(cauChuaRo(`lần cập nhật trước còn dở (${truoc.doDang.join(', ')})`));
  }
  if (saoLuu && coTepTruoc && truoc.daCaiDat) await saoLuuTruocCapNhat();

  // Lần trước dừng giữa chừng: Prisma từ chối chạy tiếp cho tới khi dòng dở được đánh dấu đã hoàn tác.
  if (truoc.doDang.length > 0) {
    for (const ten of truoc.doDang) {
      const r = prisma('resolve', '--rolled-back', ten);
      if (r.hong) {
        if (laCsdlBiKhoa({ message: r.ra })) throw new LoiLenh(CAU_CSDL_BI_KHOA);
        throw new LoiLenh(cauChuaDoi(`${/\bP\d{4}\b/.exec(r.ra)?.[0] ?? 'không rõ'} (${ten})`));
      }
    }
    console.log('Lần cập nhật trước bị dừng giữa chừng và chưa đổi gì trong dữ liệu. Đang làm lại.');
  }

  const r = prisma('deploy');
  if (!r.hong) {
    await tinhLaiTen();
    return true;
  }
  if (laCsdlBiKhoa({ message: r.ra })) throw new LoiLenh(CAU_CSDL_BI_KHOA);
  const sau = await docHoacBao();
  const ma = `${/\bP\d{4}\b/.exec(r.ra)?.[0] ?? 'không rõ'}${sau.doDang.length > 0 ? ` (${sau.doDang.join(', ')})` : ''}`;
  throw new LoiLenh(sau.anToan ? cauChuaDoi(ma) : cauChuaRo(ma));
}
