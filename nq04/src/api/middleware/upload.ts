// Nhận tệp Excel dạng thân thô, không ghi ra đĩa (mục 7.3, 9.6).
import express from 'express';
import type { RequestHandler } from 'express';
import { fileInvalid, payloadTooLarge } from '@/core/errors';

export const KIEU_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const TOI_DA = 2 * 1024 * 1024;

const dungKieu = (req: { headers: { 'content-type'?: string } }): boolean =>
  req.headers['content-type']?.split(';')[0]!.trim().toLowerCase() === KIEU_XLSX;

const docTho = express.raw({ type: dungKieu, limit: TOI_DA, inflate: false });

export const nhanTepExcel: RequestHandler = (req, res, next) => {
  if (!dungKieu(req)) return next(fileInvalid('Chỉ nhận tệp Excel đuôi .xlsx.'));
  docTho(req, res, (err?: unknown) => {
    if ((err as { type?: string } | undefined)?.type === 'entity.too.large') {
      return next(payloadTooLarge('Tệp Excel vượt quá 2 MB.'));
    }
    return next(err);
  });
};
