// Nhập danh sách, phiếu giao, nhật ký, dữ liệu mẫu.
import { z } from 'zod';
import { CAC_HANH_DONG } from '@/core/nhan';
import type { HanhDong } from '@/core/nhan';
import { dauNgayVN } from '@/core/thoi-gian';
import { phanTrang } from './common';

// Mã lô và token phiếu: chỉ giới hạn độ dài; không có thì service trả 404 hoặc 410.
export const loParams = z.strictObject({ id: z.string().min(1).max(64) });
export const tokenParams = z.strictObject({ token: z.string().min(1).max(128) });

const ngay = z
  .string()
  .refine((s) => dauNgayVN(s) !== null, 'Ngày phải có thật, dạng yyyy-mm-dd.')
  .optional();

export const dsNhatKyQuery = z.strictObject({
  ...phanTrang,
  hanhDong: z.enum(CAC_HANH_DONG as [HanhDong, ...HanhDong[]]).optional(),
  tenDangNhap: z.string().trim().max(50, 'Tên đăng nhập tối đa 50 ký tự.').optional(),
  tuNgay: ngay,
  denNgay: ngay,
});
export type LocNhatKy = z.output<typeof dsNhatKyQuery>;

export const xoaDuLieuMauBody = z.strictObject({ xacNhan: z.string().max(100, 'Cụm từ xác nhận quá dài.') });
