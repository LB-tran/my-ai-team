// Phiên, cookie, CSRF, kiểm cùng nguồn, ALLOWED_HOSTS (ARCHITECTURE.md mục 6.4, 9.2; đặc tả 3.3.7).
import { createHash } from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { datDongHo } from '@/core/thoi-gian';
import { BANG, khachMoiCoMatKhau, mucTieuMoi } from './helpers/bang-endpoint';
import type { NguCanhBang } from './helpers/bang-endpoint';
import { dungDanCu, matKhauMoi, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { Khach, maLoi, setCookiePhien, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const PHUT = 60_000;
const GIO = 60 * PHUT;

let bo: BoThu;
let danCu: DanCu;
let nc: NguCanhBang;
let stt = 0;

const tuaDongHo = (lechMs: number): void => datDongHo(() => new Date(Date.now() + lechMs));
const taiKhoanMoi = (): Promise<TaiKhoanThu> => taoTaiKhoan(bo.db, { tenDangNhap: `bnc_phien${++stt}`, quyen: 'LANH_DAO' });

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  nc = { bo, danCu, quanTri: await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau) };
});
afterEach(() => datDongHo(null));
afterAll(() => bo.dong());

describe('Cookie phiên', () => {
  it('HttpOnly, SameSite=Strict, Path=/, hết hạn tuyệt đối 12 giờ; chạy HTTP thì không gắn Secure', async () => {
    const tk = await taiKhoanMoi();
    const res = await new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau);
    const dong = setCookiePhien(res)!;
    const phan = dong.split(';').map((s) => s.trim());
    expect(phan[0]).toMatch(/^nq04_sid=[A-Za-z0-9_-]{43}$/);
    expect(phan).toContain('HttpOnly');
    expect(phan).toContain('SameSite=Strict');
    expect(phan).toContain('Path=/');
    expect(phan).toContain(`Max-Age=${12 * 3600}`);
    expect(phan.some((p) => /^secure$/i.test(p))).toBe(false);
    expect(phan.some((p) => /^domain=/i.test(p))).toBe(false);
    // Chỉ đặt đúng một cookie.
    expect(res.headers['set-cookie']).toHaveLength(1);
  });

  it('COOKIE_SECURE=true thì luôn gắn Secure; auto + HTTPS qua proxy tin cậy thì gắn Secure và HSTS', async () => {
    const luon = await dungUngDung({ env: { COOKIE_SECURE: true } });
    const quaProxy = await dungUngDung({ env: { TRUST_PROXY: 1 } });
    try {
      const a = await taoTaiKhoan(luon.db, { tenDangNhap: 'bnc_secure', quyen: 'LANH_DAO' });
      expect(setCookiePhien(await new Khach(luon.app).dangNhap(a.tenDangNhap, a.matKhau))).toMatch(/;\s*Secure/i);

      const b = await taoTaiKhoan(quaProxy.db, { tenDangNhap: 'bnc_proxy', quyen: 'LANH_DAO' });
      const https = await new Khach(quaProxy.app).dangNhap(b.tenDangNhap, b.matKhau, { 'X-Forwarded-Proto': 'https' });
      expect(https.status).toBe(200);
      expect(setCookiePhien(https)).toMatch(/;\s*Secure/i);
      expect(https.headers['strict-transport-security']).toBe('max-age=31536000');
      const http = await new Khach(quaProxy.app).dangNhap(b.tenDangNhap, b.matKhau);
      expect(setCookiePhien(http)).not.toMatch(/;\s*Secure/i);
      expect(http.headers['strict-transport-security']).toBeUndefined();
    } finally {
      await luon.dong();
      await quaProxy.dong();
    }
  });

  it('X-Forwarded-Proto giả không bật được Secure hay HSTS khi TRUST_PROXY = 0', async () => {
    const tk = await taiKhoanMoi();
    const res = await new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau, { 'X-Forwarded-Proto': 'https' });
    expect(setCookiePhien(res)).not.toMatch(/;\s*Secure/i);
    expect(res.headers['strict-transport-security']).toBeUndefined();
  });

  it('CSDL chỉ lưu SHA-256 của token; thân phản hồi không chứa token', async () => {
    const tk = await taiKhoanMoi();
    const k = new Khach(bo.app);
    const res = await k.dangNhap(tk.tenDangNhap, tk.matKhau);
    const token = k.token!;
    expect(JSON.stringify(res.body)).not.toContain(token);
    const phien = await bo.db.phienDangNhap.findMany({ where: { taiKhoanId: tk.id } });
    expect(phien).toHaveLength(1);
    expect(phien[0]!.tokenBam).toBe(createHash('sha256').update(token, 'utf8').digest('hex'));
    expect(JSON.stringify(phien)).not.toContain(token);
    expect(bo.csdl.docTho().includes(Buffer.from(token))).toBe(false);
  });

  it('mỗi lần đăng nhập một phiên mới; cookie do kẻ khác cài sẵn không được dùng lại (chống cố định phiên)', async () => {
    const tk = await taiKhoanMoi();
    const caiSan = 'A'.repeat(43);
    const k = new Khach(bo.app);
    const res = await k.goi('POST', '/api/auth/login', { body: { tenDangNhap: tk.tenDangNhap, matKhau: tk.matKhau }, cookie: caiSan });
    expect(res.status).toBe(200);
    const moi = setCookiePhien(res)!.split(';')[0]!.slice('nq04_sid='.length);
    expect(moi).not.toBe(caiSan);
    expect((await new Khach(bo.app).get('/api/auth/me', { cookie: caiSan })).status).toBe(401);

    const lan2 = new Khach(bo.app);
    await lan2.dangNhap(tk.tenDangNhap, tk.matKhau);
    expect(lan2.token).not.toBe(moi);
    expect(lan2.csrf).not.toBe(res.body.data.csrfToken);
  });

  it('đăng xuất: xóa phiên ở máy chủ, xóa cookie; cookie cũ không dùng lại được', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const token = k.token!;
    const res = await k.post('/api/auth/logout');
    expect(res.status).toBe(204);
    expect(setCookiePhien(res)).toMatch(/^nq04_sid=;.*Expires=Thu, 01 Jan 1970/);
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(0);
    expect((await new Khach(bo.app).get('/api/auth/me', { cookie: token })).status).toBe(401);
  });

  it('đăng xuất chỉ xóa phiên đang dùng, không đuổi máy khác của cùng tài khoản', async () => {
    const tk = await taiKhoanMoi();
    const a = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const b = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    await a.dangXuat();
    expect((await b.get('/api/auth/me')).status).toBe(200);
  });
});

