/**
 * NHÓM 9 — ĐẦU VÀO ĐỘC HẠI (ARCHITECTURE.md mục 7.1, 8.7, 8.8, 8.13).
 * SQL injection, XSS lưu trữ, JSON hỏng/quá lớn, giá trị biên, HPP, prototype pollution, Unicode.
 */
import { connect } from 'node:net';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { TEST_PASSWORD, actorOf, driveReport, makePeriod, makeUser, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, login, makeApp, sessionSetCookie } from '../helpers/http';

const app = makeApp();
let w: World;
let sAdmin: Sess;
let sOfficer: Sess;
let sA: Sess;
let periodId: string;
let repA: string;

const SQLI = [
  "' OR '1'='1",
  "' OR 1=1--",
  "x' OR 'a'='a",
  "';DELETE FROM \"User\";--",
  "'; DROP TABLE \"AuditLog\"; --",
  "' UNION SELECT NULL,NULL--",
  "1; SELECT pg_sleep(5)--",
  "'||(SELECT pg_sleep(5))||'",
  '") OR ("1"="1',
  '\\',
  "\\' OR 1=1--",
  '%27%20OR%201=1',
];

async function tableCounts(): Promise<Record<string, number>> {
  const rows = await prisma.$queryRaw<Array<{ t: string; n: number }>>`
    SELECT 'User' AS t, COUNT(*)::int AS n FROM "User"
    UNION ALL SELECT 'Unit', COUNT(*)::int FROM "Unit"
    UNION ALL SELECT 'Field', COUNT(*)::int FROM "Field"
    UNION ALL SELECT 'Indicator', COUNT(*)::int FROM "Indicator"
    UNION ALL SELECT 'Report', COUNT(*)::int FROM "Report"
    UNION ALL SELECT 'ReportValue', COUNT(*)::int FROM "ReportValue"
    UNION ALL SELECT 'ReportPeriod', COUNT(*)::int FROM "ReportPeriod"
    UNION ALL SELECT 'Session', COUNT(*)::int FROM "Session"`;
  return Object.fromEntries(rows.map((r) => [r.t, r.n]));
}

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  const p = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 11 });
  periodId = p.id;
  repA = (await reportOf(p.id, w.unitA.id)).id;
  await driveReport((await reportOf(p.id, w.unitB.id)).id, { [w.indReq.id]: 7 }, 'APPROVED', { unit: actorOf(w.userB), reviewer: actorOf(w.officer) });
  sAdmin = await sessionFor(w.admin);
  sOfficer = await sessionFor(w.officer);
  sA = await sessionFor(w.userA);
});

// ---------------------------------------------------------------------------------------------
describe('SQL injection', () => {
  it.each(SQLI)('đăng nhập với username %s → 400/401, không tạo phiên, không lỗi 500', async (payload) => {
    const before = await tableCounts();
    const t0 = Date.now();
    const a = await login(app, payload, TEST_PASSWORD);
    const b = await login(app, 'quantri.test', payload);
    expect([400, 401]).toContain(a.res.status);
    expect(b.res.status).toBe(401);
    expect(errorCode(b.res)).toBe('INVALID_CREDENTIALS');
    expect(sessionSetCookie(a.res)).toBeUndefined();
    expect(sessionSetCookie(b.res)).toBeUndefined();
    expect(Date.now() - t0).toBeLessThan(4000); // không thực thi pg_sleep
    expect(await tableCounts()).toEqual(before);
  });

  it.each(SQLI)('tham số tìm kiếm %s được coi là chuỗi thường: không trả thêm dữ liệu, không lỗi', async (payload) => {
    const before = await tableCounts();
    const q = encodeURIComponent(payload);
    const t0 = Date.now();
    const users = await call(app, 'GET', `/api/users?search=${q}`, { sess: sAdmin });
    const units = await call(app, 'GET', `/api/units?search=${q}`, { sess: sAdmin });
    const inds = await call(app, 'GET', `/api/indicators?search=${q}`, { sess: sAdmin });
    for (const res of [users, units, inds]) {
      expect(res.status, payload).toBe(200);
      expect((res.body as { data: unknown[] }).data, payload).toEqual([]);
    }
    expect(Date.now() - t0).toBeLessThan(4000);
    expect(await tableCounts()).toEqual(before);
  });

  it.each(SQLI.filter((p) => p.length <= 40))('tham số đi vào SQL thô (unitTypeId/periodId/templateId/indicatorId) = %s không đổi ngữ nghĩa truy vấn', async (payload) => {
    const before = await tableCounts();
    const q = encodeURIComponent(payload);
    const t0 = Date.now();

    // unitTypeId đi vào `AND u."unitTypeId" = $n` → không khớp khối nào → rỗng (KHÔNG phải toàn bộ).
    const agg = await call(app, 'GET', `/api/aggregation/periods/${periodId}?unitTypeId=${q}&groupBy=UNIT`, { sess: sOfficer });
    expect(agg.status).toBe(200);
    const data = (agg.body as { data: { rows: Array<{ total: number | null }>; coverage: unknown; groups: unknown[] } }).data;
    expect(data.rows.every((r) => r.total === null)).toBe(true);
    expect(data.coverage).toEqual({ expected: 0, included: 0 });
    expect(data.groups).toEqual([]);

    const range = await call(app, 'GET', `/api/aggregation/range?templateId=${w.template.id}&year=2026&fromIndex=1&toIndex=12&unitTypeId=${q}`, { sess: sOfficer });
    expect(range.status).toBe(200);
    expect((range.body as { data: { coverage: unknown } }).data.coverage).toEqual({ expected: 0, included: 0 });

    for (const url of [
      `/api/aggregation/periods/${q}`,
      `/api/aggregation/periods/${q}/export`,
      `/api/aggregation/range?templateId=${q}&year=2026&fromIndex=1&toIndex=12`,
      `/api/aggregation/trend?templateId=${q}&indicatorId=${w.indReq.id}`,
      `/api/aggregation/trend?templateId=${w.template.id}&indicatorId=${q}`,
      `/api/periods/${q}/progress`,
      `/api/periods/${q}`,
      `/api/reports/${q}`,
      `/api/users/${q}`,
      `/api/units/${q}`,
      `/api/templates/${q}`,
    ]) {
      const res = await call(app, 'GET', url, { sess: sAdmin });
      expect(res.status, `${url}`).toBe(404);
      expect(errorCode(res)).toBe('NOT_FOUND');
    }
    const sync = await call(app, 'POST', `/api/periods/${q}/sync-units`, { sess: sOfficer, body: {} });
    expect(sync.status).toBe(404);

    const list = await call(app, 'GET', `/api/reports?periodId=${q}`, { sess: sOfficer });
    expect(list.status).toBe(200);
    expect((list.body as { meta: { total: number } }).meta.total).toBe(0);
    const logs = await call(app, 'GET', `/api/audit-logs?action=${q}&actorId=${q}`, { sess: sAdmin });
    expect(logs.status).toBe(200);
    expect((logs.body as { meta: { total: number } }).meta.total).toBe(0);

    expect(Date.now() - t0).toBeLessThan(4000);
    expect(await tableCounts()).toEqual(before);
  });

  it('giá trị enum/số bị chèn SQL → 400 VALIDATION_ERROR', async () => {
    for (const url of [
      "/api/reports?status=SUBMITTED'%20OR%20'1'='1",
      '/api/reports?year=2026%20OR%201=1',
      '/api/reports?page=1;DROP%20TABLE%20x',
      "/api/users?role=ADMIN'--",
      "/api/users?isActive=true'%20OR%20'1'='1",
      `/api/aggregation/periods/${periodId}?include=APPROVED'%20OR%201=1--`,
      `/api/aggregation/periods/${periodId}?groupBy=UNIT;SELECT%201`,
      `/api/aggregation/trend?templateId=${w.template.id}&indicatorId=${w.indReq.id}&limit=1%20OR%201=1`,
    ]) {
      const res = await call(app, 'GET', url, { sess: sAdmin });
      expect(res.status, url).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('chuỗi SQL trong body được lưu NGUYÊN VĂN như dữ liệu (tham số hóa), bảng vẫn nguyên', async () => {
    const name = `'); DROP TABLE "Field"; --`;
    const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code: 'SQLI_1', name } });
    expect(res.status).toBe(201);
    const row = await prisma.field.findUniqueOrThrow({ where: { code: 'SQLI_1' } });
    expect(row.name).toBe(name);
    expect(await prisma.field.count()).toBeGreaterThanOrEqual(2);

    const v = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
    const bad = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: v.version, note: "x'; UPDATE \"Report\" SET status='APPROVED'; --", values: [{ indicatorId: "' OR 1=1--", value: 1 }] } });
    expect(bad.status).toBe(422);
    const ok = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: v.version, note: "x'; UPDATE \"Report\" SET status='APPROVED'; --", values: [{ indicatorId: w.indReq.id, value: 1, note: "'; DELETE FROM \"ReportValue\"; --" }] } });
    expect(ok.status).toBe(200);
    const after = await prisma.report.findUniqueOrThrow({ where: { id: repA }, include: { values: true } });
    expect(after.status).toBe('DRAFT');
    expect(after.note).toBe("x'; UPDATE \"Report\" SET status='APPROVED'; --");
    expect(after.values).toHaveLength(1);
    expect(after.values[0]!.note).toBe("'; DELETE FROM \"ReportValue\"; --");
    // Báo cáo đã duyệt của đơn vị B không bị đụng tới.
    expect(await prisma.report.count({ where: { status: 'APPROVED' } })).toBe(1);
  });
});

