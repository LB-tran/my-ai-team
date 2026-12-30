// Nhật ký thao tác (ARCHITECTURE.md mục 5.3, 6.9, 17.3.12, 17.7 điểm 7; đặc tả mục 12): ghi đủ, không sửa xóa được,
// không chứa bí mật, và từ đợt 2 không chép chữ người dùng viết (lý do, ý kiến, trích yếu, số văn bản, tên tệp, bản nháp).
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { MucNhatKy, SoLieuNen, ViecChiTiet } from '@/core/kieu';
import { homNay } from '@/core/ngay';
import { CAC_HANH_DONG, TEN_HANH_DONG } from '@/core/nhan';
import { datDongHo } from '@/core/thoi-gian';
import { locChiTiet } from '@/services/audit-service';
import { lietKeRoute } from './helpers/bang-endpoint';
import {
  doi,
  guiHoanThanh,
  guiKhongPhatSinh,
  guiSoLieuNen,
  huyXacNhanViec,
  idNhiemVu,
  khaiPhan2KhongCo,
  khoiTaoDanhMuc,
  laySoLieuNen,
  luuSoLieuNen,
  luuViec,
  pdfMau,
  taiTep,
  themVanBan,
  traLaiViec,
  xacNhanViec,
  xoaMinhChung,
} from './helpers/dot-2';
import { MA_DOT_3 } from './helpers/dot-3';
import { MA_DOT_4 } from './helpers/dot-4';
import { MA_DOT_5 } from './helpers/dot-5';
import { MA_DOT_6 } from './helpers/dot-6';
import { dungDanCu, matKhauMoi, taoDonVi, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { taoTepDanhSach } from './helpers/excel';
import { Khach, maLoi, vao } from './helpers/khach';
import { docPhieu, taiPhieu } from './helpers/phieu';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const NK = '/api/quan-tri/nhat-ky';
const GOC = path.resolve(import.meta.dirname, '..');

/** Chạy một lượt MỌI hành động của mục 6.9 trên một CSDL riêng, ghi lại mọi bí mật đã dùng. */
interface KichBan {
  bo: BoThu;
  danCu: DanCu;
  qt: Khach;
  biMat: string[];
  token: string[];
  /** Số đơn vị mẫu và số tài khoản mẫu đã nạp, đếm từ các tệp trong mocks/. */
  soMau: { donVi: number; taiKhoan: number };
  /** Mọi chuỗi mà "người dùng" đã viết ở đợt 2: không chuỗi nào được có trong nhật ký. */
  chuNguoiDung: string[];
  /** Ý kiến trả lại mà máy chủ ĐÃ lưu và trả về lúc trả lại (đơn vị gửi lại thì bị xóa, theo mục 17.2). */
  yKienDaLuu: (string | null)[];
  /** Đơn vị đã khai việc ở đợt 2 và các mã để đối chiếu. */
  dot2: { donViId: number; tenDonVi: string; tenDangNhap: string; matKhau: string; viecId: number; viec2Id: number; nenId: number; kichThuocTep: number[] };
}

async function chayKichBan(): Promise<KichBan> {
  const bo = await dungUngDung();
  const biMat: string[] = [];
  const token: string[] = [];
  const nho = (k: Khach): Khach => {
    if (k.token) token.push(k.token);
    if (k.csrf) token.push(k.csrf);
    return k;
  };

  // quan_tri.khoi_tao (dungDanCu gọi taoQuanTriBanDau như lệnh cài đặt)
  const danCu = await dungDanCu(bo);
  biMat.push(danCu.quanTri.matKhau, danCu.thamDinh.matKhau, danCu.lanhDao.matKhau, danCu.donViA.matKhau, danCu.donViB.matKhau);

  // quan_tri.dat_lai_tu_may_chu
  const mkQuanTri = matKhauMoi();
  await bo.dv.taiKhoan.datLaiQuanTriTuMayChu(mkQuanTri);
  biMat.push(mkQuanTri);
  danCu.quanTri.matKhau = mkQuanTri;

  // du_lieu_mau.nap (trước khi có... đơn vị thật đã có nên dùng vanNap như lệnh --van-nap)
  const doc = async (ten: string): Promise<unknown> => JSON.parse(await readFile(path.join(GOC, 'mocks', ten), 'utf8'));
  const donViMau = (await doc('don-vi-mau.json')) as unknown[];
  const banMau = (await doc('tai-khoan-ban-mau.json')) as unknown[];
  const nap = await bo.dv.duLieuMau.nap({ donVi: donViMau, taiKhoanBan: banMau }, { vanNap: true });
  // Số đếm lấy từ chính mocks/ (con số theo quy định được ghi cứng ở tests/du-lieu-mau.test.ts).
  const soMau = { donVi: donViMau.length, taiKhoan: donViMau.length + banMau.length };
  biMat.push(...nap.taiKhoanThu.map((t) => t.matKhauTam));

  // dang_nhap.thanh_cong
  const qt = nho(await vao(bo.app, 'quantri', mkQuanTri));

  // dang_nhap.that_bai: SAI_MAT_KHAU, KHONG_TON_TAI, BI_KHOA, TAM_KHOA
  const saiMk = `${matKhauMoi()}-sai`;
  biMat.push(saiMk);
  await new Khach(bo.app).dangNhap(danCu.donViA.tenDangNhap, saiMk);
  await new Khach(bo.app).dangNhap('khong_co_tai_khoan_nay', saiMk);
  const goNham = `Mật khẩu gõ nhầm ô ${matKhauMoi()}`;
  biMat.push(goNham);
  await new Khach(bo.app).dangNhap(goNham, saiMk);
  const biKhoa = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_bikhoa_mau', quyen: 'LANH_DAO', biKhoa: true });
  biMat.push(biKhoa.matKhau);
  await new Khach(bo.app).dangNhap(biKhoa.tenDangNhap, biKhoa.matKhau);
  const tamKhoa = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu tạm khóa', 'dux_tamkhoa');
  biMat.push(tamKhoa.matKhau);
  for (let i = 0; i < 5; i++) await new Khach(bo.app).dangNhap(tamKhoa.tenDangNhap, saiMk);
  await new Khach(bo.app).dangNhap(tamKhoa.tenDangNhap, tamKhoa.matKhau);

  // mat_khau.doi_that_bai, mat_khau.doi, dang_xuat
  const a = nho(await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau));
  await a.doiMatKhau(saiMk, matKhauMoi());
  const mkA = matKhauMoi();
  biMat.push(mkA);
  await a.doiMatKhau(danCu.donViA.matKhau, mkA);
  nho(a);
  await a.dangXuat();
  // mat_khau.doi_that_bai kèm daKhoa
  const b = nho(await vao(bo.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau));
  for (let i = 0; i < 5; i++) await b.doiMatKhau(saiMk, matKhauMoi());

  // tai_khoan.tao, khoa, mo_khoa, dat_lai_mat_khau, cap_lai_hang_loat, phieu_giao.tai
  const cap = await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_duoccap_mau', hoTen: 'Cán bộ mẫu được cấp', quyen: 'THAM_DINH' });
  biMat.push(cap.body.data.matKhauTam as string);
  const idCap = cap.body.data.taiKhoan.id as number;
  await qt.post(`/api/quan-tri/tai-khoan/${idCap}/khoa`);
  await qt.post(`/api/quan-tri/tai-khoan/${idCap}/mo-khoa`);
  const datLai = await qt.post(`/api/quan-tri/tai-khoan/${idCap}/dat-lai-mat-khau`);
  biMat.push(datLai.body.data.matKhauTam as string);
  const capLai = await qt.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [idCap, tamKhoa.id] });
  token.push(capLai.body.data.phieu.token as string);
  biMat.push(...docPhieu((await taiPhieu(qt, capLai.body.data.phieu.token as string)).body as Buffer).map((p) => p.matKhauTam));

  // nhap_danh_sach.thuc_hien (+ phieu_giao.tai)
  const xt = await qt.taiTepLen(await taoTepDanhSach([{ ten: 'Xã Mẫu nhập nhật ký', tenDangNhap: 'dux_nhapnk' }]), 'danh-sach-nhat-ky.xlsx');
  const th = await qt.post(`/api/quan-tri/nhap-danh-sach/${xt.body.data.id as string}/thuc-hien`);
  token.push(th.body.data.phieu.token as string);
  biMat.push(...docPhieu((await taiPhieu(qt, th.body.data.phieu.token as string)).body as Buffer).map((p) => p.matKhauTam));

  // du_lieu_mau.xoa
  await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' });

  // ---------- Đợt 2 (mục 17.3.12): 11 hành động mới ----------
  const chuNguoiDung: string[] = [];
  /** Một chuỗi "người dùng viết", khác nhau từng ô, để dò trong nhật ký. */
  const chu = (o: string): string => {
    const c = `CHU-${o}-${randomBytes(6).toString('hex')}`;
    chuNguoiDung.push(c);
    return c;
  };
  // danh_muc.khoi_tao
  await khoiTaoDanhMuc(bo);
  const dvViec = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu nhật ký việc', 'dux_nkviec');
  biMat.push(dvViec.matKhau);
  const u = nho(await vao(bo.app, dvViec.tenDangNhap, dvViec.matKhau));
  const td = nho(await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau));
  const [nv1, nv2] = [await idNhiemVu(bo.db, 'CHUNG-01'), await idNhiemVu(bo.db, 'CHUNG-02')];
  const hn = homNay();
  // tep.tai_len (hai lần), tep.xoa (xóa minh chứng có tệp)
  const [tep1, tep2] = [pdfMau('nhat-ky-1'), pdfMau('nhat-ky-22')];
  const coTep = doi<ViecChiTiet>(await taiTep(u, nv1, tep1, `${chu('ten-tep-1')}.pdf`), 201);
  doi(await xoaMinhChung(u, coTep.minhChung[0]!.id));
  doi(await taiTep(u, nv1, tep2, `${chu('ten-tep-2')}.pdf`), 201);
  doi(await themVanBan(u, nv1, { soVanBan: chu('so-van-ban').slice(0, 50), ngayVanBan: hn, trichYeu: chu('trich-yeu') }), 201);
  chuNguoiDung.push(chuNguoiDung.at(-2)!.slice(0, 50));
  // Bản nháp tự lưu: không có hành động nhật ký, và nội dung càng không được vào nhật ký.
  doi(await u.goi('PUT', `/api/ban-nhap/viec:${nv1}`, { body: { duLieu: { lyDoCham: chu('ban-nhap') } } }));
  // viec.gui → viec.tra_lai → viec.gui → viec.xac_nhan → viec.huy_xac_nhan
  const gui1 = doi<ViecChiTiet>(await guiHoanThanh(u, nv1, hn, { lyDoCham: chu('ly-do-cham') }));
  const yKienDaLuu = [doi<ViecChiTiet>(await traLaiViec(td, gui1.id!, gui1.phienBan, chu('y-kien-tra-lai'))).yKienTraLai];
  doi(await luuViec(u, nv1, { lyDoCham: chu('ly-do-cham-luu'), ngayDuKien: '2099-12-31' }));
  const gui2 = doi<ViecChiTiet>(await guiHoanThanh(u, nv1, hn, { lyDoCham: chu('ly-do-cham-2') }));
  const xn = doi<ViecChiTiet>(await xacNhanViec(td, gui2.id!, { phienBan: gui2.phienBan }));
  doi(await huyXacNhanViec(td, xn.id!, xn.phienBan, chu('ly-do-huy')));
  // viec.gui với đề nghị "không phát sinh"
  const kps = doi<ViecChiTiet>(await guiKhongPhatSinh(u, nv2, chu('ly-do-khong-phat-sinh')));
  // so_lieu_nen.gui → tra_lai → gui → xac_nhan → huy_xac_nhan
  for (const v of (await laySoLieuNen(u)).viecNam2026) {
    if (v.trangThai === null) doi(await luuViec(u, v.nhiemVu.id, { lyDoCham: chu('ly-do-cham-nen'), ngayDuKien: '2099-12-31' }));
  }
  // Đợt 4 (mục 19.3.5): phần 2 phải khai mới gửi được. "Đơn vị không có" không ghi dòng nhật ký nào (mục 19.3.11).
  await khaiPhan2KhongCo(u);
  doi(await luuSoLieuNen(u, { conPhaiThuHoiNghin: 1500, donTon: 3 }));
  const nen1 = doi<SoLieuNen>(await guiSoLieuNen(u));
  yKienDaLuu.push(doi<SoLieuNen>(await td.post(`/api/tham-dinh/so-lieu-nen/${nen1.id}/tra-lai`, { phienBan: nen1.phienBan, yKien: chu('y-kien-tra-lai-nen') })).yKienTraLai);
  const nen2 = doi<SoLieuNen>(await guiSoLieuNen(u));
  const nenXn = doi<SoLieuNen>(await td.post(`/api/tham-dinh/so-lieu-nen/${nen2.id}/xac-nhan`, { phienBan: nen2.phienBan }));
  doi(await td.post(`/api/tham-dinh/so-lieu-nen/${nenXn.id}/huy-xac-nhan`, { phienBan: nenXn.phienBan, lyDo: chu('ly-do-huy-nen') }));

  const dot2 = {
    donViId: dvViec.donViId!,
    tenDonVi: dvViec.tenDonVi,
    tenDangNhap: dvViec.tenDangNhap,
    matKhau: dvViec.matKhau,
    viecId: gui1.id!,
    viec2Id: kps.id!,
    nenId: nen1.id!,
    kichThuocTep: [tep1.length, tep2.length],
  };
  return { bo, danCu, qt, biMat, token, soMau, chuNguoiDung, yKienDaLuu, dot2 };
}

