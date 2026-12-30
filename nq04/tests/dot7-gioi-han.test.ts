// Đợt 7: các giới hạn số lần gọi khi mở ra Internet (ARCHITECTURE.md mục 22.3 điểm 1 và 2, 22.5 điểm 2, 22.10 điểm 3 và 8).
//
// tests/setup/moi-truong.ts TẮT ba giới hạn này cho cả bộ test (giá trị 0). Tệp này bật lại từng giới hạn, đúng ngưỡng,
// trên ứng dụng thật dựng trên CSDL tạm:
//   1. Mặc định của MÃ khi không đặt biến: 3.000, 600, 100 (đọc trong tiến trình con, không qua tệp setup).
//   2. Theo địa chỉ mạng, mọi /api, trước khi xét đăng nhập.
//   3. Theo tài khoản, sau khi nhận phiên.
//   4. Sáu đường dẫn tổng hợp dùng chung một bộ đếm 120.
//   5. Đăng nhập SAI theo địa chỉ mạng; một địa chỉ khóa được nhiều nhất 20 tài khoản mỗi 15 phút ở mức mặc định.
//   6. 192 đơn vị đi chung MỘT địa chỉ mạng, ở mức mặc định: đăng nhập, mở trang báo cáo, lưu nháp, không ai bị chặn.
// Mọi lượt bị chặn: 429 RATE_LIMITED, có Retry-After, câu "Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.",
// không vào nhật ký, không tính vào số lần sai của tài khoản.
//
// Địa chỉ mạng trong tệp này thuộc các dải dành cho tài liệu (198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32).
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Express } from 'express';
import request from 'supertest';
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { bamMatKhau } from '@/auth/password';
import { giaoDich } from '@/services/giao-dich';
import { doi } from './helpers/dot-2';
import { datNgayNghiepVu, khoiTaoDot3, moKy, thanLuu, veNgayThat } from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, matKhauMoi, taoDonVi, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;

const NAM_PHUT = 5 * 60;
const MUOI_LAM_PHUT = 15 * 60;
const cauCho = (phut: number): string => `Thao tác quá nhanh. Chờ khoảng ${phut} phút rồi thử lại.`;
const TRANG_THAI = '/api/he-thong/trang-thai';
const SAU_DUONG_TONG_HOP = [
  '/api/tong-hop/tong-quan',
  '/api/tong-hop/so-lieu',
  '/api/tong-hop/bang-don-vi',
  '/api/tong-hop/don-vi',
  '/api/tong-hop/kho-khan-de-xuat',
  '/api/don-vi/1/ho-so',
] as const;

/** Lượt bị chặn: đúng mã, đúng câu, có Retry-After là số giây nguyên dương không quá cửa sổ, thân chỉ có mã và câu. */
function la429(res: Response, phut: number, cuaSoGiay: number, nhan = ''): number {
  expect([res.status, maLoi(res)], nhan).toEqual([429, 'RATE_LIMITED']);
  expect(cauLoi(res), nhan).toBe(cauCho(phut));
  const cho = String(res.headers['retry-after']);
  expect(cho, `${nhan} Retry-After`).toMatch(/^[1-9]\d{0,2}$/);
  expect(Number(cho), `${nhan} Retry-After`).toBeLessThanOrEqual(cuaSoGiay);
  expect(Object.keys((res.body as { error: object }).error).sort(), nhan).toEqual(['code', 'message']);
  expect(res.headers['cache-control'], nhan).toBe('no-store');
  expect(res.headers['set-cookie'], nhan).toBeUndefined();
  return Number(cho);
}

const tu = (diaChi: string): Record<string, string> => ({ 'X-Forwarded-For': diaChi });
const goiTu = (app: Express, diaChi: string, duong: string = TRANG_THAI): Promise<Response> => request(app).get(duong).set(tu(diaChi));

/** Chỉ thay đồng hồ ngày giờ (`Date`); hẹn giờ vẫn chạy thật để yêu cầu HTTP trong tiến trình không bị treo. */
function batDongHoGia(): { tien: (ms: number) => void } {
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() });
  return { tien: (ms) => void vi.setSystemTime(Date.now() + ms) };
}

let goc: BoThu;
let dc: DanCu;
/** Ứng dụng MỚI (bộ đếm mới) trên cùng CSDL. Lớp đứng trước là một tầng (TRUST_PROXY=1) như sau Caddy. */
const ungDung = (env: NonNullable<NonNullable<Parameters<typeof dungUngDung>[0]>['env']>): Promise<BoThu> =>
  dungUngDung({ csdl: goc.csdl, env: { TRUST_PROXY: 1, ...env } });
const soNhatKy = (): Promise<number> => goc.db.nhatKy.count();

beforeAll(async () => {
  goc = await dungUngDung();
  dc = await dungDanCu(goc);
});
afterAll(() => goc.dong());
afterEach(() => {
  vi.useRealTimers();
  veNgayThat();
});

