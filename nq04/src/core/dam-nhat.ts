// Mức đậm nhạt và cờ cao bất thường của bảng từng đơn vị (ARCHITECTURE.md mục 20.3). Hàm thuần.
import { NGUONG_MAC_DINH, laSoCao, nguongCuaO } from './canh-bao';
import type { NguongCanhBao } from './canh-bao';
import type { KieuChiTieu, MucDamNhat } from './kieu';

/** Số lớn nhất của cột dưới mức này (tính theo số người đọc thấy, tức triệu đồng với ô tiền) thì không tô cột đó. */
export const LON_NHAT_TOI_THIEU = 4;

/** `lonNhat`: số lớn nhất của cột sau khi bỏ các ô cao bất thường. So bằng số nguyên để mốc 1/3, 2/3 không lệch. */
export function mucDamNhat(giaTri: number | null, lonNhat: number, kieu: KieuChiTieu): MucDamNhat {
  if (giaTri === null || giaTri <= 0 || lonNhat < nguongCuaO(kieu, LON_NHAT_TOI_THIEU)) return 0;
  if (giaTri * 3 <= lonNhat) return 1;
  return giaTri * 3 <= lonNhat * 2 ? 2 : 3;
}

/** `cot`: cùng một ô số của các đơn vị cùng loại có báo cáo đã gửi hoặc đã xác nhận. Kết quả đúng thứ tự `cot`. */
export function damNhatCuaCot(
  cot: readonly (number | null)[],
  kieu: KieuChiTieu,
  nguong: NguongCanhBao['cao'] = NGUONG_MAC_DINH.cao,
): { muc: MucDamNhat; caoBatThuong: boolean }[] {
  const canXet = nguongCuaO(kieu, nguong.giaTriToiThieu);
  const cao = cot.map(
    (v, i) =>
      v !== null &&
      v >= canXet &&
      laSoCao(
        v,
        kieu,
        cot.filter((x, j): x is number => j !== i && x !== null),
        nguong,
      ),
  );
  const lonNhat = cot.reduce<number>((m, v, i) => (v !== null && !cao[i] && v > m ? v : m), 0);
  return cot.map((v, i) => (cao[i] ? { muc: 0, caoBatThuong: true } : { muc: mucDamNhat(v, lonNhat, kieu), caoBatThuong: false }));
}
