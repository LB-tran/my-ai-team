// Đầu vào của các tuyến quản trị danh mục, ngưỡng, sửa đơn vị (ARCHITECTURE.md mục 21.3 đến 21.6).
// Ở đây chỉ kiểm dạng và chặn thân quá dài; quy tắc nghiệp vụ và độ dài chính xác do src/core/danh-muc kiểm.
import { z } from 'zod';
import { TEN_DON_VI_TOI_DA } from '@/core/chuan-hoa';
import {
  AI_BAO_TOI_DA,
  CAN_CU_TOI_DA,
  CAN_NOP_TOI_DA,
  DON_VI_TINH_TOI_DA,
  NOI_DUNG_VIEC_TOI_DA,
  TEN_O_TOI_DA,
  TEN_RUT_GON_TOI_DA,
} from '@/core/danh-muc';
import { CAC_BIEU_SO_RIENG, CAC_CHU_KY, CAC_KIEU_CHI_TIEU, CAC_LOAI_DON_VI } from '@/core/kieu';
import { CAU_NGAY_SAI, laNgay } from '@/core/ngay';
import { hienSo } from '@/core/so';
import { ID_TOI_DA } from './common';

// Lõi gộp khoảng trắng, chuẩn hóa dấu (chữ gõ dạng tổ hợp dài hơn) rồi mới đếm, nên chữ thô được dài hơn giới hạn.
const chu = (toiDa: number) => z.string().max(toiDa * 2, `Chỉ viết tối đa ${hienSo(toiDa)} ký tự.`);
const soId = z.number().int().positive().max(ID_TOI_DA);
const phienBan = z.number().int().nonnegative().max(ID_TOI_DA);
const xacNhan = chu(TEN_DON_VI_TOI_DA).nullable().optional();

const anhHuongNhiemVu = {
  hanNgay: z.string().refine(laNgay, CAU_NGAY_SAI).nullable(),
  chuKy: z.enum(CAC_CHU_KY),
  batBuocBanPdf: z.boolean(),
  chiDanhDauMat: z.boolean(),
};
const noiDungNhiemVu = {
  noiDung: chu(NOI_DUNG_VIEC_TOI_DA),
  tenRutGon: chu(TEN_RUT_GON_TOI_DA).nullable(),
  canNop: chu(CAN_NOP_TOI_DA),
  ...anhHuongNhiemVu,
};

export const xemTruocNhiemVuBody = z
  .strictObject({ ...anhHuongNhiemVu, nhomId: soId.optional(), id: soId.optional() })
  .refine((v) => (v.nhomId === undefined) !== (v.id === undefined), {
    error: 'Gửi đúng một trong hai: nhomId (khi thêm) hoặc id (khi sửa).',
    path: ['id'],
  })
  .transform(({ nhomId, id, ...v }) => (id === undefined ? { ...v, nhomId: nhomId! } : { ...v, id }));
export const themNhiemVuBody = z.strictObject({ ...noiDungNhiemVu, nhomId: soId, tuKyId: soId.nullable().optional(), xacNhan });
export const suaNhiemVuBody = z.strictObject({ ...noiDungNhiemVu, phienBan, tuKyId: soId.nullable().optional(), xacNhan });
export const phienBanBody = z.strictObject({ phienBan });

const bieuSoRieng = z.enum(CAC_BIEU_SO_RIENG).nullable();
const noiDungChiTieu = {
  // Mẫu mã do lõi kiểm sau khi viết hoa và bỏ khoảng trắng thừa.
  ma: z.string().max(20, 'Mã ô quá dài.'),
  ten: chu(TEN_O_TOI_DA),
  donViTinh: chu(DON_VI_TINH_TOI_DA),
  kieu: z.enum(CAC_KIEU_CHI_TIEU),
  bieuSoRieng,
  canCu: chu(CAN_CU_TOI_DA),
  aiBao: chu(AI_BAO_TOI_DA).nullable(),
};
export const xemTruocChiTieuBody = z.strictObject({ bieuSoRieng, tuKyId: soId });
export const themChiTieuBody = z.strictObject({ ...noiDungChiTieu, tuKyId: soId.nullable() });
export const suaChiTieuBody = z.strictObject({ ...noiDungChiTieu, phienBan });

// Giới hạn của từng ngưỡng do lõi kiểm (kiemNguong). z.number() đã loại NaN, vô cực và chuỗi.
const so = z.number();
const nguong = z.strictObject({
  cao: z.strictObject({ boiSo: so, tyTrong: so, soDonViToiThieu: so, giaTriToiThieu: so }),
  tangGiam: z.strictObject({ boiSo: so, giaTriToiThieu: so }),
});
export const suaNguongBody = z.strictObject({ dangCo: nguong, nguong });
export const veMacDinhNguongBody = z.strictObject({ dangCo: nguong });

const noiDungDonVi = {
  ten: chu(TEN_DON_VI_TOI_DA),
  loai: z.enum(CAC_LOAI_DON_VI),
  mucViecRieng: z.array(z.string().max(40)).max(100),
  bieuSoRieng,
};
export const xemTruocDonViBody = z.strictObject(noiDungDonVi);
export const suaDonViBody = z.strictObject({ ...noiDungDonVi, phienBan, xacNhan });