// ---------------------------------------------------------------------------------------------------------------------
// 1. Mặc định của mã
// ---------------------------------------------------------------------------------------------------------------------
describe('Mặc định của mã khi không đặt biến (mục 22.3): 3.000, 600, 100; giá trị 0 là tắt; giá trị sai thì không khởi động', () => {
  const docEnv = (them: Record<string, string>): { ma: number | null; ra: string; loi: string } => {
    const r = spawnSync(process.execPath, ['--import', TSX, '-e', "import('./src/models/env.ts').then((m) => console.log(JSON.stringify(m.env)))"], {
      cwd: GOC,
      encoding: 'utf8',
      timeout: 60_000,
      // Chuỗi rỗng: mã coi là không đặt, và dotenv không lấy giá trị từ tệp .env của máy người chạy.
      env: { ...process.env, API_GIOI_HAN_IP: '', API_GIOI_HAN_TAI_KHOAN: '', LOGIN_SAI_GIOI_HAN_IP: '', LOGIN_RATE_LIMIT: '', LOGIN_MAX_FAILURES: '', LOGIN_LOCK_MINUTES: '', ...them },
    });
    return { ma: r.status, ra: r.stdout ?? '', loi: r.stderr ?? '' };
  };

  it('không đặt biến nào: 3.000 và 600 yêu cầu mỗi 5 phút, 100 lần đăng nhập sai mỗi 15 phút; quy tắc sai 5 lần khóa 15 phút giữ nguyên', () => {
    const r = docEnv({});
    expect(r.ma, r.loi).toBe(0);
    const e = JSON.parse(r.ra) as Record<string, unknown>;
    expect([e.API_GIOI_HAN_IP, e.API_GIOI_HAN_TAI_KHOAN, e.LOGIN_SAI_GIOI_HAN_IP]).toEqual([3000, 600, 100]);
    expect([e.LOGIN_MAX_FAILURES, e.LOGIN_LOCK_MINUTES, e.LOGIN_RATE_LIMIT]).toEqual([5, 15, 300]);
  });

  it('đặt 0 thì tắt đúng giới hạn đó, giới hạn còn lại giữ mặc định', () => {
    const e = JSON.parse(docEnv({ API_GIOI_HAN_IP: '0' }).ra) as Record<string, unknown>;
    expect([e.API_GIOI_HAN_IP, e.API_GIOI_HAN_TAI_KHOAN, e.LOGIN_SAI_GIOI_HAN_IP]).toEqual([0, 600, 100]);
    const f = JSON.parse(docEnv({ LOGIN_SAI_GIOI_HAN_IP: '0', API_GIOI_HAN_TAI_KHOAN: '0' }).ra) as Record<string, unknown>;
    expect([f.API_GIOI_HAN_IP, f.API_GIOI_HAN_TAI_KHOAN, f.LOGIN_SAI_GIOI_HAN_IP]).toEqual([3000, 0, 0]);
  });

  for (const [bien, giaTri] of [
    ['API_GIOI_HAN_IP', '-1'],
    ['API_GIOI_HAN_TAI_KHOAN', 'nhieu-lam'],
    ['LOGIN_SAI_GIOI_HAN_IP', '2.5'],
    ['API_GIOI_HAN_IP', '1000001'],
    ['LOGIN_SAI_GIOI_HAN_IP', '100001'],
  ] as const) {
    it(`${bien} sai dạng (${giaTri.length} ký tự): thoát mã 1, nêu tên biến, không in lại giá trị, không lặng lẽ coi là tắt`, () => {
      const r = docEnv({ [bien]: giaTri });
      expect(r.ma).toBe(1);
      expect(r.loi).toContain('Cấu hình môi trường không hợp lệ:');
      expect(r.loi).toContain(`- ${bien}: `);
      expect(r.loi).not.toContain(giaTri);
      expect(r.ra).toBe('');
    });
  }
});

