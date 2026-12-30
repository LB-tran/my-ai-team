// Trả tệp dựng sẵn trong bộ nhớ (tệp xuất, tệp mẫu).
import type { Response } from 'express';
import { KIEU_XLSX } from '@/api/middleware/upload';
import type { TepExcel } from '@/services/bang-tinh';

/** `tenTep` do service đặt, chỉ gồm chữ ASCII, số, gạch nối. */
export function guiTep(res: Response, tenTep: string, kieu: string, noiDung: Buffer): void {
  res.set({
    'Content-Type': kieu,
    'Content-Disposition': `attachment; filename="${tenTep.replace(/[^\w.-]/g, '_')}"`,
    'Content-Length': String(noiDung.length),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(noiDung);
}

export const guiExcel = (res: Response, { tenTep, noiDung }: TepExcel): void => guiTep(res, tenTep, KIEU_XLSX, noiDung);