describe('Hết phiên sau 30 phút không thao tác', () => {
  it('29 phút 50 giây: còn; 30 phút 1 giây: hết, cookie bị xóa, phiên bị xóa khỏi CSDL', async () => {
    const tk = await taiKhoanMoi();
    const con = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const het = await vao(bo.app, tk.tenDangNhap, tk.matKhau);

    tuaDongHo(29 * PHUT + 50_000);
    expect((await con.get('/api/auth/me')).status).toBe(200);

    tuaDongHo(30 * PHUT + 1_000);
    const res = await het.get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(maLoi(res)).toBe('UNAUTHENTICATED');
    expect(setCookiePhien(res)).toMatch(/^nq04_sid=;/);
    // Phiên `con` vừa được làm mới ở phút 29 nên vẫn sống.
    expect((await con.get('/api/auth/me')).status).toBe(200);
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(1);
  });

  it('có thao tác thì phiên kéo dài: gọi API mỗi 20 phút vẫn sống sau 2 giờ', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (let phut = 20; phut <= 120; phut += 20) {
      tuaDongHo(phut * PHUT);
      expect((await k.get('/api/don-vi')).status, `phút ${phut}`).toBe(200);
    }
    tuaDongHo(120 * PHUT + 30 * PHUT + 1_000);
    expect((await k.get('/api/don-vi')).status).toBe(401);
  });

  it('POST /api/auth/hoat-dong làm mới mốc hoạt động', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    tuaDongHo(25 * PHUT);
    expect((await k.post('/api/auth/hoat-dong')).status).toBe(204);
    tuaDongHo(50 * PHUT);
    expect((await k.get('/api/auth/me')).status).toBe(200);
  });

  it('yêu cầu KHÔNG mang phiên hợp lệ (trang thái hệ thống, đăng nhập sai) không kéo dài phiên', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    tuaDongHo(25 * PHUT);
    // Endpoint công khai: gửi kèm cookie cũng không tính là thao tác.
    expect((await k.get('/api/he-thong/trang-thai')).status).toBe(200);
    await k.goi('POST', '/api/auth/login', { body: { tenDangNhap: tk.tenDangNhap, matKhau: `${tk.matKhau}-sai` } });
    tuaDongHo(30 * PHUT + 1_000);
    expect((await k.get('/api/auth/me')).status).toBe(401);
  });

  it('mốc hoạt động ghi CSDL tối đa một lần mỗi phút cho một phiên', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const doc = async () => (await bo.db.phienDangNhap.findFirstOrThrow({ where: { taiKhoanId: tk.id } })).hoatDongCuoiLuc.getTime();
    const moc0 = await doc();
    tuaDongHo(40_000);
    await k.get('/api/auth/me');
    expect(await doc()).toBe(moc0);
    tuaDongHo(61_000);
    await Promise.all(Array.from({ length: 5 }, () => k.get('/api/auth/me')));
    const moc1 = await doc();
    expect(moc1).toBeGreaterThan(moc0);
    tuaDongHo(90_000);
    await k.get('/api/auth/me');
    expect(await doc()).toBe(moc1);
  });

  it('SESSION_IDLE_MINUTES cấu hình được và được báo cho trình duyệt qua phutNhanRoi', async () => {
    const ngan = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 1 } });
    try {
      const tk = await taoTaiKhoan(ngan.db, { tenDangNhap: 'bnc_ngan', quyen: 'LANH_DAO' });
      const k = new Khach(ngan.app);
      const res = await k.dangNhap(tk.tenDangNhap, tk.matKhau);
      expect(res.body.data.toi.phutNhanRoi).toBe(1);
      tuaDongHo(61_000);
      expect((await k.get('/api/auth/me')).status).toBe(401);
    } finally {
      await ngan.dong();
    }
    const tk = await taiKhoanMoi();
    expect((await new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau)).body.data.toi.phutNhanRoi).toBe(30);
  });
});

