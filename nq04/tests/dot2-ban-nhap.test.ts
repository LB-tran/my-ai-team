// Đợt 2: bản nháp tự lưu trên máy chủ (ARCHITECTURE.md mục 17.3.10, 17.11 điểm 7, 15; đặc tả mục 3.3.7, 12).
// Điều phải giữ: bản nháp chỉ thuộc về đúng tài khoản đã gửi; khóa chỉ nhận dạng đã biết; có trần kích thước và số lượng.
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { laKhoaBanNhap, nhiemVuCuaKhoa } from '@/core/ban-nhap';
import type { BanNhap } from '@/core/kieu';
import { datDongHo } from '@/core/thoi-gian';
import { datNgay, doi, idNhiemVu, khoiTaoDanhMuc, veDongHoThat } from './helpers/dot-2';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];
const luu = (k: Khach, khoa: string, duLieu: unknown): Promise<Response> => k.goi('PUT', `/api/ban-nhap/${khoa}`, { body: { duLieu } });
const lay = (k: Khach, khoa: string): Promise<Response> => k.get(`/api/ban-nhap/${khoa}`);
const xoa = (k: Khach, khoa: string): Promise<Response> => k.goi('DELETE', `/api/ban-nhap/${khoa}`);

let bo: BoThu;
let danCu: DanCu;
let a: Khach;
let b: Khach;
let td: Khach;
let ld: Khach;
let qt: Khach;
let nv: Record<string, number>;

