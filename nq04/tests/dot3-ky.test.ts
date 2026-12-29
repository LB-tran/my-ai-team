// Đợt 3, kỳ báo cáo (ARCHITECTURE.md mục 18.3.1, 18.4, 18.5, 18.8; đặc tả mục 4, 12): tạo kỳ, hạn nộp phải sau ngày cuối quý,
// chuyển trạng thái không có đường tắt, mở lại bắt buộc lý do, kỳ đã khóa thì không ai ghi được gì thuộc kỳ đó
// (kể cả kỳ số liệu nền), đơn vị không thấy kỳ chưa mở và không thấy lý do mở lại, nhật ký ky.* không chép lý do.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { BaoCaoQuy, BaoCaoQuyTomTat, KyBaoCao, SoLieuNen } from '@/core/kieu';
import { BUOC_KY, cauKyKhongMo, laNamKy, laQuy, loiHanNop, ngayCuaQuy, quyLienTruoc } from '@/core/ky';
import { doi, guiSoLieuNen, laySoLieuNen, luuSoLieuNen, pdfMau } from './helpers/dot-2';
import {
  datNenDaXacNhan,
  datNgayNghiepVu,
  dienDu,
  dienVaGui,
  dsKy,
  ganTepBaoCao,
  guiBaoCao,
  guiVaXacNhan,
  huyXacNhanBaoCao,
  khoaKy,
  khoiTaoDot3,
  layBaoCao,
  luuBaoCao,
  moKy,
  moLaiKy,
  traLaiBaoCao,
  veNgayThat,
  xacNhanBaoCao,
  xemBaoCao,
  xoaTepBaoCao,
} from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

describe('Hàm thuần của kỳ (src/core/ky.ts)', () => {
  it('ngày đầu, ngày cuối quý và hạn nộp mặc định: ngày 10 của tháng sau quý; quý IV sang năm sau (đặc tả mục 4)', () => {
    expect(ngayCuaQuy(2027, 1)).toEqual({ tuNgay: '2027-01-01', denNgay: '2027-03-31', hanNop: '2027-04-10' });
    expect(ngayCuaQuy(2027, 2)).toEqual({ tuNgay: '2027-04-01', denNgay: '2027-06-30', hanNop: '2027-07-10' });
    expect(ngayCuaQuy(2027, 3)).toEqual({ tuNgay: '2027-07-01', denNgay: '2027-09-30', hanNop: '2027-10-10' });
    expect(ngayCuaQuy(2027, 4)).toEqual({ tuNgay: '2027-10-01', denNgay: '2027-12-31', hanNop: '2028-01-10' });
    expect(ngayCuaQuy(2100, 4).hanNop).toBe('2101-01-10');
  });

  it('hạn nộp phải SAU ngày cuối kỳ: đúng ngày cuối kỳ cũng bị từ chối; ngày không có thật bị từ chối', () => {
    expect(loiHanNop('2027-04-01', '2027-03-31')).toBeNull();
    expect(loiHanNop('2027-03-31', '2027-03-31')).toBe('Hạn nộp phải sau ngày cuối kỳ 31/03/2027.');
    expect(loiHanNop('2027-03-30', '2027-03-31')).toBe('Hạn nộp phải sau ngày cuối kỳ 31/03/2027.');
    expect(loiHanNop('2026-12-31', '2027-03-31')).not.toBeNull();
    for (const sai of ['2027-02-30', '2027-13-01', '10/04/2027', '', '2027-4-10', null, undefined, 20270410, ['2027-04-10']]) {
      expect(loiHanNop(sai, '2027-03-31'), JSON.stringify(sai)).not.toBeNull();
    }
  });

  it('năm 2027 đến 2100, quý 1 đến 4, chỉ nhận số nguyên', () => {
    expect([2026, 2027, 2100, 2101, 2027.5, '2027', null].map(laNamKy)).toEqual([false, true, true, false, false, false, false]);
    expect([0, 1, 4, 5, 1.5, '1', -1].map(laQuy)).toEqual([false, true, true, false, false, false, false]);
  });

  it('chỉ có đúng ba bước chuyển: chưa mở → đang mở → đã khóa → đang mở; không bước nào quay về "chưa mở"', () => {
    expect(Object.entries(BUOC_KY).map(([b, v]) => `${b}: ${v.tu} → ${v.den}`)).toEqual([
      'mo: CHUA_MO → DANG_MO',
      'khoa: DANG_MO → DA_KHOA',
      'mo_lai: DA_KHOA → DANG_MO',
    ]);
    expect(Object.values(BUOC_KY).some((v) => (v.den as string) === 'CHUA_MO')).toBe(false);
    expect(cauKyKhongMo({ trangThai: 'DANG_MO' })).toBeNull();
    expect(cauKyKhongMo({ trangThai: 'DA_KHOA' })).toBe('Kỳ này đã khóa.');
    expect(cauKyKhongMo({ trangThai: 'CHUA_MO' })).toBe('Kỳ này chưa mở.');
  });

  it('"quý liền trước" bỏ qua kỳ chưa mở và kỳ số liệu nền; kỳ đã khóa vẫn tính', () => {
    const ky = (loai: 'QUY' | 'SO_LIEU_NEN', denNgay: string, trangThai: KyBaoCao['trangThai']) => ({ loai, denNgay, trangThai });
    const ds = [
      ky('SO_LIEU_NEN', '2026-12-31', 'DANG_MO'),
      ky('QUY', '2027-03-31', 'DA_KHOA'),
      ky('QUY', '2027-06-30', 'CHUA_MO'),
      ky('QUY', '2027-09-30', 'DANG_MO'),
    ];
    expect(quyLienTruoc({ denNgay: '2027-09-30' }, ds)?.denNgay).toBe('2027-03-31');
    expect(quyLienTruoc({ denNgay: '2027-12-31' }, ds)?.denNgay).toBe('2027-09-30');
    expect(quyLienTruoc({ denNgay: '2027-03-31' }, ds)).toBeNull();
  });
});

