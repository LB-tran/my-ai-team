// Header bảo mật, lỗi, phục vụ giao diện tĩnh (ARCHITECTURE.md mục 9.7, 9.8, 9.12).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { Khach, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CSP_KY_VONG = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;
/** Ứng dụng có giao diện tĩnh giả (index.html, assets) trong thư mục tạm NGOÀI kho mã. */
let coGiaoDien: BoThu;
let thuMucGiaoDien: string;

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);

  thuMucGiaoDien = mkdtempSync(path.join(inject('thuMucTam'), 'giao-dien-'));
  mkdirSync(path.join(thuMucGiaoDien, 'assets'));
  mkdirSync(path.join(thuMucGiaoDien, 'api'));
  writeFileSync(path.join(thuMucGiaoDien, 'index.html'), '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Giao diện thử</title></head><body><div id="root"></div></body></html>');
  writeFileSync(path.join(thuMucGiaoDien, 'assets', 'index-abc123.js'), 'console.log("thử")');
  writeFileSync(path.join(thuMucGiaoDien, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  // Tệp nằm trong thư mục con tên "api" của giao diện: không bao giờ được phục vụ.
  writeFileSync(path.join(thuMucGiaoDien, 'api', 'bi-mat.txt'), 'không được lộ');
  writeFileSync(path.join(thuMucGiaoDien, '.env'), 'KHONG_DUOC_LO=1');
  coGiaoDien = await dungUngDung({ staticDir: thuMucGiaoDien });
});
afterAll(async () => {
  await bo.dong();
  await coGiaoDien.dong();
});

describe('Content-Security-Policy (mục 9.7)', () => {
  it('đúng từng chỉ thị, không thừa, không thiếu; không có unsafe-inline, unsafe-eval, nguồn ngoài', async () => {
    for (const res of [await request(bo.app).get('/api/he-thong/trang-thai'), await request(coGiaoDien.app).get('/'), await request(coGiaoDien.app).get('/dang-nhap'), await request(bo.app).get('/api/khong-co')]) {
      const csp = String(res.headers['content-security-policy']);
      expect(csp.split(';').map((s) => s.trim()).sort()).toEqual([...CSP_KY_VONG].sort());
      expect(csp).not.toMatch(/unsafe-inline|unsafe-eval|https?:|\*|blob:|wss?:/);
      expect(res.headers['content-security-policy-report-only']).toBeUndefined();
    }
  });
});