// D1-08: với thời gian hết phiên ngắn, người đang thao tác không được bị đăng xuất. Hai phía phải khớp nhau:
// trình duyệt báo thao tác theo nhịp min(5 phút, 1/3 thời gian hết phiên), không dưới 15 giây
// (src/hooks/use-het-phien.ts); máy chủ ghi mốc hoạt động thưa nhất là min(1 phút, 1/3 thời gian hết phiên).
describe.each([1, 2, 30])('Gia hạn phiên khi SESSION_IDLE_MINUTES = %i (D1-08, đồng hồ giả)', (phut) => {
  const hetPhien = phut * PHUT;
  const gianCachGhi = Math.min(PHUT, hetPhien / 3);
  const nhipBao = Math.max(15_000, Math.min(5 * PHUT, hetPhien / 3));
  let rieng: BoThu;
  let gio = 0;
  let soTk = 0;

  const moPhien = async (): Promise<{ k: Khach; moc: () => Promise<number>; con: () => Promise<number> }> => {
    const tk = await taoTaiKhoan(rieng.db, { tenDangNhap: `bnc_nhip${phut}_${++soTk}`, quyen: 'LANH_DAO' });
    const k = await vao(rieng.app, tk.tenDangNhap, tk.matKhau);
    return {
      k,
      moc: async () => (await rieng.db.phienDangNhap.findFirstOrThrow({ where: { taiKhoanId: tk.id } })).hoatDongCuoiLuc.getTime(),
      con: () => rieng.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } }),
    };
  };

  beforeAll(async () => {
    rieng = await dungUngDung({ env: { SESSION_IDLE_MINUTES: phut } });
  });
  beforeEach(() => {
    gio = Date.parse('2027-05-10T02:00:00.000Z');
    datDongHo(() => new Date(gio));
  });
  afterAll(() => rieng.dong());

  it('nhịp báo của trình duyệt ngắn hơn hẳn thời gian hết phiên, và không ngắn hơn giãn cách ghi của máy chủ', () => {
    expect(nhipBao).toBeGreaterThanOrEqual(gianCachGhi);
    // Lỡ một lượt ghi (yêu cầu tới sớm vài mili giây) thì lượt sau vẫn kịp: hai nhịp vẫn chưa hết phiên.
    expect(2 * nhipBao).toBeLessThan(hetPhien);
  });

  it('máy chủ ghi mốc hoạt động thưa đúng mức: sớm hơn giãn cách 1 giây thì chưa ghi, đủ giãn cách thì ghi', async () => {
    const { k, moc } = await moPhien();
    const moc0 = await moc();
    expect(moc0).toBe(gio);
    gio = moc0 + gianCachGhi - 1000;
    expect((await k.get('/api/auth/me')).status).toBe(200);
    expect(await moc()).toBe(moc0);
    gio = moc0 + gianCachGhi;
    await Promise.all(Array.from({ length: 4 }, () => k.get('/api/auth/me')));
    expect(await moc()).toBe(moc0 + gianCachGhi);
  });

  it('người thao tác liên tục (trình duyệt báo đúng nhịp, có lệch mạng ±300 ms) giữ được phiên suốt 5 lần thời gian hết phiên', async () => {
    const { k, moc } = await moPhien();
    const batDau = gio;
    let treNhat = 0;
    for (let i = 1; i * nhipBao <= 5 * hetPhien; i++) {
      // Yêu cầu lẻ tới muộn 300 ms, yêu cầu chẵn tới đúng lúc: khoảng cách máy chủ thấy khi dài khi ngắn hơn nhịp.
      gio = batDau + i * nhipBao + (i % 2 === 1 ? 300 : 0);
      const res = await k.post('/api/auth/hoat-dong');
      expect(res.status, `lượt báo ${i}, giây thứ ${(gio - batDau) / 1000}`).toBe(204);
      treNhat = Math.max(treNhat, gio - (await moc()));
    }
    expect(gio - batDau).toBeGreaterThanOrEqual(4 * hetPhien);
    // Mốc trong CSDL không bao giờ cũ quá hai nhịp, nên luôn còn cách ngưỡng hết phiên.
    expect(treNhat).toBeLessThanOrEqual(2 * nhipBao);
    expect(treNhat).toBeLessThan(hetPhien);
    expect((await k.get('/api/auth/me')).status).toBe(200);
  });

  it('ngừng thao tác: còn 1 giây nữa mới đủ thời gian thì phiên còn; đủ thời gian thì hết, phiên bị xóa', async () => {
    const con = await moPhien();
    const het = await moPhien();
    const moc0 = await het.moc();
    gio = moc0 + hetPhien - 1000;
    expect((await con.k.get('/api/auth/me')).status).toBe(200);
    gio = moc0 + hetPhien;
    const res = await het.k.get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(maLoi(res)).toBe('UNAUTHENTICATED');
    expect(await het.con()).toBe(0);
    expect(await con.con()).toBe(1);
  });

  it('thao tác với nhịp CŨ cố định 5 phút: chỉ giữ được phiên khi thời gian hết phiên dài hơn 5 phút (lý do phải đổi nhịp)', async () => {
    const { k } = await moPhien();
    gio += 5 * PHUT;
    expect((await k.post('/api/auth/hoat-dong')).status).toBe(hetPhien > 5 * PHUT ? 204 : 401);
  });
});

