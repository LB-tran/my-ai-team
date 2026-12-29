// Kỳ báo cáo và biểu số liệu quý.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { moLaiBody, suaHanBody, taoKyBody } from '@/models/schemas/bao-cao';
import { idParams } from '@/models/schemas/common';
import { layThamSo, layThan } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

export function taoKyController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  const id = (res: Response) => layThamSo(res, idParams).id;
  return {
    async chiTieu(req: Request, res: Response) {
      res.json({ data: await dv.chiTieu.lay(nguoi(req)) });
    },
    async danhSach(req: Request, res: Response) {
      res.json({ data: await dv.ky.danhSach(nguoi(req)) });
    },
    async tao(req: Request, res: Response) {
      res.status(201).json({ data: await dv.ky.tao(layThan(res, taoKyBody), nguoi(req)) });
    },
    async suaHan(req: Request, res: Response) {
      res.json({ data: await dv.ky.suaHan(id(res), layThan(res, suaHanBody), nguoi(req)) });
    },
    async mo(req: Request, res: Response) {
      res.json({ data: await dv.ky.mo(id(res), nguoi(req)) });
    },
    async khoa(req: Request, res: Response) {
      res.json({ data: await dv.ky.khoa(id(res), nguoi(req)) });
    },
    async moLai(req: Request, res: Response) {
      res.json({ data: await dv.ky.moLai(id(res), layThan(res, moLaiBody), nguoi(req)) });
    },
  };
}
