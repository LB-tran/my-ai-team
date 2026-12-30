// Các endpoint của đợt 2 (ARCHITECTURE.md mục 17.5), trừ hai tuyến nhận PDF ở ./tep.
import { chiNhanGet } from '@/api/middleware/chi-nhan-get';
import type { Router } from 'express';
import { requireAuth, requirePermission } from '@/auth/middleware';
import { taoBanNhapController } from '@/controllers/ban-nhap-controller';
import type { NguCanhUngDung } from '@/controllers/ngu-canh';
import { taoSoLieuNenController } from '@/controllers/so-lieu-nen-controller';
import { taoTepController } from '@/controllers/tep-controller';
import { taoThamDinhController } from '@/controllers/tham-dinh-controller';
import { taoViecController } from '@/controllers/viec-controller';
import { idParams } from '@/models/schemas/common';
import {
  dsSoLieuNenChoQuery,
  dsViecChoQuery,
  huyXacNhanBody,
  traLaiBody,
  xacNhanSoLieuNenBody,
  xacNhanViecBody,
} from '@/models/schemas/tham-dinh';
import { validate } from '@/models/schemas/validate';
import {
  banNhapBody,
  banNhapParams,
  donViViecParams,
  guiSoLieuNenBody,
  guiViecBody,
  luuSoLieuNenBody,
  luuViecBody,
  minhChungBody,
  nhiemVuParams,
} from '@/models/schemas/viec';

export function ganTuyenDot2(r: Router, nc: NguCanhUngDung): void {
  const viec = taoViecController(nc);
  const nen = taoSoLieuNenController(nc);
  const thamDinh = taoThamDinhController(nc);
  const banNhap = taoBanNhapController(nc);
  const tep = taoTepController(nc);

  r.get('/nhiem-vu', requirePermission('danh_muc.xem'), validate(), viec.danhMuc);

  // Đơn vị: phạm vi (chỉ việc, minh chứng của mình) kiểm ở service.
  const cm = requirePermission('viec.cua_minh');
  r.get('/viec-cua-toi', cm, validate(), viec.cuaToi);
  r.get('/viec-cua-toi/:nhiemVuId', cm, validate({ params: nhiemVuParams }), viec.motCuaToi);
  r.put('/viec-cua-toi/:nhiemVuId', cm, validate({ params: nhiemVuParams, body: luuViecBody }), viec.luu);
  r.post('/viec-cua-toi/:nhiemVuId/gui', cm, validate({ params: nhiemVuParams, body: guiViecBody }), viec.gui);
  r.post(
    '/viec-cua-toi/:nhiemVuId/minh-chung',
    cm,
    validate({ params: nhiemVuParams, body: minhChungBody }),
    viec.themMinhChung,
  );
  r.delete('/minh-chung/:id', cm, validate({ params: idParams }), viec.xoaMinhChung);
  // Ai được tải tệp nào do service quyết; ngoài quyền cũng trả 404.
  r.get('/tep/:id', requireAuth, chiNhanGet, validate({ params: idParams }), tep.taiVe);
  r.get('/so-lieu-nen/cua-toi', cm, validate(), nen.cuaToi);
  r.put('/so-lieu-nen/cua-toi', cm, validate({ body: luuSoLieuNenBody }), nen.luu);
  r.post('/so-lieu-nen/cua-toi/gui', cm, validate({ body: guiSoLieuNenBody }), nen.gui);

  const xem = requirePermission('du_lieu.xem_tat_ca');
  r.get('/don-vi/:id/viec', xem, validate({ params: idParams }), viec.cuaDonVi);
  r.get('/don-vi/:id/viec/:nhiemVuId', xem, validate({ params: donViViecParams }), viec.motCuaDonVi);
  r.get('/don-vi/:id/so-lieu-nen', xem, validate({ params: idParams }), nen.cuaDonVi);
  r.get('/tham-dinh/dem', xem, validate(), thamDinh.dem);
  r.get('/tham-dinh/viec', xem, validate({ query: dsViecChoQuery }), thamDinh.dsViec);
  r.get('/tham-dinh/so-lieu-nen', xem, validate({ query: dsSoLieuNenChoQuery }), thamDinh.dsSoLieuNen);

  const td = requirePermission('tham_dinh.thuc_hien');
  const goc = '/tham-dinh/viec/:id';
  r.post(`${goc}/xac-nhan`, td, validate({ params: idParams, body: xacNhanViecBody }), thamDinh.xacNhanViec);
  r.post(`${goc}/tra-lai`, td, validate({ params: idParams, body: traLaiBody }), thamDinh.traLaiViec);
  r.post(`${goc}/huy-xac-nhan`, td, validate({ params: idParams, body: huyXacNhanBody }), thamDinh.huyXacNhanViec);
  const gocNen = '/tham-dinh/so-lieu-nen/:id';
  r.post(`${gocNen}/xac-nhan`, td, validate({ params: idParams, body: xacNhanSoLieuNenBody }), thamDinh.xacNhanSoLieuNen);
  r.post(`${gocNen}/tra-lai`, td, validate({ params: idParams, body: traLaiBody }), thamDinh.traLaiSoLieuNen);
  r.post(`${gocNen}/huy-xac-nhan`, td, validate({ params: idParams, body: huyXacNhanBody }), thamDinh.huyXacNhanSoLieuNen);

  // Mọi tài khoản đã đăng nhập, chỉ bản nháp của chính mình.
  r.get('/ban-nhap/:khoa', requireAuth, validate({ params: banNhapParams }), banNhap.lay);
  r.put('/ban-nhap/:khoa', requireAuth, validate({ params: banNhapParams, body: banNhapBody }), banNhap.luu);
  r.delete('/ban-nhap/:khoa', requireAuth, validate({ params: banNhapParams }), banNhap.xoa);
}
