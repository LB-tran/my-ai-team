// Đợt 4: nhật ký hệ thống của danh mục dự án, nhà đất (ARCHITECTURE.md mục 19.3.11, 19.8 điểm 4 và 7; đặc tả mục 12).
// Đủ sáu hành động, mỗi lần làm đúng một dòng, đúng người, đúng đối tượng; chi tiết chỉ có mã mục, mã đơn vị, số lượng;
// không chép tên mục, hiện trạng, lý do, tên tệp; thêm, sửa, bỏ từng mục chỉ vào lịch sử của mục, không vào nhật ký hệ thống;
// nhật ký và lịch sử của mục không sửa, không xóa được qua API.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { KetQuaLuuTaiSan, MucNhatKy, TaiSanChiTiet, XemTruocTaiSan } from '@/core/kieu';
import { CAC_HANH_DONG, TEN_HANH_DONG } from '@/core/nhan';
import { doi, pdfMau } from './helpers/dot-2';
import {
  boGiuRieng,
  boMuc,
  chupBang,
  datKhongCo,
  dungDanCu4,
  giuRieng,
  GOC,
  gop,
  huyGop,
  khoiPhucMuc,
  MA_DOT_4,
  suaMuc,
  taiTepTaiSan,
  taoMucOk,
  tepTaiSan,
  themTepMuc,
  themVanBanMuc,
  thucHienLo,
  xemMuc,
  xuatDanhMuc,
} from './helpers/dot-4';
import type { DanCu4 } from './helpers/dot-4';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const NK = '/api/quan-tri/nhat-ky';
// Mọi chữ người dùng viết trong kịch bản đều mang một dấu riêng dạng CHU-<chỗ>-<4 hex>.
const CHU = {
  ten: 'Kho Mẫu CHU-ten-1a2b',
  hienTrang: 'CHU-hientrang-3c4d (mẫu)',
  hienTrang2: 'CHU-hientranghai-5e6f (mẫu)',
  phuongAnKhac: 'CHU-phuongankhac-7a8b (mẫu)',
  soVanBan: '4471/QĐ-CHU-so',
  trichYeu: 'CHU-trichyeu-9c0d (mẫu)',
  tenTep: 'CHU-tentep-1e2f.pdf',
  lyDoBo: 'CHU-lydobo-3a4b (mẫu)',
  nhap: 'CHU-nhap-5c6d (mẫu)',
  tenExcel: 'CHU-tenexcel-7e8f.xlsx',
  tenTrongExcel: 'Đường Mẫu CHU-tenexcel-9a0b',
  hienTrangExcel: 'CHU-hientrangexcel-1c2d (mẫu)',
  tenS: 'Cầu Mẫu CHU-tens-3e4f',
  tenT: 'Cầu Mẫu CHU-tent-5a6b',
  lyDoHuy: 'CHU-lydohuy-7c8d (mẫu)',
} as const;
const DAU_CHU = /CHU-[a-z]+(-[0-9a-f]{4})?|4471/;

let bo: BoThu;
let dc: DanCu4;
let qt: Khach;
let td: Khach;
let ld: Khach;
let a: Khach;
let s: Khach;
let t: Khach;
let mucA: TaiSanChiTiet;
let s1: TaiSanChiTiet;
let t1: TaiSanChiTiet;
let s2: TaiSanChiTiet;
let t2: TaiSanChiTiet;
let loId: string;
let soMucXuat: [number, number];
const biMat: string[] = [];

const dongDot4 = () => bo.db.nhatKy.findMany({ where: { hanhDong: { in: [...MA_DOT_4] } }, orderBy: { id: 'asc' } });
async function docHetApi(them = ''): Promise<{ ds: MucNhatKy[]; tho: string }> {
  const ds: MucNhatKy[] = [];
  let tho = '';
  for (let page = 1; ; page++) {
    const res = await qt.get(`${NK}?pageSize=100&page=${page}${them}`);
    expect(res.status).toBe(200);
    tho += res.text;
    const trang = (res.body as { data: MucNhatKy[] }).data;
    ds.push(...trang);
    if (trang.length < 100) return { ds, tho };
  }
}

