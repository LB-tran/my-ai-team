// Đợt 3: ngày giả lập của bản thử (ARCHITECTURE.md mục 18.3.7, 18.8 điểm 8, 18.15 điểm 11).
// Chỉ có hiệu lực khi đã đặt NGAY_GIA_LAP VÀ hệ thống đang có dữ liệu mẫu; phiên đăng nhập và tạm khóa vẫn theo giờ
// thật; không có cách nào từ giao diện hay API đổi ngày giả lập.
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { BaoCaoQuy } from '@/core/kieu';
import { homNay, ngayCua } from '@/core/ngay';
import { NGAY, PHUT, bayGio, datDongHo, datLechDongHo, gioThat, lechDongHo } from '@/core/thoi-gian';
import { taoDongHoService } from '@/services/dong-ho-service';
import { lietKeRoute } from './helpers/bang-endpoint';
import { doi } from './helpers/dot-2';
import { datNenDaXacNhan, khoiTaoDot3, layBaoCao, moKy } from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, matKhauMoi, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { Khach, maLoi, setCookiePhien, vao } from './helpers/khach';
import { moCsdl } from './helpers/csdl';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const NGAY_DAT = '2027-07-15';
const TRANG_THAI = '/api/he-thong/trang-thai';
const ngayThat = (): string => ngayCua(gioThat());
/** Trả mọi thứ về giờ thật: hai công tắc là biến của cả tiến trình test. */
const veGioThat = (): void => {
  datLechDongHo(0);
  datDongHo(null);
};

describe('Dịch vụ đồng hồ (18.3.7)', () => {
  afterEach(veGioThat);

  it('không đặt NGAY_GIA_LAP: có dữ liệu mẫu hay không cũng chạy theo ngày thật, không có gì để cảnh báo', () => {
    const dh = taoDongHoService({});
    for (const co of [true, false, true]) {
      dh.dongBo(co);
      expect([dh.ngayGiaLap(), dh.biBoQua(), lechDongHo()]).toEqual([null, false, 0]);
      expect(homNay()).toBe(ngayThat());
    }
  });

  it('đã đặt NGAY_GIA_LAP: chỉ bật khi có dữ liệu mẫu; độ lệch tròn ngày nên giờ trong ngày vẫn là giờ thật; giờ thật không đổi', () => {
    const dh = taoDongHoService({ NGAY_GIA_LAP: NGAY_DAT });
    // Chưa đồng bộ, hoặc không có dữ liệu mẫu: không có hiệu lực và phải được báo là bị bỏ qua.
    expect([dh.ngayGiaLap(), dh.biBoQua(), lechDongHo()]).toEqual([null, true, 0]);
    dh.dongBo(false);
    expect([dh.ngayGiaLap(), dh.biBoQua(), homNay()]).toEqual([null, true, ngayThat()]);

    const thatTruoc = gioThat().getTime();
    dh.dongBo(true);
    expect([dh.ngayGiaLap(), dh.biBoQua(), homNay()]).toEqual([NGAY_DAT, false, NGAY_DAT]);
    // Sửa ở lượt 7.20 (AUDIT.md INFO-162, lượt chạy với đồng hồ dời): hai dòng dưới từng phụ thuộc ngày thật của máy chạy test.
    // (1) Ngày thật đứng sau ngày đặt thì độ lệch âm; phép chia lấy dư của số âm cho ra -0, và toBe(0) coi -0 khác 0,
    //     nên test đỏ từ 16/07/2027 dù mã đúng. Nay so bằng phép bằng thường (-0 === 0).
    // (2) Chạy đúng ngày đặt thì độ lệch bằng 0 là đúng. Nay chỉ đòi độ lệch khác 0 khi ngày thật khác ngày đặt.
    expect(lechDongHo() % NGAY === 0).toBe(true);
    expect(lechDongHo() !== 0).toBe(ngayThat() !== NGAY_DAT);
    expect(Math.abs(bayGio().getTime() - lechDongHo() - gioThat().getTime())).toBeLessThan(50);
    expect(Math.abs(gioThat().getTime() - thatTruoc)).toBeLessThan(5_000);
    // Đồng bộ lại khi đang bật: giữ nguyên độ lệch (đồng hồ chạy liền mạch).
    const lech = lechDongHo();
    dh.dongBo(true);
    expect(lechDongHo()).toBe(lech);
    // Hết dữ liệu mẫu: về ngày thật ngay.
    dh.dongBo(false);
    expect([dh.ngayGiaLap(), dh.biBoQua(), lechDongHo(), homNay()]).toEqual([null, true, 0, ngayThat()]);
    // tat() cũng vậy.
    dh.dongBo(true);
    dh.tat();
    expect([dh.ngayGiaLap(), lechDongHo()]).toEqual([null, 0]);
  });

  it('ngày giả lập trôi theo giờ thật: máy chủ chạy qua nửa đêm thì sang ngày kế, không đứng yên ở ngày đã đặt', () => {
    const dh = taoDongHoService({ NGAY_GIA_LAP: NGAY_DAT });
    dh.dongBo(true);
    expect(dh.ngayGiaLap()).toBe(NGAY_DAT);
    const goc = Date.now();
    datDongHo(() => new Date(goc + NGAY));
    expect(dh.ngayGiaLap()).toBe('2027-07-16');
    datDongHo(() => new Date(goc + 20 * NGAY));
    expect(dh.ngayGiaLap()).toBe('2027-08-04');
  });

  it('toiMoc (chỉ phần nạp dữ liệu mẫu dùng) không được coi là "đang bật": sau đó phải tat() rồi dongBo()', () => {
    const dh = taoDongHoService({ NGAY_GIA_LAP: NGAY_DAT });
    dh.toiMoc(new Date('2027-04-05T02:00:00.000Z'));
    expect(homNay()).toBe('2027-04-05');
    expect(dh.ngayGiaLap()).toBeNull();
    dh.tat();
    expect(homNay()).toBe(ngayThat());
    dh.dongBo(true);
    expect(homNay()).toBe(NGAY_DAT);
  });
});

