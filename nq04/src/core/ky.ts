// Kỳ báo cáo quý: ngày đầu, cuối, hạn nộp, thứ tự và các bước chuyển trạng thái (ARCHITECTURE.md mục 18.3.1).
// Hàm thuần: máy chủ dùng để quyết định, trình duyệt dùng để báo trước.
import type { KyBaoCao, Ngay, TrangThaiKy } from './kieu';
import { CAU_NGAY_SAI, hienNgay, laNgay } from './ngay';
import { tenKy } from './nhan';

export const NAM_KY_DAU = 2027;
export const NAM_KY_CUOI = 2100;
export const LY_DO_MO_LAI_TOI_DA = 500;

/** "quý I/2027", "số liệu nền đến 31/12/2026": tên kỳ khi đứng giữa câu. */
export const tenKyTrongCau = (k: Parameters<typeof tenKy>[0]): string => tenKy(k).replace(/^./, (c) => c.toLowerCase());

export const laNamKy = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= NAM_KY_DAU && (v as number) <= NAM_KY_CUOI;
export const laQuy = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 4;

/** Ngày đầu, ngày cuối quý và hạn nộp mặc định: ngày 10 của tháng sau quý. */
export function ngayCuaQuy(nam: number, quy: number): { tuNgay: Ngay; denNgay: Ngay; hanNop: Ngay } {
  const hai = (n: number): string => String(n).padStart(2, '0');
  const thangCuoi = quy * 3;
  return {
    tuNgay: `${nam}-${hai(thangCuoi - 2)}-01`,
    denNgay: `${nam}-${hai(thangCuoi)}-${thangCuoi === 3 || thangCuoi === 12 ? '31' : '30'}`,
    hanNop: thangCuoi === 12 ? `${nam + 1}-01-10` : `${nam}-${hai(thangCuoi + 1)}-10`,
  };
}

/** Câu báo khi hạn nộp chưa đúng; null khi nhận được. */
export function loiHanNop(hanNop: unknown, denNgay: Ngay): string | null {
  if (!laNgay(hanNop)) return CAU_NGAY_SAI;
  return hanNop > denNgay ? null : `Hạn nộp phải sau ngày cuối kỳ ${hienNgay(denNgay)}.`;
}

// ---------- Chuyển trạng thái ----------

export type BuocKy = 'mo' | 'khoa' | 'mo_lai';

export const BUOC_KY: Readonly<Record<BuocKy, { tu: TrangThaiKy; den: TrangThaiKy; cau: string }>> = {
  mo: { tu: 'CHUA_MO', den: 'DANG_MO', cau: 'Chỉ mở được kỳ đang ở trạng thái chưa mở.' },
  khoa: { tu: 'DANG_MO', den: 'DA_KHOA', cau: 'Chỉ khóa được kỳ đang mở.' },
  mo_lai: { tu: 'DA_KHOA', den: 'DANG_MO', cau: 'Chỉ mở lại được kỳ đã khóa.' },
};

/** Câu từ chối lệnh ghi khi kỳ không mở; null khi kỳ đang mở. */
export function cauKyKhongMo(k: Pick<KyBaoCao, 'trangThai'>): string | null {
  if (k.trangThai === 'DANG_MO') return null;
  return k.trangThai === 'DA_KHOA' ? 'Kỳ này đã khóa.' : 'Kỳ này chưa mở.';
}

// ---------- Thứ tự ----------

type KyXet = Pick<KyBaoCao, 'loai' | 'denNgay' | 'trangThai'>;

/** Cũ trước mới sau; số liệu nền đứng trước mọi quý. */
export const theoThuTuKy = (a: Pick<KyBaoCao, 'denNgay'>, b: Pick<KyBaoCao, 'denNgay'>): number =>
  a.denNgay < b.denNgay ? -1 : a.denNgay > b.denNgay ? 1 : 0;

/** Các kỳ quý đứng trước kỳ này mà đã từng mở, cũ trước mới sau. */
export const cacQuyTruoc = <K extends KyXet>(ky: Pick<KyBaoCao, 'denNgay'>, ds: readonly K[]): K[] =>
  ds.filter((k) => k.loai === 'QUY' && k.trangThai !== 'CHUA_MO' && k.denNgay < ky.denNgay).sort(theoThuTuKy);

/** "Quý liền trước": kỳ quý gần nhất đứng trước mà khác "chưa mở"; null thì số đầu quý lấy từ số liệu nền. */
export const quyLienTruoc = <K extends KyXet>(ky: Pick<KyBaoCao, 'denNgay'>, ds: readonly K[]): K | null =>
  cacQuyTruoc(ky, ds).at(-1) ?? null;
