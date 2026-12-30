import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { Logger } from 'pino';
import { AppError, internalError, isAppError, notFound, payloadTooLarge, validationError } from '@/core/errors';
import { isClientAbort } from './client-abort';
import { dongNeuChuaNhanHet } from './dong-som';

type LoiHttp = { status?: number; statusCode?: number; type?: string; limit?: number };

function tuBodyParser(err: LoiHttp): AppError | null {
  switch (err.type) {
    case 'entity.parse.failed':
      return validationError([], 'Nội dung JSON không hợp lệ.');
    case 'entity.too.large':
      return payloadTooLarge(`Nội dung gửi lên quá lớn (tối đa ${Math.round((err.limit ?? 102_400) / 1024)} KB).`);
    case 'encoding.unsupported':
    case 'charset.unsupported':
    case 'request.aborted':
    case 'request.size.invalid':
      return validationError([], 'Nội dung yêu cầu không hợp lệ.');
    default:
      return null;
  }
}

/** /api không khớp route nào → 404 JSON. */
export const apiNotFound: RequestHandler = (_req, _res, next) => next(notFound('Không tìm thấy đường dẫn.'));

// Header mà phần phục vụ tệp có thể đã đặt trước khi lỗi xảy ra.
const HEADER_CU = [
  'Cache-Control',
  'ETag',
  'Last-Modified',
  'Content-Range',
  'Accept-Ranges',
  'Content-Encoding',
  'Content-Length',
  'Content-Type',
  'Content-Disposition',
];

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const log = (req as { log?: Logger }).log;
  // Client ngắt kết nối giữa chừng: không phải lỗi máy chủ.
  if (isClientAbort(err, req, res)) {
    if (!res.writableEnded) res.destroy();
    return;
  }
  const loi: LoiHttp = err && typeof err === 'object' ? (err as LoiHttp) : {};
  const status = loi.status ?? loi.statusCode;
  const loiClient = typeof status === 'number' && status >= 400 && status <= 499;
  if (res.headersSent) {
    if (loiClient) log?.warn({ err }, 'Lỗi yêu cầu sau khi đã gửi header');
    else log?.error({ err }, 'Lỗi sau khi đã gửi header');
    res.destroy();
    return;
  }
  let appError: AppError;
  if (isAppError(err)) {
    appError = err;
  } else {
    // Lỗi 4xx của framework → 400 chung, không lộ err.message.
    const tu = tuBodyParser(loi) ?? (loiClient ? validationError([], 'Yêu cầu không hợp lệ.') : null);
    if (tu) appError = tu;
    else {
      appError = internalError();
      log?.error({ err }, 'Lỗi không xác định');
    }
  }
  for (const h of HEADER_CU) res.removeHeader(h);
  res.setHeader('Cache-Control', 'no-store');
  dongNeuChuaNhanHet(req, res);
  res.status(appError.httpStatus).json(appError.toJSON());
};
