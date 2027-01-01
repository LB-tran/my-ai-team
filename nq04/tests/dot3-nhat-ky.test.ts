// Đợt 3: nhật ký của kỳ báo cáo và báo cáo quý (ARCHITECTURE.md mục 18.3.1, 18.3.8, 18.8 điểm 7; 17.7 điểm 7; đặc tả mục 12).
// Đủ chín hành động, mỗi lần làm đúng một dòng, đúng người, đúng đối tượng; không chép chữ người dùng viết, không số liệu,
// không mật khẩu hay token; không sửa, không xóa được; có ghi cam kết "khác người nhập" với đơn vị của Ban.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BaoCaoQuy, KyBaoCao, MucNhatKy } from '@/core/kieu';
import { CAC_HANH_DONG, TEN_HANH_DONG } from '@/core/nhan';
import { doi, pdfMau } from './helpers/dot-2';
import {
  MA_DOT_3,
  datNenDaXacNhan,
  datNgayNghiepVu,
  dienDu,
  ganTepBaoCao,
  guiBaoCao,
  huyXacNhanBaoCao,
  khoaKy,
  khoiTaoDot3,
  luuBaoCao,
  moKy,
  moLaiKy,
  traLaiBaoCao,
  veNgayThat,
  xacNhanBaoCao,
} from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const NK = '/api/quan-tri/nhat-ky';
// Mọi chữ người dùng viết trong kịch bản đều mang một dấu riêng dạng CHU-<chỗ>-<4 hex>.
const CHU = {
  khoKhan: 'CHU-khokhan-7a1c (mẫu)',
  deXuat: 'CHU-dexuat-2b9e (mẫu)',
  ketQua: 'CHU-ketqua-5f30 (mẫu)',
  soBaoCao: '4471-BC/CHU-so',
  nguoiLap: 'CHU-nguoilap-c4d2 (mẫu)',
  sdt: '0000004471',
  lyDoTrong: 'CHU-lydotrong-9e17 (mẫu)',
  yKien: 'CHU-ykien-31af (mẫu)',
  lyDoHuy: 'CHU-lydohuy-8c05 (mẫu)',
  lyDoMoLai: 'CHU-lydomolai-d6b3 (mẫu)',
  tenTep: 'CHU-tentep-0f8a.pdf',
} as const;
const DAU_CHU = /CHU-[a-z]+(-[0-9a-f]{4})?|4471/;
// Số liệu đơn vị nhập: hai con số không trùng với mã, kích thước hay thời điểm nào.
const SO = { S07: 918_273_645, S09: 7_654_321 } as const;
const DAU_SO = /918273645|7654321/;

let bo: BoThu;
let danCu: DanCu;
let ky: KyDot3;
let qt: Khach;
let td: Khach;
let ld: Khach;
let a: Khach;
let ban: TaiKhoanThu & { tenDonVi: string };
let td2: TaiKhoanThu;
let kyMoi: KyBaoCao;
let idA: number;
let idBan: number;
let soDongTruocDot3: number;
const biMat: string[] = [];