// ---------- Qua API thật ----------

let bo: BoThu;
let danCu: DanCu;
let ky: KyDot3;
let qt: Khach;
let td: Khach;
let ld: Khach;
let a: Khach;
let soDv = 0;

async function donViMoi(them: Parameters<typeof taoDonViCoTaiKhoan>[3] = {}) {
  const n = ++soDv;
  const tk = await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu kỳ ${n}`, `dux_ky${n}`, them);
  return { tk, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau) };
}
const taoKy = (than: unknown) => qt.post('/api/quan-tri/ky', than);
const suaHan = (id: number, than: unknown) => qt.goi('PUT', `/api/quan-tri/ky/${id}`, { body: than });
const docKy = async (id: number) => bo.db.kyBaoCao.findUniqueOrThrow({ where: { id } });
const nhatKyKy = async (id: number) =>
  (await bo.db.nhatKy.findMany({ where: { doiTuong: `ky:${id}` }, orderBy: { id: 'asc' } })).map((n) => ({
    hanhDong: n.hanhDong,
    tenDangNhap: n.tenDangNhap,
    quyen: n.quyen,
    chiTiet: n.chiTiet as Record<string, unknown>,
  }));
/** Mọi thứ thuộc phần nghiệp vụ, để so trước và sau một loạt lệnh phải bị từ chối. */
async function anhChup(): Promise<string> {
  const tho = {
    baoCao: await bo.db.baoCaoKy.findMany({ orderBy: { id: 'asc' } }),
    soLieu: await bo.db.soLieu.findMany({ orderBy: { id: 'asc' } }),
    ketQua: await bo.db.ketQuaViec.findMany({ orderBy: { id: 'asc' } }),
    tep: await bo.db.tep.findMany({ orderBy: { id: 'asc' } }),
    nen: await bo.db.soLieuNen.findMany({ orderBy: { id: 'asc' } }),
    nhatKy: await bo.db.nhatKy.count({ where: { hanhDong: { notIn: ['dang_nhap.thanh_cong'] } } }),
  };
  return JSON.stringify(tho, (_k, v: unknown) => (typeof v === 'bigint' ? `${v}n` : v));
}

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  ky = await khoiTaoDot3(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
});
afterEach(() => veNgayThat());
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

describe('Danh sách kỳ (GET /api/ky)', () => {
  it('lúc mới cài: Quản trị thấy năm kỳ, cũ trước mới sau (số liệu nền đang mở, bốn quý 2027 chưa mở); ba quyền còn lại chỉ thấy kỳ số liệu nền', async () => {
    const cuaQt = await dsKy(qt);
    expect(cuaQt.map((k) => [k.loai, k.nam, k.quy, k.trangThai, k.tuNgay, k.denNgay, k.hanNop])).toEqual([
      ['SO_LIEU_NEN', 2026, 0, 'DANG_MO', null, '2026-12-31', '2027-03-15'],
      ['QUY', 2027, 1, 'CHUA_MO', '2027-01-01', '2027-03-31', '2027-04-10'],
      ['QUY', 2027, 2, 'CHUA_MO', '2027-04-01', '2027-06-30', '2027-07-10'],
      ['QUY', 2027, 3, 'CHUA_MO', '2027-07-01', '2027-09-30', '2027-10-10'],
      ['QUY', 2027, 4, 'CHUA_MO', '2027-10-01', '2027-12-31', '2028-01-10'],
    ]);
    expect(cuaQt.map((k) => k.ten)).toEqual(['Số liệu nền đến 31/12/2026', 'Quý I/2027', 'Quý II/2027', 'Quý III/2027', 'Quý IV/2027']);
    for (const k of [td, ld, a]) {
      const ds = await dsKy(k);
      expect(ds.map((x) => [x.loai, x.trangThai])).toEqual([['SO_LIEU_NEN', 'DANG_MO']]);
    }
    // Đúng mười trường, không lộ gì thêm (người tạo, giờ tạo...).
    expect(Object.keys(cuaQt[0]!).sort()).toEqual(['denNgay', 'hanNop', 'id', 'loai', 'lyDoMoLai', 'nam', 'quy', 'ten', 'trangThai', 'tuNgay']);
  });

  it('chưa đăng nhập → 401', async () => {
    const { Khach: KhachMoi } = await import('./helpers/khach');
    expect((await new KhachMoi(bo.app).get('/api/ky')).status).toBe(401);
  });
});

describe('Tạo kỳ quý (POST /api/quan-tri/ky)', () => {
  it('tạo quý I/2028: 201, ở "chưa mở", ngày tự tính, hạn nộp mặc định 10/04/2028; ghi nhật ký ky.tao; tạo lại → 409', async () => {
    const res = await taoKy({ nam: 2028, quy: 1 });
    const k = doi<KyBaoCao>(res, 201);
    expect(k).toMatchObject({ loai: 'QUY', nam: 2028, quy: 1, ten: 'Quý I/2028', tuNgay: '2028-01-01', denNgay: '2028-03-31', hanNop: '2028-04-10', trangThai: 'CHUA_MO', lyDoMoLai: null });
    expect(await nhatKyKy(k.id)).toEqual([{ hanhDong: 'ky.tao', tenDangNhap: 'quantri', quyen: 'QUAN_TRI', chiTiet: { ky: 'Quý I/2028', hanNop: '2028-04-10' } }]);
    const lai = await taoKy({ nam: 2028, quy: 1 });
    expect([lai.status, maLoi(lai), cauLoi(lai)]).toEqual([409, 'CONFLICT', 'Quý I/2028 đã có trong danh sách.']);
    expect(await bo.db.kyBaoCao.count({ where: { nam: 2028, quy: 1 } })).toBe(1);
    // Kỳ có sẵn từ lúc cài (quý II/2027) cũng không tạo trùng được.
    expect((await taoKy({ nam: 2027, quy: 2 })).status).toBe(409);
    // Đơn vị và người của Ban chưa thấy kỳ vừa tạo.
    for (const kh of [td, ld, a]) expect((await dsKy(kh)).some((x) => x.id === k.id)).toBe(false);
  });

  it('hạn nộp tự đặt: phải sau ngày cuối quý; đúng ngày cuối quý, trước ngày cuối quý, ngày không có thật → 400 và không tạo kỳ', async () => {
    const dung = doi<KyBaoCao>(await taoKy({ nam: 2028, quy: 2, hanNop: '2028-07-01' }), 201);
    expect([dung.denNgay, dung.hanNop]).toEqual(['2028-06-30', '2028-07-01']);
    const truoc = await bo.db.kyBaoCao.count();
    for (const hanNop of ['2028-09-30', '2028-09-29', '2028-07-10', '2027-12-31']) {
      const res = await taoKy({ nam: 2028, quy: 3, hanNop });
      expect([res.status, maLoi(res), cauLoi(res)], hanNop).toEqual([400, 'VALIDATION_ERROR', 'Hạn nộp phải sau ngày cuối kỳ 30/09/2028.']);
    }
    for (const hanNop of ['2028-10-32', '2028-02-30', '10/10/2028', '', 20281010, null, '2028-10-10T00:00:00Z', 'x'.repeat(31)]) {
      const res = await taoKy({ nam: 2028, quy: 3, hanNop });
      expect([res.status, maLoi(res)], JSON.stringify(hanNop)).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(await bo.db.kyBaoCao.count()).toBe(truoc);
  });

  it('năm ngoài 2027 đến 2100, quý ngoài 1 đến 4, số lẻ, chuỗi, thiếu trường, thừa trường (kể cả loai, trangThai) → 400, không tạo gì', async () => {
    const truoc = await bo.db.kyBaoCao.count();
    const SAI: unknown[] = [
      { nam: 2026, quy: 1 },
      { nam: 2101, quy: 1 },
      { nam: 2029, quy: 0 },
      { nam: 2029, quy: 5 },
      { nam: 2029, quy: -1 },
      { nam: 2029.5, quy: 1 },
      { nam: 2029, quy: 1.5 },
      { nam: '2029', quy: 1 },
      { nam: 2029, quy: '1' },
      { nam: 2029 },
      { quy: 1 },
      {},
      [],
      { nam: 2029, quy: 1, loai: 'SO_LIEU_NEN' },
      { nam: 2029, quy: 1, trangThai: 'DANG_MO' },
      { nam: 2029, quy: 1, tuNgay: '2029-01-01' },
      { nam: 2029, quy: 1, denNgay: '2029-01-02' },
      { nam: 2029, quy: 1, id: 1 },
      { nam: 1e21, quy: 1 },
    ];
    for (const than of SAI) {
      const res = await taoKy(than);
      expect([res.status, maLoi(res)], JSON.stringify(than)).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(await bo.db.kyBaoCao.count()).toBe(truoc);
    expect(cauLoi(await taoKy({ nam: 2026, quy: 1 }))).toBe('Năm phải từ 2027 đến 2100.');
    expect(cauLoi(await taoKy({ nam: 2029, quy: 5 }))).toBe('Quý phải từ 1 đến 4.');
  });
});

describe('Sửa hạn nộp (PUT /api/quan-tri/ky/:id)', () => {
  it('sửa được khi kỳ chưa mở hoặc đang mở; hạn mới phải sau ngày cuối kỳ; ghi ky.sua_han (hạn cũ, hạn mới); gửi lại đúng hạn đang có thì không ghi thêm', async () => {
    const k = doi<KyBaoCao>(await taoKy({ nam: 2030, quy: 1 }), 201);
    expect(doi<KyBaoCao>(await suaHan(k.id, { hanNop: '2030-04-15' })).hanNop).toBe('2030-04-15');
    for (const hanNop of ['2030-03-31', '2030-03-01', '2029-12-31']) {
      const res = await suaHan(k.id, { hanNop });
      expect([res.status, cauLoi(res)], hanNop).toEqual([400, 'Hạn nộp phải sau ngày cuối kỳ 31/03/2030.']);
    }
    for (const than of [{ hanNop: '2030-04-31' }, { hanNop: null }, {}, { hanNop: '2030-04-20', trangThai: 'DA_KHOA' }, { hanNop: '2030-04-20', denNgay: '2030-01-01' }]) {
      expect((await suaHan(k.id, than)).status, JSON.stringify(than)).toBe(400);
    }
    expect((await docKy(k.id)).hanNop).toBe('2030-04-15');
    doi(await moKy(qt, k.id));
    expect(doi<KyBaoCao>(await suaHan(k.id, { hanNop: '2030-04-01' })).hanNop).toBe('2030-04-01');
    expect(doi<KyBaoCao>(await suaHan(k.id, { hanNop: '2030-04-01' })).hanNop).toBe('2030-04-01');
    expect((await nhatKyKy(k.id)).map((n) => [n.hanhDong, n.chiTiet])).toEqual([
      ['ky.tao', { ky: 'Quý I/2030', hanNop: '2030-04-10' }],
      ['ky.sua_han', { ky: 'Quý I/2030', hanNopCu: '2030-04-10', hanNop: '2030-04-15' }],
      ['ky.mo', { ky: 'Quý I/2030' }],
      ['ky.sua_han', { ky: 'Quý I/2030', hanNopCu: '2030-04-15', hanNop: '2030-04-01' }],
    ]);
  });

  it('kỳ đã khóa → 409, hạn giữ nguyên; mở lại rồi mới sửa được; mã kỳ không có → 404', async () => {
    const k = doi<KyBaoCao>(await taoKy({ nam: 2030, quy: 2 }), 201);
    doi(await moKy(qt, k.id));
    doi(await khoaKy(qt, k.id));
    const res = await suaHan(k.id, { hanNop: '2030-07-20' });
    expect([res.status, maLoi(res), cauLoi(res)]).toEqual([409, 'INVALID_STATE', 'Kỳ này đã khóa nên không sửa hạn nộp được. Mở lại kỳ trước.']);
    expect((await docKy(k.id)).hanNop).toBe('2030-07-10');
    doi(await moLaiKy(qt, k.id));
    expect(doi<KyBaoCao>(await suaHan(k.id, { hanNop: '2030-07-20' })).hanNop).toBe('2030-07-20');
    expect((await suaHan(999_999, { hanNop: '2030-07-20' })).status).toBe(404);
    for (const id of ['0', '-1', 'abc', '1.5', '1e3', '99999999999']) {
      expect((await qt.goi('PUT', `/api/quan-tri/ky/${id}`, { body: { hanNop: '2030-07-20' } })).status, id).toBe(400);
    }
  });

  it('kỳ số liệu nền cũng sửa hạn được, và hạn cũng phải sau 31/12/2026', async () => {
    const res = await suaHan(ky.nen, { hanNop: '2026-12-31' });
    expect([res.status, cauLoi(res)]).toEqual([400, 'Hạn nộp phải sau ngày cuối kỳ 31/12/2026.']);
    expect(doi<KyBaoCao>(await suaHan(ky.nen, { hanNop: '2027-03-20' })).hanNop).toBe('2027-03-20');
    expect(doi<KyBaoCao>(await suaHan(ky.nen, { hanNop: '2027-03-15' })).hanNop).toBe('2027-03-15');
  });
});

describe('Chuyển trạng thái kỳ: không có đường tắt', () => {
  it('ma trận ba trạng thái x ba lệnh: chỉ đúng ba ô được phép; sáu ô còn lại 409 và trạng thái không đổi', async () => {
    const taoO = async (quy: number, den: 'CHUA_MO' | 'DANG_MO' | 'DA_KHOA') => {
      const k = doi<KyBaoCao>(await taoKy({ nam: 2031, quy }), 201);
      if (den !== 'CHUA_MO') doi(await moKy(qt, k.id));
      if (den === 'DA_KHOA') doi(await khoaKy(qt, k.id));
      return k.id;
    };
    const id = { CHUA_MO: await taoO(1, 'CHUA_MO'), DANG_MO: await taoO(2, 'DANG_MO'), DA_KHOA: await taoO(3, 'DA_KHOA') };
    const LENH = {
      mo: (i: number) => moKy(qt, i),
      khoa: (i: number) => khoaKy(qt, i),
      'mo-lai': (i: number) => moLaiKy(qt, i),
    };
    const CAM: [keyof typeof id, keyof typeof LENH, string][] = [
      ['CHUA_MO', 'khoa', 'Chỉ khóa được kỳ đang mở.'],
      ['CHUA_MO', 'mo-lai', 'Chỉ mở lại được kỳ đã khóa.'],
      ['DANG_MO', 'mo', 'Chỉ mở được kỳ đang ở trạng thái chưa mở.'],
      ['DANG_MO', 'mo-lai', 'Chỉ mở lại được kỳ đã khóa.'],
      ['DA_KHOA', 'mo', 'Chỉ mở được kỳ đang ở trạng thái chưa mở.'],
      ['DA_KHOA', 'khoa', 'Chỉ khóa được kỳ đang mở.'],
    ];
    const soNhatKy = await bo.db.nhatKy.count({ where: { hanhDong: { startsWith: 'ky.' } } });
    for (const [tu, lenh, cau] of CAM) {
      const res = await LENH[lenh](id[tu]);
      expect([res.status, maLoi(res), cauLoi(res)], `${tu} + ${lenh}`).toEqual([409, 'INVALID_STATE', cau]);
      expect((await docKy(id[tu])).trangThai, `${tu} + ${lenh}`).toBe(tu);
    }
    expect(await bo.db.nhatKy.count({ where: { hanhDong: { startsWith: 'ky.' } } })).toBe(soNhatKy);
    // Ba ô được phép.
    expect(doi<KyBaoCao>(await moKy(qt, id.CHUA_MO)).trangThai).toBe('DANG_MO');
    expect(doi<KyBaoCao>(await khoaKy(qt, id.DANG_MO)).trangThai).toBe('DA_KHOA');
    expect(doi<KyBaoCao>(await moLaiKy(qt, id.DA_KHOA)).trangThai).toBe('DANG_MO');
  });

  it('không có lệnh nào xóa kỳ, đưa kỳ về "chưa mở", hay đặt thẳng trạng thái', async () => {
    const id = ky.quy[4];
    const truoc = await docKy(id);
    for (const [pt, url, than] of [
      ['DELETE', `/api/quan-tri/ky/${id}`, undefined],
      ['PATCH', `/api/quan-tri/ky/${id}`, { trangThai: 'DA_KHOA' }],
      ['POST', `/api/quan-tri/ky/${id}/dong`, undefined],
      ['POST', `/api/quan-tri/ky/${id}/huy-mo`, undefined],
      ['POST', `/api/quan-tri/ky/${id}/xoa`, undefined],
      ['DELETE', `/api/ky/${id}`, undefined],
      ['PUT', `/api/ky/${id}`, { trangThai: 'DANG_MO' }],
    ] as const) {
      const res = await qt.goi(pt, url, than === undefined ? {} : { body: than });
      expect([res.status, maLoi(res)], `${pt} ${url}`).toEqual([404, 'NOT_FOUND']);
    }
    // PUT sửa hạn không nhận trangThai (zod strict).
    expect((await suaHan(id, { hanNop: truoc.hanNop, trangThai: 'DANG_MO' })).status).toBe(400);
    expect(await docKy(id)).toEqual(truoc);
    expect(await bo.db.kyBaoCao.count({ where: { id } })).toBe(1);
  });

  it('hai lệnh mở cùng lúc: đúng một lệnh thành công, một dòng nhật ký', async () => {
    const k = doi<KyBaoCao>(await taoKy({ nam: 2032, quy: 1 }), 201);
    const kq = await Promise.all([moKy(qt, k.id), moKy(qt, k.id), moKy(qt, k.id)]);
    expect(kq.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect((await nhatKyKy(k.id)).filter((n) => n.hanhDong === 'ky.mo')).toHaveLength(1);
    const kq2 = await Promise.all([khoaKy(qt, k.id), khoaKy(qt, k.id)]);
    expect(kq2.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await nhatKyKy(k.id)).filter((n) => n.hanhDong === 'ky.khoa')).toHaveLength(1);
  });

  it('mã kỳ không có → 404; mã sai dạng → 400', async () => {
    for (const lenh of ['mo', 'khoa']) expect((await qt.post(`/api/quan-tri/ky/999999/${lenh}`)).status, lenh).toBe(404);
    expect((await moLaiKy(qt, 999_999)).status).toBe(404);
    for (const lenh of ['mo', 'khoa', 'mo-lai']) expect((await qt.post(`/api/quan-tri/ky/abc/${lenh}`, { lyDo: 'x' })).status, lenh).toBe(400);
    // Lệnh mở và khóa không nhận thân nào.
    const k = doi<KyBaoCao>(await taoKy({ nam: 2032, quy: 2 }), 201);
    expect((await qt.post(`/api/quan-tri/ky/${k.id}/mo`, { trangThai: 'DA_KHOA' })).status).toBe(400);
    expect((await docKy(k.id)).trangThai).toBe('CHUA_MO');
  });
});

describe('Mở lại kỳ: bắt buộc lý do (đặc tả mục 4)', () => {
  it('thiếu lý do, lý do rỗng, toàn dấu cách, quá 500 ký tự, sai kiểu → 400 và kỳ vẫn khóa', async () => {
    const k = doi<KyBaoCao>(await taoKy({ nam: 2033, quy: 1 }), 201);
    doi(await moKy(qt, k.id));
    doi(await khoaKy(qt, k.id));
    const url = `/api/quan-tri/ky/${k.id}/mo-lai`;
    for (const than of [undefined, {}, { lyDo: '' }, { lyDo: '   ' }, { lyDo: ' \n\t ' }, { lyDo: null }, { lyDo: 5 }, { lyDo: ['a'] }, { lyDo: 'x'.repeat(501) }, { lyDo: 'Đủ lý do', them: 1 }]) {
      const res = await qt.post(url, than);
      expect([res.status, maLoi(res)], JSON.stringify(than)?.slice(0, 40)).toEqual([400, 'VALIDATION_ERROR']);
      expect((await docKy(k.id)).trangThai).toBe('DA_KHOA');
    }
    expect(cauLoi(await qt.post(url, { lyDo: '   ' }))).toBe('Ghi lý do mở lại kỳ.');
    expect(cauLoi(await qt.post(url, { lyDo: 'x'.repeat(501) }))).toBe('Chỉ viết tối đa 500 ký tự.');
    expect((await nhatKyKy(k.id)).map((n) => n.hanhDong)).toEqual(['ky.tao', 'ky.mo', 'ky.khoa']);
    // Đúng 500 ký tự thì nhận.
    const mo = doi<KyBaoCao>(await qt.post(url, { lyDo: 'đ'.repeat(500) }));
    expect([mo.trangThai, mo.lyDoMoLai?.length]).toEqual(['DANG_MO', 500]);
  });

  it('lý do được lưu ở kỳ (bỏ dấu cách thừa đầu cuối); Quản trị, Phòng 2, Lãnh đạo thấy; đơn vị luôn nhận null; nhật ký ky.mo_lai KHÔNG chép lý do', async () => {
    const id = ky.quy[1];
    datNgayNghiepVu('2027-04-05');
    doi(await moKy(qt, id));
    doi(await khoaKy(qt, id));
    const LY_DO = 'LYDO-MOLAI-7f3a: đơn vị nộp bù báo cáo (mẫu)';
    const mo = doi<KyBaoCao>(await moLaiKy(qt, id, `  ${LY_DO}\n `));
    expect([mo.trangThai, mo.lyDoMoLai]).toEqual(['DANG_MO', LY_DO]);
    expect((await docKy(id)).lyDoMoLai).toBe(LY_DO);
    for (const k of [qt, td, ld]) expect((await dsKy(k)).find((x) => x.id === id)?.lyDoMoLai).toBe(LY_DO);
    expect((await dsKy(a)).find((x) => x.id === id)).toMatchObject({ trangThai: 'DANG_MO', lyDoMoLai: null });
    // Đơn vị cũng không thấy lý do qua trang báo cáo của mình; người của Ban thấy.
    const cuaA = await a.get(`/api/bao-cao-quy/cua-toi/${id}`);
    expect(cuaA.text).not.toContain('LYDO-MOLAI');
    expect(doi<BaoCaoQuy>(cuaA).ky.lyDoMoLai).toBeNull();
    expect((await a.get('/api/bao-cao-quy/cua-toi')).text).not.toContain('LYDO-MOLAI');
    expect((await xemBaoCao(td, danCu.donViA.donViId!, id)).ky.lyDoMoLai).toBe(LY_DO);
    // Nhật ký: có dòng ky.mo_lai, không có nội dung lý do ở bất kỳ dòng nào.
    const nk = await nhatKyKy(id);
    expect(nk.map((n) => n.hanhDong)).toEqual(['ky.mo', 'ky.khoa', 'ky.mo_lai']);
    expect(nk.at(-1)).toEqual({ hanhDong: 'ky.mo_lai', tenDangNhap: 'quantri', quyen: 'QUAN_TRI', chiTiet: { ky: 'Quý I/2027' } });
    expect(JSON.stringify(await bo.db.nhatKy.findMany())).not.toContain('LYDO-MOLAI');
    let api = '';
    for (let page = 1; ; page++) {
      const res = await qt.get(`/api/quan-tri/nhat-ky?pageSize=100&page=${page}`);
      api += res.text;
      if ((res.body.data as unknown[]).length < 100) break;
    }
    expect(api).toContain('ky.mo_lai');
    expect(api).not.toContain('LYDO-MOLAI');
    // Khóa rồi mở lại lần nữa: lý do mới thay lý do cũ.
    doi(await khoaKy(qt, id));
    expect((await docKy(id)).lyDoMoLai).toBe(LY_DO);
    expect(doi<KyBaoCao>(await moLaiKy(qt, id, 'Lý do lần hai (mẫu)')).lyDoMoLai).toBe('Lý do lần hai (mẫu)');
  });

  it('mọi dòng nhật ký ky.* chỉ có các khóa ky, hanNop, hanNopCu; người làm là quantri; đối tượng là ky:<id>', async () => {
    const ds = await bo.db.nhatKy.findMany({ where: { hanhDong: { startsWith: 'ky.' } } });
    expect(ds.length).toBeGreaterThan(10);
    for (const n of ds) {
      expect(Object.keys(n.chiTiet as object).filter((k) => !['ky', 'hanNop', 'hanNopCu'].includes(k)), n.hanhDong).toEqual([]);
      expect([n.tenDangNhap, n.quyen], n.hanhDong).toEqual(['quantri', 'QUAN_TRI']);
      expect(n.doiTuong).toMatch(/^ky:\d+$/);
      expect((n.chiTiet as { ky: string }).ky).toMatch(/^(Quý (I|II|III|IV)\/20\d\d|Số liệu nền đến 31\/12\/2026)$/);
    }
    expect([...new Set(ds.map((n) => n.hanhDong))].sort()).toEqual(['ky.khoa', 'ky.mo', 'ky.mo_lai', 'ky.sua_han', 'ky.tao']);
  });
});

describe('Kỳ chưa mở: đơn vị và người của Ban coi như không có', () => {
  it('đơn vị: đọc, lưu, gắn tệp, xóa tệp, gửi ở kỳ chưa mở → 404; kỳ số liệu nền không phải kỳ quý → 404; bản nháp tự lưu cũng 404', async () => {
    const { k } = await donViMoi();
    for (const id of [ky.quy[3], ky.nen, 999_999]) {
      expect((await k.get(`/api/bao-cao-quy/cua-toi/${id}`)).status, `GET ${id}`).toBe(404);
      const than = { phienBan: 0, soLieu: [], ketQuaViec: [], soBaoCao: null, ngayKy: null, khoKhan: null, deXuat: null, nguoiLapHoTen: null, nguoiLapSdt: null };
      expect((await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${id}`, { body: than })).status, `PUT ${id}`).toBe(404);
      expect((await ganTepBaoCao(k, id, pdfMau('chua-mo'), { phienBan: 0 })).status, `tệp ${id}`).toBe(404);
      expect((await xoaTepBaoCao(k, id, 0)).status, `xóa tệp ${id}`).toBe(404);
      expect((await guiBaoCao(k, id, 0)).status, `gửi ${id}`).toBe(404);
      expect((await k.goi('PUT', `/api/ban-nhap/bao-cao:${id}`, { body: { duLieu: { a: 1 } } })).status, `nháp ${id}`).toBe(404);
      expect((await k.get(`/api/ban-nhap/bao-cao:${id}`)).status).toBe(404);
    }
    expect(await bo.db.baoCaoKy.count({ where: { kyId: { in: [ky.quy[3], ky.nen] } } })).toBe(0);
    expect(await bo.db.tep.count({ where: { taiLenBoiId: (await bo.db.taiKhoan.findFirstOrThrow({ where: { tenDangNhap: `dux_ky${soDv}` } })).id } })).toBe(0);
    // Danh sách báo cáo của đơn vị chỉ có kỳ quý đã từng mở, mới trước.
    const ds = doi<BaoCaoQuyTomTat[]>(await k.get('/api/bao-cao-quy/cua-toi'));
    expect(ds.every((x) => x.ky.loai === 'QUY' && x.ky.trangThai !== 'CHUA_MO')).toBe(true);
    expect(ds.some((x) => x.ky.id === ky.quy[3])).toBe(false);
    const den = ds.map((x) => x.ky.denNgay);
    expect(den).toEqual([...den].sort().reverse());
  });

  it('Phòng 2, Lãnh đạo: báo cáo của đơn vị ở kỳ chưa mở → 404; hàng chờ của kỳ chưa mở → 404; bản nháp bao-cao:<kỳ> chỉ dành cho tài khoản đơn vị', async () => {
    for (const k of [td, ld]) {
      expect((await k.get(`/api/don-vi/${danCu.donViA.donViId}/bao-cao-quy/${ky.quy[3]}`)).status).toBe(404);
      expect((await k.get(`/api/don-vi/${danCu.donViA.donViId}/bao-cao-quy/${ky.nen}`)).status).toBe(404);
      expect((await k.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky.quy[3]}`)).status).toBe(404);
      expect((await k.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky.nen}`)).status).toBe(404);
      expect((await k.get('/api/tham-dinh/bao-cao-quy')).status).toBe(400);
      const ds = doi<BaoCaoQuyTomTat[]>(await k.get(`/api/don-vi/${danCu.donViA.donViId}/bao-cao-quy`));
      expect(ds.some((x) => x.ky.id === ky.quy[3])).toBe(false);
    }
    // Kỳ quý I đang mở (test trước): Phòng 2, Lãnh đạo, Quản trị vẫn không tạo được bản nháp báo cáo.
    for (const k of [td, ld, qt]) {
      expect((await k.goi('PUT', `/api/ban-nhap/bao-cao:${ky.quy[1]}`, { body: { duLieu: { a: 1 } } })).status).toBe(404);
    }
    expect((await a.goi('PUT', `/api/ban-nhap/bao-cao:${ky.quy[1]}`, { body: { duLieu: { a: 1 } } })).status).toBe(200);
    expect((await a.goi('DELETE', `/api/ban-nhap/bao-cao:${ky.quy[1]}`)).status).toBeLessThan(300);
  });
});

