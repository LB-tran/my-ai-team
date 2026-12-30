// Dữ liệu vào của danh mục dự án, nhà đất (ARCHITECTURE.md mục 19.5).
// zod kiểm hình dạng và chặn chuỗi quá dài; quy tắc nghiệp vụ (độ dài sau chuẩn hóa, ngày, địa bàn) do service kiểm.
import { z } from 'zod';
import { CAC_LOAI_DON_VI, CAC_LOAI_TAI_SAN, CAC_PHUONG_AN, CAC_TINH_TRANG_TAI_SAN } from '@/core/kieu';
import {
  HIEN_TRANG_TOI_DA,
  LY_DO_TOI_DA,
  PHUONG_AN_KHAC_TOI_DA,
  SO_DIA_BAN_TOI_DA,
  TEN_MUC_TOI_DA,
} from '@/core/tai-san';
import { hienSo } from '@/core/so';
import { ID_TOI_DA, phanTrang, tuKhoa } from './common';
import { phienBan } from './viec';

const SO_NGUYEN_DUONG = /^[1-9]\d{0,8}$/;

const id = z.int().min(1).max(ID_TOI_DA);
const soTrongChuoi = z.string().regex(SO_NGUYEN_DUONG, 'Mã số phải là số nguyên dương.').transform(Number);
const coKhong = z.enum(['true', 'false']).transform((v) => v === 'true');
// Trần thô gấp đôi hằng: khoảng trắng thừa bị service gọn lại trước khi so với đúng hằng.
const chu = (hang: number) => z.string().max(hang * 2, `Tối đa ${hienSo(hang)} ký tự.`);
const ngay = z.string().max(30, 'Ngày không hợp lệ.').nullable().optional();
const loai = z.enum(CAC_LOAI_TAI_SAN);

const noiDung = {
  ten: chu(TEN_MUC_TOI_DA).nullable(),
  hienTrang: chu(HIEN_TRANG_TOI_DA).nullable(),
  phuongAn: z.enum(CAC_PHUONG_AN),
  phuongAnKhac: chu(PHUONG_AN_KHAC_TOI_DA).nullable().optional(),
  hanXuLy: ngay,
  ngayXuLyXong: ngay,
  diaBanIds: z.array(id).max(SO_DIA_BAN_TOI_DA, `Tối đa ${hienSo(SO_DIA_BAN_TOI_DA)} xã, phường.`).nullable().optional(),
};

export const taoTaiSanBody = z.strictObject({ loai, ...noiDung });
export const suaTaiSanBody = z.strictObject({ phienBan, ...noiDung });
export const boTaiSanBody = z.strictObject({ phienBan, lyDo: chu(LY_DO_TOI_DA) });
export const phienBanTaiSanBody = z.strictObject({ phienBan });
export const khongCoBody = z.strictObject({ loai, khongCo: z.boolean() });

export const xoaMinhChungParams = z.strictObject({ id: soTrongChuoi, minhChungId: soTrongChuoi });
export const loNhapParams = z.strictObject({ loId: z.string().min(1).max(64) });

export const cuaToiQuery = z.strictObject({ daBo: coKhong.optional() });

const boLoc = {
  loai: loai.optional(),
  tinhTrang: z.enum(CAC_TINH_TRANG_TAI_SAN).optional(),
  quaHan: coKhong.optional(),
  diaBanId: soTrongChuoi.optional(),
  donViId: soTrongChuoi.optional(),
  loaiDonVi: z.enum(CAC_LOAI_DON_VI).optional(),
  tuKhoa,
  trangThaiMuc: z.enum(['dang-tinh', 'da-bo', 'da-gop']).optional(),
};
export const dsTaiSanQuery = z.strictObject({
  ...boLoc,
  xemTheo: z.enum(['dia-ban', 'don-vi']).default('dia-ban'),
  ...phanTrang,
});
export const xuatTaiSanQuery = z.strictObject(boLoc);
export const coTheTrungQuery = z.strictObject(phanTrang);

export const gopBody = z.strictObject({ giuId: id, gopId: id, phienBanGiu: phienBan, phienBanGop: phienBan });
export const huyGopBody = z.strictObject({ phienBan, lyDo: chu(LY_DO_TOI_DA) });
export const capBody = z.strictObject({ aId: id, bId: id });