beforeAll(async () => {
  bo = await dungUngDung();
  // Sửa ở lượt 7.20 (AUDIT.md INFO-162, lượt chạy với đồng hồ dời): nhật ký ghi thời điểm theo đồng hồ nghiệp vụ. Trước
  // đây phần chuẩn bị dưới đây (tạo tài khoản, sáu lượt đăng nhập, đặt số liệu nền) chạy theo ngày thật của máy chạy test,
  // còn kịch bản chạy ở ngày nghiệp vụ 05/04/2027 và 25/04/2027. Hai phép thử ở cuối tệp vì thế phụ thuộc ngày thật:
  // "cán bộ thứ hai đăng nhập rồi xác nhận, mới nhất trước" chỉ đúng khi ngày thật đứng trước 05/04/2027; phép lọc theo
  // ngày 25/04/2027 thì thừa dòng nếu chạy đúng ngày đó. Nay phần chuẩn bị cũng chạy ở một ngày nghiệp vụ cố định, đứng
  // trước kịch bản. Phiên đăng nhập tính theo giờ thật (gioThat) nên không bị ảnh hưởng.
  datNgayNghiepVu('2027-04-01');
  danCu = await dungDanCu(bo);
  ky = await khoiTaoDot3(bo);
  ban = await taoDonViCoTaiKhoan(bo.db, 'Cơ quan Mẫu của Ban', 'dux_nk_ban', { loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.7' });
  td2 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_thamdinh_mau2', quyen: 'THAM_DINH', hoTen: 'Cán bộ thứ hai (mẫu)' });
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
  const kBan = await vao(bo.app, ban.tenDangNhap, ban.matKhau);
  const kTd2 = await vao(bo.app, td2.tenDangNhap, td2.matKhau);
  for (const k of [qt, td, ld, a, kBan, kTd2]) biMat.push(k.token!, k.csrf!);
  for (const tk of [danCu.quanTri, danCu.thamDinh, danCu.lanhDao, danCu.donViA, ban, td2]) biMat.push(tk.matKhau);
  await datNenDaXacNhan(bo, ky, danCu.donViA.donViId!, { thuHoiNghin: 1_000, donTon: 3 });
  await datNenDaXacNhan(bo, ky, ban.donViId!);
  soDongTruocDot3 = await bo.db.nhatKy.count();

  // ----- Kịch bản: mỗi hành động của đợt 3 ít nhất một lần, xen các lệnh bị từ chối -----
  datNgayNghiepVu('2027-04-05');
  // ky.tao (1), ky.sua_han (1), ky.mo (1)
  kyMoi = doi<KyBaoCao>(await qt.post('/api/quan-tri/ky', { nam: 2028, quy: 1 }), 201);
  expect((await qt.post('/api/quan-tri/ky', { nam: 2028, quy: 1 })).status).toBe(409);
  doi(await qt.goi('PUT', `/api/quan-tri/ky/${ky.quy[1]}`, { body: { hanNop: '2027-04-20' } }));
  expect((await qt.goi('PUT', `/api/quan-tri/ky/${ky.quy[1]}`, { body: { hanNop: '2027-03-01' } })).status).toBe(400);
  doi(await moKy(qt, ky.quy[1]));
  expect((await moKy(qt, ky.quy[1])).status).toBe(409);

  // Đơn vị A: lưu nháp nhiều lần, gắn tệp (không phải hành động của đợt 3), gửi (1), bị trả lại (1), gửi lại (2).
  const d = await dienDu(a, ky.quy[1], {
    ngayKy: '2027-04-02',
    soBaoCao: CHU.soBaoCao,
    khoKhan: CHU.khoKhan,
    deXuat: CHU.deXuat,
    nguoiLapHoTen: CHU.nguoiLap,
    nguoiLapSdt: CHU.sdt,
    viec: { 'CHUNG-03': CHU.ketQua },
    so: { S07: SO.S07, S09: SO.S09, S12: { lyDo: CHU.lyDoTrong } },
    tepNhan: null,
  });
  doi(await ganTepBaoCao(a, ky.quy[1], pdfMau('nhat-ky'), { phienBan: d.phienBan, tenTep: CHU.tenTep }));
  expect((await guiBaoCao(a, ky.quy[1], d.phienBan)).status).toBe(409);
  const g1 = doi<BaoCaoQuy>(await guiBaoCao(a, ky.quy[1]));
  idA = g1.id!;
  expect((await traLaiBaoCao(td, idA, g1.phienBan, '  ')).status).toBe(400);
  const tra = doi<BaoCaoQuy>(await traLaiBaoCao(td, idA, g1.phienBan, CHU.yKien));
  doi(await luuBaoCao(a, ky.quy[1], { khoKhan: `${CHU.khoKhan} (đã sửa)` }));
  const g2 = doi<BaoCaoQuy>(await guiBaoCao(a, ky.quy[1]));
  expect(tra.id).toBe(g2.id);
  // Phòng 2: xác nhận (1), hủy xác nhận (1), xác nhận lại (2).
  expect((await xacNhanBaoCao(ld, idA, g2.phienBan)).status).toBe(403);
  const xn = doi<BaoCaoQuy>(await xacNhanBaoCao(td, idA, g2.phienBan));
  expect((await huyXacNhanBaoCao(td, idA, xn.phienBan, '')).status).toBe(400);
  const huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, idA, xn.phienBan, CHU.lyDoHuy));
  doi(await xacNhanBaoCao(td, idA, huy.phienBan));

  // Đơn vị của Ban: gửi (3); cán bộ thứ hai xác nhận kèm cam kết (xác nhận lần 3).
  const dBan = await dienDu(kBan, ky.quy[1], { ngayKy: '2027-04-02', soBaoCao: '12-BC/BNC', nguoiLapHoTen: 'Người lập (mẫu)' });
  const gBan = doi<BaoCaoQuy>(await guiBaoCao(kBan, ky.quy[1], dBan.phienBan));
  idBan = gBan.id!;
  expect((await xacNhanBaoCao(kTd2, idBan, gBan.phienBan)).status).toBe(400);
  doi(await xacNhanBaoCao(kTd2, idBan, gBan.phienBan, true));

  // ky.khoa (1), ky.mo_lai (1)
  datNgayNghiepVu('2027-04-25');
  doi(await khoaKy(qt, ky.quy[1]));
  expect((await moLaiKy(qt, ky.quy[1], '   ')).status).toBe(400);
  doi(await moLaiKy(qt, ky.quy[1], CHU.lyDoMoLai));
  veNgayThat();
});
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