// ---------------------------------------------------------------------------------------------
describe('XSS lưu trữ: dữ liệu trả về dạng JSON nguyên văn, không bao giờ là HTML', () => {
  const PAYLOADS = ['<script>alert(document.cookie)</script>', '"><img src=x onerror=alert(1)>', "javascript:alert('x')", '<svg/onload=alert(1)>', '{{constructor.constructor("alert(1)")()}}', '</script><script>alert(1)</script>'];

  it.each(PAYLOADS)('tên lĩnh vực %s: lưu và trả đúng nguyên văn với Content-Type JSON + nosniff', async (payload) => {
    const code = `XSS_${PAYLOADS.indexOf(payload)}`;
    const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code, name: payload } });
    expect(res.status).toBe(201);
    expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect((res.body as { data: { name: string } }).data.name).toBe(payload);
    const list = await call(app, 'GET', '/api/fields', { sess: sOfficer });
    expect(list.headers['content-type']).toBe('application/json; charset=utf-8');
    expect((list.body as { data: Array<{ code: string; name: string }> }).data.find((f) => f.code === code)!.name).toBe(payload);
    expect((await prisma.field.findUniqueOrThrow({ where: { code } })).name).toBe(payload);
  });

  it('payload trong thông báo lỗi không được phản chiếu thành HTML', async () => {
    const res = await call(app, 'GET', '/api/reports/%3Cscript%3Ealert(1)%3C%2Fscript%3E', { sess: sAdmin });
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(res.text).not.toContain('<script>');
    const bad = await call(app, 'GET', '/api/reports?status=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', { sess: sAdmin });
    expect(bad.status).toBe(400);
    expect(bad.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(bad.text).not.toContain('<img');
    const nf = await call(app, 'GET', '/api/%3Csvg%20onload%3Dalert(1)%3E', { sess: sAdmin });
    expect(nf.status).toBe(404);
    expect(nf.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(nf.text).not.toContain('<svg');
  });

  it('ghi chú báo cáo, lý do trả lại, họ tên người dùng chứa HTML: trả nguyên văn qua JSON', async () => {
    const html = '<b onmouseover=alert(1)>đậm</b>';
    const u = await call(app, 'POST', '/api/users', { sess: sAdmin, body: { username: 'xss.user', fullName: html, role: 'BNC_VIEWER', position: html } });
    expect(u.status).toBe(201);
    expect((u.body as { data: { user: { fullName: string } } }).data.user.fullName).toBe(html);
    const v = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
    const s = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: v.version, note: html, values: [{ indicatorId: w.indReq.id, value: 2, note: html }] } });
    expect(s.status).toBe(200);
    expect(s.headers['content-type']).toBe('application/json; charset=utf-8');
    expect((s.body as { data: { note: string } }).data.note).toBe(html);
  });
});