describe('Hết hạn tuyệt đối 12 giờ', () => {
  it('thao tác đều đặn vẫn bị buộc đăng nhập lại sau 12 giờ', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (let phut = 25; phut < 12 * 60; phut += 25) {
      tuaDongHo(phut * PHUT);
      expect((await k.get('/api/auth/me')).status, `phút ${phut}`).toBe(200);
    }
    tuaDongHo(12 * GIO - 5_000);
    expect((await k.get('/api/auth/me')).status).toBe(200);
    tuaDongHo(12 * GIO + 1_000);
    expect((await k.get('/api/auth/me')).status).toBe(401);
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(0);
  });
});

describe('CSRF', () => {
  // Mọi endpoint ghi (POST, PUT, DELETE) của mục 7.3, 17.5, 18.5, 19.5 và 21.9, kể cả bốn tuyến nhận tệp PDF thân thô
  // và tuyến nhận tệp Excel danh mục.
  const GHI = BANG.filter((d) => !d.ten.startsWith('GET ') && d.ten !== 'POST /api/auth/login');

  it('có đủ các endpoint ghi để thử', () => {
    // Đợt 1: 14 endpoint POST của mục 7.3 trừ đăng nhập (đăng nhập chưa có phiên nên kiểm cùng nguồn thay cho token).
    // Đợt 2: 10 POST, 4 PUT, 2 DELETE của mục 17.5.
    // Đợt 3: 8 POST (tạo, mở, khóa, mở lại kỳ; gửi báo cáo; xác nhận, trả lại, hủy xác nhận), 3 PUT (sửa hạn kỳ, lưu nháp,
    // gắn tệp báo cáo), 1 DELETE (xóa tệp báo cáo) của mục 18.5.
    // Đợt 4: 9 POST (tạo mục, xem trước Excel, thực hiện lô, bỏ, khôi phục, thêm minh chứng, gộp, giữ riêng, hủy gộp),
    // 3 PUT (sửa mục, "Đơn vị không có", tệp minh chứng), 3 DELETE (hủy lô, xóa minh chứng, bỏ giữ riêng) của mục 19.5.
    // Đợt 6: 11 POST (hai lệnh xem trước của việc và ô, thêm việc, thêm ô, ẩn và hiện việc, ẩn và hiện ô, ngưỡng về
    // mặc định, xem trước sửa đơn vị, "Sao lưu ngay"), 4 PUT (sửa việc, sửa ô, sửa ngưỡng, sửa đơn vị), không có DELETE
    // (mục 21.9: lệnh xem trước không ghi gì nhưng vẫn cần CSRF như mọi POST).
    const dem = (pt: string) => GHI.filter((d) => d.ten.startsWith(`${pt} `)).length;
    expect([dem('POST'), dem('PUT'), dem('DELETE'), GHI.length]).toEqual([51, 14, 6, 71]);
    for (const ten of [
      'POST /api/quan-tri/nhiem-vu/xem-truoc',
      'POST /api/quan-tri/chi-tieu/xem-truoc',
      'POST /api/quan-tri/don-vi/:id/xem-truoc-sua',
      'PUT /api/quan-tri/nguong',
      'POST /api/quan-tri/nguong/mac-dinh',
      'POST /api/quan-tri/sao-luu',
    ]) {
      expect(GHI.map((d) => d.ten)).toContain(ten);
    }
    for (const ten of [
      'POST /api/tai-san-cua-toi',
      'POST /api/tai-san-cua-toi/nhap/xem-truoc',
      'PUT /api/tai-san-cua-toi/:id/minh-chung/tep',
      'PUT /api/tai-san-cua-toi/khong-co',
      'POST /api/tham-dinh/tai-san/gop',
      'POST /api/tham-dinh/tai-san/:id/huy-gop',
      'DELETE /api/tham-dinh/tai-san/giu-rieng',
    ]) {
      expect(GHI.map((d) => d.ten)).toContain(ten);
    }
    expect(GHI.map((d) => d.ten)).toContain('POST /api/viec-cua-toi/:nhiemVuId/minh-chung/tep');
    expect(GHI.map((d) => d.ten)).toContain('PUT /api/minh-chung/:id/tep');
    expect(GHI.map((d) => d.ten)).toContain('PUT /api/bao-cao-quy/cua-toi/:kyId/tep');
    expect(GHI.map((d) => d.ten)).toContain('PUT /api/bao-cao-quy/cua-toi/:kyId');
    // Không còn phương thức ghi nào khác trong bảng (bảng khớp với route thật: xem phan-quyen.test.ts).
    expect(BANG.filter((d) => !/^(GET|POST|PUT|DELETE) /.test(d.ten))).toEqual([]);
  });

  for (const dong of GHI) {
    it(`${dong.ten}: thiếu token → 403 CSRF_INVALID; sai token → 403; token của phiên khác → 403`, async () => {
      const k = await khachMoiCoMatKhau(bo, 'QUAN_TRI');
      const nguoiKhac = await khachMoiCoMatKhau(bo, 'QUAN_TRI');
      const dung = k.csrf!;
      for (const [ten, giaTri] of [
        ['thiếu', null],
        ['rỗng', ''],
        ['sai', 'x'.repeat(43)],
        ['của phiên khác', nguoiKhac.csrf!],
        ['thừa một ký tự', `${dung}a`],
        ['cắt một ký tự', dung.slice(0, -1)],
      ] as const) {
        k.csrf = giaTri;
        const res = await dong.goi(k, nc, false);
        expect(res.status, `${ten}: ${JSON.stringify(res.body)}`).toBe(403);
        expect(maLoi(res)).toBe('CSRF_INVALID');
      }
      k.csrf = dung;
      // Phiên vẫn còn sau các lần bị từ chối (đăng xuất thiếu token không được đăng xuất).
      expect((await k.get('/api/auth/me')).status).toBe(200);
    });
  }

  it('bị từ chối vì CSRF thì không có gì thay đổi', async () => {
    const dich = await mucTieuMoi(bo);
    const k = nc.quanTri.banSao();
    k.csrf = null;
    expect((await k.post(`/api/quan-tri/tai-khoan/${dich.id}/khoa`)).status).toBe(403);
    expect((await k.post(`/api/quan-tri/tai-khoan/${dich.id}/dat-lai-mat-khau`)).status).toBe(403);
    expect((await k.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_csrf_tao', hoTen: 'Cán bộ mẫu', quyen: 'QUAN_TRI' })).status).toBe(403);
    const t = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: dich.id } });
    expect(t.biKhoa).toBe(false);
    expect((await new Khach(bo.app).dangNhap(dich.tenDangNhap, dich.matKhau)).status).toBe(200);
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: 'bnc_csrf_tao' } })).toBe(0);
  });

  it('token gửi qua thân hoặc query không được chấp nhận, chỉ nhận header X-CSRF-Token', async () => {
    const dich = await mucTieuMoi(bo);
    const k = nc.quanTri.banSao();
    const token = k.csrf!;
    k.csrf = null;
    const res = await k.post(`/api/quan-tri/tai-khoan/${dich.id}/khoa?_csrf=${encodeURIComponent(token)}`, { _csrf: token, csrfToken: token });
    expect(res.status).toBe(403);
    expect(maLoi(res)).toBe('CSRF_INVALID');
  });

  it('yêu cầu đọc (GET) không cần token; token chỉ có trong PhienThongTin của chính phiên đó', async () => {
    const k = nc.quanTri.banSao();
    k.csrf = null;
    expect((await k.get('/api/quan-tri/tai-khoan')).status).toBe(200);
    const toi = await k.get('/api/auth/me');
    expect(toi.body.data.csrfToken).toBe(nc.quanTri.csrf);
    expect(toi.body.data.csrfToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('PUT, PATCH, DELETE tới /api không có token cũng bị chặn trước khi tới định tuyến', async () => {
    const k = nc.quanTri.banSao();
    k.csrf = null;
    for (const pt of ['PUT', 'PATCH', 'DELETE'] as const) {
      const res = await k.goi(pt, '/api/quan-tri/nhat-ky');
      expect(res.status, pt).toBe(403);
      expect(maLoi(res)).toBe('CSRF_INVALID');
    }
  });
});

describe('Kiểm cùng nguồn (Origin, Sec-Fetch-Site)', () => {
  const HOST = 'nq04.noi-bo:3004';

  async function thuKhoa(headers: Record<string, string>): Promise<number> {
    const dich = await mucTieuMoi(bo);
    const res = await nc.quanTri.post(`/api/quan-tri/tai-khoan/${dich.id}/khoa`, undefined, { headers });
    if (res.status === 403) expect(maLoi(res)).toBe('CSRF_INVALID');
    const biKhoa = (await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: dich.id } })).biKhoa;
    expect(biKhoa).toBe(res.status === 200);
    return res.status;
  }

  it('Origin đúng bằng <giao thức>://<Host> thì qua (không phân biệt hoa thường)', async () => {
    expect(await thuKhoa({ Host: HOST, Origin: `http://${HOST}` })).toBe(200);
    expect(await thuKhoa({ Host: HOST, Origin: `HTTP://${HOST.toUpperCase()}` })).toBe(200);
    expect(await thuKhoa({ Host: '192.168.1.10:3004', Origin: 'http://192.168.1.10:3004' })).toBe(200);
  });

  it('Origin khác Host → 403 CSRF_INVALID dù CSRF token đúng', async () => {
    for (const origin of [
      'http://trang-la.example',
      `https://${HOST}`,
      'http://nq04.noi-bo',
      'http://nq04.noi-bo:3005',
      `http://${HOST}.trang-la.example`,
      `http://trang-la.example/${HOST}`,
      `http://${HOST}@trang-la.example`,
      `http://${HOST}/`,
      'null',
      '',
    ]) {
      expect(await thuKhoa({ Host: HOST, Origin: origin }), `Origin: ${origin}`).toBe(403);
    }
  });

  it('Sec-Fetch-Site: chỉ same-origin được qua', async () => {
    expect(await thuKhoa({ 'Sec-Fetch-Site': 'same-origin' })).toBe(200);
    for (const v of ['cross-site', 'same-site', 'none', 'SAME-ORIGIN', '']) {
      expect(await thuKhoa({ 'Sec-Fetch-Site': v }), `Sec-Fetch-Site: ${v}`).toBe(403);
    }
    expect(await thuKhoa({ Host: HOST, Origin: `http://${HOST}`, 'Sec-Fetch-Site': 'cross-site' })).toBe(403);
  });

  it('đăng nhập cũng kiểm cùng nguồn và chỉ nhận JSON', async () => {
    const tk = await taiKhoanMoi();
    const than = { tenDangNhap: tk.tenDangNhap, matKhau: tk.matKhau };
    const goi = (headers: Record<string, string>, tho?: { kieu: string; noiDung: string }) =>
      new Khach(bo.app).goi('POST', '/api/auth/login', tho ? { tho, headers } : { body: than, headers });

    const cheoNguon: Record<string, string>[] = [{ Origin: 'http://trang-la.example' }, { 'Sec-Fetch-Site': 'cross-site' }, { 'Sec-Fetch-Site': 'same-site' }, { Host: HOST, Origin: `https://${HOST}` }];
    for (const h of cheoNguon) {
      const res = await goi(h);
      expect(res.status, JSON.stringify(h)).toBe(403);
      expect(maLoi(res)).toBe('CSRF_INVALID');
      expect(setCookiePhien(res)).toBeUndefined();
    }
    // Biểu mẫu HTML chéo trang chỉ gửi được ba kiểu nội dung này: đều bị từ chối.
    const qs = `tenDangNhap=${tk.tenDangNhap}&matKhau=${encodeURIComponent(tk.matKhau)}`;
    for (const kieu of ['application/x-www-form-urlencoded', 'text/plain', 'multipart/form-data; boundary=x']) {
      const res = await goi({}, { kieu, noiDung: kieu === 'text/plain' ? JSON.stringify(than) : qs });
      expect(res.status, kieu).toBe(403);
      expect(maLoi(res)).toBe('CSRF_INVALID');
      expect(setCookiePhien(res)).toBeUndefined();
    }
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(0);
    expect((await goi({ Host: HOST, Origin: `http://${HOST}`, 'Sec-Fetch-Site': 'same-origin' })).status).toBe(200);
  });
});