let kb: KichBan;
beforeAll(async () => {
  kb = await chayKichBan();
});
afterEach(() => datDongHo(null));
afterAll(() => kb.bo.dong());

describe('Ghi đủ các hành động của mục 6.9', () => {
  it('bảng tên hành động có đúng 56 mã: 16 mã của mục 6.9, 11 mã của mục 17.3.12, 9 mã của mục 18.3.8, 6 mã của mục 19.3.11, 2 mã của mục 20.6 và 12 mã của mục 21.9, tên hiển thị đúng bảng kiến trúc', () => {
    const DOT_1 = [
      'dang_nhap.thanh_cong', 'dang_nhap.that_bai', 'dang_xuat', 'mat_khau.doi', 'mat_khau.doi_that_bai',
      'tai_khoan.tao', 'tai_khoan.khoa', 'tai_khoan.mo_khoa', 'tai_khoan.dat_lai_mat_khau', 'tai_khoan.cap_lai_hang_loat',
      'nhap_danh_sach.thuc_hien', 'phieu_giao.tai', 'du_lieu_mau.nap', 'du_lieu_mau.xoa', 'quan_tri.khoi_tao', 'quan_tri.dat_lai_tu_may_chu',
    ];
    // Chép tay từ bảng mục 17.3.12.
    const DOT_2: Record<string, string> = {
      'danh_muc.khoi_tao': 'Khởi tạo danh mục nhiệm vụ',
      'viec.gui': 'Gửi việc chờ xác nhận',
      'viec.xac_nhan': 'Xác nhận việc',
      'viec.tra_lai': 'Trả lại việc',
      'viec.huy_xac_nhan': 'Hủy xác nhận việc',
      'so_lieu_nen.gui': 'Gửi số liệu nền',
      'so_lieu_nen.xac_nhan': 'Xác nhận số liệu nền',
      'so_lieu_nen.tra_lai': 'Trả lại số liệu nền',
      'so_lieu_nen.huy_xac_nhan': 'Hủy xác nhận số liệu nền',
      'tep.tai_len': 'Tải tệp lên',
      'tep.xoa': 'Xóa tệp',
    };
    // Mã chép tay từ mục 18.3.1 và 18.3.8 (kiến trúc chỉ định mã; tên hiển thị do mã đặt, ghim ở đây để đổi là phải rà).
    // Đặc tả mục 12 đòi nhật ký ghi: gửi, xác nhận, trả lại, mở và khóa kỳ.
    const DOT_3: Record<string, string> = {
      'bao_cao.gui': 'Gửi báo cáo quý',
      'bao_cao.xac_nhan': 'Xác nhận báo cáo quý',
      'bao_cao.tra_lai': 'Trả lại báo cáo quý',
      'bao_cao.huy_xac_nhan': 'Hủy xác nhận báo cáo quý',
      'ky.tao': 'Tạo kỳ báo cáo',
      'ky.mo': 'Mở kỳ báo cáo',
      'ky.khoa': 'Khóa kỳ báo cáo',
      'ky.mo_lai': 'Mở lại kỳ báo cáo',
      'ky.sua_han': 'Sửa hạn nộp của kỳ báo cáo',
    };
    // Mã chép tay từ mục 19.3.11 (kiến trúc chỉ định mã; tên hiển thị do mã đặt, ghim ở đây để đổi là phải rà).
    const DOT_4: Record<string, string> = {
      'tai_san.gop': 'Gộp hai mục dự án, nhà đất',
      'tai_san.huy_gop': 'Hủy gộp mục dự án, nhà đất',
      'tai_san.giu_rieng': 'Giữ riêng hai mục dự án, nhà đất',
      'tai_san.bo_giu_rieng': 'Bỏ quyết định giữ riêng hai mục dự án, nhà đất',
      'tai_san.nhap_excel': 'Nhập dự án, nhà đất từ Excel',
      'tai_san.xuat_excel': 'Xuất Excel danh mục dự án, nhà đất',
    };
    // Mã chép tay từ mục 20.6 (hai mã xuất tệp của trang tổng hợp; tên hiển thị do mã đặt, ghim ở đây để đổi là phải rà).
    const DOT_5: Record<string, string> = {
      'tong_hop.xuat_excel': 'Xuất Excel tổng hợp',
      'tong_hop.xuat_word': 'Xuất Word dự thảo báo cáo',
    };
    // Mã chép tay từ dòng "Mã nhật ký thêm" của mục 21.9 (kiến trúc chỉ định mã; tên hiển thị do mã đặt, ghim ở đây để đổi là phải rà).
    const DOT_6: Record<string, string> = {
      'danh_muc.them_viec': 'Thêm nhiệm vụ',
      'danh_muc.sua_viec': 'Sửa nhiệm vụ',
      'danh_muc.an_viec': 'Ẩn nhiệm vụ',
      'danh_muc.hien_viec': 'Hiện lại nhiệm vụ',
      'danh_muc.them_o': 'Thêm ô số liệu',
      'danh_muc.sua_o': 'Sửa ô số liệu',
      'danh_muc.an_o': 'Ẩn ô số liệu',
      'danh_muc.hien_o': 'Hiện lại ô số liệu',
      'cau_hinh.sua': 'Sửa ngưỡng cảnh báo',
      'don_vi.sua': 'Sửa đơn vị',
      'sao_luu.tao': 'Sao lưu dữ liệu',
      'sao_luu.phuc_hoi': 'Phục hồi dữ liệu từ bản sao lưu',
    };
    expect(DOT_1).toHaveLength(16);
    expect(Object.keys(DOT_2)).toHaveLength(11);
    expect(Object.keys(DOT_3)).toHaveLength(9);
    expect(Object.keys(DOT_4)).toHaveLength(6);
    expect(Object.keys(DOT_6)).toHaveLength(12);
    expect(Object.keys(DOT_3).sort()).toEqual([...MA_DOT_3].sort());
    expect(Object.keys(DOT_4).sort()).toEqual([...MA_DOT_4].sort());
    expect(Object.keys(DOT_5).sort()).toEqual([...MA_DOT_5].sort());
    expect(Object.keys(DOT_6).sort()).toEqual([...MA_DOT_6].sort());
    expect([...CAC_HANH_DONG].sort()).toEqual(
      [...DOT_1, ...Object.keys(DOT_2), ...Object.keys(DOT_3), ...Object.keys(DOT_4), ...Object.keys(DOT_5), ...Object.keys(DOT_6)].sort(),
    );
    expect(CAC_HANH_DONG).toHaveLength(56);
    for (const [ma, ten] of Object.entries({ ...DOT_2, ...DOT_3, ...DOT_4, ...DOT_5, ...DOT_6 })) expect(TEN_HANH_DONG[ma as keyof typeof TEN_HANH_DONG], ma).toBe(ten);
  });

  it('sau một lượt dùng đủ chức năng, MỖI hành động của đợt 1 và đợt 2 đều có ít nhất một dòng nhật ký (9 hành động của đợt 3: tests/dot3-nhat-ky.test.ts; 6 hành động của đợt 4: tests/dot4-nhat-ky.test.ts)', async () => {
    const nhom = await kb.bo.db.nhatKy.groupBy({ by: ['hanhDong'], _count: true });
    const daGhi = new Map(nhom.map((g) => [g.hanhDong, g._count]));
    // Báo cáo quý chỉ gửi được khi "hôm nay" của nghiệp vụ nằm trong năm 2027, nên kịch bản của đợt 3 chạy ở tệp test riêng
    // với đồng hồ nghiệp vụ dời đi; tệp đó đòi đủ chín mã MA_DOT_3. Hai tệp cộng lại phủ hết CAC_HANH_DONG (test trên).
    // Sáu mã của đợt 4 (gộp, hủy gộp, giữ riêng, bỏ giữ riêng, nhập và xuất Excel) có kịch bản riêng ở tests/dot4-nhat-ky.test.ts,
    // tệp đó đòi đủ sáu mã MA_DOT_4. Hai mã xuất tệp của đợt 5 có kịch bản riêng ở tests/dot5-quyen.test.ts, tệp đó đòi đủ
    // hai mã MA_DOT_5. Mười hai mã của đợt 6 (thêm, sửa, ẩn, hiện việc và ô; sửa ngưỡng; sửa đơn vị; sao lưu; phục hồi) có
    // kịch bản riêng ở tests/dot6-khoa-nhat-ky.test.ts và tests/dot6-phuc-hoi.test.ts, hai tệp đó đòi đủ mười hai mã MA_DOT_6.
    // Các tệp cộng lại phủ hết CAC_HANH_DONG (test trên).
    const maDot12 = CAC_HANH_DONG.filter((m) => !([...MA_DOT_3, ...MA_DOT_4, ...MA_DOT_5, ...MA_DOT_6] as readonly string[]).includes(m));
    expect(maDot12).toHaveLength(27);
    for (const ma of maDot12) expect(daGhi.get(ma) ?? 0, ma).toBeGreaterThan(0);
    // Không có mã lạ ngoài bảng.
    expect([...daGhi.keys()].filter((m) => !(CAC_HANH_DONG as string[]).includes(m))).toEqual([]);
    // Đợt 2: đúng số dòng của từng hành động trong kịch bản (mỗi lần làm đúng một dòng, không thừa không thiếu).
    expect(Object.fromEntries([...daGhi].filter(([m]) => /^(danh_muc|viec|so_lieu_nen|tep)\./.test(m)).sort())).toEqual({
      'danh_muc.khoi_tao': 1,
      'so_lieu_nen.gui': 2,
      'so_lieu_nen.huy_xac_nhan': 1,
      'so_lieu_nen.tra_lai': 1,
      'so_lieu_nen.xac_nhan': 1,
      'tep.tai_len': 2,
      'tep.xoa': 1,
      'viec.gui': 3,
      'viec.huy_xac_nhan': 1,
      'viec.tra_lai': 1,
      'viec.xac_nhan': 1,
    });
  });

  it('đợt 2: mỗi dòng ghi đúng người làm, đúng đối tượng, và chiTiet CHỈ gồm các khóa mục 17.3.12 cho phép', async () => {
    const { donViId, tenDonVi, tenDangNhap, viecId, viec2Id, nenId, kichThuocTep } = kb.dot2;
    const ds = await kb.bo.db.nhatKy.findMany({ where: { hanhDong: { startsWith: 'viec.' } }, orderBy: { id: 'asc' } });
    const td = kb.danCu.thamDinh.tenDangNhap;
    const chung = { maDonVi: donViId, tenDonVi };
    expect(ds.map((d) => [d.hanhDong, d.tenDangNhap, d.quyen, d.doiTuong, d.chiTiet])).toEqual([
      ['viec.gui', tenDangNhap, 'DON_VI', `viec:${viecId}`, { maViec: 'CHUNG-01', ...chung, deNghi: 'HOAN_THANH', soMinhChung: 2 }],
      ['viec.tra_lai', td, 'THAM_DINH', `viec:${viecId}`, { maViec: 'CHUNG-01', ...chung, deNghi: 'HOAN_THANH' }],
      ['viec.gui', tenDangNhap, 'DON_VI', `viec:${viecId}`, { maViec: 'CHUNG-01', ...chung, deNghi: 'HOAN_THANH', soMinhChung: 2 }],
      // Hai cờ daNhanBanMat, camKetKhacNguoiNhap chỉ được ghi khi có (thử ở tests/dot2-tham-dinh.test.ts).
      ['viec.xac_nhan', td, 'THAM_DINH', `viec:${viecId}`, { maViec: 'CHUNG-01', ...chung, deNghi: 'HOAN_THANH' }],
      ['viec.huy_xac_nhan', td, 'THAM_DINH', `viec:${viecId}`, { maViec: 'CHUNG-01', ...chung, deNghi: 'HOAN_THANH' }],
      ['viec.gui', tenDangNhap, 'DON_VI', `viec:${viec2Id}`, { maViec: 'CHUNG-02', ...chung, deNghi: 'KHONG_PHAT_SINH', soMinhChung: 0 }],
    ]);
    const nen = await kb.bo.db.nhatKy.findMany({ where: { hanhDong: { startsWith: 'so_lieu_nen.' } }, orderBy: { id: 'asc' } });
    expect(nen.map((d) => [d.hanhDong, d.tenDangNhap, d.doiTuong])).toEqual([
      ['so_lieu_nen.gui', tenDangNhap, `so_lieu_nen:${nenId}`],
      ['so_lieu_nen.tra_lai', td, `so_lieu_nen:${nenId}`],
      ['so_lieu_nen.gui', tenDangNhap, `so_lieu_nen:${nenId}`],
      ['so_lieu_nen.xac_nhan', td, `so_lieu_nen:${nenId}`],
      ['so_lieu_nen.huy_xac_nhan', td, `so_lieu_nen:${nenId}`],
    ]);
    for (const d of nen) {
      const ct = d.chiTiet as Record<string, unknown>;
      expect(ct).toMatchObject(chung);
      expect(Object.keys(ct).filter((k) => !['maDonVi', 'tenDonVi', 'nopSauHan', 'camKetKhacNguoiNhap'].includes(k)), d.hanhDong).toEqual([]);
      // Ngoài tên đơn vị, không giá trị nào là chữ: hai con số đơn vị nhập không vào nhật ký.
      expect(Object.entries(ct).filter(([k, v]) => k !== 'tenDonVi' && typeof v !== 'boolean' && v !== donViId)).toEqual([]);
    }
    const tep = await kb.bo.db.nhatKy.findMany({ where: { hanhDong: { startsWith: 'tep.' } }, orderBy: { id: 'asc' } });
    expect(tep.map((d) => [d.hanhDong, d.tenDangNhap, (d.chiTiet as { kichThuoc: number }).kichThuoc])).toEqual([
      ['tep.tai_len', tenDangNhap, kichThuocTep[0]],
      ['tep.xoa', tenDangNhap, kichThuocTep[0]],
      ['tep.tai_len', tenDangNhap, kichThuocTep[1]],
    ]);
    for (const d of tep) {
      expect(d.doiTuong).toMatch(/^tep:\d+$/);
      expect(Object.keys(d.chiTiet as object).sort()).toEqual(['kichThuoc', 'maBamTep', 'maDonVi']);
      expect((d.chiTiet as { maBamTep: string }).maBamTep).toMatch(/^[0-9a-f]{64}$/);
      expect((d.chiTiet as { maDonVi: number }).maDonVi).toBe(donViId);
    }
    // Tệp đã xóa và tệp tải lần đầu là một: cùng đối tượng, cùng mã băm.
    expect([tep[1]!.doiTuong, (tep[1]!.chiTiet as { maBamTep: string }).maBamTep]).toEqual([tep[0]!.doiTuong, (tep[0]!.chiTiet as { maBamTep: string }).maBamTep]);
    const dm = await kb.bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'danh_muc.khoi_tao' } });
    expect(dm).toMatchObject({ tenDangNhap: null, taiKhoanId: null, quyen: null, ip: null, doiTuong: null });
    expect(dm.chiTiet).toEqual({ nguon: 'may_chu', soNhom: 14, soNhiemVu: 79, daTaoKy: true });
  });

  it('đợt 2 (17.7 điểm 7): KHÔNG chuỗi nào người dùng viết nằm trong nhật ký: lý do chậm, lý do không phát sinh, ý kiến trả lại, lý do hủy, số văn bản, trích yếu, tên tệp, nội dung bản nháp', async () => {
    expect(kb.chuNguoiDung.length).toBeGreaterThanOrEqual(14);
    // Các chuỗi đó có thật trong CSDL (đã lưu ở bảng nghiệp vụ), nên phép thử dưới đây không rỗng.
    const noiKhac = JSON.stringify(
      [
        await kb.bo.db.viecDonVi.findMany(),
        await kb.bo.db.minhChung.findMany(),
        await kb.bo.db.tep.findMany(),
        await kb.bo.db.soLieuNen.findMany(),
        await kb.bo.db.banNhap.findMany(),
      ],
      (_k, v: unknown) => (typeof v === 'bigint' ? v.toString() : v),
    );
    const coThat = kb.chuNguoiDung.filter((c) => noiKhac.includes(c));
    expect(coThat.length).toBeGreaterThanOrEqual(7);
    for (const o of ['ten-tep-2', 'so-van-ban', 'trich-yeu', 'ban-nhap', 'ly-do-cham-2', 'ly-do-khong-phat-sinh', 'ly-do-cham-nen']) {
      expect(coThat.some((c) => c.startsWith(`CHU-${o}-`)), o).toBe(true);
    }
    // Hai ý kiến trả lại đã từng được lưu và trả về (rồi bị xóa khi đơn vị gửi lại).
    expect(kb.yKienDaLuu).toHaveLength(2);
    for (const y of kb.yKienDaLuu) expect(kb.chuNguoiDung).toContain(y);
    // Lý do hủy xác nhận: từ đợt 3 (kiến trúc mục 18.13, thay quy định cũ ở mục 17.5) ĐƯỢC LƯU ở bảng nghiệp vụ để các bên
    // xem lại; nhật ký thì vẫn chỉ ghi là có hủy, không chép nội dung lý do (vòng lặp dưới kiểm cả hai chuỗi này).
    for (const o of ['ly-do-huy', 'ly-do-huy-nen']) expect(coThat.some((c) => c.startsWith(`CHU-${o}-`)), o).toBe(true);
    const tho = await kb.bo.db.$queryRawUnsafe<Record<string, unknown>[]>('SELECT * FROM nhat_ky');
    const nhatKy = tho.map((d) => Object.values(d).map((v) => (v instanceof Uint8Array ? Buffer.from(v).toString('utf8') : String(v))).join('\u0001')).join('\n');
    expect(nhatKy).toContain('viec.huy_xac_nhan');
    for (const c of kb.chuNguoiDung) expect(nhatKy.includes(c), `nhật ký chứa chữ người dùng viết: ${c.slice(0, 22)}…`).toBe(false);
    expect(nhatKy).not.toMatch(/CHU-[a-z0-9-]+-[0-9a-f]{12}/);
    // API xem nhật ký của quản trị cũng vậy.
    let api = '';
    for (let page = 1; ; page++) {
      const res = await kb.qt.get(`${NK}?pageSize=100&page=${page}`);
      expect(res.status).toBe(200);
      api += res.text;
      if ((res.body.data as unknown[]).length < 100) break;
    }
    expect(api).toContain('viec.huy_xac_nhan');
    expect(api).not.toMatch(/CHU-[a-z0-9-]+-[0-9a-f]{12}/);
  });

  it('đợt 2: lệnh bị từ chối (sai phiên bản, sai trạng thái, thiếu ý kiến, tệp hỏng, ngoài phạm vi) không để lại dòng nhật ký nào', async () => {
    const u = await vao(kb.bo.app, kb.dot2.tenDangNhap, kb.dot2.matKhau);
    const td = await vao(kb.bo.app, kb.danCu.thamDinh.tenDangNhap, kb.danCu.thamDinh.matKhau);
    const nv3 = await idNhiemVu(kb.bo.db, 'CHUNG-03');
    const truoc = await kb.bo.db.nhatKy.count({ where: { hanhDong: { not: 'dang_nhap.thanh_cong' } } });
    const cho = await kb.bo.db.viecDonVi.findUniqueOrThrow({ where: { id: kb.dot2.viecId } });
    expect(cho.trangThai).toBe('CHO_XAC_NHAN');
    // Thẩm định: sai phiên bản → 409; trả lại thiếu ý kiến → 400; hủy xác nhận việc chưa xác nhận → 409; mã không có → 404.
    expect((await xacNhanViec(td, cho.id, { phienBan: cho.phienBan + 7 })).status).toBe(409);
    expect((await traLaiViec(td, cho.id, cho.phienBan, '   ')).status).toBe(400);
    expect((await huyXacNhanViec(td, cho.id, cho.phienBan)).status).toBe(409);
    expect((await xacNhanViec(td, 999_999, { phienBan: 1 })).status).toBe(404);
    // Đơn vị: gửi việc đang chờ → 409; gửi không phát sinh thiếu lý do → 400; tệp không phải PDF → 400; số liệu nền đã gửi → 409.
    expect((await guiHoanThanh(u, await idNhiemVu(kb.bo.db, 'CHUNG-01'), homNay(), { phienBan: cho.phienBan })).status).toBe(409);
    expect((await guiKhongPhatSinh(u, nv3, '  ')).status).toBe(400);
    expect((await taiTep(u, nv3, Buffer.from('khong phai pdf '.repeat(20)))).status).toBe(400);
    expect((await guiSoLieuNen(u)).status).toBe(409);
    expect(await kb.bo.db.nhatKy.count({ where: { hanhDong: { not: 'dang_nhap.thanh_cong' } } })).toBe(truoc);
  });

  it('đăng nhập thất bại ghi đúng lý do; lần sai thứ 5 đánh dấu kích hoạt tạm khóa', async () => {
    const ds = await kb.bo.db.nhatKy.findMany({ where: { hanhDong: 'dang_nhap.that_bai' }, orderBy: { id: 'asc' } });
    const lyDo = ds.map((d) => (d.chiTiet as { lyDo: string }).lyDo);
    expect(new Set(lyDo)).toEqual(new Set(['SAI_MAT_KHAU', 'KHONG_TON_TAI', 'BI_KHOA', 'TAM_KHOA']));
    const cuaTamKhoa = ds.filter((d) => d.tenDangNhap === 'dux_tamkhoa');
    expect(cuaTamKhoa.map((d) => d.chiTiet)).toEqual([
      { lyDo: 'SAI_MAT_KHAU' }, { lyDo: 'SAI_MAT_KHAU' }, { lyDo: 'SAI_MAT_KHAU' }, { lyDo: 'SAI_MAT_KHAU' },
      { lyDo: 'SAI_MAT_KHAU', kichHoatTamKhoa: true },
      { lyDo: 'TAM_KHOA' },
    ]);
    expect(cuaTamKhoa.every((d) => d.taiKhoanId === null && d.quyen === null && /^tai_khoan:\d+$/.test(d.doiTuong ?? ''))).toBe(true);
    // Tên không thuộc tài khoản nào: có dòng nhật ký nhưng KHÔNG lưu chuỗi đã gõ (D1-04, mục 6.9).
    const khongCo = ds.filter((d) => (d.chiTiet as { lyDo: string }).lyDo === 'KHONG_TON_TAI');
    expect(khongCo.length).toBeGreaterThanOrEqual(2);
    for (const d of khongCo) expect(d).toMatchObject({ tenDangNhap: null, doiTuong: null, taiKhoanId: null, chiTiet: { lyDo: 'KHONG_TON_TAI' } });
    // Lý do khác thì luôn có tên và đối tượng: quản trị vẫn tra được ai bị dò mật khẩu.
    for (const d of ds.filter((x) => (x.chiTiet as { lyDo: string }).lyDo !== 'KHONG_TON_TAI')) {
      expect(d.tenDangNhap, JSON.stringify(d.chiTiet)).toMatch(/^[a-z0-9][a-z0-9._-]{2,49}$/);
      expect(d.doiTuong).toMatch(/^tai_khoan:\d+$/);
    }
  });

  it('D1-04: chuỗi gõ vào ô tên đăng nhập mà không có tài khoản nào mang tên đó KHÔNG nằm ở bất kỳ cột nào của nhật ký', async () => {
    // 'khong_co_tai_khoan_nay' đúng dạng tên đăng nhập: mật khẩu gõ nhầm ô cũng có thể đúng dạng này.
    const tatCa = JSON.stringify(await kb.bo.db.nhatKy.findMany());
    expect(tatCa).not.toContain('khong_co_tai_khoan_nay');
    const tho = await kb.bo.db.$queryRawUnsafe<{ n: bigint | number }[]>(
      "SELECT COUNT(*) AS n FROM nhat_ky WHERE COALESCE(tenDangNhap,'') || COALESCE(doiTuong,'') || COALESCE(chiTiet,'') || COALESCE(ip,'') LIKE '%khong_co_tai_khoan_nay%'",
    );
    expect(Number(tho[0]!.n)).toBe(0);
    // API nhật ký cũng không trả chuỗi đó, kể cả khi lọc đúng tên.
    const loc = await kb.qt.get(`${NK}?tenDangNhap=khong_co_tai_khoan_nay`);
    expect(loc.status).toBe(200);
    expect(loc.body.meta.total).toBe(0);
    const het = await kb.qt.get(`${NK}?hanhDong=dang_nhap.that_bai&pageSize=100`);
    expect(JSON.stringify(het.body)).not.toContain('khong_co_tai_khoan_nay');
    expect((het.body.data as MucNhatKy[]).some((d) => d.tenDangNhap === null)).toBe(true);
  });

  it('D1-04: mật khẩu gõ nhầm vào ô tên đăng nhập (đúng dạng tên đăng nhập, viết hoa thường lẫn lộn) không bị lưu; gõ đúng tên có thật thì vẫn lưu tên', async () => {
    const rieng = await dungUngDung();
    try {
      const dc = await dungDanCu(rieng);
      const goNham = `Mk.${matKhauMoi().replace(/[^A-Za-z0-9]/g, 'x')}-2027`;
      expect(goNham.toLowerCase()).toMatch(/^[a-z0-9][a-z0-9._-]{2,49}$/);
      const truoc = await rieng.db.nhatKy.count();
      const res = await new Khach(rieng.app).dangNhap(goNham, 'mat-khau-nao-do-12345');
      expect(res.status).toBe(401);
      expect(maLoi(res)).toBe('INVALID_CREDENTIALS');
      await new Khach(rieng.app).dangNhap(dc.donViA.tenDangNhap.toUpperCase(), 'mat-khau-nao-do-12345');
      const moi = await rieng.db.nhatKy.findMany({ orderBy: { id: 'asc' }, skip: truoc });
      expect(moi.map((d) => [d.hanhDong, d.tenDangNhap, (d.chiTiet as { lyDo: string }).lyDo])).toEqual([
        ['dang_nhap.that_bai', null, 'KHONG_TON_TAI'],
        ['dang_nhap.that_bai', dc.donViA.tenDangNhap, 'SAI_MAT_KHAU'],
      ]);
      const tatCa = JSON.stringify(await rieng.db.nhatKy.findMany()).toLowerCase();
      expect(tatCa).not.toContain(goNham.toLowerCase());
      expect(tatCa).not.toContain('mat-khau-nao-do-12345');
      expect(Object.keys(moi[0]!.chiTiet as object)).toEqual(['lyDo']);
    } finally {
      await rieng.dong();
    }
  });

  it('tên đăng nhập không đúng dạng (có thể là mật khẩu gõ nhầm ô) KHÔNG được lưu vào nhật ký', async () => {
    const ds = await kb.bo.db.nhatKy.findMany({ where: { hanhDong: 'dang_nhap.that_bai', tenDangNhap: null } });
    expect(ds.length).toBeGreaterThanOrEqual(1);
    expect(ds.every((d) => (d.chiTiet as { lyDo: string }).lyDo === 'KHONG_TON_TAI')).toBe(true);
    expect(JSON.stringify(await kb.bo.db.nhatKy.findMany())).not.toContain('Mật khẩu gõ nhầm ô');
  });

  it('đổi mật khẩu sai mật khẩu hiện tại: ghi "đổi mật khẩu không thành công"; lần làm tạm khóa có daKhoa', async () => {
    const ds = await kb.bo.db.nhatKy.findMany({ where: { hanhDong: 'mat_khau.doi_that_bai' }, orderBy: { id: 'asc' } });
    expect(ds.filter((d) => d.tenDangNhap === 'dux_maua')).toHaveLength(1);
    const cuaB = ds.filter((d) => d.tenDangNhap === 'dux_maub');
    expect(cuaB.map((d) => d.chiTiet)).toEqual([null, null, null, null, { daKhoa: true }]);
    const doi = await kb.bo.db.nhatKy.findMany({ where: { hanhDong: 'mat_khau.doi' } });
    expect(doi.map((d) => [d.tenDangNhap, d.quyen])).toEqual([['dux_maua', 'DON_VI']]);
  });

  it('mỗi dòng chụp lại người làm (tên đăng nhập, quyền), thời điểm, địa chỉ IP; lệnh trên máy chủ ghi nguồn "may_chu"', async () => {
    const khoa = await kb.bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'tai_khoan.khoa' } });
    expect(khoa).toMatchObject({ tenDangNhap: 'quantri', quyen: 'QUAN_TRI', taiKhoanId: kb.danCu.quanTri.id });
    expect(khoa.ip).toMatch(/^(::ffff:)?127\.0\.0\.1$|^::1$/);
    expect(Date.now() - khoa.thoiDiem.getTime()).toBeLessThan(120_000);
    for (const ma of ['quan_tri.khoi_tao', 'quan_tri.dat_lai_tu_may_chu', 'du_lieu_mau.nap'] as const) {
      const d = await kb.bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: ma } });
      expect(d.tenDangNhap, ma).toBeNull();
      expect(d.ip).toBeNull();
      expect((d.chiTiet as { nguon: string }).nguon).toBe('may_chu');
    }
    const xoaMau = await kb.bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'du_lieu_mau.xoa' } });
    expect(kb.soMau.donVi).toBeGreaterThan(0);
    expect(kb.soMau.taiKhoan).toBeGreaterThan(kb.soMau.donVi);
    expect(xoaMau.chiTiet).toEqual({ soDonViDaXoa: kb.soMau.donVi, soTaiKhoanDaXoa: kb.soMau.taiKhoan });
  });

  it('thao tác bị từ chối không để lại dòng nhật ký "đã làm"', async () => {
    const truoc = await kb.bo.db.nhatKy.count();
    expect((await kb.qt.post(`/api/quan-tri/tai-khoan/${kb.danCu.quanTri.id}/khoa`)).status).toBe(409);
    expect((await kb.qt.post('/api/quan-tri/tai-khoan/999999/dat-lai-mat-khau')).status).toBe(404);
    expect((await kb.qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'xoa' })).status).toBe(400);
    expect((await kb.qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'quantri', hoTen: 'Cán bộ mẫu', quyen: 'QUAN_TRI' })).status).toBe(409);
    expect(await kb.bo.db.nhatKy.count()).toBe(truoc);
  });
});