describe('Kỳ quý đã khóa: không ai sửa, gửi, xác nhận, trả lại, hủy xác nhận được gì thuộc kỳ đó', () => {
  it('đơn vị (nháp, đã gửi, trả lại) và Phòng 2 đều bị từ chối 409 KY_KHONG_MO; CSDL và kho tệp không đổi một byte; vẫn đọc được; mở lại thì làm tiếp được', async () => {
    const id = ky.quy[2];
    datNgayNghiepVu('2027-07-05');
    // Quý I đang mở từ test trước; quý II mở mới. Bốn đơn vị ở bốn trạng thái của quý II.
    doi(await moKy(qt, id));
    const dv = { nhap: await donViMoi(), gui: await donViMoi(), traLai: await donViMoi(), xacNhan: await donViMoi() };
    for (const x of Object.values(dv)) {
      await datNenDaXacNhan(bo, ky, x.tk.donViId!);
      await guiVaXacNhan(x.k, td, ky.quy[1], { ngayKy: '2027-04-02' });
    }
    await dienDu(dv.nhap.k, id, { ngayKy: '2027-07-02' });
    const daGui = await dienVaGui(dv.gui.k, id, { ngayKy: '2027-07-02' });
    const guiTra = await dienVaGui(dv.traLai.k, id, { ngayKy: '2027-07-02' });
    const biTra = doi<BaoCaoQuy>(await traLaiBaoCao(td, guiTra.id!, guiTra.phienBan));
    expect(biTra.trangThai).toBe('TRA_LAI');
    const daXn = await guiVaXacNhan(dv.xacNhan.k, td, id, { ngayKy: '2027-07-02' });
    const demTruoc = doi<{ baoCaoQuy: number }>(await td.get('/api/tham-dinh/dem')).baoCaoQuy;
    expect(demTruoc).toBeGreaterThanOrEqual(1);

    doi(await khoaKy(qt, id));
    const truoc = await anhChup();
    const tuChoi = async (ten: string, res: Promise<import('supertest').Response>) => {
      const r = await res;
      expect([r.status, maLoi(r), cauLoi(r)], ten).toEqual([409, 'KY_KHONG_MO', 'Kỳ này đã khóa.']);
    };
    for (const [ten, x] of Object.entries(dv)) {
      const d = await layBaoCao(x.k, id);
      expect([d.duocSua, d.ky.trangThai], ten).toEqual([false, 'DA_KHOA']);
      await tuChoi(`${ten}: lưu`, luuBaoCao(x.k, id, { khoKhan: 'Sửa sau khi khóa (mẫu)' }));
      await tuChoi(`${ten}: gắn tệp`, ganTepBaoCao(x.k, id, pdfMau(`sau-khoa-${ten}`)));
      await tuChoi(`${ten}: xóa tệp`, xoaTepBaoCao(x.k, id));
      await tuChoi(`${ten}: gửi`, guiBaoCao(x.k, id));
    }
    // Đơn vị đang nháp hoặc bị trả lại: chuaGuiDuocVi nói rõ kỳ đã khóa.
    expect((await layBaoCao(dv.nhap.k, id)).chuaGuiDuocVi).toContainEqual({ ma: 'KY', thongBao: 'Kỳ này đã khóa.' });
    // Phòng 2.
    const g = await xemBaoCao(td, dv.gui.tk.donViId!, id);
    expect([g.id, g.trangThai]).toEqual([daGui.id, 'DA_GUI']);
    await tuChoi('xác nhận', xacNhanBaoCao(td, g.id!, g.phienBan));
    await tuChoi('trả lại', traLaiBaoCao(td, g.id!, g.phienBan));
    const x = await xemBaoCao(td, dv.xacNhan.tk.donViId!, id);
    expect([x.id, x.trangThai]).toEqual([daXn.id, 'DA_XAC_NHAN']);
    await tuChoi('hủy xác nhận', huyXacNhanBaoCao(td, x.id!, x.phienBan));
    expect(await anhChup()).toBe(truoc);
    // Kỳ đã khóa không còn tính vào số việc Phòng 2 phải xử lý.
    expect(doi<{ baoCaoQuy: number }>(await td.get('/api/tham-dinh/dem')).baoCaoQuy).toBe(demTruoc - 1);
    // Vẫn đọc được: đơn vị xem báo cáo và tải tệp của mình; hàng chờ của kỳ khóa vẫn xem được.
    const cuaGui = await layBaoCao(dv.gui.k, id);
    expect((await dv.gui.k.get(`/api/tep/${cuaGui.tep!.id}`, { nhiPhan: true })).status).toBe(200);
    expect((await td.get(`/api/tham-dinh/bao-cao-quy?kyId=${id}`)).status).toBe(200);

    // Mở lại (có lý do): mọi việc làm tiếp được.
    doi(await moLaiKy(qt, id));
    expect((await luuBaoCao(dv.nhap.k, id, { khoKhan: 'Sửa sau khi mở lại (mẫu)' })).status).toBe(200);
    expect((await guiBaoCao(dv.nhap.k, id)).status).toBe(200);
    const g2 = await xemBaoCao(td, dv.gui.tk.donViId!, id);
    expect(doi<BaoCaoQuy>(await xacNhanBaoCao(td, g2.id!, g2.phienBan)).trangThai).toBe('DA_XAC_NHAN');
    const x2 = await xemBaoCao(td, dv.xacNhan.tk.donViId!, id);
    expect(doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, x2.id!, x2.phienBan)).trangThai).toBe('DA_GUI');
  });

  it('khóa quý trước khi đơn vị chưa được xác nhận ở quý đó: quý sau không gửi được, câu báo chỉ rõ phải mở lại kỳ; nộp bù sau khi mở lại thì gửi được', async () => {
    const { tk, k } = await donViMoi();
    await datNenDaXacNhan(bo, ky, tk.donViId!);
    datNgayNghiepVu('2027-07-06');
    // Quý I đang mở, đơn vị này chưa có báo cáo quý I. Khóa quý I.
    doi(await khoaKy(qt, ky.quy[1]));
    const d = await dienDu(k, ky.quy[2], { ngayKy: '2027-07-02' });
    expect(d.chuaGuiDuocVi).toEqual([
      { ma: 'QUY_TRUOC', thongBao: 'Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận. Kỳ đó đã khóa: liên hệ Phòng 2 để được mở lại kỳ.' },
    ]);
    const res = await guiBaoCao(k, ky.quy[2]);
    expect([res.status, maLoi(res)]).toEqual([422, 'KIEM_TRA_KHONG_DAT']);
    expect(cauLoi(res)).toContain('Kỳ đó đã khóa');
    // Quý I đang khóa: không nộp bù được.
    expect(maLoi(await luuBaoCao(k, ky.quy[1], { khoKhan: 'Nộp bù (mẫu)' }))).toBe('KY_KHONG_MO');
    // Mở lại quý I có lý do → nộp bù → xác nhận → quý II gửi được.
    doi(await moLaiKy(qt, ky.quy[1], 'Đơn vị nộp bù quý I (mẫu)'));
    await guiVaXacNhan(k, td, ky.quy[1], { ngayKy: '2027-04-02' });
    expect((await layBaoCao(k, ky.quy[2])).chuaGuiDuocVi).toEqual([]);
    expect(doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[2])).trangThai).toBe('DA_GUI');
  });
});

