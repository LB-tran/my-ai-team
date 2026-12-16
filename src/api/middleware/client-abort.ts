import type { Request, Response } from 'express';

/**
 * Phân loại lỗi do CLIENT ngắt kết nối giữa chừng (quyết định 13.30): không phải lỗi máy chủ, không log mức error.
 *
 * Hướng chọn: LIỆT KÊ TƯỜNG MINH những gì là do client (mã lỗi ngắt kết nối đã biết + lỗi ghi socket) và coi MỌI
 * thứ còn lại là lỗi máy chủ (500 + log error). Lý do: tập lỗi ngắt kết nối nhỏ, ổn định và biết trước; còn lỗi hệ
 * tệp/ứng dụng thì vô hạn — liệt kê "cái gì là lỗi máy chủ" sẽ nuốt im lặng mã lạ chưa lường tới (ví dụ EMFILE,
 * EIO, lỗi logic) và làm sự cố thật biến mất khỏi giám sát.
 * Cố ý KHÔNG dùng trạng thái socket (`req.destroyed`/`res.destroyed`) làm căn cứ: `req.destroyed` đã là true sau khi
 * thân yêu cầu được đọc xong, và lỗi lập trình xảy ra đúng lúc client đi mất không được phép bị nuốt. Lỗi hệ tệp
 * (ENOENT, EACCES, EISDIR…) và lỗi không có mã luôn là lỗi máy chủ.
 */
const CLIENT_ABORT_CODES = new Set([
  'ECONNABORTED',
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
  'ERR_STREAM_PREMATURE_CLOSE',
  'ERR_STREAM_DESTROYED',
  'ERR_STREAM_WRITE_AFTER_END',
  'ERR_HTTP_REQUEST_TIMEOUT',
]);

type ErrLike = { code?: unknown; syscall?: unknown };

export function isClientAbort(err: unknown, _req?: Request, _res?: Response): boolean {
  if (!err || typeof err !== 'object') return false;
  const { code, syscall } = err as ErrLike;
  if (typeof code === 'string' && CLIENT_ABORT_CODES.has(code)) return true;
  if (syscall === 'write') return true;
  return false;
}
