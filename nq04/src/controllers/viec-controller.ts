// Danh mục nhiệm vụ, việc của đơn vị và của Ban xem theo đơn vị. Quy tắc nằm ở service.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import { layThamSo, layThan } from '@/models/schemas/validate';
import { donViViecParams, guiViecBody, luuViecBody, minhChungBody, nhiemVuParams } from '@/models/schemas/viec';
import type { NguCanhUngDung } from './ngu-canh';

export function taoViecController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  const nhiemVuId = (res: Response) => layThamSo(res, nhiemVuParams).nhiemVuId;
  return {
    async danhMuc(req: Request, res: Response) {
      res.json({ data: await dv.danhMuc.lay(nguoi(req)) });
    },
    async cuaToi(req: Request, res: Response) {
      res.json({ data: await dv.viec.cuaToi(nguoi(req)) });
    },
    async motCuaToi(req: Request, res: Response) {
      res.json({ data: await dv.viec.motCuaToi(nhiemVuId(res), nguoi(req)) });
    },
    async luu(req: Request, res: Response) {
      res.json({ data: await dv.viec.luuTinhTrang(nhiemVuId(res), layThan(res, luuViecBody), nguoi(req)) });
    },
    async gui(req: Request, res: Response) {
      res.json({ data: await dv.viec.gui(nhiemVuId(res), layThan(res, guiViecBody), nguoi(req)) });
    },
    async themMinhChung(req: Request, res: Response) {
      res.status(201).json({ data: await dv.viec.themMinhChung(nhiemVuId(res), layThan(res, minhChungBody), nguoi(req)) });
    },
    async xoaMinhChung(req: Request, res: Response) {
      res.json({ data: await dv.viec.xoaMinhChung(layThamSo(res, idParams).id, nguoi(req)) });
    },
    async cuaDonVi(req: Request, res: Response) {
      res.json({ data: await dv.viec.cuaDonVi(layThamSo(res, idParams).id, nguoi(req)) });
    },
    async motCuaDonVi(req: Request, res: Response) {
      const p = layThamSo(res, donViViecParams);
      res.json({ data: await dv.viec.motCuaDonVi(p.id, p.nhiemVuId, nguoi(req)) });
    },
  };
}
