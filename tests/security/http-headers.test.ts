/**
 * NHÓM 10 — HEADER HTTP, 404, PHỤC VỤ SPA, GIỚI HẠN TẦN SUẤT (ARCHITECTURE.md mục 8.4, 8.8, 8.9, 7.1).
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import type { Response } from 'supertest';
import { TEST_PASSWORD, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { NO_STATIC, call, errorCode, login, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sAdmin: Sess;
let sA: Sess;
let staticRoot: string;
let staticDir: string;

/** CSP đúng từng chỉ thị theo mục 8.8 (style-src được phép thêm 'unsafe-inline' nếu thực sự cần). */
const CSP_SPEC: Record<string, string[]> = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  'style-src': ["'self'"],
  'img-src': ["'self'", 'data:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
};

function parseCsp(header: string | undefined): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const part of (header ?? '').split(';')) {
    const [name, ...values] = part.trim().split(/\s+/);
    if (name) out[name] = values;
  }
  return out;
}

function expectSecurityHeaders(res: Response, label: string): void {
  const csp = parseCsp(res.headers['content-security-policy'] as string | undefined);
  expect(Object.keys(csp).sort(), `${label}: tập chỉ thị CSP`).toEqual(Object.keys(CSP_SPEC).sort());
  for (const [name, values] of Object.entries(CSP_SPEC)) {
    if (name === 'style-src') {
      expect(csp[name]!.filter((v) => v !== "'unsafe-inline'").sort(), `${label}: ${name}`).toEqual(values);
    } else {
      expect([...csp[name]!].sort(), `${label}: ${name}`).toEqual([...values].sort());
    }
  }
  // Tuyệt đối không nới lỏng script.
  for (const forbidden of ["'unsafe-inline'", "'unsafe-eval'", '*', 'data:', 'blob:', 'http:', 'https:']) {
    expect(csp['script-src'], `${label}: script-src`).not.toContain(forbidden);
    expect(csp['default-src'], `${label}: default-src`).not.toContain(forbidden);
  }
  expect(res.headers['content-security-policy-report-only'], label).toBeUndefined();
  expect(res.headers['x-content-type-options'], label).toBe('nosniff');
  expect(res.headers['referrer-policy'], label).toBe('no-referrer');
  expect(res.headers['x-frame-options'], label).toBe('DENY');
  expect(res.headers['x-powered-by'], label).toBeUndefined();
  expect(res.headers['server'], label).toBeUndefined();
  // Không bật CORS.
  expect(res.headers['access-control-allow-origin'], label).toBeUndefined();
  expect(res.headers['access-control-allow-credentials'], label).toBeUndefined();
}

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);
  sA = await sessionFor(w.userA);
  // Thư mục SPA giả nằm NGOÀI dự án; có tệp "bí mật" ở thư mục cha và dotfile bên trong để thử path traversal.
  staticRoot = mkdtempSync(path.join(os.tmpdir(), 'bnc-static-'));
  staticDir = path.join(staticRoot, 'client');
  mkdirSync(path.join(staticDir, 'assets'), { recursive: true });
  writeFileSync(path.join(staticDir, 'index.html'), '<!doctype html><html><head><title>SPA_INDEX_MARKER</title></head><body><div id="root"></div></body></html>');
  writeFileSync(path.join(staticDir, 'assets', 'app-abc123.js'), 'console.log("ASSET_MARKER")');
  writeFileSync(path.join(staticDir, 'favicon.ico'), 'ICON');
  writeFileSync(path.join(staticDir, '.env'), 'DOTFILE_SECRET_MARKER=1');
  writeFileSync(path.join(staticRoot, 'secret.txt'), 'OUTSIDE_SECRET_MARKER');
});

afterAll(() => {
  if (staticRoot) rmSync(staticRoot, { recursive: true, force: true });
});