beforeAll(async () => {
  bo = await dungUngDung();
  dc = await dungDanCu4(bo);
  qt = dc.quanTri.k;
  td = dc.thamDinh.k;
  ld = dc.lanhDao.k;
  a = dc.xaA.k;
  s = dc.soS.k;
  t = dc.soT.k;
  for (const k of [qt, td, ld, a, s, t]) biMat.push(k.token!, k.csrf!);
  for (const tk of [dc.quanTri, dc.thamDinh, dc.lanhDao, dc.xaA, dc.soS, dc.soT]) biMat.push(tk.matKhau);

  // Đơn vị: thêm, sửa, minh chứng, bỏ, khôi phục, "không có", bản nháp. Không lệnh nào trong số này vào nhật ký hệ thống.
  mucA = await taoMucOk(a, { ten: CHU.ten, hienTrang: CHU.hienTrang, phuongAn: 'KHAC', phuongAnKhac: CHU.phuongAnKhac, hanXuLy: '2027-12-31' });
  doi(await themVanBanMuc(a, mucA.id, { soVanBan: CHU.soVanBan, trichYeu: CHU.trichYeu }), 201);
  doi(await themTepMuc(a, mucA.id, pdfMau('nk4'), CHU.tenTep));
  doi(await suaMuc(a, mucA.id, { hienTrang: CHU.hienTrang2 }));
  doi(await boMuc(a, mucA.id, CHU.lyDoBo));
  doi(await khoiPhucMuc(a, mucA.id));
  doi(await datKhongCo(a, 'DU_AN'));
  expect((await a.goi('PUT', '/api/ban-nhap/tai-san-moi-DU_AN', { body: { duLieu: { ten: CHU.nhap } } })).status).toBe(200);

  // tai_san.nhap_excel (1): sở S nhập một tệp hai dòng. Xem trước, hủy, tệp lỗi không để lại dòng nhật ký nào.
  const dong = [
    { loai: 'Dự án, công trình tồn đọng', ten: CHU.tenTrongExcel, diaBan: 'Xã Mẫu C', hienTrang: CHU.hienTrangExcel },
    { loai: 'Dự án, công trình tồn đọng', ten: `${CHU.tenTrongExcel} hai`, diaBan: 'Xã Mẫu C', hienTrang: CHU.hienTrangExcel },
  ];
  const boDi = doi<XemTruocTaiSan>(await taiTepTaiSan(s, tepTaiSan(dong), CHU.tenExcel), 201);
  expect((await s.goi('DELETE', `${GOC}/nhap/${boDi.id}`)).status).toBe(204);
  expect((await thucHienLo(s, boDi.id)).status).toBe(409);
  expect((await taiTepTaiSan(s, Buffer.from('không phải Excel'), CHU.tenExcel)).status).toBe(400);
  const lo = doi<XemTruocTaiSan>(await taiTepTaiSan(s, tepTaiSan(dong), CHU.tenExcel), 201);
  loId = lo.id;
  doi(await thucHienLo(s, lo.id));
  expect((await thucHienLo(s, lo.id)).status).toBe(409);

  // tai_san.gop (2), tai_san.huy_gop (1)
  s1 = await taoMucOk(s, { loai: 'DU_AN', ten: CHU.tenS, hienTrang: CHU.hienTrang, diaBanIds: [dc.xaA.donViId] });
  t1 = await taoMucOk(t, { loai: 'DU_AN', ten: CHU.tenT, hienTrang: CHU.hienTrang, diaBanIds: [dc.xaA.donViId, dc.xaB.donViId] });
  s2 = await taoMucOk(s, { loai: 'DU_AN', ten: `${CHU.tenS} hai`, hienTrang: CHU.hienTrang, diaBanIds: [dc.xaB.donViId] });
  t2 = await taoMucOk(t, { loai: 'DU_AN', ten: `${CHU.tenT} hai`, hienTrang: CHU.hienTrang, diaBanIds: [dc.xaB.donViId] });
  // Bị từ chối: lãnh đạo (403), đơn vị (403), phiên bản cũ (409), hai mục trùng nhau (400), mục không có (404), thiếu CSRF (403).
  expect((await gop(ld, s1.id, t1.id, { giu: 1, gop: 1 })).status).toBe(403);
  expect((await s.post('/api/tham-dinh/tai-san/gop', { giuId: s1.id, gopId: t1.id, phienBanGiu: 1, phienBanGop: 1 })).status).toBe(403);
  expect((await gop(td, s1.id, t1.id, { giu: 99, gop: 1 })).status).toBe(409);
  expect((await gop(td, s1.id, s1.id, { giu: 1, gop: 1 })).status).toBe(400);
  expect((await gop(td, s1.id, 987_654, { giu: 1, gop: 1 })).status).toBe(404);
  expect((await td.post('/api/tham-dinh/tai-san/gop', { giuId: s1.id, gopId: t1.id, phienBanGiu: 1, phienBanGop: 1 }, { csrf: false })).status).toBe(403);
  doi(await gop(td, s1.id, t1.id));
  expect((await huyGop(td, t1.id, '   ')).status).toBe(400);
  expect((await huyGop(ld, t1.id, CHU.lyDoHuy, 2)).status).toBe(403);
  doi(await huyGop(td, t1.id, CHU.lyDoHuy));
  expect((await huyGop(td, t1.id, CHU.lyDoHuy)).status).toBe(409);
  doi(await gop(td, s1.id, t1.id));

  // tai_san.giu_rieng (2), tai_san.bo_giu_rieng (1). Lệnh lặp lại trên cặp đã giữ riêng không ghi thêm.
  expect((await giuRieng(ld, s2.id, t2.id)).status).toBe(403);
  expect((await giuRieng(td, s2.id, s2.id)).status).toBe(400);
  doi(await giuRieng(td, s2.id, t2.id));
  doi(await giuRieng(td, t2.id, s2.id));
  doi(await boGiuRieng(td, s2.id, t2.id));
  doi(await boGiuRieng(td, s2.id, t2.id));
  doi(await giuRieng(td, t2.id, s2.id));

  // tai_san.xuat_excel (2): Phòng 2 và lãnh đạo. Quản trị, đơn vị (403) và tham số sai (400) không để lại dòng nào.
  expect((await qt.get('/api/tai-san/xuat-excel')).status).toBe(403);
  expect((await a.get('/api/tai-san/xuat-excel')).status).toBe(403);
  expect((await td.get('/api/tai-san/xuat-excel?loai=KHAC')).status).toBe(400);
  const x1 = await xuatDanhMuc(td);
  const x2 = await xuatDanhMuc(ld, 'loai=NHA_DAT');
  soMucXuat = [x1.dong.length - 1, x2.dong.length - 1];
});
afterAll(async () => {
  await bo.dong();
});