describe('ALLOWED_HOSTS', () => {
  let rieng: BoThu;
  let tk: TaiKhoanThu;
  beforeAll(async () => {
    rieng = await dungUngDung({ env: { ALLOWED_HOSTS: ['nq04.noi-bo', '10.0.0.5:3004'] } });
    tk = await taoTaiKhoan(rieng.db, { tenDangNhap: 'bnc_host', quyen: 'LANH_DAO' });
  });
  afterAll(() => rieng.dong());

  it('Host trong danh sách thì qua: ghi tên máy nhận mọi cổng, ghi kèm cổng chỉ nhận đúng cổng', async () => {
    for (const host of ['nq04.noi-bo', 'nq04.noi-bo:3004', 'NQ04.Noi-Bo:8080', '10.0.0.5:3004']) {
      const res = await new Khach(rieng.app).get('/api/he-thong/trang-thai', { headers: { Host: host } });
      expect(res.status, host).toBe(200);
    }
  });

  it('Host ngoài danh sách → 400, kể cả đăng nhập đúng mật khẩu', async () => {
    for (const host of ['trang-la.example', '10.0.0.5', '10.0.0.5:9999', 'nq04.noi-bo.trang-la.example', 'xnq04.noi-bo', '127.0.0.1:3004', 'localhost']) {
      const trangThai = await new Khach(rieng.app).get('/api/he-thong/trang-thai', { headers: { Host: host } });
      expect(trangThai.status, host).toBe(400);
      expect(maLoi(trangThai)).toBe('VALIDATION_ERROR');
      const dn = await new Khach(rieng.app).dangNhap(tk.tenDangNhap, tk.matKhau, { Host: host });
      expect(dn.status, host).toBe(400);
      expect(setCookiePhien(dn)).toBeUndefined();
    }
  });

  it('không đặt ALLOWED_HOSTS: Host nào cũng nhận (máy trong mạng nội bộ vào bằng nhiều địa chỉ)', async () => {
    for (const host of ['may-chu-ban:3004', '192.168.1.10:3004']) {
      expect((await new Khach(bo.app).get('/api/he-thong/trang-thai', { headers: { Host: host } })).status).toBe(200);
    }
  });
});

