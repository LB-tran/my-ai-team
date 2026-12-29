import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { fileInvalid } from '@/core/errors';
import { loParams } from '@/models/schemas/quan-tri';
import { layThamSo } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

const TEN_MAC_DINH = 'danh-sach.xlsx';

/** Header X-Ten-Tep (mã hóa URL) → tên tệp sạch, tối đa 200 ký tự (giữ phần cuối để còn đuôi .xlsx). */
export function tenTepTuHeader(header: string | undefined): string {
  let ten: string;
  try {
    ten = decodeURIComponent(header ?? '');
  } catch {
    return TEN_MAC_DINH;
  }
  const sach = ten.replace(/[\p{Cc}\p{Cf}]/gu, '').split(/[\\/]/).pop()!.trim();
  return [...sach].slice(-200).join('') || TEN_MAC_DINH;
}

export function taoNhapDanhSachController({ dv }: NguCanhUngDung) {
  return {
    async xemTruoc(req: Request, res: Response) {
      const tep: unknown = req.body;
      if (!Buffer.isBuffer(tep) || tep.length === 0) throw fileInvalid('Chưa có nội dung tệp. Chọn tệp Excel rồi tải lên.');
      const tenTep = tenTepTuHeader(req.get('x-ten-tep'));
      res.status(201).json({ data: await dv.nhapDanhSach.xemTruoc({ tep, tenTep }, layAuth(req).nguoi) });
    },
    async lay(req: Request, res: Response) {
      res.json({ data: await dv.nhapDanhSach.lay(layThamSo(res, loParams).id, layAuth(req).nguoi) });
    },
    async thucHien(req: Request, res: Response) {
      res.json({ data: await dv.nhapDanhSach.thucHien(layThamSo(res, loParams).id, layAuth(req).nguoi) });
    },
    async huy(req: Request, res: Response) {
      await dv.nhapDanhSach.huy(layThamSo(res, loParams).id, layAuth(req).nguoi);
      res.status(204).end();
    },
  };
}