describe('Qua API: có hiệu lực khi và chỉ khi có dữ liệu mẫu (18.8 điểm 8)', () => {
  let bo: BoThu;
  let danCu: DanCu;
  let ky: KyDot3;
  let qt: Khach;
  let a: Khach;
  let mau: TaiKhoanThu & { tenDonVi: string };

  beforeAll(async () => {
    bo = await dungUngDung({ env: { NGAY_GIA_LAP: NGAY_DAT } });
    danCu = await dungDanCu(bo);
    ky = await khoiTaoDot3(bo);
    await datNenDaXacNhan(bo, ky, danCu.donViA.donViId!);
    qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
    a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    doi(await moKy(qt, ky.quy[2]));
  });
  // Chỉ trả đồng hồ THẬT về sau mỗi test. Độ lệch của ngày giả lập do dịch vụ của `bo` giữ: test không được tự đặt lại,
  // nếu không cờ "đang bật" của dịch vụ và độ lệch thật sẽ lệch nhau (điều không xảy ra trên máy chủ thật: một tiến trình
  // chỉ có một dịch vụ đồng hồ).
  afterEach(() => datDongHo(null));
  afterAll(async () => {
    veGioThat();
    await bo.dong();
  });
  const trangThai = async (k: Khach = new Khach(bo.app)) => (await k.get(TRANG_THAI)).body as { data: { coDuLieuMau: boolean; ngayGiaLap: string | null } };

  it('chưa có dữ liệu mẫu: cờ công khai trả ngayGiaLap null, nghiệp vụ theo ngày thật; lúc khởi động có câu cảnh báo để ghi log', async () => {
    expect((await trangThai()).data).toEqual({ coDuLieuMau: false, ngayGiaLap: null });
    expect((await layBaoCao(a, ky.quy[2])).homNay).toBe(ngayThat());
    const kd = await bo.dv.khoiDong();
    expect([kd.ngayGiaLap, kd.canhBaoNgayGiaLap]).toEqual([null, 'NGAY_GIA_LAP không có hiệu lực vì hệ thống không có dữ liệu mẫu. Đang chạy theo ngày thật.']);
    expect(lechDongHo()).toBe(0);
  });

  it('có dữ liệu mẫu: lần đọc cờ công khai kế tiếp bật ngày giả lập; nghiệp vụ, nhật ký, "đăng nhập cuối" theo ngày giả lập', async () => {
    mau = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu đồng hồ', 'xa_mau_dong_ho', { laMau: true });
    // Máy chủ đang chạy chỉ biết khi đọc lại CSDL (lệnh nạp mẫu chạy ở tiến trình khác).
    expect((await trangThai()).data).toEqual({ coDuLieuMau: true, ngayGiaLap: NGAY_DAT });
    expect(homNay()).toBe(NGAY_DAT);
    const d = await layBaoCao(a, ky.quy[2]);
    expect(d.homNay).toBe(NGAY_DAT);
    // Khởi động lại (dịch vụ mới trên cùng CSDL): bật ngay, không cảnh báo.
    const kd = await bo.khoiDongLai().dv.khoiDong();
    expect([kd.ngayGiaLap, kd.canhBaoNgayGiaLap]).toEqual([NGAY_DAT, null]);
    expect((await trangThai()).data.ngayGiaLap).toBe(NGAY_DAT);

    const k = await vao(bo.app, mau.tenDangNhap, mau.matKhau);
    const tk = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: mau.id } });
    expect(ngayCua(tk.dangNhapCuoiLuc!)).toBe(NGAY_DAT);
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { tenDangNhap: mau.tenDangNhap, hanhDong: 'dang_nhap.thanh_cong' } });
    expect(ngayCua(nk.thoiDiem)).toBe(NGAY_DAT);
    expect(k.daDangNhap).toBe(true);
  });

  it('phiên đăng nhập theo GIỜ THẬT: phiên mở trước khi bật vẫn dùng được sau cú nhảy nhiều tháng; hết hạn do không thao tác tính theo giờ thật', async () => {
    expect((await trangThai()).data.ngayGiaLap).toBe(NGAY_DAT);
    // `a` và `qt` đăng nhập khi còn ngày thật; giờ nghiệp vụ đã nhảy hơn nửa năm mà phiên vẫn còn.
    expect((await a.get('/api/auth/me')).status).toBe(200);
    expect((await qt.get('/api/quan-tri/nhat-ky')).status).toBe(200);
    const k = new Khach(bo.app);
    const dn = await k.dangNhap(mau.tenDangNhap, mau.matKhau);
    expect(dn.status).toBe(200);
    // Cookie phiên không mang hạn tuyệt đối tính theo đồng hồ giả lập (18.3.7): hạn ghi trong dòng Set-Cookie tính từ GIỜ THẬT.
    // Sửa ngày 01/01/2027 (AUDIT.md mục 7.17, INFO-162): trước đây dòng này đòi "không có năm 2027 trong dòng Set-Cookie",
    // lấy năm của ngày giả lập làm dấu hiệu. Từ 01/01/2027 giờ thật cũng ở năm 2027 nên phép so theo năm báo đỏ sai.
    // Nay so thẳng hạn của cookie với giờ thật cộng thời hạn phiên, và đòi hạn đó cách xa mốc của đồng hồ giả lập.
    const dongCookie = setCookiePhien(dn)!;
    expect(dongCookie).toMatch(/HttpOnly/i);
    const hanCookie = Date.parse(/Expires=([^;]+)/i.exec(dongCookie)?.[1] ?? '');
    const hanTheoGioThat = Date.now() + bo.env.SESSION_ABSOLUTE_HOURS * 60 * PHUT;
    expect(Math.abs(hanCookie - hanTheoGioThat)).toBeLessThan(60_000);
    expect(dongCookie).toMatch(new RegExp(`Max-Age=${bo.env.SESSION_ABSOLUTE_HOURS * 3600}(;|$)`));
    const phien = await bo.db.phienDangNhap.findFirstOrThrow({ where: { taiKhoanId: mau.id }, orderBy: { taoLuc: 'desc' } });
    // Mọi mốc của phiên là giờ thật (không phải giờ của đồng hồ giả lập).
    for (const moc of [phien.taoLuc, phien.hoatDongCuoiLuc]) expect(Math.abs(moc.getTime() - Date.now())).toBeLessThan(60_000);
    expect(phien.hetHanLuc.getTime() - Date.now()).toBeLessThanOrEqual(bo.env.SESSION_ABSOLUTE_HOURS * 60 * PHUT);
    expect(phien.hetHanLuc.getTime() - Date.now()).toBeGreaterThan(bo.env.SESSION_ABSOLUTE_HOURS * 60 * PHUT - 60_000);
    // Giờ thật trôi quá thời gian không thao tác: phiên hết hạn; ngày giả lập không kéo dài hay cắt ngắn nó.
    const goc = Date.now();
    datDongHo(() => new Date(goc + (bo.env.SESSION_IDLE_MINUTES - 1) * PHUT));
    expect((await k.get('/api/auth/me')).status).toBe(200);
    datDongHo(() => new Date(goc + (2 * bo.env.SESSION_IDLE_MINUTES + 1) * PHUT));
    expect((await k.get('/api/auth/me')).status).toBe(401);
  });

  it('tạm khóa đăng nhập theo GIỜ THẬT: khóa đúng 15 phút thật, không phải tới năm 2027 hay hết khóa ngay', async () => {
    expect((await trangThai()).data.ngayGiaLap).toBe(NGAY_DAT);
    const nan = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu bị khóa', 'xa_mau_bi_khoa', { laMau: true });
    const k = new Khach(bo.app);
    for (let i = 0; i < bo.env.LOGIN_MAX_FAILURES; i++) await k.dangNhap(nan.tenDangNhap, matKhauMoi());
    const tk = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: nan.id } });
    const con = tk.khoaDen!.getTime() - Date.now();
    expect(con).toBeGreaterThan((bo.env.LOGIN_LOCK_MINUTES - 0.2) * PHUT);
    expect(con).toBeLessThanOrEqual(bo.env.LOGIN_LOCK_MINUTES * PHUT);
    expect(maLoi(await k.dangNhap(nan.tenDangNhap, nan.matKhau))).toBe('ACCOUNT_TEMP_LOCKED');
    // Còn 1 phút thật: vẫn khóa. Qua 15 phút thật: đăng nhập được.
    const goc = Date.now();
    datDongHo(() => new Date(goc + (bo.env.LOGIN_LOCK_MINUTES - 1) * PHUT));
    expect((await k.dangNhap(nan.tenDangNhap, nan.matKhau)).status).not.toBe(200);
    datDongHo(() => new Date(goc + (bo.env.LOGIN_LOCK_MINUTES + 1) * PHUT));
    expect((await k.dangNhap(nan.tenDangNhap, nan.matKhau)).status).toBe(200);
  });

  it('không có cách nào từ API đổi ngày giả lập: không tuyến nào nhận ngày; cờ công khai bỏ qua mọi tham số, header, thân', async () => {
    expect((await trangThai()).data.ngayGiaLap).toBe(NGAY_DAT);
    const lech = lechDongHo();
    // Bảng tuyến: không tuyến nào có chữ ngày giả lập, đồng hồ; tuyến trạng thái chỉ có GET.
    const tuyen = lietKeRoute(bo.app);
    expect(tuyen.length).toBeGreaterThan(60);
    expect(tuyen.filter((t) => /gia-lap|dong-ho|ngay-he-thong|thoi-gian/i.test(t))).toEqual([]);
    expect(tuyen.filter((t) => t.includes('he-thong'))).toEqual([`GET ${TRANG_THAI}`]);
    const khach = [new Khach(bo.app), a, qt];
    for (const k of khach) {
      for (const url of [`${TRANG_THAI}?ngayGiaLap=2030-01-01`, `${TRANG_THAI}?NGAY_GIA_LAP=2030-01-01&coDuLieuMau=false`]) {
        const res = await k.get(url, { headers: { 'X-Ngay-Gia-Lap': '2030-01-01', Date: 'Tue, 01 Jan 2030 00:00:00 GMT' } });
        expect([200, 400], url).toContain(res.status);
      }
      for (const pt of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
        const res = await k.goi(pt, TRANG_THAI, { body: { ngayGiaLap: '2030-01-01', coDuLieuMau: false } });
        expect([401, 403, 404], `${pt} trạng thái`).toContain(res.status);
      }
    }
    for (const [pt, url] of [
      ['PUT', '/api/quan-tri/cau-hinh'],
      ['POST', '/api/quan-tri/cau-hinh'],
      ['PUT', '/api/quan-tri/ngay-gia-lap'],
      ['POST', '/api/quan-tri/du-lieu-mau'],
      ['PUT', '/api/quan-tri/du-lieu-mau'],
      ['POST', '/api/quan-tri/du-lieu-mau/nap'],
    ] as const) {
      expect((await qt.goi(pt, url, { body: { ngayGiaLap: '2030-01-01', NGAY_GIA_LAP: '2030-01-01' } })).status, `${pt} ${url}`).toBe(404);
    }
    expect([(await trangThai()).data.ngayGiaLap, lechDongHo()]).toEqual([NGAY_DAT, lech]);
    // Phản hồi của cờ công khai chỉ có hai trường.
    expect(Object.keys((await trangThai()).data).sort()).toEqual(['coDuLieuMau', 'ngayGiaLap']);
    // Lệnh ghi của nghiệp vụ không nhận "ngày hôm nay" từ khách: gửi kèm homNay, ngayGui → 400.
    const d = await layBaoCao(a, ky.quy[2]);
    expect((await a.post(`/api/bao-cao-quy/cua-toi/${ky.quy[2]}/gui`, { phienBan: d.phienBan, homNay: '2030-01-01' })).status).toBe(400);
    expect((await a.post(`/api/bao-cao-quy/cua-toi/${ky.quy[2]}/gui`, { phienBan: d.phienBan, ngayGui: '2027-07-01' })).status).toBe(400);
  });

  it('quản trị xóa dữ liệu mẫu qua API: về ngày thật ngay, cờ công khai trả null; nghiệp vụ lại theo ngày thật', async () => {
    expect((await trangThai()).data.ngayGiaLap).toBe(NGAY_DAT);
    const res = await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' });
    expect(res.status).toBe(200);
    expect(lechDongHo()).toBe(0);
    expect((await trangThai()).data).toEqual({ coDuLieuMau: false, ngayGiaLap: null });
    expect(doi<BaoCaoQuy>(await a.get(`/api/bao-cao-quy/cua-toi/${ky.quy[2]}`)).homNay).toBe(ngayThat());
    // Phiên của quản trị và đơn vị thật không bị ảnh hưởng bởi cú nhảy ngược.
    expect((await qt.get('/api/auth/me')).status).toBe(200);
    expect((await a.get('/api/auth/me')).status).toBe(200);
  });
});