describe('Kỳ số liệu nền đã khóa: số liệu nền cũng không ai ghi được (18.3.1)', () => {
  it('đơn vị lưu, gửi và Phòng 2 xác nhận, trả lại, hủy xác nhận đều 409; mở lại (có lý do) thì làm được', async () => {
    const dv = { nhap: await donViMoi(), gui: await donViMoi(), xacNhan: await donViMoi() };
    const idNhap = await datNenDaXacNhan(bo, ky, dv.nhap.tk.donViId!, { thuHoiNghin: 5, donTon: 1 }, 'NHAP');
    const idGui = await datNenDaXacNhan(bo, ky, dv.gui.tk.donViId!, { thuHoiNghin: 6, donTon: 2 }, 'DA_GUI');
    const idXn = await datNenDaXacNhan(bo, ky, dv.xacNhan.tk.donViId!, { thuHoiNghin: 7, donTon: 3 }, 'DA_XAC_NHAN');
    expect(idNhap).toBeGreaterThan(0);

    // Kỳ số liệu nền không "mở" được (đang mở sẵn); khóa được; mở lại bắt buộc lý do.
    expect((await moKy(qt, ky.nen)).status).toBe(409);
    doi(await khoaKy(qt, ky.nen));
    expect((await qt.post(`/api/quan-tri/ky/${ky.nen}/mo-lai`, { lyDo: ' ' })).status).toBe(400);
    const truoc = await anhChup();

    const s = await laySoLieuNen(dv.nhap.k);
    expect([s.daKhoa, s.duocSua]).toEqual([true, false]);
    const luu = await luuSoLieuNen(dv.nhap.k, { conPhaiThuHoiNghin: 99, donTon: 9 });
    expect([luu.status, maLoi(luu), cauLoi(luu)]).toEqual([409, 'INVALID_STATE', 'Kỳ số liệu nền đã khóa nên không sửa được.']);
    expect((await guiSoLieuNen(dv.nhap.k)).status).toBe(409);
    // Đơn vị chưa có số liệu nền nào cũng không tạo mới được.
    const moi = await donViMoi();
    expect((await luuSoLieuNen(moi.k, { conPhaiThuHoiNghin: 1, donTon: 1 })).status).toBe(409);
    expect(await bo.db.soLieuNen.count({ where: { donViId: moi.tk.donViId! } })).toBe(0);

    const cuaGui = doi<SoLieuNen>(await td.get(`/api/don-vi/${dv.gui.tk.donViId}/so-lieu-nen`));
    expect([cuaGui.id, cuaGui.trangThai]).toEqual([idGui, 'DA_GUI']);
    for (const [lenh, than] of [
      ['xac-nhan', { phienBan: cuaGui.phienBan }],
      ['tra-lai', { phienBan: cuaGui.phienBan, yKien: 'Ý kiến (mẫu)' }],
    ] as const) {
      const res = await td.post(`/api/tham-dinh/so-lieu-nen/${idGui}/${lenh}`, than);
      expect([res.status, maLoi(res), cauLoi(res)], lenh).toEqual([409, 'INVALID_STATE', 'Kỳ số liệu nền đã khóa nên không đổi được.']);
    }
    const cuaXn = doi<SoLieuNen>(await td.get(`/api/don-vi/${dv.xacNhan.tk.donViId}/so-lieu-nen`));
    const huy = await td.post(`/api/tham-dinh/so-lieu-nen/${idXn}/huy-xac-nhan`, { phienBan: cuaXn.phienBan, lyDo: 'Lý do (mẫu)' });
    expect([huy.status, maLoi(huy)]).toEqual([409, 'INVALID_STATE']);
    expect(await anhChup()).toBe(truoc);

    doi(await moLaiKy(qt, ky.nen, 'Mở lại để bổ sung số liệu nền (mẫu)'));
    expect((await luuSoLieuNen(dv.nhap.k, { conPhaiThuHoiNghin: 99, donTon: 9 })).status).toBe(200);
    expect(doi<SoLieuNen>(await td.post(`/api/tham-dinh/so-lieu-nen/${idGui}/xac-nhan`, { phienBan: cuaGui.phienBan })).trangThai).toBe('DA_XAC_NHAN');
    expect(doi<SoLieuNen>(await td.post(`/api/tham-dinh/so-lieu-nen/${idXn}/huy-xac-nhan`, { phienBan: cuaXn.phienBan, lyDo: 'Lý do (mẫu)' })).trangThai).toBe('DA_GUI');
  });
});
