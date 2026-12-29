// Khóa của bản nháp tự lưu (ARCHITECTURE.md mục 17.3.10, 17.11.7). Máy chủ chỉ nhận các dạng dưới đây.

const KHOA_VIEC = /^viec:(\d{1,9})$/;

/** Thêm biểu có lưu nháp thì thêm một dòng ở đây. Không đưa vào biểu nào có ô mật khẩu. */
const CAC_DANG_KHOA: readonly RegExp[] = [
  KHOA_VIEC,
  /^so-lieu-nen$/,
];

export const laKhoaBanNhap = (khoa: string): boolean => CAC_DANG_KHOA.some((mau) => mau.test(khoa));

/** `viec:12` → 12; khóa của biểu khác → null. */
export function nhiemVuCuaKhoa(khoa: string): number | null {
  const m = KHOA_VIEC.exec(khoa);
  return m ? Number(m[1]) : null;
}