const dongDot3 = () => bo.db.nhatKy.findMany({ where: { hanhDong: { in: [...MA_DOT_3] } }, orderBy: { id: 'asc' } });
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

describe('Đủ chín hành động của đợt 3, mỗi lần làm đúng một dòng (18.3.8)', () => {
  it('chín mã của đợt 3 đều thuộc bảng hành động và có tên tiếng Việt', () => {
    expect(MA_DOT_3).toHaveLength(9);
    for (const ma of MA_DOT_3) {
      expect(CAC_HANH_DONG as readonly string[], ma).toContain(ma);
      expect(TEN_HANH_DONG[ma], ma).toMatch(/kỳ báo cáo|báo cáo quý/);
    }
  });

  it('đếm theo hành động: không thừa, không thiếu; lệnh bị từ chối (400, 403, 409) không để lại dòng nào', async () => {
    const nhom = await bo.db.nhatKy.groupBy({ by: ['hanhDong'], _count: true, where: { id: { gt: 0 } } });
    const dem = Object.fromEntries(nhom.map((g) => [g.hanhDong, g._count]));
    for (const ma of MA_DOT_3) expect(dem[ma] ?? 0, ma).toBeGreaterThan(0);
    expect(Object.fromEntries(MA_DOT_3.map((ma) => [ma, dem[ma]]))).toEqual({
      'bao_cao.gui': 3,
      'bao_cao.xac_nhan': 3,
      'bao_cao.tra_lai': 1,
      'bao_cao.huy_xac_nhan': 1,
      'ky.tao': 1,
      'ky.mo': 1,
      'ky.khoa': 1,
      'ky.mo_lai': 1,
      'ky.sua_han': 1,
    });
    // Ngoài chín mã trên, kịch bản chỉ sinh thêm dòng của tệp (hai lần gắn tệp). Lưu nháp không ghi nhật ký.
    const moi = await bo.db.nhatKy.findMany({ orderBy: { id: 'asc' }, skip: soDongTruocDot3 });
    const khac = moi.filter((n) => !(MA_DOT_3 as readonly string[]).includes(n.hanhDong)).map((n) => n.hanhDong);
    expect(khac).toEqual(['tep.tai_len', 'tep.tai_len']);
    expect(moi).toHaveLength(13 + 2);
    expect(moi.map((n) => n.hanhDong).filter((m) => !(CAC_HANH_DONG as string[]).includes(m))).toEqual([]);
  });

  it('báo cáo quý: đúng thứ tự, đúng người làm và quyền, đúng đối tượng; chiTiet chỉ có mã đơn vị, tên đơn vị, tên kỳ (và hai cờ nộp sau hạn, cam kết)', async () => {
    const ds = (await dongDot3()).filter((n) => n.hanhDong.startsWith('bao_cao.'));
    const A = { maDonVi: danCu.donViA.donViId, tenDonVi: 'Xã Mẫu A', ky: 'quý I/2027' };
    const B = { maDonVi: ban.donViId, tenDonVi: 'Cơ quan Mẫu của Ban', ky: 'quý I/2027' };
    const tdn = danCu.thamDinh.tenDangNhap;
    expect(ds.map((n) => [n.hanhDong, n.tenDangNhap, n.quyen, n.doiTuong, n.chiTiet])).toEqual([
      ['bao_cao.gui', 'dux_maua', 'DON_VI', `bao_cao_quy:${idA}`, { ...A, nopSauHan: false }],
      ['bao_cao.tra_lai', tdn, 'THAM_DINH', `bao_cao_quy:${idA}`, A],
      ['bao_cao.gui', 'dux_maua', 'DON_VI', `bao_cao_quy:${idA}`, { ...A, nopSauHan: false }],
      ['bao_cao.xac_nhan', tdn, 'THAM_DINH', `bao_cao_quy:${idA}`, A],
      ['bao_cao.huy_xac_nhan', tdn, 'THAM_DINH', `bao_cao_quy:${idA}`, A],
      ['bao_cao.xac_nhan', tdn, 'THAM_DINH', `bao_cao_quy:${idA}`, A],
      ['bao_cao.gui', 'dux_nk_ban', 'DON_VI', `bao_cao_quy:${idBan}`, { ...B, nopSauHan: false }],
      // Đơn vị của Ban: nhật ký ghi rõ người xác nhận đã cam kết không phải người nhập (đặc tả mục 3).
      ['bao_cao.xac_nhan', 'bnc_thamdinh_mau2', 'THAM_DINH', `bao_cao_quy:${idBan}`, { ...B, camKetKhacNguoiNhap: true }],
    ]);
    for (const n of ds) {
      expect(n.taiKhoanId).not.toBeNull();
      // Ngoài tên đơn vị và tên kỳ, không giá trị nào là chữ.
      const ct = n.chiTiet as Record<string, unknown>;
      expect(Object.entries(ct).filter(([k, v]) => !['tenDonVi', 'ky'].includes(k) && typeof v === 'string')).toEqual([]);
    }
  });

  it('kỳ báo cáo: người làm là quản trị, đối tượng ky:<id>; chiTiet chỉ có tên kỳ và hạn nộp', async () => {
    const ds = (await dongDot3()).filter((n) => n.hanhDong.startsWith('ky.'));
    expect(ds.map((n) => [n.hanhDong, n.tenDangNhap, n.quyen, n.doiTuong, n.chiTiet])).toEqual([
      ['ky.tao', 'quantri', 'QUAN_TRI', `ky:${kyMoi.id}`, { ky: 'Quý I/2028', hanNop: kyMoi.hanNop }],
      ['ky.sua_han', 'quantri', 'QUAN_TRI', `ky:${ky.quy[1]}`, { ky: 'Quý I/2027', hanNopCu: '2027-04-10', hanNop: '2027-04-20' }],
      ['ky.mo', 'quantri', 'QUAN_TRI', `ky:${ky.quy[1]}`, { ky: 'Quý I/2027' }],
      ['ky.khoa', 'quantri', 'QUAN_TRI', `ky:${ky.quy[1]}`, { ky: 'Quý I/2027' }],
      ['ky.mo_lai', 'quantri', 'QUAN_TRI', `ky:${ky.quy[1]}`, { ky: 'Quý I/2027' }],
    ]);
  });

  it('thời điểm ghi theo ngày của nghiệp vụ (ngày giả lập khi có): các dòng nằm trong tháng 4/2027, đúng thứ tự thời gian', async () => {
    const ds = await dongDot3();
    const ngay = ds.map((n) => n.thoiDiem.toISOString().slice(0, 10));
    expect(new Set(ngay)).toEqual(new Set(['2027-04-05', '2027-04-25']));
    expect(ds.filter((n) => ['ky.khoa', 'ky.mo_lai'].includes(n.hanhDong)).map((n) => n.thoiDiem.toISOString().slice(0, 10))).toEqual(['2027-04-25', '2027-04-25']);
    for (let i = 1; i < ds.length; i++) expect(ds[i]!.thoiDiem.getTime()).toBeGreaterThanOrEqual(ds[i - 1]!.thoiDiem.getTime());
  });
});

