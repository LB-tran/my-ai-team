// Báo cáo quý: phần của đơn vị, phần xem và thẩm định của Ban. Phạm vi và trạng thái kiểm ở service.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { fieldError } from '@/core/errors';
import { donViKyParams, dsBaoCaoChoQuery, kyParams, luuBaoCaoBody, phienBanBody } from '@/models/schemas/bao-cao';
import { idParams } from '@/models/schemas/common';
import { huyXacNhanBody, traLaiBody, xacNhanSoLieuNenBody } from '@/models/schemas/tham-dinh';
import { layQuery, layThamSo, layThan } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';
import { nhanTep } from './tep-controller';

/** Header X-Phien-Ban: thân yêu cầu là tệp nên phiên bản đi theo header. */
function phienBanTuHeader(header: string | undefined): number {
  if (!/^(0|[1-9]\d{0,8})$/.test(header ?? '')) throw fieldError('X-Phien-Ban', 'Thiếu hoặc sai phiên bản của báo cáo.');
  return Number(header);
}

export function taoBaoCaoController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  const kyId = (res: Response) => layThamSo(res, kyParams).kyId;
  const id = (res: Response) => layThamSo(res, idParams).id;
  return {
    async dsCuaToi(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.dsCuaToi(nguoi(req)) });
    },
    async cuaToi(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.cuaToi(kyId(res), nguoi(req)) });
    },
    async luu(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.luu(kyId(res), layThan(res, luuBaoCaoBody), nguoi(req)) });
    },
    async ganTep(req: Request, res: Response) {
      const ky = kyId(res);
      const data = await nhanTep(req, (vao) =>
        dv.baoCao.ganTep(ky, { ...vao, phienBan: phienBanTuHeader(req.get('x-phien-ban')) }, nguoi(req)),
      );
      res.json({ data });
    },
    async xoaTep(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.xoaTep(kyId(res), layThan(res, phienBanBody), nguoi(req)) });
    },
    async gui(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.gui(kyId(res), layThan(res, phienBanBody), nguoi(req)) });
    },
    async dsCuaDonVi(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.dsCuaDonVi(id(res), nguoi(req)) });
    },
    async cuaDonVi(req: Request, res: Response) {
      const p = layThamSo(res, donViKyParams);
      res.json({ data: await dv.baoCao.cuaDonVi(p.id, p.kyId, nguoi(req)) });
    },
    async dsCho(req: Request, res: Response) {
      res.json(await dv.baoCao.dsCho(layQuery(res, dsBaoCaoChoQuery), nguoi(req)));
    },
    async xacNhan(req: Request, res: Response) {
      // Cùng hình dạng thân với xác nhận số liệu nền.
      res.json({ data: await dv.baoCao.xacNhan(id(res), layThan(res, xacNhanSoLieuNenBody), nguoi(req)) });
    },
    async traLai(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.traLai(id(res), layThan(res, traLaiBody), nguoi(req)) });
    },
    async huyXacNhan(req: Request, res: Response) {
      res.json({ data: await dv.baoCao.huyXacNhan(id(res), layThan(res, huyXacNhanBody), nguoi(req)) });
    },
  };
}
