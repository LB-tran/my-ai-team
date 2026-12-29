// Các endpoint của đợt 3 (ARCHITECTURE.md mục 18.5), trừ tuyến nhận PDF ở ./tep.
import type { Router } from 'express';
import { requirePermission } from '@/auth/middleware';
import { taoBaoCaoController } from '@/controllers/bao-cao-controller';
import { taoKyController } from '@/controllers/ky-controller';
import type { NguCanhUngDung } from '@/controllers/ngu-canh';
import {
  donViKyParams,
  dsBaoCaoChoQuery,
  kyParams,
  luuBaoCaoBody,
  moLaiBody,
  phienBanBody,
  suaHanBody,
  taoKyBody,
} from '@/models/schemas/bao-cao';
import { idParams } from '@/models/schemas/common';
import { huyXacNhanBody, traLaiBody, xacNhanSoLieuNenBody } from '@/models/schemas/tham-dinh';
import { validate } from '@/models/schemas/validate';

export function ganTuyenDot3(r: Router, nc: NguCanhUngDung): void {
  const ky = taoKyController(nc);
  const baoCao = taoBaoCaoController(nc);

  r.get('/chi-tieu', requirePermission('danh_muc.xem'), validate(), ky.chiTieu);
  r.get('/ky', requirePermission('ky.xem'), validate(), ky.danhSach);

  const qlKy = requirePermission('ky.quan_ly');
  r.post('/quan-tri/ky', qlKy, validate({ body: taoKyBody }), ky.tao);
  r.put('/quan-tri/ky/:id', qlKy, validate({ params: idParams, body: suaHanBody }), ky.suaHan);
  r.post('/quan-tri/ky/:id/mo', qlKy, validate({ params: idParams }), ky.mo);
  r.post('/quan-tri/ky/:id/khoa', qlKy, validate({ params: idParams }), ky.khoa);
  r.post('/quan-tri/ky/:id/mo-lai', qlKy, validate({ params: idParams, body: moLaiBody }), ky.moLai);

  const cm = requirePermission('viec.cua_minh');
  const cuaToi = '/bao-cao-quy/cua-toi/:kyId';
  r.get('/bao-cao-quy/cua-toi', cm, validate(), baoCao.dsCuaToi);
  r.get(cuaToi, cm, validate({ params: kyParams }), baoCao.cuaToi);
  r.put(cuaToi, cm, validate({ params: kyParams, body: luuBaoCaoBody }), baoCao.luu);
  r.delete(`${cuaToi}/tep`, cm, validate({ params: kyParams, body: phienBanBody }), baoCao.xoaTep);
  r.post(`${cuaToi}/gui`, cm, validate({ params: kyParams, body: phienBanBody }), baoCao.gui);

  const xem = requirePermission('du_lieu.xem_tat_ca');
  r.get('/don-vi/:id/bao-cao-quy', xem, validate({ params: idParams }), baoCao.dsCuaDonVi);
  r.get('/don-vi/:id/bao-cao-quy/:kyId', xem, validate({ params: donViKyParams }), baoCao.cuaDonVi);
  r.get('/tham-dinh/bao-cao-quy', xem, validate({ query: dsBaoCaoChoQuery }), baoCao.dsCho);

  const td = requirePermission('tham_dinh.thuc_hien');
  const goc = '/tham-dinh/bao-cao-quy/:id';
  r.post(`${goc}/xac-nhan`, td, validate({ params: idParams, body: xacNhanSoLieuNenBody }), baoCao.xacNhan);
  r.post(`${goc}/tra-lai`, td, validate({ params: idParams, body: traLaiBody }), baoCao.traLai);
  r.post(`${goc}/huy-xac-nhan`, td, validate({ params: idParams, body: huyXacNhanBody }), baoCao.huyXacNhan);
}