describe('Header chung (mục 9.8)', () => {
  it('nosniff, no-referrer, chống nhúng khung, không X-Powered-By, trên MỌI loại phản hồi', async () => {
    const ds = [
      await request(bo.app).get('/api/he-thong/trang-thai'),
      await request(bo.app).get('/api/auth/me'),
      await request(bo.app).get('/api/khong-co'),
      await request(bo.app).post('/api/auth/login').send({ tenDangNhap: 'x' }),
      await request(coGiaoDien.app).get('/'),
      await request(coGiaoDien.app).get('/assets/index-abc123.js'),
      await request(coGiaoDien.app).get('/khong-co.png'),
      await qt.get('/api/quan-tri/tai-khoan'),
    ];
    for (const res of ds) {
      const noi = `${res.status} ${(res as unknown as { req: { path: string } }).req.path}`;
      expect(res.headers['x-content-type-options'], noi).toBe('nosniff');
      expect(res.headers['referrer-policy'], noi).toBe('no-referrer');
      expect(res.headers['x-frame-options'], noi).toBe('DENY');
      expect(res.headers['x-powered-by'], noi).toBeUndefined();
      expect(res.headers.server, noi).toBeUndefined();
      expect(res.headers['strict-transport-security'], noi).toBeUndefined(); // đang chạy HTTP
      expect(res.headers['access-control-allow-origin'], noi).toBeUndefined();
    }
  });

  it('mọi phản hồi /api có Cache-Control: no-store, kể cả lỗi và tệp tải về; không có ETag', async () => {
    const ds = [
      await request(bo.app).get('/api/he-thong/trang-thai'),
      await request(bo.app).get('/api/auth/me'),
      await request(bo.app).get('/api/khong-co'),
      await request(bo.app).post('/api/auth/login').send({ tenDangNhap: 'quantri', matKhau: 'sai-mat-khau-123' }),
      await qt.get('/api/quan-tri/tai-khoan'),
      await qt.get('/api/quan-tri/nhat-ky'),
      await qt.get(`/api/don-vi/${danCu.donViA.donViId}`),
      await qt.get('/api/don-vi/abc'),
      await qt.post('/api/quan-tri/phieu-giao/khong-co/tai'),
    ];
    for (const res of ds) {
      expect(res.headers['cache-control'], String(res.status)).toBe('no-store');
      expect(res.headers.etag).toBeUndefined();
    }
  });

  it('không bật CORS: yêu cầu thăm dò (OPTIONS) từ trang khác không được cấp quyền', async () => {
    const res = await request(bo.app).options('/api/auth/login').set('Origin', 'http://trang-la.example').set('Access-Control-Request-Method', 'POST').set('Access-Control-Request-Headers', 'content-type');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
    expect(res.headers['access-control-allow-credentials']).toBeUndefined();
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});

describe('Lỗi (mục 9.12)', () => {
  it('đường dẫn /api không có → 404 JSON theo hợp đồng, không phải index.html', async () => {
    for (const app of [bo.app, coGiaoDien.app]) {
      for (const url of ['/api/khong-co', '/api', '/api/', '/api/quan-tri', '/api/don-vi/1/xoa', '/API/khong-co', '/api/auth/me/x', '/api/bi-mat.txt', '/api/../api/bi-mat.txt', '/api/%2e%2e/.env']) {
        const res = await request(app).get(url);
        expect(res.status, url).toBe(url === '/api/auth/me/x' ? 404 : res.status);
        expect([401, 404], url).toContain(res.status);
        expect(res.headers['content-type'], url).toMatch(/^application\/json/);
        expect(res.text, url).not.toMatch(/<html|không được lộ|KHONG_DUOC_LO/i);
        expect(res.body.error.code, url).toMatch(/^(NOT_FOUND|UNAUTHENTICATED)$/);
      }
    }
    const coPhien = await qt.get('/api/khong-co');
    expect(coPhien.status).toBe(404);
    expect(coPhien.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Không tìm thấy đường dẫn.' } });
  });

  it('JSON hỏng, sai kiểu thân, thân là mảng hoặc chuỗi → 400 có câu tiếng Việt, không lộ thông điệp của thư viện', async () => {
    const hong = await qt.goi('POST', '/api/quan-tri/tai-khoan', { tho: { kieu: 'application/json', noiDung: '{"tenDangNhap": "bnc_x", ' } });
    expect(hong.status).toBe(400);
    expect(hong.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: 'Nội dung JSON không hợp lệ.', details: [] } });
    for (const noiDung of ['[]', '"chuoi"', '123', 'null', 'true']) {
      const res = await qt.goi('POST', '/api/quan-tri/tai-khoan', { tho: { kieu: 'application/json', noiDung } });
      expect(res.status, noiDung).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
      expect(res.text).not.toMatch(/SyntaxError|Unexpected|position|at JSON/);
    }
    const dn = await new Khach(bo.app).goi('POST', '/api/auth/login', { tho: { kieu: 'application/json', noiDung: '{"tenDangNhap":' } });
    expect(dn.status).toBe(400);
    expect(dn.text).not.toMatch(/SyntaxError|Unexpected|position/);
  });

  it('JSON có __proto__, constructor không làm bẩn đối tượng dùng chung và bị từ chối như khóa lạ', async () => {
    const res = await qt.goi('POST', '/api/quan-tri/tai-khoan', {
      tho: { kieu: 'application/json', noiDung: '{"tenDangNhap":"bnc_proto","hoTen":"Cán bộ mẫu","quyen":"LANH_DAO","__proto__":{"quyen":"QUAN_TRI","biNhiem":true},"constructor":{"prototype":{"biNhiem":true}}}' },
    });
    expect(res.status).toBe(400);
    expect(({} as Record<string, unknown>).biNhiem).toBeUndefined();
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: 'bnc_proto' } })).toBe(0);
  });

  it('lỗi nội bộ (CSDL hỏng) → 500 INTERNAL_ERROR với câu chung, không stack trace, không tên bảng, không đường dẫn tệp', async () => {
    const hong = await dungUngDung({ batLog: true });
    const dc = await dungDanCu(hong);
    const k = await vao(hong.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
    // Làm hỏng cấu trúc: bỏ một bảng mà API cần.
    await hong.db.$executeRawUnsafe('DROP TABLE lo_nhap');
    const res = await k.get('/api/quan-tri/nhap-danh-sach/00000000-0000-4000-8000-000000000000');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Hệ thống gặp lỗi. Thử lại sau hoặc báo quản trị.' } });
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.text).not.toMatch(/prisma|sqlite|lo_nhap|node_modules|\.ts|\.js|at \w+|stack|SELECT|P20\d\d/i);
    // Log máy chủ có ghi lỗi để người vận hành tra, nhưng không có tham số truy vấn hay bí mật.
    const dongLoi = hong.log.filter((d) => d.includes('"level":50'));
    expect(dongLoi.length).toBeGreaterThan(0);
    expect(dongLoi.join('')).not.toContain(dc.quanTri.matKhau);
    expect(dongLoi.join('')).not.toContain(k.token!);
    await hong.dong();
  });

  it('phương thức lạ, đường dẫn rất dài, ký tự lạ trong đường dẫn → 4xx, không 500', async () => {
    const dai = `/api/don-vi/${'9'.repeat(5000)}`;
    expect((await qt.get(dai)).status).toBe(400);
    for (const url of ['/api/don-vi/%00', '/api/don-vi/%ff', '/api/don-vi/%', '/api/don-vi/1%0d%0aSet-Cookie:x=1', '/api/don-vi/<script>']) {
      const res = await qt.get(url);
      expect(res.status, url).toBeGreaterThanOrEqual(400);
      expect(res.status, url).toBeLessThan(500);
      expect(res.headers['set-cookie']).toBeUndefined();
    }
    for (const pt of ['PUT', 'PATCH', 'DELETE'] as const) {
      const res = await qt.goi(pt, `/api/don-vi/${danCu.donViA.donViId}`);
      expect(res.status, pt).toBe(404);
    }
  });

  it('ký tự NUL trong query, thân, tên khóa → 400, không tới CSDL', async () => {
    for (const url of ['/api/don-vi?tuKhoa=a%00b', '/api/quan-tri/tai-khoan?tuKhoa=%00', '/api/quan-tri/nhat-ky?tenDangNhap=a%00']) {
      const res = await qt.get(url);
      expect(res.status, url).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
    const than = await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_nul\u0000', hoTen: 'Cán bộ mẫu', quyen: 'LANH_DAO' });
    expect(than.status).toBe(400);
    const dn = await new Khach(bo.app).goi('POST', '/api/auth/login', { body: { tenDangNhap: 'quantri\u0000', matKhau: 'x'.repeat(12) } });
    expect(dn.status).toBe(400);
    const mk = await new Khach(bo.app).goi('POST', '/api/auth/login', { body: { tenDangNhap: 'quantri', matKhau: `${danCu.quanTri.matKhau}\u0000` } });
    expect(mk.status).toBe(400);
  });
});

