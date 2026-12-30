// Khóa của bản nháp tự lưu (ARCHITECTURE.md mục 17.3.10, 17.11.7, 18.6, 19.12). Máy chủ chỉ nhận các dạng dưới đây.
import type { LoaiTaiSan } from './kieu';

const KHOA_VIEC = /^viec:(\d{1,9})$/;
const KHOA_BAO_CAO = /^bao-cao:(\d{1,9})$/;
/** Không nhận số 0 đứng đầu: mỗi mục chỉ có một khóa, nên xóa nháp theo mục không sót. */
const KHOA_TAI_SAN = /^tai-san-([1-9]\d{0,8})$/;
const KHOA_TAI_SAN_MOI = /^tai-san-moi-(?:NHA_DAT|DU_AN)$/;

/** Thêm biểu có lưu nháp thì thêm một dòng ở đây. Không đưa vào biểu nào có ô mật khẩu. */
const CAC_DANG_KHOA: readonly RegExp[] = [
  KHOA_VIEC,
  /^so-lieu-nen$/,
  KHOA_BAO_CAO,
  KHOA_TAI_SAN,
  KHOA_TAI_SAN_MOI,
];

export const laKhoaBanNhap = (khoa: string): boolean => CAC_DANG_KHOA.some((mau) => mau.test(khoa));

const soTrongKhoa = (mau: RegExp, khoa: string): number | null => {
  const m = mau.exec(khoa);
  return m ? Number(m[1]) : null;
};

/** `viec:12` → 12; khóa của biểu khác → null. */
export const nhiemVuCuaKhoa = (khoa: string): number | null => soTrongKhoa(KHOA_VIEC, khoa);

/** `bao-cao:3` → 3 (id của kỳ); khóa của biểu khác → null. */
export const kyCuaKhoa = (khoa: string): number | null => soTrongKhoa(KHOA_BAO_CAO, khoa);

/** Khóa nháp của biểu thêm mục mới. */
export const khoaNhapTaiSanMoi = (loai: LoaiTaiSan): string => `tai-san-moi-${loai}`;
/** Khóa nháp của biểu sửa một mục dự án, nhà đất. */
export const khoaNhapTaiSan = (id: number): string => `tai-san-${id}`;

/** `tai-san-7` → 7; khóa của biểu khác, kể cả biểu thêm mới → null. */
export const taiSanCuaKhoa = (khoa: string): number | null => soTrongKhoa(KHOA_TAI_SAN, khoa);
export const laKhoaTaiSanMoi = (khoa: string): boolean => KHOA_TAI_SAN_MOI.test(khoa);
