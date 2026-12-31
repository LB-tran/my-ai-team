// Đợt 7: chế độ Internet (ARCHITECTURE.md mục 22.2, 22.10 điểm 2).
// - Từ chối khởi động: chạy ĐÚNG tệp máy chủ thật trong tiến trình con với từng cấu hình thiếu, đọc mã thoát và câu in ra.
// - Phép kiểm tên máy (Host), nguồn yêu cầu (Origin), cookie, HSTS: ứng dụng thật dựng trên CSDL tạm, không mở cổng.
// Tên miền trong tệp này chỉ là tên ví dụ của kiến trúc. CSDL và kho tệp nằm trong thư mục tạm ngoài kho mã.
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import request from 'supertest';
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, inject, it } from 'vitest';
import { loiCheDoInternet } from '@/models/env';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { COOKIE, Khach, cauLoi, maLoi, setCookiePhien } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;
const TEN_MIEN = 'nq04.vi-du.vn';

const DONG_DAU = 'Chưa mở được hệ thống ở chế độ Internet (CHAY_TREN_INTERNET=1) vì cấu hình chưa đủ:';
const DONG_CUOI = 'Sửa tệp .env rồi khởi động lại.';
const CAU = {
  host: 'ALLOWED_HOSTS đang để trống. Ghi tên miền mà người dùng gõ, ví dụ ALLOWED_HOSTS=nq04.vi-du.vn',
  proxy:
    'TRUST_PROXY đang là 0. Ở chế độ Internet luôn có một lớp chuyển tiếp đứng trước: đặt TRUST_PROXY bằng số lớp đó (thường là 1). Nếu lớp đứng trước không chuyển địa chỉ mạng thật của người dùng thì vẫn đặt TRUST_PROXY=1 và đặt thêm API_GIOI_HAN_IP=0, LOGIN_SAI_GIOI_HAN_IP=0.',
  cookie: 'COOKIE_SECURE đang là false. Xóa dòng COOKIE_SECURE trong tệp .env.',
  cong: 'HOST đang cho máy khác vào thẳng cổng của phần mềm. Xóa dòng HOST trong tệp .env, hoặc ghi HOST=127.0.0.1',
} as const;
const CAU_HOST_LA = 'Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.';
const HSTS = 'max-age=31536000';

