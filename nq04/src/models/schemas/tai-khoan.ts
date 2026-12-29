import { z } from 'zod';
import { CAC_LOAI_DON_VI, CAC_QUYEN, CAC_TRANG_THAI_TAI_KHOAN } from '@/core/kieu';
import { ID_TOI_DA, phanTrang, tuKhoa } from './common';

export const dsTaiKhoanQuery = z.strictObject({
  ...phanTrang,
  quyen: z.enum(CAC_QUYEN).optional(),
  loaiDonVi: z.enum(CAC_LOAI_DON_VI).optional(),
  trangThai: z.enum(CAC_TRANG_THAI_TAI_KHOAN).optional(),
  tuKhoa,
});
export type LocTaiKhoan = z.output<typeof dsTaiKhoanQuery>;

// Quy tắc tên đăng nhập, họ tên do service kiểm (câu báo rõ hơn); ở đây chặn chuỗi quá lớn.
export const capTaiKhoanBody = z.strictObject({
  tenDangNhap: z.string().trim().min(1, 'Chưa nhập tên đăng nhập.').max(100, 'Tên đăng nhập quá dài.'),
  hoTen: z.string().trim().min(1, 'Chưa nhập họ tên.').max(200, 'Họ tên quá dài.'),
  quyen: z.enum(['THAM_DINH', 'LANH_DAO', 'QUAN_TRI'], { error: 'Quyền phải là Thẩm định, Lãnh đạo hoặc Quản trị.' }),
});

export const capLaiBody = z.strictObject({
  ids: z
    .array(z.number().int().min(1).max(ID_TOI_DA))
    .min(1, 'Chưa chọn tài khoản nào.')
    .max(500, 'Mỗi lần chỉ cấp lại tối đa 500 tài khoản.')
    .refine((ds) => new Set(ds).size === ds.length, 'Danh sách chọn bị trùng.'),
});
