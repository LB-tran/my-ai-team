// Phần dùng chung của các lệnh trên máy chủ.
import { createInterface } from 'node:readline';
import { isAppError } from '@/core/errors';
import { kiemTraMatKhauMoi } from '@/core/mat-khau';
import { TEN_QUAN_TRI } from '@/auth/account-service';
import { dongDb, layDb } from '@/models/db';
import type { PrismaClient } from '@/models/db';
import { CAU_PHUC_HOI_DO, dangPhucHoiDo, thieuTepCsdl } from '@/models/duong-dan';
import { env } from '@/models/env';
import { CAU_CSDL_MOI_HON, migrationKhongBiet } from '@/models/migration';
import { taoDichVu } from '@/services/tao-dich-vu';
import type { DichVu } from '@/services/tao-dich-vu';

/** Lỗi có câu nói sẵn cho người dùng: in ra rồi thoát mã 1. */
export class LoiLenh extends Error {}

export const CAU_CSDL_BI_KHOA = 'Hệ thống đang chạy. Đóng cửa sổ chay.bat rồi chạy lại.';

// CSDL đang bị tiến trình khác giữ quá lâu (P1008: hết giờ chờ khóa của SQLite).
export const laCsdlBiKhoa = (e: unknown): boolean => {
  const loi = e as { code?: unknown; message?: unknown };
  return loi.code === 'P1008' || /database is locked|SQLITE_BUSY/i.test(String(loi.message));
};

export const CAU_CHUA_CO_CSDL = 'Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi chạy lại.';

// Chỉ cai-dat được tạo CSDL; lệnh khác gặp tệp chưa có thì dừng, không tạo tệp hay thư mục (mục 18.14).
async function canCoCsdl(): Promise<void> {
  if (dangPhucHoiDo(env.DATABASE_URL)) throw new LoiLenh(CAU_PHUC_HOI_DO);
  if (thieuTepCsdl(env.DATABASE_URL)) throw new LoiLenh(CAU_CHUA_CO_CSDL);
}

/** `chuanBi` chạy TRƯỚC khi mở CSDL (migration không chạy được khi tiến trình này đang giữ kết nối). */
export async function chayLenh(
  viec: (dv: DichVu, db: PrismaClient) => Promise<void>,
  chuanBi: () => Promise<void> = canCoCsdl,
): Promise<void> {
  try {
    await chuanBi();
    const db = await layDb();
    // CSDL của bản mới hơn: dừng trước khi ghi bất cứ gì (mục 17.11.20). Thiếu migration thì để từng lệnh tự xử lý.
    if ((await migrationKhongBiet(db)).length > 0) throw new LoiLenh(CAU_CSDL_MOI_HON);
    await viec(taoDichVu(db, env), db);
  } catch (e) {
    if (e instanceof LoiLenh) console.error(e.message);
    else if (isAppError(e)) console.error(`Lỗi: ${e.message}`);
    else if (laCsdlBiKhoa(e)) console.error(CAU_CSDL_BI_KHOA);
    else if ((e as { code?: unknown }).code === 'P2021') {
      console.error('Cơ sở dữ liệu chưa được cài đặt. Chạy trước: npm run cai-dat');
    } else console.error('Lỗi không mong đợi:', e instanceof Error ? e.message : e);
    process.exitCode = 1;
  } finally {
    await dongDb();
  }
}

// Gõ trên bàn phím nhưng không hiện chữ.
function hoiAn(cau: string): Promise<string> {
  const vao = process.stdin;
  process.stdout.write(cau);
  vao.setRawMode(true);
  vao.setEncoding('utf8');
  vao.resume();
  return new Promise((xong) => {
    let kyTu: string[] = [];
    const nhan = (khoi: string): void => {
      for (const c of khoi) {
        if (c === '\r' || c === '\n' || c === '\u0004') {
          vao.off('data', nhan);
          vao.setRawMode(false);
          vao.pause();
          process.stdout.write('\n');
          xong(kyTu.join(''));
          return;
        }
        if (c === '\u0003') {
          vao.setRawMode(false);
          process.stdout.write('\nĐã hủy. Không thay đổi gì.\n');
          process.exit(130);
        }
        if (c === '\u007f' || c === '\b') kyTu = kyTu.slice(0, -1);
        else kyTu.push(c);
      }
    };
    vao.on('data', nhan);
  });
}

async function docDongDau(): Promise<string> {
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const dong of rl) {
    rl.close();
    return dong.replace(/^\uFEFF/, '');
  }
  return '';
}

const loiMatKhau = (matKhau: string): string[] =>
  kiemTraMatKhauMoi(matKhau, { tenDangNhap: TEN_QUAN_TRI }).map((l) => l.thongBao);

/** Bàn phím: hỏi hai lần tới khi đạt. Chạy tự động: dòng đầu của stdin, không đạt thì dừng. */
export async function nhapMatKhauQuanTri(): Promise<string> {
  if (!process.stdin.isTTY) {
    const matKhau = await docDongDau();
    const loi = loiMatKhau(matKhau);
    if (loi.length > 0) throw new LoiLenh(`Mật khẩu chưa đạt:\n  ${loi.join('\n  ')}`);
    return matKhau;
  }
  console.log('Đặt mật khẩu cho tài khoản quantri: tối thiểu 10 ký tự. Khi gõ sẽ không hiện chữ.');
  for (;;) {
    const lan1 = await hoiAn('Mật khẩu: ');
    const loi = loiMatKhau(lan1);
    if (loi.length > 0) {
      console.log(loi.join('\n'));
      continue;
    }
    if ((await hoiAn('Gõ lại mật khẩu: ')) === lan1) return lan1;
    console.log('Hai lần gõ không giống nhau. Làm lại.');
  }
}
