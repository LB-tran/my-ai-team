// Dữ liệu mẫu (ARCHITECTURE.md mục 6.8, 11; đặc tả mục 14): nạp, cờ coDuLieuMau, từ chối khi có đơn vị thật,
// xóa bằng cụm từ xác nhận, xóa không đụng dữ liệu thật và nhật ký.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { KetQuaNapMau } from '@/services/du-lieu-mau-service';
import { dungDanCu, matKhauMoi, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const XOA = '/api/quan-tri/du-lieu-mau/xoa';

interface DonViMau {
  ten: string;
  loai: string;
  mucViecRieng: string | null;
  bieuSoRieng: string | null;
  tenDangNhap: string;
  inMatKhau: boolean;
}
interface TaiKhoanBanMau {
  tenDangNhap: string;
  hoTen: string;
  quyen: string;
}

let donViMau: DonViMau[];
let banMau: TaiKhoanBanMau[];
const docMocks = async () => ({ donVi: donViMau as unknown, taiKhoanBan: banMau as unknown });

beforeAll(async () => {
  donViMau = JSON.parse(await readFile(path.join(GOC, 'mocks', 'don-vi-mau.json'), 'utf8')) as DonViMau[];
  banMau = JSON.parse(await readFile(path.join(GOC, 'mocks', 'tai-khoan-ban-mau.json'), 'utf8')) as TaiKhoanBanMau[];
});

describe('Nội dung thư mục mocks/ (mục 11)', () => {
  it('đúng 20 đơn vị mẫu: 12 xã, phường; 5 sở, ngành; 3 cơ quan có việc riêng; tên đều là tên mẫu', () => {
    expect(donViMau).toHaveLength(20);
    expect(donViMau.filter((d) => d.loai === 'Xã, phường')).toHaveLength(12);
    expect(donViMau.filter((d) => d.loai === 'Sở, ngành')).toHaveLength(5);
    expect(donViMau.filter((d) => d.loai === 'Cơ quan có việc riêng')).toHaveLength(3);
    for (const d of donViMau) {
      expect(d.ten).toMatch(/^(Xã|Phường|Sở|Cơ quan) Mẫu [0-9A-E]{1,2}$/);
      expect(d.tenDangNhap).toMatch(/^(xa|phuong|so|coquan)_mau[0-9a-e]{1,2}$/);
      expect(Object.keys(d).sort()).toEqual(['bieuSoRieng', 'inMatKhau', 'loai', 'mucViecRieng', 'ten', 'tenDangNhap']);
    }
    expect(donViMau.filter((d) => d.inMatKhau).map((d) => d.tenDangNhap).sort()).toEqual(['coquan_maua', 'phuong_mau01', 'so_maua', 'xa_mau01']);
    const coQuan = donViMau.filter((d) => d.loai === 'Cơ quan có việc riêng').map((d) => [d.ten, d.mucViecRieng, d.bieuSoRieng]);
    expect(coQuan).toEqual([['Cơ quan Mẫu A', 'IV.8', null], ['Cơ quan Mẫu B', 'IV.4', 'Công an'], ['Cơ quan Mẫu C', 'IV.13', null]]);
  });

  it('hai tài khoản mẫu của Ban: một Thẩm định, một Lãnh đạo; không có tài khoản Quản trị mẫu', () => {
    expect(banMau).toEqual([
      { tenDangNhap: 'canbo_mau1', hoTen: 'Cán bộ Phòng 2 (mẫu)', quyen: 'THAM_DINH' },
      { tenDangNhap: 'lanhdao_mau1', hoTen: 'Lãnh đạo Ban (mẫu)', quyen: 'LANH_DAO' },
    ]);
  });

  it('không có mật khẩu hay khóa bí mật nào trong mocks/', async () => {
    for (const ten of ['don-vi-mau.json', 'tai-khoan-ban-mau.json', 'README.md']) {
      const s = await readFile(path.join(GOC, 'mocks', ten), 'utf8');
      expect(s, ten).not.toMatch(/"(matKhau\w*|password|pass|secret|token)"\s*:/i);
      expect(s, ten).not.toMatch(/\$argon2/);
    }
  });
});

describe('Nạp dữ liệu mẫu', () => {
  let bo: BoThu;
  let qt: Khach;
  let ket: KetQuaNapMau;
  const mkQuanTri = matKhauMoi();
  beforeAll(async () => {
    bo = await dungUngDung();
    await bo.dv.taiKhoan.taoQuanTriBanDau(mkQuanTri);
  });
  afterAll(() => bo.dong());

  it('CSDL trống: coDuLieuMau = false; người chưa đăng nhập chỉ biết đúng một cờ đúng/sai', async () => {
    const res = await request(bo.app).get('/api/he-thong/trang-thai');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { coDuLieuMau: false } });
  });

  it('nạp: tạo 20 đơn vị mẫu và 22 tài khoản mẫu, tất cả mang cờ laMau; in ra đúng 6 tài khoản thử', async () => {
    ket = await bo.dv.duLieuMau.nap(await docMocks());
    expect(ket.soDonViDaTao).toBe(20);
    expect(ket.soTaiKhoanDaTao).toBe(22);
    expect(ket.soDaCo).toBe(0);
    expect(ket.taiKhoanThu.map((t) => t.tenDangNhap).sort()).toEqual(['canbo_mau1', 'coquan_maua', 'lanhdao_mau1', 'phuong_mau01', 'so_maua', 'xa_mau01']);
    expect(new Set(ket.taiKhoanThu.map((t) => t.matKhauTam)).size).toBe(6);
    expect(await bo.db.donVi.count({ where: { laMau: true } })).toBe(20);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true } })).toBe(22);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true, quyen: 'QUAN_TRI' } })).toBe(0);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true, phaiDoiMatKhau: false } })).toBe(0);
    const b = await bo.db.donVi.findFirstOrThrow({ where: { ten: 'Cơ quan Mẫu B' } });
    expect(b).toMatchObject({ loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.4', bieuSoRieng: 'CONG_AN' });
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'du_lieu_mau.nap' } });
    expect(nk.chiTiet).toEqual({ nguon: 'may_chu', soDonVi: 20, soTaiKhoan: 22 });
    expect(JSON.stringify(await bo.db.nhatKy.findMany())).not.toMatch(new RegExp(ket.taiKhoanThu.map((t) => t.matKhauTam).join('|')));
  });

  it('có dữ liệu mẫu: coDuLieuMau = true (kể cả với người chưa đăng nhập, để trang Đăng nhập hiện dải "Số liệu minh họa")', async () => {
    const res = await request(bo.app).get('/api/he-thong/trang-thai');
    expect(res.body).toEqual({ data: { coDuLieuMau: true } });
  });

  it('sáu tài khoản thử đăng nhập được bằng mật khẩu in ra, đúng quyền, và bị buộc đổi mật khẩu', async () => {
    const quyen: Record<string, string> = { xa_mau01: 'DON_VI', phuong_mau01: 'DON_VI', so_maua: 'DON_VI', coquan_maua: 'DON_VI', canbo_mau1: 'THAM_DINH', lanhdao_mau1: 'LANH_DAO' };
    for (const t of ket.taiKhoanThu) {
      const k = new Khach(bo.app);
      const res = await k.dangNhap(t.tenDangNhap, t.matKhauTam);
      expect(res.status, t.tenDangNhap).toBe(200);
      expect(res.body.data.toi).toMatchObject({ quyen: quyen[t.tenDangNhap], phaiDoiMatKhau: true, tenHienThi: t.tenHienThi });
    }
  });

  it('quản trị xem tình trạng: 20 đơn vị, 22 tài khoản; trong danh sách các dòng mẫu mang laMau = true', async () => {
    qt = await vao(bo.app, 'quantri', mkQuanTri);
    const res = await qt.get('/api/quan-tri/du-lieu-mau');
    expect(res.body).toEqual({ data: { coDuLieuMau: true, soDonVi: 20, soTaiKhoan: 22 } });
    const ds = await qt.get('/api/quan-tri/tai-khoan?pageSize=100');
    expect((ds.body.data as { laMau: boolean; tenDangNhap: string }[]).filter((t) => t.laMau)).toHaveLength(22);
    expect((ds.body.data as { laMau: boolean; tenDangNhap: string }[]).find((t) => t.tenDangNhap === 'quantri')!.laMau).toBe(false);
  });

  it('nạp lại: không tạo trùng, không đổi mật khẩu đã có, không in lại mật khẩu, không ghi thêm nhật ký', async () => {
    const bamTruoc = await bo.db.taiKhoan.findMany({ where: { laMau: true }, select: { id: true, matKhauBam: true }, orderBy: { id: 'asc' } });
    const nkTruoc = await bo.db.nhatKy.count({ where: { hanhDong: 'du_lieu_mau.nap' } });
    const lai = await bo.dv.duLieuMau.nap(await docMocks());
    expect(lai).toEqual({ soDonViDaTao: 0, soTaiKhoanDaTao: 0, soDaCo: 22, taiKhoanThu: [] });
    expect(await bo.db.donVi.count()).toBe(20);
    expect(await bo.db.taiKhoan.findMany({ where: { laMau: true }, select: { id: true, matKhauBam: true }, orderBy: { id: 'asc' } })).toEqual(bamTruoc);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'du_lieu_mau.nap' } })).toBe(nkTruoc);
  });

  it('tệp mẫu sai cấu trúc (thừa trường mật khẩu, quyền Quản trị, tên đăng nhập xấu) → từ chối, không nạp gì', async () => {
    const rieng = await dungUngDung();
    try {
      const xau: [unknown, unknown][] = [
        [[{ ...donViMau[0], matKhau: 'x' }], banMau],
        [donViMau, [{ tenDangNhap: 'quantri_mau', hoTen: 'Quản trị mẫu', quyen: 'QUAN_TRI' }]],
        [donViMau, [{ tenDangNhap: 'Tên Xấu', hoTen: 'Cán bộ mẫu', quyen: 'THAM_DINH' }]],
        [[{ ...donViMau[0], tenDangNhap: 'Tên Xấu' }], banMau],
        [[{ ...donViMau[0], loai: 'Loại lạ' }], banMau],
        [[donViMau[0], donViMau[0]], banMau],
        ['không phải mảng', banMau],
        [donViMau, null],
      ];
      for (const [donVi, taiKhoanBan] of xau) {
        await expect(rieng.dv.duLieuMau.nap({ donVi, taiKhoanBan })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
      }
      expect(await rieng.db.donVi.count()).toBe(0);
      expect(await rieng.db.taiKhoan.count()).toBe(0);
    } finally {
      await rieng.dong();
    }
  });
});