const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------------------------------------------------
// Phần 1: hàm kiểm cấu hình (bảng đủ mọi tổ hợp)
// ---------------------------------------------------------------------------------------------------------------------
describe('loiCheDoInternet: bảng điều kiện (mục 22.2)', () => {
  type CauHinh = Parameters<typeof loiCheDoInternet>[0];
  const DU: CauHinh = { CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [TEN_MIEN], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' };

  it('đủ cấu hình thì không có lỗi nào; HOST ::1 và TRUST_PROXY lớn hơn 1 cũng được', () => {
    expect(loiCheDoInternet(DU)).toEqual([]);
    expect(loiCheDoInternet({ ...DU, HOST: '::1', TRUST_PROXY: 2 })).toEqual([]);
    expect(loiCheDoInternet({ ...DU, COOKIE_SECURE: 'auto' })).toEqual([]);
  });

  it('chế độ Internet TẮT: cấu hình thiếu cỡ nào cũng không báo (giữ nguyên cách chạy của đợt 6)', () => {
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: false, ALLOWED_HOSTS: [], TRUST_PROXY: 0, COOKIE_SECURE: false, HOST: '0.0.0.0' })).toEqual([]);
  });

  it('từng điều kiện riêng lẻ cho đúng một câu, nêu đúng tên biến cần sửa', () => {
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [] })).toEqual([CAU.host]);
    expect(loiCheDoInternet({ ...DU, TRUST_PROXY: 0 })).toEqual([CAU.proxy]);
    expect(loiCheDoInternet({ ...DU, COOKIE_SECURE: false })).toEqual([CAU.cookie]);
    for (const host of ['0.0.0.0', '::', 'localhost', '192.168.1.10', '127.0.0.2', '127.1', '', ' 127.0.0.1', '[::1]', '::ffff:127.0.0.1']) {
      expect(loiCheDoInternet({ ...DU, HOST: host }), `HOST=${JSON.stringify(host)}`).toEqual([CAU.cong]);
    }
  });

  it('thiếu cả bốn: bốn câu theo đúng thứ tự của mục 22.2', () => {
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [], TRUST_PROXY: 0, COOKIE_SECURE: false, HOST: '0.0.0.0' })).toEqual([
      CAU.host,
      CAU.proxy,
      CAU.cookie,
      CAU.cong,
    ]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Phần 2: tệp máy chủ thật trong tiến trình con
// ---------------------------------------------------------------------------------------------------------------------
describe('Máy chủ thật: bật chế độ Internet mà cấu hình thiếu thì KHÔNG khởi động (mục 22.1 điều kiện 2, 22.2)', () => {
  let thuMuc: string;
  const dangChay: ChildProcess[] = [];

  beforeAll(() => {
    thuMuc = path.join(inject('thuMucTam'), 'dot7-internet');
    mkdirSync(thuMuc, { recursive: true });
  });
  afterEach(() => {
    // Chỉ dừng đúng tiến trình con do test này bật.
    for (const con of dangChay.splice(0)) if (con.exitCode === null && con.signalCode === null) con.kill('SIGKILL');
  });

  function congTrong(): Promise<number> {
    return new Promise((xong, hong) => {
      const s = net.createServer();
      s.once('error', hong);
      s.listen(0, '127.0.0.1', () => {
        const cong = (s.address() as net.AddressInfo).port;
        s.close(() => xong(cong));
      });
    });
  }
  const noiDuoc = (cong: number, may: string): Promise<boolean> =>
    new Promise((xong) => {
      const o = net.connect({ port: cong, host: may, timeout: 1500 });
      o.once('connect', () => {
        o.destroy();
        xong(true);
      });
      o.once('timeout', () => {
        o.destroy();
        xong(false);
      });
      o.once('error', () => xong(false));
    });

  interface KetQua {
    ma: number | null;
    ra: string;
    loi: string;
    daLen: boolean;
    cong: number;
    con: ChildProcess;
  }
  /** CSDL khuôn (đã qua mọi migration, chưa có tài khoản): máy chủ mở được nếu cấu hình cho phép. */
  async function batMayChu(bien: Record<string, string>): Promise<KetQua> {
    const tep = path.join(thuMuc, `csdl-${randomUUID()}.db`);
    copyFileSync(inject('tepKhuon'), tep);
    const cong = await congTrong();
    const con = spawn(process.execPath, ['--import', TSX, path.join(GOC, 'src', 'api', 'server.ts')], {
      cwd: GOC,
      env: {
        ...process.env,
        DATABASE_URL: `file:${tep}`,
        THU_MUC_TEP: path.join(thuMuc, `tep-${path.basename(tep, '.db')}`),
        THU_MUC_SAO_LUU: path.join(thuMuc, `sao-luu-${path.basename(tep, '.db')}`),
        NODE_ENV: 'test',
        LOG_LEVEL: 'silent',
        PORT: String(cong),
        ...bien,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    dangChay.push(con);
    let ra = '';
    let loi = '';
    con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
    con.stderr!.on('data', (d: Buffer) => (loi += d.toString('utf8')));
    const dongOng = new Promise<void>((xong) => con.once('close', () => xong()));
    for (let i = 0; i < 900 && con.exitCode === null && !ra.includes('Hệ thống đã chạy'); i++) await ngu(100);
    // Tiến trình đã thoát: chờ tới khi hai ống đầu ra đóng hẳn (đã đọc hết), không chờ theo đồng hồ; máy đang bận
    // (nhiều bộ test chạy cùng lúc) thì 50 ms có thể chưa đủ để đọc hết câu báo.
    if (con.exitCode !== null || con.signalCode !== null) await Promise.race([dongOng, ngu(5000)]);
    else await ngu(50);
    return { ma: con.exitCode, ra, loi, daLen: ra.includes('Hệ thống đã chạy'), cong, con };
  }
  async function tat(may: KetQua): Promise<void> {
    may.con.kill('SIGTERM');
    for (let i = 0; i < 80 && may.con.exitCode === null && may.con.signalCode === null; i++) await ngu(100);
  }

  const DU = { CHAY_TREN_INTERNET: '1', ALLOWED_HOSTS: TEN_MIEN, TRUST_PROXY: '1' };
  const CA: { ten: string; bien: Record<string, string>; cau: string[] }[] = [
    { ten: 'chỉ bật CHAY_TREN_INTERNET=1, không đặt gì khác', bien: { CHAY_TREN_INTERNET: '1' }, cau: [CAU.host, CAU.proxy] },
    { ten: 'thiếu ALLOWED_HOSTS', bien: { ...DU, ALLOWED_HOSTS: '' }, cau: [CAU.host] },
    { ten: 'ALLOWED_HOSTS chỉ có dấu phẩy và khoảng trắng', bien: { ...DU, ALLOWED_HOSTS: ' , ,' }, cau: [CAU.host] },
    { ten: 'TRUST_PROXY=0 ghi rõ', bien: { ...DU, TRUST_PROXY: '0' }, cau: [CAU.proxy] },
    { ten: 'TRUST_PROXY không đặt (mặc định 0)', bien: { ...DU, TRUST_PROXY: '' }, cau: [CAU.proxy] },
    // 22.10 điểm 2: không có ngoại lệ "đã tắt giới hạn theo địa chỉ".
    { ten: 'TRUST_PROXY=0 dù đã tắt hai giới hạn theo địa chỉ mạng', bien: { ...DU, TRUST_PROXY: '0', API_GIOI_HAN_IP: '0', LOGIN_SAI_GIOI_HAN_IP: '0' }, cau: [CAU.proxy] },
    { ten: 'COOKIE_SECURE=false', bien: { ...DU, COOKIE_SECURE: 'false' }, cau: [CAU.cookie] },
    { ten: 'HOST=0.0.0.0', bien: { ...DU, HOST: '0.0.0.0' }, cau: [CAU.cong] },
    { ten: 'HOST=localhost', bien: { ...DU, HOST: 'localhost' }, cau: [CAU.cong] },
    { ten: 'HOST=::', bien: { ...DU, HOST: '::' }, cau: [CAU.cong] },
    {
      ten: 'sai cả bốn',
      bien: { CHAY_TREN_INTERNET: '1', ALLOWED_HOSTS: '', TRUST_PROXY: '0', COOKIE_SECURE: 'false', HOST: '0.0.0.0' },
      cau: [CAU.host, CAU.proxy, CAU.cookie, CAU.cong],
    },
  ];

  for (const ca of CA) {
    it(`${ca.ten}: thoát mã 1, in đúng câu nêu biến cần sửa, không mở cổng`, async () => {
      const may = await batMayChu(ca.bien);
      expect(may.daLen).toBe(false);
      expect(may.ma).toBe(1);
      // Đúng từng dòng: dòng mở đầu, mỗi lỗi một dòng gạch đầu, dòng kết. Không có vết lỗi của Node.
      expect(may.loi.trimEnd().split('\n')).toEqual([DONG_DAU, ...ca.cau.map((c) => `  - ${c}`), DONG_CUOI]);
      // "Không mở cổng": tiến trình đã thoát mà chưa in dòng nào ra màn hình (dòng "Hệ thống đã chạy" chỉ in sau khi đã
      // nghe cổng). Không dò lại cổng sau khi tiến trình đã thoát: cổng trống do hệ điều hành cấp lúc đó có thể đã về tay
      // một tiến trình khác (bộ test khác chạy cùng lúc trên máy), phép dò sẽ đỏ mà không nói gì về máy chủ này.
      expect(may.ra).toBe('');
      expect([may.con.exitCode, may.con.signalCode]).toEqual([1, null]);
    });
  }

  it('giá trị lạ của CHAY_TREN_INTERNET (2, true, yes): dừng với câu nêu tên biến, không lặng lẽ coi là tắt', async () => {
    for (const giaTri of ['2', 'true', 'yes']) {
      const may = await batMayChu({ ...DU, CHAY_TREN_INTERNET: giaTri });
      expect([may.daLen, may.ma], giaTri).toEqual([false, 1]);
      expect(may.loi, giaTri).toBe('Cấu hình môi trường không hợp lệ:\n  - CHAY_TREN_INTERNET: phải là 0 (tắt) hoặc 1 (bật)\n');
    }
  });

  it('cấu hình đủ: chạy; dòng đầu ghi "Chế độ Internet: bật" kèm danh sách tên miền; chỉ nghe ở 127.0.0.1 dù không đặt HOST', async () => {
    const may = await batMayChu({ ...DU, ALLOWED_HOSTS: `${TEN_MIEN}, Thu.Vi-Du.vn` });
    try {
      expect(may.daLen, may.loi).toBe(true);
      expect(may.ra.split('\n')[0]).toBe(`Chế độ Internet: bật. Tên miền cho phép: ${TEN_MIEN}, thu.vi-du.vn.`);
      expect(may.ra).toContain(`  Trên máy này:  http://127.0.0.1:${may.cong}`);
      // Không in địa chỉ nào của mạng nội bộ: máy khác không vào thẳng cổng này được.
      expect(may.ra).not.toMatch(/Máy khác trong mạng nội bộ/);
      expect(await noiDuoc(may.cong, '127.0.0.1')).toBe(true);
      // Mọi địa chỉ IPv4 khác của máy đang chạy test (nếu có): cổng của phần mềm không mở ở đó.
      const diaChiNgoai = Object.values(networkInterfaces())
        .flatMap((ds) => ds ?? [])
        .filter((d) => d.family === 'IPv4' && !d.internal)
        .map((d) => d.address);
      for (const dc of diaChiNgoai) expect(await noiDuoc(may.cong, dc), dc).toBe(false);
    } finally {
      await tat(may);
    }
  });

  it('chế độ Internet tắt (không đặt, hoặc 0): cấu hình thiếu vẫn chạy như đợt 6, không in dòng "Chế độ Internet"', async () => {
    for (const giaTri of ['', '0']) {
      const may = await batMayChu({ CHAY_TREN_INTERNET: giaTri, HOST: '127.0.0.1' });
      try {
        expect(may.daLen, may.loi).toBe(true);
        expect(may.ra).not.toMatch(/Chế độ Internet/);
      } finally {
        await tat(may);
      }
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Phần 3: ứng dụng ở chế độ Internet (không mở cổng)
// ---------------------------------------------------------------------------------------------------------------------
describe('Ứng dụng ở chế độ Internet: tên máy, nguồn yêu cầu, cookie, HSTS (mục 22.2, 22.10 điểm 2)', () => {
  let bo: BoThu;
  let dc: DanCu;
  const NGUON = `https://${TEN_MIEN}`;

  beforeAll(async () => {
    bo = await dungUngDung({
      env: { CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [TEN_MIEN], TRUST_PROXY: 1, COOKIE_SECURE: true },
    });
    dc = await dungDanCu(bo);
  });
  afterAll(() => bo.dong());

  const dauChuan = (them: Record<string, string> = {}): Record<string, string> => ({ Host: TEN_MIEN, Origin: NGUON, ...them });
  const dangNhap = (dau: Record<string, string>, tk = dc.donViA): Promise<Response> =>
    new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau, dau);
  async function vaoHop(tk = dc.donViA): Promise<Khach> {
    const k = new Khach(bo.app);
    const res = await k.dangNhap(tk.tenDangNhap, tk.matKhau, dauChuan());
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    return k;
  }

  it('tên máy trong ALLOWED_HOSTS: nhận (kể cả viết hoa, kèm cổng); mọi tên khác bị từ chối 400 ở MỌI đường dẫn, kể cả trang gốc và /robots.txt', async () => {
    for (const host of [TEN_MIEN, 'NQ04.Vi-Du.VN', `${TEN_MIEN}:443`, `${TEN_MIEN}:8443`]) {
      const res = await request(bo.app).get('/api/he-thong/trang-thai').set('Host', host);
      expect(res.status, host).toBe(200);
    }
    const LA = [
      '127.0.0.1',
      '127.0.0.1:3004',
      'localhost',
      `${TEN_MIEN}.`,
      `${TEN_MIEN}.:443`,
      `x.${TEN_MIEN}`,
      `${TEN_MIEN}.ke-xau.example`,
      `ke-xau.example`,
      `${TEN_MIEN}:abc`,
      `${TEN_MIEN}:`,
      `${TEN_MIEN}@ke-xau.example`,
      `ke-xau.example#${TEN_MIEN}`,
      '[::1]',
    ];
    for (const host of LA) {
      for (const url of ['/api/he-thong/trang-thai', '/api/auth/me', '/', '/robots.txt', '/dang-nhap', '/khong-co.js']) {
        const res = await request(bo.app).get(url).set('Host', host);
        expect([res.status, maLoi(res), cauLoi(res)], `${host} ${url}`).toEqual([400, 'VALIDATION_ERROR', CAU_HOST_LA]);
        // Câu từ chối không nhắc lại tên máy người gọi gửi lên, không lộ tên miền thật của hệ thống.
        expect(res.text, `${host} ${url}`).not.toContain(TEN_MIEN);
      }
    }
    // Đăng nhập gửi tới tên máy lạ: từ chối trước khi xét tài khoản.
    const res = await dangNhap({ Host: 'ke-xau.example', Origin: 'https://ke-xau.example' });
    expect([res.status, maLoi(res), setCookiePhien(res)]).toEqual([400, 'VALIDATION_ERROR', undefined]);
  });

  it('HSTS có ở MỌI phản hồi, đúng max-age=31536000, không includeSubDomains, không preload; kể cả khi lớp đứng trước báo http hoặc không báo gì', async () => {
    const CA: [string, string, Record<string, string>][] = [
      ['GET', '/api/he-thong/trang-thai', {}],
      ['GET', '/api/he-thong/trang-thai', { 'X-Forwarded-Proto': 'http' }],
      ['GET', '/api/he-thong/trang-thai', { 'X-Forwarded-Proto': 'https' }],
      ['GET', '/api/auth/me', {}],
      ['GET', '/api/khong-co', {}],
      ['GET', '/robots.txt', {}],
      ['GET', '/', {}],
      ['POST', '/api/auth/login', {}],
    ];
    for (const [pt, url, dau] of CA) {
      const t = pt === 'GET' ? request(bo.app).get(url) : request(bo.app).post(url);
      const res = await t.set({ Host: TEN_MIEN, ...dau });
      expect(res.headers['strict-transport-security'], `${pt} ${url} ${JSON.stringify(dau)}`).toBe(HSTS);
    }
    // Cả phản hồi từ chối tên máy lạ.
    expect((await request(bo.app).get('/').set('Host', 'ke-xau.example')).headers['strict-transport-security']).toBe(HSTS);
  });

  it('cookie phiên LUÔN có Secure, HttpOnly, SameSite=Strict, Path=/, không Domain; dù lớp đứng trước báo http hay không báo gì', async () => {
    for (const dau of [{}, { 'X-Forwarded-Proto': 'http' }, { 'X-Forwarded-Proto': 'https' }] as Record<string, string>[]) {
      const res = await dangNhap(dauChuan(dau));
      expect(res.status, JSON.stringify(dau)).toBe(200);
      const dong = setCookiePhien(res)!;
      const thuocTinh = dong.split(';').slice(1).map((x) => x.trim().toLowerCase());
      expect(thuocTinh, JSON.stringify(dau)).toEqual(expect.arrayContaining(['secure', 'httponly', 'samesite=strict', 'path=/']));
      expect(thuocTinh.some((x) => x.startsWith('domain=')), JSON.stringify(dau)).toBe(false);
    }
    // Cookie xóa phiên (khi phiên hết hiệu lực) cũng mang đủ thuộc tính đó.
    const res = await request(bo.app).get('/api/auth/me').set({ Host: TEN_MIEN, Cookie: `${COOKIE}=khong-co-phien-nay` });
    expect(res.status).toBe(401);
    const xoa = setCookiePhien(res)!;
    expect(xoa.toLowerCase()).toMatch(/;\s*secure/);
    expect(xoa.toLowerCase()).toMatch(/;\s*httponly/);
    expect(xoa.toLowerCase()).toMatch(/;\s*samesite=strict/);
  });

  // Bảng phép thử nguồn yêu cầu (22.10 điểm 2), áp cho cả đăng nhập (chưa có phiên) lẫn lệnh ghi đã đăng nhập.
  const BANG_NGUON: { ten: string; dau: Record<string, string>; qua: boolean }[] = [
    { ten: '1. Origin đúng https://<Host>, lớp đứng trước KHÔNG gửi tiêu đề giao thức', dau: { Origin: NGUON }, qua: true },
    { ten: '2. Origin đúng, lớp đứng trước báo X-Forwarded-Proto: http', dau: { Origin: NGUON, 'X-Forwarded-Proto': 'http' }, qua: true },
    { ten: '3. Origin kiểu http của chính tên miền', dau: { Origin: `http://${TEN_MIEN}` }, qua: false },
    { ten: '4. Origin tên miền khác', dau: { Origin: 'https://ke-xau.example' }, qua: false },
    { ten: '5. Origin: null', dau: { Origin: 'null' }, qua: false },
    { ten: '6. thiếu Origin, Sec-Fetch-Site: cross-site', dau: { 'Sec-Fetch-Site': 'cross-site' }, qua: false },
    { ten: '7. thiếu Origin, Sec-Fetch-Site: same-origin', dau: { 'Sec-Fetch-Site': 'same-origin' }, qua: true },
    // Các dạng kẻ xấu hay thử thêm.
    { ten: 'Origin đúng nhưng Sec-Fetch-Site: same-site (tên miền anh em)', dau: { Origin: NGUON, 'Sec-Fetch-Site': 'same-site' }, qua: false },
    { ten: 'Origin là tên miền con', dau: { Origin: `https://x.${TEN_MIEN}` }, qua: false },
    { ten: 'Origin có tên miền thật làm tiền tố', dau: { Origin: `https://${TEN_MIEN}.ke-xau.example` }, qua: false },
    { ten: 'Origin có phần người dùng giả', dau: { Origin: `https://${TEN_MIEN}@ke-xau.example` }, qua: false },
    { ten: 'Origin thêm cổng khác với Host', dau: { Origin: `${NGUON}:8443` }, qua: false },
    { ten: 'Origin thêm dấu / cuối', dau: { Origin: `${NGUON}/` }, qua: false },
    { ten: 'Origin thêm dấu chấm cuối', dau: { Origin: `${NGUON}.` }, qua: false },
    { ten: 'Origin viết hoa (trình duyệt luôn viết thường; so không phân biệt hoa thường)', dau: { Origin: NGUON.toUpperCase() }, qua: true },
    { ten: 'Sec-Fetch-Site: none (gõ thẳng địa chỉ) với lệnh ghi', dau: { 'Sec-Fetch-Site': 'none' }, qua: false },
  ];

  it('đăng nhập: bảng phép thử nguồn yêu cầu; bị từ chối thì 403 CSRF_INVALID, không cấp cookie, không tính là lần sai', async () => {
    const tk = dc.donViB;
    for (const ca of BANG_NGUON) {
      const res = await dangNhap({ Host: TEN_MIEN, ...ca.dau }, tk);
      if (ca.qua) expect([res.status, typeof setCookiePhien(res)], ca.ten).toEqual([200, 'string']);
      else expect([res.status, maLoi(res), setCookiePhien(res)], ca.ten).toEqual([403, 'CSRF_INVALID', undefined]);
    }
    // Sai mật khẩu qua nguồn lạ 10 lần: bị chặn từ cổng nguồn, tài khoản không bị tạm khóa.
    for (let i = 0; i < 10; i++) {
      const res = await new Khach(bo.app).dangNhap(tk.tenDangNhap, 'Sai-mat-khau-0000', { Host: TEN_MIEN, Origin: 'https://ke-xau.example' });
      expect(res.status).toBe(403);
    }
    expect((await dangNhap(dauChuan(), tk)).status).toBe(200);
  });

  it('lệnh ghi đã đăng nhập: cùng bảng đó; thiếu Origin thì vẫn đòi mã CSRF như cũ', async () => {
    const k = await vaoHop();
    for (const ca of BANG_NGUON) {
      const res = await k.goi('POST', '/api/auth/hoat-dong', { headers: { Host: TEN_MIEN, ...ca.dau } });
      if (ca.qua) expect(res.status, ca.ten).toBeLessThan(300);
      else expect([res.status, maLoi(res)], ca.ten).toEqual([403, 'CSRF_INVALID']);
    }
    // Nguồn đúng nhưng thiếu hoặc sai mã CSRF: vẫn bị từ chối.
    for (const csrf of [false, 'sai-ma-csrf'] as const) {
      const res = await k.goi('POST', '/api/auth/hoat-dong', { headers: dauChuan(), csrf });
      expect([res.status, maLoi(res)], String(csrf)).toEqual([403, 'CSRF_INVALID']);
    }
    for (const csrf of [false, 'sai-ma-csrf'] as const) {
      const res = await k.goi('POST', '/api/auth/hoat-dong', { headers: { Host: TEN_MIEN, 'Sec-Fetch-Site': 'same-origin' }, csrf });
      expect([res.status, maLoi(res)], `thiếu Origin, ${String(csrf)}`).toEqual([403, 'CSRF_INVALID']);
    }
    // Phiên vẫn dùng được sau các lượt bị từ chối.
    expect((await k.get('/api/auth/me', { headers: { Host: TEN_MIEN } })).status).toBe(200);
  });

  it('người dùng vào bằng cổng lạ của lớp HTTPS (https://ten-mien:8443): nguồn phải kèm đúng cổng đó', async () => {
    const host = `${TEN_MIEN}:8443`;
    const dung = await dangNhap({ Host: host, Origin: `https://${host}` });
    expect(dung.status).toBe(200);
    const lech = await dangNhap({ Host: host, Origin: NGUON });
    expect([lech.status, maLoi(lech)]).toEqual([403, 'CSRF_INVALID']);
  });

  it('địa chỉ mạng ghi nhật ký lấy từ lớp đứng trước (TRUST_PROXY=1): là địa chỉ CUỐI của X-Forwarded-For, người dùng chèn thêm phía trước không đổi được', async () => {
    const k = new Khach(bo.app);
    const res = await k.dangNhap(dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau, dauChuan({ 'X-Forwarded-For': '203.0.113.99, 198.51.100.7' }));
    expect(res.status).toBe(200);
    const dong = await bo.db.nhatKy.findFirst({ where: { hanhDong: 'dang_nhap.thanh_cong', taiKhoanId: dc.thamDinh.id }, orderBy: { id: 'desc' } });
    expect(dong?.ip).toBe('198.51.100.7');
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Phần 4: không bật chế độ Internet thì mọi thứ như đợt 6
// ---------------------------------------------------------------------------------------------------------------------
describe('Chế độ Internet tắt: không HSTS trên http, cookie không Secure trên http, nguồn so theo giao thức thật (như đợt 6)', () => {
  let bo: BoThu;
  let dc: DanCu;
  beforeAll(async () => {
    bo = await dungUngDung();
    dc = await dungDanCu(bo);
  });
  afterAll(() => bo.dong());

  it('cấu hình mặc định của bộ test: chế độ Internet tắt, ba giới hạn đợt 7 tắt, trần tải tệp là 20', () => {
    expect(bo.env.CHAY_TREN_INTERNET).toBe(false);
    expect([bo.env.API_GIOI_HAN_IP, bo.env.API_GIOI_HAN_TAI_KHOAN, bo.env.LOGIN_SAI_GIOI_HAN_IP]).toEqual([0, 0, 0]);
    expect(bo.env.TEP_TAI_CUNG_LUC).toBe(20);
  });

  it('http trong mạng nội bộ: không HSTS, cookie không Secure, Origin http://<Host> được nhận, https://<Host> bị từ chối', async () => {
    const res = await new Khach(bo.app).dangNhap(dc.donViA.tenDangNhap, dc.donViA.matKhau, { Host: '192.168.1.10:3004', Origin: 'http://192.168.1.10:3004' });
    expect(res.status).toBe(200);
    expect(res.headers['strict-transport-security']).toBeUndefined();
    expect(setCookiePhien(res)!.toLowerCase()).not.toMatch(/;\s*secure/);
    const lech = await new Khach(bo.app).dangNhap(dc.donViA.tenDangNhap, dc.donViA.matKhau, { Host: '192.168.1.10:3004', Origin: 'https://192.168.1.10:3004' });
    expect([lech.status, maLoi(lech)]).toEqual([403, 'CSRF_INVALID']);
  });
});
