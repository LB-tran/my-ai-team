// Dữ liệu vào của các tuyến Thẩm định (ARCHITECTURE.md mục 17.5).
import { z } from 'zod';
import { CAC_LOAI_DON_VI, CAC_TRANG_THAI_BAO_CAO } from '@/core/kieu';
import { phanTrang, tuKhoa } from './common';
import { doanVan, phienBan } from './viec';

export const dsViecChoQuery = z.strictObject({ ...phanTrang, loai: z.enum(CAC_LOAI_DON_VI).optional(), tuKhoa });
export type LocViecCho = z.output<typeof dsViecChoQuery>;

export const dsSoLieuNenChoQuery = z.strictObject({
  ...phanTrang,
  loai: z.enum(CAC_LOAI_DON_VI).optional(),
  tuKhoa,
  trangThai: z.enum(CAC_TRANG_THAI_BAO_CAO).default('DA_GUI'),
});
export type LocSoLieuNenCho = z.output<typeof dsSoLieuNenChoQuery>;

export const xacNhanViecBody = z.strictObject({
  phienBan,
  daNhanBanMat: z.boolean().optional(),
  camKetKhacNguoiNhap: z.boolean().optional(),
});
export const xacNhanSoLieuNenBody = z.strictObject({ phienBan, camKetKhacNguoiNhap: z.boolean().optional() });
export const traLaiBody = z.strictObject({ phienBan, yKien: doanVan });
export const huyXacNhanBody = z.strictObject({ phienBan, lyDo: doanVan });