describe('Nhật ký không chép chữ người dùng viết, không số liệu, không bí mật (17.7 điểm 7, đặc tả mục 12)', () => {
  it('các chữ ấy CÓ trong bảng nghiệp vụ (kịch bản đã ghi thật) nhưng KHÔNG có ở bất kỳ cột nào của nhật ký', async () => {
    const bc = JSON.stringify(
      [await bo.db.baoCaoKy.findMany(), await bo.db.ketQuaViec.findMany(), await bo.db.soLieu.findMany(), await bo.db.kyBaoCao.findMany(), await bo.db.tep.findMany()],
      (_k, v: unknown) => (typeof v === 'bigint' ? v.toString() : v),
    );
    for (const chu of [CHU.khoKhan, CHU.deXuat, CHU.ketQua, CHU.soBaoCao, CHU.nguoiLap, CHU.sdt, CHU.lyDoTrong, CHU.lyDoHuy, CHU.lyDoMoLai, CHU.tenTep]) {
      expect(bc, chu).toContain(chu);
    }
    expect(bc).toMatch(DAU_SO);
    const nk = JSON.stringify(await bo.db.nhatKy.findMany());
    expect(nk).not.toMatch(DAU_CHU);
    expect(nk).not.toMatch(DAU_SO);
    // Ý kiến trả lại đã bị xóa khi đơn vị gửi lại (đúng quy tắc), nhưng nó cũng chưa từng vào nhật ký.
    expect(nk).not.toContain('ykien');
    // Họ tên người xác nhận, người lập không vào nhật ký (chỉ tên đăng nhập và quyền).
    expect(nk).not.toMatch(/Cán bộ Phòng 2|Cán bộ thứ hai|Người lập/);
  });

  it('API xem nhật ký của quản trị cũng không trả chữ, số liệu, mật khẩu, token nào', async () => {
    const { ds, tho } = await docHetApi();
    expect(ds.length).toBe(await bo.db.nhatKy.count());
    expect(tho).not.toMatch(DAU_CHU);
    expect(tho).not.toMatch(DAU_SO);
    expect(biMat).toHaveLength(18);
    for (const b of biMat) expect(tho.includes(b), 'bí mật trong API nhật ký').toBe(false);
    const nk = JSON.stringify(await bo.db.nhatKy.findMany());
    for (const b of biMat) expect(nk.includes(b), 'bí mật trong bảng nhật ký').toBe(false);
    expect(nk).not.toMatch(/\$argon2|\$scrypt|\$2[aby]\$/);
  });

  it('API: tên hành động tiếng Việt, lọc theo từng mã của đợt 3 và theo người làm; chỉ quản trị đọc được', async () => {
    const mong: Record<string, number> = { 'bao_cao.gui': 3, 'bao_cao.xac_nhan': 3, 'bao_cao.tra_lai': 1, 'bao_cao.huy_xac_nhan': 1, 'ky.tao': 1, 'ky.mo': 1, 'ky.khoa': 1, 'ky.mo_lai': 1, 'ky.sua_han': 1 };
    for (const ma of MA_DOT_3) {
      const { ds } = await docHetApi(`&hanhDong=${ma}`);
      expect(ds.length, ma).toBe(mong[ma]);
      for (const m of ds) {
        expect([m.hanhDong, m.hanhDongTen], ma).toEqual([ma, TEN_HANH_DONG[ma]]);
        expect(Object.keys(m).sort()).toEqual(['chiTiet', 'doiTuong', 'hanhDong', 'hanhDongTen', 'id', 'ip', 'quyen', 'tenDangNhap', 'thoiDiem']);
      }
    }
    // Mới nhất trước: cán bộ thứ hai chỉ đăng nhập rồi xác nhận một báo cáo.
    expect((await docHetApi('&tenDangNhap=bnc_thamdinh_mau2')).ds.map((m) => m.hanhDong)).toEqual(['bao_cao.xac_nhan', 'dang_nhap.thanh_cong']);
    expect((await docHetApi('&tuNgay=2027-04-25&denNgay=2027-04-25')).ds.map((m) => m.hanhDong)).toEqual(['ky.mo_lai', 'ky.khoa']);
    for (const k of [td, ld, a]) {
      const res = await k.get(NK);
      expect(res.status).toBe(403);
      expect(res.text).not.toMatch(/bao_cao\.|ky\./);
    }
    expect((await a.banSao().get(NK, { cookie: false })).status).toBe(401);
  });
});

