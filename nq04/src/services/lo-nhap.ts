// Phần chung của hai loại lô nhập từ Excel (ARCHITECTURE.md mục 6.5, 19.12 điểm 6): cỡ tối đa của một lô, bỏ lô cũ,
// dọn lô quá hạn.
import { fileInvalid } from '@/core/errors';
import { GIO, NGAY, PHUT, gioThat } from '@/core/thoi-gian';
import type { Prisma } from '@/models/db';
import { CAU_NHIEU_CHU } from './doc-tep-xlsx-quet';
import type { Tx } from './giao-dich';

export type LoaiLo = 'DON_VI' | 'TAI_SAN';
export type LoNhap = Prisma.LoNhapGetPayload<object>;

export const THOI_HAN_LO = 30 * PHUT;
/** Byte của cột `duLieu`. Tệp thật nặng nhất (500 mục, mô tả dài) chừng 1,5 MB. */
const LO_TOI_DA = 4 * 1024 * 1024;
const GIU_LO = 24 * GIO;
const GIU_VO_LO_DON_VI = 7 * NGAY;
/** Nội dung của lô không còn dùng. Vỏ lô được giữ để câu "đã bị hủy" vẫn đúng khi người dùng bấm lại trang cũ. */
const RONG = { dong: [], dem: { tongDong: 0, seTao: 0, daCo: 0, khongCap: 0, coTheTrung: 0, boQua: 0, loi: 0 } } satisfies Prisma.InputJsonObject;

/** Đổi nội dung lô thành JSON để lưu, từ chối khi quá nặng. */
export function goiLo(duLieu: object): Prisma.InputJsonValue {
  if (Buffer.byteLength(JSON.stringify(duLieu)) > LO_TOI_DA) throw fileInvalid(CAU_NHIEU_CHU);
  return duLieu as Prisma.InputJsonValue;
}

/** Mỗi tài khoản chỉ giữ một lô chờ của mỗi loại: tải tệp mới là bỏ lô cũ và xóa nội dung của nó. */
export const boLoCho = async (tx: Tx, taiKhoanId: number, loai: LoaiLo): Promise<void> => {
  await tx.loNhap.updateMany({
    where: { taoBoiId: taiKhoanId, loai, trangThai: 'CHO_XAC_NHAN' },
    data: { trangThai: 'DA_HUY', duLieu: RONG },
  });
};

/** Hủy một lô còn chờ. false: lô không còn chờ. */
export const huyLo = async (tx: Tx, id: string): Promise<boolean> =>
  (await tx.loNhap.updateMany({ where: { id, trangThai: 'CHO_XAC_NHAN' }, data: { trangThai: 'DA_HUY', duLieu: RONG } })).count > 0;

/**
 * Lô quá 24 giờ: xóa. Lô danh sách đơn vị chỉ xóa nội dung, vỏ giữ đủ 7 ngày như đợt 1. Chạy lúc khởi động và mỗi lần
 * xem trước tệp mới.
 */
export async function donLoCu(tx: Tx): Promise<void> {
  const luc = gioThat().getTime();
  const quaMotNgay = new Date(luc - GIU_LO);
  await tx.loNhap.deleteMany({ where: { loai: 'TAI_SAN', taoLuc: { lt: quaMotNgay } } });
  await tx.loNhap.deleteMany({ where: { hetHanLuc: { lt: new Date(luc - GIU_VO_LO_DON_VI) } } });
  await tx.loNhap.updateMany({ where: { taoLuc: { lt: quaMotNgay } }, data: { duLieu: RONG } });
}
