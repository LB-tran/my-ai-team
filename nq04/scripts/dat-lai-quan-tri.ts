// Đặt lại mật khẩu quantri ngay trên máy chủ, mở khóa, thu hồi phiên (mục 10.2).
import { LoiLenh, chayLenh, nhapMatKhauQuanTri } from './chung';

await chayLenh(async (dv) => {
  if (!(await dv.taiKhoan.daCoQuanTri())) throw new LoiLenh('Chưa có tài khoản quantri. Chạy trước: npm run cai-dat');
  await dv.taiKhoan.datLaiQuanTriTuMayChu(await nhapMatKhauQuanTri());
  console.log('Đã đặt lại mật khẩu quantri. Các phiên đang đăng nhập của quantri đã bị đăng xuất.');
});
