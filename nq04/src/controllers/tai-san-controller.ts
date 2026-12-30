// Danh mục dự án, nhà đất (ARCHITECTURE.md mục 19.5). Mỏng: quyền và phạm vi do service kiểm lại.
import type { Request, Response } from 'express';
import { KIEU_XLSX } from '@/api/middleware/upload';
import { layAuth } from '@/auth/middleware';
import { fileInvalid } from '@/core/errors';
import { idParams } from '@/models/schemas/common';
import {
  boTaiSanBody,
  capBody,
  coTheTrungQuery,
  cuaToiQuery,
  dsTaiSanQuery,
  gopBody,
  huyGopBody,
  khongCoBody,
  loNhapParams,
  phienBanTaiSanBody,
  suaTaiSanBody,
  taoTaiSanBody,
  xoaMinhChungParams,
  xuatTaiSanQuery,
} from '@/models/schemas/tai-san';
import { layQuery, layThamSo, layThan } from '@/models/schemas/validate';
import { minhChungBody } from '@/models/schemas/viec';
import type { TepExcel } from '@/services/bang-tinh';
import type { NguCanhUngDung } from './ngu-canh';
import { tenTepTuHeader } from './nhap-danh-sach-controller';
import { nhanTep } from './tep-controller';

/** `tenTep` do service đặt, chỉ gồm chữ ASCII, số, gạch nối. */
function guiExcel(res: Response, { tenTep, noiDung }: TepExcel): void {
  res.set({
    'Content-Type': KIEU_XLSX,
    'Content-Disposition': `attachment; filename="${tenTep.replace(/[^\w.-]/g, '_')}"`,
    'Content-Length': String(noiDung.length),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(noiDung);
}

export function taoTaiSanController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  const idCua = (res: Response) => layThamSo(res, idParams).id;
  const loId = (res: Response) => layThamSo(res, loNhapParams).loId;
  return {
    // ---------- Đơn vị ----------
    async diaBan(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.diaBan(nguoi(req)) });
    },
    async cuaToi(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.cuaToi(nguoi(req), layQuery(res, cuaToiQuery)) });
    },
    async motCuaToi(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.motCuaToi(idCua(res), nguoi(req)) });
    },
    async tao(req: Request, res: Response) {
      res.status(201).json({ data: await dv.taiSan.tao(layThan(res, taoTaiSanBody), nguoi(req)) });
    },
    async sua(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.sua(idCua(res), layThan(res, suaTaiSanBody), nguoi(req)) });
    },
    async bo(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.bo(idCua(res), layThan(res, boTaiSanBody), nguoi(req)) });
    },
    async khoiPhuc(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.khoiPhuc(idCua(res), layThan(res, phienBanTaiSanBody), nguoi(req)) });
    },
    async datKhongCo(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.datKhongCo(layThan(res, khongCoBody), nguoi(req)) });
    },
    async themMinhChung(req: Request, res: Response) {
      res.status(201).json({ data: await dv.taiSan.themMinhChung(idCua(res), layThan(res, minhChungBody), nguoi(req)) });
    },
    async themTep(req: Request, res: Response) {
      const id = idCua(res);
      res.json({ data: await nhanTep(req, (vao) => dv.taiSan.themTep(id, vao, nguoi(req))) });
    },
    async xoaMinhChung(req: Request, res: Response) {
      const { id, minhChungId } = layThamSo(res, xoaMinhChungParams);
      res.json({ data: await dv.taiSan.xoaMinhChung(id, minhChungId, nguoi(req)) });
    },

    // ---------- Đơn vị: nhập Excel ----------
    async tepMau(req: Request, res: Response) {
      guiExcel(res, await dv.nhapTaiSan.tepMau(nguoi(req)));
    },
    async xemTruoc(req: Request, res: Response) {
      const tep: unknown = req.body;
      if (!Buffer.isBuffer(tep) || tep.length === 0) throw fileInvalid('Chưa có nội dung tệp. Chọn tệp Excel rồi tải lên.');
      const tenTep = tenTepTuHeader(req.get('x-ten-tep'));
      res.status(201).json({ data: await dv.nhapTaiSan.xemTruoc({ tep, tenTep }, nguoi(req)) });
    },
    async layLo(req: Request, res: Response) {
      res.json({ data: await dv.nhapTaiSan.lay(loId(res), nguoi(req)) });
    },
    async thucHien(req: Request, res: Response) {
      res.json({ data: await dv.nhapTaiSan.thucHien(loId(res), nguoi(req)) });
    },
    async huyLo(req: Request, res: Response) {
      await dv.nhapTaiSan.huy(loId(res), nguoi(req));
      res.status(204).end();
    },

    // ---------- Ban ----------
    async danhSach(req: Request, res: Response) {
      res.json(await dv.taiSan.danhSach(layQuery(res, dsTaiSanQuery), nguoi(req)));
    },
    async dem(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.dem(nguoi(req)) });
    },
    async coTheTrung(req: Request, res: Response) {
      res.json(await dv.taiSan.coTheTrung(layQuery(res, coTheTrungQuery), nguoi(req)));
    },
    async mot(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.mot(idCua(res), nguoi(req)) });
    },
    async cuaDonVi(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.cuaDonVi(idCua(res), nguoi(req)) });
    },
    async xuatExcel(req: Request, res: Response) {
      guiExcel(res, await dv.xuatTaiSan.xuatExcel(layQuery(res, xuatTaiSanQuery), nguoi(req)));
    },

    // ---------- Phòng 2 ----------
    async gop(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.gop(layThan(res, gopBody), nguoi(req)) });
    },
    async huyGop(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.huyGop(idCua(res), layThan(res, huyGopBody), nguoi(req)) });
    },
    async giuRieng(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.giuRieng(layThan(res, capBody), nguoi(req)) });
    },
    async boGiuRieng(req: Request, res: Response) {
      res.json({ data: await dv.taiSan.boGiuRieng(layThan(res, capBody), nguoi(req)) });
    },
  };
}