describe('Đủ sáu hành động của đợt 4, mỗi lần làm đúng một dòng (19.3.11)', () => {
  it('sáu mã của đợt 4 đều thuộc bảng hành động và có tên tiếng Việt', () => {
    expect(MA_DOT_4).toHaveLength(6);
    for (const ma of MA_DOT_4) {
      expect(CAC_HANH_DONG as string[], ma).toContain(ma);
      expect(TEN_HANH_DONG[ma], ma).toMatch(/[ạảãáàăâđêôơưỳýỷỹịọụ]/i);
    }
  });

  it('đếm theo hành động: không thừa, không thiếu; lệnh bị từ chối (400, 403, 404, 409), xem trước, hủy lô không để lại dòng nào', async () => {
    const nhom = await bo.db.nhatKy.groupBy({ by: ['hanhDong'], _count: true, where: { hanhDong: { in: [...MA_DOT_4] } } });
    expect(Object.fromEntries(nhom.map((g) => [g.hanhDong, g._count]))).toEqual({
      'tai_san.gop': 2,
      'tai_san.huy_gop': 1,
      'tai_san.giu_rieng': 2,
      'tai_san.bo_giu_rieng': 1,
      'tai_san.nhap_excel': 1,
      'tai_san.xuat_excel': 2,
    });
  });

  it('thêm, sửa, minh chứng, bỏ, khôi phục, "không có", bản nháp của đơn vị: KHÔNG có dòng nào ở nhật ký hệ thống, nhưng đủ trong lịch sử của mục', async () => {
    const cuaA = await bo.db.nhatKy.findMany({ where: { taiKhoanId: dc.xaA.id } });
    // Tài khoản của xã A chỉ để lại dòng đăng nhập (và các dòng tệp minh chứng nếu hệ thống có ghi), không có dòng nào về mục.
    expect(cuaA.map((d) => d.hanhDong).filter((h) => h.startsWith('tai_san.'))).toEqual([]);
    for (const d of cuaA) expect(d.doiTuong ?? '', d.hanhDong).not.toMatch(/^tai_san:/);
    const ls = await bo.db.lichSuTaiSan.findMany({ where: { mucTaiSanId: mucA.id }, orderBy: { id: 'asc' } });
    expect(ls.map((l) => [l.hanhDong, l.ghiChu])).toEqual([
      ['TAO', null],
      ['SUA', 'Thêm minh chứng'],
      ['SUA', 'Thêm minh chứng'],
      ['SUA', null],
      ['BO', CHU.lyDoBo],
      ['KHOI_PHUC', null],
    ]);
    for (const l of ls) expect([l.taiKhoanId, l.tenNguoiLuc]).toEqual([dc.xaA.id, dc.xaA.tenDonVi]);
  });

  it('gộp, hủy gộp, giữ riêng, bỏ giữ riêng: người làm là cán bộ Phòng 2, đối tượng tai_san:<id>, chi tiết chỉ có hai mã mục và hai mã đơn vị', async () => {
    const dong = (await dongDot4()).filter((d) => !d.hanhDong.endsWith('_excel'));
    expect(dong.map((d) => [d.hanhDong, d.doiTuong, d.taiKhoanId, d.tenDangNhap, d.quyen])).toEqual([
      ['tai_san.gop', `tai_san:${s1.id}`, dc.thamDinh.id, 'bnc_thamdinh_mau', 'THAM_DINH'],
      // Hủy gộp: đối tượng là mục giữ lại (mục vừa được trả lại là "mục kia").
      ['tai_san.huy_gop', `tai_san:${s1.id}`, dc.thamDinh.id, 'bnc_thamdinh_mau', 'THAM_DINH'],
      ['tai_san.gop', `tai_san:${s1.id}`, dc.thamDinh.id, 'bnc_thamdinh_mau', 'THAM_DINH'],
      ['tai_san.giu_rieng', `tai_san:${s2.id}`, dc.thamDinh.id, 'bnc_thamdinh_mau', 'THAM_DINH'],
      ['tai_san.bo_giu_rieng', `tai_san:${s2.id}`, dc.thamDinh.id, 'bnc_thamdinh_mau', 'THAM_DINH'],
      ['tai_san.giu_rieng', `tai_san:${t2.id}`, dc.thamDinh.id, 'bnc_thamdinh_mau', 'THAM_DINH'],
    ]);
    const S = dc.soS.donViId;
    const T = dc.soT.donViId;
    expect(dong.map((d) => d.chiTiet)).toEqual([
      { maMuc: s1.ma, maMucKia: t1.ma, maDonVi: S, maDonViKia: T },
      { maMuc: s1.ma, maMucKia: t1.ma, maDonVi: S, maDonViKia: T },
      { maMuc: s1.ma, maMucKia: t1.ma, maDonVi: S, maDonViKia: T },
      { maMuc: s2.ma, maMucKia: t2.ma, maDonVi: S, maDonViKia: T },
      { maMuc: s2.ma, maMucKia: t2.ma, maDonVi: S, maDonViKia: T },
      { maMuc: t2.ma, maMucKia: s2.ma, maDonVi: T, maDonViKia: S },
    ]);
  });

  it('nhập Excel: đối tượng là lô, chi tiết chỉ có mã đơn vị và số mục; xuất Excel: chi tiết chỉ có số mục, đúng người xuất', async () => {
    const dong = (await dongDot4()).filter((d) => d.hanhDong.endsWith('_excel'));
    expect(dong.map((d) => [d.hanhDong, d.doiTuong, d.taiKhoanId, d.quyen, d.chiTiet])).toEqual([
      ['tai_san.nhap_excel', `lo_nhap:${loId}`, dc.soS.id, 'DON_VI', { maDonVi: dc.soS.donViId, soMuc: 2 }],
      ['tai_san.xuat_excel', null, dc.thamDinh.id, 'THAM_DINH', { soMuc: soMucXuat[0] }],
      ['tai_san.xuat_excel', null, dc.lanhDao.id, 'LANH_DAO', { soMuc: soMucXuat[1] }],
    ]);
    expect(soMucXuat[0]).toBeGreaterThan(soMucXuat[1]);
  });
});

