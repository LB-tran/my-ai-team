// Chống dò mật khẩu (ARCHITECTURE.md mục 6.3, 9.3; đặc tả 3.3.7): sai 5 lần thì tạm khóa 15 phút.
// Điều kiện "Đạt khi" thứ ba của đợt 1.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// Bọc hàm xác minh thật để ĐẾM số lần xác minh mật khẩu (bất biến mục 9.3), không đổi hành vi.
vi.mock('@/auth/password', async (nhapGoc) => {
  const goc = await nhapGoc<typeof import('@/auth/password')>();
  return { ...goc, xacMinhMatKhau: vi.fn(goc.xacMinhMatKhau) };
});

import { xacMinhMatKhau } from '@/auth/password';
import { datDongHo } from '@/core/thoi-gian';
import { env } from '@/models/env';
import { giaoDich } from '@/services/giao-dich';
import { matKhauMoi, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { TaiKhoanThu } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, setCookiePhien, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const PHUT = 60_000;
const demXacMinh = vi.mocked(xacMinhMatKhau);

let bo: BoThu;
let stt = 0;

/** Lệch đồng hồ của máy chủ so với giờ thật. */
function tuaDongHo(lechMs: number): void {
  datDongHo(() => new Date(Date.now() + lechMs));
}

async function taiKhoanMoi(them: { biKhoa?: boolean } = {}): Promise<TaiKhoanThu> {
  stt++;
  return taoTaiKhoan(bo.db, { tenDangNhap: `bnc_khoa${stt}`, quyen: 'LANH_DAO', ...them });
}

const saiMatKhau = (tk: TaiKhoanThu) => new Khach(bo.app).dangNhap(tk.tenDangNhap, `${tk.matKhau}-sai`);
const dungMatKhau = (tk: TaiKhoanThu) => new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau);
const docTk = (tk: TaiKhoanThu) => bo.db.taiKhoan.findUniqueOrThrow({ where: { id: tk.id } });

beforeAll(async () => {
  bo = await dungUngDung();
});
afterEach(() => datDongHo(null));
afterAll(() => bo.dong());

describe('Cấu hình mặc định đúng đặc tả', () => {
  it('5 lần sai, khóa 15 phút, hết phiên sau 30 phút', () => {
    expect(env.LOGIN_MAX_FAILURES).toBe(5);
    expect(env.LOGIN_LOCK_MINUTES).toBe(15);
    expect(env.SESSION_IDLE_MINUTES).toBe(30);
    expect(env.SESSION_ABSOLUTE_HOURS).toBe(12);
    expect(env.LOGIN_RATE_LIMIT).toBe(300);
  });
});

