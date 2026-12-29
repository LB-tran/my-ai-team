// Dữ liệu mẫu (ARCHITECTURE.md mục 6.8, 11, 17.3.13; đặc tả mục 14): nạp, cờ coDuLieuMau, từ chối khi có đơn vị thật,
// xóa bằng cụm từ xác nhận, xóa không đụng dữ liệu thật và nhật ký.
//
// Số đơn vị và số tài khoản mẫu ở các test nạp, xóa lấy từ CHÍNH các tệp trong mocks/ (SO_DON_VI, SO_TAI_KHOAN), để thêm bớt
// đơn vị mẫu không làm hỏng chúng. Con số theo quy định (23 đơn vị từ đợt 2; đúng 6 tài khoản đơn vị in mật khẩu) ghi cứng
// ở nhóm "Nội dung thư mục mocks/": đổi mocks/ mà lệch quy định thì nhóm đó hỏng.
import { readdirSync } from 'node:fs';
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
/** Lấy từ mocks/ trong beforeAll. */
let SO_DON_VI: number;
let SO_TAI_KHOAN: number;

/** QUY ĐỊNH, ghi cứng có chủ ý (ARCHITECTURE.md mục 11 và phần bổ sung của 17.3.13): đúng sáu tài khoản đơn vị in mật khẩu. */
const DON_VI_IN_MAT_KHAU = ['coquan_maua', 'coquan_maud', 'coquan_maue', 'phuong_mau01', 'so_maua', 'xa_mau01'];
/** Tài khoản thử được in mật khẩu khi nạp: sáu tài khoản đơn vị trên và hai tài khoản của Ban. */
const TAI_KHOAN_THU = ['canbo_mau1', ...DON_VI_IN_MAT_KHAU, 'lanhdao_mau1'].sort();
const docMocks = async () => ({ donVi: donViMau as unknown, taiKhoanBan: banMau as unknown });

beforeAll(async () => {
  donViMau = JSON.parse(await readFile(path.join(GOC, 'mocks', 'don-vi-mau.json'), 'utf8')) as DonViMau[];
  banMau = JSON.parse(await readFile(path.join(GOC, 'mocks', 'tai-khoan-ban-mau.json'), 'utf8')) as TaiKhoanBanMau[];
  SO_DON_VI = donViMau.length;
  SO_TAI_KHOAN = donViMau.length + banMau.length;
});

