// Cảnh báo W1, số cao bất thường so với đơn vị cùng loại (ARCHITECTURE.md mục 18.3.5), và các ngưỡng cảnh báo.
import type { ChiTieu, KieuChiTieu, MucKiemTra } from './kieu';
import { hienTienTrieu, hienSo } from './so';

export interface NguongCanhBao {
  cao: { boiSo: number; tyTrong: number; soDonViToiThieu: number; giaTriToiThieu: number };
  tangGiam: { boiSo: number; giaTriToiThieu: number };
}

/** Dùng khi CSDL thiếu dòng cấu hình, và ở trình duyệt. */
export const NGUONG_MAC_DINH: NguongCanhBao = {
  cao: { boiSo: 10, tyTrong: 0.5, soDonViToiThieu: 5, giaTriToiThieu: 10 },
  tangGiam: { boiSo: 5, giaTriToiThieu: 10 },
};

/** Ngưỡng tiền ghi bằng triệu đồng, còn giá trị ô tiền là nghìn đồng. */
export const nguongCuaO = (kieu: KieuChiTieu, giaTriToiThieu: number): number =>
  kieu === 'TIEN' ? giaTriToiThieu * 1000 : giaTriToiThieu;

/** Mức giữa. Mảng rỗng → 0. */
export function trungVi(ds: readonly number[]): number {
  const xep = [...ds].sort((a, b) => a - b);
  const giua = Math.floor(xep.length / 2);
  return xep.length % 2 === 1 ? xep[giua]! : ((xep[giua - 1] ?? 0) + (xep[giua] ?? 0)) / 2;
}

/**
 * `donViKhac`: số ở cùng ô, cùng kỳ của các đơn vị KHÁC cùng loại đã gửi; đơn vị chưa có số thì không đưa vào.
 * Số đang xét được cộng thêm vào tập so.
 */
export function laSoCao(
  giaTri: number | null,
  kieu: KieuChiTieu,
  donViKhac: readonly number[],
  nguong: NguongCanhBao['cao'] = NGUONG_MAC_DINH.cao,
): boolean {
  if (giaTri === null || giaTri <= 0 || giaTri < nguongCuaO(kieu, nguong.giaTriToiThieu)) return false;
  const tap = [...donViKhac, giaTri];
  if (tap.length < nguong.soDonViToiThieu) return false;
  const tong = tap.reduce((t, x) => t + x, 0);
  return giaTri >= nguong.boiSo * trungVi(tap) || giaTri >= nguong.tyTrong * tong;
}

/** "12 cuộc", "4,5 triệu đồng"; số âm có dấu trừ. */
export function hienGiaTri(giaTri: number, o: Pick<ChiTieu, 'kieu' | 'donViTinh'>): string {
  const duong = Math.abs(giaTri);
  return `${giaTri < 0 ? '\u2212' : ''}${o.kieu === 'TIEN' ? hienTienTrieu(duong) : hienSo(duong)} ${o.donViTinh.toLowerCase()}`;
}

/** Câu này đơn vị đọc được: không bao giờ thêm mức giữa, tổng, tên hay số của đơn vị khác. */
export const canhBaoSoCao = (giaTri: number, o: Pick<ChiTieu, 'ma' | 'kieu' | 'donViTinh'>): MucKiemTra => ({
  ma: 'W1',
  o: o.ma,
  thongBao: `${o.ma}: số ${hienGiaTri(giaTri, o)} cao bất thường so với các đơn vị cùng loại. Kiểm tra lại số này.`,
});
