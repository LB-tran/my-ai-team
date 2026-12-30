// Nhận tệp Excel dạng thân thô, không ghi ra đĩa (mục 7.3, 9.6).
import express from 'express';
import type { RequestHandler } from 'express';
import { fileInvalid, payloadTooLarge } from '@/core/errors';

export const KIEU_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const dungKieu = (req: { headers: { 'content-type'?: string } }): boolean =>
  req.headers['content-type']?.split(';')[0]!.trim().toLowerCase() === KIEU_XLSX;

function nhanExcel(toiDaMb: number): RequestHandler {
  const docTho = express.raw({ type: dungKieu, limit: toiDaMb * 1024 * 1024, inflate: false });
  return (req, res, next) => {
    if (!dungKieu(req)) return next(fileInvalid('Chỉ nhận tệp Excel đuôi .xlsx.'));
    docTho(req, res, (err?: unknown) => {
      if ((err as { type?: string } | undefined)?.type === 'entity.too.large') {
        return next(payloadTooLarge(`Tệp Excel vượt quá ${toiDaMb} MB.`));
      }
      return next(err);
    });
  };
}

/** Danh sách đơn vị (mục 7). */
export const nhanTepExcel = nhanExcel(2);
/** Danh mục dự án, nhà đất (mục 19.12 điểm 3). */
export const nhanTepExcelDanhMuc = nhanExcel(5);