describe('Sai 5 lần thì tạm khóa 15 phút', () => {
  it('bốn lần sai đầu: INVALID_CREDENTIALS; lần thứ năm: ACCOUNT_TEMP_LOCKED kèm số phút', async () => {
    const tk = await taiKhoanMoi();
    for (let i = 1; i <= 4; i++) {
      const res = await saiMatKhau(tk);
      expect(res.status).toBe(401);
      expect(maLoi(res), `lần ${i}`).toBe('INVALID_CREDENTIALS');
      expect((await docTk(tk)).soLanSai).toBe(i);
      expect((await docTk(tk)).khoaDen).toBeNull();
    }
    const lan5 = await saiMatKhau(tk);
    expect(lan5.status).toBe(401);
    expect(lan5.body).toEqual({
      error: {
        code: 'ACCOUNT_TEMP_LOCKED',
        message: 'Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng 15 phút.',
        details: { conPhut: 15 },
      },
    });
    const sau = await docTk(tk);
    expect(sau.soLanSai).toBe(0);
    const con = sau.khoaDen!.getTime() - Date.now();
    expect(con).toBeGreaterThan(14.9 * PHUT);
    expect(con).toBeLessThanOrEqual(15 * PHUT);
  });

  it('đang tạm khóa: mật khẩu ĐÚNG cũng bị từ chối, không tạo phiên, không xác minh mật khẩu', async () => {
    const tk = await taiKhoanMoi();
    for (let i = 0; i < 5; i++) await saiMatKhau(tk);
    const phienTruoc = await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } });

    demXacMinh.mockClear();
    const dung = await dungMatKhau(tk);
    expect(dung.status).toBe(401);
    expect(maLoi(dung)).toBe('ACCOUNT_TEMP_LOCKED');
    expect(setCookiePhien(dung)).toBeUndefined();
    const sai = await saiMatKhau(tk);
    expect(maLoi(sai)).toBe('ACCOUNT_TEMP_LOCKED');
    // Phản hồi khi đúng và khi sai giống hệt nhau: không hé lộ mật khẩu đúng hay sai.
    expect(dung.body).toEqual(sai.body);
    expect(demXacMinh).toHaveBeenCalledTimes(0);
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(phienTruoc);
    // Thử tiếp trong lúc khóa không kéo dài thời gian khóa.
    const khoaDen = (await docTk(tk)).khoaDen!.getTime();
    for (let i = 0; i < 7; i++) await saiMatKhau(tk);
    expect((await docTk(tk)).khoaDen!.getTime()).toBe(khoaDen);
  });

  it('qua 15 phút (thay đồng hồ) thì vào lại được; trước đó một giây thì chưa', async () => {
    const tk = await taiKhoanMoi();
    for (let i = 0; i < 5; i++) await saiMatKhau(tk);

    tuaDongHo(10 * PHUT);
    const giua = await dungMatKhau(tk);
    expect(maLoi(giua)).toBe('ACCOUNT_TEMP_LOCKED');
    expect(giua.body.error.details.conPhut).toBe(5);
    expect(cauLoi(giua)).toBe('Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng 5 phút.');

    tuaDongHo(15 * PHUT - 5_000);
    const sat = await dungMatKhau(tk);
    expect(maLoi(sat)).toBe('ACCOUNT_TEMP_LOCKED');
    expect(sat.body.error.details.conPhut).toBe(1);

    tuaDongHo(15 * PHUT + 1_000);
    const sau = await dungMatKhau(tk);
    expect(sau.status).toBe(200);
    expect(setCookiePhien(sau)).toBeDefined();
    const t = await docTk(tk);
    expect(t.soLanSai).toBe(0);
    expect(t.khoaDen).toBeNull();
  });

  it('hết khóa thì bộ đếm bắt đầu lại từ 0: phải sai đủ 5 lần nữa mới khóa lần hai', async () => {
    const tk = await taiKhoanMoi();
    for (let i = 0; i < 5; i++) await saiMatKhau(tk);
    tuaDongHo(15 * PHUT + 1_000);
    for (let i = 1; i <= 4; i++) expect(maLoi(await saiMatKhau(tk)), `lần ${i}`).toBe('INVALID_CREDENTIALS');
    expect(maLoi(await saiMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
    // Lần khóa thứ hai cũng 15 phút tính từ lúc khóa.
    tuaDongHo(30 * PHUT + 2_000);
    expect((await dungMatKhau(tk)).status).toBe(200);
  });

  it('đăng nhập đúng đưa bộ đếm về 0', async () => {
    const tk = await taiKhoanMoi();
    for (let i = 0; i < 4; i++) await saiMatKhau(tk);
    expect((await dungMatKhau(tk)).status).toBe(200);
    expect((await docTk(tk)).soLanSai).toBe(0);
    for (let i = 0; i < 4; i++) expect(maLoi(await saiMatKhau(tk))).toBe('INVALID_CREDENTIALS');
    expect((await dungMatKhau(tk)).status).toBe(200);
  });

  it('bộ đếm theo từng tài khoản: khóa tài khoản này không ảnh hưởng tài khoản khác', async () => {
    const a = await taiKhoanMoi();
    const b = await taiKhoanMoi();
    for (let i = 0; i < 5; i++) await saiMatKhau(a);
    expect(maLoi(await dungMatKhau(a))).toBe('ACCOUNT_TEMP_LOCKED');
    expect((await dungMatKhau(b)).status).toBe(200);
  });

  it('tên đăng nhập viết hoa, có khoảng trắng hai đầu vẫn là một tài khoản (cùng một bộ đếm)', async () => {
    const tk = await taiKhoanMoi();
    const ten = tk.tenDangNhap;
    const cach = [ten.toUpperCase(), ` ${ten} `, ten[0]!.toUpperCase() + ten.slice(1), `\t${ten}`, ten];
    for (const [i, t] of cach.entries()) {
      const res = await new Khach(bo.app).dangNhap(t, `${tk.matKhau}-sai`);
      expect(maLoi(res), t).toBe(i < 4 ? 'INVALID_CREDENTIALS' : 'ACCOUNT_TEMP_LOCKED');
    }
  });

  it('phiên đang mở không bị đuổi khi người khác dò sai mật khẩu, nhưng đăng nhập mới thì bị khóa', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (let i = 0; i < 5; i++) await saiMatKhau(tk);
    expect((await k.get('/api/auth/me')).status).toBe(200);
    expect(maLoi(await dungMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
  });
});

describe('Ba mã lỗi đăng nhập (mục 6.3)', () => {
  it('sai mật khẩu và tài khoản không tồn tại: cùng một phản hồi INVALID_CREDENTIALS', async () => {
    const tk = await taiKhoanMoi();
    const sai = await saiMatKhau(tk);
    const khongCo = await new Khach(bo.app).dangNhap('bnc_khong_ton_tai', matKhauMoi());
    const saiMau = await new Khach(bo.app).dangNhap('Tên Có Dấu Và Cách', matKhauMoi());
    for (const res of [sai, khongCo, saiMau]) {
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: { code: 'INVALID_CREDENTIALS', message: 'Tên đăng nhập hoặc mật khẩu chưa đúng.' } });
      expect(setCookiePhien(res)).toBeUndefined();
    }
  });

  it('tài khoản không tồn tại vẫn tốn đúng một lần xác minh (thời gian phản hồi không khác)', async () => {
    demXacMinh.mockClear();
    await new Khach(bo.app).dangNhap('bnc_khong_ton_tai', matKhauMoi());
    expect(demXacMinh).toHaveBeenCalledTimes(1);
    demXacMinh.mockClear();
    await saiMatKhau(await taiKhoanMoi());
    expect(demXacMinh).toHaveBeenCalledTimes(1);
  });

  it('tài khoản không tồn tại không bao giờ báo tạm khóa, dù thử bao nhiêu lần', async () => {
    for (let i = 0; i < 8; i++) {
      expect(maLoi(await new Khach(bo.app).dangNhap('bnc_ma_troi', matKhauMoi()))).toBe('INVALID_CREDENTIALS');
    }
  });

  it('bị quản trị khóa: mật khẩu đúng → ACCOUNT_DISABLED; mật khẩu sai → INVALID_CREDENTIALS', async () => {
    const tk = await taiKhoanMoi({ biKhoa: true });
    const sai = await saiMatKhau(tk);
    expect(sai.body).toEqual({ error: { code: 'INVALID_CREDENTIALS', message: 'Tên đăng nhập hoặc mật khẩu chưa đúng.' } });
    const dung = await dungMatKhau(tk);
    expect(dung.status).toBe(401);
    expect(dung.body).toEqual({ error: { code: 'ACCOUNT_DISABLED', message: 'Tài khoản đã bị khóa. Liên hệ quản trị.' } });
    expect(setCookiePhien(dung)).toBeUndefined();
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(0);
  });

  it('tài khoản bị quản trị khóa cũng bị tạm khóa sau 5 lần sai (không thành nơi dò mật khẩu)', async () => {
    const tk = await taiKhoanMoi({ biKhoa: true });
    for (let i = 0; i < 4; i++) expect(maLoi(await saiMatKhau(tk))).toBe('INVALID_CREDENTIALS');
    expect(maLoi(await saiMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
    expect(maLoi(await dungMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
  });

  it('thiếu ô, ô rỗng, sai kiểu → 400 VALIDATION_ERROR, không tính vào bộ đếm', async () => {
    const tk = await taiKhoanMoi();
    const than: unknown[] = [
      {},
      { tenDangNhap: tk.tenDangNhap },
      { matKhau: tk.matKhau },
      { tenDangNhap: tk.tenDangNhap, matKhau: '' },
      { tenDangNhap: '', matKhau: tk.matKhau },
      { tenDangNhap: tk.tenDangNhap, matKhau: 12345678901 },
      { tenDangNhap: [tk.tenDangNhap], matKhau: tk.matKhau },
      { tenDangNhap: { $ne: null }, matKhau: { $ne: null } },
      { tenDangNhap: tk.tenDangNhap, matKhau: 'x'.repeat(1025) },
      { tenDangNhap: tk.tenDangNhap, matKhau: `${tk.matKhau}\u0000` },
      [],
      null,
      'chuoi',
    ];
    for (const b of than) {
      const res = await new Khach(bo.app).goi('POST', '/api/auth/login', { tho: { kieu: 'application/json', noiDung: JSON.stringify(b) } });
      expect(res.status, JSON.stringify(b)).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
    expect((await docTk(tk)).soLanSai).toBe(0);
  });
});

describe('Chạy đua: nhiều yêu cầu cùng lúc không vượt bất biến mục 9.3', () => {
  it('40 yêu cầu sai cùng lúc: không quá 5 lần xác minh, tài khoản bị khóa', async () => {
    const tk = await taiKhoanMoi();
    demXacMinh.mockClear();
    const kq = await Promise.all(Array.from({ length: 40 }, () => saiMatKhau(tk)));
    expect(demXacMinh.mock.calls.length).toBeLessThanOrEqual(5);
    expect(demXacMinh.mock.calls.length).toBe(5);
    expect(kq.every((r) => r.status === 401)).toBe(true);
    const ma = kq.map((r) => maLoi(r));
    expect(ma.filter((m) => m === 'INVALID_CREDENTIALS').length).toBeLessThanOrEqual(4);
    expect(ma.every((m) => m === 'INVALID_CREDENTIALS' || m === 'ACCOUNT_TEMP_LOCKED')).toBe(true);
    const t = await docTk(tk);
    expect(t.khoaDen!.getTime()).toBeGreaterThan(Date.now() + 14 * PHUT);
    expect(t.soLanSai).toBe(0);
    expect(maLoi(await dungMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
  });

  it('lặp 5 đợt, mỗi đợt 12 yêu cầu sai cùng lúc trên tài khoản mới: lần nào cũng không quá 5 lần xác minh', async () => {
    for (let dot = 0; dot < 5; dot++) {
      const tk = await taiKhoanMoi();
      demXacMinh.mockClear();
      await Promise.all(Array.from({ length: 12 }, () => saiMatKhau(tk)));
      expect(demXacMinh.mock.calls.length, `đợt ${dot}`).toBeLessThanOrEqual(5);
      expect((await docTk(tk)).khoaDen).not.toBeNull();
    }
  });

  it('đang có 4 lượt sai, bắn 30 yêu cầu sai cùng lúc: chỉ thêm đúng 1 lần xác minh', async () => {
    const tk = await taiKhoanMoi();
    for (let i = 0; i < 4; i++) await saiMatKhau(tk);
    demXacMinh.mockClear();
    const kq = await Promise.all(Array.from({ length: 30 }, () => saiMatKhau(tk)));
    expect(demXacMinh.mock.calls.length).toBe(1);
    expect(kq.every((r) => maLoi(r) === 'ACCOUNT_TEMP_LOCKED')).toBe(true);
  });

  it('trộn 1 yêu cầu đúng với 39 yêu cầu sai: số lần xác minh không quá 2 × 5 (hệ quả đã biết của mục 9.3)', async () => {
    const tk = await taiKhoanMoi();
    demXacMinh.mockClear();
    const kq = await Promise.all(Array.from({ length: 40 }, (_, i) => (i === 20 ? dungMatKhau(tk) : saiMatKhau(tk))));
    expect(demXacMinh.mock.calls.length).toBeLessThanOrEqual(10);
    expect(kq.filter((r) => r.status === 200).length).toBeLessThanOrEqual(1);
    // Dù đan xen thế nào, kết cục vẫn là tài khoản bị tạm khóa (39 lần sai).
    expect((await docTk(tk)).khoaDen!.getTime()).toBeGreaterThan(Date.now());
  });

  it('đăng nhập sai và đổi mật khẩu sai cùng lúc dùng chung một bộ đếm', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    demXacMinh.mockClear();
    await Promise.all([
      ...Array.from({ length: 10 }, () => saiMatKhau(tk)),
      ...Array.from({ length: 10 }, () => k.banSao().post('/api/auth/change-password', { matKhauHienTai: `${tk.matKhau}-sai`, matKhauMoi: matKhauMoi() })),
    ]);
    expect(demXacMinh.mock.calls.length).toBeLessThanOrEqual(5);
    expect((await docTk(tk)).khoaDen).not.toBeNull();
  });
});

describe('Đổi mật khẩu sai cũng tính vào bộ đếm', () => {
  it('5 lần sai mật khẩu hiện tại: tạm khóa, đuổi mọi phiên, đăng nhập đúng cũng bị từ chối', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const k2 = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (let i = 1; i <= 4; i++) {
      const res = await k.post('/api/auth/change-password', { matKhauHienTai: `${tk.matKhau}-sai`, matKhauMoi: matKhauMoi() });
      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: 'Mật khẩu hiện tại chưa đúng.',
        details: [{ path: 'matKhauHienTai', message: 'Mật khẩu hiện tại chưa đúng.' }],
      });
      expect((await docTk(tk)).soLanSai).toBe(i);
    }
    const lan5 = await k.post('/api/auth/change-password', { matKhauHienTai: `${tk.matKhau}-sai`, matKhauMoi: matKhauMoi() });
    expect(lan5.status).toBe(400);
    expect(lan5.body.error.details[0].path).toBe('matKhauHienTai');
    expect(cauLoi(lan5)).toBe('Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng 15 phút.');
    expect((await docTk(tk)).khoaDen).not.toBeNull();
    // Người giữ phiên không biết mật khẩu: mọi phiên bị thu hồi.
    expect((await k.get('/api/auth/me')).status).toBe(401);
    expect((await k2.get('/api/auth/me')).status).toBe(401);
    expect(maLoi(await dungMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
    // Mật khẩu không đổi.
    tuaDongHo(15 * PHUT + 1_000);
    expect((await dungMatKhau(tk)).status).toBe(200);
  });

  it('3 lần đăng nhập sai + 2 lần đổi mật khẩu sai = khóa', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (let i = 0; i < 3; i++) await saiMatKhau(tk);
    const lan4 = await k.post('/api/auth/change-password', { matKhauHienTai: `${tk.matKhau}-sai`, matKhauMoi: matKhauMoi() });
    expect(cauLoi(lan4)).toBe('Mật khẩu hiện tại chưa đúng.');
    const lan5 = await k.post('/api/auth/change-password', { matKhauHienTai: `${tk.matKhau}-sai`, matKhauMoi: matKhauMoi() });
    expect(cauLoi(lan5)).toMatch(/^Tài khoản tạm khóa vì nhập sai 5 lần\./);
    expect(maLoi(await dungMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
  });

  it('đang tạm khóa: đổi mật khẩu với mật khẩu hiện tại ĐÚNG cũng bị từ chối, mật khẩu không đổi', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (let i = 0; i < 5; i++) await saiMatKhau(tk);
    const bamTruoc = (await docTk(tk)).matKhauBam;
    demXacMinh.mockClear();
    const res = await k.post('/api/auth/change-password', { matKhauHienTai: tk.matKhau, matKhauMoi: matKhauMoi() });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe('matKhauHienTai');
    expect(demXacMinh).toHaveBeenCalledTimes(0);
    expect((await docTk(tk)).matKhauBam).toBe(bamTruoc);
  });

  it('gõ mật khẩu mới chưa đạt nhiều lần (mật khẩu hiện tại đúng) không tự khóa mình', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (let i = 0; i < 8; i++) {
      const res = await k.post('/api/auth/change-password', { matKhauHienTai: tk.matKhau, matKhauMoi: 'a'.repeat(9) });
      expect(res.status).toBe(400);
      expect(res.body.error.details[0].path).toBe('matKhauMoi');
    }
    const t = await docTk(tk);
    expect(t.soLanSai).toBe(0);
    expect(t.khoaDen).toBeNull();
  });
});

describe('Không có trạng thái kẹt', () => {
  it('tiến trình chết giữa lúc giữ chỗ lượt thứ 5 và lúc đặt khóa: tài khoản tự khóa rồi tự mở, không kẹt vĩnh viễn', async () => {
    const tk = await taiKhoanMoi();
    // Mô phỏng: bộ đếm đã chạm ngưỡng nhưng chưa có mốc khóa, và không ai động tới từ 10 phút trước.
    await giaoDich(bo.db, (tx) =>
      tx.taiKhoan.update({ where: { id: tk.id }, data: { soLanSai: 5, khoaDen: null, capNhatLuc: new Date(Date.now() - 10 * PHUT) } }),
    );
    const res = await dungMatKhau(tk);
    expect(maLoi(res)).toBe('ACCOUNT_TEMP_LOCKED');
    const t = await docTk(tk);
    expect(t.soLanSai).toBe(0);
    expect(t.khoaDen!.getTime()).toBeGreaterThan(Date.now() + 14 * PHUT);
    tuaDongHo(15 * PHUT + 1_000);
    expect((await dungMatKhau(tk)).status).toBe(200);
  });
});

describe('Giới hạn tần suất đăng nhập theo địa chỉ IP', () => {
  it('vượt LOGIN_RATE_LIMIT → 429 RATE_LIMITED, kể cả khi mật khẩu đúng', async () => {
    const rieng = await dungUngDung({ env: { LOGIN_RATE_LIMIT: 3 } });
    try {
      const tk = await taoTaiKhoan(rieng.db, { tenDangNhap: 'bnc_tan_suat', quyen: 'LANH_DAO' });
      for (let i = 0; i < 3; i++) {
        expect((await new Khach(rieng.app).dangNhap('bnc_khong_co', matKhauMoi())).status).toBe(401);
      }
      const res = await new Khach(rieng.app).dangNhap(tk.tenDangNhap, tk.matKhau);
      expect(res.status).toBe(429);
      expect(maLoi(res)).toBe('RATE_LIMITED');
      expect(setCookiePhien(res)).toBeUndefined();
      // Các API khác không bị ảnh hưởng.
      expect((await new Khach(rieng.app).get('/api/he-thong/trang-thai')).status).toBe(200);
    } finally {
      await rieng.dong();
    }
  });

  it('header X-Forwarded-For giả không lách được giới hạn khi TRUST_PROXY = 0', async () => {
    const rieng = await dungUngDung({ env: { LOGIN_RATE_LIMIT: 3 } });
    try {
      for (let i = 0; i < 3; i++) {
        await new Khach(rieng.app).dangNhap('bnc_khong_co', matKhauMoi(), { 'X-Forwarded-For': `10.9.8.${i}` });
      }
      const res = await new Khach(rieng.app).dangNhap('bnc_khong_co', matKhauMoi(), { 'X-Forwarded-For': '10.9.8.77' });
      expect(res.status).toBe(429);
    } finally {
      await rieng.dong();
    }
  });
});

describe('Tài khoản đơn vị cũng theo đúng quy tắc', () => {
  it('đơn vị sai 5 lần → khóa; qua 15 phút → vào được', async () => {
    const tk = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu khóa 01', 'dux_khoa01');
    for (let i = 0; i < 4; i++) expect(maLoi(await saiMatKhau(tk))).toBe('INVALID_CREDENTIALS');
    expect(maLoi(await saiMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
    expect(maLoi(await dungMatKhau(tk))).toBe('ACCOUNT_TEMP_LOCKED');
    tuaDongHo(15 * PHUT + 1_000);
    const sau = await dungMatKhau(tk);
    expect(sau.status).toBe(200);
    expect(sau.body.data.toi.quyen).toBe('DON_VI');
  });
});
