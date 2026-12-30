// Nạp dữ liệu mẫu từ mocks/ cho bản dùng thử (mục 6.8).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { isAppError } from '@/core/errors';
import { THU_MUC_GOC } from '@/models/duong-dan';
import { LoiLenh, chayLenh } from './chung';

async function docTepMau(ten: string): Promise<Buffer> {
  try {
    return await readFile(path.join(THU_MUC_GOC, 'mocks', ten));
  } catch {
    throw new LoiLenh(`Không đọc được tệp mocks/${ten}.`);
  }
}

async function docMau(ten: string): Promise<unknown> {
  const noiDung = await docTepMau(ten);
  try {
    return JSON.parse(noiDung.toString('utf8'));
  } catch {
    throw new LoiLenh(`Không đọc được tệp mocks/${ten}.`);
  }
}

await chayLenh(async (dv) => {
  const thamSo = process.argv.slice(2);
  if (thamSo.some((t) => t !== '--van-nap')) throw new LoiLenh('Tham số không hợp lệ. Chỉ nhận: --van-nap');
  const vao = {
    donVi: await docMau('don-vi-mau.json'),
    taiKhoanBan: await docMau('tai-khoan-ban-mau.json'),
    viec: await docMau('viec-mau.json'),
    soLieuNen: await docMau('so-lieu-nen-mau.json'),
    tepMinhHoa: await docTepMau('tep-minh-hoa.pdf'),
    baoCao: await docMau('bao-cao-mau.json'),
    tepMinhHoa2: await docTepMau('tep-minh-hoa-2.pdf'),
    taiSan: await docMau('tai-san-mau.json'),
  };
  const ket = await dv.duLieuMau.nap(vao, { vanNap: thamSo.includes('--van-nap') }).catch((e: unknown) => {
    if (isAppError(e) && e.code === 'INVALID_STATE') {
      // Câu của service nói đúng lý do (có đơn vị thật, dữ liệu mẫu không khớp...).
      throw new LoiLenh(e.message);
    }
    throw e;
  });

  console.log(`Đã tạo ${ket.soDonViDaTao} đơn vị mẫu, ${ket.soTaiKhoanDaTao} tài khoản mẫu. Đã có sẵn: ${ket.soDaCo}.`);
  console.log(`Đã nạp ${ket.soViecDaNap} việc mẫu, ${ket.soSoLieuNenDaNap} số liệu nền mẫu.`);
  console.log(`Đã nạp ${ket.soBaoCaoDaNap} báo cáo quý mẫu.`);
  console.log(`Đã nạp ${ket.soMucTaiSanDaNap} mục dự án, nhà đất mẫu.`);
  if (ket.canDatNgayGiaLap !== null) {
    console.log(`\nĐể thử báo cáo quý, tệp .env cần có dòng sau (chưa có thì thêm, khác ngày thì sửa), rồi đóng và mở lại chay.bat:`);
    console.log(`NGAY_GIA_LAP=${ket.canDatNgayGiaLap}`);
    console.log('Chỉ đặt ở bản thử.');
  }
  if (ket.taiKhoanThu.length === 0) {
    console.log('Không tạo tài khoản thử mới. Cần mật khẩu thì quản trị dùng chức năng đặt lại mật khẩu.');
    return;
  }
  const rong = Math.max(...ket.taiKhoanThu.map((t) => t.tenDangNhap.length), 'Tên đăng nhập'.length);
  console.log('\nCÁC TÀI KHOẢN THỬ. Ghi lại ngay: mật khẩu chỉ hiện MỘT lần.\n');
  console.log(`${'Tên đăng nhập'.padEnd(rong)}  Mật khẩu tạm  Đơn vị hoặc họ tên`);
  for (const t of ket.taiKhoanThu) console.log(`${t.tenDangNhap.padEnd(rong)}  ${t.matKhauTam}  ${t.tenHienThi}`);
  console.log('\nĐăng nhập lần đầu phải đổi mật khẩu.');
});