describe('Dòng nhật ký của đợt 3 không sửa, không xóa được (đặc tả mục 12)', () => {
  it('không có tuyến ghi nào tới nhật ký; qua Prisma và SQL thô đều bị CSDL chặn; khóa kỳ, xóa báo cáo cũng không làm mất dòng', async () => {
    const truoc = JSON.stringify(await dongDot3());
    const mot = (await dongDot3())[0]!;
    for (const pt of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      for (const url of [NK, `${NK}/${mot.id}`, `${NK}?hanhDong=ky.mo`]) {
        const res = await qt.goi(pt, url, { body: { hanhDong: 'ky.mo' } });
        expect([400, 404, 405], `${pt} ${url}`).toContain(res.status);
      }
    }
    await expect(bo.db.nhatKy.update({ where: { id: mot.id }, data: { tenDangNhap: 'nguoi_khac' } })).rejects.toThrow();
    await expect(bo.db.nhatKy.updateMany({ where: { hanhDong: 'bao_cao.xac_nhan' }, data: { chiTiet: {} } })).rejects.toThrow();
    await expect(bo.db.nhatKy.delete({ where: { id: mot.id } })).rejects.toThrow();
    await expect(bo.db.nhatKy.deleteMany({ where: { hanhDong: { in: [...MA_DOT_3] } } })).rejects.toThrow();
    await expect(bo.db.$executeRawUnsafe(`DELETE FROM nhat_ky WHERE "hanhDong" LIKE 'ky.%'`)).rejects.toThrow();
    await expect(bo.db.$executeRawUnsafe(`UPDATE nhat_ky SET "chiTiet" = '{}' WHERE "hanhDong" = 'bao_cao.gui'`)).rejects.toThrow();
    expect(JSON.stringify(await dongDot3())).toBe(truoc);
    // Nhật ký không có khóa ngoại tới báo cáo hay kỳ: xóa thẳng báo cáo của đơn vị của Ban trong CSDL, dòng vẫn còn.
    await bo.db.soLieu.deleteMany({ where: { baoCaoKyId: idBan } });
    await bo.db.ketQuaViec.deleteMany({ where: { baoCaoKyId: idBan } });
    await bo.db.baoCaoKy.delete({ where: { id: idBan } });
    expect(JSON.stringify(await dongDot3())).toBe(truoc);
  });
});
