// Quản trị nhiệm vụ, biểu số liệu, ngưỡng cảnh báo, sửa đơn vị (ARCHITECTURE.md mục 21.9).
// Chỉ chuyển tiếp: quyền (lần hai), khóa lạc quan, nhật ký nằm ở service.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import * as k from '@/models/schemas/quan-tri-danh-muc';
import { layThamSo, layThan } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

export function taoQuanTriDanhMucController({ dv }: NguCanhUngDung) {
  const { quanTriNhiemVu: nv, quanTriChiTieu: ct, quanTriNguong: ng, quanTriDonVi: dviSv } = dv;
  const ai = (req: Request) => layAuth(req).nguoi;
  const id = (res: Response): number => layThamSo(res, idParams).id;
  const ra = (res: Response, data: unknown, ma = 200): void => void res.status(ma).json({ data });

  return {
    nhiemVu: {
      danhSach: async (req: Request, res: Response) => ra(res, await nv.danhSach(ai(req))),
      xemTruoc: async (req: Request, res: Response) => ra(res, await nv.xemTruoc(layThan(res, k.xemTruocNhiemVuBody), ai(req))),
      them: async (req: Request, res: Response) => ra(res, await nv.them(layThan(res, k.themNhiemVuBody), ai(req)), 201),
      sua: async (req: Request, res: Response) => ra(res, await nv.sua(id(res), layThan(res, k.suaNhiemVuBody), ai(req))),
      an: async (req: Request, res: Response) => ra(res, await nv.an(id(res), layThan(res, k.phienBanBody), ai(req))),
      hien: async (req: Request, res: Response) => ra(res, await nv.hien(id(res), layThan(res, k.phienBanBody), ai(req))),
    },
    chiTieu: {
      danhSach: async (req: Request, res: Response) => ra(res, await ct.danhSach(ai(req))),
      xemTruoc: async (req: Request, res: Response) => ra(res, await ct.xemTruoc(layThan(res, k.xemTruocChiTieuBody), ai(req))),
      them: async (req: Request, res: Response) => ra(res, await ct.them(layThan(res, k.themChiTieuBody), ai(req)), 201),
      sua: async (req: Request, res: Response) => ra(res, await ct.sua(id(res), layThan(res, k.suaChiTieuBody), ai(req))),
      an: async (req: Request, res: Response) => ra(res, await ct.an(id(res), layThan(res, k.phienBanBody), ai(req))),
      hien: async (req: Request, res: Response) => ra(res, await ct.hien(id(res), layThan(res, k.phienBanBody), ai(req))),
    },
    nguong: {
      doc: async (req: Request, res: Response) => ra(res, await ng.doc(ai(req))),
      sua: async (req: Request, res: Response) => ra(res, await ng.sua(layThan(res, k.suaNguongBody), ai(req))),
      veMacDinh: async (req: Request, res: Response) => ra(res, await ng.veMacDinh(layThan(res, k.veMacDinhNguongBody), ai(req))),
    },
    donVi: {
      doc: async (req: Request, res: Response) => ra(res, await dviSv.doc(id(res), ai(req))),
      xemTruoc: async (req: Request, res: Response) =>
        ra(res, await dviSv.xemTruoc(id(res), layThan(res, k.xemTruocDonViBody), ai(req))),
      sua: async (req: Request, res: Response) => ra(res, await dviSv.sua(id(res), layThan(res, k.suaDonViBody), ai(req))),
    },
  };
}