describe('Không đặt NGAY_GIA_LAP (bản chính)', () => {
  it('có dữ liệu mẫu cũng không có ngày giả lập: cờ công khai trả null, mọi thứ theo ngày thật', async () => {
    const bo = await dungUngDung();
    try {
      await dungDanCu(bo);
      await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu không giả lập', 'xa_mau_khong_gia_lap', { laMau: true });
      const res = await new Khach(bo.app).get(TRANG_THAI);
      expect(res.body.data).toEqual({ coDuLieuMau: true, ngayGiaLap: null });
      expect([lechDongHo(), homNay()]).toEqual([0, ngayThat()]);
      const kd = await bo.dv.khoiDong();
      expect([kd.ngayGiaLap, kd.canhBaoNgayGiaLap]).toEqual([null, null]);
    } finally {
      await bo.dong();
    }
  });
});

// ARCHITECTURE.md 18.15 điểm 14 (ghi chú INFO-41 của lượt kiểm toán 1): câu cảnh báo trước đây chỉ nằm trong một dòng log
// JSON, người cài đọc cửa sổ lệnh không thấy. Nhóm này chạy ĐÚNG tệp máy chủ thật trong một tiến trình con, CSDL tạm
// ngoài kho mã, cổng tự chọn; chỉ tắt tiến trình con do chính test bật.
describe('Máy chủ thật lúc khởi động: câu "NGAY_GIA_LAP không có hiệu lực" in thành một dòng chữ thường trên màn hình', () => {
  const GOC = path.resolve(import.meta.dirname, '..');
  const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;
  const CAU = 'NGAY_GIA_LAP không có hiệu lực vì hệ thống không có dữ liệu mẫu. Đang chạy theo ngày thật.';
  const dangChay: ChildProcess[] = [];
  const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  const congTrong = (): Promise<number> =>
    new Promise((xong, loi) => {
      const s = net.createServer();
      s.once('error', loi);
      s.listen(0, '127.0.0.1', () => {
        const cong = (s.address() as net.AddressInfo).port;
        s.close(() => xong(cong));
      });
    });
  afterEach(() => {
    for (const con of dangChay.splice(0)) if (con.exitCode === null && con.signalCode === null) con.kill('SIGKILL');
  });

  /** Bật máy chủ trên CSDL `url`, chờ in xong đoạn chào, trả về các dòng đã in và cờ công khai, rồi tắt. */
  async function chay(url: string, them: Record<string, string>): Promise<{ dong: string[]; trangThai: unknown }> {
    const cong = await congTrong();
    const moiTruong: NodeJS.ProcessEnv = { ...process.env, DATABASE_URL: url, PORT: String(cong), HOST: '127.0.0.1', NODE_ENV: 'test', LOG_LEVEL: 'silent' };
    delete moiTruong.NGAY_GIA_LAP;
    const con = spawn(process.execPath, ['--import', TSX, path.join(GOC, 'src', 'api', 'server.ts')], {
      cwd: GOC,
      env: { ...moiTruong, ...them },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    dangChay.push(con);
    let ra = '';
    con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
    con.stderr!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
    const CUOI = 'để tắt hệ thống.';
    for (let i = 0; i < 400 && !ra.includes(CUOI) && con.exitCode === null; i++) await ngu(100);
    if (!ra.includes(CUOI)) throw new Error(`Máy chủ thử không lên được: ${ra.slice(0, 400)}`);
    const res = await fetch(`http://127.0.0.1:${cong}${TRANG_THAI}`);
    const trangThai = ((await res.json()) as { data: unknown }).data;
    const thoat = new Promise<void>((r) => con.once('exit', () => r()));
    con.kill('SIGTERM');
    await thoat;
    return { dong: ra.split(/\r?\n/).map((d) => d.trimEnd()), trangThai };
  }

  it('đặt NGAY_GIA_LAP mà không có dữ liệu mẫu: có đúng một dòng chữ thường, kể cả khi log đang tắt; mở log thì thêm dòng JSON mức cảnh báo', async () => {
    const csdl = await moCsdl();
    await csdl.dong();
    const tat = await chay(csdl.url, { NGAY_GIA_LAP: NGAY_DAT });
    expect(tat.trangThai).toEqual({ coDuLieuMau: false, ngayGiaLap: null });
    expect(tat.dong.filter((d) => d === CAU)).toHaveLength(1);
    // Dòng này nằm trong đoạn chào, trước dòng dặn cách tắt, để người cài nhìn thấy ngay.
    expect(tat.dong.indexOf(CAU)).toBeGreaterThan(tat.dong.indexOf('Hệ thống đã chạy. Mở trình duyệt và vào địa chỉ:'));
    expect(tat.dong.indexOf(CAU)).toBeLessThan(tat.dong.findIndex((d) => d.endsWith('để tắt hệ thống.')));

    const mo = await chay(csdl.url, { NGAY_GIA_LAP: NGAY_DAT, LOG_LEVEL: 'warn' });
    expect(mo.dong.filter((d) => d === CAU)).toHaveLength(1);
    const json = mo.dong.filter((d) => d.startsWith('{') && d.includes(CAU)).map((d) => JSON.parse(d) as { level: unknown; msg: unknown });
    expect(json.map((j) => j.msg)).toEqual([CAU]);
  }, 120_000);

  it('có dữ liệu mẫu thì ngày giả lập có hiệu lực và KHÔNG in câu này; không đặt NGAY_GIA_LAP cũng không in', async () => {
    const csdl = await moCsdl();
    await taoDonViCoTaiKhoan(csdl.db, 'Xã Mẫu khởi động', 'xa_mau_khoi_dong', { laMau: true });
    await csdl.dong();
    const coMau = await chay(csdl.url, { NGAY_GIA_LAP: NGAY_DAT, LOG_LEVEL: 'warn' });
    expect(coMau.trangThai).toEqual({ coDuLieuMau: true, ngayGiaLap: NGAY_DAT });
    expect(coMau.dong.filter((d) => d.includes('NGAY_GIA_LAP'))).toEqual([]);

    const trong = await moCsdl();
    await trong.dong();
    const khongDat = await chay(trong.url, { LOG_LEVEL: 'warn' });
    expect(khongDat.trangThai).toEqual({ coDuLieuMau: false, ngayGiaLap: null });
    expect(khongDat.dong.filter((d) => d.includes('NGAY_GIA_LAP'))).toEqual([]);
  }, 120_000);
});