// ---------------------------------------------------------------------------------------------
describe('JSON hỏng, sai kiểu, quá lớn', () => {
  const post = (payload: string, contentType = 'application/json', sess: Sess = sOfficer) => call(app, 'POST', '/api/fields', { sess, raw: { contentType, payload } });

  it.each([
    ['cắt cụt', '{"code":"A","name":'],
    ['dấu phẩy thừa', '{"code":"A","name":"x",}'],
    ['nháy đơn', "{'code':'A'}"],
    ['chú thích', '{"code":"A"/*x*/,"name":"x"}'],
    ['rác', 'not json at all'],
    ['NaN', '{"code":"A","name":"x","sortOrder":NaN}'],
    ['nguyên thủy null', 'null'],
    ['nguyên thủy số', '123'],
    ['nguyên thủy chuỗi', '"chuoi"'],
  ])('JSON hỏng (%s) → 400 VALIDATION_ERROR, không lộ chi tiết trình phân tích', async (_l, payload) => {
    const before = await prisma.field.count();
    const res = await post(payload);
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect(res.text).not.toMatch(/SyntaxError|Unexpected token|at JSON\.parse|position \d+|node_modules/);
    expect(await prisma.field.count()).toBe(before);
  });

  it.each([
    ['mảng thay cho đối tượng', '[{"code":"A","name":"x"}]'],
    ['mảng rỗng', '[]'],
    ['code là số', '{"code":123,"name":"x"}'],
    ['name là đối tượng', '{"code":"A1","name":{"$ne":null}}'],
    ['name là mảng', '{"code":"A1","name":["x"]}'],
    ['sortOrder là chuỗi', '{"code":"A1","name":"x","sortOrder":"1"}'],
    ['sortOrder âm', '{"code":"A1","name":"x","sortOrder":-1}'],
    ['sortOrder số thực', '{"code":"A1","name":"x","sortOrder":1.5}'],
    ['sortOrder 1e400 (Infinity)', '{"code":"A1","name":"x","sortOrder":1e400}'],
    ['isActive là chuỗi', '{"code":"A1","name":"x","isActive":"true"}'],
    ['mã có ký tự lạ', '{"code":"A 1;--","name":"x"}'],
    ['mã 33 ký tự', `{"code":"${'A'.repeat(33)}","name":"x"}`],
    ['tên 256 ký tự', `{"code":"A1","name":"${'x'.repeat(256)}"}`],
    ['tên toàn khoảng trắng', '{"code":"A1","name":"     "}'],
    ['khóa lạ', '{"code":"A1","name":"x","extra":1}'],
    ['thiếu trường bắt buộc', '{"code":"A1"}'],
    ['đối tượng rỗng', '{}'],
  ])('sai kiểu/giới hạn (%s) → 400 VALIDATION_ERROR có details[{path,message}], không tạo bản ghi', async (_l, payload) => {
    const before = await prisma.field.count();
    const res = await post(payload);
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    const details = (res.body as { error: { details: Array<{ path: string; message: string }> } }).error.details;
    expect(Array.isArray(details)).toBe(true);
    for (const d of details) {
      expect(typeof d.path).toBe('string');
      expect(d.message.length).toBeGreaterThan(0);
    }
    expect(await prisma.field.count()).toBe(before);
  });

  it('giá trị biên hợp lệ: tên đúng 255 ký tự, mã đúng 32 ký tự → 201', async () => {
    const res = await post(JSON.stringify({ code: 'B'.repeat(32), name: 'đ'.repeat(255) }));
    expect(res.status).toBe(201);
    expect((await prisma.field.findUniqueOrThrow({ where: { code: 'B'.repeat(32) } })).name).toHaveLength(255);
  });

  it('thân lớn hơn 200 KB → 400 VALIDATION_ERROR; ngay dưới giới hạn nhưng sai schema → 400; không lỗi 500', async () => {
    const big = JSON.stringify({ code: 'BIG', name: 'x'.repeat(210 * 1024) });
    const res = await post(big);
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect((res.body as { error: { message: string } }).error.message).toContain('200 KB');
    const under = await post(JSON.stringify({ code: 'BIG', name: 'x'.repeat(190 * 1024) }));
    expect(under.status).toBe(400);
    expect(await prisma.field.count({ where: { code: 'BIG' } })).toBe(0);
    // Áp dụng cả cho đăng nhập (chưa xác thực).
    const loginBig = await call(app, 'POST', '/api/auth/login', { raw: { contentType: 'application/json', payload: JSON.stringify({ username: 'a', password: 'x'.repeat(300 * 1024) }) } });
    expect(loginBig.status).toBe(400);
    expect(errorCode(loginBig)).toBe('VALIDATION_ERROR');
  });

  /** Gửi thân nén dạng byte thô (không để supertest tuần tự hóa Buffer thành JSON). */
  const sendEncoded = (encoding: string, body: Buffer, url = '/api/fields', sess: Sess | null = sOfficer) => {
    let t = request(app).post(url).set('Content-Type', 'application/json').set('Content-Encoding', encoding);
    if (sess) t = t.set('Cookie', sess.cookie).set('X-CSRF-Token', sess.csrf);
    return t.serialize((b) => b as never).send(body);
  };

  it('bom nén gzip (64 MB sau giải nén) bị chặn bởi giới hạn 200 KB tính trên dữ liệu ĐÃ giải nén; phản hồi nhanh', async () => {
    const bomb = gzipSync(Buffer.from(JSON.stringify({ code: 'BOMB', name: 'x'.repeat(64 * 1024 * 1024) })));
    expect(bomb.length).toBeLessThan(200 * 1024); // lọt qua giới hạn nếu chỉ tính kích thước nén
    const t0 = Date.now();
    const res = await sendEncoded('gzip', bomb);
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect((res.body as { error: { message: string } }).error.message).toContain('200 KB');
    expect(Date.now() - t0).toBeLessThan(3000);
    // Áp dụng cả cho đăng nhập (chưa xác thực).
    const anon = await sendEncoded('gzip', gzipSync(Buffer.from(JSON.stringify({ username: 'a', password: 'x'.repeat(8 * 1024 * 1024) }))), '/api/auth/login', null);
    expect(anon.status).toBe(400);
    expect(errorCode(anon)).toBe('VALIDATION_ERROR');
    expect(await prisma.field.count({ where: { code: 'BOMB' } })).toBe(0);
  });

  it('thân nén hợp lệ vẫn đi qua đầy đủ kiểm tra CSRF + schema; Content-Encoding không hỗ trợ → 400', async () => {
    const ok = await sendEncoded('gzip', gzipSync(Buffer.from(JSON.stringify({ code: 'GZ_OK', name: 'Nén hợp lệ' }))));
    expect(ok.status).toBe(201);
    const noCsrf = await request(app).post('/api/fields').set('Cookie', sOfficer.cookie).set('Content-Type', 'application/json').set('Content-Encoding', 'gzip').serialize((b) => b as never).send(gzipSync(Buffer.from(JSON.stringify({ code: 'GZ_NOCSRF', name: 'x' }))));
    expect(noCsrf.status).toBe(403);
    expect(errorCode(noCsrf)).toBe('CSRF_INVALID');
    const strict = await sendEncoded('gzip', gzipSync(Buffer.from(JSON.stringify({ code: 'GZ_BAD', name: 'x', extra: 1 }))));
    expect(strict.status).toBe(400);
    const odd = await sendEncoded('compress', Buffer.from('{"code":"ODD","name":"x"}'));
    expect(odd.status).toBe(400);
    expect(errorCode(odd)).toBe('VALIDATION_ERROR');
    expect(await prisma.field.count({ where: { code: { in: ['GZ_NOCSRF', 'GZ_BAD', 'ODD'] } } })).toBe(0);
  });

  /**
   * SEC-002 (kiểm toán lần 1: thân khai báo Content-Encoding: gzip nhưng dữ liệu không phải gzip → 500).
   * ĐÃ SỬA ở lần 2 theo quyết định 13.14: lỗi 4xx do framework phát sinh → 400 VALIDATION_ERROR với thông báo
   * chung "Yêu cầu không hợp lệ.", không lộ thông điệp nội bộ. Các test dưới đây là test HỒI QUY (đã xanh);
   * khẳng định được siết từ "không phải 500" thành đúng mã/thân phản hồi theo 13.14.
   */
  describe('[SEC-002 — đã sửa, hồi quy 13.14] thân nén hỏng → 400 VALIDATION_ERROR chung, không phải 500', () => {
    const GENERIC_400 = { error: { code: 'VALIDATION_ERROR', message: 'Yêu cầu không hợp lệ.', details: [] } };
    const good = gzipSync(Buffer.from(JSON.stringify({ code: 'GZ_HONG', name: 'x' })));
    const BROKEN: Array<[string, string, Buffer]> = [
      ['gzip + dữ liệu rác', 'gzip', Buffer.from('day khong phai gzip')],
      ['GZIP (chữ hoa) + dữ liệu rác', 'GZIP', Buffer.from('day khong phai gzip')],
      ['gzip bị cắt cụt ở cuối', 'gzip', Buffer.from(good.subarray(0, good.length - 6))],
      ['gzip chỉ còn phần đầu', 'gzip', Buffer.from(good.subarray(0, 10))],
      ['gzip thân rỗng', 'gzip', Buffer.alloc(0)],
      ['deflate + dữ liệu rác', 'deflate', Buffer.from('day khong phai deflate')],
      ['br + dữ liệu rác', 'br', Buffer.from('day khong phai brotli')],
    ];

    it.each(BROKEN)('đã đăng nhập: POST /fields với %s', async (_name, encoding, payload) => {
      const audits = await prisma.auditLog.count();
      const res = await sendEncoded(encoding, payload);
      expect(res.status).toBe(400);
      expect(res.body).toEqual(GENERIC_400);
      expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
      expect(res.headers['cache-control']).toBe('no-store');
      expect(res.text).not.toMatch(/zlib|incorrect header|unexpected end|Z_DATA|Z_BUF|stack|node_modules/i);
      expect(await prisma.field.count({ where: { code: 'GZ_HONG' } })).toBe(0);
      expect(await prisma.auditLog.count()).toBe(audits);
    });

    it.each(BROKEN)('CHƯA đăng nhập: POST /auth/login với %s', async (_name, encoding, payload) => {
      const audits = await prisma.auditLog.count();
      const res = await sendEncoded(encoding, payload, '/api/auth/login', null);
      expect(res.status).toBe(400);
      expect(res.body).toEqual(GENERIC_400);
      expect(sessionSetCookie(res)).toBeUndefined();
      // Thân không đọc được → chưa tới bước xác minh mật khẩu, không ghi nhật ký đăng nhập thất bại.
      expect(await prisma.auditLog.count()).toBe(audits);
    });

    it('thân nén hỏng lặp lại nhiều lần không làm ứng dụng ngừng phục vụ; thân gzip hợp lệ chứa JSON hỏng vẫn báo "JSON không hợp lệ"', async () => {
      for (let i = 0; i < 20; i++) expect((await sendEncoded('gzip', Buffer.from(`rac ${i}`))).status).toBe(400);
      const badJson = await sendEncoded('gzip', gzipSync(Buffer.from('{khong phai json')));
      expect(badJson.status).toBe(400);
      expect(badJson.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: 'Nội dung JSON không hợp lệ.', details: [] } });
      expect((await call(app, 'GET', '/api/auth/me', { sess: sOfficer })).status).toBe(200);
      expect((await sendEncoded('gzip', gzipSync(Buffer.from(JSON.stringify({ code: 'GZ_SAU_LOI', name: 'Vẫn chạy' }))))).status).toBe(201);
    });
  });

  it('JSON lồng rất sâu / mảng rất dài không làm sập tiến trình', async () => {
    const deep = `${'['.repeat(20_000)}${']'.repeat(20_000)}`;
    const a = await post(deep);
    expect(a.status).toBe(400);
    const nestedObj = `${'{"a":'.repeat(5_000)}1${'}'.repeat(5_000)}`;
    const b = await post(nestedObj);
    expect(b.status).toBe(400);
    const v = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
    const many = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: v.version, values: Array.from({ length: 1001 }, (_, i) => ({ indicatorId: `i${i}`, value: 1 })) } });
    expect(many.status).toBe(400);
    expect(errorCode(many)).toBe('VALIDATION_ERROR');
    // Tiến trình còn sống.
    expect((await call(app, 'GET', '/api/healthz')).status).toBe(200);
  });

  it('charset không hỗ trợ / thân rỗng với Content-Type JSON → 400, không 500', async () => {
    const utf16 = await post('{"code":"C16","name":"x"}', 'application/json; charset=utf-16');
    expect(utf16.status).toBe(400);
    expect(errorCode(utf16)).toBe('VALIDATION_ERROR');
    const empty = await post('', 'application/json');
    expect(empty.status).toBe(400);
    expect(errorCode(empty)).toBe('VALIDATION_ERROR');
  });
});