describe('Nhật ký không chứa mật khẩu, token', () => {
  it('không mật khẩu nào (đúng, sai, tạm, mới) và không token phiên, CSRF, token phiếu giao nào nằm trong bảng nhật ký', async () => {
    const tho = JSON.stringify(await kb.bo.db.nhatKy.findMany());
    expect(kb.biMat.length).toBeGreaterThan(20);
    expect(kb.token.length).toBeGreaterThanOrEqual(8);
    for (const s of [...kb.biMat, ...kb.token]) expect(tho.includes(s), `lộ: ${s.slice(0, 3)}…`).toBe(false);
    expect(tho).not.toMatch(/\$argon2/);
    expect(tho).not.toMatch(/"(matKhau\w*|password|token\w*|csrf\w*|cookie)":/i);
  });

  it('API xem nhật ký cũng không trả bí mật nào', async () => {
    let tho = '';
    for (let page = 1; page <= 3; page++) tho += (await kb.qt.get(`${NK}?pageSize=100&page=${page}`)).text;
    for (const s of [...kb.biMat, ...kb.token]) expect(tho.includes(s)).toBe(false);
    expect(tho).not.toMatch(/\$argon2/);
  });

  it('locChiTiet: bỏ mọi khóa nhạy cảm ở mọi độ sâu; cắt chuỗi dài; giới hạn độ sâu và mảng', () => {
    const vao = {
      tenDangNhap: 'dux_mau01',
      matKhau: 'x', matKhauMoi: 'x', mat_khau: 'x', password: 'x', Password: 'x', pwd: 'x', token: 'x', csrfToken: 'x', cookie: 'x',
      sessionId: 'x', sid: 'x', secret: 'x', authorization: 'x', matKhauBam: 'x', hash: 'x', biMat: 'x', phien: 'x', otp: 'x',
      long: { sau: { matKhauTam: 'x', giu: 1 } },
      mang: [{ token: 'x', giu: 2 }],
      dai: 'A'.repeat(2000),
      soPhienThuHoi: 3,
      maBamTep: 'a'.repeat(64),
    };
    const ra = locChiTiet(vao) as Record<string, unknown>;
    expect(Object.keys(ra).sort()).toEqual(['dai', 'long', 'maBamTep', 'mang', 'soPhienThuHoi', 'tenDangNhap']);
    expect(ra.long).toEqual({ sau: { giu: 1 } });
    expect(ra.mang).toEqual([{ giu: 2 }]);
    expect((ra.dai as string).length).toBe(501);
    expect(JSON.stringify(ra)).not.toContain('"x"');
    // Ngoại lệ chỉ nhận đúng dạng giá trị: không dùng tên khóa ngoại lệ để lọt bí mật được.
    expect(locChiTiet({ soPhienThuHoi: 'mat-khau-that', maBamTep: 'mat-khau-that' })).toEqual({});
    expect(locChiTiet({ maBamTep: 'A'.repeat(64) })).toEqual({});
    let sau: unknown = 'day';
    for (let i = 0; i < 20; i++) sau = { a: sau };
    expect(JSON.stringify(locChiTiet(sau))).toContain('[…]');
    expect((locChiTiet({ m: Array.from({ length: 2000 }, (_, i) => i) }) as { m: number[] }).m).toHaveLength(500);
  });
});

