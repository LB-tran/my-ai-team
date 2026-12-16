/**
 * NHÓM 2 — XÁC THỰC & PHIÊN (ARCHITECTURE.md mục 8.1, 8.2, 8.4, 8.6, 7.3 "Người dùng", 13.8, 13.10).
 * Mật khẩu trong tệp này là dữ liệu GIẢ cố định cho kiểm thử.
 */
import { createHash } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { validatePasswordPolicy } from '@/auth/password';
import { TEST_PASSWORD, TEST_PASSWORD_2, makeUser, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { World } from '../helpers/db';
import { NO_STATIC, call, errorCode, login, makeApp, sessionSetCookie, sessionTokenFrom, setCookies } from '../helpers/http';

const app = makeApp();
let w: World;

const sha256 = (s: string): string => createHash('sha256').update(s, 'utf8').digest('hex');
const WRONG = 'Sai-Mat-Khau#2026aB';

beforeEach(async () => {
  await resetDb();
  w = await seedWorld();
});

// ---------------------------------------------------------------------------------------------
describe('Đăng nhập thành công', () => {
  it('trả AuthPayload đúng hợp đồng, không lộ hash/mật khẩu; tạo phiên; ghi đúng 1 nhật ký', async () => {
    const { res, sess } = await login(app, 'chuyenvien.test', TEST_PASSWORD);
    expect(res.status).toBe(200);
    const body = res.body as { data: { user: Record<string, unknown>; csrfToken: string } };
    expect(Object.keys(body.data).sort()).toEqual(['csrfToken', 'user']);
    expect(Object.keys(body.data.user).sort()).toEqual(['fullName', 'id', 'mustChangePassword', 'permissions', 'role', 'unit', 'username']);
    expect(body.data.user).toMatchObject({ id: w.officer.id, username: 'chuyenvien.test', role: 'BNC_OFFICER', unit: null, mustChangePassword: false });
    expect(body.data.csrfToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(res.text).not.toContain(TEST_PASSWORD);
    expect(res.text).not.toContain('argon2');
    expect(res.text.toLowerCase()).not.toContain('passwordhash');

    // Phiên trong CSDL: chỉ lưu SHA-256 của token.
    const token = sess!.token;
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const rows = await prisma.session.findMany({ where: { userId: w.officer.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]!.tokenHash).toBe(sha256(token));
    expect(JSON.stringify(rows[0])).not.toContain(token);
    expect(rows[0]!.revokedAt).toBeNull();
    // Token không nằm ở bất kỳ đâu trong thân phản hồi.
    expect(res.text).not.toContain(token);

    const u = await prisma.user.findUniqueOrThrow({ where: { id: w.officer.id } });
    expect(u.lastLoginAt).not.toBeNull();
    expect(u.failedLoginCount).toBe(0);

    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'auth.login.success', actorId: w.officer.id, actorUsername: 'chuyenvien.test', entityType: 'Session', entityId: rows[0]!.id });
  });

  it('cookie bnc_sid: HttpOnly, SameSite=Strict, Path=/, Max-Age = thời hạn tuyệt đối, không Domain', async () => {
    const { res } = await login(app, 'quantri.test', TEST_PASSWORD);
    const line = sessionSetCookie(res)!;
    expect(line).toBeDefined();
    const attrs = line.split(';').map((s) => s.trim().toLowerCase());
    expect(attrs).toContain('httponly');
    expect(attrs).toContain('samesite=strict');
    expect(attrs).toContain('path=/');
    expect(attrs).toContain(`max-age=${8 * 3600}`);
    expect(attrs.some((a) => a.startsWith('domain='))).toBe(false);
    // Chỉ đúng một cookie được đặt.
    expect(setCookies(res)).toHaveLength(1);
  });

  it('tài khoản đơn vị: trả đúng đơn vị của mình và bộ quyền của UNIT_USER', async () => {
    const { res } = await login(app, 'donvi.a', TEST_PASSWORD);
    expect(res.status).toBe(200);
    const user = (res.body as { data: { user: { unit: unknown; permissions: string[]; role: string } } }).data.user;
    expect(user.unit).toEqual({ id: w.unitA.id, code: 'DV_A', name: 'Đơn vị A' });
    expect(user.role).toBe('UNIT_USER');
    expect([...user.permissions].sort()).toEqual(['report.edit.own', 'report.read.own']);
  });

  it('đăng nhập luôn tạo phiên MỚI: token cũ do client tự đặt không được chấp nhận (chống session fixation)', async () => {
    const fixed = 'A'.repeat(43);
    const res = await call(app, 'POST', '/api/auth/login', { body: { username: 'quantri.test', password: TEST_PASSWORD }, headers: { Cookie: `bnc_sid=${fixed}` } });
    expect(res.status).toBe(200);
    // Cookie hỏng bị xóa trước (authenticate), sau đó cookie phiên mới được đặt — dòng Set-Cookie CUỐI quyết định.
    const lines = setCookies(res).filter((c) => c.startsWith('bnc_sid='));
    const issued = decodeURIComponent(lines.at(-1)!.split(';')[0]!.slice('bnc_sid='.length));
    expect(issued).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(issued).not.toBe(fixed);
    expect((await call(app, 'GET', '/api/auth/me', { headers: { Cookie: `bnc_sid=${issued}` } })).status).toBe(200);
    const me = await call(app, 'GET', '/api/auth/me', { headers: { Cookie: `bnc_sid=${fixed}` } });
    expect(me.status).toBe(401);
    expect(await prisma.session.count({ where: { tokenHash: sha256(fixed) } })).toBe(0);
  });

  it('hai lần đăng nhập → hai token và hai CSRF token khác nhau', async () => {
    const a = await login(app, 'quantri.test', TEST_PASSWORD);
    const b = await login(app, 'quantri.test', TEST_PASSWORD);
    expect(a.sess!.token).not.toBe(b.sess!.token);
    expect(a.sess!.csrf).not.toBe(b.sess!.csrf);
    expect(await prisma.session.count({ where: { userId: w.admin.id, revokedAt: null } })).toBe(2);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Cookie Secure / HSTS theo môi trường', () => {
  async function freshApp() {
    vi.resetModules();
    const mod = await import('@/api/app');
    return mod.createApp({ logging: false, staticDir: NO_STATIC, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });
  }

  it('NODE_ENV=test, không đặt COOKIE_SECURE → cookie không có Secure, không HSTS', async () => {
    const { res } = await login(app, 'quantri.test', TEST_PASSWORD);
    expect(sessionSetCookie(res)!.toLowerCase()).not.toContain('secure');
    expect(res.headers['strict-transport-security']).toBeUndefined();
  });

  it('NODE_ENV=production → cookie có Secure và phản hồi có HSTS', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    try {
      const prodApp = await freshApp();
      const { res } = await login(prodApp, 'quantri.test', TEST_PASSWORD);
      expect(res.status).toBe(200);
      const attrs = sessionSetCookie(res)!.split(';').map((s) => s.trim().toLowerCase());
      expect(attrs).toContain('secure');
      expect(attrs).toContain('httponly');
      expect(attrs).toContain('samesite=strict');
      expect(res.headers['strict-transport-security']).toMatch(/max-age=31536000/);
      // Cookie xóa khi đăng xuất cũng phải mang Secure (nếu không trình duyệt sẽ không xóa).
      const sid = sessionTokenFrom(res)!;
      const csrf = (res.body as { data: { csrfToken: string } }).data.csrfToken;
      const out = await call(prodApp, 'POST', '/api/auth/logout', { headers: { Cookie: `bnc_sid=${sid}`, 'X-CSRF-Token': csrf }, body: {} });
      expect(out.status).toBe(204);
      expect(sessionSetCookie(out)!.toLowerCase()).toContain('secure');
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it('COOKIE_SECURE=true (không production) → cookie có Secure', async () => {
    vi.stubEnv('COOKIE_SECURE', 'true');
    try {
      const secureApp = await freshApp();
      const { res } = await login(secureApp, 'quantri.test', TEST_PASSWORD);
      expect(res.status).toBe(200);
      expect(sessionSetCookie(res)!.split(';').map((s) => s.trim().toLowerCase())).toContain('secure');
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('Đăng nhập thất bại — phản hồi đồng nhất, không dò được tài khoản', () => {
  it('sai mật khẩu / không tồn tại / bị khóa / bị vô hiệu → cùng 401 INVALID_CREDENTIALS, thân giống hệt nhau', async () => {
    await makeUser('BNC_VIEWER', { username: 'bi.vohieu', isActive: false });
    const locked = await makeUser('BNC_VIEWER', { username: 'bi.khoa' });
    await prisma.user.update({ where: { id: locked.id }, data: { lockedUntil: new Date(Date.now() + 10 * 60_000) } });

    const attempts = [
      await login(app, 'chuyenvien.test', WRONG), // sai mật khẩu
      await login(app, 'khong.ton.tai', TEST_PASSWORD), // không tồn tại
      await login(app, 'bi.khoa', TEST_PASSWORD), // đúng mật khẩu nhưng đang khóa
      await login(app, 'bi.vohieu', TEST_PASSWORD), // đúng mật khẩu nhưng bị vô hiệu
      await login(app, 'bi.khoa', WRONG),
      await login(app, 'bi.vohieu', WRONG),
    ];
    const first = attempts[0]!.res;
    expect(first.status).toBe(401);
    expect(first.body).toEqual({ error: { code: 'INVALID_CREDENTIALS', message: 'Tên đăng nhập hoặc mật khẩu không đúng.' } });
    for (const { res, sess } of attempts) {
      expect(res.status).toBe(401);
      expect(res.body).toEqual(first.body);
      expect(res.headers['content-length']).toBe(first.headers['content-length']);
      expect(res.headers['content-type']).toBe(first.headers['content-type']);
      expect(sessionSetCookie(res)).toBeUndefined();
      expect(sess).toBeNull();
    }
    expect(await prisma.session.count()).toBe(0);

    // Lý do thật chỉ nằm trong nhật ký — đúng 1 bản ghi cho mỗi lần thử.
    const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'asc' } });
    expect(logs).toHaveLength(6);
    expect(logs.every((l) => l.action === 'auth.login.failure' && l.actorId === null)).toBe(true);
    expect(logs.map((l) => (l.detail as { reason: string }).reason)).toEqual(['BAD_PASSWORD', 'UNKNOWN_USER', 'LOCKED', 'INACTIVE', 'LOCKED', 'INACTIVE']);
    const dump = JSON.stringify(logs);
    expect(dump).not.toContain(WRONG);
    expect(dump).not.toContain(TEST_PASSWORD);
  });

  it('thân không hợp lệ → 400 VALIDATION_ERROR (không tạo phiên)', async () => {
    const cases: unknown[] = [
      {},
      { username: 'quantri.test' },
      { password: TEST_PASSWORD },
      { username: 'quantri.test', password: '' },
      { username: '', password: TEST_PASSWORD },
      { username: 'quantri.test', password: TEST_PASSWORD, role: 'ADMIN' },
      { username: 'quantri.test', password: 'x'.repeat(257) },
      { username: 'u'.repeat(51), password: TEST_PASSWORD },
      { username: ['quantri.test'], password: TEST_PASSWORD },
      { username: { $ne: null }, password: { $ne: null } },
      { username: 'quantri.test', password: 12345678901234 },
      [],
      'chuoi',
    ];
    for (const body of cases) {
      const res = await call(app, 'POST', '/api/auth/login', { raw: { contentType: 'application/json', payload: JSON.stringify(body) } });
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
      expect(sessionSetCookie(res)).toBeUndefined();
    }
    expect(await prisma.session.count()).toBe(0);
  });

  it('tên đăng nhập được chuẩn hóa (hoa/thường, khoảng trắng) nhưng mật khẩu thì KHÔNG', async () => {
    expect((await login(app, '  QuanTri.TEST ', TEST_PASSWORD)).res.status).toBe(200);
    expect((await login(app, 'quantri.test', ` ${TEST_PASSWORD}`)).res.status).toBe(401);
    expect((await login(app, 'quantri.test', TEST_PASSWORD.toLowerCase())).res.status).toBe(401);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Khóa tài khoản khi nhập sai nhiều lần (LOGIN_MAX_FAILURES=5, LOGIN_LOCK_MINUTES=15)', () => {
  it('4 lần sai chưa khóa; lần sai thứ 5 khóa ~15 phút; khi khóa, mật khẩu ĐÚNG cũng bị từ chối', async () => {
    for (let i = 1; i <= 4; i++) {
      expect((await login(app, 'lanhdao.test', WRONG)).res.status).toBe(401);
      const u = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
      expect(u.failedLoginCount).toBe(i);
      expect(u.lockedUntil).toBeNull();
    }
    const t0 = Date.now();
    expect((await login(app, 'lanhdao.test', WRONG)).res.status).toBe(401);
    const locked = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(locked.lockedUntil).not.toBeNull();
    const ms = locked.lockedUntil!.getTime() - t0;
    expect(ms).toBeGreaterThan(14.5 * 60_000);
    expect(ms).toBeLessThan(15.5 * 60_000);

    const { res, sess } = await login(app, 'lanhdao.test', TEST_PASSWORD);
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('INVALID_CREDENTIALS');
    expect(sess).toBeNull();
    expect(await prisma.session.count({ where: { userId: w.viewer.id } })).toBe(0);
  });

  it('thử tiếp khi đang khóa KHÔNG kéo dài thời gian khóa', async () => {
    for (let i = 0; i < 5; i++) await login(app, 'lanhdao.test', WRONG);
    const before = (await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } })).lockedUntil!;
    for (let i = 0; i < 7; i++) await login(app, 'lanhdao.test', WRONG);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(after.lockedUntil!.getTime()).toBe(before.getTime());
    expect(after.failedLoginCount).toBe(0);
  });

  it('hết thời gian khóa → đăng nhập lại được; đăng nhập thành công xóa bộ đếm và mốc khóa', async () => {
    for (let i = 0; i < 5; i++) await login(app, 'lanhdao.test', WRONG);
    await prisma.user.update({ where: { id: w.viewer.id }, data: { lockedUntil: new Date(Date.now() - 1000) } });
    const { res } = await login(app, 'lanhdao.test', TEST_PASSWORD);
    expect(res.status).toBe(200);
    const u = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(u.lockedUntil).toBeNull();
    expect(u.failedLoginCount).toBe(0);
  });

  it('đăng nhập thành công đặt lại bộ đếm: 4 sai + 1 đúng + 4 sai → chưa khóa', async () => {
    for (let i = 0; i < 4; i++) await login(app, 'lanhdao.test', WRONG);
    expect((await login(app, 'lanhdao.test', TEST_PASSWORD)).res.status).toBe(200);
    for (let i = 0; i < 4; i++) await login(app, 'lanhdao.test', WRONG);
    const u = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(u.lockedUntil).toBeNull();
    expect(u.failedLoginCount).toBe(4);
    expect((await login(app, 'lanhdao.test', TEST_PASSWORD)).res.status).toBe(200);
  });

  it('5 lần sai ĐỒNG THỜI vẫn khóa (bộ đếm tăng nguyên tử)', async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => login(app, 'lanhdao.test', WRONG)));
    expect(results.every((r) => r.res.status === 401)).toBe(true);
    const u = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(u.lockedUntil).not.toBeNull();
    expect(u.lockedUntil!.getTime()).toBeGreaterThan(Date.now());
  });

  it('khóa tài khoản này không ảnh hưởng tài khoản khác', async () => {
    for (let i = 0; i < 5; i++) await login(app, 'lanhdao.test', WRONG);
    expect((await login(app, 'chuyenvien.test', TEST_PASSWORD)).res.status).toBe(200);
  });

  it('quản trị viên mở khóa (POST /users/:id/unlock) → đăng nhập lại được ngay', async () => {
    for (let i = 0; i < 5; i++) await login(app, 'lanhdao.test', WRONG);
    const admin = await sessionFor(w.admin);
    const res = await call(app, 'POST', `/api/users/${w.viewer.id}/unlock`, { sess: admin, body: {} });
    expect(res.status).toBe(200);
    expect((res.body as { data: { isLocked: boolean } }).data.isLocked).toBe(false);
    expect((await login(app, 'lanhdao.test', TEST_PASSWORD)).res.status).toBe(200);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Phiên: kiểm tra, hết hạn, thu hồi', () => {
  it('không có cookie → 401 UNAUTHENTICATED', async () => {
    const res = await call(app, 'GET', '/api/auth/me');
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('UNAUTHENTICATED');
  });

  it.each([
    ['rỗng', ''],
    ['sai độ dài', 'abc'],
    ['đúng định dạng nhưng không tồn tại', 'B'.repeat(43)],
    ['ký tự lạ', `${'C'.repeat(42)}'`],
    ['chuỗi SQL', "' OR '1'='1"],
    ['rất dài', 'D'.repeat(4000)],
  ])('cookie không hợp lệ (%s) → 401 UNAUTHENTICATED', async (_l, value) => {
    const res = await call(app, 'GET', '/api/auth/me', { headers: { Cookie: `bnc_sid=${encodeURIComponent(value)}` } });
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('UNAUTHENTICATED');
  });

  it('giá trị tokenHash lưu trong CSDL KHÔNG dùng làm cookie được (lộ CSDL không chiếm được phiên)', async () => {
    const sess = await sessionFor(w.admin);
    const row = await prisma.session.findUniqueOrThrow({ where: { id: sess.sessionId } });
    for (const candidate of [row.tokenHash, row.tokenHash.slice(0, 43), row.id, row.csrfToken]) {
      const res = await call(app, 'GET', '/api/auth/me', { headers: { Cookie: `bnc_sid=${candidate}` } });
      expect(res.status, candidate).toBe(401);
    }
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(200);
  });

  it('đăng xuất: 204, xóa cookie, thu hồi phiên trong CSDL, cookie cũ không dùng lại được; ghi đúng 1 nhật ký', async () => {
    const { sess } = await login(app, 'chuyenvien.test', TEST_PASSWORD);
    const other = await login(app, 'chuyenvien.test', TEST_PASSWORD);
    await prisma.auditLog.deleteMany();

    const res = await call(app, 'POST', '/api/auth/logout', { sess, body: {} });
    expect(res.status).toBe(204);
    const cleared = sessionSetCookie(res)!;
    expect(cleared).toMatch(/^bnc_sid=;/);
    expect(cleared.toLowerCase()).toContain('expires=thu, 01 jan 1970');

    const row = await prisma.session.findUniqueOrThrow({ where: { tokenHash: sha256(sess!.token) } });
    expect(row.revokedAt).not.toBeNull();

    const me = await call(app, 'GET', '/api/auth/me', { sess });
    expect(me.status).toBe(401);
    expect(errorCode(me)).toBe('UNAUTHENTICATED');
    const write = await call(app, 'POST', '/api/fields', { sess, body: { code: 'SAU_LOGOUT', name: 'x' } });
    expect(write.status).toBe(401);
    expect(await prisma.field.count({ where: { code: 'SAU_LOGOUT' } })).toBe(0);

    // Phiên khác của cùng người dùng không bị ảnh hưởng.
    expect((await call(app, 'GET', '/api/auth/me', { sess: other.sess })).status).toBe(200);

    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'auth.logout', actorId: w.officer.id, entityType: 'Session', entityId: row.id });

    // Đăng xuất lần hai bằng phiên đã thu hồi → 401.
    const again = await call(app, 'POST', '/api/auth/logout', { sess, body: {} });
    expect(again.status).toBe(401);
  });

  it('hết hạn do nhàn rỗi (SESSION_IDLE_MINUTES=30): 29 phút còn hiệu lực, 31 phút → 401', async () => {
    const sess = await sessionFor(w.viewer);
    await prisma.session.update({ where: { id: sess.sessionId }, data: { lastSeenAt: new Date(Date.now() - 29 * 60_000) } });
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(200);

    await prisma.session.update({ where: { id: sess.sessionId }, data: { lastSeenAt: new Date(Date.now() - 31 * 60_000) } });
    const res = await call(app, 'GET', '/api/auth/me', { sess });
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('UNAUTHENTICATED');
    // Phiên hết hạn không được "hồi sinh" bởi chính request đó.
    const again = await call(app, 'GET', '/api/auth/me', { sess });
    expect(again.status).toBe(401);
  });

  it('hoạt động làm mới lastSeenAt (trượt) nhưng KHÔNG kéo dài hạn tuyệt đối', async () => {
    const sess = await sessionFor(w.viewer);
    const before = await prisma.session.findUniqueOrThrow({ where: { id: sess.sessionId } });
    const stale = new Date(Date.now() - 10 * 60_000);
    await prisma.session.update({ where: { id: sess.sessionId }, data: { lastSeenAt: stale } });
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(200);
    const after = await prisma.session.findUniqueOrThrow({ where: { id: sess.sessionId } });
    expect(after.lastSeenAt.getTime()).toBeGreaterThan(Date.now() - 5000);
    expect(after.expiresAt.getTime()).toBe(before.expiresAt.getTime());
  });

  it('hết hạn tuyệt đối (expiresAt) → 401 dù vừa hoạt động', async () => {
    const sess = await sessionFor(w.viewer);
    await prisma.session.update({ where: { id: sess.sessionId }, data: { expiresAt: new Date(Date.now() - 1000), lastSeenAt: new Date() } });
    const res = await call(app, 'GET', '/api/auth/me', { sess });
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('UNAUTHENTICATED');
  });

  it('hạn tuyệt đối của phiên mới = 8 giờ (SESSION_ABSOLUTE_HOURS)', async () => {
    const t0 = Date.now();
    const { sess } = await login(app, 'lanhdao.test', TEST_PASSWORD);
    const row = await prisma.session.findUniqueOrThrow({ where: { tokenHash: sha256(sess!.token) } });
    const ms = row.expiresAt.getTime() - t0;
    expect(ms).toBeGreaterThan(8 * 3_600_000 - 5000);
    expect(ms).toBeLessThan(8 * 3_600_000 + 5000);
  });

  it('phiên bị thu hồi (revokedAt) → 401', async () => {
    const sess = await sessionFor(w.viewer);
    await prisma.session.update({ where: { id: sess.sessionId }, data: { revokedAt: new Date() } });
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(401);
  });

  it('tài khoản bị vô hiệu trực tiếp trong CSDL → request kế tiếp 401 và phiên bị thu hồi (nạp lại người dùng mỗi request)', async () => {
    const sess = await sessionFor(w.officer);
    expect((await call(app, 'GET', '/api/fields', { sess })).status).toBe(200);
    await prisma.user.update({ where: { id: w.officer.id }, data: { isActive: false } });
    const res = await call(app, 'GET', '/api/fields', { sess });
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('UNAUTHENTICATED');
    const row = await prisma.session.findUniqueOrThrow({ where: { id: sess.sessionId } });
    expect(row.revokedAt).not.toBeNull();
    // Kích hoạt lại cũng không khôi phục phiên cũ.
    await prisma.user.update({ where: { id: w.officer.id }, data: { isActive: true } });
    expect((await call(app, 'GET', '/api/fields', { sess })).status).toBe(401);
  });

  it('GET /auth/me phản ánh dữ liệu người dùng hiện tại trong CSDL (không cache)', async () => {
    const sess = await sessionFor(w.viewer);
    await prisma.user.update({ where: { id: w.viewer.id }, data: { fullName: 'Tên Mới Đổi' } });
    const res = await call(app, 'GET', '/api/auth/me', { sess });
    expect((res.body as { data: { user: { fullName: string } } }).data.user.fullName).toBe('Tên Mới Đổi');
    expect((res.body as { data: { csrfToken: string } }).data.csrfToken).toBe(sess.csrf);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Đổi mật khẩu', () => {
  it('thành công: 204, đổi hash, bỏ cờ buộc đổi, thu hồi các phiên KHÁC, giữ phiên hiện tại; ghi đúng 1 nhật ký không chứa mật khẩu', async () => {
    const u = await makeUser('BNC_OFFICER', { username: 'doi.matkhau', mustChangePassword: true });
    const current = (await login(app, 'doi.matkhau', TEST_PASSWORD)).sess!;
    const other1 = (await login(app, 'doi.matkhau', TEST_PASSWORD)).sess!;
    const other2 = await sessionFor(u);
    const before = await prisma.user.findUniqueOrThrow({ where: { id: u.id } });
    await prisma.auditLog.deleteMany();

    const res = await call(app, 'POST', '/api/auth/change-password', { sess: current, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 } });
    expect(res.status).toBe(204);
    expect(res.text).toBe('');

    const after = await prisma.user.findUniqueOrThrow({ where: { id: u.id } });
    expect(after.passwordHash).not.toBe(before.passwordHash);
    expect(after.passwordHash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(after.passwordHash).not.toContain(TEST_PASSWORD_2);
    expect(after.mustChangePassword).toBe(false);

    expect((await call(app, 'GET', '/api/auth/me', { sess: current })).status).toBe(200);
    expect((await call(app, 'GET', '/api/auth/me', { sess: other1 })).status).toBe(401);
    expect((await call(app, 'GET', '/api/auth/me', { sess: other2 })).status).toBe(401);
    expect(await prisma.session.count({ where: { userId: u.id, revokedAt: null } })).toBe(1);

    expect((await login(app, 'doi.matkhau', TEST_PASSWORD)).res.status).toBe(401);
    expect((await login(app, 'doi.matkhau', TEST_PASSWORD_2)).res.status).toBe(200);

    const logs = await prisma.auditLog.findMany({ where: { action: 'auth.password.change' } });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ actorId: u.id, entityType: 'User', entityId: u.id });
    const dump = JSON.stringify(await prisma.auditLog.findMany());
    expect(dump).not.toContain(TEST_PASSWORD);
    expect(dump).not.toContain(TEST_PASSWORD_2);
    expect(dump).not.toContain('argon2');
  });

  it('sai mật khẩu hiện tại → 400 VALIDATION_ERROR (path currentPassword), hash không đổi, tính vào bộ đếm khóa (mục 13.8)', async () => {
    const sess = await sessionFor(w.viewer);
    const before = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    const res = await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword: WRONG, newPassword: TEST_PASSWORD_2 } });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect((res.body as { error: { details: Array<{ path: string }> } }).error.details.map((d) => d.path)).toEqual(['currentPassword']);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(after.passwordHash).toBe(before.passwordHash);
    expect(after.failedLoginCount).toBe(1);
    expect((await login(app, 'lanhdao.test', TEST_PASSWORD)).res.status).toBe(200);
  });

  it.each([
    ['ngắn hơn 12 ký tự', 'Ngan#2026aB'],
    ['thiếu chữ hoa', 'khong-co-hoa#2026'],
    ['thiếu chữ thường', 'KHONG-CO-THUONG#2026'],
    ['thiếu chữ số', 'Khong-Co-So#abcdef'],
    ['thiếu ký tự đặc biệt', 'KhongCoDacBiet2026'],
    ['chứa tên đăng nhập', 'Xx#2026-lanhdao.test'],
    ['chứa tên đăng nhập (khác hoa thường)', 'Xx#2026-LanhDao.Test'],
    ['trùng mật khẩu hiện tại', TEST_PASSWORD],
    ['dài hơn 128 ký tự', `Aa1#${'x'.repeat(126)}`],
    ['chứa ký tự điều khiển', 'Hop-Le#2026\u0007abc'],
  ])('mật khẩu mới không đạt chính sách (%s) → 400 VALIDATION_ERROR path newPassword, hash không đổi', async (_l, newPassword) => {
    const sess = await sessionFor(w.viewer);
    const before = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    const res = await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword: TEST_PASSWORD, newPassword } });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    const paths = (res.body as { error: { details: Array<{ path: string }> } }).error.details.map((d) => d.path);
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.every((p) => p === 'newPassword')).toBe(true);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(after.passwordHash).toBe(before.passwordHash);
    expect(res.text).not.toContain(newPassword);
  });

  it('thân có khóa lạ (userId của người khác) → 400, không đổi mật khẩu của ai', async () => {
    const sess = await sessionFor(w.viewer);
    const res = await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2, userId: w.admin.id } });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect((await login(app, 'quantri.test', TEST_PASSWORD)).res.status).toBe(200);
    expect((await login(app, 'lanhdao.test', TEST_PASSWORD)).res.status).toBe(200);
  });

  /**
   * SEC-003 (kiểm toán lần 1): sau 5 lần sai, tài khoản được đánh dấu khóa nhưng endpoint đổi mật khẩu vẫn tiếp tục
   * nhận và xác minh mật khẩu → khóa không chặn được việc dò bằng phiên bị đánh cắp.
   * ĐÃ SỬA ở lần 2 theo quyết định 13.15 (từ chối khi đang khóa + thu hồi mọi phiên khi lần sai kích hoạt khóa).
   * Đây là test HỒI QUY (đã xanh); khẳng định cũ được giữ nguyên và bổ sung khẳng định theo 13.15.
   * Bộ test đầy đủ cho 13.15: tests/integration/change-password-lockout.test.ts.
   * Phần dò bằng loạt yêu cầu SONG SONG (SEC-005) đã sửa ở lần 3 theo quyết định 26: tests/security/lockout-race.test.ts,
   * tests/security/lockout-reservation.test.ts.
   */
  it('[SEC-003 — đã sửa, hồi quy 13.15] khi tài khoản đã bị khóa do nhập sai mật khẩu hiện tại, endpoint đổi mật khẩu ngừng xác minh mật khẩu', async () => {
    const sess = await sessionFor(w.viewer);
    const before = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    for (let i = 0; i < 5; i++) {
      const r = await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword: `${WRONG}${i}`, newPassword: TEST_PASSWORD_2 } });
      expect(r.status).toBe(400);
    }
    const locked = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    // Điều kiện tiền đề: bộ đếm đã kích hoạt khóa.
    expect(locked.lockedUntil).not.toBeNull();
    expect(locked.lockedUntil!.getTime()).toBeGreaterThan(Date.now());

    // Lần thử thứ 6 (kẻ tấn công đoán trúng) trong khi tài khoản ĐANG khóa: không được thành công.
    const res = await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 } });
    expect(res.status, 'đổi mật khẩu vẫn thành công dù tài khoản đang bị khóa').not.toBe(204);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(after.passwordHash).toBe(before.passwordHash);

    // 13.15: phiên dùng để dò đã bị thu hồi → 401 và cookie bị xóa.
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('UNAUTHENTICATED');
    expect(await prisma.session.count({ where: { userId: w.viewer.id, revokedAt: null } })).toBe(0);
    // 13.15: kể cả với một phiên khác còn hiệu lực, khi đang khóa thì bị từ chối ngay tại currentPassword.
    const other = await sessionFor(w.viewer);
    const again = await call(app, 'POST', '/api/auth/change-password', { sess: other, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 } });
    expect(again.status).toBe(400);
    expect((again.body as { error: { details: Array<{ path: string; message: string }> } }).error.details).toEqual([
      { path: 'currentPassword', message: 'Tài khoản đang tạm khóa do nhập sai mật khẩu nhiều lần. Vui lòng thử lại sau.' },
    ]);
    const final = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    expect(final.passwordHash).toBe(before.passwordHash);
    expect(final.lockedUntil).toEqual(locked.lockedUntil);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Quản trị tài khoản: mật khẩu tạm và thu hồi phiên', () => {
  it('tạo người dùng: mật khẩu tạm đạt chính sách, chỉ trả một lần, CSDL chỉ lưu argon2id, buộc đổi mật khẩu', async () => {
    const admin = await sessionFor(w.admin);
    const res = await call(app, 'POST', '/api/users', { sess: admin, body: { username: 'Can.Bo.Moi', fullName: 'Cán bộ mới', role: 'UNIT_USER', unitId: w.unitB.id } });
    expect(res.status).toBe(201);
    const data = (res.body as { data: { user: Record<string, unknown>; temporaryPassword: string } }).data;
    expect(Object.keys(data).sort()).toEqual(['temporaryPassword', 'user']);
    expect(data.user.username).toBe('can.bo.moi');
    expect(data.user.mustChangePassword).toBe(true);
    expect(validatePasswordPolicy(data.temporaryPassword, { username: 'can.bo.moi' })).toEqual([]);
    expect(data.temporaryPassword.length).toBeGreaterThanOrEqual(16);
    // DTO người dùng đúng hợp đồng mục 7.2 — không có trường mật khẩu/hash/bộ đếm khóa.
    expect(Object.keys(data.user).sort()).toEqual(['createdAt', 'email', 'fullName', 'id', 'isActive', 'isLocked', 'lastLoginAt', 'mustChangePassword', 'phone', 'position', 'role', 'unit', 'username']);

    const row = await prisma.user.findUniqueOrThrow({ where: { username: 'can.bo.moi' } });
    expect(row.passwordHash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(row.passwordHash).not.toContain(data.temporaryPassword);
    expect(row.mustChangePassword).toBe(true);

    // Không endpoint đọc nào trả lại mật khẩu tạm / hash.
    const get = await call(app, 'GET', `/api/users/${row.id}`, { sess: admin });
    expect(get.text).not.toContain(data.temporaryPassword);
    expect(get.text).not.toContain('argon2');
    const list = await call(app, 'GET', '/api/users?pageSize=100', { sess: admin });
    expect(list.text).not.toContain(data.temporaryPassword);
    expect(list.text).not.toContain('argon2');
    expect(list.text.toLowerCase()).not.toContain('passwordhash');
    const audit = await call(app, 'GET', '/api/audit-logs?pageSize=100', { sess: admin });
    expect(audit.status).toBe(200);
    expect(audit.text).not.toContain(data.temporaryPassword);
    expect(JSON.stringify(await prisma.auditLog.findMany())).not.toContain(data.temporaryPassword);

    // Đăng nhập bằng mật khẩu tạm: được, nhưng bị buộc đổi mật khẩu.
    const { res: lr, sess } = await login(app, 'can.bo.moi', data.temporaryPassword);
    expect(lr.status).toBe(200);
    const blocked = await call(app, 'GET', '/api/reports', { sess });
    expect(blocked.status).toBe(403);
    expect(errorCode(blocked)).toBe('PASSWORD_CHANGE_REQUIRED');
  });

  it('hai mật khẩu tạm liên tiếp khác nhau (sinh ngẫu nhiên, không cố định)', async () => {
    const admin = await sessionFor(w.admin);
    const seen = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const res = await call(app, 'POST', `/api/users/${w.viewer.id}/reset-password`, { sess: admin, body: {} });
      expect(res.status).toBe(200);
      seen.add((res.body as { data: { temporaryPassword: string } }).data.temporaryPassword);
    }
    expect(seen.size).toBe(5);
  });

  it('đặt lại mật khẩu: thu hồi MỌI phiên, buộc đổi, mở khóa; mật khẩu cũ hết hiệu lực; ghi đúng 1 nhật ký', async () => {
    const admin = await sessionFor(w.admin);
    const s1 = await sessionFor(w.officer);
    const s2 = (await login(app, 'chuyenvien.test', TEST_PASSWORD)).sess!;
    await prisma.user.update({ where: { id: w.officer.id }, data: { lockedUntil: new Date(Date.now() + 600_000), failedLoginCount: 3 } });
    await prisma.auditLog.deleteMany();

    const res = await call(app, 'POST', `/api/users/${w.officer.id}/reset-password`, { sess: admin, body: {} });
    expect(res.status).toBe(200);
    const data = (res.body as { data: Record<string, string> }).data;
    expect(Object.keys(data)).toEqual(['temporaryPassword']);
    const temp = data.temporaryPassword!;
    expect(validatePasswordPolicy(temp, { username: 'chuyenvien.test' })).toEqual([]);

    expect((await call(app, 'GET', '/api/auth/me', { sess: s1 })).status).toBe(401);
    expect((await call(app, 'GET', '/api/auth/me', { sess: s2 })).status).toBe(401);
    expect(await prisma.session.count({ where: { userId: w.officer.id, revokedAt: null } })).toBe(0);

    const u = await prisma.user.findUniqueOrThrow({ where: { id: w.officer.id } });
    expect(u.mustChangePassword).toBe(true);
    expect(u.lockedUntil).toBeNull();
    expect(u.failedLoginCount).toBe(0);

    expect((await login(app, 'chuyenvien.test', TEST_PASSWORD)).res.status).toBe(401);
    expect((await login(app, 'chuyenvien.test', temp)).res.status).toBe(200);

    const logs = await prisma.auditLog.findMany({ where: { action: 'user.reset_password' } });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ actorId: w.admin.id, entityType: 'User', entityId: w.officer.id });
    expect(JSON.stringify(await prisma.auditLog.findMany())).not.toContain(temp);
    // Phiên của quản trị viên không bị ảnh hưởng.
    expect((await call(app, 'GET', '/api/auth/me', { sess: admin })).status).toBe(200);
  });

  it('vô hiệu hóa tài khoản → thu hồi mọi phiên; đăng nhập bị từ chối', async () => {
    const admin = await sessionFor(w.admin);
    const s = await sessionFor(w.userA);
    const res = await call(app, 'PATCH', `/api/users/${w.userA.id}`, { sess: admin, body: { isActive: false } });
    expect(res.status).toBe(200);
    expect((await call(app, 'GET', '/api/reports', { sess: s })).status).toBe(401);
    expect(await prisma.session.count({ where: { userId: w.userA.id, revokedAt: null } })).toBe(0);
    expect((await login(app, 'donvi.a', TEST_PASSWORD)).res.status).toBe(401);
  });

  it('đổi vai trò → thu hồi mọi phiên của người đó', async () => {
    const admin = await sessionFor(w.admin);
    const s = await sessionFor(w.viewer);
    const res = await call(app, 'PATCH', `/api/users/${w.viewer.id}`, { sess: admin, body: { role: 'BNC_OFFICER' } });
    expect(res.status).toBe(200);
    expect((await call(app, 'GET', '/api/auth/me', { sess: s })).status).toBe(401);
    expect(await prisma.session.count({ where: { userId: w.viewer.id, revokedAt: null } })).toBe(0);
  });

  it('đổi đơn vị → thu hồi mọi phiên của người đó', async () => {
    const admin = await sessionFor(w.admin);
    const s = await sessionFor(w.userA);
    const res = await call(app, 'PATCH', `/api/users/${w.userA.id}`, { sess: admin, body: { unitId: w.unitB.id } });
    expect(res.status).toBe(200);
    expect((await call(app, 'GET', '/api/auth/me', { sess: s })).status).toBe(401);
  });

  it('chỉ đổi họ tên → KHÔNG thu hồi phiên', async () => {
    const admin = await sessionFor(w.admin);
    const s = await sessionFor(w.viewer);
    const res = await call(app, 'PATCH', `/api/users/${w.viewer.id}`, { sess: admin, body: { fullName: 'Họ Tên Khác' } });
    expect(res.status).toBe(200);
    expect((await call(app, 'GET', '/api/auth/me', { sess: s })).status).toBe(200);
  });

  it('không tự vô hiệu hóa / tự hạ quyền chính mình', async () => {
    const admin = await sessionFor(w.admin);
    const a = await call(app, 'PATCH', `/api/users/${w.admin.id}`, { sess: admin, body: { isActive: false } });
    expect(a.status).toBe(400);
    expect(errorCode(a)).toBe('VALIDATION_ERROR');
    const b = await call(app, 'PATCH', `/api/users/${w.admin.id}`, { sess: admin, body: { role: 'BNC_VIEWER' } });
    expect(b.status).toBe(400);
    expect(errorCode(b)).toBe('VALIDATION_ERROR');
    const u = await prisma.user.findUniqueOrThrow({ where: { id: w.admin.id } });
    expect(u).toMatchObject({ isActive: true, role: 'ADMIN' });
    expect((await call(app, 'GET', '/api/auth/me', { sess: admin })).status).toBe(200);
  });

  it('hai quản trị viên vô hiệu hóa lẫn nhau ĐỒNG THỜI → luôn còn ít nhất một ADMIN hoạt động', async () => {
    await prisma.user.update({ where: { id: w.admin.id }, data: { isActive: false } });
    const x = await makeUser('ADMIN', { username: 'admin.x' });
    const y = await makeUser('ADMIN', { username: 'admin.y' });
    const sx = await sessionFor(x);
    const sy = await sessionFor(y);
    const [rx, ry] = await Promise.all([
      call(app, 'PATCH', `/api/users/${y.id}`, { sess: sx, body: { isActive: false } }),
      call(app, 'PATCH', `/api/users/${x.id}`, { sess: sy, body: { isActive: false } }),
    ]);
    const statuses = [rx.status, ry.status].sort();
    expect(statuses[0]).toBe(200);
    expect([401, 409]).toContain(statuses[1]);
    expect(await prisma.user.count({ where: { role: 'ADMIN', isActive: true } })).toBe(1);
  });

  it('không tạo được tài khoản đơn vị thiếu đơn vị / tài khoản Ban gắn đơn vị / đơn vị ngừng hoạt động', async () => {
    const admin = await sessionFor(w.admin);
    const before = await prisma.user.count();
    await prisma.unit.update({ where: { id: w.unitC.id }, data: { isActive: false } });
    const cases = [
      { username: 'thieu.donvi', fullName: 'x', role: 'UNIT_USER' },
      { username: 'thua.donvi', fullName: 'x', role: 'BNC_OFFICER', unitId: w.unitA.id },
      { username: 'donvi.tat', fullName: 'x', role: 'UNIT_USER', unitId: w.unitC.id },
      { username: 'vai.tro.la', fullName: 'x', role: 'SUPERADMIN' },
      { username: 'ab', fullName: 'x', role: 'BNC_VIEWER' },
      { username: 'có dấu', fullName: 'x', role: 'BNC_VIEWER' },
    ];
    for (const body of cases) {
      const res = await call(app, 'POST', '/api/users', { sess: admin, body });
      expect(res.status, body.username).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await prisma.user.count()).toBe(before);
  });

  it('trùng tên đăng nhập → 409 CONFLICT, không tạo bản ghi', async () => {
    const admin = await sessionFor(w.admin);
    const before = await prisma.user.count();
    const res = await call(app, 'POST', '/api/users', { sess: admin, body: { username: 'QUANTRI.test', fullName: 'Trùng', role: 'ADMIN' } });
    expect(res.status).toBe(409);
    expect(errorCode(res)).toBe('CONFLICT');
    expect(await prisma.user.count()).toBe(before);
  });
});
