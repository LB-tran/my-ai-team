import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { dsTaiKhoan } from '@/models/repositories/tai-khoan';
import { idParams } from '@/models/schemas/common';
import { capLaiBody, capTaiKhoanBody, dsTaiKhoanQuery } from '@/models/schemas/tai-khoan';
import { layQuery, layThamSo, layThan } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

export function taoTaiKhoanController({ db, dv }: NguCanhUngDung) {
  return {
    async danhSach(_req: Request, res: Response) {
      res.json(await dsTaiKhoan(db, layQuery(res, dsTaiKhoanQuery)));
    },
    async cap(req: Request, res: Response) {
      const ket = await dv.taiKhoan.capTaiKhoanBan(layThan(res, capTaiKhoanBody), layAuth(req).nguoi);
      res.status(201).json({ data: ket });
    },
    async khoa(req: Request, res: Response) {
      res.json({ data: await dv.taiKhoan.khoa(layThamSo(res, idParams).id, layAuth(req).nguoi) });
    },
    async moKhoa(req: Request, res: Response) {
      res.json({ data: await dv.taiKhoan.moKhoa(layThamSo(res, idParams).id, layAuth(req).nguoi) });
    },
    async datLaiMatKhau(req: Request, res: Response) {
      res.json({ data: await dv.taiKhoan.datLaiMatKhau(layThamSo(res, idParams).id, layAuth(req).nguoi) });
    },
    async capLaiHangLoat(req: Request, res: Response) {
      res.json({ data: await dv.taiKhoan.capLaiHangLoat(layThan(res, capLaiBody).ids, layAuth(req).nguoi) });
    },
  };
}
