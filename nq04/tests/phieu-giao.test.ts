// Danh sách giao tài khoản (phiếu giao), tải một lần (ARCHITECTURE.md mục 6.6; đặc tả 3.3.4).
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { datDongHo } from '@/core/thoi-gian';
import { dungDanCu, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { KIEU_DOCX, Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { doanVan, docPhieu, soNgatTrang, taiPhieu } from './helpers/phieu';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';
import { docZip } from './helpers/zip';

const PHUT = 60_000;
const CAU_GONE = 'Danh sách này chỉ tải được một lần và không còn nữa. Dùng chức năng đặt lại mật khẩu nếu cần cấp lại.';

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;
let n = 0;
const moi = (): string => String(++n).padStart(3, '0');
const tuaDongHo = (lechMs: number): void => datDongHo(() => new Date(Date.now() + lechMs));

async function dichMoi(soLuong: number): Promise<(TaiKhoanThu & { tenDonVi: string })[]> {
  const ds: (TaiKhoanThu & { tenDonVi: string })[] = [];
  for (let i = 0; i < soLuong; i++) {
    const s = moi();
    ds.push(await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu phiếu ${s}`, `dux_phieu${s}`));
  }
  return ds;
}

/** Cấp lại hàng loạt bằng `k`, trả token phiếu giao. */
async function capLai(ids: number[], k: Khach = qt): Promise<{ token: string; soPhieu: number; hetHanLuc: string }> {
  const res = await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids });
  expect(res.status, JSON.stringify(res.body)).toBe(200);
  return res.body.data.phieu as { token: string; soPhieu: number; hetHanLuc: string };
}

async function doiHoiGone(k: Khach, token: string): Promise<void> {
  const res = await k.post(`/api/quan-tri/phieu-giao/${token}/tai`);
  expect(res.status).toBe(410);
  expect(res.body).toEqual({ error: { code: 'GONE', message: CAU_GONE } });
}

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
});
afterEach(() => datDongHo(null));
afterAll(() => bo.dong());

describe('Tải một lần', () => {
  it('lần đầu: tệp Word, tên tệp do máy chủ đặt, không lưu đệm; lần hai → 410 GONE', async () => {
    const dich = await dichMoi(3);
    const phieu = await capLai(dich.map((d) => d.id));
    expect(phieu.soPhieu).toBe(3);
    expect(phieu.token).toMatch(/^[A-Za-z0-9_-]{43}$/);

    const res = await taiPhieu(qt, phieu.token);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe(KIEU_DOCX);
    expect(res.headers['content-disposition']).toMatch(/^attachment; filename="phieu-giao-tai-khoan-\d{8}-\d{4}\.docx"$/);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    const tep = res.body as Buffer;
    expect(Number(res.headers['content-length'])).toBe(tep.length);
    expect(tep.subarray(0, 2).toString('latin1')).toBe('PK');
    expect([...docZip(tep).keys()]).toContain('word/document.xml');

    await doiHoiGone(qt, phieu.token);
    await doiHoiGone(qt.banSao(), phieu.token);
  });

  it('hai yêu cầu tải cùng lúc: đúng một yêu cầu nhận tệp', async () => {
    const dich = await dichMoi(1);
    const phieu = await capLai([dich[0]!.id]);
    const kq = await Promise.all([taiPhieu(qt, phieu.token), taiPhieu(qt.banSao(), phieu.token), taiPhieu(qt.banSao(), phieu.token)]);
    expect(kq.map((r) => r.status).sort()).toEqual([200, 410, 410]);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'phieu_giao.tai' } })).toBeGreaterThan(0);
  });

  it('người khác (một quản trị khác) → 410, và KHÔNG làm mất danh sách của người tạo', async () => {
    const s = moi();
    const tkKhac = await taoTaiKhoan(bo.db, { tenDangNhap: `bnc_qtphieu${s}`, quyen: 'QUAN_TRI' });
    const khac = await vao(bo.app, tkKhac.tenDangNhap, tkKhac.matKhau);
    const dich = await dichMoi(2);
    const phieu = await capLai(dich.map((d) => d.id));
    await doiHoiGone(khac, phieu.token);
    await doiHoiGone(khac, phieu.token);
    const res = await taiPhieu(qt, phieu.token);
    expect(res.status).toBe(200);
    expect(docPhieu(res.body as Buffer)).toHaveLength(2);
  });

  it('token lạ, token gần đúng, token có ký tự đặc biệt → 410 hoặc 400, không lộ token có tồn tại hay không', async () => {
    const dich = await dichMoi(1);
    const phieu = await capLai([dich[0]!.id]);
    await doiHoiGone(qt, 'A'.repeat(43));
    await doiHoiGone(qt, `${phieu.token.slice(0, -1)}${phieu.token.endsWith('A') ? 'B' : 'A'}`);
    await doiHoiGone(qt, phieu.token.toLowerCase() === phieu.token ? phieu.token.toUpperCase() : phieu.token.toLowerCase());
    for (const t of ['__proto__', 'constructor', 'toString', '%2e%2e', "x'--"]) {
      const res = await qt.post(`/api/quan-tri/phieu-giao/${t}/tai`);
      expect([400, 410], t).toContain(res.status);
    }
    expect((await qt.post(`/api/quan-tri/phieu-giao/${'a'.repeat(129)}/tai`)).status).toBe(400);
    // Danh sách thật vẫn còn nguyên sau các lần dò.
    expect((await taiPhieu(qt, phieu.token)).status).toBe(200);
  });

  it('sau khi máy chủ khởi động lại (kho trong bộ nhớ mất) → 410; mật khẩu đã đổi vẫn giữ, cần cấp lại lần nữa', async () => {
    const dich = await dichMoi(1);
    const phieu = await capLai([dich[0]!.id]);
    const moiBat = bo.khoiDongLai();
    const k = new Khach(moiBat.app);
    k.token = qt.token;
    k.csrf = qt.csrf;
    expect((await k.get('/api/auth/me')).status).toBe(200); // phiên nằm trong CSDL nên còn
    await doiHoiGone(k, phieu.token);
    // Tiến trình cũ (nếu còn) vẫn giữ bản của nó; tiến trình mới thì không có.
    expect((await new Khach(moiBat.app).dangNhap(dich[0]!.tenDangNhap, dich[0]!.matKhau)).status).toBe(401);
    const lai = await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dich[0]!.id] });
    expect(lai.status).toBe(200);
    expect((await taiPhieu(k, lai.body.data.phieu.token as string)).status).toBe(200);
  });

  it('quá 30 phút chưa tải → 410', async () => {
    const dich = await dichMoi(1);
    const phieu = await capLai([dich[0]!.id]);
    expect(new Date(phieu.hetHanLuc).getTime() - Date.now()).toBeGreaterThan(29 * PHUT);
    expect(new Date(phieu.hetHanLuc).getTime() - Date.now()).toBeLessThanOrEqual(30 * PHUT);
    tuaDongHo(20 * PHUT);
    expect((await qt.post('/api/auth/hoat-dong')).status).toBe(204);
    tuaDongHo(30 * PHUT + 1_000);
    await doiHoiGone(qt, phieu.token);
  });

  it('tải bằng GET không có: chỉ POST kèm CSRF token mới tải được (liên kết dán vào thanh địa chỉ không tải được)', async () => {
    const dich = await dichMoi(1);
    const phieu = await capLai([dich[0]!.id]);
    const get = await qt.get(`/api/quan-tri/phieu-giao/${phieu.token}/tai`);
    expect(get.status).toBe(404);
    const khongCsrf = await qt.post(`/api/quan-tri/phieu-giao/${phieu.token}/tai`, undefined, { csrf: false });
    expect(khongCsrf.status).toBe(403);
    expect((await taiPhieu(qt, phieu.token)).status).toBe(200);
  });
});

describe('Nội dung tệp Word', () => {
  it('mỗi tài khoản một phiếu, một trang; có tên đơn vị, tên đăng nhập, mật khẩu tạm, lời nhắc; không có tài khoản nào khác', async () => {
    const dich = await dichMoi(4);
    const ngoai = await dichMoi(1);
    const phieu = await capLai(dich.map((d) => d.id));
    const tep = (await taiPhieu(qt, phieu.token)).body as Buffer;
    const ds = docPhieu(tep);
    expect(ds).toHaveLength(4);
    expect(soNgatTrang(tep)).toBe(3);
    expect(ds.map((p) => p.tenDangNhap).sort()).toEqual(dich.map((d) => d.tenDangNhap).sort());
    expect(ds.map((p) => p.capCho).sort()).toEqual(dich.map((d) => d.tenDonVi).sort());
    expect(new Set(ds.map((p) => p.matKhauTam)).size).toBe(4);
    for (const p of ds) expect(p.matKhauTam).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{12}$/);

    const doan = doanVan(tep);
    const dem = (cau: string): number => doan.filter((d) => d === cau).length;
    expect(dem('Ban Nội chính Tỉnh ủy Thanh Hóa')).toBe(4);
    expect(dem('PHIẾU GIAO TÀI KHOẢN')).toBe(4);
    expect(dem('Lần đăng nhập đầu tiên phải đổi mật khẩu. Mật khẩu mới tối thiểu 10 ký tự.')).toBe(4);
    expect(dem('Nhập sai 5 lần, tài khoản tạm khóa 15 phút.')).toBe(4);
    expect(dem('Quên mật khẩu: liên hệ quản trị để được cấp mật khẩu tạm mới.')).toBe(4);
    const toanVan = doan.join('\n');
    expect(toanVan).not.toContain(ngoai[0]!.tenDangNhap);
    expect(toanVan).not.toContain('quantri');
    // Không có bản băm, không có mật khẩu cũ.
    expect(toanVan).not.toMatch(/argon2/);
    for (const d of dich) expect(toanVan).not.toContain(d.matKhau);
  });

  it('lời nhắc trong phiếu theo đúng cấu hình đang chạy (số lần sai, số phút khóa)', async () => {
    const rieng = await dungUngDung({ env: { LOGIN_MAX_FAILURES: 3, LOGIN_LOCK_MINUTES: 20 } });
    try {
      const dc = await dungDanCu(rieng);
      const k = await vao(rieng.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
      const res = await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dc.donViA.id] });
      const tep = (await taiPhieu(k, res.body.data.phieu.token as string)).body as Buffer;
      expect(doanVan(tep)).toContain('Nhập sai 3 lần, tài khoản tạm khóa 20 phút.');
    } finally {
      await rieng.dong();
    }
  });

  it('tài khoản của Ban trong phiếu ghi họ tên; tài khoản đơn vị ghi tên đơn vị', async () => {
    const s = moi();
    const ban = await taoTaiKhoan(bo.db, { tenDangNhap: `bnc_phieu${s}`, quyen: 'THAM_DINH', hoTen: `Cán bộ mẫu ${s}` });
    const dich = await dichMoi(1);
    const phieu = await capLai([ban.id, dich[0]!.id]);
    const ds = docPhieu((await taiPhieu(qt, phieu.token)).body as Buffer);
    const theoTen = new Map(ds.map((p) => [p.tenDangNhap, p.capCho]));
    expect(theoTen.get(ban.tenDangNhap)).toBe(`Cán bộ mẫu ${s}`);
    expect(theoTen.get(dich[0]!.tenDangNhap)).toBe(dich[0]!.tenDonVi);
  });

  it('mật khẩu tạm trong phiếu: đăng nhập được, buộc đổi mật khẩu; mật khẩu cũ hết hiệu lực; phiên cũ bị thu hồi', async () => {
    const dich = await dichMoi(2);
    const phienCu = await vao(bo.app, dich[0]!.tenDangNhap, dich[0]!.matKhau);
    const phieu = await capLai(dich.map((d) => d.id));
    expect((await phienCu.get('/api/auth/me')).status).toBe(401);
    const ds = docPhieu((await taiPhieu(qt, phieu.token)).body as Buffer);
    for (const d of dich) {
      const p = ds.find((x) => x.tenDangNhap === d.tenDangNhap)!;
      expect(maLoi(await new Khach(bo.app).dangNhap(d.tenDangNhap, d.matKhau))).toBe('INVALID_CREDENTIALS');
      const k = new Khach(bo.app);
      const dn = await k.dangNhap(d.tenDangNhap, p.matKhauTam);
      expect(dn.status).toBe(200);
      expect(dn.body.data.toi.phaiDoiMatKhau).toBe(true);
      expect(maLoi(await k.get('/api/don-vi/cua-toi'))).toBe('PASSWORD_CHANGE_REQUIRED');
    }
  });

  it('tài khoản đơn vị mới vào bằng phiếu, đổi mật khẩu xong chỉ thấy đúng đơn vị của mình', async () => {
    const dich = await dichMoi(2);
    const phieu = await capLai(dich.map((d) => d.id));
    const ds = docPhieu((await taiPhieu(qt, phieu.token)).body as Buffer);
    const p = ds.find((x) => x.tenDangNhap === dich[0]!.tenDangNhap)!;
    const k = new Khach(bo.app);
    await k.dangNhap(p.tenDangNhap, p.matKhauTam);
    const mk = `Mk-moi-${moi()}-${p.tenDangNhap.length}-đủ-dài`;
    expect((await k.doiMatKhau(p.matKhauTam, mk)).status).toBe(200);
    const cuaToi = await k.get('/api/don-vi/cua-toi');
    expect(cuaToi.status).toBe(200);
    expect(cuaToi.body.data.ten).toBe(dich[0]!.tenDonVi);
    expect((await k.get(`/api/don-vi/${dich[1]!.donViId}`)).status).toBe(404);
    expect((await k.get('/api/don-vi')).status).toBe(403);
  });
});

describe('Kho phiếu giao', () => {
  it('nhật ký ghi lần tải kèm số phiếu; token và mật khẩu tạm không nằm trong CSDL', async () => {
    const dich = await dichMoi(2);
    const truoc = await bo.db.nhatKy.count({ where: { hanhDong: 'phieu_giao.tai' } });
    const phieu = await capLai(dich.map((d) => d.id));
    // Trước khi tải: token không có trong CSDL.
    expect(bo.csdl.docTho().includes(Buffer.from(phieu.token))).toBe(false);
    const ds = docPhieu((await taiPhieu(qt, phieu.token)).body as Buffer);
    const nk = await bo.db.nhatKy.findMany({ where: { hanhDong: 'phieu_giao.tai' }, orderBy: { id: 'desc' } });
    expect(nk.length - truoc).toBe(1);
    expect(nk[0]).toMatchObject({ tenDangNhap: 'quantri', quyen: 'QUAN_TRI', chiTiet: { soPhieu: 2 } });
    const tho = bo.csdl.docTho();
    expect(tho.includes(Buffer.from(phieu.token))).toBe(false);
    for (const p of ds) expect(tho.includes(Buffer.from(p.matKhauTam))).toBe(false);
  });

  it('đã có 20 danh sách chưa tải: lần cấp lại thứ 21 bị từ chối TRƯỚC khi đổi mật khẩu nào', async () => {
    const rieng = await dungUngDung();
    try {
      const dc = await dungDanCu(rieng);
      const k = await vao(rieng.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
      const token: string[] = [];
      for (let i = 0; i < 20; i++) {
        const res = await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dc.donViA.id] });
        expect(res.status).toBe(200);
        token.push(res.body.data.phieu.token as string);
      }
      const bamTruoc = (await rieng.db.taiKhoan.findUniqueOrThrow({ where: { id: dc.donViB.id } })).matKhauBam;
      const res = await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dc.donViB.id] });
      expect(res.status).toBe(409);
      expect(maLoi(res)).toBe('INVALID_STATE');
      expect(cauLoi(res)).toMatch(/^Đang có 20 danh sách giao tài khoản chưa tải về\./);
      expect((await rieng.db.taiKhoan.findUniqueOrThrow({ where: { id: dc.donViB.id } })).matKhauBam).toBe(bamTruoc);
      expect((await new Khach(rieng.app).dangNhap(dc.donViB.tenDangNhap, dc.donViB.matKhau)).status).toBe(200);
      // Tải một danh sách về thì có chỗ lại. Danh sách cũ nhất vẫn còn (không bị âm thầm đẩy mất).
      expect((await taiPhieu(k, token[0]!)).status).toBe(200);
      expect((await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dc.donViB.id] })).status).toBe(200);
    } finally {
      await rieng.dong();
    }
  });

  it('đặt lại mật khẩu một tài khoản không dùng kho phiếu: mật khẩu tạm trả thẳng một lần trong phản hồi', async () => {
    const dich = await dichMoi(1);
    const res = await qt.post(`/api/quan-tri/tai-khoan/${dich[0]!.id}/dat-lai-mat-khau`);
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data).sort()).toEqual(['matKhauTam', 'taiKhoan']);
    expect(res.body.data.matKhauTam).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{12}$/);
    expect(res.headers['cache-control']).toBe('no-store');
  });
});
