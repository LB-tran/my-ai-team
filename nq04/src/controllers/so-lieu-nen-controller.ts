// Số liệu nền của đơn vị và của Ban xem theo đơn vị.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import { layThamSo, layThan } from '@/models/schemas/validate';
import { guiSoLieuNenBody, luuSoLieuNenBody } from '@/models/schemas/viec';
import type { NguCanhUngDung } from './ngu-canh';

export function taoSoLieuNenController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  return {
    async cuaToi(req: Request, res: Response) {
      res.json({ data: await dv.soLieuNen.cuaToi(nguoi(req)) });
    },
    async luu(req: Request, res: Response) {
      res.json({ data: await dv.soLieuNen.luu(layThan(res, luuSoLieuNenBody), nguoi(req)) });
    },
    async gui(req: Request, res: Response) {
      res.json({ data: await dv.soLieuNen.gui(layThan(res, guiSoLieuNenBody), nguoi(req)) });
    },
    async cuaDonVi(req: Request, res: Response) {
      res.json({ data: await dv.soLieuNen.cuaDonVi(layThamSo(res, idParams).id, nguoi(req)) });
    },
  };
}