describe('Giao diện tĩnh', () => {
  it('trang chủ và các đường dẫn của SPA trả index.html, không lưu đệm; tệp trong assets/ lưu đệm dài', async () => {
    for (const url of ['/', '/dang-nhap', '/quan-tri/tai-khoan', '/viec-cua-don-vi', '/duong/dan/bat/ky']) {
      const res = await request(coGiaoDien.app).get(url);
      expect(res.status, url).toBe(200);
      expect(res.headers['content-type']).toMatch(/^text\/html/);
      expect(res.headers['cache-control']).toBe('no-cache');
      expect(res.text).toContain('<div id="root">');
    }
    const js = await request(coGiaoDien.app).get('/assets/index-abc123.js');
    expect(js.status).toBe(200);
    expect(js.headers['cache-control']).toBe('public, max-age=31536000, immutable');
  });

  it('trang giao diện không chứa dữ liệu: người chưa đăng nhập tải index.html không thấy gì ngoài khung', async () => {
    const res = await request(coGiaoDien.app).get('/quan-tri/tai-khoan');
    expect(res.text).not.toMatch(/quantri|Xã Mẫu|dux_/);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('không đi ngược thư mục, không lộ tệp ẩn, không liệt kê thư mục', async () => {
    for (const url of ['/../package.json', '/..%2f..%2fpackage.json', '/%2e%2e/%2e%2e/package.json', '/assets/../../package.json', '/.env', '/assets/', '/assets', '/api/bi-mat.txt', '//etc/passwd', '/assets/..%5c..%5cpackage.json']) {
      const res = await request(coGiaoDien.app).get(url);
      expect(res.text, url).not.toMatch(/KHONG_DUOC_LO|không được lộ|"dependencies"|root:/);
      expect(res.text, url).not.toMatch(/index-abc123\.js<|<ul|Index of/);
    }
    // Tệp ẩn không được phục vụ: /.env không có đuôi nên rơi về trang của SPA (index.html), không phải nội dung tệp.
    const env = await request(coGiaoDien.app).get('/.env');
    expect(env.headers['content-type']).toMatch(/^text\/html/);
    expect(env.text).toContain('<div id="root">');
    const gitConfig = await request(coGiaoDien.app).get('/.git/config');
    expect(gitConfig.text).not.toMatch(/\[core\]/);
  });

  it('tệp tĩnh không tồn tại (có đuôi) → 404 chữ thường, không trả index.html giả làm tệp', async () => {
    // Đợt 7 (ARCHITECTURE.md mục 22.3 điểm 4): /robots.txt nay là một tuyến thật (tests/dot7-robots.test.ts), không còn
    // nằm trong danh sách này; các tệp mà máy tìm kiếm hay dò khác vẫn phải 404.
    for (const url of ['/khong-co.js', '/assets/khong-co.css', '/favicon.ico', '/sitemap.xml', '/humans.txt', '/robots.txt.bak', '/.well-known/security.txt']) {
      const res = await request(coGiaoDien.app).get(url);
      expect(res.status, url).toBe(404);
      expect(res.text).not.toContain('<div id="root">');
    }
  });

  it('POST tới đường dẫn giao diện không được coi là trang: 404', async () => {
    const res = await request(coGiaoDien.app).post('/dang-nhap').send({ tenDangNhap: 'quantri', matKhau: 'x' });
    expect(res.status).toBe(404);
  });

  it('chưa dựng giao diện: máy chủ vẫn chạy API và nói rõ cần chạy lệnh dựng', async () => {
    const res = await request(bo.app).get('/');
    expect(res.status).toBe(404);
    expect(res.text).toBe('Chưa dựng giao diện. Chạy: npm run build');
    expect((await request(bo.app).get('/api/he-thong/trang-thai')).status).toBe(200);
  });
});
