/**
 * NHÓM 9 — ĐẦU VÀO ĐỘC HẠI (ARCHITECTURE.md mục 7.1, 8.7, 8.8, 8.13).
 * SQL injection, XSS lưu trữ, JSON hỏng/quá lớn, giá trị biên, HPP, prototype pollution, Unicode.
 */
import { gzipSync } from 'node:zlib';
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { TEST_PASSWORD, actorOf, driveReport, makePeriod, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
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
   * PHÁT HIỆN SEC-002 (giữ test ĐỎ cho tới khi sửa): thân khai báo Content-Encoding: gzip nhưng dữ liệu
   * không phải gzip → body-parser ném lỗi có status 400 (Z_DATA_ERROR) nhưng errorHandler quy về 500.
   */
  describe('[SEC-002] thân nén hỏng phải trả 4xx, không phải 500', () => {
    it('đã đăng nhập: POST /fields với Content-Encoding: gzip và dữ liệu rác', async () => {
      const res = await sendEncoded('gzip', Buffer.from('day khong phai gzip'));
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });

    it('CHƯA đăng nhập: POST /auth/login với Content-Encoding: gzip và dữ liệu rác', async () => {
      const res = await sendEncoded('gzip', Buffer.from('day khong phai gzip'), '/api/auth/login', null);
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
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
   * PHÁT HIỆN SEC-001 (giữ test ĐỎ cho tới khi sửa): ký tự NUL (U+0000) trong chuỗi đầu vào.
   * PostgreSQL không chấp nhận 0x00 trong text → Prisma ném lỗi → 500 INTERNAL_ERROR.
   * Đầu vào sai phải được trả 4xx (mục 7.1: VALIDATION_ERROR), không phải lỗi hệ thống.
   */
  describe('[SEC-001] ký tự NUL (U+0000) phải bị từ chối bằng 4xx, không phải 500', () => {
    it('POST /auth/login (CHƯA đăng nhập) với username chứa NUL', async () => {
      const res = await call(app, 'POST', '/api/auth/login', { raw: { contentType: 'application/json', payload: '{"username":"a\\u0000b","password":"Bat-Ky#2026xY"}' } });
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });

    it('GET /reports/%00 (tham số đường dẫn)', async () => {
      const res = await call(app, 'GET', '/api/reports/%00', { sess: sAdmin });
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });

    it('GET /users?search=%00 (tham số truy vấn)', async () => {
      const res = await call(app, 'GET', '/api/users?search=%00', { sess: sAdmin });
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });

    it('POST /fields với name chứa NUL (thân JSON)', async () => {
      const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, raw: { contentType: 'application/json', payload: '{"code":"NUL_1","name":"a\\u0000b"}' } });
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });

    it('PUT /reports/:id/values với ghi chú chứa NUL', async () => {
      const v = await prisma.report.findUniqueOrThrow({ where: { id: repA } });
      const res = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, raw: { contentType: 'application/json', payload: `{"version":${v.version},"note":"a\\u0000b","values":[]}` } });
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });
  });

  /**
   * PHÁT HIỆN SEC-002 (giữ test ĐỎ cho tới khi sửa): phần trăm-mã-hóa hỏng trong tham số đường dẫn
   * làm Express ném URIError (status 400) nhưng errorHandler quy về 500 INTERNAL_ERROR.
   */
  describe('[SEC-002] phần trăm-mã-hóa hỏng trong đường dẫn phải trả 4xx, không phải 500', () => {
    it.each([['/api/reports/%E0%A4%A'], ['/api/users/%'], ['/api/periods/%zz/progress'], ['/api/aggregation/periods/%C0%'], ['/api/templates/%ff%']])('đã đăng nhập: GET %s', async (url) => {
      const res = await call(app, 'GET', url, { sess: sAdmin });
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });

    it('CHƯA đăng nhập: GET /api/reports/%E0%A4%A', async () => {
      const res = await call(app, 'GET', '/api/reports/%E0%A4%A');
      expect(errorCode(res)).not.toBe('INTERNAL_ERROR');
      expect(res.status).toBeLessThan(500);
    });
  });
});
