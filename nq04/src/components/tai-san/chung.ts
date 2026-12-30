/* Phần dùng chung của các trang dự án, nhà đất (ARCHITECTURE.md mục 19). */
import { api, thongDiepLoi } from '@app/lib/api-client';
import { gioNgay } from '@/components/viec/hien-viec';
import type { DemTaiSan, LichSuTaiSan, LoaiTaiSan, TinhTrangKhai, TaiSanTomTat } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';
import { TEN_TINH_TRANG_TAI_SAN } from '@/core/nhan';

export const GOC_DON_VI = '/du-an-nha-dat-cua-don-vi';
export const GOC_BAN = '/du-an-nha-dat';

export const ngayHoacTrong = (n: string | null | undefined): string => (n ? hienNgay(n) : '');
export const tenDiaBan = (m: Pick<TaiSanTomTat, 'diaBan'>): string[] => m.diaBan.map((d) => d.ten);

export const dongLichSu = (ds: LichSuTaiSan[]) =>
  ds.map((l) => ({
    luc: gioNgay(l.luc),
    nguoi: l.nguoi,
    viec: l.lienQuanMa ? `${l.hanhDongTen} (mục ${l.lienQuanMa})` : l.hanhDongTen,
    tuTinhTrang: l.tuTinhTrang ? TEN_TINH_TRANG_TAI_SAN[l.tuTinhTrang] : undefined,
    denTinhTrang: l.denTinhTrang ? TEN_TINH_TRANG_TAI_SAN[l.denTinhTrang] : undefined,
    ghiChu: l.ghiChu ?? undefined,
  }));

/** Bốn số của một loại; đơn vị chưa khai thì là "–", khác số 0. */
export function bonSo(dem: DemTaiSan, chuaKhai: boolean) {
  return chuaKhai
    ? { tong: null, chuaCoPhuongAn: null, daCoPhuongAn: null, xongXuLy: null }
    : { tong: dem.tong, chuaCoPhuongAn: dem.chuaCoPhuongAn, daCoPhuongAn: dem.daCoPhuongAn, xongXuLy: dem.daXuLyXong };
}

export const chuaKhai = (t: TinhTrangKhai): boolean => t === 'CHUA_KHAI';
export const laLoai = (s: string | null): s is LoaiTaiSan => s === 'NHA_DAT' || s === 'DU_AN';

/** Tải một tệp qua lớp gọi chung (tệp minh chứng, tệp mẫu, tệp xuất). Lỗi trả về dạng câu để hiện trên trang. */
export function taiTepTaiSan(duongDan: string, tenMacDinh: string, baoLoi: (cau: string | null) => void): void {
  baoLoi(null);
  api.taiVe(duongDan, tenMacDinh).catch((e: unknown) => baoLoi(thongDiepLoi(e)));
}