/** Gom mọi chuỗi trong một đối tượng lỗi (kể cả thuộc tính không liệt kê, lồng nhau) để tìm thông điệp gốc của CSDL. */
function chuTrongLoi(loi: unknown, sau = 0, daXem = new Set<unknown>()): string {
  if (typeof loi === 'string') return loi;
  if (loi === null || typeof loi !== 'object' || sau > 6 || daXem.has(loi)) return '';
  daXem.add(loi);
  return Object.getOwnPropertyNames(loi)
    .filter((k) => k !== 'stack')
    .map((k) => chuTrongLoi((loi as Record<string, unknown>)[k], sau + 1, daXem))
    .join('\n');
}

describe('Không sửa, không xóa được nhật ký', () => {
  const chup = async () => JSON.stringify(await kb.bo.db.nhatKy.findMany({ orderBy: { id: 'asc' } }));

  it('API chỉ có một đường đọc: không có route ghi nào tới nhật ký', async () => {
    const route = lietKeRoute(kb.bo.app).filter((r) => r.includes('nhat-ky'));
    expect(route).toEqual(['GET /api/quan-tri/nhat-ky']);
    const truoc = await chup();
    const id = (await kb.bo.db.nhatKy.findFirstOrThrow()).id;
    for (const pt of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      for (const url of [NK, `${NK}/${id}`, `${NK}/xoa`, `${NK}?id=${id}`]) {
        const res = await kb.qt.goi(pt, url, { body: { hanhDong: 'dang_xuat', chiTiet: {} } });
        expect(res.status, `${pt} ${url}`).toBe(404);
        expect(maLoi(res)).toBe('NOT_FOUND');
      }
    }
    expect(await chup()).toBe(truoc);
  });

  it('qua Prisma: update, updateMany, upsert, delete, deleteMany đều bị CSDL chặn', async () => {
    const truoc = await chup();
    const dong = await kb.bo.db.nhatKy.findFirstOrThrow({ orderBy: { id: 'asc' } });
    const db = kb.bo.db;
    const thu: [string, () => Promise<unknown>][] = [
      ['update', () => db.nhatKy.update({ where: { id: dong.id }, data: { hanhDong: 'da_sua' } })],
      ['update chiTiet', () => db.nhatKy.update({ where: { id: dong.id }, data: { chiTiet: { daSua: true } } })],
      ['updateMany', () => db.nhatKy.updateMany({ data: { tenDangNhap: 'nguoi_khac' } })],
      ['upsert', () => db.nhatKy.upsert({ where: { id: dong.id }, update: { ip: '10.0.0.1' }, create: { hanhDong: 'x' } })],
      ['delete', () => db.nhatKy.delete({ where: { id: dong.id } })],
      ['deleteMany', () => db.nhatKy.deleteMany()],
      ['deleteMany có điều kiện', () => db.nhatKy.deleteMany({ where: { hanhDong: 'dang_nhap.that_bai' } })],
      ['trong giao dịch', () => db.$transaction((tx) => tx.nhatKy.deleteMany())],
    ];
    for (const [ten, viec] of thu) {
      let loi: unknown = null;
      await viec().catch((e: unknown) => (loi = e));
      expect(loi, ten).not.toBeNull();
      expect(chuTrongLoi(loi), ten).toMatch(/Nhật ký không được (sửa|xóa)/);
    }
    expect(await chup()).toBe(truoc);
  });

  it('qua SQL thô: UPDATE, DELETE, INSERT OR REPLACE, REPLACE INTO, UPDATE OR REPLACE đều bị chặn', async () => {
    const truoc = await chup();
    const db = kb.bo.db;
    const dong = await db.nhatKy.findFirstOrThrow({ orderBy: { id: 'asc' } });
    const thu: [string, () => Promise<unknown>][] = [
      ['UPDATE', () => db.$executeRaw`UPDATE nhat_ky SET hanhDong = 'da_sua' WHERE id = ${dong.id}`],
      ['UPDATE tất cả', () => db.$executeRaw`UPDATE nhat_ky SET ip = NULL`],
      ['UPDATE OR REPLACE', () => db.$executeRaw`UPDATE OR REPLACE nhat_ky SET hanhDong = 'da_sua' WHERE id = ${dong.id}`],
      ['UPDATE OR IGNORE', () => db.$executeRaw`UPDATE OR IGNORE nhat_ky SET hanhDong = 'da_sua' WHERE id = ${dong.id}`],
      ['DELETE', () => db.$executeRaw`DELETE FROM nhat_ky WHERE id = ${dong.id}`],
      ['DELETE tất cả', () => db.$executeRaw`DELETE FROM nhat_ky`],
      ['INSERT OR REPLACE', () => db.$executeRaw`INSERT OR REPLACE INTO nhat_ky (id, thoiDiem, hanhDong) VALUES (${dong.id}, 0, 'da_thay')`],
      ['REPLACE INTO', () => db.$executeRaw`REPLACE INTO nhat_ky (id, thoiDiem, hanhDong) VALUES (${dong.id}, 0, 'da_thay')`],
    ];
    for (const [ten, viec] of thu) {
      let loi: unknown = null;
      await viec().catch((e: unknown) => (loi = e));
      expect(loi, ten).not.toBeNull();
      expect(chuTrongLoi(loi), ten).toMatch(/Nhật ký không được (sửa|xóa)/);
    }
    expect(await chup()).toBe(truoc);
  });

  it('hai trigger chặn sửa, chặn xóa có trong CSDL dựng bằng migration; kết nối của ứng dụng bật recursive_triggers', async () => {
    const trig = await kb.bo.db.$queryRaw<{ name: string; tbl_name: string; sql: string }[]>`SELECT name, tbl_name, sql FROM sqlite_master WHERE type = 'trigger' ORDER BY name`;
    expect(trig.map((t) => [t.name, t.tbl_name])).toEqual([['nhat_ky_chan_sua', 'nhat_ky'], ['nhat_ky_chan_xoa', 'nhat_ky']]);
    expect(trig[0]!.sql).toMatch(/BEFORE UPDATE ON "nhat_ky"/);
    expect(trig[1]!.sql).toMatch(/BEFORE DELETE ON "nhat_ky"/);
    const [p] = await kb.bo.db.$queryRaw<{ recursive_triggers: number | bigint }[]>`PRAGMA recursive_triggers`;
    expect(Number(p!.recursive_triggers)).toBe(1);
    const [fk] = await kb.bo.db.$queryRaw<{ foreign_keys: number | bigint }[]>`PRAGMA foreign_keys`;
    expect(Number(fk!.foreign_keys)).toBe(1);
  });

  it('thêm dòng mới vẫn được (nhật ký chỉ thêm), và xóa tài khoản mẫu không làm mất dòng nhật ký của tài khoản đó', async () => {
    const cuaMau = await kb.bo.db.nhatKy.count({ where: { hanhDong: 'du_lieu_mau.nap' } });
    expect(cuaMau).toBe(1);
    expect(await kb.bo.db.taiKhoan.count({ where: { laMau: true } })).toBe(0);
    const truoc = await kb.bo.db.nhatKy.count();
    await new Khach(kb.bo.app).dangNhap('khong_co_tai_khoan_nay', 'mat-khau-sai-12345');
    expect(await kb.bo.db.nhatKy.count()).toBe(truoc + 1);
  });
});