// ---------------------------------------------------------------------------------------------
describe('Header bảo mật trên mọi loại phản hồi', () => {
  it('có đủ CSP (đúng từng chỉ thị), nosniff, Referrer-Policy, X-Frame-Options; không X-Powered-By; không CORS', async () => {
    const evil = { Origin: 'https://evil.example' };
    const cases: Array<[string, Response]> = [
      ['200 healthz', await call(app, 'GET', '/api/healthz', { headers: evil })],
      ['200 API', await call(app, 'GET', '/api/auth/me', { sess: sAdmin, headers: evil })],
      ['401', await call(app, 'GET', '/api/users', { headers: evil })],
      ['403', await call(app, 'GET', '/api/users', { sess: sA, headers: evil })],
      ['404 API', await call(app, 'GET', '/api/khong-co-duong-dan', { sess: sAdmin, headers: evil })],
      ['400', await call(app, 'GET', '/api/users?page=0', { sess: sAdmin, headers: evil })],
      ['403 CSRF', await call(app, 'POST', '/api/fields', { sess: sAdmin, csrf: false, body: { code: 'H1', name: 'x' } })],
      ['401 login', (await login(app, 'khong.co', TEST_PASSWORD)).res],
      ['200 login', (await login(app, 'quantri.test', TEST_PASSWORD)).res],
      ['404 ngoài /api', await call(app, 'GET', '/khong-co', { headers: evil })],
      ['OPTIONS preflight', await request(app).options('/api/users').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'POST').set('Access-Control-Request-Headers', 'x-csrf-token')],
    ];
    for (const [label, res] of cases) expectSecurityHeaders(res, label);
  });

  it('mọi phản hồi /api/* có Cache-Control: no-store (kể cả lỗi)', async () => {
    const cases: Response[] = [
      await call(app, 'GET', '/api/healthz'),
      await call(app, 'GET', '/api/auth/me', { sess: sAdmin }),
      await call(app, 'GET', '/api/users?pageSize=1', { sess: sAdmin }),
      await call(app, 'GET', '/api/users'),
      await call(app, 'GET', '/api/users', { sess: sA }),
      await call(app, 'GET', '/api/khong-co', { sess: sAdmin }),
      await call(app, 'GET', '/api/users?page=0', { sess: sAdmin }),
      (await login(app, 'khong.co', TEST_PASSWORD)).res,
      (await login(app, 'quantri.test', TEST_PASSWORD)).res,
      await call(app, 'POST', '/api/auth/logout', { sess: await sessionFor(w.viewer), body: {} }),
    ];
    for (const res of cases) expect(res.headers['cache-control'], `${res.status} ${(res as unknown as { req: { path: string } }).req.path}`).toBe('no-store');
  });

  it('không production → không có HSTS (HSTS chỉ bật ở production — kiểm tra ở auth-session.test.ts)', async () => {
    const res = await call(app, 'GET', '/api/healthz');
    expect(res.headers['strict-transport-security']).toBeUndefined();
  });

  it('production: HSTS max-age ≥ 1 năm, includeSubDomains, trên cả phản hồi lỗi', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    try {
      vi.resetModules();
      const { createApp } = await import('@/api/app');
      const prod = createApp({ logging: false, staticDir: NO_STATIC });
      for (const url of ['/api/healthz', '/api/users', '/api/khong-co', '/khong-co']) {
        const res = await request(prod).get(url);
        const hsts = res.headers['strict-transport-security'] as string;
        expect(hsts, url).toBeDefined();
        expect(Number(/max-age=(\d+)/.exec(hsts)?.[1])).toBeGreaterThanOrEqual(31_536_000);
        expect(hsts.toLowerCase()).toContain('includesubdomains');
      }
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it('healthz không lộ thông tin phiên bản/môi trường', async () => {
    const res = await call(app, 'GET', '/api/healthz');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

// ---------------------------------------------------------------------------------------------
describe('404 và định dạng lỗi', () => {
  it('/api không khớp route → 404 JSON đúng định dạng (mọi method, có/không đăng nhập)', async () => {
    const authed = await call(app, 'GET', '/api/khong-co', { sess: sAdmin });
    expect(authed.status).toBe(404);
    expect(authed.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(authed.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Không tìm thấy đường dẫn.' } });
    const anonGet = await call(app, 'GET', '/api/khong-co');
    expect(anonGet.status).toBe(404);
    expect(errorCode(anonGet)).toBe('NOT_FOUND');
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      const res = await call(app, method, '/api/khong-co', { sess: sAdmin, body: {} });
      expect(res.status, method).toBe(404);
      expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
      expect(errorCode(res)).toBe('NOT_FOUND');
    }
  });

  it('ngoài /api (không có SPA) → 404 văn bản thuần, không phải trang lỗi mặc định của Express', async () => {
    const res = await call(app, 'GET', '/khong-co-trang-nay');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
    expect(res.text).toBe('Không tìm thấy.');
    expect(res.text).not.toContain('Cannot GET');
  });

  it('mọi lỗi nghiệp vụ dùng chung một định dạng { error: { code, message[, details] } }, thông báo tiếng Việt, không có stack', async () => {
    const responses: Response[] = [
      await call(app, 'GET', '/api/users?page=0', { sess: sAdmin }), // 400
      await call(app, 'GET', '/api/users'), // 401
      await call(app, 'GET', '/api/users', { sess: sA }), // 403
      await call(app, 'GET', '/api/users/khong-ton-tai', { sess: sAdmin }), // 404
      await call(app, 'POST', '/api/users', { sess: sAdmin, body: { username: 'quantri.test', fullName: 'x', role: 'ADMIN' } }), // 409
      (await login(app, 'khong.co', TEST_PASSWORD)).res, // 401
    ];
    expect(responses.map((r) => r.status)).toEqual([400, 401, 403, 404, 409, 401]);
    for (const res of responses) {
      const body = res.body as { error: Record<string, unknown> };
      expect(Object.keys(res.body as object)).toEqual(['error']);
      expect(Object.keys(body.error).every((k) => ['code', 'message', 'details'].includes(k))).toBe(true);
      expect(typeof body.error.code).toBe('string');
      expect(String(body.error.message)).toMatch(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i);
      expect(res.text).not.toMatch(/\bat .+:\d+:\d+|node_modules|\.ts:\d+|prisma\.|Prisma|stack/);
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('Phục vụ SPA tĩnh', () => {
  const spa = () => makeApp({ staticDir });

  it('đường dẫn client → index.html (no-cache) kèm đủ header bảo mật; tài nguyên /assets cache dài hạn', async () => {
    const a = spa();
    for (const url of ['/', '/dang-nhap', '/bao-cao/abc123', '/quan-tri/nguoi-dung?page=2']) {
      const res = await request(a).get(url);
      expect(res.status, url).toBe(200);
      expect(res.headers['content-type']).toMatch(/^text\/html/);
      expect(res.text).toContain('SPA_INDEX_MARKER');
      expect(res.headers['cache-control']).toBe('no-cache');
      expectSecurityHeaders(res, `SPA ${url}`);
    }
    const asset = await request(a).get('/assets/app-abc123.js');
    expect(asset.status).toBe(200);
    expect(asset.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(asset.headers['x-content-type-options']).toBe('nosniff');
    expect(asset.headers['content-type']).toMatch(/javascript/);
  });

  it('/api không khớp route vẫn trả 404 JSON (KHÔNG rơi vào index.html) khi SPA được gắn', async () => {
    const a = spa();
    for (const url of ['/api/khong-co', '/api', '/api/', '/api/users/x/y/z']) {
      const res = await call(a, 'GET', url, { sess: sAdmin });
      expect(res.status, url).toBe(404);
      expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
      expect(errorCode(res)).toBe('NOT_FOUND');
      expect(res.text).not.toContain('SPA_INDEX_MARKER');
      expect(res.headers['cache-control']).toBe('no-store');
    }
    // API thật vẫn hoạt động bình thường khi có SPA.
    expect((await call(a, 'GET', '/api/auth/me', { sess: sAdmin })).status).toBe(200);
    expect((await call(a, 'GET', '/api/users')).status).toBe(401);
  });

  it('tệp tĩnh không tồn tại (có đuôi) → 404, không trả index.html; POST tới đường dẫn client → 404', async () => {
    const a = spa();
    const missing = await request(a).get('/assets/khong-co.js');
    expect(missing.status).toBe(404);
    expect(missing.text).not.toContain('SPA_INDEX_MARKER');
    const post = await request(a).post('/dang-nhap').send('x=1');
    expect(post.status).toBe(404);
    expect(post.text).not.toContain('SPA_INDEX_MARKER');
  });

  it.each([
    ['/../secret.txt'],
    ['/..%2fsecret.txt'],
    ['/%2e%2e/secret.txt'],
    ['/%2e%2e%2fsecret.txt'],
    ['/assets/../../secret.txt'],
    ['/assets/..%2f..%2fsecret.txt'],
    ['/assets/%2e%2e/%2e%2e/secret.txt'],
    ['/..%5csecret.txt'],
    ['/assets/..%5c..%5csecret.txt'],
    ['//secret.txt'],
    ['/assets/....//....//secret.txt'],
    ['/%00/../secret.txt'],
    ['/assets/app-abc123.js%00.txt'],
  ])('path traversal %s không đọc được tệp ngoài thư mục SPA', async (url) => {
    const res = await request(spa()).get(url);
    expect(res.text ?? '', url).not.toContain('OUTSIDE_SECRET_MARKER');
    expect(res.status === 200 ? res.text : '').not.toContain('OUTSIDE_SECRET_MARKER');
    expect(res.status).toBeLessThan(500);
  });

  it('dotfile trong thư mục SPA (.env) không được phục vụ', async () => {
    const a = spa();
    for (const url of ['/.env', '/.env.', '/%2eenv', '/./.env']) {
      const res = await request(a).get(url);
      expect(res.text ?? '', url).not.toContain('DOTFILE_SECRET_MARKER');
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('Giới hạn tần suất (rate limit)', () => {
  it('đăng nhập: quá ngưỡng lần SAI theo IP → 429 RATE_LIMITED đúng định dạng; mật khẩu đúng cũng bị chặn', async () => {
    const limited = makeApp({ rateLimit: { login: { limit: 3, windowMs: 60_000 }, general: { limit: 1_000_000 } } });
    for (let i = 0; i < 3; i++) {
      const { res } = await login(limited, `khong.co.${i}`, TEST_PASSWORD);
      expect(res.status).toBe(401);
    }
    const sessionsBefore = await prisma.session.count();
    const blocked = await login(limited, 'khong.co.x', TEST_PASSWORD);
    expect(blocked.res.status).toBe(429);
    expect(blocked.res.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(blocked.res.body).toEqual({ error: { code: 'RATE_LIMITED', message: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau.' } });
    expect(blocked.res.headers['cache-control']).toBe('no-store');
    expect(blocked.res.headers['ratelimit']).toBeDefined();
    expectSecurityHeaders(blocked.res, '429');
    // Đã vượt ngưỡng: kể cả thông tin đúng cũng không được xử lý (không tạo phiên).
    const correct = await login(limited, 'quantri.test', TEST_PASSWORD);
    expect(correct.res.status).toBe(429);
    expect(await prisma.session.count()).toBe(sessionsBefore);
    // Các API khác không bị ảnh hưởng bởi ngưỡng đăng nhập.
    expect((await call(limited, 'GET', '/api/auth/me', { sess: sAdmin })).status).toBe(200);
  });

  it('đăng nhập THÀNH CÔNG không tính vào ngưỡng', async () => {
    const limited = makeApp({ rateLimit: { login: { limit: 2, windowMs: 60_000 }, general: { limit: 1_000_000 } } });
    for (let i = 0; i < 6; i++) expect((await login(limited, 'chuyenvien.test', TEST_PASSWORD)).res.status).toBe(200);
    expect((await login(limited, 'chuyenvien.test', 'Sai-Mat-Khau#2026aB')).res.status).toBe(401);
  });

  it('request không hợp lệ (400/403) tới /auth/login cũng bị tính → không dùng để né ngưỡng', async () => {
    const limited = makeApp({ rateLimit: { login: { limit: 3, windowMs: 60_000 }, general: { limit: 1_000_000 } } });
    const invalid = await call(limited, 'POST', '/api/auth/login', { body: {} });
    expect(invalid.status).toBe(400);
    const badOrigin = await login(limited, 'quantri.test', TEST_PASSWORD, { Origin: 'https://evil.example' });
    expect(badOrigin.res.status).toBe(403);
    expect(errorCode(badOrigin.res)).toBe('CSRF_INVALID');
    expect((await login(limited, 'khong.co', TEST_PASSWORD)).res.status).toBe(401);
    expect((await login(limited, 'quantri.test', TEST_PASSWORD)).res.status).toBe(429);
  });

  it('request sai Content-Type bị từ chối TRƯỚC bộ đếm đăng nhập nhưng không hề kiểm tra mật khẩu (không dùng để dò được)', async () => {
    const limited = makeApp({ rateLimit: { login: { limit: 2, windowMs: 60_000 }, general: { limit: 1_000_000 } } });
    const before = await prisma.user.findUniqueOrThrow({ where: { id: w.admin.id } });
    const auditBefore = await prisma.auditLog.count();
    const sessionsBefore = await prisma.session.count();
    for (let i = 0; i < 5; i++) {
      const res = await call(limited, 'POST', '/api/auth/login', { raw: { contentType: 'text/plain', payload: JSON.stringify({ username: 'quantri.test', password: 'Sai-Mat-Khau#2026aB' }) } });
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(res.headers['set-cookie']).toBeUndefined();
    }
    const after = await prisma.user.findUniqueOrThrow({ where: { id: w.admin.id } });
    expect(after.failedLoginCount).toBe(before.failedLoginCount);
    expect(after.lockedUntil).toEqual(before.lockedUntil);
    expect(await prisma.auditLog.count()).toBe(auditBefore);
    expect(await prisma.session.count()).toBe(sessionsBefore);
  });

  it('TRUST_PROXY=0: giả mạo X-Forwarded-For / X-Real-IP / Forwarded KHÔNG né được ngưỡng', async () => {
    const limited = makeApp({ rateLimit: { login: { limit: 3, windowMs: 60_000 }, general: { limit: 1_000_000 } } });
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const { res } = await login(limited, 'khong.co', TEST_PASSWORD, { 'X-Forwarded-For': `198.51.100.${i + 1}`, 'X-Real-IP': `198.51.100.${i + 1}`, Forwarded: `for=198.51.100.${i + 1}`, 'X-Client-IP': `198.51.100.${i + 1}` });
      statuses.push(res.status);
    }
    expect(statuses).toEqual([401, 401, 401, 429, 429, 429]);
    // IP ghi vào nhật ký là IP kết nối thật, không phải giá trị giả mạo.
    const logs = await prisma.auditLog.findMany({ where: { action: 'auth.login.failure', actorUsername: 'khong.co' } });
    expect(logs.length).toBeGreaterThan(0);
    expect(logs.every((l) => !String(l.ip).startsWith('198.51.100.'))).toBe(true);
  });

  it('TRUST_PROXY=1 (sau đúng 1 reverse proxy): chỉ tin địa chỉ do proxy ghi (phải nhất); giả mạo phần bên trái không né được ngưỡng', async () => {
    vi.stubEnv('TRUST_PROXY', '1');
    try {
      vi.resetModules();
      const { createApp } = await import('@/api/app');
      const proxied = createApp({ logging: false, staticDir: NO_STATIC, rateLimit: { login: { limit: 3, windowMs: 60_000 }, general: { limit: 1_000_000 } } });
      const statuses: number[] = [];
      for (let i = 0; i < 5; i++) {
        const res = await request(proxied)
          .post('/api/auth/login')
          .set('X-Forwarded-For', `10.9.8.${i + 1}, 203.0.113.77`)
          .send({ username: 'khong.co.proxy', password: TEST_PASSWORD });
        statuses.push(res.status);
      }
      expect(statuses).toEqual([401, 401, 401, 429, 429]);
      const logs = await prisma.auditLog.findMany({ where: { action: 'auth.login.failure', actorUsername: 'khong.co.proxy' } });
      expect(logs).toHaveLength(3);
      expect(logs.every((l) => l.ip === '203.0.113.77')).toBe(true);
      // Client khác (địa chỉ khác do proxy ghi) có ngưỡng riêng.
      const other = await request(proxied).post('/api/auth/login').set('X-Forwarded-For', '203.0.113.78').send({ username: 'khong.co.proxy', password: TEST_PASSWORD });
      expect(other.status).toBe(401);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it('giới hạn chung cho /api: vượt ngưỡng → 429 RATE_LIMITED JSON; healthz không bị giới hạn', async () => {
    const limited = makeApp({ rateLimit: { general: { limit: 5, windowMs: 60_000 }, login: { limit: 100_000 } } });
    const statuses: number[] = [];
    for (let i = 0; i < 8; i++) statuses.push((await call(limited, 'GET', '/api/auth/me', { sess: sAdmin })).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429, 429, 429]);
    const res = await call(limited, 'GET', '/api/users', { sess: sAdmin });
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ error: { code: 'RATE_LIMITED', message: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau.' } });
    expect(res.headers['cache-control']).toBe('no-store');
    // Request ghi cũng bị chặn trước khi xử lý.
    const write = await call(limited, 'POST', '/api/fields', { sess: sAdmin, body: { code: 'RL_1', name: 'x' } });
    expect(write.status).toBe(429);
    expect(await prisma.field.count({ where: { code: 'RL_1' } })).toBe(0);
    expect((await call(limited, 'GET', '/api/healthz')).status).toBe(200);
  });

  it('ngưỡng mặc định của ứng dụng: đăng nhập 20 lần sai / 15 phút; chung 600 request / phút', async () => {
    const def = (await import('@/api/app')).createApp({ logging: false, staticDir: NO_STATIC });
    const statuses: number[] = [];
    for (let i = 0; i < 22; i++) {
      const res = await call(def, 'POST', '/api/auth/login', { body: {} }); // 400 — không tốn argon2
      statuses.push(res.status);
    }
    expect(statuses.slice(0, 20).every((s) => s === 400)).toBe(true);
    expect(statuses.slice(20)).toEqual([429, 429]);
    const policy = String((await call(def, 'GET', '/api/auth/me')).headers['ratelimit-policy'] ?? '');
    expect(policy).toMatch(/^600;w=60/);
  });
});
