// Cài đặt: cập nhật cấu trúc CSDL rồi tạo đúng một tài khoản quantri (mục 10.2).
import { napDuLieuGocDot3 } from '@/models/du-lieu-goc';
import { capNhatCsdl } from './cap-nhat-csdl';
import { chayLenh, nhapMatKhauQuanTri } from './chung';

let daDoi = false;
await chayLenh(async (dv, db) => {
  // Chỉ nạp khi còn trống. Không gọi dv.khoiDong(): nó dọn tệp tạm của máy chủ đang chạy.
  const danhMuc = await dv.danhMuc.khoiTao();
  if (danhMuc.soNhom > 0) console.log(`Đã nạp danh mục: ${danhMuc.soNhom} nhóm, ${danhMuc.soNhiemVu} nhiệm vụ.`);
  const dot3 = await napDuLieuGocDot3(db);
  if (dot3.soChiTieu + dot3.soKy + dot3.soCauHinh > 0) {
    console.log(`Đã nạp biểu số liệu quý: ${dot3.soChiTieu} chỉ tiêu, ${dot3.soKy} kỳ quý, ${dot3.soCauHinh} ngưỡng cảnh báo.`);
  }
  // Nói rõ việc cập nhật trước dòng tài khoản, để "giữ nguyên" không bị hiểu là chưa cập nhật (INFO-111).
  console.log(daDoi ? 'Đã cập nhật cơ sở dữ liệu lên bản mới.' : 'Cơ sở dữ liệu đã ở bản mới nhất.');
  if (await dv.taiKhoan.daCoQuanTri()) {
    console.log('Tài khoản quantri đã có, giữ nguyên.');
    console.log('Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri');
    return;
  }
  await dv.taiKhoan.taoQuanTriBanDau(await nhapMatKhauQuanTri());
  console.log('Đã tạo tài khoản quantri.');
}, async () => {
  daDoi = await capNhatCsdl();
});
