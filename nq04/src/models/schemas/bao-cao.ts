// Dữ liệu vào của kỳ báo cáo và báo cáo quý (ARCHITECTURE.md mục 18.5).
// zod kiểm hình dạng và chặn đầu vào quá lớn; độ dài theo 18.2, 18.3 và quy tắc nghiệp vụ do service kiểm.
import { z } from 'zod';
import { CAC_LOAI_DON_VI, CAC_TRANG_THAI_BAO_CAO } from '@/core/kieu';
import { ID_TOI_DA, phanTrang, tuKhoa } from './common';
import { doanVan, phienBan } from './viec';

const SO_NGUYEN_DUONG = /^[1-9]\d{0,8}$/;
const ma = z.string({ error: 'Mã số phải là số nguyên dương.' }).regex(SO_NGUYEN_DUONG, 'Mã số phải là số nguyên dương.').transform(Number);
const chu = doanVan.nullable();
const ngay = z.string().max(30, 'Ngày không hợp lệ.');

export const kyParams = z.strictObject({ kyId: ma });
export const donViKyParams = z.strictObject({ id: ma, kyId: ma });

export const taoKyBody = z.strictObject({ nam: z.int(), quy: z.int(), hanNop: ngay.optional() });
export const suaHanBody = z.strictObject({ hanNop: ngay });
export const moLaiBody = z.strictObject({ lyDo: doanVan });

// Lưu nháp thay toàn bộ: mọi trường đều phải gửi, chưa có thì gửi null. Số của ô TIEN là nghìn đồng.
export const luuBaoCaoBody = z.strictObject({
  phienBan,
  soLieu: z
    .array(
      z.strictObject({
        ma: z.string().max(10, 'Mã ô không hợp lệ.'),
        giaTri: z.number().nullable(),
        chuaCoSoLieu: z.boolean(),
        lyDoTrong: chu,
      }),
    )
    .max(100, 'Quá nhiều ô số.'),
  ketQuaViec: z
    .array(z.strictObject({ nhiemVuId: z.int().min(1).max(ID_TOI_DA), noiDung: chu }))
    .max(200, 'Quá nhiều mục kết quả việc.'),
  soBaoCao: chu,
  ngayKy: ngay.nullable(),
  khoKhan: chu,
  deXuat: chu,
  nguoiLapHoTen: chu,
  nguoiLapSdt: chu,
});

/** Thân của gửi và xóa tệp. */
export const phienBanBody = z.strictObject({ phienBan });

export const dsBaoCaoChoQuery = z.strictObject({
  ...phanTrang,
  kyId: ma,
  loai: z.enum(CAC_LOAI_DON_VI).optional(),
  tuKhoa,
  trangThai: z.enum(CAC_TRANG_THAI_BAO_CAO).default('DA_GUI'),
  coDauHieu: z
    .enum(['true', 'false'], { error: 'Chỉ nhận true hoặc false.' })
    .transform((v) => v === 'true')
    .optional(),
});
