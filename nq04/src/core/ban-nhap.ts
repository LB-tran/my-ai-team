// Khóa của bản nháp tự lưu (ARCHITECTURE.md mục 17.3.10, 17.11.7, 18.6). Máy chủ chỉ nhận các dạng dưới đây.

const KHOA_VIEC = /^viec:(\d{1,9})$/;
const KHOA_BAO_CAO = /^bao-cao:(\d{1,9})$/;

/** Thêm biểu có lưu nháp thì thêm một dòng ở đây. Không đưa vào biểu nào có ô mật khẩu. */
const CAC_DANG_KHOA: readonly RegExp[] = [
  KHOA_VIEC,
  /^so-lieu-nen$/,
  KHOA_BAO_CAO,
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
