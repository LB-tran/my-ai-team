import { z } from 'zod';

// Mật khẩu KHÔNG trim. Chính sách mật khẩu mới do service kiểm; ở đây chỉ chặn chuỗi quá lớn.
const matKhau = z.string().min(1, 'Chưa nhập mật khẩu.').max(1024, 'Mật khẩu quá dài.');

export const dangNhapBody = z.strictObject({
  tenDangNhap: z.string().trim().min(1, 'Chưa nhập tên đăng nhập.').max(100, 'Tên đăng nhập quá dài.'),
  matKhau,
});

export const doiMatKhauBody = z.strictObject({ matKhauHienTai: matKhau, matKhauMoi: matKhau });
