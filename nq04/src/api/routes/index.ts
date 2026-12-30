// Định tuyến /api (mục 7.3). Đăng nhập và trạng thái hệ thống gắn riêng trong app.ts vì không cần phiên.
import { Router } from 'express';
import { taoChanXuatTep } from '@/api/middleware/rate-limit';
import { requireAuth, requirePermission } from '@/auth/middleware';
import { taoAuthController } from '@/controllers/auth-controller';
import { taoDonViController } from '@/controllers/don-vi-controller';
import type { NguCanhUngDung } from '@/controllers/ngu-canh';
import { taoNhapDanhSachController } from '@/controllers/nhap-danh-sach-controller';
import { taoQuanTriController } from '@/controllers/quan-tri-controller';
import { taoTaiKhoanController } from '@/controllers/tai-khoan-controller';
import { doiMatKhauBody } from '@/models/schemas/auth';
import { idParams } from '@/models/schemas/common';
import { dsDonViQuery } from '@/models/schemas/don-vi';
import { dsNhatKyQuery, loParams, tokenParams, xoaDuLieuMauBody } from '@/models/schemas/quan-tri';
import { capLaiBody, capTaiKhoanBody, dsTaiKhoanQuery } from '@/models/schemas/tai-khoan';
import { validate } from '@/models/schemas/validate';
import { nhanTepExcel } from '../middleware/upload';
import { ganTuyenDot2 } from './dot-2';
import { ganTuyenDot3 } from './dot-3';
import { ganTuyenDot4 } from './dot-4';
import { ganTuyenDot5 } from './dot-5';
import { ganTuyenDot6 } from './dot-6';

export function createApiRouter(nc: NguCanhUngDung): Router {
  const r = Router();
  const auth = taoAuthController(nc);
  const donVi = taoDonViController(nc);
  const taiKhoan = taoTaiKhoanController(nc);
  const nhap = taoNhapDanhSachController(nc);
  const quanTri = taoQuanTriController(nc);

  r.get('/auth/me', requireAuth, validate(), auth.toi);
  r.post('/auth/logout', requireAuth, validate(), auth.dangXuat);
  r.post('/auth/change-password', requireAuth, validate({ body: doiMatKhauBody }), auth.doiMatKhau);
  r.post('/auth/hoat-dong', requireAuth, validate(), auth.hoatDong);

  r.get('/don-vi', requirePermission('don_vi.xem_tat_ca'), validate({ query: dsDonViQuery }), donVi.danhSach);
  r.get('/don-vi/cua-toi', requirePermission('don_vi.xem_cua_minh'), validate(), donVi.cuaToi);
  // Phạm vi đơn vị kiểm ở service: ngoài phạm vi → 404.
  r.get(
    '/don-vi/:id',
    requirePermission('don_vi.xem_tat_ca', 'don_vi.xem_cua_minh'),
    validate({ params: idParams }),
    donVi.mot,
  );

  const tk = requirePermission('tai_khoan.quan_ly');
  r.get('/quan-tri/tai-khoan', tk, validate({ query: dsTaiKhoanQuery }), taiKhoan.danhSach);
  r.post('/quan-tri/tai-khoan', tk, validate({ body: capTaiKhoanBody }), taiKhoan.cap);
  r.post('/quan-tri/tai-khoan/cap-lai-hang-loat', tk, validate({ body: capLaiBody }), taiKhoan.capLaiHangLoat);
  r.post('/quan-tri/tai-khoan/:id/khoa', tk, validate({ params: idParams }), taiKhoan.khoa);
  r.post('/quan-tri/tai-khoan/:id/mo-khoa', tk, validate({ params: idParams }), taiKhoan.moKhoa);
  r.post('/quan-tri/tai-khoan/:id/dat-lai-mat-khau', tk, validate({ params: idParams }), taiKhoan.datLaiMatKhau);
  r.post('/quan-tri/phieu-giao/:token/tai', tk, validate({ params: tokenParams }), quanTri.taiPhieu);

  const nds = requirePermission('nhap_danh_sach.thuc_hien');
  r.post('/quan-tri/nhap-danh-sach/xem-truoc', nds, validate({ body: false }), nc.chanTaiLen, nhanTepExcel, nhap.xemTruoc);
  r.get('/quan-tri/nhap-danh-sach/:id', nds, validate({ params: loParams }), nhap.lay);
  r.post('/quan-tri/nhap-danh-sach/:id/thuc-hien', nds, validate({ params: loParams }), nhap.thucHien);
  r.post('/quan-tri/nhap-danh-sach/:id/huy', nds, validate({ params: loParams }), nhap.huy);

  r.get('/quan-tri/nhat-ky', requirePermission('nhat_ky.xem'), validate({ query: dsNhatKyQuery }), quanTri.nhatKy);

  const mau = requirePermission('du_lieu_mau.xoa');
  r.get('/quan-tri/du-lieu-mau', mau, validate(), quanTri.tinhTrangDuLieuMau);
  r.post('/quan-tri/du-lieu-mau/xoa', mau, validate({ body: xoaDuLieuMauBody }), quanTri.xoaDuLieuMau);

  ganTuyenDot2(r, nc);
  ganTuyenDot3(r, nc);
  const xuatTep = taoChanXuatTep();
  ganTuyenDot4(r, nc, xuatTep);
  ganTuyenDot5(r, nc, xuatTep);
  ganTuyenDot6(r, nc);

  return r;
}
