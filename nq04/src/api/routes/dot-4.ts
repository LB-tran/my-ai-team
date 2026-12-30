// Các endpoint của đợt 4 (ARCHITECTURE.md mục 19.5), trừ tuyến nhận PDF ở ./tep.
// Đường tĩnh (khong-co, tep-mau, nhap, dem...) phải đứng TRƯỚC đường có :id.
import type { Router } from 'express';
import { chiNhanGet } from '@/api/middleware/chi-nhan-get';
import { gioiHanTepExcel } from '@/api/middleware/rate-limit';
import type { ChanXuatTep } from '@/api/middleware/rate-limit';
import { nhanTepExcelDanhMuc } from '@/api/middleware/upload';
import { requirePermission } from '@/auth/middleware';
import type { NguCanhUngDung } from '@/controllers/ngu-canh';
import { taoTaiSanController } from '@/controllers/tai-san-controller';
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
import { validate } from '@/models/schemas/validate';
import { minhChungBody } from '@/models/schemas/viec';

export function ganTuyenDot4(r: Router, nc: NguCanhUngDung, xuatTep: ChanXuatTep): void {
  const ts = taoTaiSanController(nc);
  const cm = requirePermission('tai_san.cua_minh');
  const xem = requirePermission('du_lieu.xem_tat_ca');
  const td = requirePermission('tham_dinh.thuc_hien');

  r.get('/dia-ban', requirePermission('tai_san.cua_minh', 'du_lieu.xem_tat_ca'), validate(), ts.diaBan);

  const goc = '/tai-san-cua-toi';
  r.get(goc, cm, validate({ query: cuaToiQuery }), ts.cuaToi);
  r.post(goc, cm, validate({ body: taoTaiSanBody }), ts.tao);
  r.put(`${goc}/khong-co`, cm, validate({ body: khongCoBody }), ts.datKhongCo);
  r.get(`${goc}/tep-mau`, cm, chiNhanGet, validate(), ts.tepMau);
  r.post(`${goc}/nhap/xem-truoc`, cm, validate({ body: false }), gioiHanTepExcel(), nc.chanTaiLen, nhanTepExcelDanhMuc, ts.xemTruoc);
  r.get(`${goc}/nhap/:loId`, cm, validate({ params: loNhapParams }), ts.layLo);
  r.post(`${goc}/nhap/:loId/thuc-hien`, cm, validate({ params: loNhapParams }), ts.thucHien);
  r.delete(`${goc}/nhap/:loId`, cm, validate({ params: loNhapParams }), ts.huyLo);
  r.get(`${goc}/:id`, cm, validate({ params: idParams }), ts.motCuaToi);
  r.put(`${goc}/:id`, cm, validate({ params: idParams, body: suaTaiSanBody }), ts.sua);
  r.post(`${goc}/:id/bo`, cm, validate({ params: idParams, body: boTaiSanBody }), ts.bo);
  r.post(`${goc}/:id/khoi-phuc`, cm, validate({ params: idParams, body: phienBanTaiSanBody }), ts.khoiPhuc);
  r.post(`${goc}/:id/minh-chung`, cm, validate({ params: idParams, body: minhChungBody }), ts.themMinhChung);
  r.delete(`${goc}/:id/minh-chung/:minhChungId`, cm, validate({ params: xoaMinhChungParams }), ts.xoaMinhChung);

  r.get('/tai-san', xem, validate({ query: dsTaiSanQuery }), ts.danhSach);
  r.get('/tai-san/dem', xem, validate(), ts.dem);
  r.get('/tai-san/co-the-trung', xem, validate({ query: coTheTrungQuery }), ts.coTheTrung);
  r.get('/tai-san/xuat-excel', xem, chiNhanGet, validate({ query: xuatTaiSanQuery }), xuatTep.gioiHan, xuatTep.motLuot(ts.xuatExcel));
  r.get('/tai-san/:id', xem, validate({ params: idParams }), ts.mot);
  r.get('/don-vi/:id/tai-san', xem, validate({ params: idParams }), ts.cuaDonVi);

  const tham = '/tham-dinh/tai-san';
  r.post(`${tham}/gop`, td, validate({ body: gopBody }), ts.gop);
  r.post(`${tham}/giu-rieng`, td, validate({ body: capBody }), ts.giuRieng);
  r.delete(`${tham}/giu-rieng`, td, validate({ body: capBody }), ts.boGiuRieng);
  r.post(`${tham}/:id/huy-gop`, td, validate({ params: idParams, body: huyGopBody }), ts.huyGop);
}