// ---------------------------------------------------------------------------------------------
describe('Giá trị số bất thường trong số liệu báo cáo', () => {
  const put = async (rawValue: string) => {
    const v = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
    return call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, raw: { contentType: 'application/json', payload: `{"version":${v.version},"values":[{"indicatorId":"${w.indReq.id}","value":${rawValue}}]}` } });
  };

  it.each([
    ['1e400 (Infinity)', '1e400', 400],
    ['-1e400', '-1e400', 400],
    ['1e308', '1e308', 422],
    ['1e21', '1e21', 422],
    ['số nguyên không an toàn', '9007199254740993', 422],
    ['vượt trần 1 đơn vị', '1000000000000', 422],
    ['âm rất nhỏ', '-0.01', 422],
    ['1e-7', '1e-7', 422],
    ['0.1 cho chỉ tiêu nguyên', '0.1', 422],
    ['chuỗi số', '"12"', 400],
    ['hex', '0x10', 400],
    ['NaN', 'NaN', 400],
    ['Infinity', 'Infinity', 400],
  ])('%s → %i... và số liệu trong CSDL không đổi', async (_l, rawValue, status) => {
    const before = await prisma.reportValue.findMany({ where: { reportId: repA } });
    const res = await put(rawValue);
    expect(res.status).toBe(status);
    expect(errorCode(res)).toBe(status === 400 ? 'VALIDATION_ERROR' : 'REPORT_INVALID');
    expect(await prisma.reportValue.findMany({ where: { reportId: repA } })).toEqual(before);
  });

  it('-0 được chuẩn hóa thành 0; 1e3 và 5.0 (số nguyên viết dạng khác) được nhận đúng giá trị', async () => {
    expect((await put('-0')).status).toBe(200);
    expect((await prisma.reportValue.findFirstOrThrow({ where: { reportId: repA } })).value!.toString()).toBe('0');
    expect((await put('1e3')).status).toBe(200);
    expect((await prisma.reportValue.findFirstOrThrow({ where: { reportId: repA } })).value!.toString()).toBe('1000');
    expect((await put('5.0')).status).toBe(200);
    expect((await prisma.reportValue.findFirstOrThrow({ where: { reportId: repA } })).value!.toString()).toBe('5');
  });
});

