// Dữ liệu vào của việc, minh chứng, số liệu nền, bản nháp (ARCHITECTURE.md mục 17.5).
// zod kiểm hình dạng và chặn chuỗi quá dài; quy tắc nghiệp vụ (ngày, độ dài 1.000...) do service kiểm.
import { z } from 'zod';
import { hienSo } from '@/core/so';
import { ID_TOI_DA } from './common';

const SO_NGUYEN_DUONG = /^[1-9]\d{0,8}$/;
const CHU_TOI_DA = 5000;

const ma = z.string().regex(SO_NGUYEN_DUONG, 'Mã số phải là số nguyên dương.').transform(Number);
export const phienBan = z.int().min(0).max(ID_TOI_DA);
export const doanVan = z.string().max(CHU_TOI_DA, `Tối đa ${hienSo(CHU_TOI_DA)} ký tự.`);
const ngay = z.string().max(30, 'Ngày không hợp lệ.');

export const nhiemVuParams = z.strictObject({ nhiemVuId: ma });
export const donViViecParams = z.strictObject({ id: ma, nhiemVuId: ma });

export const luuViecBody = z.strictObject({
  phienBan,
  trangThai: z.enum(['CHUA_LAM', 'DANG_LAM']),
  lyDoCham: doanVan.nullable(),
  ngayDuKien: ngay.nullable(),
});

export const guiViecBody = z.discriminatedUnion('deNghi', [
  z.strictObject({ phienBan, deNghi: z.literal('HOAN_THANH'), ngayXongThucTe: ngay, lyDoCham: doanVan.nullable() }),
  z.strictObject({ phienBan, deNghi: z.literal('KHONG_PHAT_SINH'), lyDoKhongPhatSinh: doanVan }),
]);

export const minhChungBody = z.discriminatedUnion('loai', [
  z.strictObject({ loai: z.literal('VAN_BAN'), soVanBan: doanVan, ngayVanBan: ngay, trichYeu: doanVan.nullable() }),
  z.strictObject({ loai: z.literal('VAN_BAN_MAT') }),
]);

export const luuSoLieuNenBody = z.strictObject({
  phienBan,
  conPhaiThuHoiNghin: z.number().nullable(),
  donTon: z.number().nullable(),
});
export const guiSoLieuNenBody = z.strictObject({ phienBan });

export const banNhapParams = z.strictObject({ khoa: z.string().max(100, 'Mã bản nháp không hợp lệ.') });
// Nội dung bản nháp do service kiểm (đối tượng, độ sâu, kích thước).
export const banNhapBody = z.strictObject({ duLieu: z.unknown() });