describe('Nội dung thư mục mocks/ (mục 11, 17.3.13)', () => {
  it('đúng 23 đơn vị mẫu: 12 xã, phường; 5 sở, ngành; 6 cơ quan có việc riêng; tên đều là tên mẫu; đúng 6 tài khoản đơn vị in mật khẩu', () => {
    expect(donViMau).toHaveLength(23);
    expect(donViMau.length + banMau.length).toBe(25);
    expect(donViMau.filter((d) => d.loai === 'Xã, phường')).toHaveLength(12);
    expect(donViMau.filter((d) => d.loai === 'Sở, ngành')).toHaveLength(5);
    expect(donViMau.filter((d) => d.loai === 'Cơ quan có việc riêng')).toHaveLength(6);
    for (const d of donViMau) {
      expect(d.ten).toMatch(/^(Xã|Phường|Sở|Cơ quan) Mẫu [0-9A-F]{1,2}$/);
      expect(d.tenDangNhap).toMatch(/^(xa|phuong|so|coquan)_mau[0-9a-f]{1,2}$/);
      expect(Object.keys(d).sort()).toEqual(['bieuSoRieng', 'inMatKhau', 'loai', 'mucViecRieng', 'ten', 'tenDangNhap']);
    }
    // Đúng các tên nêu ở mục 11 và 17.3.13, mỗi tên đi với đúng tên đăng nhập của nó.
    const so2 = (i: number): string => String(i + 1).padStart(2, '0');
    const chu = (n: number): string[] => Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
    const mongDoi = [
      ...Array.from({ length: 9 }, (_, i) => `Xã Mẫu ${so2(i)}|xa_mau${so2(i)}`),
      ...Array.from({ length: 3 }, (_, i) => `Phường Mẫu ${so2(i)}|phuong_mau${so2(i)}`),
      ...chu(5).map((c) => `Sở Mẫu ${c}|so_mau${c.toLowerCase()}`),
      ...chu(6).map((c) => `Cơ quan Mẫu ${c}|coquan_mau${c.toLowerCase()}`),
    ];
    expect(donViMau.map((d) => `${d.ten}|${d.tenDangNhap}`).sort()).toEqual(mongDoi.sort());
    // Quy định: đúng SÁU tài khoản đơn vị in mật khẩu (con số ghi cứng, không lấy từ tệp).
    expect(DON_VI_IN_MAT_KHAU).toHaveLength(6);
    expect(donViMau.filter((d) => d.inMatKhau)).toHaveLength(6);
    expect(donViMau.filter((d) => d.inMatKhau).map((d) => d.tenDangNhap).sort()).toEqual(DON_VI_IN_MAT_KHAU);
    const coQuan = donViMau.filter((d) => d.loai === 'Cơ quan có việc riêng').map((d) => [d.ten, d.mucViecRieng, d.bieuSoRieng]);
    expect(coQuan).toEqual([
      ['Cơ quan Mẫu A', 'IV.8', null],
      ['Cơ quan Mẫu B', 'IV.4', 'Công an'],
      ['Cơ quan Mẫu C', 'IV.13', null],
      ['Cơ quan Mẫu D', 'IV.3', null],
      ['Cơ quan Mẫu E', 'IV.7 và IV.1', null],
      ['Cơ quan Mẫu F', 'IV.12', null],
    ]);
    // Đơn vị không phải cơ quan có việc riêng thì không có mục việc riêng, biểu số riêng.
    for (const d of donViMau.filter((x) => x.loai !== 'Cơ quan có việc riêng')) expect([d.ten, d.mucViecRieng, d.bieuSoRieng]).toEqual([d.ten, null, null]);
  });

  it('hai tài khoản mẫu của Ban: một Thẩm định, một Lãnh đạo; không có tài khoản Quản trị mẫu', () => {
    expect(banMau).toEqual([
      { tenDangNhap: 'canbo_mau1', hoTen: 'Cán bộ Phòng 2 (mẫu)', quyen: 'THAM_DINH' },
      { tenDangNhap: 'lanhdao_mau1', hoTen: 'Lãnh đạo Ban (mẫu)', quyen: 'LANH_DAO' },
    ]);
  });

  it('mocks/ chỉ gồm sáu tệp đã biết; không có mật khẩu hay khóa bí mật nào trong mọi tệp văn bản của mocks/', async () => {
    // Danh sách ghi cứng có chủ ý: thêm tệp mới vào mocks/ thì phải rà nội dung rồi mới thêm tên vào đây.
    // tep-minh-hoa.pdf là tệp nhị phân duy nhất, được kiểm chặt ở tests/quet-tinh.test.ts.
    const tep = readdirSync(path.join(GOC, 'mocks')).sort();
    expect(tep).toEqual(['README.md', 'don-vi-mau.json', 'so-lieu-nen-mau.json', 'tai-khoan-ban-mau.json', 'tep-minh-hoa.pdf', 'viec-mau.json']);
    for (const ten of tep.filter((t) => !t.endsWith('.pdf'))) {
      const s = await readFile(path.join(GOC, 'mocks', ten), 'utf8');
      expect(s, ten).not.toMatch(/"(matKhau\w*|password|pass|secret|token)"\s*:/i);
      expect(s, ten).not.toMatch(/\$argon2/);
    }
  });

  it('tệp việc mẫu và số liệu nền mẫu (đợt 2) chỉ nhắc tới các đơn vị mẫu của don-vi-mau.json', async () => {
    const tenMau = new Set(donViMau.map((d) => d.ten));
    for (const ten of ['viec-mau.json', 'so-lieu-nen-mau.json']) {
      const ds = JSON.parse(await readFile(path.join(GOC, 'mocks', ten), 'utf8')) as { donVi?: unknown }[];
      expect(Array.isArray(ds), ten).toBe(true);
      expect(ds.length, ten).toBeGreaterThan(0);
      for (const [i, x] of ds.entries()) expect(tenMau.has(x.donVi as string), `${ten}, phần tử ${i}: ${String(x.donVi)}`).toBe(true);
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

  it('nạp: tạo đủ đơn vị mẫu và tài khoản mẫu theo mocks/, tất cả mang cờ laMau; in ra đúng 8 tài khoản thử (6 của đơn vị, 2 của Ban)', async () => {
    ket = await bo.dv.duLieuMau.nap(await docMocks());
    expect(ket.soDonViDaTao).toBe(SO_DON_VI);
    expect(ket.soTaiKhoanDaTao).toBe(SO_TAI_KHOAN);
    expect(ket.soDaCo).toBe(0);
    expect(ket.taiKhoanThu.map((t) => t.tenDangNhap).sort()).toEqual(TAI_KHOAN_THU);
    expect(ket.taiKhoanThu).toHaveLength(8);
    expect(new Set(ket.taiKhoanThu.map((t) => t.matKhauTam)).size).toBe(8);
    expect(await bo.db.donVi.count({ where: { laMau: true } })).toBe(SO_DON_VI);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true } })).toBe(SO_TAI_KHOAN);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true, quyen: 'QUAN_TRI' } })).toBe(0);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true, phaiDoiMatKhau: false } })).toBe(0);
    const b = await bo.db.donVi.findFirstOrThrow({ where: { ten: 'Cơ quan Mẫu B' } });
    expect(b).toMatchObject({ loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.4', bieuSoRieng: 'CONG_AN' });
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'du_lieu_mau.nap' } });
    expect(nk.chiTiet).toEqual({ nguon: 'may_chu', soDonVi: SO_DON_VI, soTaiKhoan: SO_TAI_KHOAN });
    expect(JSON.stringify(await bo.db.nhatKy.findMany())).not.toMatch(new RegExp(ket.taiKhoanThu.map((t) => t.matKhauTam).join('|')));
  });

  it('có dữ liệu mẫu: coDuLieuMau = true (kể cả với người chưa đăng nhập, để trang Đăng nhập hiện dải "Số liệu minh họa")', async () => {
    const res = await request(bo.app).get('/api/he-thong/trang-thai');
    expect(res.body).toEqual({ data: { coDuLieuMau: true } });
  });

  it('tám tài khoản thử đăng nhập được bằng mật khẩu in ra, đúng quyền, và bị buộc đổi mật khẩu', async () => {
    const quyen: Record<string, string> = { ...Object.fromEntries(DON_VI_IN_MAT_KHAU.map((t) => [t, 'DON_VI'])), canbo_mau1: 'THAM_DINH', lanhdao_mau1: 'LANH_DAO' };
    expect(Object.keys(quyen).sort()).toEqual(TAI_KHOAN_THU);
    expect(ket.taiKhoanThu).toHaveLength(8);
    for (const t of ket.taiKhoanThu) {
      const k = new Khach(bo.app);
      const res = await k.dangNhap(t.tenDangNhap, t.matKhauTam);
      expect(res.status, t.tenDangNhap).toBe(200);
      expect(res.body.data.toi).toMatchObject({ quyen: quyen[t.tenDangNhap], phaiDoiMatKhau: true, tenHienThi: t.tenHienThi });
    }
  });

  it('quản trị xem tình trạng: đúng số đơn vị mẫu, số tài khoản mẫu; trong danh sách các dòng mẫu mang laMau = true', async () => {
    qt = await vao(bo.app, 'quantri', mkQuanTri);
    const res = await qt.get('/api/quan-tri/du-lieu-mau');
    expect(res.body).toEqual({ data: { coDuLieuMau: true, soDonVi: SO_DON_VI, soTaiKhoan: SO_TAI_KHOAN } });
    const ds = await qt.get('/api/quan-tri/tai-khoan?pageSize=100');
    expect(SO_TAI_KHOAN + 1).toBeLessThanOrEqual(100); // một trang 100 dòng chứa đủ
    expect((ds.body.data as { laMau: boolean; tenDangNhap: string }[]).filter((t) => t.laMau)).toHaveLength(SO_TAI_KHOAN);
    expect((ds.body.data as { laMau: boolean; tenDangNhap: string }[]).find((t) => t.tenDangNhap === 'quantri')!.laMau).toBe(false);
  });

  it('nạp lại: không tạo trùng, không đổi mật khẩu đã có, không in lại mật khẩu, không ghi thêm nhật ký', async () => {
    const bamTruoc = await bo.db.taiKhoan.findMany({ where: { laMau: true }, select: { id: true, matKhauBam: true }, orderBy: { id: 'asc' } });
    const nkTruoc = await bo.db.nhatKy.count({ where: { hanhDong: 'du_lieu_mau.nap' } });
    const lai = await bo.dv.duLieuMau.nap(await docMocks());
    // Từ đợt 2 kết quả có thêm số việc và số liệu nền đã nạp (mục 17.3.13). Ở đây chỉ nạp đơn vị và tài khoản nên cả hai là 0;
    // nạp đủ việc, minh chứng, tệp, số liệu nền mẫu được thử ở tests/dot2-du-lieu-mau.test.ts.
    expect(lai).toEqual({ soDonViDaTao: 0, soTaiKhoanDaTao: 0, soViecDaNap: 0, soSoLieuNenDaNap: 0, soDaCo: SO_TAI_KHOAN, taiKhoanThu: [] });
    expect(await bo.db.donVi.count()).toBe(SO_DON_VI);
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
      expect(ket.soDonViDaTao).toBe(SO_DON_VI);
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
    expect(res.body).toEqual({ data: { soDonViDaXoa: SO_DON_VI, soTaiKhoanDaXoa: SO_TAI_KHOAN } });

    expect(await bo.db.donVi.count({ where: { laMau: true } })).toBe(0);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true } })).toBe(0);
    expect(await bo.db.donVi.findMany({ where: { laMau: false }, orderBy: { id: 'asc' } })).toEqual(thatTruoc.donVi);
    expect(await bo.db.taiKhoan.findMany({ where: { laMau: false }, orderBy: { id: 'asc' } })).toEqual(thatTruoc.taiKhoan);
    expect(await bo.db.donVi.count()).toBe(2);

    // Nhật ký: mọi dòng cũ còn nguyên, thêm đúng một dòng "xóa dữ liệu mẫu".
    const nhatKySau = await bo.db.nhatKy.findMany({ orderBy: { id: 'asc' } });
    expect(nhatKySau.slice(0, nhatKyTruoc.length)).toEqual(nhatKyTruoc);
    expect(nhatKySau).toHaveLength(nhatKyTruoc.length + 1);
    expect(nhatKySau.at(-1)).toMatchObject({ hanhDong: 'du_lieu_mau.xoa', tenDangNhap: 'quantri', chiTiet: { soDonViDaXoa: SO_DON_VI, soTaiKhoanDaXoa: SO_TAI_KHOAN } });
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