// ---------------------------------------------------------------------------------------------
describe('Phân trang, định danh, HTTP parameter pollution', () => {
  it.each([
    ['page=0'],
    ['page=-1'],
    ['page=1.5'],
    ['page=1e3'],
    ['page=0x10'],
    ['page=%201'],
    ['page=abc'],
    ['page=1000001'],
    ['page=99999999999999999999'],
    ['pageSize=0'],
    ['pageSize=101'],
    ['pageSize=-5'],
    ['pageSize=1000000'],
    ['pageSize=ten'],
  ])('tham số phân trang sai (%s) → 400 VALIDATION_ERROR', async (q) => {
    for (const path of ['/api/users', '/api/units', '/api/periods', '/api/reports', '/api/audit-logs']) {
      const res = await call(app, 'GET', `${path}?${q}`, { sess: sAdmin });
      expect(res.status, `${path}?${q}`).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('biên hợp lệ: pageSize=100, page=1000000 (trang rỗng); mặc định page=1, pageSize=20', async () => {
    const a = await call(app, 'GET', '/api/users?pageSize=100&page=1', { sess: sAdmin });
    expect(a.status).toBe(200);
    expect((a.body as { meta: unknown }).meta).toMatchObject({ page: 1, pageSize: 100 });
    const b = await call(app, 'GET', '/api/users?page=1000000', { sess: sAdmin });
    expect(b.status).toBe(200);
    expect((b.body as { data: unknown[] }).data).toEqual([]);
    const c = await call(app, 'GET', '/api/users', { sess: sAdmin });
    expect((c.body as { meta: unknown }).meta).toMatchObject({ page: 1, pageSize: 20 });
    // Tham số rỗng (`?page=&search=`) được coi như không truyền (thiết kế của validate.cleanQuery).
    const d = await call(app, 'GET', '/api/users?page=&search=&pageSize=', { sess: sAdmin });
    expect(d.status).toBe(200);
    expect((d.body as { meta: unknown }).meta).toMatchObject({ page: 1, pageSize: 20 });
  });

  it.each([
    ['page=1&page=2'],
    ['search=a&search=b'],
    ['isActive=true&isActive=false'],
    ['role=ADMIN&role=UNIT_USER'],
    ['search[]=a'],
    ['search[$ne]=a'],
    ['search[length]=1'],
    ['__proto__[admin]=1'],
    ['constructor[prototype][admin]=1'],
    ['khong_ho_tro=1'],
  ])('tham số lặp/lồng/lạ (%s) → 400 VALIDATION_ERROR', async (q) => {
    const res = await call(app, 'GET', `/api/users?${q}`, { sess: sAdmin });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect(({} as Record<string, unknown>).admin).toBeUndefined();
  });

  it('định danh quá dài (41 ký tự) hoặc chỉ có khoảng trắng → 400; từ khóa tìm kiếm 101 ký tự → 400', async () => {
    const long = 'a'.repeat(41);
    for (const url of [`/api/users/${long}`, `/api/units/${long}`, `/api/reports/${long}`, `/api/periods/${long}`, `/api/templates/${long}`, `/api/aggregation/periods/${long}`, '/api/reports/%20%20', `/api/users?search=${'s'.repeat(101)}`, `/api/reports?unitId=${long}`]) {
      const res = await call(app, 'GET', url, { sess: sAdmin });
      expect(res.status, url).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    // 40 ký tự: hợp lệ về định dạng → 404.
    expect((await call(app, 'GET', `/api/users/${'a'.repeat(40)}`, { sess: sAdmin })).status).toBe(404);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Prototype pollution', () => {
  it.each([
    ['__proto__ ở gốc', '{"__proto__":{"isAdmin":true,"role":"ADMIN"},"code":"PP1","name":"x"}'],
    ['constructor.prototype', '{"constructor":{"prototype":{"isAdmin":true}},"code":"PP2","name":"x"}'],
    ['prototype', '{"prototype":{"isAdmin":true},"code":"PP3","name":"x"}'],
    ['__proto__ lồng trong giá trị', '{"code":"PP4","name":"x","sortOrder":{"__proto__":{"isAdmin":true}}}'],
  ])('%s → 400, Object.prototype không bị ô nhiễm, không tạo bản ghi', async (_l, payload) => {
    const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, raw: { contentType: 'application/json', payload } });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    const probe = {} as Record<string, unknown>;
    expect(probe.isAdmin).toBeUndefined();
    expect(probe.role).toBeUndefined();
    expect(Object.prototype).not.toHaveProperty('isAdmin');
    expect(await prisma.field.count({ where: { code: { startsWith: 'PP' } } })).toBe(0);
  });

  it('sau các request ô nhiễm, người dùng đơn vị vẫn không có quyền quản trị', async () => {
    const res = await call(app, 'GET', '/api/users', { sess: sA });
    expect(res.status).toBe(403);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Unicode', () => {
  it('tiếng Việt có dấu (NFC/NFD), emoji, ký tự đổi hướng, zero-width: lưu và trả đúng nguyên văn', async () => {
    const samples = ['Phòng, chống tham nhũng — tiêu cực', 'Phòng'.normalize('NFD'), 'Báo cáo 📊🇻🇳', 'abc‮gnp.exe', 'a​b﻿c', '𝒜𝓑ℂ', 'ß→SS İi'];
    for (const [i, name] of samples.entries()) {
      const code = `UNI_${i}`;
      const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code, name } });
      expect(res.status, name).toBe(201);
      expect((res.body as { data: { name: string } }).data.name).toBe(name);
      expect((await prisma.field.findUniqueOrThrow({ where: { code } })).name).toBe(name);
    }
  });

  it('giới hạn độ dài tính đúng với ký tự nhiều byte: 255 emoji (ngoài BMP) không gây lỗi 500', async () => {
    const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code: 'UNI_EMOJI', name: '😀'.repeat(127) } });
    expect(res.status).toBeLessThan(500);
    expect([201, 400]).toContain(res.status);
  });

  it('mã chỉ nhận ASCII: chữ có dấu / full-width / đồng hình bị từ chối', async () => {
    for (const code of ['MÃ_1', 'ＡＢＣ', 'АВС', 'A​B', 'a b']) {
      const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code, name: 'x' } });
      expect(res.status, code).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('tên đăng nhập đồng hình (Cyrillic) / có dấu bị từ chối khi tạo tài khoản', async () => {
    for (const username of ['аdmin.test', 'quảntrị', 'admin test', 'admin​.test', 'ＡＤＭＩＮ']) {
      const res = await call(app, 'POST', '/api/users', { sess: sAdmin, body: { username, fullName: 'x', role: 'BNC_VIEWER' } });
      expect(res.status, username).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('ký tự thay thế đơn lẻ (lone surrogate) trong JSON không gây lỗi 500', async () => {
    const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, raw: { contentType: 'application/json', payload: '{"code":"UNI_SUR","name":"a\\ud800b"}' } });
    expect(res.status).toBeLessThan(500);
  });

  /**
   * SEC-001 (kiểm toán lần 1: ký tự NUL (U+0000) trong chuỗi đầu vào → PostgreSQL từ chối → 500 INTERNAL_ERROR).
   * ĐÃ SỬA ở lần 2 theo quyết định 13.13: `validate()` duyệt mọi chuỗi và tên khóa của params/query/body,
   * trả 400 VALIDATION_ERROR trước khi chạm CSDL — kể cả đăng nhập. Các test dưới đây là test HỒI QUY (đã xanh);
   * khẳng định được siết từ "không phải 500" thành đúng mã, thông báo và đường dẫn trường lỗi.
   */
  describe('[SEC-001 — đã sửa, hồi quy 13.13] ký tự NUL (U+0000) → 400 VALIDATION_ERROR, không phải 500', () => {
    const NUL_MESSAGE = 'Giá trị chứa ký tự không hợp lệ.';
    const nulBody = (path: string) => ({ error: { code: 'VALIDATION_ERROR', message: NUL_MESSAGE, details: [{ path, message: NUL_MESSAGE }] } });
    const json = (payload: string) => ({ contentType: 'application/json', payload });

    it('POST /auth/login (CHƯA đăng nhập) với username hoặc password chứa NUL → 400, không xác minh, không ghi nhật ký, không tạo phiên', async () => {
      // Tài khoản riêng, chắc chắn không bị khóa (quantri.test có thể đang tạm khóa do các test SQLi phía trên).
      const fresh = await makeUser('BNC_VIEWER');
      const audits = await prisma.auditLog.count();
      const sessions = await prisma.session.count();
      const u = await call(app, 'POST', '/api/auth/login', { raw: json('{"username":"a\\u0000b","password":"Bat-Ky#2026xY"}') });
      expect(u.status).toBe(400);
      expect(u.body).toEqual(nulBody('body.username'));
      // Mật khẩu ĐÚNG kèm NUL ở cuối không được coi là đúng (không cắt chuỗi tại NUL).
      const p = await call(app, 'POST', '/api/auth/login', { raw: json(`{"username":"${fresh.username}","password":"${TEST_PASSWORD}\\u0000"}`) });
      expect(p.status).toBe(400);
      expect(p.body).toEqual(nulBody('body.password'));
      expect(sessionSetCookie(p)).toBeUndefined();
      // Tên đăng nhập đúng + NUL ở cuối cũng không khớp tài khoản thật.
      const t = await call(app, 'POST', '/api/auth/login', { raw: json(`{"username":"${fresh.username}\\u0000","password":"${TEST_PASSWORD}"}`) });
      expect(t.status).toBe(400);
      expect(t.body).toEqual(nulBody('body.username'));
      expect(sessionSetCookie(t)).toBeUndefined();
      expect(await prisma.auditLog.count()).toBe(audits);
      expect(await prisma.session.count()).toBe(sessions);
      const after = await prisma.user.findUniqueOrThrow({ where: { id: fresh.id } });
      expect(after.failedLoginCount).toBe(0);
      expect(after.lockedUntil).toBeNull();
      // Đối chứng: cùng tài khoản, không có NUL → đăng nhập được.
      expect((await login(app, fresh.username, TEST_PASSWORD)).res.status).toBe(200);
    });

    it.each([
      ['GET', '/api/reports/%00', 'params.id'],
      ['GET', '/api/users/a%00b', 'params.id'],
      ['GET', '/api/periods/%00/progress', 'params.id'],
      ['GET', '/api/aggregation/periods/x%00/export', 'params.periodId'],
      ['GET', '/api/users?search=%00', 'query.search'],
      ['GET', '/api/units?search=a%00b&page=1', 'query.search'],
      ['GET', '/api/indicators?search=%00', 'query.search'],
      ['GET', '/api/audit-logs?action=auth.%00', 'query.action'],
      ['GET', '/api/users?search=a&search=%00', 'query.search.1'],
      ['GET', '/api/users?khoa-la=%00', 'query.khoa-la'],
      ['GET', '/api/users?kh%00oa=1', 'query'],
    ] as const)('%s %s (tham số đường dẫn / truy vấn) → 400 tại %s', async (method, url, path) => {
      const res = await call(app, method, url, { sess: sAdmin });
      expect(res.status).toBe(400);
      expect(res.body).toEqual(nulBody(path));
    });

    it.each([
      ['giá trị chuỗi', '{"code":"NUL_1","name":"a\\u0000b"}', 'body.name'],
      ['NUL ở đầu chuỗi', '{"code":"NUL_2","name":"\\u0000abc"}', 'body.name'],
      ['chỉ gồm NUL', '{"code":"NUL_3","name":"\\u0000"}', 'body.name'],
      ['trong trường mã', '{"code":"NUL\\u00004","name":"x"}', 'body.code'],
      ['trong TÊN KHÓA', '{"code":"NUL_5","name":"x","la\\u0000":1}', 'body'],
      ['trong khóa lạ lồng sâu', '{"code":"NUL_6","name":"x","a":{"b":[{"c":"\\u0000"}]}}', 'body.a.b.0.c'],
    ] as const)('POST /fields với NUL %s (thân JSON) → 400, không tạo bản ghi', async (_name, payload, path) => {
      const fields = await prisma.field.count();
      const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, raw: json(payload) });
      expect(res.status).toBe(400);
      expect(res.body).toEqual(nulBody(path));
      expect(await prisma.field.count()).toBe(fields);
    });

    it('PUT /reports/:id/values với NUL ở ghi chú báo cáo, ghi chú từng dòng và mã chỉ tiêu (lồng trong mảng) → 400, báo cáo không đổi', async () => {
      const before = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
      const cases: Array<[string, string]> = [
        [`{"version":${before.version},"note":"a\\u0000b","values":[]}`, 'body.note'],
        [`{"version":${before.version},"values":[{"indicatorId":"${w.indReq.id}","value":1,"note":"x\\u0000"}]}`, 'body.values.0.note'],
        [`{"version":${before.version},"values":[{"indicatorId":"${w.indReq.id}","value":1},{"indicatorId":"a\\u0000b","value":2}]}`, 'body.values.1.indicatorId'],
      ];
      for (const [payload, path] of cases) {
        const res = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, raw: json(payload) });
        expect(res.status, path).toBe(400);
        expect(res.body).toEqual(nulBody(path));
      }
      const after = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
      expect(after.version).toBe(before.version);
      expect(after.updatedAt).toEqual(before.updatedAt);
    });

    it('các endpoint ghi khác (tạo người dùng, trả báo cáo, đổi mật khẩu, đăng xuất) cũng từ chối NUL trước khi xử lý', async () => {
      const users = await prisma.user.count();
      const mk = await call(app, 'POST', '/api/users', { sess: sAdmin, raw: json('{"username":"nul.user","fullName":"Họ\\u0000Tên","role":"BNC_VIEWER"}') });
      expect(mk.status).toBe(400);
      expect(mk.body).toEqual(nulBody('body.fullName'));
      expect(await prisma.user.count()).toBe(users);

      const repB = await reportOf(periodId, w.unitB.id);
      const ret = await call(app, 'POST', `/api/reports/${repB.id}/return`, { sess: sOfficer, raw: json('{"reason":"Đề nghị rà soát lại\\u0000 số liệu."}') });
      expect(ret.status).toBe(400);
      expect(ret.body).toEqual(nulBody('body.reason'));
      expect((await prisma.report.findUniqueOrThrow({ where: { id: repB.id } })).status).toBe('APPROVED');

      const victim = await sessionFor(w.viewer);
      const cp = await call(app, 'POST', '/api/auth/change-password', { sess: victim, raw: json(`{"currentPassword":"${TEST_PASSWORD}\\u0000","newPassword":"Doi-Moi#2027zW9"}`) });
      expect(cp.status).toBe(400);
      expect(cp.body).toEqual(nulBody('body.currentPassword'));
      // Bị chặn ở tầng kiểm tra dữ liệu: không tính là một lần nhập sai mật khẩu.
      expect((await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } })).failedLoginCount).toBe(0);

      const lo = await call(app, 'POST', '/api/auth/logout', { sess: victim, raw: json('{"x":"\\u0000"}') });
      expect(lo.status).toBe(400);
      expect((await call(app, 'GET', '/api/auth/me', { sess: victim })).status).toBe(200);
    });

    it('JSON lồng 2.000 tầng có NUL ở đáy được duyệt không đệ quy: 400, không tràn ngăn xếp', async () => {
      const deep = `{"code":"NUL_SAU","name":"x","d":${'['.repeat(2000)}"\\u0000"${']'.repeat(2000)}}`;
      const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, raw: json(deep) });
      expect(res.status).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
      expect((res.body as { error: { message: string } }).error.message).toBe(NUL_MESSAGE);
      expect((await call(app, 'GET', '/api/auth/me', { sess: sOfficer })).status).toBe(200);
    });

    it('cookie phiên chứa %00 → 401 (không tra cứu được phiên, không lỗi 500)', async () => {
      const res = await call(app, 'GET', '/api/auth/me', { headers: { Cookie: 'bnc_sid=abc%00def' } });
      expect(res.status).toBe(401);
      expect(errorCode(res)).toBe('UNAUTHENTICATED');
      const csrf = await call(app, 'POST', '/api/fields', { sess: sOfficer, csrf: 'abc', headers: { Cookie: `${sOfficer.cookie}; khac=%00` }, body: { code: 'NUL_CK', name: 'x' } });
      expect(csrf.status).toBe(403);
    });

    it('header/đường dẫn chứa byte NUL thô bị bộ phân tích HTTP của Node từ chối (400) trước khi tới ứng dụng, không ghi nhật ký', async () => {
      const server = app.listen(0, '127.0.0.1');
      await new Promise<void>((resolve) => server.once('listening', () => resolve()));
      const { port } = server.address() as AddressInfo;
      const rawRequest = (bytes: Buffer) =>
        new Promise<string>((resolve, reject) => {
          const sock = connect(port, '127.0.0.1');
          let data = '';
          sock.setTimeout(4000, () => sock.destroy());
          sock.on('connect', () => sock.write(bytes));
          sock.on('data', (c) => (data += c.toString('latin1')));
          sock.on('close', () => resolve(data));
          sock.on('error', reject);
        });
      try {
        // Tài khoản riêng cho test này (quantri.test có thể đang tạm khóa do các test SQLi phía trên).
        const fresh = await makeUser('BNC_VIEWER');
        const audits = await prisma.auditLog.count();
        const sessions = await prisma.session.count();
        const body = JSON.stringify({ username: fresh.username, password: TEST_PASSWORD });
        const head = (extra: string) => `POST /api/auth/login HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: ${Buffer.byteLength(body)}\r\n${extra}Connection: close\r\n\r\n${body}`;
        for (const raw of [
          Buffer.from(head('User-Agent: Trinh\0Duyet\r\n'), 'latin1'),
          Buffer.from(head('X-Forwarded-For: 10.0.0.1\0\r\n'), 'latin1'),
          Buffer.from(head('Cookie: bnc_sid=a\0b\r\n'), 'latin1'),
          Buffer.from('GET /api/users/a\0b HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n', 'latin1'),
        ]) {
          const answer = await rawRequest(raw);
          expect(answer.startsWith('HTTP/1.1 400 Bad Request')).toBe(true);
          expect(answer).not.toContain('bnc_sid=');
        }
        // Đối chứng: cùng yêu cầu không có NUL đăng nhập được qua socket thô.
        const ok = await rawRequest(Buffer.from(head('User-Agent: Trinh-Duyet\r\n'), 'latin1'));
        expect(ok.startsWith('HTTP/1.1 200 OK')).toBe(true);
        expect(await prisma.auditLog.count()).toBe(audits + 1);
        expect(await prisma.session.count()).toBe(sessions + 1);
      } finally {
        await new Promise<void>((resolve) => server.close(() => resolve()));
      }
    });

    it('KHÔNG chặn nhầm dữ liệu hợp lệ: tiếng Việt có dấu, xuống dòng/tab trong ghi chú, emoji, và chuỗi 6 ký tự "\\u0000" theo nghĩa đen', async () => {
      const name = 'Chỉ tiêu “Phòng, chống tham nhũng” — Đặng Thị Ỷ Lan (đợt 2) 🎯';
      const description = 'Dòng 1\nDòng 2\r\n\tthụt đầu dòng';
      const made = await call(app, 'POST', '/api/indicators', {
        sess: sOfficer,
        body: { code: 'NUL_OK_1', name, fieldId: w.field.id, unitLabel: 'vụ', valueType: 'INTEGER', aggregation: 'SUM', childRule: 'NONE', description },
      });
      expect(made.status).toBe(201);
      const row = await prisma.indicator.findUniqueOrThrow({ where: { code: 'NUL_OK_1' } });
      expect(row.name).toBe(name);
      expect(row.description).toBe(description);

      // Chuỗi gồm dấu gạch chéo ngược + "u0000" (6 ký tự in được) KHÔNG phải ký tự NUL → hợp lệ, lưu nguyên văn.
      const literal = await call(app, 'POST', '/api/fields', { sess: sOfficer, raw: json('{"code":"NUL_OK_2","name":"ma \\\\u0000 theo nghia den"}') });
      expect(literal.status).toBe(201);
      expect((await prisma.field.findUniqueOrThrow({ where: { code: 'NUL_OK_2' } })).name).toBe('ma \\u0000 theo nghia den');

      const v = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
      const note = 'Ghi chú nhiều dòng:\n- Vụ việc thứ nhất (đã xử lý)\n- Vụ việc thứ hai\t(đang xác minh)';
      const saved = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: v.version, note, values: [{ indicatorId: w.indReq.id, value: 3, note: 'Tăng so với kỳ trước\nlý do: rà soát lại' }] } });
      expect(saved.status).toBe(200);
      const after = await prisma.report.findUniqueOrThrow({ where: { id: repA }, include: { values: true } });
      expect(after.note).toBe(note);
      expect(after.values.find((x) => x.indicatorId === w.indReq.id)?.note).toBe('Tăng so với kỳ trước\nlý do: rà soát lại');

      // Tìm kiếm bằng tiếng Việt có dấu và ký tự %00 đã mã hóa HAI lần (chuỗi "%00" theo nghĩa đen) vẫn được phục vụ.
      const found = await call(app, 'GET', `/api/indicators?search=${encodeURIComponent('Đặng Thị Ỷ')}`, { sess: sOfficer });
      expect(found.status).toBe(200);
      expect((found.body as { data: Array<{ code: string }> }).data.map((x) => x.code)).toEqual(['NUL_OK_1']);
      expect((await call(app, 'GET', '/api/users?search=%2500', { sess: sAdmin })).status).toBe(200);
    });
  });

  /**
   * SEC-002 (kiểm toán lần 1: phần trăm-mã-hóa hỏng trong đường dẫn → Express ném URIError (status 400) nhưng
   * errorHandler quy về 500). ĐÃ SỬA ở lần 2 theo quyết định 13.14 → 400 VALIDATION_ERROR "Yêu cầu không hợp lệ.".
   * Test HỒI QUY (đã xanh); khẳng định được siết thành đúng mã/thân phản hồi.
   */
  describe('[SEC-002 — đã sửa, hồi quy 13.14] phần trăm-mã-hóa hỏng trong đường dẫn → 400 VALIDATION_ERROR chung, không phải 500', () => {
    const GENERIC_400 = { error: { code: 'VALIDATION_ERROR', message: 'Yêu cầu không hợp lệ.', details: [] } };

    it.each([
      ['/api/reports/%E0%A4%A'],
      ['/api/users/%'],
      ['/api/periods/%zz/progress'],
      ['/api/aggregation/periods/%C0%'],
      ['/api/templates/%ff%'],
      ['/api/users/%C0%AF'],
      ['/api/users/%u0041'],
      ['/api/reports/%ED%A0%80'],
      ['/api/units/%FF'],
      ['/API/users/%'],
    ])('đã đăng nhập: GET %s', async (url) => {
      const res = await call(app, 'GET', url, { sess: sAdmin });
      expect(res.status).toBe(400);
      expect(res.body).toEqual(GENERIC_400);
      expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
      expect(res.headers['cache-control']).toBe('no-store');
      expect(res.text).not.toMatch(/URIError|Failed to decode|decodeURIComponent|stack|node_modules/);
    });

    it('phương thức ghi với tham số đường dẫn hỏng: 400 (đã đăng nhập, đủ CSRF), không đổi dữ liệu, không ghi nhật ký', async () => {
      const audits = await prisma.auditLog.count();
      for (const [method, url] of [
        ['POST', '/api/reports/%/submit'],
        ['PATCH', '/api/users/%E0%A4%A'],
        ['POST', '/api/users/%zz/reset-password'],
        ['PUT', '/api/reports/%C0%AF/values'],
      ] as const) {
        const res = await call(app, method, url, { sess: sAdmin, body: {} });
        expect(res.status, url).toBe(400);
        expect(res.body).toEqual(GENERIC_400);
      }
      expect(await prisma.auditLog.count()).toBe(audits);
    });

    it('CHƯA đăng nhập: URI hỏng không vượt qua được bước xác thực — GET nhận 400 chung (không dữ liệu), phương thức ghi nhận 401', async () => {
      // Express giải mã tham số khi khớp route, TRƯỚC middleware kiểm tra quyền của route → GET ẩn danh nhận 400
      // chung chung (không phải 200, không lộ dữ liệu, không lộ thông điệp nội bộ).
      for (const url of ['/api/reports/%E0%A4%A', '/api/users/%', '/api/periods/%zz/progress']) {
        const res = await call(app, 'GET', url);
        expect(res.status, url).toBe(400);
        expect(res.body).toEqual(GENERIC_400);
        expect(sessionSetCookie(res)).toBeUndefined();
      }
      for (const [method, url] of [
        ['POST', '/api/reports/%/submit'],
        ['PATCH', '/api/users/%E0%A4%A'],
        ['PUT', '/api/reports/%C0%AF/values'],
      ] as const) {
        const res = await call(app, method, url, { body: {} });
        expect(res.status, url).toBe(401);
        expect(errorCode(res)).toBe('UNAUTHENTICATED');
      }
    });

    it('URI hợp lệ nhưng "lạ" (mã hóa %2F, %25, ..%2f) không khớp route → 404, không phải 400/500; truy vấn hỏng không gây lỗi', async () => {
      for (const url of ['/api/users/a%2Fb', '/api/users/%25', '/api/%2e%2e%2fusers', '/api/reports/..%2f..%2fusers']) {
        const res = await call(app, 'GET', url, { sess: sAdmin });
        expect(res.status, url).toBe(404);
        expect(errorCode(res)).toBe('NOT_FOUND');
      }
      // Chuỗi truy vấn chứa % hỏng do bộ phân tích query xử lý khoan dung → không phải lỗi máy chủ.
      const q = await call(app, 'GET', '/api/users?search=%E0%A4%A&x=%', { sess: sAdmin });
      expect(q.status).toBeLessThan(500);
      expect(errorCode(q)).not.toBe('INTERNAL_ERROR');
    });
  });
});