describe('Từ chối nạp khi đã có đơn vị thật', () => {
  it('có một đơn vị thật → INVALID_STATE, không tạo gì; thêm vanNap (lệnh --van-nap) thì mới nạp', async () => {
    const bo = await dungUngDung();
    try {
      await dungDanCu(bo);
      const truoc = { donVi: await bo.db.donVi.count(), taiKhoan: await bo.db.taiKhoan.count(), nhatKy: await bo.db.nhatKy.count() };
      await expect(bo.dv.duLieuMau.nap(await docMocks())).rejects.toMatchObject({ code: 'INVALID_STATE', message: 'Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử.' });
      expect({ donVi: await bo.db.donVi.count(), taiKhoan: await bo.db.taiKhoan.count(), nhatKy: await bo.db.nhatKy.count() }).toEqual(truoc);
      expect((await request(bo.app).get('/api/he-thong/trang-thai')).body.data.coDuLieuMau).toBe(false);

      const ket = await bo.dv.duLieuMau.nap(await docMocks(), { vanNap: true });
      expect(ket.soDonViDaTao).toBe(20);
      expect(await bo.db.donVi.count({ where: { laMau: false } })).toBe(2);
    } finally {
      await bo.dong();
    }
  });

  it('tên đăng nhập mẫu của Ban đang thuộc một tài khoản THẬT → CONFLICT, không nạp gì, không đụng tài khoản thật', async () => {
    const bo = await dungUngDung();
    try {
      const that = await taoTaiKhoan(bo.db, { tenDangNhap: 'canbo_mau1', quyen: 'QUAN_TRI' });
      await expect(bo.dv.duLieuMau.nap(await docMocks())).rejects.toMatchObject({ code: 'CONFLICT' });
      expect(await bo.db.donVi.count()).toBe(0);
      expect(await bo.db.taiKhoan.count()).toBe(1);
      expect((await new Khach(bo.app).dangNhap(that.tenDangNhap, that.matKhau)).status).toBe(200);
    } finally {
      await bo.dong();
    }
  });

  it('tên đơn vị mẫu trùng một đơn vị THẬT đã có tài khoản khác → lỗi, không nạp gì, đơn vị thật không bị gắn cờ mẫu', async () => {
    const bo = await dungUngDung();
    try {
      const that = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu 01', 'dux_that01');
      await expect(bo.dv.duLieuMau.nap(await docMocks(), { vanNap: true })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
      expect(await bo.db.donVi.count()).toBe(1);
      expect((await bo.db.donVi.findUniqueOrThrow({ where: { id: that.donViId! } })).laMau).toBe(false);
    } finally {
      await bo.dong();
    }
  });
});

describe('Xóa dữ liệu mẫu', () => {
  let bo: BoThu;
  let qt: Khach;
  let thuMau: KetQuaNapMau['taiKhoanThu'];
  let that: Awaited<ReturnType<typeof dungDanCu>>;
  beforeAll(async () => {
    bo = await dungUngDung();
    that = await dungDanCu(bo);
    thuMau = (await bo.dv.duLieuMau.nap(await docMocks(), { vanNap: true })).taiKhoanThu;
    qt = await vao(bo.app, that.quanTri.tenDangNhap, that.quanTri.matKhau);
  });
  afterAll(() => bo.dong());

  it('cụm từ xác nhận sai, thiếu, sai kiểu, thừa khóa → 400, không xóa gì', async () => {
    const truoc = await bo.db.donVi.count({ where: { laMau: true } });
    const xau: unknown[] = [
      { xacNhan: '' }, { xacNhan: 'XOA' }, { xacNhan: 'XOA DU LIEU' }, { xacNhan: 'XÓA DỮ LIỆU MẪU' }, { xacNhan: 'XOA  DU LIEU MAU' }, { xacNhan: 'XOA_DU_LIEU_MAU' },
      { xacNhan: 'XOA DU LIEU MAU!' }, {}, { xacNhan: true }, { xacNhan: ['XOA DU LIEU MAU'] }, { xacNhan: 'XOA DU LIEU MAU', tatCa: true }, { xacNhan: 'x'.repeat(101) }, { xacnhan: 'XOA DU LIEU MAU' },
    ];
    for (const than of xau) {
      const res = await qt.post(XOA, than);
      expect(res.status, JSON.stringify(than)).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
    const sai = await qt.post(XOA, { xacNhan: 'XOA' });
    expect(cauLoi(sai)).toBe('Cụm từ xác nhận chưa đúng. Gõ lại đúng cụm: XOA DU LIEU MAU');
    expect(sai.body.error.details).toEqual([{ path: 'xacNhan', message: 'Cụm từ xác nhận chưa đúng. Gõ lại đúng cụm: XOA DU LIEU MAU' }]);
    expect(await bo.db.donVi.count({ where: { laMau: true } })).toBe(truoc);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'du_lieu_mau.xoa' } })).toBe(0);
  });

  it('đúng cụm từ (không phân biệt hoa thường, bỏ khoảng trắng đầu cuối): xóa hết dữ liệu mẫu, KHÔNG đụng dữ liệu thật và nhật ký', async () => {
    // Một tài khoản mẫu đang đăng nhập; một tài khoản thật đang đăng nhập.
    const t = thuMau.find((x) => x.tenDangNhap === 'xa_mau01')!;
    const phienMau = await vao(bo.app, t.tenDangNhap, t.matKhauTam);
    const phienThat = await vao(bo.app, that.donViA.tenDangNhap, that.donViA.matKhau);
    const nhatKyTruoc = await bo.db.nhatKy.findMany({ orderBy: { id: 'asc' } });
    const thatTruoc = {
      donVi: await bo.db.donVi.findMany({ where: { laMau: false }, orderBy: { id: 'asc' } }),
      taiKhoan: await bo.db.taiKhoan.findMany({ where: { laMau: false }, orderBy: { id: 'asc' } }),
    };

    const res = await qt.post(XOA, { xacNhan: '  xoa du lieu mau ' });
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toEqual({ data: { soDonViDaXoa: 20, soTaiKhoanDaXoa: 22 } });

    expect(await bo.db.donVi.count({ where: { laMau: true } })).toBe(0);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true } })).toBe(0);
    expect(await bo.db.donVi.findMany({ where: { laMau: false }, orderBy: { id: 'asc' } })).toEqual(thatTruoc.donVi);
    expect(await bo.db.taiKhoan.findMany({ where: { laMau: false }, orderBy: { id: 'asc' } })).toEqual(thatTruoc.taiKhoan);
    expect(await bo.db.donVi.count()).toBe(2);

    // Nhật ký: mọi dòng cũ còn nguyên, thêm đúng một dòng "xóa dữ liệu mẫu".
    const nhatKySau = await bo.db.nhatKy.findMany({ orderBy: { id: 'asc' } });
    expect(nhatKySau.slice(0, nhatKyTruoc.length)).toEqual(nhatKyTruoc);
    expect(nhatKySau).toHaveLength(nhatKyTruoc.length + 1);
    expect(nhatKySau.at(-1)).toMatchObject({ hanhDong: 'du_lieu_mau.xoa', tenDangNhap: 'quantri', chiTiet: { soDonViDaXoa: 20, soTaiKhoanDaXoa: 22 } });
    expect(nhatKySau.some((n) => n.tenDangNhap === 'xa_mau01')).toBe(true);

    // Phiên của tài khoản mẫu chết; phiên của tài khoản thật còn.
    expect((await phienMau.get('/api/auth/me')).status).toBe(401);
    expect((await phienThat.get('/api/auth/me')).status).toBe(200);
    expect((await qt.get('/api/auth/me')).status).toBe(200);
    expect((await new Khach(bo.app).dangNhap(t.tenDangNhap, t.matKhauTam)).status).toBe(401);
    expect((await request(bo.app).get('/api/he-thong/trang-thai')).body).toEqual({ data: { coDuLieuMau: false } });
    expect((await qt.get('/api/quan-tri/du-lieu-mau')).body).toEqual({ data: { coDuLieuMau: false, soDonVi: 0, soTaiKhoan: 0 } });
  });

  it('xóa lần nữa khi không còn dữ liệu mẫu: 200, số xóa bằng 0, dữ liệu thật vẫn nguyên', async () => {
    const res = await qt.post(XOA, { xacNhan: 'XOA DU LIEU MAU' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { soDonViDaXoa: 0, soTaiKhoanDaXoa: 0 } });
    expect(await bo.db.donVi.count()).toBe(2);
    expect(await bo.db.taiKhoan.count()).toBe(5);
  });

  it('mã số của tài khoản mẫu đã xóa không được cấp lại cho tài khoản mới (nhật ký cũ không trỏ nhầm người)', async () => {
    const res = await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_sau_khi_xoa', hoTen: 'Cán bộ mẫu', quyen: 'LANH_DAO' });
    expect(res.status).toBe(201);
    const idMau = (await bo.db.nhatKy.findMany({ where: { tenDangNhap: 'xa_mau01', taiKhoanId: { not: null } }, select: { taiKhoanId: true } })).map((n) => n.taiKhoanId);
    expect(idMau.length).toBeGreaterThan(0);
    expect(idMau).not.toContain(res.body.data.taiKhoan.id);
    expect(res.body.data.taiKhoan.id).toBeGreaterThan(Math.max(...(idMau as number[])));
  });
});
