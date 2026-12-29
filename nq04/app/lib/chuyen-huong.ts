/**
 * Chống chuyển hướng ra ngoài: chỉ nhận đường dẫn nội bộ bắt đầu bằng đúng một dấu "/".
 */
export function duongDanAnToan(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw || raw.length > 2000) return null;
  if (!raw.startsWith('/') || raw.startsWith('//')) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
  const duongDan = raw.split(/[?#]/)[0] ?? '';
  if (duongDan === '/dang-nhap' || duongDan === '/doi-mat-khau') return null;
  return raw;
}

/** Trạng thái điều hướng tới trang đăng nhập (không đưa lên địa chỉ). */
export interface TrangThaiToiDangNhap {
  tu?: string;
  thongBao?: string;
}
