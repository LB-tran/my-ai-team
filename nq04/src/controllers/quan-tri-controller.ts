// Phiếu giao, nhật ký, dữ liệu mẫu, trạng thái hệ thống.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { dsNhatKy } from '@/models/repositories/nhat-ky';
import { dsNhatKyQuery, tokenParams, xoaDuLieuMauBody } from '@/models/schemas/quan-tri';
import { layQuery, layThamSo, layThan } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

export function taoQuanTriController({ db, dv }: NguCanhUngDung) {
  return {
    async trangThai(_req: Request, res: Response) {
      res.json({ data: { coDuLieuMau: await dv.duLieuMau.coDuLieuMau() } });
    },
    async taiPhieu(req: Request, res: Response) {
      const tep = await dv.phieuGiao.tai(layThamSo(res, tokenParams).token, layAuth(req).nguoi);
      // Tên tệp do service đặt, chỉ gồm chữ ASCII, số và dấu gạch. Cache-Control, nosniff đã gắn chung.
      res.setHeader('Content-Type', tep.kieu);
      res.setHeader('Content-Disposition', `attachment; filename="${tep.tenTep}"`);
      res.setHeader('Content-Length', tep.noiDung.length);
      res.end(tep.noiDung);
    },
    async nhatKy(_req: Request, res: Response) {
      res.json(await dsNhatKy(db, layQuery(res, dsNhatKyQuery)));
    },
    async tinhTrangDuLieuMau(_req: Request, res: Response) {
      res.json({ data: await dv.duLieuMau.tinhTrang() });
    },
    async xoaDuLieuMau(req: Request, res: Response) {
      res.json({ data: await dv.duLieuMau.xoa(layThan(res, xoaDuLieuMauBody), layAuth(req).nguoi) });
    },
  };
}
