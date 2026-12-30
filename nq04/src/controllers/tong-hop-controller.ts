// Trang tổng hợp và tệp xuất của Ban (ARCHITECTURE.md mục 20.10). Mỏng: service kiểm lại quyền và tính số.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import {
  bangDonViQuery,
  hoSoQuery,
  khoKhanQuery,
  khoaQuery,
  soLieuQuery,
  tongQuanQuery,
  xuatQuery,
} from '@/models/schemas/tong-hop';
import { layQuery, layThamSo } from '@/models/schemas/validate';
import { guiExcel, guiTep } from './gui-tep';
import type { NguCanhUngDung } from './ngu-canh';

export function taoTongHopController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  return {
    async tongQuan(req: Request, res: Response) {
      res.json({ data: await dv.tongHop.tongQuan(layQuery(res, tongQuanQuery), nguoi(req)) });
    },
    async soLieu(req: Request, res: Response) {
      res.json({ data: await dv.tongHop.soLieu(layQuery(res, soLieuQuery), nguoi(req)) });
    },
    async bangDonVi(req: Request, res: Response) {
      res.json({ data: await dv.tongHop.bangDonVi(layQuery(res, bangDonViQuery), nguoi(req)) });
    },
    async donViCuaSo(req: Request, res: Response) {
      res.json({ data: await dv.tongHop.donViCuaSo(layQuery(res, khoaQuery).khoa, nguoi(req)) });
    },
    async khoKhanDeXuat(req: Request, res: Response) {
      res.json({ data: await dv.tongHop.khoKhanDeXuat(layQuery(res, khoKhanQuery), nguoi(req)) });
    },
    async hoSo(req: Request, res: Response) {
      const { id } = layThamSo(res, idParams);
      res.json({ data: await dv.tongHop.hoSo(id, layQuery(res, hoSoQuery), nguoi(req)) });
    },
    async xuatSoLieu(req: Request, res: Response) {
      guiExcel(res, await dv.xuatSoLieu.xuatExcel(layQuery(res, xuatQuery), nguoi(req)));
    },
    async xuatNhiemVu(req: Request, res: Response) {
      guiExcel(res, await dv.xuatNhiemVu.xuatExcel(layQuery(res, xuatQuery), nguoi(req)));
    },
    async xuatWord(req: Request, res: Response) {
      const tep = await dv.xuatWord.xuatWord(layQuery(res, xuatQuery), nguoi(req));
      guiTep(res, tep.tenTep, tep.kieu, tep.noiDung);
    },
  };
}