describe('Trạng thái tài khoản đổi thì phiên mất hiệu lực ngay', () => {
  it('quản trị khóa tài khoản: phiên đang mở bị từ chối ở yêu cầu kế tiếp', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    expect((await nc.quanTri.post(`/api/quan-tri/tai-khoan/${tk.id}/khoa`)).status).toBe(200);
    expect((await k.get('/api/auth/me')).status).toBe(401);
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(0);
  });

  it('quản trị đặt lại mật khẩu: phiên đang mở bị thu hồi, mật khẩu cũ hết dùng được', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const res = await nc.quanTri.post(`/api/quan-tri/tai-khoan/${tk.id}/dat-lai-mat-khau`);
    expect(res.status).toBe(200);
    expect((await k.get('/api/auth/me')).status).toBe(401);
    expect(maLoi(await new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau))).toBe('INVALID_CREDENTIALS');
  });

  it('cờ biKhoa bật thẳng trong CSDL (không qua API): phiên vẫn bị từ chối', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    await bo.db.$transaction((tx) => tx.taiKhoan.update({ where: { id: tk.id }, data: { biKhoa: true } }));
    expect((await k.get('/api/auth/me')).status).toBe(401);
    expect((await k.post('/api/auth/hoat-dong')).status).toBe(401);
  });

  it('mật khẩu tạm hay mật khẩu mới không bao giờ nằm trong cookie', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const moi = matKhauMoi();
    const res = await k.doiMatKhau(tk.matKhau, moi);
    expect(JSON.stringify(res.headers)).not.toContain(moi);
    expect(JSON.stringify(res.headers)).not.toContain(tk.matKhau);
  });
});
