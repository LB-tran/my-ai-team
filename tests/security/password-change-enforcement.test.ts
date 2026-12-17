/**
 * NHÓM 2/4 — BUỘC ĐỔI MẬT KHẨU (ARCHITECTURE.md mục 8.5).
 * Khi `mustChangePassword`: mọi API trừ /auth/me, /auth/logout, /auth/change-password → 403 PASSWORD_CHANGE_REQUIRED.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { ENDPOINTS, EndpointCtx } from '../helpers/endpoints';
import { TEST_PASSWORD, TEST_PASSWORD_2, makeUser, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let ctx: EndpointCtx;
let adminMust: Sess;
let unitMust: Sess;

async function counts(): Promise<number[]> {
  return Promise.all([
    prisma.auditLog.count(),
    prisma.user.count(),
    prisma.unit.count(),
    prisma.unitType.count(),
    prisma.field.count(),
    prisma.indicator.count(),
    prisma.reportTemplate.count(),
    prisma.reportPeriod.count(),
    prisma.reportValue.count(),
    prisma.reportHistory.count(),
  ]);
}

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  ctx = new EndpointCtx(w);
  adminMust = await sessionFor(await makeUser('ADMIN', { username: 'admin.phaidoi', mustChangePassword: true }));
  unitMust = await sessionFor(await makeUser('UNIT_USER', { username: 'donvi.phaidoi', unitId: w.unitA.id, mustChangePassword: true }));
});

const GATED = ENDPOINTS.filter((e) => !e.passwordChangeExempt && e.allow !== 'PUBLIC');

describe.each(GATED)('Buộc đổi mật khẩu chặn: $name', (ep) => {
  it('ADMIN chưa đổi mật khẩu → 403 PASSWORD_CHANGE_REQUIRED, không ghi CSDL', async () => {
    const prep = await ep.prepare(ctx, 'ADMIN');
    const before = await counts();
    const res = await call(app, ep.method, prep.url, { sess: adminMust, body: prep.body });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('PASSWORD_CHANGE_REQUIRED');
    expect(res.body).not.toHaveProperty('data');
    expect(await counts()).toEqual(before);
  });

  it('UNIT_USER chưa đổi mật khẩu → 403 PASSWORD_CHANGE_REQUIRED, không ghi CSDL', async () => {
    const prep = await ep.prepare(ctx, 'UNIT_USER');
    const before = await counts();
    const res = await call(app, ep.method, prep.url, { sess: unitMust, body: prep.body });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('PASSWORD_CHANGE_REQUIRED');
    expect(await counts()).toEqual(before);
  });
});

describe('Buộc đổi mật khẩu: không vòng qua được bằng biến thể đường dẫn', () => {
  it('bảng endpoint có đúng 3 đường dẫn được miễn', () => {
    expect(ENDPOINTS.filter((e) => e.passwordChangeExempt).map((e) => e.name).sort()).toEqual(['GET /auth/me', 'POST /auth/change-password', 'POST /auth/logout']);
    expect(GATED.length).toBeGreaterThanOrEqual(48);
  });

  it.each([
    ['/api/users/'],
    ['/API/USERS'],
    ['/api//users'],
    ['/api/auth/me/../users'],
    ['/api/auth/me/..%2fusers'],
    ['/api/auth/me%2f..%2fusers'],
    ['/api/auth/me/users'],
    ['/api/auth/me;x=1/../users'],
    ['/api/users?next=/api/auth/me'],
    ['/api/users#/api/auth/me'],
    ['/api/auth/logout/../../users'],
    ['/api/./users'],
    ['/api/auth/change-password/../../audit-logs'],
  ])('GET %s → không trả dữ liệu (403 PASSWORD_CHANGE_REQUIRED)', async (url) => {
    const res = await call(app, 'GET', url, { sess: adminMust, headers: { 'X-Original-URL': '/api/auth/me', 'X-Rewrite-URL': '/api/auth/me' } });
    expect(res.status, url).toBe(403);
    expect(errorCode(res)).toBe('PASSWORD_CHANGE_REQUIRED');
    expect(res.body).not.toHaveProperty('data');
  });

  it('ba đường dẫn được miễn vẫn dùng được; sau khi đổi mật khẩu thì hết bị chặn', async () => {
    const u = await makeUser('BNC_OFFICER', { username: 'cv.phaidoi', mustChangePassword: true });
    const sess = await sessionFor(u);

    const me = await call(app, 'GET', '/api/auth/me', { sess });
    expect(me.status).toBe(200);
    expect((me.body as { data: { user: { mustChangePassword: boolean } } }).data.user.mustChangePassword).toBe(true);

    const blocked = await call(app, 'GET', '/api/fields', { sess });
    expect(blocked.status).toBe(403);
    expect(errorCode(blocked)).toBe('PASSWORD_CHANGE_REQUIRED');

    const changed = await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 } });
    expect(changed.status).toBe(204);

    const ok = await call(app, 'GET', '/api/fields', { sess });
    expect(ok.status).toBe(200);

    const out = await call(app, 'POST', '/api/auth/logout', { sess, body: {} });
    expect(out.status).toBe(204);
  });

  it('đăng xuất được khi đang bị buộc đổi mật khẩu', async () => {
    const u = await makeUser('BNC_VIEWER', { username: 'ld.phaidoi', mustChangePassword: true });
    const sess = await sessionFor(u);
    const out = await call(app, 'POST', '/api/auth/logout', { sess, body: {} });
    expect(out.status).toBe(204);
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(401);
  });

  it('đổi mật khẩu thất bại (sai mật khẩu hiện tại) không gỡ cờ buộc đổi', async () => {
    const u = await makeUser('BNC_VIEWER', { username: 'ld.phaidoi2', mustChangePassword: true });
    const sess = await sessionFor(u);
    const bad = await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword: 'Sai-Hoan-Toan#2026', newPassword: TEST_PASSWORD_2 } });
    expect(bad.status).toBe(400);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).mustChangePassword).toBe(true);
    const blocked = await call(app, 'GET', '/api/dashboard', { sess });
    expect(blocked.status).toBe(403);
    expect(errorCode(blocked)).toBe('PASSWORD_CHANGE_REQUIRED');
  });
});
