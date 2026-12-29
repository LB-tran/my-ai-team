// Hàng chờ và ba thao tác xác nhận, trả lại, hủy xác nhận.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { demCho, dsSoLieuNenCho, dsViecCho } from '@/models/repositories/tham-dinh';
import { idParams } from '@/models/schemas/common';
import {
  dsSoLieuNenChoQuery,
  dsViecChoQuery,
  huyXacNhanBody,
  traLaiBody,
  xacNhanSoLieuNenBody,
  xacNhanViecBody,
} from '@/models/schemas/tham-dinh';
import { layQuery, layThamSo, layThan } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

export function taoThamDinhController({ db, dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  const id = (res: Response) => layThamSo(res, idParams).id;
  return {
    async dem(req: Request, res: Response) {
      res.json({ data: { ...(await demCho(db)), baoCaoQuy: await dv.baoCao.demCho(nguoi(req)) } });
    },
    async dsViec(_req: Request, res: Response) {
      res.json(await dsViecCho(db, layQuery(res, dsViecChoQuery)));
    },
    async dsSoLieuNen(_req: Request, res: Response) {
      res.json(await dsSoLieuNenCho(db, layQuery(res, dsSoLieuNenChoQuery)));
    },
    async xacNhanViec(req: Request, res: Response) {
      res.json({ data: await dv.viec.xacNhan(id(res), layThan(res, xacNhanViecBody), nguoi(req)) });
    },
    async traLaiViec(req: Request, res: Response) {
      res.json({ data: await dv.viec.traLai(id(res), layThan(res, traLaiBody), nguoi(req)) });
    },
    async huyXacNhanViec(req: Request, res: Response) {
      res.json({ data: await dv.viec.huyXacNhan(id(res), layThan(res, huyXacNhanBody), nguoi(req)) });
    },
    async xacNhanSoLieuNen(req: Request, res: Response) {
      res.json({ data: await dv.soLieuNen.xacNhan(id(res), layThan(res, xacNhanSoLieuNenBody), nguoi(req)) });
    },
    async traLaiSoLieuNen(req: Request, res: Response) {
      res.json({ data: await dv.soLieuNen.traLai(id(res), layThan(res, traLaiBody), nguoi(req)) });
    },
    async huyXacNhanSoLieuNen(req: Request, res: Response) {
      res.json({ data: await dv.soLieuNen.huyXacNhan(id(res), layThan(res, huyXacNhanBody), nguoi(req)) });
    },
  };
}
