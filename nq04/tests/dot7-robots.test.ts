// Đợt 7: không cho máy tìm kiếm ghi nhận (ARCHITECTURE.md mục 22.3 điểm 4). Hệ thống không có trang công khai nào.
//   1. MỌI phản hồi mang X-Robots-Tag: noindex, nofollow, noarchive: trang, tệp tĩnh, API (kể cả lỗi), 404, tệp tải về.
//   2. GET /robots.txt trả đúng hai dòng "User-agent: *" và "Disallow: /", không cần đăng nhập, không bị tệp tĩnh che.
//   3. Trang gốc (app/index.html) có thẻ meta robots; cấu hình dựng không viết lại trang gốc (không đọc dist/ của kho).
// Ở chế độ Internet, tên máy lạ hỏi /robots.txt vẫn bị từ chối 400: xem tests/dot7-che-do-internet.test.ts.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import type { Response } from 'supertest';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { datNgay, doi, idNhiemVu, khoiTaoDanhMuc, pdfMau, taiTep, veDongHoThat } from './helpers/dot-2';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const THE = 'noindex, nofollow, noarchive';
const ROBOTS = 'User-agent: *\nDisallow: /\n';

let bo: BoThu;
let khongGiaoDien: BoThu;
let dc: DanCu;

beforeAll(async () => {
  const thuMuc = mkdtempSync(path.join(inject('thuMucTam'), 'giao-dien-robots-'));
  mkdirSync(path.join(thuMuc, 'assets'));
  writeFileSync(path.join(thuMuc, 'index.html'), readFileSync(path.join(GOC, 'app', 'index.html')));
  writeFileSync(path.join(thuMuc, 'assets', 'index-abc123.js'), 'console.log("thử")');
  // Một tệp robots.txt "mở cửa" nằm trong thư mục giao diện (ví dụ ai đó chép nhầm): tuyến của phần mềm phải thắng.
  writeFileSync(path.join(thuMuc, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  bo = await dungUngDung({ staticDir: thuMuc });
  khongGiaoDien = await dungUngDung({ csdl: bo.csdl });
  dc = await dungDanCu(bo);
});
afterAll(async () => {
  veDongHoThat();
  await bo.dong();
});

describe('X-Robots-Tag ở MỌI phản hồi', () => {
  const dungThe = (res: Response, nhan: string): void => expect(res.headers['x-robots-tag'], nhan).toBe(THE);

  it('trang, tệp tĩnh, 404, API công khai, API lỗi (400, 401, 403, 404), lệnh ghi, /robots.txt', async () => {
    const a = request(bo.app);
    const ca: [string, Response, number][] = [
      ['trang gốc', await a.get('/'), 200],
      ['trang đăng nhập', await a.get('/dang-nhap'), 200],
      ['trang sâu', await a.get('/quan-tri/tai-khoan'), 200],
      ['tệp tĩnh', await a.get('/assets/index-abc123.js'), 200],
      ['tệp tĩnh không có', await a.get('/assets/khong-co.js'), 404],
      ['robots.txt', await a.get('/robots.txt'), 200],
      ['HEAD trang gốc', await a.head('/'), 200],
      ['API công khai', await a.get('/api/he-thong/trang-thai'), 200],
      ['API chưa đăng nhập', await a.get('/api/auth/me'), 401],
      ['API không có', await a.get('/api/khong-co'), 404],
      ['đăng nhập hỏng dạng', await a.post('/api/auth/login').send({ tenDangNhap: 'x' }), 400],
      ['đăng nhập sai', await a.post('/api/auth/login').send({ tenDangNhap: 'khong_co_ten_nay', matKhau: 'Sai-mat-khau-1' }), 401],
      ['JSON hỏng', await a.post('/api/auth/login').set('Content-Type', 'application/json').send('{hong'), 400],
      ['POST tới trang', await a.post('/dang-nhap').send({}), 404],
    ];
    for (const [nhan, res, ma] of ca) {
      expect(res.status, nhan).toBe(ma);
      dungThe(res, nhan);
    }
  });

  it('người đã đăng nhập: dữ liệu, lỗi phân quyền, tệp PDF tải về, tệp Excel xuất ra', async () => {
    datNgay('2026-06-15');
    await khoiTaoDanhMuc(bo);
    const dv = await vao(bo.app, dc.donViA.tenDangNhap, dc.donViA.matKhau);
    const td = await vao(bo.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
    dungThe(await dv.get('/api/auth/me'), 'phiên');
    const cam = await dv.get('/api/tong-hop/tong-quan');
    expect(cam.status).toBe(403);
    dungThe(cam, '403');
    doi(await taiTep(dv, await idNhiemVu(bo.db, 'CHUNG-02'), pdfMau('robots')), 201);
    const tep = await bo.db.tep.findFirstOrThrow();
    const taiVe = await dv.get(`/api/tep/${tep.id}`, { nhiPhan: true });
    expect([taiVe.status, taiVe.headers['content-type']]).toEqual([200, 'application/pdf']);
    dungThe(taiVe, 'tệp PDF tải về');
    const xuat = await td.get('/api/tai-san/xuat-excel', { nhiPhan: true });
    expect(xuat.status).toBe(200);
    dungThe(xuat, 'tệp Excel xuất ra');
  });

  it('bản chưa dựng giao diện (chỉ có API): câu "Chưa dựng giao diện" và /robots.txt cũng mang thẻ', async () => {
    const a = request(khongGiaoDien.app);
    const trang = await a.get('/');
    expect(trang.status).toBe(404);
    dungThe(trang, 'trang khi chưa dựng');
    dungThe(await a.get('/robots.txt'), 'robots.txt');
  });
});

describe('GET /robots.txt', () => {
  it('đúng hai dòng, kiểu text/plain UTF-8, không cần đăng nhập, không đặt cookie; tệp robots.txt trong thư mục giao diện không che được', async () => {
    for (const app of [bo.app, khongGiaoDien.app]) {
      const res = await request(app).get('/robots.txt');
      expect(res.status).toBe(200);
      expect(res.text).toBe(ROBOTS);
      expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
      expect(res.headers['set-cookie']).toBeUndefined();
      expect(res.text).not.toContain('Allow: /');
    }
  });

  it('HEAD và kèm chuỗi truy vấn vẫn trả lời; phương thức ghi thì không có tuyến (404), không lỗi máy chủ', async () => {
    const a = request(bo.app);
    const dau = await a.head('/robots.txt');
    expect([dau.status, dau.headers['content-type']]).toEqual([200, 'text/plain; charset=utf-8']);
    expect((await a.get('/robots.txt?x=1')).text).toBe(ROBOTS);
    for (const r of [await a.post('/robots.txt').send('x'), await a.put('/robots.txt').send('x'), await a.delete('/robots.txt')]) expect(r.status).toBe(404);
  });

  it('không có sơ đồ trang hay tệp nào khác mời máy tìm kiếm: /sitemap.xml, /sitemap.txt, /.well-known/security.txt đều 404', async () => {
    for (const url of ['/sitemap.xml', '/sitemap.txt', '/.well-known/security.txt', '/robots.txt.bak']) expect((await request(bo.app).get(url)).status, url).toBe(404);
    expect(ROBOTS).not.toMatch(/sitemap/i);
  });
});

describe('Thẻ meta robots trong trang gốc', () => {
  const coThe = (html: string): boolean => /<meta\s+name="robots"\s+content="noindex, nofollow"\s*\/?>/.test(html);

  it('app/index.html có đúng một thẻ meta robots "noindex, nofollow", nằm trong <head>', () => {
    const html = readFileSync(path.join(GOC, 'app', 'index.html'), 'utf8');
    expect(coThe(html)).toBe(true);
    expect(html.match(/name="robots"/g)).toHaveLength(1);
    expect(html.indexOf('name="robots"')).toBeLessThan(html.indexOf('</head>'));
    expect(html).not.toMatch(/content="[^"]*\b(?<!no)index\b/);
  });

  // Test KHÔNG đọc dist/ của kho: kho không lưu dist, bản dựng nằm đó có thể là bản cũ của một lượt dựng trước và làm
  // test đỏ hoặc xanh sai. Bản dựng thật được người kiểm đo riêng trên bản sao tạm của commit cuối (ghi ở AUDIT.md).
  it('trang do máy chủ trả (kể cả đường dẫn sâu) mang thẻ đó; cấu hình dựng không có bước nào viết lại trang gốc', async () => {
    for (const url of ['/', '/dang-nhap', '/bao-cao/quy/1']) expect(coThe((await request(bo.app).get(url)).text), url).toBe(true);
    // Bản dựng lấy trang gốc từ đúng app/index.html (root của cấu hình) và không có bộ biến đổi HTML nào của dự án.
    const cauHinhDung = readFileSync(path.join(GOC, 'app', 'vite.config.ts'), 'utf8');
    expect(cauHinhDung).toMatch(/root:\s*appDir/);
    expect(cauHinhDung).not.toMatch(/transformIndexHtml|html-transform|createHtmlPlugin/);
    const lenhDung = (JSON.parse(readFileSync(path.join(GOC, 'package.json'), 'utf8')) as { scripts: Record<string, string> }).scripts['build:client'];
    expect(lenhDung).toBe('vite build --config app/vite.config.ts');
  });
});
