// Các endpoint của đợt 6 (ARCHITECTURE.md mục 21.9): quản trị danh mục, ngưỡng, sửa đơn vị và sao lưu.
// Sao lưu không có tải về, xóa hay phục hồi qua web. Mọi lệnh POST, PUT đã qua kiểm CSRF ở app.ts.
import type { Router } from 'express';
import { gioiHanSaoLuu } from '@/api/middleware/rate-limit';
import { requirePermission } from '@/auth/middleware';
import type { NguCanhUngDung } from '@/controllers/ngu-canh';
import { taoQuanTriDanhMucController } from '@/controllers/quan-tri-danh-muc-controller';
import { taoSaoLuuController } from '@/controllers/sao-luu-controller';
import { idParams } from '@/models/schemas/common';
import * as k from '@/models/schemas/quan-tri-danh-muc';
import { validate } from '@/models/schemas/validate';

export function ganTuyenDot6(r: Router, nc: NguCanhUngDung): void {
  const c = taoQuanTriDanhMucController(nc);
  const dm = requirePermission('danh_muc.sua');
  const coId = validate({ params: idParams });

  const viec = '/quan-tri/nhiem-vu';
  r.get(viec, dm, validate(), c.nhiemVu.danhSach);
  r.post(`${viec}/xem-truoc`, dm, validate({ body: k.xemTruocNhiemVuBody }), c.nhiemVu.xemTruoc);
  r.post(viec, dm, validate({ body: k.themNhiemVuBody }), c.nhiemVu.them);
  r.put(`${viec}/:id`, dm, validate({ params: idParams, body: k.suaNhiemVuBody }), c.nhiemVu.sua);
  r.post(`${viec}/:id/an`, dm, validate({ params: idParams, body: k.phienBanBody }), c.nhiemVu.an);
  r.post(`${viec}/:id/hien`, dm, validate({ params: idParams, body: k.phienBanBody }), c.nhiemVu.hien);

  const o = '/quan-tri/chi-tieu';
  r.get(o, dm, validate(), c.chiTieu.danhSach);
  r.post(`${o}/xem-truoc`, dm, validate({ body: k.xemTruocChiTieuBody }), c.chiTieu.xemTruoc);
  r.post(o, dm, validate({ body: k.themChiTieuBody }), c.chiTieu.them);
  r.put(`${o}/:id`, dm, validate({ params: idParams, body: k.suaChiTieuBody }), c.chiTieu.sua);
  r.post(`${o}/:id/an`, dm, validate({ params: idParams, body: k.phienBanBody }), c.chiTieu.an);
  r.post(`${o}/:id/hien`, dm, validate({ params: idParams, body: k.phienBanBody }), c.chiTieu.hien);

  const ng = '/quan-tri/nguong';
  r.get(ng, dm, validate(), c.nguong.doc);
  r.put(ng, dm, validate({ body: k.suaNguongBody, boTienTo: 'nguong' }), c.nguong.sua);
  r.post(`${ng}/mac-dinh`, dm, validate({ body: k.veMacDinhNguongBody }), c.nguong.veMacDinh);

  const dv = '/quan-tri/don-vi/:id';
  r.get(dv, dm, coId, c.donVi.doc);
  r.post(`${dv}/xem-truoc-sua`, dm, validate({ params: idParams, body: k.xemTruocDonViBody }), c.donVi.xemTruoc);
  r.put(dv, dm, validate({ params: idParams, body: k.suaDonViBody }), c.donVi.sua);

  const sl = taoSaoLuuController(nc);
  const sao = requirePermission('sao_luu.thuc_hien');
  r.get('/quan-tri/sao-luu', sao, validate(), sl.tinhTrang);
  r.post('/quan-tri/sao-luu', sao, validate(), gioiHanSaoLuu(), sl.batDau);
}