describe('API xem nhật ký', () => {
  const lay = async (qs = '') => {
    const res = await kb.qt.get(`${NK}${qs ? `?${qs}` : ''}`);
    return { status: res.status, body: res.body as { data: MucNhatKy[]; meta: { page: number; pageSize: number; total: number } }, res };
  };

  it('mới nhất trước; mỗi mục có tên hành động tiếng Việt và đúng các trường của hợp đồng', async () => {
    const { status, body } = await lay('pageSize=100');
    expect(status).toBe(200);
    expect(body.meta.total).toBe(await kb.bo.db.nhatKy.count());
    const id = body.data.map((d) => d.id);
    expect(id).toEqual([...id].sort((a, b) => b - a));
    for (const d of body.data) {
      expect(Object.keys(d).sort()).toEqual(['chiTiet', 'doiTuong', 'hanhDong', 'hanhDongTen', 'id', 'ip', 'quyen', 'tenDangNhap', 'thoiDiem']);
      expect(d.hanhDongTen).toBe(TEN_HANH_DONG[d.hanhDong as keyof typeof TEN_HANH_DONG]);
    }
  });

  it('lọc theo hành động, theo tên đăng nhập (không phân biệt hoa thường)', async () => {
    const khoa = await lay('hanhDong=tai_khoan.khoa');
    expect(khoa.body.data.length).toBeGreaterThan(0);
    expect(khoa.body.data.every((d) => d.hanhDong === 'tai_khoan.khoa')).toBe(true);
    const cuaA = await lay('tenDangNhap=DUX_MauA&pageSize=100');
    expect(cuaA.body.data.length).toBeGreaterThan(2);
    expect(cuaA.body.data.every((d) => d.tenDangNhap === 'dux_maua')).toBe(true);
    expect((await lay('tenDangNhap=dux_mau')).body.meta.total).toBe(0); // so đúng cả tên, không so một phần
    expect((await lay(`tenDangNhap=${encodeURIComponent('%')}`)).body.meta.total).toBe(0);
    expect((await lay(`tenDangNhap=${encodeURIComponent("' OR 1=1 --")}`)).body.meta.total).toBe(0);
  });

  it('lọc theo ngày tính theo giờ Việt Nam: mục ghi lúc 23:30 và 00:30 giờ Việt Nam rơi đúng ngày', async () => {
    const rieng = await dungUngDung();
    try {
      const dc = await dungDanCu(rieng);
      // 16:30 UTC ngày 10/03 = 23:30 ngày 10/03 giờ Việt Nam; 17:30 UTC = 00:30 ngày 11/03.
      // Dùng tài khoản CÓ THẬT (sai mật khẩu): tên không thuộc tài khoản nào thì không được lưu (D1-04).
      const a = dc.donViA.tenDangNhap;
      const b = dc.donViB.tenDangNhap;
      datDongHo(() => new Date('2027-03-10T16:30:00.000Z'));
      await new Khach(rieng.app).dangNhap(a, 'mat-khau-sai-12345');
      datDongHo(() => new Date('2027-03-10T17:30:00.000Z'));
      await new Khach(rieng.app).dangNhap(b, 'mat-khau-sai-12345');
      const k = await vao(rieng.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
      const ten = async (qs: string): Promise<(string | null)[]> =>
        ((await k.get(`${NK}?hanhDong=dang_nhap.that_bai&${qs}`)).body.data as MucNhatKy[]).map((d) => d.tenDangNhap).sort();
      expect(await ten('tuNgay=2027-03-10&denNgay=2027-03-10')).toEqual([a]);
      expect(await ten('tuNgay=2027-03-11&denNgay=2027-03-11')).toEqual([b]);
      expect(await ten('tuNgay=2027-03-10&denNgay=2027-03-11')).toEqual([a, b].sort());
      expect(await ten('denNgay=2027-03-09')).toEqual([]);
      expect(await ten('tuNgay=2027-03-12')).toEqual([]);
      expect(await ten('tuNgay=2027-03-11&denNgay=2027-03-10')).toEqual([]);
    } finally {
      datDongHo(null);
      await rieng.dong();
    }
  });

  it('tham số lọc sai → 400 VALIDATION_ERROR, không lỗi 500', async () => {
    for (const qs of ['hanhDong=xoa_het', 'hanhDong=', 'tuNgay=2027-02-30', 'tuNgay=10/03/2027', 'denNgay=2027-13-01', `tenDangNhap=${'a'.repeat(51)}`, 'sapXep=id', 'id=1', "tuNgay=2027-01-01'--", 'hanhDong=dang_xuat&hanhDong=dang_xuat', 'tenDangNhap=a%00b']) {
      const { status, res } = await lay(qs);
      if (qs === 'hanhDong=') {
        expect(status, qs).toBe(200); // khóa để trống coi như không truyền
        continue;
      }
      expect(status, qs).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('số trang rất lớn → 200 với danh sách rỗng (không lỗi 500)', async () => {
    for (const qs of ['page=1000', 'page=999999999&pageSize=100', 'page=999999999&pageSize=1', 'page=21474837&pageSize=100', 'page=92233720&pageSize=100']) {
      const { status, body, res } = await lay(qs);
      expect(status, `${qs}: ${res.text.slice(0, 200)}`).toBe(200);
      expect(body.data).toEqual([]);
      expect(body.meta.total).toBeGreaterThan(0);
    }
  });

  it('phân trang: các trang nối lại bằng toàn bộ danh sách, không trùng, không sót', async () => {
    const tatCa = (await lay('pageSize=100')).body.data.map((d) => d.id);
    const gop: number[] = [];
    for (let page = 1; gop.length < tatCa.length && page < 50; page++) gop.push(...(await lay(`pageSize=7&page=${page}`)).body.data.map((d) => d.id));
    expect(gop).toEqual(tatCa);
  });

  it('dữ liệu trong nhật ký do người dùng gõ (tên tệp có thẻ HTML) được trả nguyên văn trong JSON', async () => {
    const xt = await kb.qt.taiTepLen(await taoTepDanhSach([{ ten: 'Xã Mẫu nhật ký html', tenDangNhap: 'dux_nkhtml' }]), '<img src=x onerror=alert(1)>.xlsx');
    expect((await kb.qt.post(`/api/quan-tri/nhap-danh-sach/${xt.body.data.id as string}/thuc-hien`)).status).toBe(200);
    const { body, res } = await lay('hanhDong=nhap_danh_sach.thuc_hien');
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(body.data[0]!.chiTiet).toMatchObject({ tenTep: '<img src=x onerror=alert(1)>.xlsx', soDaTao: 1 });
  });
});

describe('Nhật ký và giao dịch', () => {
  it('việc bị hủy giữa chừng thì dòng nhật ký của nó cũng không còn (cùng một giao dịch)', async () => {
    const bo = kb.bo;
    const truoc = await bo.db.nhatKy.count();
    // Tạo sẵn một đơn vị trùng tên NGAY sau khi xem trước, để bước tạo trong giao dịch va phải khóa duy nhất.
    const xt = await kb.qt.taiTepLen(await taoTepDanhSach([{ ten: 'Xã Mẫu va chạm', tenDangNhap: 'dux_vacham' }]));
    await taoDonVi(bo.db, { ten: 'Xã Mẫu va chạm' });
    const res = await kb.qt.post(`/api/quan-tri/nhap-danh-sach/${xt.body.data.id as string}/thuc-hien`);
    expect(res.status).toBe(409);
    expect(await bo.db.nhatKy.count()).toBe(truoc);
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: 'dux_vacham' } })).toBe(0);
  });
});