describe('Nhật ký không chép tên mục, hiện trạng, lý do, tên tệp, bí mật (19.3.11, đặc tả mục 12)', () => {
  it('các chữ ấy CÓ trong bảng nghiệp vụ (kịch bản đã ghi thật) nhưng KHÔNG có ở bất kỳ cột nào của nhật ký', async () => {
    const nghiepVu = JSON.stringify(
      [await chupBang(bo, 'muc_tai_san'), await chupBang(bo, 'lich_su_tai_san'), await chupBang(bo, 'minh_chung'), await chupBang(bo, 'tep'), await chupBang(bo, 'lo_nhap'), await chupBang(bo, 'ban_nhap')],
      (_k, v: unknown) => (Buffer.isBuffer(v) ? v.toString('utf8') : v),
    );
    for (const chu of [CHU.ten, CHU.hienTrang, CHU.hienTrang2, CHU.phuongAnKhac, CHU.soVanBan, CHU.trichYeu, CHU.tenTep, CHU.lyDoBo, CHU.nhap, CHU.tenExcel, CHU.tenTrongExcel, CHU.hienTrangExcel, CHU.tenS, CHU.tenT, CHU.lyDoHuy]) {
      expect(nghiepVu.includes(chu), chu).toBe(true);
    }
    const nk = JSON.stringify(await chupBang(bo, 'nhat_ky'));
    expect(nk).not.toMatch(DAU_CHU);
    // Họ tên cán bộ, tên đơn vị không vào nhật ký của sáu hành động này (chỉ tên đăng nhập, quyền, mã).
    const dot4 = JSON.stringify(await dongDot4());
    expect(dot4).not.toMatch(/Cán bộ Phòng 2|Sở Mẫu|Xã Mẫu|Cầu Mẫu|Kho Mẫu|Đường Mẫu/);
    for (const b of biMat) expect(nk.includes(b), 'bí mật trong bảng nhật ký').toBe(false);
    expect(nk).not.toMatch(/\$argon2|\$scrypt|\$2[aby]\$/);
  });

  it('API xem nhật ký của quản trị cũng không trả chữ, mật khẩu, token nào; quản trị thấy dòng nhật ký nhưng không mở được mục', async () => {
    const { ds, tho } = await docHetApi();
    expect(ds.length).toBe(await bo.db.nhatKy.count());
    expect(tho).not.toMatch(DAU_CHU);
    expect(biMat).toHaveLength(18);
    for (const b of biMat) expect(tho.includes(b), 'bí mật trong API nhật ký').toBe(false);
    // Quản trị biết có lệnh gộp (mã mục, mã đơn vị) nhưng không đọc được nội dung mục qua bất kỳ đường nào của danh mục.
    for (const url of [`/api/tai-san/${s1.id}`, '/api/tai-san', '/api/tai-san/dem', '/api/tai-san/co-the-trung', `${GOC}/${s1.id}`]) {
      expect((await qt.get(url)).status, url).toBe(403);
    }
  });

  it('API: tên hành động tiếng Việt, lọc theo từng mã của đợt 4 và theo người làm; chỉ quản trị đọc được', async () => {
    const mong: Record<string, number> = { 'tai_san.gop': 2, 'tai_san.huy_gop': 1, 'tai_san.giu_rieng': 2, 'tai_san.bo_giu_rieng': 1, 'tai_san.nhap_excel': 1, 'tai_san.xuat_excel': 2 };
    for (const ma of MA_DOT_4) {
      const { ds } = await docHetApi(`&hanhDong=${ma}`);
      expect(ds.length, ma).toBe(mong[ma]);
      for (const m of ds) {
        expect([m.hanhDong, m.hanhDongTen], ma).toEqual([ma, TEN_HANH_DONG[ma]]);
        expect(Object.keys(m).sort()).toEqual(['chiTiet', 'doiTuong', 'hanhDong', 'hanhDongTen', 'id', 'ip', 'quyen', 'tenDangNhap', 'thoiDiem']);
      }
    }
    // Mới nhất trước: lãnh đạo chỉ đăng nhập rồi xuất một tệp.
    expect((await docHetApi('&tenDangNhap=bnc_lanhdao_mau')).ds.map((m) => m.hanhDong)).toEqual(['tai_san.xuat_excel', 'dang_nhap.thanh_cong']);
    for (const k of [td, ld, a, s]) {
      const res = await k.get(NK);
      expect(res.status).toBe(403);
      expect(res.text).not.toMatch(/tai_san\./);
    }
    expect((await a.banSao().get(NK, { cookie: false })).status).toBe(401);
  });
});

