/**
 * Chống open redirect: chỉ chấp nhận đường dẫn nội bộ bắt đầu bằng đúng một dấu "/".
 * Từ chối "//host", "/\host", "http://...", "javascript:..." và ký tự điều khiển.
 */
export function safeRedirectPath(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  if (raw.length > 2000) return null;
  if (!raw.startsWith('/')) return null;
  if (raw.startsWith('//') || raw.startsWith('/\\')) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
  // Không quay lại các trang xác thực.
  const pathOnly = raw.split(/[?#]/)[0] ?? '';
  if (pathOnly === '/dang-nhap' || pathOnly === '/doi-mat-khau') return null;
  return raw;
}

/** Đường dẫn dùng cho tham số `redirect` từ vị trí hiện tại. */
export function buildLoginUrl(returnTo?: string): string {
  const safe = safeRedirectPath(returnTo);
  if (!safe || safe === '/') return '/dang-nhap';
  return `/dang-nhap?redirect=${encodeURIComponent(safe)}`;
}
