// Thành phần zod dùng chung (ARCHITECTURE.md mục 7.1).
import { z } from 'zod';

const SO_NGUYEN_DUONG = /^[1-9]\d{0,8}$/;
export const ID_TOI_DA = 999_999_999;

const soTrongChuoi = (cau: string) => z.string({ error: cau }).regex(SO_NGUYEN_DUONG, cau).transform(Number);

export const idParams = z.strictObject({ id: soTrongChuoi('Mã số phải là số nguyên dương.') });

export const phanTrang = {
  page: soTrongChuoi('Trang phải là số nguyên từ 1.').default(1),
  pageSize: soTrongChuoi('Cỡ trang phải từ 1 đến 100.')
    .pipe(z.number().max(100, 'Cỡ trang tối đa 100.'))
    .default(20),
};

export const tuKhoa = z.string().trim().max(200, 'Từ khóa tối đa 200 ký tự.').optional();
