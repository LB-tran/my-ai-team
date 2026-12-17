import type { Request, Response } from 'express';

/**
 * Phân loại lỗi do CLIENT ngắt kết nối giữa chừng (quyết định 13.30, siết lại bởi 13.32 / SEC-007).
 *
 * Một lỗi chỉ được coi là "client hủy" khi THỎA ĐỒNG THỜI:
 *  (a) mã lỗi thuộc danh sách tường minh các mã kết nối/luồng bên dưới (KHÔNG xét `syscall`: mã hệ tệp/tài nguyên như
 *      ENOSPC, EIO, EACCES, EMFILE, ENOENT, EISDIR và lỗi không có mã không bao giờ là client hủy); và
 *  (b) socket TCP của yêu cầu đã bị hủy thật (`req.socket.destroyed`). Không dùng `req.destroyed`/`res.destroyed`:
 *      `req.destroyed` đã bật sau khi đọc xong thân yêu cầu nên sẽ coi nhầm mọi yêu cầu còn kết nối.
 * Ngoại lệ duy nhất không cần (a): lỗi `request.aborted` của body-parser (client ngắt khi đang gửi thân).
 *
 * Thiếu `req` → không phải client hủy. Mọi lỗi còn lại đi đường cũ (AppError, 4xx → 400, còn lại → 500 + log error)
 * dù sinh ra ở tầng nào. Đánh đổi chấp nhận: lỗi máy chủ mang đúng mã (a) trùng lúc client đã đi thì không có log error.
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

type ErrLike = { code?: unknown; type?: unknown };

export function isClientAbort(err: unknown, req?: Request, _res?: Response): boolean {
  if (!err || typeof err !== 'object' || !req) return false;
  const { code, type } = err as ErrLike;
  if (type === 'request.aborted') return true;
  if (typeof code !== 'string' || !CLIENT_ABORT_CODES.has(code)) return false;
  return req.socket?.destroyed === true;
}