// ---------------------------------------------------------------------------------------------------------------------
// 2. Theo địa chỉ mạng
// ---------------------------------------------------------------------------------------------------------------------
describe('Giới hạn theo địa chỉ mạng cho mọi /api (API_GIOI_HAN_IP), trước khi xét đăng nhập', () => {
  let bo: BoThu;
  beforeAll(async () => {
    bo = await ungDung({ API_GIOI_HAN_IP: 6 });
  });

  it('đúng ngưỡng: 6 lượt qua, lượt thứ 7 nhận 429 kèm Retry-After và câu "chờ khoảng 5 phút"; địa chỉ khác không bị ảnh hưởng; không dòng nhật ký nào', async () => {
    const truoc = await soNhatKy();
    for (let i = 1; i <= 6; i++) {
      const r = await goiTu(bo.app, '198.51.100.10');
      expect(r.status, `lượt ${i}`).toBe(200);
      expect(String(r.headers['ratelimit']), `lượt ${i}`).toMatch(new RegExp(`^limit=6, remaining=${6 - i}, reset=\\d+$`));
    }
    const cho = la429(await goiTu(bo.app, '198.51.100.10'), 5, NAM_PHUT, 'lượt 7');
    expect(cho).toBeGreaterThan(NAM_PHUT - 30);
    la429(await goiTu(bo.app, '198.51.100.10'), 5, NAM_PHUT, 'lượt 8');
    expect((await goiTu(bo.app, '198.51.100.11')).status).toBe(200);
    expect(await soNhatKy()).toBe(truoc);
  });

  it('chặn trước khi xét đăng nhập: người đang có phiên ở địa chỉ đã vượt mức cũng nhận 429 (kể cả đăng xuất), phiên không mất; sang địa chỉ khác thì dùng tiếp', async () => {
    const k = new Khach(bo.app);
    const d = '198.51.100.20';
    expect((await k.dangNhap(dc.donViA.tenDangNhap, dc.donViA.matKhau, tu(d))).status).toBe(200); // lượt 1
    for (let i = 2; i <= 6; i++) expect((await k.get('/api/auth/me', { headers: tu(d) })).status, `lượt ${i}`).toBe(200);
    la429(await k.get('/api/auth/me', { headers: tu(d) }), 5, NAM_PHUT);
    la429(await k.goi('POST', '/api/auth/logout', { headers: tu(d) }), 5, NAM_PHUT);
    la429(await new Khach(bo.app).dangNhap(dc.donViB.tenDangNhap, dc.donViB.matKhau, tu(d)), 5, NAM_PHUT);
    expect((await k.get('/api/auth/me', { headers: tu('198.51.100.21') })).status).toBe(200);
  });

  it('đường dẫn ngoài /api không bị đếm và không bị chặn (trang, /robots.txt)', async () => {
    const d = '198.51.100.30';
    for (let i = 0; i < 20; i++) expect((await goiTu(bo.app, d, '/robots.txt')).status).toBe(200);
    for (let i = 0; i < 5; i++) expect((await goiTu(bo.app, d, '/dang-nhap')).status).toBe(404); // bộ thử không dựng giao diện
    for (let i = 1; i <= 6; i++) expect((await goiTu(bo.app, d)).status, `lượt ${i}`).toBe(200);
    la429(await goiTu(bo.app, d), 5, NAM_PHUT);
    expect((await goiTu(bo.app, d, '/robots.txt')).status).toBe(200);
  });

  it('không lách được bằng cách đổi dạng đường dẫn, phương thức hay gửi yêu cầu hỏng: mọi thứ tới /api đều tính vào cùng một bộ đếm', async () => {
    const d = '198.51.100.40';
    const a = request(bo.app);
    const kq = [
      await a.get('/API/he-thong/trang-thai').set(tu(d)),
      await a.get('/api/he-thong/trang-thai/').set(tu(d)),
      await a.get('/api/khong-co-duong-nay').set(tu(d)),
      await a.post('/api/auth/login').set(tu(d)).set('Content-Type', 'application/json').send('{hong'),
      await a.head(TRANG_THAI).set(tu(d)),
      await a.options(TRANG_THAI).set(tu(d)),
    ];
    expect(kq.map((r) => r.status)).not.toContain(429);
    la429(await goiTu(bo.app, d), 5, NAM_PHUT);
    for (const duong of ['/API/he-thong/trang-thai', '/api/he-thong/trang-thai/', '/api//he-thong/trang-thai', '/api/he-thong/trang-thai?x=1', '/Api/Auth/Me']) {
      expect((await a.get(duong).set(tu(d))).status, duong).toBe(429);
    }
    expect((await a.post('/api/auth/login').set(tu(d)).send({ tenDangNhap: 'x', matKhau: 'y' })).status).toBe(429);
  });

  it('X-Forwarded-For: chỉ địa chỉ CUỐI (do lớp đứng trước ghi) được tính; chèn thêm địa chỉ giả phía trước không mở ra bộ đếm mới', async () => {
    const that = '198.51.100.50';
    for (let i = 1; i <= 6; i++) expect((await goiTu(bo.app, `203.0.113.${i}, ${that}`)).status, `lượt ${i}`).toBe(200);
    la429(await goiTu(bo.app, `203.0.113.99, ${that}`), 5, NAM_PHUT);
    la429(await goiTu(bo.app, that), 5, NAM_PHUT);
    // Và ngược lại: các địa chỉ giả ở trên không bị tính thay.
    expect((await goiTu(bo.app, '203.0.113.1')).status).toBe(200);
  });

  it('IPv6: cả khối /56 của một thuê bao dùng chung một bộ đếm (đổi địa chỉ trong khối không lách được); khối khác thì riêng', async () => {
    const trongKhoi = ['2001:db8:1:1::1', '2001:db8:1:2::9', '2001:db8:1:ff::abcd', '2001:db8:1:7f:1:2:3:4', '2001:db8:1:0:ffff:ffff:ffff:ffff', '2001:db8:1::'];
    for (const d of trongKhoi) expect((await goiTu(bo.app, d)).status, d).toBe(200);
    la429(await goiTu(bo.app, '2001:db8:1:80::5'), 5, NAM_PHUT);
    expect((await goiTu(bo.app, '2001:db8:1:100::5')).status).toBe(200);
  });

  it('hết cửa sổ 5 phút thì dùng lại được; câu báo và Retry-After lùi dần theo thời gian còn lại; bị chặn nhiều lần không kéo dài cửa sổ', async () => {
    const dh = batDongHoGia();
    const d = '198.51.100.60';
    for (let i = 1; i <= 6; i++) expect((await goiTu(bo.app, d)).status).toBe(200);
    expect(la429(await goiTu(bo.app, d), 5, NAM_PHUT)).toBeGreaterThan(NAM_PHUT - 5);
    dh.tien(2 * 60_000 + 10_000);
    for (let i = 0; i < 30; i++) expect((await goiTu(bo.app, d)).status).toBe(429);
    expect(la429(await goiTu(bo.app, d), 3, NAM_PHUT)).toBeLessThanOrEqual(170);
    dh.tien(2 * 60_000 + 25_000);
    expect(la429(await goiTu(bo.app, d), 1, NAM_PHUT)).toBeLessThanOrEqual(25);
    dh.tien(26_000);
    expect((await goiTu(bo.app, d)).status).toBe(200);
  });

  it('API_GIOI_HAN_IP=0: tắt hẳn, không có tiêu đề RateLimit', async () => {
    const tat = await ungDung({ API_GIOI_HAN_IP: 0 });
    for (let i = 0; i < 40; i++) {
      const r = await goiTu(tat.app, '198.51.100.70');
      expect(r.status).toBe(200);
      expect(r.headers['ratelimit']).toBeUndefined();
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 3. Theo tài khoản
// ---------------------------------------------------------------------------------------------------------------------
describe('Giới hạn theo tài khoản sau khi đăng nhập (API_GIOI_HAN_TAI_KHOAN)', () => {
  let bo: BoThu;
  beforeAll(async () => {
    bo = await ungDung({ API_GIOI_HAN_TAI_KHOAN: 5 });
  });

  it('đúng ngưỡng: 5 lượt qua, lượt thứ 6 nhận 429; tài khoản khác cùng địa chỉ mạng không bị ảnh hưởng; phiên thứ hai của cùng tài khoản ở địa chỉ khác vẫn bị chặn', async () => {
    const truoc = await soNhatKy();
    const a = await vao(bo.app, dc.donViA.tenDangNhap, dc.donViA.matKhau); // đăng nhập không tính vào mức của tài khoản
    for (let i = 1; i <= 5; i++) expect((await a.get('/api/auth/me')).status, `lượt ${i}`).toBe(200);
    const cho = la429(await a.get('/api/auth/me'), 5, NAM_PHUT, 'lượt 6');
    expect(cho).toBeGreaterThan(NAM_PHUT - 30);
    const sauDangNhap = truoc + 1;
    expect(await soNhatKy()).toBe(sauDangNhap);

    const b = await vao(bo.app, dc.donViB.tenDangNhap, dc.donViB.matKhau);
    expect((await b.get('/api/auth/me')).status).toBe(200);

    // Đăng nhập lại (phiên mới, địa chỉ khác): bộ đếm theo TÀI KHOẢN nên vẫn bị chặn.
    const a2 = new Khach(bo.app);
    expect((await a2.dangNhap(dc.donViA.tenDangNhap, dc.donViA.matKhau, tu('203.0.113.77'))).status).toBe(200);
    la429(await a2.get('/api/auth/me', { headers: tu('203.0.113.77') }), 5, NAM_PHUT, 'phiên thứ hai');
    // Chặn trước cả phép kiểm CSRF và trước khi đọc thân: lệnh ghi thiếu mã CSRF cũng nhận 429 chứ không phải 403.
    la429(await a.goi('POST', '/api/auth/logout', { csrf: false }), 5, NAM_PHUT, 'lệnh ghi thiếu CSRF');
    la429(await a.goi('PUT', '/api/ban-nhap/viec:1', { body: { duLieu: { ghiChu: 'x'.repeat(50_000) } } }), 5, NAM_PHUT, 'lệnh ghi có thân');
    // Các lượt 429 không thêm dòng nhật ký nào (chỉ thêm 2 dòng đăng nhập thành công của b và a2).
    expect(await soNhatKy()).toBe(sauDangNhap + 2);
  });

  it('yêu cầu chưa đăng nhập (không cookie, cookie lạ) không tính cho tài khoản nào và không bao giờ nhận 429 ở lớp này', async () => {
    for (let i = 0; i < 12; i++) {
      expect((await new Khach(bo.app).get('/api/auth/me')).status).toBe(401);
      expect((await new Khach(bo.app).get('/api/auth/me', { cookie: 'khong-phai-phien-that' })).status).toBe(401);
    }
    const ld = await vao(bo.app, dc.lanhDao.tenDangNhap, dc.lanhDao.matKhau);
    expect((await ld.get('/api/auth/me')).status).toBe(200);
  });

  it('hết cửa sổ 5 phút thì tài khoản dùng lại được, đăng xuất được', async () => {
    const dh = batDongHoGia();
    const k = await vao(bo.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
    for (let i = 1; i <= 5; i++) expect((await k.get('/api/auth/me')).status).toBe(200);
    la429(await k.get('/api/auth/me'), 5, NAM_PHUT);
    la429(await k.dangXuat(), 5, NAM_PHUT);
    dh.tien(4 * 60_000 + 40_000);
    la429(await k.get('/api/auth/me'), 1, NAM_PHUT);
    dh.tien(21_000);
    expect((await k.get('/api/auth/me')).status).toBe(200);
    expect((await k.dangXuat()).status).toBe(204);
  });

  it('API_GIOI_HAN_TAI_KHOAN=0: tắt', async () => {
    const tat = await ungDung({ API_GIOI_HAN_TAI_KHOAN: 0 });
    const k = await vao(tat.app, dc.donViB.tenDangNhap, dc.donViB.matKhau);
    for (let i = 0; i < 40; i++) expect((await k.get('/api/auth/me')).status).toBe(200);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 4. Sáu đường dẫn tổng hợp
// ---------------------------------------------------------------------------------------------------------------------
describe('Sáu đường dẫn tổng hợp: 120 lượt mỗi 5 phút cho một tài khoản, dùng chung một bộ đếm, không cấu hình được', () => {
  it('120 lượt rải trên sáu đường thì qua; lượt 121 ở BẤT KỲ đường nào trong sáu cũng nhận 429; đường khác, tài khoản khác không bị ảnh hưởng', async () => {
    // Mức chung theo tài khoản để thật rộng: chỉ còn mức 120 của nhóm tổng hợp tác động.
    const bo = await ungDung({ API_GIOI_HAN_TAI_KHOAN: 100_000 });
    const truoc = await soNhatKy();
    const td = await vao(bo.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
    const ld = await vao(bo.app, dc.lanhDao.tenDangNhap, dc.lanhDao.matKhau);
    const dv = await vao(bo.app, dc.donViA.tenDangNhap, dc.donViA.matKhau);
    const ma = new Set<number>();
    for (let vong = 0; vong < 20; vong++) for (const duong of SAU_DUONG_TONG_HOP) ma.add((await td.get(duong)).status);
    expect([...ma], 'trong 120 lượt đầu không có 429').not.toContain(429);
    for (const duong of SAU_DUONG_TONG_HOP) la429(await td.get(duong), 5, NAM_PHUT, duong);
    // Đường khác của chính tài khoản đó vẫn chạy; ba tệp xuất có mức riêng (30 lượt mỗi 15 phút).
    expect((await td.get('/api/ky')).status).toBe(200);
    expect((await td.get('/api/auth/me')).status).toBe(200);
    expect((await td.get('/api/xuat/so-lieu.xlsx')).status).not.toBe(429);
    // Tài khoản khác của Ban: bộ đếm riêng.
    for (const duong of SAU_DUONG_TONG_HOP) expect((await ld.get(duong)).status, duong).not.toBe(429);
    // Đơn vị không có quyền xem: 403 từ trước bộ đếm, gọi bao nhiêu cũng không thành 429.
    for (let i = 0; i < 125; i++) expect((await dv.get(SAU_DUONG_TONG_HOP[i % 6]!)).status).toBe(403);
    expect(await soNhatKy()).toBe(truoc + 3);
  });

  it('mức 120 không đổi theo API_GIOI_HAN_TAI_KHOAN (đặt 600 hay 100.000 đều là 120); chỉ tắt cùng khi biến đó bằng 0', async () => {
    const macDinh = await ungDung({ API_GIOI_HAN_TAI_KHOAN: 600 });
    const k = await vao(macDinh.app, dc.lanhDao.tenDangNhap, dc.lanhDao.matKhau);
    for (let i = 1; i <= 120; i++) {
      const r = await k.get(SAU_DUONG_TONG_HOP[0]);
      if (i === 1 || i === 120) expect(String(r.headers['ratelimit'])).toMatch(new RegExp(`^limit=120, remaining=${120 - i}, reset=\\d+$`));
      expect(r.status, `lượt ${i}`).not.toBe(429);
    }
    la429(await k.get(SAU_DUONG_TONG_HOP[5]), 5, NAM_PHUT);

    const tat = await ungDung({ API_GIOI_HAN_TAI_KHOAN: 0 });
    const k2 = await vao(tat.app, dc.lanhDao.tenDangNhap, dc.lanhDao.matKhau);
    for (let i = 0; i < 130; i++) expect((await k2.get(SAU_DUONG_TONG_HOP[i % 6]!)).status, `lượt ${i + 1}`).not.toBe(429);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 5. Đăng nhập sai theo địa chỉ mạng
// ---------------------------------------------------------------------------------------------------------------------
describe('Đăng nhập SAI theo địa chỉ mạng (LOGIN_SAI_GIOI_HAN_IP): chỉ đếm lần bị từ chối', () => {
  const saiMatKhau = (app: Express, ten: string, diaChi: string): Promise<Response> => new Khach(app).dangNhap(ten, `Sai-${matKhauMoi()}`, tu(diaChi));
  const trangThaiTaiKhoan = async (id: number): Promise<{ soLanSai: number; khoa: boolean }> => {
    const t = await goc.db.taiKhoan.findUniqueOrThrow({ where: { id }, select: { soLanSai: true, khoaDen: true } });
    return { soLanSai: t.soLanSai, khoa: t.khoaDen !== null };
  };
  let nhom: TaiKhoanThu[];
  let stt = 0;
  /** Một lô tài khoản đơn vị mẫu mới, chung một mật khẩu ngẫu nhiên (băm một lần cho nhanh). */
  async function taoLo(soLuong: number): Promise<TaiKhoanThu[]> {
    const matKhau = matKhauMoi();
    const matKhauBam = await bamMatKhau(matKhau);
    const ra: TaiKhoanThu[] = [];
    for (let i = 0; i < soLuong; i++) {
      const so = String(++stt).padStart(3, '0');
      const dv = await taoDonVi(goc.db, { ten: `Xã Mẫu Giới Hạn ${so}` });
      const tenDangNhap = `dux_maugh${so}`;
      const t = await giaoDich(goc.db, (tx) =>
        tx.taiKhoan.create({ data: { tenDangNhap, matKhauBam, quyen: 'DON_VI', donViId: dv.id, phaiDoiMatKhau: false }, select: { id: true } }),
      );
      ra.push({ id: t.id, tenDangNhap, matKhau, quyen: 'DON_VI', donViId: dv.id });
    }
    return ra;
  }
  beforeAll(async () => {
    nhom = await taoLo(6);
  });

  it('đúng ngưỡng: đăng nhập đúng bao nhiêu lần cũng không tính; sau 4 lần sai thì MỌI lần đăng nhập từ địa chỉ đó nhận 429 (kể cả gõ đúng); địa chỉ khác vẫn vào được', async () => {
    const bo = await ungDung({ LOGIN_SAI_GIOI_HAN_IP: 4 });
    const d = '198.51.100.110';
    const [x, y] = [nhom[0]!, nhom[1]!];
    for (let i = 0; i < 8; i++) expect((await new Khach(bo.app).dangNhap(x.tenDangNhap, x.matKhau, tu(d))).status, `đúng ${i + 1}`).toBe(200);
    // Bốn lần sai đủ kiểu: tên không có, sai mật khẩu, tài khoản bị quản trị khóa.
    const biKhoa = await taoTaiKhoan(goc.db, { tenDangNhap: 'bnc_khoa_maugh', quyen: 'THAM_DINH', biKhoa: true });
    const sai = [
      await saiMatKhau(bo.app, 'khong_co_ten_nay', d),
      await saiMatKhau(bo.app, y.tenDangNhap, d),
      await saiMatKhau(bo.app, y.tenDangNhap, d),
      await new Khach(bo.app).dangNhap(biKhoa.tenDangNhap, biKhoa.matKhau, tu(d)),
    ];
    expect(sai.map((r) => r.status)).toEqual([401, 401, 401, 401]);
    expect(sai.map(maLoi)).toEqual(['INVALID_CREDENTIALS', 'INVALID_CREDENTIALS', 'INVALID_CREDENTIALS', 'ACCOUNT_DISABLED']);
    expect(await trangThaiTaiKhoan(y.id)).toEqual({ soLanSai: 2, khoa: false });

    const truoc = await soNhatKy();
    const dung = await new Khach(bo.app).dangNhap(x.tenDangNhap, x.matKhau, tu(d));
    expect(la429(dung, 15, MUOI_LAM_PHUT, 'gõ đúng sau khi địa chỉ vượt mức')).toBeGreaterThan(MUOI_LAM_PHUT - 60);
    for (let i = 0; i < 10; i++) la429(await saiMatKhau(bo.app, y.tenDangNhap, d), 15, MUOI_LAM_PHUT, `sai thêm ${i + 1}`);
    // Lượt bị chặn không vào nhật ký, không tính vào số lần sai của tài khoản (y vẫn 2 lần, chưa bị tạm khóa).
    expect(await soNhatKy()).toBe(truoc);
    expect(await trangThaiTaiKhoan(y.id)).toEqual({ soLanSai: 2, khoa: false });
    // Địa chỉ khác: vào bình thường; các đường khác của địa chỉ bị chặn vẫn chạy (chỉ tuyến đăng nhập bị chặn).
    expect((await new Khach(bo.app).dangNhap(y.tenDangNhap, y.matKhau, tu('198.51.100.111'))).status).toBe(200);
    expect((await goiTu(bo.app, d)).status).toBe(200);
  });

  it('yêu cầu đăng nhập hỏng dạng (400) hay sai nguồn (403) không tính là lần sai; lần thử ở tài khoản đang tạm khóa thì có tính', async () => {
    const bo = await ungDung({ LOGIN_SAI_GIOI_HAN_IP: 4 });
    const d = '198.51.100.120';
    const a = request(bo.app);
    for (let i = 0; i < 6; i++) {
      expect((await a.post('/api/auth/login').set(tu(d)).send({ tenDangNhap: 'x' })).status).toBe(400);
      expect((await a.post('/api/auth/login').set(tu(d)).set('Origin', 'https://trang-la.example').send({ tenDangNhap: 'x', matKhau: 'y' })).status).toBe(403);
    }
    // Khóa tạm một tài khoản bằng 5 lần sai từ các ĐỊA CHỈ KHÁC, rồi thử tiếp từ d: mỗi lần nhận 401 "đang tạm khóa" và có tính.
    const z = nhom[2]!;
    for (let i = 0; i < 5; i++) await saiMatKhau(bo.app, z.tenDangNhap, `198.51.100.${121 + i}`);
    expect((await trangThaiTaiKhoan(z.id)).khoa).toBe(true);
    for (let i = 0; i < 4; i++) {
      const r = await new Khach(bo.app).dangNhap(z.tenDangNhap, z.matKhau, tu(d));
      expect([r.status, maLoi(r)], `lần ${i + 1}`).toEqual([401, 'ACCOUNT_TEMP_LOCKED']);
    }
    la429(await new Khach(bo.app).dangNhap(nhom[0]!.tenDangNhap, nhom[0]!.matKhau, tu(d)), 15, MUOI_LAM_PHUT);
  });

  it('hết cửa sổ 15 phút thì địa chỉ đó đăng nhập lại được; trong lúc bị chặn, thử thêm không kéo dài cửa sổ', async () => {
    const bo = await ungDung({ LOGIN_SAI_GIOI_HAN_IP: 4 });
    const dh = batDongHoGia();
    const d = '198.51.100.130';
    const x = nhom[3]!;
    for (let i = 0; i < 4; i++) expect((await saiMatKhau(bo.app, 'khong_co_ten_nay', d)).status).toBe(401);
    la429(await new Khach(bo.app).dangNhap(x.tenDangNhap, x.matKhau, tu(d)), 15, MUOI_LAM_PHUT);
    dh.tien(14 * 60_000 + 30_000);
    for (let i = 0; i < 20; i++) expect((await saiMatKhau(bo.app, 'khong_co_ten_nay', d)).status).toBe(429);
    expect(la429(await new Khach(bo.app).dangNhap(x.tenDangNhap, x.matKhau, tu(d)), 1, MUOI_LAM_PHUT)).toBeLessThanOrEqual(30);
    dh.tien(31_000);
    expect((await new Khach(bo.app).dangNhap(x.tenDangNhap, x.matKhau, tu(d))).status).toBe(200);
  });

  it('mức mặc định 100: một địa chỉ mạng khóa được đúng 20 tài khoản trong 15 phút (mỗi tài khoản 5 lần sai), tài khoản thứ 21 trở đi không bị khóa', async () => {
    const bo = await ungDung({ LOGIN_SAI_GIOI_HAN_IP: 100 });
    const lo = await taoLo(23);
    const d = '198.51.100.140';
    const truoc = await soNhatKy();
    const ma: number[] = [];
    for (const t of lo) for (let i = 0; i < 5; i++) ma.push((await saiMatKhau(bo.app, t.tenDangNhap, d)).status);
    expect(ma.slice(0, 100).every((m) => m === 401), '100 lần sai đầu đều là 401').toBe(true);
    expect(ma.slice(100).every((m) => m === 429), 'từ lần 101 đều là 429').toBe(true);
    const tt = await Promise.all(lo.map((t) => trangThaiTaiKhoan(t.id)));
    expect(tt.filter((t) => t.khoa).length).toBe(20);
    expect(tt.slice(20)).toEqual([
      { soLanSai: 0, khoa: false },
      { soLanSai: 0, khoa: false },
      { soLanSai: 0, khoa: false },
    ]);
    // Nhật ký: đúng 100 dòng "đăng nhập thất bại", không dòng nào cho 15 lượt bị 429; dòng làm tạm khóa ghi địa chỉ mạng
    // (để Quản trị nhờ bộ phận công nghệ thông tin chặn địa chỉ đó).
    expect(await soNhatKy()).toBe(truoc + 100);
    const dong = await goc.db.nhatKy.findMany({
      where: { hanhDong: 'dang_nhap.that_bai', tenDangNhap: { in: lo.map((t) => t.tenDangNhap) } },
      select: { ip: true, tenDangNhap: true, chiTiet: true },
    });
    expect(dong.length).toBe(100);
    const dongKhoa = dong.filter((x) => (x.chiTiet as { kichHoatTamKhoa?: boolean } | null)?.kichHoatTamKhoa === true);
    expect(new Set(dongKhoa.map((x) => x.tenDangNhap)).size).toBe(20);
    expect(dongKhoa.length).toBe(20);
    expect(new Set(dong.map((x) => x.ip))).toEqual(new Set([d]));
    // Ba tài khoản còn lại: từ địa chỉ khác vào được ngay.
    for (const t of lo.slice(20)) expect((await new Khach(bo.app).dangNhap(t.tenDangNhap, t.matKhau, tu('198.51.100.141'))).status).toBe(200);
  }, 180_000);

  it('LOGIN_SAI_GIOI_HAN_IP=0: tắt; quy tắc sai 5 lần khóa tài khoản 15 phút vẫn chạy', async () => {
    const bo = await ungDung({ LOGIN_SAI_GIOI_HAN_IP: 0 });
    const d = '198.51.100.150';
    const x = nhom[4]!;
    for (let i = 0; i < 12; i++) expect((await saiMatKhau(bo.app, 'khong_co_ten_nay', d)).status).toBe(401);
    for (let i = 0; i < 5; i++) expect((await saiMatKhau(bo.app, x.tenDangNhap, d)).status).toBe(401);
    const r = await new Khach(bo.app).dangNhap(x.tenDangNhap, x.matKhau, tu(d));
    expect([r.status, maLoi(r)]).toEqual([401, 'ACCOUNT_TEMP_LOCKED']);
    expect((await new Khach(bo.app).dangNhap(nhom[5]!.tenDangNhap, nhom[5]!.matKhau, tu(d))).status).toBe(200);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 6. 192 đơn vị chung một địa chỉ mạng, mức mặc định
// ---------------------------------------------------------------------------------------------------------------------
describe('192 đơn vị đi chung MỘT địa chỉ mạng, mọi giới hạn ở mức mặc định (mục 22.5 điểm 2)', () => {
  it('mỗi đơn vị mở trang đăng nhập, đăng nhập, mở trang báo cáo quý, lưu bản nháp, lưu báo cáo: không lượt nào bị 429; tổng số lượt còn dưới mức 3.000', async () => {
    const rieng = await dungUngDung({ env: { TRUST_PROXY: 1, API_GIOI_HAN_IP: 3000, API_GIOI_HAN_TAI_KHOAN: 600, LOGIN_SAI_GIOI_HAN_IP: 100, LOGIN_RATE_LIMIT: 300 } });
    try {
      const dan = await dungDanCu(rieng);
      const ky: KyDot3 = await khoiTaoDot3(rieng);
      const qt = await vao(rieng.app, dan.quanTri.tenDangNhap, dan.quanTri.matKhau);
      datNgayNghiepVu('2027-04-05');
      doi(await moKy(qt, ky.quy[1]));
      const matKhau = matKhauMoi();
      const matKhauBam = await bamMatKhau(matKhau);
      const ten: string[] = [];
      for (let i = 1; i <= 192; i++) {
        const so = String(i).padStart(3, '0');
        const dv = await taoDonVi(rieng.db, { ten: `Xã Mẫu Chung Mạng ${so}` });
        ten.push(`dux_mauchung${so}`);
        await giaoDich(rieng.db, (tx) => tx.taiKhoan.create({ data: { tenDangNhap: ten.at(-1)!, matKhauBam, quyen: 'DON_VI', donViId: dv.id, phaiDoiMatKhau: false } }));
      }
      const d = tu('203.0.113.200');
      const dem = new Map<number, number>();
      let tong = 0;
      const ghi = (r: Response): Response => {
        tong++;
        dem.set(r.status, (dem.get(r.status) ?? 0) + 1);
        return r;
      };
      const duong = `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`;
      const nhap = `/api/ban-nhap/bao-cao:${ky.quy[1]}`;
      for (const t of ten) {
        const k = new Khach(rieng.app);
        // Đúng các lượt gọi của trình duyệt khi một đơn vị vào làm báo cáo (app/lib/phien.tsx, src/hooks, src/pages).
        ghi(await k.get(TRANG_THAI, { headers: d }));
        ghi(await k.get('/api/auth/me', { headers: d })); // 401: chưa có phiên
        ghi(await k.dangNhap(t, matKhau, d));
        ghi(await k.get('/api/viec-cua-toi', { headers: d }));
        ghi(await k.get('/api/bao-cao-quy/cua-toi', { headers: d }));
        const bc = ghi(await k.get(duong, { headers: d }));
        ghi(await k.get(nhap, { headers: d })); // 404: chưa có bản nháp
        ghi(await k.goi('PUT', nhap, { headers: d, body: { duLieu: { khoKhan: 'Đang gõ dở (mẫu).' } } }));
        ghi(await k.goi('PUT', duong, { headers: d, body: thanLuu((bc.body as { data: Parameters<typeof thanLuu>[0] }).data, { khoKhan: 'Khó khăn của đơn vị (mẫu).' }) }));
        ghi(await k.post('/api/auth/hoat-dong', undefined, { headers: d }));
      }
      expect(dem.get(429) ?? 0, `mã trả về: ${JSON.stringify([...dem])}`).toBe(0);
      expect(Object.fromEntries(dem)).toEqual({ 200: 192 * 7, 204: 192, 401: 192, 404: 192 });
      expect(tong).toBe(1920);
      expect(await rieng.db.baoCaoKy.count({ where: { kyId: ky.quy[1] } })).toBe(192);
      // Vẫn là MỘT địa chỉ: bộ đếm của địa chỉ đó đã ghi đủ 1.920 lượt, còn dư hơn một nghìn lượt trong cửa sổ 5 phút.
      const con = String((await request(rieng.app).get(TRANG_THAI).set(d)).headers['ratelimit']);
      expect(con).toMatch(/^limit=3000, remaining=\d+, reset=\d+$/);
      expect(Number(/remaining=(\d+)/.exec(con)![1])).toBe(3000 - 1920 - 1);
    } finally {
      veNgayThat();
      await rieng.dong();
    }
  }, 600_000);
});
