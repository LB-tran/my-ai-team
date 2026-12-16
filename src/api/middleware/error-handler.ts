import type { ErrorRequestHandler, RequestHandler } from 'express';
import { isClientAbort } from './client-abort';
import { AppError, internalError, isAppError, notFound, validationError } from '@/core/errors';

type HttpLikeError = { status?: number; statusCode?: number; type?: string };

function fromBodyParser(err: unknown): AppError | null {
  if (!err || typeof err !== 'object') return null;
  const e = err as HttpLikeError;
  switch (e.type) {
    case 'entity.parse.failed':
      return validationError([], 'Nội dung JSON không hợp lệ.');
    case 'entity.too.large':
      return validationError([], 'Nội dung gửi lên quá lớn (tối đa 200 KB).');
    case 'encoding.unsupported':
    case 'charset.unsupported':
    case 'request.aborted':
    case 'request.size.invalid':
    case 'stream.encoding.set':
      return validationError([], 'Nội dung yêu cầu không hợp lệ.');
    default:
      return null;
  }
}

/** /api không khớp route nào → 404 JSON. */
export const apiNotFound: RequestHandler = (_req, _res, next) => next(notFound('Không tìm thấy đường dẫn.'));

/** Header do bước phục vụ tệp tĩnh / sendFile có thể đã đặt trước khi lỗi xảy ra (quyết định 13.27). */
const STALE_HEADERS = ['Cache-Control', 'ETag', 'Last-Modified', 'Content-Range', 'Accept-Ranges', 'Content-Encoding', 'Content-Length', 'Content-Type', 'Content-Disposition'];

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  type Log = { warn: (o: unknown, m: string) => void; error: (o: unknown, m: string) => void };
  const log = (req as { log?: Log }).log;
  // Client ngắt kết nối giữa chừng (13.30): không phải lỗi máy chủ, không log từ mức error.
  if (isClientAbort(err, req, res)) {
    if (!res.writableEnded) res.destroy();
    return;
  }
  if (res.headersSent) {
    // Không còn gửi được JSON lỗi: ghi log (4xx của client → warn, còn lại → error) rồi đóng kết nối thay vì để Express in stack ra stderr.
    const st = err && typeof err === 'object' ? ((err as HttpLikeError).status ?? (err as HttpLikeError).statusCode) : undefined;
    if (typeof st === 'number' && st >= 400 && st <= 499) log?.warn({ err }, 'Lỗi yêu cầu sau khi đã gửi header');
    else log?.error({ err }, 'Lỗi sau khi đã gửi header');
    res.destroy();
    return;
  }
  let appError: AppError;
  if (isAppError(err)) {
    appError = err;
  } else {
    const parsed = fromBodyParser(err);
    const status = err && typeof err === 'object' ? ((err as HttpLikeError).status ?? (err as HttpLikeError).statusCode) : undefined;
    if (parsed) appError = parsed;
    else if (typeof status === 'number' && status >= 400 && status <= 499) {
      // 13.14: lỗi 4xx của framework (URI hỏng, thân nén hỏng, …) → 400 chung, không lộ err.message, không log error.
      appError = validationError([], 'Yêu cầu không hợp lệ.');
    } else {
      appError = internalError();
      // Chỉ ghi log phía server; không lộ chi tiết cho client.
      (req as { log?: { error: (o: unknown, m: string) => void } }).log?.error({ err }, 'Lỗi không xác định');
    }
  }
  for (const h of STALE_HEADERS) res.removeHeader(h);
  res.setHeader('Cache-Control', 'no-store');
  res.status(appError.httpStatus).json(appError.toJSON());
};
