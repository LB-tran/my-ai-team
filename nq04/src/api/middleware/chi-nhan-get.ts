import type { RequestHandler } from 'express';
import { methodNotAllowed } from '@/core/errors';

/**
 * Express phục vụ HEAD bằng tuyến GET. Tuyến xuất tệp có việc làm kèm (dựng tệp, trừ lượt, ghi nhật ký "xuất") nên
 * HEAD bị từ chối trước mọi việc đó (INFO-84). Gắn SAU kiểm quyền: chưa đăng nhập vẫn 401, sai quyền vẫn 403.
 */
export const chiNhanGet: RequestHandler = (req, res, next) => {
  if (req.method !== 'HEAD') return next();
  // Bộ xử lý lỗi chung đặt mã và thân; header này nó không gỡ.
  res.set('Allow', 'GET');
  next(methodNotAllowed());
};