beforeAll(async () => {
  bo = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
  datNgay('2026-06-15');
  danCu = await dungDanCu(bo);
  await khoiTaoDanhMuc(bo);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
  b = await vao(bo.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  nv = {};
  for (const ma of ['CHUNG-01', 'CHUNG-02', 'CHUNG-04', 'BTC-01', 'VPTU-01']) nv[ma] = await idNhiemVu(bo.db, ma);
});
beforeEach(() => datNgay('2026-06-15'));
afterEach(() => veDongHoThat());
afterAll(async () => {
  veDongHoThat();
  await bo.dong();
});

describe('Khóa bản nháp chỉ nhận dạng đã biết (mục 17.11 điểm 7)', () => {
  const LA = [
    'viec',
    'viec:',
    'viec:abc',
    'viec:-1',
    'viec:1.5',
    'viec:1e3',
    'viec:0x10',
    'viec:1234567890',
    'viec:1:2',
    'viec:1 ',
    'VIEC:1',
    'Viec:1',
    'so-lieu-nen2',
    'so_lieu_nen',
    'SO-LIEU-NEN',
    'so-lieu-nen:1',
    'bao-cao-quy',
    'doi-mat-khau',
    'dang-nhap',
    'tai-khoan:1',
    'a',
    '__proto__',
    'constructor',
    'toString',
    'viec:1\n',
    'viec:１',
    'viec:1%00',
    '..',
    '../auth/me',
    'x'.repeat(100),
  ];

  it('hàm thuần: chỉ viec:<1 đến 9 chữ số> và so-lieu-nen', () => {
    for (const khoa of ['viec:1', 'viec:0', 'viec:999999999', 'viec:007', 'so-lieu-nen']) expect(laKhoaBanNhap(khoa), khoa).toBe(true);
    for (const khoa of [...LA, '', ' ', 'viec:1\r', ' viec:1']) expect(laKhoaBanNhap(khoa), JSON.stringify(khoa)).toBe(false);
    expect([nhiemVuCuaKhoa('viec:12'), nhiemVuCuaKhoa('viec:007'), nhiemVuCuaKhoa('so-lieu-nen')]).toEqual([12, 7, null]);
  });

  it('khóa lạ → 400 "Mã bản nháp không hợp lệ." cho cả đọc, ghi, xóa; không dòng nào được tạo', async () => {
    const truoc = await bo.db.banNhap.count();
    for (const khoa of LA) {
      const duong = encodeURIComponent(khoa);
      for (const res of [await luu(a, duong, { x: 1 }), await lay(a, duong), await xoa(a, duong)]) {
        // Một số khóa (".."...) bị chính bộ định tuyến chuẩn hóa thành đường dẫn khác: khi đó là 404, vẫn không phải thành công.
        expect([400, 404], JSON.stringify(khoa)).toContain(res.status);
        if (res.status === 400) expect(cauLoi(res), JSON.stringify(khoa)).toBe('Mã bản nháp không hợp lệ.');
      }
    }
    // Quá 100 ký tự.
    expect(loi(await luu(a, 'x'.repeat(101), { x: 1 }))).toEqual([400, 'VALIDATION_ERROR', 'Mã bản nháp không hợp lệ.']);
    expect(await bo.db.banNhap.count()).toBe(truoc);
  });
});

describe('Bản nháp của việc: chỉ việc có thời hạn thuộc đơn vị mình (mục 17.3.10)', () => {
  it('việc của nhóm khác, việc không có thời hạn, mã việc không tồn tại → 404 "Không tìm thấy việc này." cho đọc, ghi, xóa', async () => {
    const truoc = await bo.db.banNhap.count();
    // Xã Mẫu A: BTC-01 và VPTU-01 là việc của nhóm khác; CHUNG-04 là việc theo dõi mỗi quý (không có hạn); 999999 không có.
    for (const id of [nv['BTC-01']!, nv['VPTU-01']!, nv['CHUNG-04']!, 999_999, 0]) {
      for (const res of [await luu(a, `viec:${id}`, { x: 1 }), await lay(a, `viec:${id}`), await xoa(a, `viec:${id}`)]) {
        expect(loi(res), String(id)).toEqual([404, 'NOT_FOUND', 'Không tìm thấy việc này.']);
      }
    }
    expect(await bo.db.banNhap.count()).toBe(truoc);
  });

  it('người của Ban và Quản trị không có "việc của tôi": mọi khóa viec:<id> → 404; khóa so-lieu-nen thì cất được nhưng chỉ của riêng họ', async () => {
    for (const [ten, k] of [['thẩm định', td], ['lãnh đạo', ld], ['quản trị', qt]] as const) {
      for (const res of [await luu(k, `viec:${nv['CHUNG-01']}`, { x: 1 }), await lay(k, `viec:${nv['CHUNG-01']}`), await xoa(k, `viec:${nv['CHUNG-01']}`)]) {
        expect(loi(res), ten).toEqual([404, 'NOT_FOUND', 'Không tìm thấy việc này.']);
      }
      expect((await lay(k, 'so-lieu-nen')).status, ten).toBe(404);
    }
    expect(await bo.db.banNhap.count({ where: { taiKhoanId: { in: [danCu.thamDinh.id, danCu.lanhDao.id, danCu.quanTri.id] } } })).toBe(0);
  });

  it('lưu, đọc lại đúng nguyên văn (kể cả chữ có dấu, ký tự HTML, dấu nháy); ghi đè; xóa; xóa hai lần vẫn 204', async () => {
    const khoa = `viec:${nv['CHUNG-01']}`;
    expect(loi(await lay(a, khoa))).toEqual([404, 'NOT_FOUND', 'Không có bản nháp.']);
    const duLieu = {
      lyDoCham: 'Chờ họp Đảng ủy <b>tuần sau</b> "quý II" & \'ký\'\nDòng hai <script>alert(1)</script>',
      ngayDuKien: '15/07/2026',
      minhChung: [{ soVanBan: '15/KH-MAU', trichYeu: '' }],
      so: 0,
      trong: null,
      co: true,
    };
    const da = doi<BanNhap>(await luu(a, khoa, duLieu));
    expect(da).toEqual({ khoa, duLieu, capNhatLuc: expect.stringMatching(/^2026-06-15T/) as unknown });
    expect(doi<BanNhap>(await lay(a, khoa)).duLieu).toEqual(duLieu);
    // Phản hồi là JSON, không phải HTML: trình duyệt không bao giờ chạy nội dung bản nháp.
    const tho = await lay(a, khoa);
    expect(tho.headers['content-type']).toMatch(/^application\/json/);
    expect(tho.headers['x-content-type-options']).toBe('nosniff');
    // Ghi đè: vẫn một dòng.
    datNgay('2026-06-16');
    const moi = doi<BanNhap>(await luu(a, khoa, { lyDoCham: 'bản hai' }));
    expect(moi.capNhatLuc).toMatch(/^2026-06-16T/);
    expect(await bo.db.banNhap.count({ where: { taiKhoanId: danCu.donViA.id, khoa } })).toBe(1);
    expect(doi<BanNhap>(await lay(a, khoa)).duLieu).toEqual({ lyDoCham: 'bản hai' });
    expect((await xoa(a, khoa)).status).toBe(204);
    expect((await xoa(a, khoa)).status).toBe(204);
    expect((await lay(a, khoa)).status).toBe(404);
    // Bản nháp không đụng vào dữ liệu thật của việc, không ghi nhật ký.
    expect(await bo.db.viecDonVi.count({ where: { donViId: danCu.donViA.donViId!, nhiemVuId: nv['CHUNG-01']! } })).toBe(0);
    expect(await bo.db.nhatKy.count({ where: { tenDangNhap: danCu.donViA.tenDangNhap, hanhDong: { not: 'dang_nhap.thanh_cong' } } })).toBe(0);
  });
});

describe('Bản nháp chỉ thuộc về tài khoản đã gửi (mục 17.3.10, 17.7 điểm 2)', () => {
  it('cùng một khóa: tài khoản khác không đọc, không ghi đè, không xóa được bản của nhau', async () => {
    const khoa = `viec:${nv['CHUNG-02']}`;
    doi(await luu(a, khoa, { cua: 'A' }));
    doi(await luu(a, 'so-lieu-nen', { tien: '1.500', cua: 'A' }));
    // B chưa có gì dưới các khóa này.
    expect(loi(await lay(b, khoa))).toEqual([404, 'NOT_FOUND', 'Không có bản nháp.']);
    expect(loi(await lay(b, 'so-lieu-nen'))).toEqual([404, 'NOT_FOUND', 'Không có bản nháp.']);
    // B lưu bản của mình rồi xóa: bản của A còn nguyên.
    doi(await luu(b, khoa, { cua: 'B' }));
    doi(await luu(b, 'so-lieu-nen', { cua: 'B' }));
    expect(doi<BanNhap>(await lay(a, khoa)).duLieu).toEqual({ cua: 'A' });
    expect((await xoa(b, khoa)).status).toBe(204);
    expect((await xoa(b, 'so-lieu-nen')).status).toBe(204);
    expect(doi<BanNhap>(await lay(a, khoa)).duLieu).toEqual({ cua: 'A' });
    expect(doi<BanNhap>(await lay(a, 'so-lieu-nen')).duLieu).toEqual({ tien: '1.500', cua: 'A' });
    // Người của Ban cũng không đọc được bản nháp của đơn vị, kể cả qua khóa so-lieu-nen.
    for (const k of [td, ld, qt]) expect((await lay(k, 'so-lieu-nen')).status).toBe(404);
    // Không cách nào chỉ định tài khoản khác: tham số, header, thân đều bị bỏ qua hoặc từ chối.
    const idA = danCu.donViA.id;
    expect((await b.get(`/api/ban-nhap/${khoa}?taiKhoanId=${idA}`)).status).toBe(400);
    expect((await b.get(`/api/ban-nhap/${khoa}`, { headers: { 'X-Tai-Khoan-Id': String(idA) } })).status).toBe(404);
    expect((await b.goi('PUT', `/api/ban-nhap/${khoa}`, { body: { duLieu: { x: 1 }, taiKhoanId: idA } })).status).toBe(400);
    for (const url of ['/api/ban-nhap', '/api/ban-nhap/', `/api/tai-khoan/${idA}/ban-nhap`, `/api/don-vi/${danCu.donViA.donViId}/ban-nhap`, `/api/ban-nhap/${idA}/${khoa}`]) {
      expect([400, 403, 404], url).toContain((await td.get(url)).status);
      expect([400, 403, 404], url).toContain((await b.get(url)).status);
    }
    const cuaA = await bo.db.banNhap.findMany({ where: { taiKhoanId: idA }, orderBy: { khoa: 'asc' } });
    expect(cuaA.map((x) => [x.khoa, x.duLieu])).toEqual([
      ['so-lieu-nen', { tien: '1.500', cua: 'A' }],
      [khoa, { cua: 'A' }],
    ]);
  });

  it('chưa đăng nhập → 401; thiếu CSRF khi ghi, xóa → 403; tài khoản phải đổi mật khẩu → 403', async () => {
    const khoa = `viec:${nv['CHUNG-02']}`;
    expect((await a.get(`/api/ban-nhap/${khoa}`, { cookie: false })).status).toBe(401);
    expect((await a.goi('PUT', `/api/ban-nhap/${khoa}`, { body: { duLieu: { x: 1 } }, cookie: false })).status).toBe(401);
    expect((await a.goi('DELETE', `/api/ban-nhap/${khoa}`, { cookie: false })).status).toBe(401);
    expect(loi(await a.goi('PUT', `/api/ban-nhap/${khoa}`, { body: { duLieu: { ke: 'gian' } }, csrf: false }))[1]).toBe('CSRF_INVALID');
    expect(loi(await a.goi('DELETE', `/api/ban-nhap/${khoa}`, { csrf: false }))[1]).toBe('CSRF_INVALID');
    expect(doi<BanNhap>(await lay(a, khoa)).duLieu).toEqual({ cua: 'A' });
    const tk = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu nháp phải đổi', 'dux_nhap_phaidoi', { phaiDoiMatKhau: true });
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    expect(maLoi(await luu(k, 'so-lieu-nen', { x: 1 }))).toBe('PASSWORD_CHANGE_REQUIRED');
    expect(await bo.db.banNhap.count({ where: { taiKhoanId: tk.id } })).toBe(0);
  });

  it('xóa tài khoản thì bản nháp của tài khoản đó mất theo (khóa ngoại xóa dây chuyền)', async () => {
    const tk = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu nháp bị xóa', 'dux_nhap_xoa');
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    doi(await luu(k, 'so-lieu-nen', { x: 1 }));
    expect(await bo.db.banNhap.count({ where: { taiKhoanId: tk.id } })).toBe(1);
    await bo.db.phienDangNhap.deleteMany({ where: { taiKhoanId: tk.id } });
    await bo.db.taiKhoan.delete({ where: { id: tk.id } });
    expect(await bo.db.banNhap.count({ where: { taiKhoanId: tk.id } })).toBe(0);
  });
});

describe('Giới hạn nội dung (mục 17.3.10)', () => {
  const khoa = (): string => `viec:${nv['CHUNG-01']}`;

  it('duLieu phải là một đối tượng: mảng, chuỗi, số, null, thiếu → 400; thừa khóa ngoài duLieu → 400', async () => {
    for (const xau of [[1, 2], 'chuoi', 5, null, true]) {
      expect(loi(await luu(b, khoa(), xau)), JSON.stringify(xau)).toEqual([400, 'VALIDATION_ERROR', 'Bản nháp phải là một đối tượng.']);
    }
    expect((await b.goi('PUT', `/api/ban-nhap/${khoa()}`, { body: {} })).status).toBe(400);
    expect((await b.goi('PUT', `/api/ban-nhap/${khoa()}`, { body: { duLieu: { x: 1 }, khoa: 'so-lieu-nen' } })).status).toBe(400);
    expect((await b.goi('PUT', `/api/ban-nhap/${khoa()}`, { tho: { kieu: 'text/plain', noiDung: '{"duLieu":{"x":1}}' } })).status).toBe(400);
    expect((await lay(b, khoa())).status).toBe(404);
  });

  it('kích thước: đúng 64 KB được, hơn một byte → 413 "Bản nháp vượt quá 64 KB."; thân quá 100 KB bị chặn từ bộ đọc JSON', async () => {
    // {"c":"xxx…"} dài đúng 65.536 byte.
    const vua = { c: 'x'.repeat(64 * 1024 - '{"c":""}'.length) };
    expect(Buffer.byteLength(JSON.stringify(vua))).toBe(64 * 1024);
    doi(await luu(b, khoa(), vua));
    expect(loi(await luu(b, khoa(), { c: `${vua.c}x` }))).toEqual([413, 'PAYLOAD_TOO_LARGE', 'Bản nháp vượt quá 64 KB.']);
    // Đếm theo BYTE: chữ có dấu chiếm nhiều byte hơn số ký tự.
    expect((await luu(b, khoa(), { c: 'ế'.repeat(30_000) })).status).toBe(413);
    expect((await luu(b, khoa(), { c: 'x'.repeat(150_000) })).status).toBe(413);
    // Bản đã lưu trước đó không bị bản bị từ chối ghi đè.
    expect(doi<BanNhap>(await lay(b, khoa())).duLieu).toEqual(vua);
    expect((await xoa(b, khoa())).status).toBe(204);
  });

  it('lồng tối đa 5 tầng; tầng thứ 6 → 400; lồng rất sâu (hàng nghìn tầng) không làm máy chủ lỗi 500', async () => {
    const long = (n: number): unknown => {
      let v: unknown = 'day';
      for (let i = 0; i < n; i++) v = i % 2 === 0 ? { a: v } : [v];
      return v;
    };
    // long(5) là đối tượng 5 tầng (tầng ngoài cùng là 1).
    doi(await luu(b, khoa(), { a: { b: { c: { d: { e: 'tầng 5' } } } } }));
    expect(loi(await luu(b, khoa(), { a: { b: { c: { d: { e: { f: 'tầng 6' } } } } } }))).toEqual([400, 'VALIDATION_ERROR', 'Bản nháp lồng quá 5 tầng.']);
    expect(loi(await luu(b, khoa(), { a: [[[[['tầng 6 qua mảng']]]]] }))).toEqual([400, 'VALIDATION_ERROR', 'Bản nháp lồng quá 5 tầng.']);
    for (const n of [7, 101, 5001]) {
      const sau = long(n);
      const res = await luu(b, khoa(), n % 2 === 1 ? sau : { a: sau });
      expect(res.status, String(n)).toBe(400);
    }
    // Thân thô lồng 20.000 tầng (khoảng 100 KB): 400 hoặc 413, không 500.
    const tho = `{"duLieu":${'{"a":'.repeat(18_000)}1${'}'.repeat(18_000)}}`;
    const res = await b.goi('PUT', `/api/ban-nhap/${khoa()}`, { tho: { kieu: 'application/json', noiDung: tho } });
    expect([400, 413]).toContain(res.status);
    expect(doi<BanNhap>(await lay(b, khoa())).duLieu).toEqual({ a: { b: { c: { d: { e: 'tầng 5' } } } } });
  });

  it('ký tự U+0000 trong giá trị hoặc trong tên khóa → 400 (bị chặn ngay ở bộ kiểm dữ liệu vào chung); không cất', async () => {
    for (const xau of [{ a: 'truoc\u0000sau' }, { 'kh\u0000oa': 1 }, { a: { b: ['x', 'y\u0000'] } }]) {
      expect(loi(await luu(b, khoa(), xau)), JSON.stringify(xau)).toEqual([400, 'VALIDATION_ERROR', 'Giá trị chứa ký tự không hợp lệ.']);
    }
    // Lớp thứ hai ở service (gọi thẳng, không qua bộ kiểm chung) cũng từ chối, bằng câu riêng.
    const nguoi = { taiKhoanId: danCu.donViB.id, tenDangNhap: danCu.donViB.tenDangNhap, donViId: danCu.donViB.donViId, ip: null };
    await expect(bo.dv.banNhap.luu(khoa(), { a: 'x\u0000' }, { ...nguoi, quyen: 'DON_VI' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR', message: 'Bản nháp có ký tự không hợp lệ.' });
    // Bản đã cất ở test trước còn nguyên, không bị bản có U+0000 ghi đè.
    expect(doi<BanNhap>(await lay(b, khoa())).duLieu).toEqual({ a: { b: { c: { d: { e: 'tầng 5' } } } } });
    expect((await xoa(b, khoa())).status).toBe(204);
  });

  it('khóa __proto__, constructor trong nội dung: cất và trả lại như chữ thường, không làm bẩn đối tượng nào trên máy chủ', async () => {
    const tho = '{"duLieu":{"__proto__":{"quyen":"QUAN_TRI","biNhiem":true},"constructor":{"prototype":{"biNhiem":true}},"binhThuong":1}}';
    const res = await b.goi('PUT', `/api/ban-nhap/${khoa()}`, { tho: { kieu: 'application/json', noiDung: tho } });
    expect(res.status).toBe(200);
    expect(({} as { biNhiem?: unknown }).biNhiem).toBeUndefined();
    expect(({} as { quyen?: unknown }).quyen).toBeUndefined();
    // B vẫn là tài khoản đơn vị.
    expect((await b.get('/api/auth/me')).text).toContain('"quyen":"DON_VI"');
    expect((await b.get('/api/quan-tri/nhat-ky')).status).toBe(403);
    const lai = await lay(b, khoa());
    expect(lai.text).toContain('"binhThuong":1');
    expect((await xoa(b, khoa())).status).toBe(204);
  });
});

describe('Giới hạn số lượng: mỗi tài khoản tối đa 30 bản nháp (mục 17.3.10)', () => {
  it('bản thứ 31 đẩy bản CŨ NHẤT ra; bản của tài khoản khác không bị đụng; hai lần ghi cùng lúc không tạo hai dòng', async () => {
    const rieng = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
    try {
      datNgay('2026-06-01');
      await khoiTaoDanhMuc(rieng);
      // Đơn vị thuộc mọi nhóm riêng không miễn việc chung: có đủ việc có thời hạn để tạo hơn 30 khóa.
      const moiNhom = 'IV.1,IV.2,IV.4,IV.5,IV.6,IV.7,IV.8,IV.9,IV.10,IV.11,IV.12,IV.13';
      const tk = await taoDonViCoTaiKhoan(rieng.db, 'Cơ quan Mẫu nhiều việc', 'dux_nhieuviec', { loai: 'CO_QUAN_RIENG', mucViecRieng: moiNhom });
      const khac = await taoDonViCoTaiKhoan(rieng.db, 'Xã Mẫu nháp khác', 'dux_nhapkhac');
      const k = await vao(rieng.app, tk.tenDangNhap, tk.matKhau);
      const kKhac = await vao(rieng.app, khac.tenDangNhap, khac.matKhau);
      const viec = doi<{ coThoiHan: { nhiemVu: { id: number } }[] }>(await k.get('/api/viec-cua-toi')).coThoiHan.map((v) => v.nhiemVu.id);
      // 27 việc có thời hạn, trừ 4 việc của nhóm UBND.
      expect(viec).toHaveLength(23);
      doi(await luu(kKhac, 'so-lieu-nen', { cua: 'khác' }));
      // Hai lần ghi đầu tiên cùng lúc vào một khóa: không lỗi 500, chỉ một dòng.
      const dong = await Promise.all([luu(k, 'so-lieu-nen', { lan: 1 }), luu(k.banSao(), 'so-lieu-nen', { lan: 2 })]);
      for (const r of dong) expect([200, 409]).toContain(r.status);
      expect(await rieng.db.banNhap.count({ where: { taiKhoanId: tk.id } })).toBe(1);
      // Thêm cho đủ 30, mỗi bản cách nhau một phút để thứ tự cũ, mới rõ ràng.
      const khoaDaLuu = ['so-lieu-nen'];
      const dsKhoa = viec.map((id) => `viec:${id}`);
      let phut = 0;
      const luuVao = async (kh: string): Promise<void> => {
        phut++;
        const goc = Date.parse('2026-06-02T02:00:00.000Z') + phut * 60_000;
        datDongHo(() => new Date(goc));
        doi(await luu(k, kh, { thu: phut }));
        khoaDaLuu.push(kh);
      };
      for (const kh of dsKhoa.slice(0, 21)) await luuVao(kh);
      expect(await rieng.db.banNhap.count({ where: { taiKhoanId: tk.id } })).toBe(22);
      // Không đủ 30 việc khác nhau để vượt trần bằng khóa thật thì chèn thẳng các dòng cũ (khóa hợp lệ về dạng) cho đủ 30.
      const conThieu = 30 - 22;
      for (let i = 0; i < conThieu; i++) {
        await rieng.db.banNhap.create({
          data: { taiKhoanId: tk.id, khoa: `viec:${900_000 + i}`, duLieu: { cu: i }, capNhatLuc: new Date(Date.parse('2026-05-01T00:00:00Z') + i * 60_000) },
        });
      }
      expect(await rieng.db.banNhap.count({ where: { taiKhoanId: tk.id } })).toBe(30);
      // Ghi đè một bản đã có: vẫn 30, không ai bị đẩy ra.
      await luuVao(dsKhoa[0]!);
      expect(await rieng.db.banNhap.count({ where: { taiKhoanId: tk.id } })).toBe(30);
      // Bản thứ 31: bản cũ nhất (viec:900000, tháng 5) bị xóa.
      expect(viec.length).toBeGreaterThan(21);
      await luuVao(dsKhoa[21]!);
      const con = (await rieng.db.banNhap.findMany({ where: { taiKhoanId: tk.id }, select: { khoa: true } })).map((x) => x.khoa);
      expect(con).toHaveLength(30);
      expect(con).not.toContain('viec:900000');
      expect(con).toContain('viec:900001');
      expect(con).toContain(dsKhoa[21]);
      expect(con).toContain('so-lieu-nen');
      // Bản của tài khoản khác còn nguyên.
      expect(doi<BanNhap>(await lay(kKhac, 'so-lieu-nen')).duLieu).toEqual({ cua: 'khác' });
      expect(await rieng.db.banNhap.count({ where: { taiKhoanId: khac.id } })).toBe(1);
    } finally {
      veDongHoThat();
      await rieng.dong();
    }
  });
});
