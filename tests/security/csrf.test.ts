/**
 * NHÓM 3 — CSRF (ARCHITECTURE.md mục 8.3, 7.1, 13.9).
 *  - Mọi endpoint ghi: thiếu/sai X-CSRF-Token → 403 CSRF_INVALID, CSDL không đổi.
 *  - Token theo phiên (token của phiên khác không dùng được).
 *  - Origin / Sec-Fetch-Site chéo trang bị chặn.
 *  - POST /auth/login: bắt buộc Content-Type JSON; Origin (nếu có) phải khớp APP_ORIGIN.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Role } from '@/core/domain';
import { EndpointCtx, WRITE_ENDPOINTS } from '../helpers/endpoints';
import { TEST_PASSWORD, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, login, makeApp, sessionSetCookie } from '../helpers/http';

const app = makeApp();
const APP_ORIGIN = 'http://localhost:5173';
let w: World;
let ctx: EndpointCtx;
let sessions: Record<Role, Sess>;

async function counts(): Promise<Record<string, number>> {
  const [audit, user, unit, field, indicator, template, period, value, history, session] = await Promise.all([
    prisma.auditLog.count(),
    prisma.user.count(),
    prisma.unit.count(),
    prisma.field.count(),
    prisma.indicator.count(),
    prisma.reportTemplate.count(),
    prisma.reportPeriod.count(),
    prisma.reportValue.count(),
    prisma.reportHistory.count(),
    prisma.session.count({ where: { revokedAt: null } }),
  ]);
  return { audit, user, unit, field, indicator, template, period, value, history, session };
}

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  ctx = new EndpointCtx(w);
  sessions = {
    ADMIN: await sessionFor(w.admin),
    BNC_OFFICER: await sessionFor(w.officer),
    BNC_VIEWER: await sessionFor(w.viewer),
    UNIT_USER: await sessionFor(w.userA),
  };
});

describe.each(WRITE_ENDPOINTS)('CSRF bắt buộc: $name', (ep) => {
  const role = (ep.allow as Role[])[0] as Role;

  it('thiếu header X-CSRF-Token → 403 CSRF_INVALID, không ghi CSDL', async () => {
    const prep = await ep.prepare(ctx, role);
    const sess = prep.sess ?? sessions[role];
    const before = await counts();
    const res = await call(app, ep.method, prep.url, { sess, body: prep.body, csrf: false });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await counts()).toEqual(before);
  });

  it('token sai (đúng định dạng nhưng khác giá trị) → 403 CSRF_INVALID, không ghi CSDL', async () => {
    const prep = await ep.prepare(ctx, role);
    const sess = prep.sess ?? sessions[role];
    const forged = sess.csrf.slice(0, -1) + (sess.csrf.endsWith('A') ? 'B' : 'A');
    expect(forged).not.toBe(sess.csrf);
    const before = await counts();
    const res = await call(app, ep.method, prep.url, { sess, body: prep.body, csrf: forged });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await counts()).toEqual(before);
  });
});

describe('CSRF: token gắn với phiên', () => {
  it('token CSRF của phiên KHÁC (kể cả của chính người dùng đó) không dùng được', async () => {
    const other = await sessionFor(w.admin);
    const victim = sessions.ADMIN;
    expect(other.csrf).not.toBe(victim.csrf);
    const before = await counts();
    const res = await call(app, 'POST', '/api/fields', { sess: victim, csrf: other.csrf, body: { code: 'CSRF_X1', name: 'Không được tạo' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    // `other` vừa tạo thêm 1 phiên trước khi chụp `before` → so sánh nguyên vẹn.
    expect(await counts()).toEqual(before);
    expect(await prisma.field.count({ where: { code: 'CSRF_X1' } })).toBe(0);
  });

  it('token của kẻ tấn công (phiên tài khoản khác) không dùng được với cookie nạn nhân', async () => {
    const attacker = sessions.UNIT_USER;
    const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, csrf: attacker.csrf, body: { code: 'CSRF_X2', name: 'Không được tạo' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await prisma.field.count({ where: { code: 'CSRF_X2' } })).toBe(0);
  });

  it.each([
    ['chuỗi rỗng', ''],
    ['khoảng trắng', '   '],
    ['"null"', 'null'],
    ['"undefined"', 'undefined'],
    ['token rất dài', 'A'.repeat(5000)],
    ['tiền tố đúng nhưng thiếu ký tự cuối', 'PREFIX'],
  ])('giá trị bất thường (%s) → 403 CSRF_INVALID', async (_label, value) => {
    const sess = sessions.ADMIN;
    const token = value === 'PREFIX' ? sess.csrf.slice(0, -1) : value;
    const res = await call(app, 'POST', '/api/fields', { sess, csrf: token, body: { code: 'CSRF_X3', name: 'Không được tạo' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await prisma.field.count({ where: { code: 'CSRF_X3' } })).toBe(0);
  });

  it('token đặt ở query/body/cookie (không phải header) không được chấp nhận', async () => {
    const sess = sessions.ADMIN;
    const viaQuery = await call(app, 'POST', `/api/fields?_csrf=${sess.csrf}&csrfToken=${sess.csrf}`, { sess, csrf: false, body: { code: 'CSRF_X4', name: 'x' } });
    expect(viaQuery.status).toBe(403);
    expect(errorCode(viaQuery)).toBe('CSRF_INVALID');
    const viaBody = await call(app, 'POST', '/api/fields', { sess, csrf: false, body: { code: 'CSRF_X4', name: 'x', _csrf: sess.csrf, csrfToken: sess.csrf } });
    expect(viaBody.status).toBe(403);
    expect(errorCode(viaBody)).toBe('CSRF_INVALID');
    const viaCookie = await request(app)
      .post('/api/fields')
      .set('Cookie', `${sess.cookie}; csrf=${sess.csrf}; XSRF-TOKEN=${sess.csrf}; _csrf=${sess.csrf}`)
      .send({ code: 'CSRF_X4', name: 'x' });
    expect(viaCookie.status).toBe(403);
    expect(errorCode(viaCookie)).toBe('CSRF_INVALID');
    expect(await prisma.field.count({ where: { code: 'CSRF_X4' } })).toBe(0);
  });

  it('token đúng → thành công (đối chứng: bộ test không đỏ vì lý do khác)', async () => {
    const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: { code: 'CSRF_OK', name: 'Được tạo' } });
    expect(res.status).toBe(201);
    expect(await prisma.field.count({ where: { code: 'CSRF_OK' } })).toBe(1);
  });

  it('GET không cần CSRF token nhưng không endpoint GET nào thay đổi dữ liệu nghiệp vụ', async () => {
    const before = await counts();
    const res = await call(app, 'GET', '/api/fields', { sess: sessions.ADMIN });
    expect(res.status).toBe(200);
    expect(await counts()).toEqual(before);
  });

  it('không ghi đè method qua header/query: GET + X-HTTP-Method-Override: POST không tạo dữ liệu', async () => {
    const before = await counts();
    const res = await call(app, 'GET', '/api/fields?_method=POST', { sess: sessions.ADMIN, headers: { 'X-HTTP-Method-Override': 'POST', 'X-Method-Override': 'POST' } });
    // query lạ bị zod strict từ chối; điều quan trọng là không có gì được ghi.
    expect([200, 400]).toContain(res.status);
    expect(await counts()).toEqual(before);
  });
});

describe('CSRF: Origin và Sec-Fetch-Site', () => {
  const body = () => ({ code: `OR_${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1e6)}`, name: 'Kiểm tra Origin' });

  it.each([
    ['https://evil.example'],
    ['http://localhost:5173.evil.example'],
    ['http://localhost:51730'],
    ['https://localhost:5173'],
    ['http://LOCALHOST:5173/'],
    ['null'],
  ])('Origin lạ %s + token đúng → 403 CSRF_INVALID', async (origin) => {
    const before = await counts();
    const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: body(), headers: { Origin: origin } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await counts()).toEqual(before);
  });

  it('Origin khớp APP_ORIGIN + token đúng → 201', async () => {
    const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: body(), headers: { Origin: APP_ORIGIN } });
    expect(res.status).toBe(201);
  });

  it.each([['cross-site'], ['same-site']])('Sec-Fetch-Site: %s (không Origin khớp) + token đúng → 403 CSRF_INVALID', async (site) => {
    const before = await counts();
    const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: body(), headers: { 'Sec-Fetch-Site': site } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await counts()).toEqual(before);
  });

  it('Sec-Fetch-Site: cross-site kể cả khi Origin giả mạo đúng APP_ORIGIN → 403', async () => {
    const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: body(), headers: { 'Sec-Fetch-Site': 'cross-site', Origin: APP_ORIGIN } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
  });

  it('Sec-Fetch-Site: same-origin → 201', async () => {
    const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: body(), headers: { 'Sec-Fetch-Site': 'same-origin', Origin: APP_ORIGIN } });
    expect(res.status).toBe(201);
  });
});

describe('CSRF: Content-Type của request ghi', () => {
  it.each([['text/plain'], ['application/x-www-form-urlencoded'], ['multipart/form-data; boundary=x']])(
    'thân %s (form chéo trang gửi được) + token đúng → 403 CSRF_INVALID, không ghi',
    async (contentType) => {
      const before = await counts();
      const res = await call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, raw: { contentType, payload: '{"code":"CT_FORM","name":"x"}' } });
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(await counts()).toEqual(before);
      expect(await prisma.field.count({ where: { code: 'CT_FORM' } })).toBe(0);
    },
  );
});

describe('CSRF: POST /auth/login', () => {
  const creds = () => JSON.stringify({ username: 'chuyenvien.test', password: TEST_PASSWORD });

  it.each([['text/plain'], ['application/x-www-form-urlencoded'], ['multipart/form-data; boundary=x'], ['text/json-not-really']])(
    'Content-Type %s → 403 CSRF_INVALID, không tạo phiên, không cookie',
    async (contentType) => {
      const before = await prisma.session.count();
      const res = await request(app).post('/api/auth/login').set('Content-Type', contentType).send(creds());
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(sessionSetCookie(res)).toBeUndefined();
      expect(await prisma.session.count()).toBe(before);
    },
  );

  it('không có Content-Type → 403 CSRF_INVALID', async () => {
    const res = await request(app).post('/api/auth/login').unset('Content-Type').send();
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
  });

  it('Origin lạ → 403 CSRF_INVALID dù thông tin đăng nhập đúng; không tạo phiên', async () => {
    const before = await prisma.session.count();
    const { res, sess } = await login(app, 'chuyenvien.test', TEST_PASSWORD, { Origin: 'https://evil.example' });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(sess).toBeNull();
    expect(sessionSetCookie(res)).toBeUndefined();
    expect(await prisma.session.count()).toBe(before);
  });

  it('Sec-Fetch-Site: cross-site → 403 CSRF_INVALID', async () => {
    const { res } = await login(app, 'chuyenvien.test', TEST_PASSWORD, { 'Sec-Fetch-Site': 'cross-site' });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
  });

  it('Origin khớp APP_ORIGIN → 200; không có Origin → 200', async () => {
    const a = await login(app, 'chuyenvien.test', TEST_PASSWORD, { Origin: APP_ORIGIN });
    expect(a.res.status).toBe(200);
    const b = await login(app, 'chuyenvien.test', TEST_PASSWORD);
    expect(b.res.status).toBe(200);
  });

  it('mỗi lần đăng nhập cấp CSRF token mới; token của phiên cũ không dùng được với phiên mới', async () => {
    const a = await login(app, 'quantri.test', TEST_PASSWORD);
    const b = await login(app, 'quantri.test', TEST_PASSWORD);
    expect(a.sess && b.sess).toBeTruthy();
    expect(a.sess!.csrf).not.toBe(b.sess!.csrf);
    expect(a.sess!.csrf).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const res = await call(app, 'POST', '/api/fields', { sess: b.sess, csrf: a.sess!.csrf, body: { code: 'CSRF_OLD', name: 'x' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await prisma.field.count({ where: { code: 'CSRF_OLD' } })).toBe(0);
  });
});
