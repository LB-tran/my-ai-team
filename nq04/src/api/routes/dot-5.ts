// Các endpoint của đợt 5 (ARCHITECTURE.md mục 20.10): chỉ GET, chỉ người có du_lieu.xem_tat_ca.
import type { Router } from 'express';
import { chiNhanGet } from '@/api/middleware/chi-nhan-get';
import { gioiHanTongHop } from '@/api/middleware/rate-limit';
import type { ChanXuatTep } from '@/api/middleware/rate-limit';
import { requirePermission } from '@/auth/middleware';
import type { NguCanhUngDung } from '@/controllers/ngu-canh';
import { taoTongHopController } from '@/controllers/tong-hop-controller';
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
import { validate } from '@/models/schemas/validate';

export function ganTuyenDot5(r: Router, nc: NguCanhUngDung, xuatTep: ChanXuatTep): void {
  const th = taoTongHopController(nc);
  const xem = requirePermission('du_lieu.xem_tat_ca');
  const chanDoc = gioiHanTongHop(nc.env.API_GIOI_HAN_TAI_KHOAN);

  r.get('/tong-hop/tong-quan', xem, chanDoc, validate({ query: tongQuanQuery }), th.tongQuan);
  r.get('/tong-hop/so-lieu', xem, chanDoc, validate({ query: soLieuQuery }), th.soLieu);
  r.get('/tong-hop/bang-don-vi', xem, chanDoc, validate({ query: bangDonViQuery }), th.bangDonVi);
  r.get('/tong-hop/don-vi', xem, chanDoc, validate({ query: khoaQuery }), th.donViCuaSo);
  r.get('/tong-hop/kho-khan-de-xuat', xem, chanDoc, validate({ query: khoKhanQuery }), th.khoKhanDeXuat);
  r.get('/don-vi/:id/ho-so', xem, chanDoc, validate({ params: idParams, query: hoSoQuery }), th.hoSo);

  const { gioiHan, motLuot } = xuatTep;
  r.get('/xuat/so-lieu.xlsx', xem, chiNhanGet, validate({ query: xuatQuery }), gioiHan, motLuot(th.xuatSoLieu));
  r.get('/xuat/nhiem-vu.xlsx', xem, chiNhanGet, validate({ query: xuatQuery }), gioiHan, motLuot(th.xuatNhiemVu));
  r.get('/xuat/bao-cao.docx', xem, chiNhanGet, validate({ query: xuatQuery }), gioiHan, motLuot(th.xuatWord));
}
