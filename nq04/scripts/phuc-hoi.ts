// npm run phuc-hoi -- <tên bản> (phuc-hoi.bat): thay dữ liệu bằng một bản sao lưu khi máy chủ đã tắt
// (ARCHITECTURE.md mục 21.7). Không mở Prisma trước khi phục hồi xong.
import { rmSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';
import type { Interface } from 'node:readline';
import { invalidState, isAppError } from '@/core/errors';
import { CUM_TU_PHUC_HOI, TEN_LY_DO_SAO_LUU } from '@/core/sao-luu';
import { env } from '@/models/env';
import { mayChuDangChay } from '@/services/khoa-may-chu';
import { taoPhucHoiService } from '@/services/phuc-hoi-service';
import type { KetQuaPhucHoi, TomTatPhucHoi } from '@/services/phuc-hoi-service';
import { cauHinhSaoLuuTu } from '@/services/sao-luu-service';
import { capNhatCsdl } from './cap-nhat-csdl';
import { LoiLenh } from './chung';
import { coTep, gioVn } from './sao-luu-chung';

const KHONG_DOI = 'Không thay đổi gì.';
const cauHinh = { ...cauHinhSaoLuuTu(env), cong: env.PORT, may: env.HOST };
const phucHoi = taoPhucHoiService(cauHinh);

const phien: { rl: Interface | null } = { rl: null };
/** Bật khi đã bắt đầu thay dữ liệu: hỏng từ đây thì thoát mã 3, để tệp lệnh máy chủ không tự bật lại phần mềm. */
let daBatDauThay = false;
/** Tệp lệnh máy chủ (lenh.sh) tạo và đọc tệp này: còn nó nghĩa là chưa thay gì, nên chỉ xóa ngay trước khi thay. */
const dauChuaThay = path.join(path.dirname(cauHinh.tepCsdl), '.phuc-hoi-chua-thay');
let dong: AsyncIterator<string>;

/** null khi hết đầu vào (đóng cửa sổ, Ctrl+Z, Ctrl+D). Đọc được cả khi đầu vào không phải bàn phím. */
async function hoi(cau: string): Promise<string | null> {
  if (phien.rl === null) {
    const rl = createInterface({ input: process.stdin, output: process.stdout, crlfDelay: Infinity });
    phien.rl = rl;
    rl.on('SIGINT', () => {
      process.stdout.write(`\nĐã hủy. ${KHONG_DOI}\n`);
      process.exit(130);
    });
    dong = rl[Symbol.asyncIterator]();
  }
  process.stdout.write(cau);
  const d = await dong.next();
  return d.done ? null : d.value.replace(/^\uFEFF/, '').trim();
}

async function chonBan(): Promise<string> {
  const ds = await phucHoi.lietKe();
  if (ds.length === 0) throw new LoiLenh(`Chưa có bản sao lưu nào trong thư mục sao lưu. ${KHONG_DOI}`);
  console.log('Các bản sao lưu đang có (mới nhất đứng đầu):');
  ds.forEach((b, i) => {
    const ghiChu =
      b.ketQua === 'HONG'
        ? 'bản hỏng, không dùng được'
        : `${TEN_LY_DO_SAO_LUU[b.lyDo!]}${b.ketQua === 'THIEU_TEP' ? `, thiếu ${b.soTepThieu} tệp PDF` : ''}`;
    console.log(`  ${String(i + 1).padStart(2)}. ${gioVn(b.luc)}   ${coTep(b.kichThuoc).padStart(9)}   ${ghiChu}`);
  });
  const tra = await hoi('Gõ số thứ tự của bản cần phục hồi rồi bấm Enter (để trống để thôi): ');
  if (!tra) throw new LoiLenh(`Đã thôi. ${KHONG_DOI}`);
  const b = /^\d{1,6}$/.test(tra) ? ds[Number(tra) - 1] : undefined;
  if (!b) throw new LoiLenh(`Không có số này trong danh sách. ${KHONG_DOI}`);
  return b.ten;
}

function inTomTat(t: TomTatPhucHoi): void {
  const so = (n: number | null): string => (n === null ? 'không rõ' : String(n));
  const inHai = (nhan: string, a: string, b: string): void => console.log(`  ${nhan.padEnd(16)}${a.padEnd(22)}${b}`);
  const h = t.hienCo;
  const hienCo = (v: string): string => (!h.co ? 'chưa có' : h.docDuoc ? v : 'không đọc được');
  console.log('');
  inHai('', 'BẢN SẮP PHỤC HỒI', 'DỮ LIỆU HIỆN CÓ');
  inHai('Thời điểm', gioVn(t.ban.luc), h.ghiCuoiLuc ? `ghi lần cuối ${gioVn(h.ghiCuoiLuc)}` : 'chưa có');
  inHai('Cỡ dữ liệu', coTep(t.ban.kichThuoc), h.kichThuoc === null ? 'chưa có' : coTep(h.kichThuoc));
  inHai('Đơn vị', so(t.ban.soDonVi), hienCo(so(h.soDonVi)));
  inHai('Tài khoản', so(t.ban.soTaiKhoan), hienCo(so(h.soTaiKhoan)));
  inHai('Báo cáo quý', so(t.ban.soBaoCao), hienCo(so(h.soBaoCao)));
  inHai('Tệp PDF', so(t.ban.soTep), hienCo(so(h.soTep)));
  console.log('');
  if (t.soTepSeThieu > 0) console.log(`CHÚ Ý: sau khi phục hồi sẽ thiếu ${t.soTepSeThieu} tệp PDF.`);
  if (t.migrationConThieu.length > 0) {
    console.log('Bản này thuộc phần mềm cũ hơn: cấu trúc dữ liệu sẽ được cập nhật ngay sau khi phục hồi.');
  }
  console.log('CHÚ Ý: mọi số liệu nhập sau thời điểm của bản sao lưu sẽ không còn trong hệ thống.');
}

function inTepCu(kq: KetQuaPhucHoi): void {
  if (kq.tepCsdlDoiTen.length === 0) return;
  console.log('  Dữ liệu cũ vẫn được giữ trong thư mục dữ liệu, dưới tên mới:');
  for (const t of kq.tepCsdlDoiTen) console.log(`    ${t.cu}  thành  ${t.moi}`);
}

function inKetQua(kq: KetQuaPhucHoi): void {
  console.log('');
  console.log(`ĐÃ PHỤC HỒI bản chụp lúc ${gioVn(kq.ban.luc)} (${kq.ban.ten}).`);
  console.log(`  Tệp PDF chép lại vào kho: ${kq.soTepDaThem}`);
  console.log(`  Tệp PDF còn thiếu: ${kq.tepThieu.length}`);
  if (kq.tepThieu.length > 0) {
    console.log(`  Số của các tệp thiếu: ${kq.tepThieu.slice(0, 20).map((t) => t.tepId).join(', ')}. Báo người hỗ trợ.`);
  }
  inTepCu(kq);
}

async function chay(thamSo: string[]): Promise<void> {
  if (thamSo.length > 1) throw new LoiLenh(`Chỉ nhận một tên bản: npm run phuc-hoi -- <tên bản>. ${KHONG_DOI}`);
  const dangChay = await mayChuDangChay(cauHinh.tepCsdl, cauHinh);
  if (dangChay !== null) throw invalidState(dangChay);

  const ten = thamSo[0] ?? (await chonBan());
  console.log('Đang kiểm tra bản sao lưu ...');
  inTomTat(await phucHoi.kiemTra(ten));
  if ((await hoi(`Gõ ${CUM_TU_PHUC_HOI} (chữ in hoa) rồi bấm Enter để phục hồi: `)) !== CUM_TU_PHUC_HOI) {
    throw new LoiLenh(`Không gõ đúng ${CUM_TU_PHUC_HOI}. ${KHONG_DOI}`);
  }
  phien.rl?.close();

  // Từ đây không dừng giữa chừng: ngắt đúng lúc đang đổi tên tệp thì phải sửa tay.
  // Cửa sổ có thể đã đóng (đứt phiên, bị dừng): ghi ra màn hình lỗi (EIO) mà không ai bắt thì tiến trình chết giữa
  // chừng. Bỏ qua mọi lỗi của bàn phím và màn hình từ đây.
  for (const luong of [process.stdin, process.stdout, process.stderr]) luong.on('error', () => {});
  const boQua = (): void => console.log('Đang phục hồi, không dừng được. Chờ cho xong.');
  // Chỉ có tác dụng khi chạy bằng `node --import tsx`: lệnh `tsx` diệt tiến trình con đang bận khi chuyển tín hiệu.
  const tinHieuNgat: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK'];
  if (process.platform !== 'win32') tinHieuNgat.push('SIGQUIT');
  for (const tinHieu of tinHieuNgat) process.on(tinHieu, boQua);
  console.log('Đang phục hồi. Đừng đóng cửa sổ này ...');
  rmSync(dauChuaThay, { force: true });
  daBatDauThay = true;
  const kq = await phucHoi.thucHien(ten);

  try {
    if (await capNhatCsdl({ saoLuu: false })) console.log('Đã cập nhật cấu trúc dữ liệu cho bản phần mềm đang cài.');
  } catch (e) {
    console.error('ĐÃ THAY DỮ LIỆU bằng bản sao lưu NHƯNG CHƯA CẬP NHẬT ĐƯỢC cấu trúc. Đừng mở hệ thống; gửi màn hình này cho người hỗ trợ.');
    inTepCu(kq);
    throw e;
  }
  inKetQua(kq);
  console.log('Mọi người phải đăng nhập lại.');
}

try {
  // Tệp .bat truyền "" khi không có tên bản.
  await chay(process.argv.slice(2).filter((a) => a.trim() !== ''));
} catch (e) {
  if (e instanceof LoiLenh || isAppError(e)) console.error(e.message);
  else console.error('PHỤC HỒI KHÔNG THÀNH CÔNG. Chụp màn hình này và gửi người hỗ trợ.');
  process.exitCode = daBatDauThay ? 3 : 1;
} finally {
  phien.rl?.close();
}