describe('Nhật ký và lịch sử của mục không sửa, không xóa được qua API (19.8 điểm 4, đặc tả mục 12)', () => {
  it('không có tuyến ghi nào tới nhật ký; qua Prisma và SQL thô đều bị CSDL chặn; bỏ mục, hủy gộp cũng không làm mất dòng', async () => {
    const truoc = JSON.stringify(await dongDot4());
    const mot = (await dongDot4())[0]!;
    for (const pt of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      for (const url of [NK, `${NK}/${mot.id}`, `${NK}?hanhDong=tai_san.gop`]) {
        const res = await qt.goi(pt, url, { body: { hanhDong: 'tai_san.gop' } });
        expect([400, 404, 405], `${pt} ${url}`).toContain(res.status);
      }
    }
    await expect(bo.db.nhatKy.update({ where: { id: mot.id }, data: { tenDangNhap: 'nguoi_khac' } })).rejects.toThrow();
    await expect(bo.db.nhatKy.deleteMany({ where: { hanhDong: { in: [...MA_DOT_4] } } })).rejects.toThrow();
    await expect(bo.db.$executeRawUnsafe(`DELETE FROM nhat_ky WHERE "hanhDong" LIKE 'tai_san.%'`)).rejects.toThrow();
    await expect(bo.db.$executeRawUnsafe(`UPDATE nhat_ky SET "chiTiet" = '{}' WHERE "hanhDong" = 'tai_san.gop'`)).rejects.toThrow();
    expect(JSON.stringify(await dongDot4())).toBe(truoc);
  });

  it('lịch sử của mục: không phương thức, không đường dẫn nào của bốn quyền sửa hay xóa được một dòng; mọi lệnh chỉ thêm dòng mới', async () => {
    const truoc = await chupBang(bo, 'lich_su_tai_san');
    const dong = truoc.find((d) => d.mucTaiSanId === mucA.id)!;
    const thu: [Khach, string][] = [
      [a, `${GOC}/${mucA.id}/lich-su`],
      [a, `${GOC}/${mucA.id}/lich-su/${String(dong.id)}`],
      [a, `${GOC}/lich-su/${String(dong.id)}`],
      [td, `/api/tai-san/${mucA.id}/lich-su`],
      [td, `/api/tai-san/${mucA.id}/lich-su/${String(dong.id)}`],
      [td, `/api/tham-dinh/tai-san/${mucA.id}/lich-su/${String(dong.id)}`],
      [td, `/api/tham-dinh/tai-san/lich-su/${String(dong.id)}`],
      [qt, `/api/quan-tri/tai-san/${mucA.id}/lich-su/${String(dong.id)}`],
      [qt, `/api/quan-tri/lich-su-tai-san/${String(dong.id)}`],
      [ld, `/api/tai-san/${mucA.id}/lich-su/${String(dong.id)}`],
    ];
    for (const [k, url] of thu) {
      for (const pt of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
        const res = await k.goi(pt, url, { body: { hanhDong: 'TAO', ghiChu: 'sửa lịch sử (mẫu)', lichSu: [] } });
        expect([403, 404, 405], `${pt} ${url}`).toContain(res.status);
      }
    }
    // Gửi kèm lịch sử, người tạo, thời điểm trong thân lệnh sửa: bị từ chối, lịch sử cũ nguyên vẹn.
    const m = doi<TaiSanChiTiet>(await a.get(`${GOC}/${mucA.id}`));
    for (const them of [{ lichSu: [] }, { taoLuc: '2020-01-01T00:00:00.000Z' }, { taoBoiId: dc.soS.id }, { tenNguoiLuc: 'Người khác (mẫu)' }]) {
      const res = await a.goi('PUT', `${GOC}/${mucA.id}`, { body: { phienBan: m.phienBan, ten: m.ten, hienTrang: m.hienTrang, phuongAn: m.phuongAn, phuongAnKhac: m.phuongAnKhac, hanXuLy: m.hanXuLy, ngayXuLyXong: m.ngayXuLyXong, ...them } });
      expect(res.status, JSON.stringify(them)).toBe(400);
    }
    expect(await chupBang(bo, 'lich_su_tai_san')).toEqual(truoc);
    // Một lệnh sửa thật chỉ thêm đúng một dòng ở cuối; các dòng cũ giữ nguyên từng cột.
    const sau1 = doi<KetQuaLuuTaiSan>(await suaMuc(a, mucA.id, { hienTrang: 'Đã sửa lần ba (mẫu).' })).muc;
    const sau = await chupBang(bo, 'lich_su_tai_san');
    expect(sau.slice(0, truoc.length)).toEqual(truoc);
    expect(sau).toHaveLength(truoc.length + 1);
    expect(sau.at(-1)).toMatchObject({ mucTaiSanId: mucA.id, hanhDong: 'SUA', taiKhoanId: dc.xaA.id });
    expect(sau1.lichSu).toHaveLength(7);
    // Hủy gộp rồi gộp lại: lịch sử của cả hai mục chỉ dài thêm, không dòng nào mất.
    const truocGop = sau.filter((d) => d.mucTaiSanId === s1.id || d.mucTaiSanId === t1.id);
    doi(await huyGop(td, t1.id, 'Hủy lần hai (mẫu).'));
    const sauGop = (await chupBang(bo, 'lich_su_tai_san')).filter((d) => d.mucTaiSanId === s1.id || d.mucTaiSanId === t1.id);
    expect(sauGop.slice(0, truocGop.length)).toEqual(truocGop);
    expect(sauGop).toHaveLength(truocGop.length + 2);
    // API trả lịch sử mới nhất trước.
    expect((await xemMuc(td, t1.id)).lichSu.map((l) => l.hanhDong)).toEqual(['HUY_GOP', 'GOP', 'HUY_GOP', 'GOP', 'TAO']);
  });
});
