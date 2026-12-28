/**
 * ĐỢT KIỂM TOÁN LẦN 8 — APP_ORIGIN là DANH SÁCH origin (ARCHITECTURE.md mục 14, quyết định 43) và dòng log chẩn đoán
 * khi phép kiểm tra nguồn gốc từ chối (quyết định 44).
 *
 * Tệp này chạy với cấu hình của BẢN THỬ Codespaces: ba origin (địa chỉ chuyển tiếp, https://localhost:<cổng>,
 * http://localhost:<cổng>). Giá trị được gán vào process.env trong `vi.hoisted` — tức TRƯỚC khi bất kỳ module ứng dụng
 * nào được nạp (tests/setup/env.ts gán một origin cho mọi tệp test khác; tệp sau đó lại được gán lại từ đầu).
 * Cấu hình MỘT origin (mọi bản triển khai thật) được kiểm ở tests/security/origin-single.test.ts.
 *
 * CẬP NHẬT LẦN 9 (quyết định 45(b), xử lý INFO-24): với danh sách có HƠN MỘT origin, `Sec-Fetch-Site: same-site` LUÔN
 * bị chặn (`reason: cross-site`), kể cả khi `Origin` thuộc danh sách — trang ở Codespace khác là cùng site với bản thử
 * và `Origin` có thể đã bị lớp chuyển tiếp viết lại. Bảng đối chứng (`specOracle`) và các ca C, D đã đổi theo.
 *
 *  A. cấu hình: env.APP_ORIGINS / env.APP_ORIGIN;
 *  B. bảng chân trị Origin × Sec-Fetch-Site qua HTTP thật, ở đăng nhập (verifyLoginRequest) và ở một route ghi
 *     (csrfProtection), kèm dòng log chẩn đoán của từng tổ hợp;
 *  C. các yêu cầu được nêu đích danh trong đợt kiểm toán (origin thứ 2/thứ 3, hoa thường, "/" cuối, tiền tố, same-site…);
 *  D. dòng log quyết định 44: đúng một dòng, đúng ba trường, cắt độ dài, hai giá trị reason, không ghi bí mật,
 *     không ghi khi yêu cầu hợp lệ / sai CSRF token / sai Content-Type, phản hồi không đổi, giới hạn bởi rate limit;
 *  E. dòng cảnh báo lúc khởi động khi có hơn một origin (src/api/server.ts).
 */
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const ORIGINS = vi.hoisted(() => {
  // Dạng mà scripts/thu-nghiem-docker.sh ghi vào .env ở chế độ Codespaces (tên Codespace là giá trị giả).
  const list = ['https://ten-codespace-gia-3000.app.github.dev', 'https://localhost:3000', 'http://localhost:3000'];
  process.env.APP_ORIGIN = list.join(',');
  return list;
});

import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { csrfProtection, verifyLoginRequest } from '@/auth/middleware';
import { AppError } from '@/core/errors';
import { env } from '@/models/env';
import { TEST_PASSWORD, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { NO_STATIC, call, errorCode, login, sessionSetCookie } from '../helpers/http';
import { LOG_ORIGIN_MAX, LOG_SEC_FETCH_SITE_MAX, ORIGIN_REJECT_MESSAGE, buildMatrix, headersOf, makeLoggedApp, specOracle } from '../helpers/origin-matrix';
import type { LogEntry } from '../helpers/origin-matrix';
import { PROJECT_ROOT } from '../setup/test-env';

const [FORWARDED, HTTPS_LOCAL, HTTP_LOCAL] = ORIGINS as [string, string, string];
const logged = makeLoggedApp();
const app = logged.app;
const MATRIX = buildMatrix(ORIGINS);

let w: World;
let admin: Sess;
let seq = 0;
const fieldBody = () => ({ code: `OL_${Date.now().toString(36).toUpperCase()}_${(seq += 1)}`, name: 'Kiểm tra danh sách origin' });

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  admin = await sessionFor(w.admin);
});

/** Các khóa của MỘT dòng log chẩn đoán: khóa chuẩn của pino + `req` của pino-http + đúng ba trường của quyết định 44. */
const REJECTION_KEYS = ['hostname', 'level', 'msg', 'origin', 'pid', 'reason', 'req', 'secFetchSite', 'time'];

function expectRejectionShape(e: LogEntry, want: { origin: string | null; secFetchSite: string | null; reason: string; method?: string; url?: string }): void {
  expect(Object.keys(e).sort()).toEqual(REJECTION_KEYS);
  expect(e.level).toBe(40); // warn
  expect(e.msg).toBe(ORIGIN_REJECT_MESSAGE);
  expect(e.origin).toBe(want.origin);
  expect(e.secFetchSite).toBe(want.secFetchSite);
  expect(e.reason).toBe(want.reason);
  // `req` do pino-http gắn: chỉ id, method, đường dẫn không query, địa chỉ kết nối (mục 8.11) — không header, không cookie.
  expect(Object.keys(e.req ?? {}).sort()).toEqual(['id', 'method', 'remoteAddress', 'url']);
  if (want.method) expect(e.req?.method).toBe(want.method);
  if (want.url) expect(e.req?.url).toBe(want.url);
}

// ---------------------------------------------------------------------------------------------
describe('A. Cấu hình ba origin được nạp đúng (quyết định 43 — giao kèo trong mã)', () => {
  it('env.APP_ORIGINS là danh sách đã kiểm tra, đúng thứ tự; env.APP_ORIGIN là phần tử đầu (origin chính)', () => {
    expect(env.APP_ORIGINS).toEqual(ORIGINS);
    expect(env.APP_ORIGIN).toBe(FORWARDED);
    expect(Array.isArray(env.APP_ORIGINS)).toBe(true);
  });

  it('bảng chân trị có đủ các nhóm tổ hợp (đối chứng cho chính bộ test)', () => {
    expect(MATRIX.length).toBeGreaterThan(300);
    const allowed = MATRIX.filter((r) => r.expected === null);
    // Cho phép = (không Origin + 3 origin trong danh sách) × (không có Sec-Fetch-Site, same-origin, none): đúng 12 tổ hợp.
    // (Trước quyết định 45(b) là 15: ba ô "same-site + Origin trong danh sách" nay bị chặn.)
    expect(allowed).toHaveLength(12);
    expect(allowed.every((r) => r.site === undefined || r.site === 'same-origin' || r.site === 'none')).toBe(true);
    // 45(b): không tổ hợp nào mang Sec-Fetch-Site: same-site được cho phép; với Origin trong danh sách lý do là cross-site.
    const sameSite = MATRIX.filter((r) => r.site === 'same-site');
    expect(sameSite.length).toBeGreaterThan(30);
    expect(sameSite.every((r) => r.expected !== null)).toBe(true);
    expect(sameSite.filter((r) => r.origin !== undefined && ORIGINS.includes(r.origin)).map((r) => r.expected)).toEqual(['cross-site', 'cross-site', 'cross-site']);
    expect(MATRIX.filter((r) => r.expected === 'cross-site').length).toBeGreaterThan(20);
    expect(MATRIX.filter((r) => r.expected === 'origin-not-allowed').length).toBeGreaterThan(250);
    // Không tổ hợp nào có Origin ngoài danh sách mà được cho phép.
    expect(allowed.every((r) => r.origin === undefined || ORIGINS.includes(r.origin))).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------
describe('B1. Bảng chân trị — POST /api/auth/login (verifyLoginRequest), danh sách ba origin', () => {
  it.each(MATRIX)('$name', async (row) => {
    logged.clear();
    const before = await prisma.session.count();
    const { res, sess } = await login(app, 'chuyenvien.test', TEST_PASSWORD, headersOf(row));
    const rejections = logged.rejections();
    if (row.expected === null) {
      expect(res.status).toBe(200);
      expect(sess).not.toBeNull();
      expect(await prisma.session.count()).toBe(before + 1);
      expect(rejections).toHaveLength(0);
    } else {
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(sessionSetCookie(res)).toBeUndefined();
      expect(await prisma.session.count()).toBe(before);
      expect(rejections).toHaveLength(1);
      expectRejectionShape(rejections[0]!, {
        origin: row.origin === undefined ? null : row.origin.slice(0, LOG_ORIGIN_MAX),
        secFetchSite: row.site === undefined ? null : row.site.slice(0, LOG_SEC_FETCH_SITE_MAX),
        reason: row.expected,
        method: 'POST',
        url: '/api/auth/login',
      });
    }
  });
});

describe('B2. Bảng chân trị — POST /api/fields (csrfProtection, phiên + CSRF token hợp lệ), danh sách ba origin', () => {
  it.each(MATRIX)('$name', async (row) => {
    logged.clear();
    const before = await prisma.field.count();
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: headersOf(row) });
    const rejections = logged.rejections();
    if (row.expected === null) {
      expect(res.status).toBe(201);
      expect(await prisma.field.count()).toBe(before + 1);
      expect(rejections).toHaveLength(0);
    } else {
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(await prisma.field.count()).toBe(before);
      expect(rejections).toHaveLength(1);
      expectRejectionShape(rejections[0]!, {
        origin: row.origin === undefined ? null : row.origin.slice(0, LOG_ORIGIN_MAX),
        secFetchSite: row.site === undefined ? null : row.site.slice(0, LOG_SEC_FETCH_SITE_MAX),
        reason: row.expected,
        method: 'POST',
        url: '/api/fields',
      });
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('C. Yêu cầu nêu đích danh của quyết định 43', () => {
  it.each([
    ['thứ 1 (địa chỉ chuyển tiếp)', FORWARDED],
    ['thứ 2 (https://localhost:<cổng>)', HTTPS_LOCAL],
    ['thứ 3 (http://localhost:<cổng>)', HTTP_LOCAL],
  ])('origin %s: đăng nhập được (200, có cookie phiên) và thao tác ghi có CSRF được chấp nhận (201)', async (_label, origin) => {
    const a = await login(app, 'quantri.test', TEST_PASSWORD, { Origin: origin });
    expect(a.res.status).toBe(200);
    expect(sessionSetCookie(a.res)).toMatch(/^bnc_sid=/);
    const res = await call(app, 'POST', '/api/fields', { sess: a.sess, body: fieldBody(), headers: { Origin: origin, 'Sec-Fetch-Site': 'same-origin' } });
    expect(res.status).toBe(201);
    // Đăng xuất (route ghi khác, không thân) cũng qua được với cùng origin.
    const out = await call(app, 'POST', '/api/auth/logout', { sess: a.sess, headers: { Origin: origin } });
    expect(out.status).toBe(204);
  });

  it.each([
    ['khác hoa thường ở tên máy', 'https://LOCALHOST:3000'],
    ['khác hoa thường ở tên máy (địa chỉ chuyển tiếp)', FORWARDED.replace('ten-codespace', 'Ten-Codespace')],
    ['khác hoa thường ở scheme', 'HTTPS://localhost:3000'],
    ['có "/" cuối', `${HTTPS_LOCAL}/`],
    ['có "/" cuối (địa chỉ chuyển tiếp)', `${FORWARDED}/`],
    ['tiền tố của một origin hợp lệ', 'https://localhost:300'],
    ['tiền tố (thiếu cổng)', 'https://localhost'],
    ['origin hợp lệ là tiền tố của nó (thêm số vào cổng)', 'https://localhost:30000'],
    ['origin hợp lệ là tiền tố của nó (thêm tên miền)', `${FORWARDED}.evil.example`],
    ['hậu tố của một origin hợp lệ', 'localhost:3000'],
    ['hậu tố tên miền (miền chuyển tiếp của người khác)', 'https://ke-xau-3000.app.github.dev'],
    ['cổng khác', 'https://localhost:3001'],
    ['127.0.0.1 thay cho localhost', 'http://127.0.0.1:3000'],
    ['origin mặc định của môi trường phát triển (không có trong danh sách)', 'http://localhost:5173'],
    ['"null"', 'null'],
  ])('Origin %s → 403 CSRF_INVALID ở cả đăng nhập và route ghi; không tạo phiên, không ghi dữ liệu', async (_label, origin) => {
    expect(ORIGINS).not.toContain(origin);
    const sessions = await prisma.session.count();
    const a = await login(app, 'quantri.test', TEST_PASSWORD, { Origin: origin });
    expect(a.res.status).toBe(403);
    expect(errorCode(a.res)).toBe('CSRF_INVALID');
    expect(sessionSetCookie(a.res)).toBeUndefined();
    expect(await prisma.session.count()).toBe(sessions);
    const fields = await prisma.field.count();
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: origin } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await prisma.field.count()).toBe(fields);
  });

  it.each(ORIGINS)('[45(b)] Sec-Fetch-Site: same-site + Origin TRONG danh sách (%s) → BỊ CHẶN ở cả đăng nhập và route ghi (nhiều origin: không còn ngoại lệ same-site)', async (origin) => {
    const sessions = await prisma.session.count();
    const fields = await prisma.field.count();
    // Mật khẩu đúng, Origin thuộc danh sách — vẫn bị chặn vì trình duyệt đánh dấu yêu cầu đến từ trang KHÁC cùng site.
    const a = await login(app, 'quantri.test', TEST_PASSWORD, { Origin: origin, 'Sec-Fetch-Site': 'same-site' });
    expect(a.res.status).toBe(403);
    expect(errorCode(a.res)).toBe('CSRF_INVALID');
    expect(sessionSetCookie(a.res)).toBeUndefined();
    expect(await prisma.session.count()).toBe(sessions);
    // Phiên hợp lệ + CSRF token đúng + Origin thuộc danh sách — vẫn bị chặn, không ghi dữ liệu.
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: origin, 'Sec-Fetch-Site': 'same-site' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await prisma.field.count()).toBe(fields);
  });

  it.each(ORIGINS)('[45(b)] cùng Origin (%s) với Sec-Fetch-Site: same-origin (yêu cầu của chính trang ứng dụng) → vẫn được nhận', async (origin) => {
    const a = await login(app, 'quantri.test', TEST_PASSWORD, { Origin: origin, 'Sec-Fetch-Site': 'same-origin' });
    expect(a.res.status).toBe(200);
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: origin, 'Sec-Fetch-Site': 'same-origin' } });
    expect(res.status).toBe(201);
  });

  it('Sec-Fetch-Site: same-site + KHÔNG có Origin → bị chặn (403 CSRF_INVALID)', async () => {
    const a = await login(app, 'quantri.test', TEST_PASSWORD, { 'Sec-Fetch-Site': 'same-site' });
    expect(a.res.status).toBe(403);
    expect(errorCode(a.res)).toBe('CSRF_INVALID');
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { 'Sec-Fetch-Site': 'same-site' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
  });

  it('Sec-Fetch-Site: same-site + Origin NGOÀI danh sách → bị chặn', async () => {
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: 'https://ke-xau-3000.app.github.dev', 'Sec-Fetch-Site': 'same-site' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
  });

  it.each(ORIGINS)('Sec-Fetch-Site: cross-site + Origin trong danh sách (%s) → bị chặn ở cả đăng nhập và route ghi', async (origin) => {
    const sessions = await prisma.session.count();
    const a = await login(app, 'quantri.test', TEST_PASSWORD, { Origin: origin, 'Sec-Fetch-Site': 'cross-site' });
    expect(a.res.status).toBe(403);
    expect(errorCode(a.res)).toBe('CSRF_INVALID');
    expect(await prisma.session.count()).toBe(sessions);
    const fields = await prisma.field.count();
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: origin, 'Sec-Fetch-Site': 'cross-site' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('CSRF_INVALID');
    expect(await prisma.field.count()).toBe(fields);
  });

  it('danh sách origin KHÔNG thay cho CSRF token: Origin trong danh sách nhưng thiếu/sai token → 403, không ghi', async () => {
    const fields = await prisma.field.count();
    for (const origin of ORIGINS) {
      const missing = await call(app, 'POST', '/api/fields', { sess: admin, csrf: false, body: fieldBody(), headers: { Origin: origin, 'Sec-Fetch-Site': 'same-origin' } });
      expect(missing.status).toBe(403);
      expect(errorCode(missing)).toBe('CSRF_INVALID');
      const other = await sessionFor(w.officer);
      const wrong = await call(app, 'POST', '/api/fields', { sess: admin, csrf: other.csrf, body: fieldBody(), headers: { Origin: origin } });
      expect(wrong.status).toBe(403);
      expect(errorCode(wrong)).toBe('CSRF_INVALID');
    }
    expect(await prisma.field.count()).toBe(fields);
  });

  it('danh sách origin KHÔNG nới yêu cầu Content-Type của đăng nhập: Origin trong danh sách + thân không phải JSON → 403, không tạo phiên', async () => {
    const sessions = await prisma.session.count();
    for (const contentType of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x']) {
      const res = await request(app)
        .post('/api/auth/login')
        .set('Origin', HTTPS_LOCAL)
        .set('Content-Type', contentType)
        .send(JSON.stringify({ username: 'quantri.test', password: TEST_PASSWORD }));
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(sessionSetCookie(res)).toBeUndefined();
    }
    expect(await prisma.session.count()).toBe(sessions);
  });

  it('ứng dụng không cấp CORS cho origin nào trong danh sách (preflight không có Access-Control-Allow-*)', async () => {
    for (const origin of [...ORIGINS, 'https://evil.example']) {
      const res = await request(app)
        .options('/api/auth/login')
        .set('Origin', origin)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'content-type,x-csrf-token');
      for (const h of Object.keys(res.headers)) expect(h.toLowerCase().startsWith('access-control-')).toBe(false);
      const get = await request(app).get('/api/auth/me').set('Origin', origin);
      for (const h of Object.keys(get.headers)) expect(h.toLowerCase().startsWith('access-control-')).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('D. Quyết định 44 — dòng log chẩn đoán khi kiểm tra nguồn gốc từ chối', () => {
  const SECRET_BODY = 'NOI-DUNG-THAN-BI-MAT-88421';
  const BEARER = 'BEARER-BI-MAT-66310';

  it('đăng nhập bị từ chối vì Origin lạ: ĐÚNG MỘT dòng warn, đúng ba trường, thông điệp cố định; phản hồi vẫn 403 CSRF_INVALID', async () => {
    logged.clear();
    const { res } = await login(app, 'chuyenvien.test', TEST_PASSWORD, { Origin: 'https://evil.example' });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: { code: 'CSRF_INVALID', message: 'Yêu cầu không hợp lệ. Vui lòng tải lại trang và thử lại.' } });
    const rejections = logged.rejections();
    expect(rejections).toHaveLength(1);
    expectRejectionShape(rejections[0]!, { origin: 'https://evil.example', secFetchSite: null, reason: 'origin-not-allowed', method: 'POST', url: '/api/auth/login' });
    // Cả yêu cầu chỉ sinh hai dòng: dòng chẩn đoán và dòng "request completed" sẵn có của pino-http.
    const all = logged.entries();
    expect(all).toHaveLength(2);
    expect(all.filter((e) => e.res !== undefined)).toHaveLength(1);
    expect(all[1]!.req?.id).toBe(all[0]!.req?.id);
  });

  it('hai giá trị của reason: origin-not-allowed (Origin ngoài danh sách) và cross-site (Sec-Fetch-Site không được phép)', async () => {
    const cases: Array<[Record<string, string>, { origin: string | null; secFetchSite: string | null; reason: string }]> = [
      [{ Origin: 'https://evil.example' }, { origin: 'https://evil.example', secFetchSite: null, reason: 'origin-not-allowed' }],
      // Origin lạ được xét TRƯỚC Sec-Fetch-Site.
      [{ Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' }, { origin: 'https://evil.example', secFetchSite: 'cross-site', reason: 'origin-not-allowed' }],
      [{ Origin: 'https://evil.example', 'Sec-Fetch-Site': 'same-origin' }, { origin: 'https://evil.example', secFetchSite: 'same-origin', reason: 'origin-not-allowed' }],
      [{ Origin: HTTPS_LOCAL, 'Sec-Fetch-Site': 'cross-site' }, { origin: HTTPS_LOCAL, secFetchSite: 'cross-site', reason: 'cross-site' }],
      [{ 'Sec-Fetch-Site': 'cross-site' }, { origin: null, secFetchSite: 'cross-site', reason: 'cross-site' }],
      [{ 'Sec-Fetch-Site': 'same-site' }, { origin: null, secFetchSite: 'same-site', reason: 'cross-site' }],
      // 45(b): same-site + Origin thuộc danh sách → lý do cross-site (Origin hợp lệ nên không phải origin-not-allowed).
      [{ Origin: FORWARDED, 'Sec-Fetch-Site': 'same-site' }, { origin: FORWARDED, secFetchSite: 'same-site', reason: 'cross-site' }],
      [{ Origin: HTTPS_LOCAL, 'Sec-Fetch-Site': 'same-site' }, { origin: HTTPS_LOCAL, secFetchSite: 'same-site', reason: 'cross-site' }],
      [{ Origin: HTTP_LOCAL, 'Sec-Fetch-Site': 'same-site' }, { origin: HTTP_LOCAL, secFetchSite: 'same-site', reason: 'cross-site' }],
      // Origin lạ + same-site (trang ở Codespace khác, Origin KHÔNG bị viết lại) → origin-not-allowed.
      [{ Origin: 'https://ke-xau-8080.app.github.dev', 'Sec-Fetch-Site': 'same-site' }, { origin: 'https://ke-xau-8080.app.github.dev', secFetchSite: 'same-site', reason: 'origin-not-allowed' }],
      [{ Origin: FORWARDED, 'Sec-Fetch-Site': 'khac-la' }, { origin: FORWARDED, secFetchSite: 'khac-la', reason: 'cross-site' }],
    ];
    for (const [headers, want] of cases) {
      logged.clear();
      const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers });
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      const rejections = logged.rejections();
      expect(rejections).toHaveLength(1);
      expectRejectionShape(rejections[0]!, { ...want, method: 'POST', url: '/api/fields' });
    }
    // Không có giá trị reason nào khác trong toàn bộ bảng chân trị.
    expect(new Set(buildMatrix(ORIGINS).map((r) => r.expected))).toEqual(new Set([null, 'origin-not-allowed', 'cross-site']));
  });

  it('cắt độ dài: origin tối đa 200 ký tự, secFetchSite tối đa 40 ký tự (giữ đúng phần đầu)', async () => {
    const longOrigin = `https://${'a'.repeat(3000)}.example`;
    const longSite = 'x'.repeat(2000);
    logged.clear();
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: longOrigin, 'Sec-Fetch-Site': longSite } });
    expect(res.status).toBe(403);
    const [e] = logged.rejections();
    expect(String(e!.origin)).toHaveLength(LOG_ORIGIN_MAX);
    expect(e!.origin).toBe(longOrigin.slice(0, 200));
    expect(String(e!.secFetchSite)).toHaveLength(LOG_SEC_FETCH_SITE_MAX);
    expect(e!.secFetchSite).toBe('x'.repeat(40));
    expect(logged.raw.join('')).not.toContain('a'.repeat(201));
    // Đúng ngưỡng thì không bị cắt.
    const exact = `https://${'b'.repeat(192)}`;
    expect(exact).toHaveLength(200);
    logged.clear();
    await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: exact, 'Sec-Fetch-Site': 'y'.repeat(40) } });
    expect(logged.rejections()[0]!.origin).toBe(exact);
    expect(logged.rejections()[0]!.secFetchSite).toBe('y'.repeat(40));
    // Cắt ở secFetchSite không làm đổi quyết định: "cross-site" + đuôi dài vẫn bị chặn (so sánh trên giá trị đầy đủ).
    logged.clear();
    const res2 = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: HTTPS_LOCAL, 'Sec-Fetch-Site': `same-origin${' '.repeat(50)}x` } });
    expect(res2.status).toBe(403);
    expect(logged.rejections()[0]!.reason).toBe('cross-site');
  });

  it('giá trị do client gửi chỉ nằm trong trường có cấu trúc: ký tự đặc biệt (nháy, gạch chéo ngược, byte cao) được JSON thoát, vẫn một dòng', async () => {
    const tricky = 'https://evil.example"}{"level":60,"msg":"gia-mao\\';
    logged.clear();
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: tricky, 'Sec-Fetch-Site': '","reason":"gia-mao' } });
    expect(res.status).toBe(403);
    const text = logged.raw.join('');
    // Hai dòng log (chẩn đoán + request completed), mỗi dòng là MỘT đối tượng JSON hợp lệ.
    expect(text.split('\n').filter((l) => l !== '')).toHaveLength(2);
    const [e] = logged.rejections();
    expect(e!.origin).toBe(tricky);
    expect(e!.secFetchSite).toBe('","reason":"gia-mao');
    expect(e!.reason).toBe('origin-not-allowed');
    expect(e!.level).toBe(40);
    expect(e!.msg).toBe(ORIGIN_REJECT_MESSAGE);
  });

  it('không ghi cookie, token phiên, CSRF token, mật khẩu, thân yêu cầu hay header khác vào bất kỳ dòng log nào', async () => {
    logged.clear();
    const victim = await sessionFor(w.officer);
    // Đăng nhập bị từ chối: thân có mật khẩu thật của tài khoản test, kèm cookie phiên và Authorization.
    const a = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://evil.example')
      .set('Cookie', victim.cookie)
      .set('Authorization', `Bearer ${BEARER}`)
      .set('X-CSRF-Token', victim.csrf)
      .set('User-Agent', 'UA-KIEM-TOAN-55120')
      .set('Referer', 'https://evil.example/duong-dan-bi-mat-77301')
      .send({ username: 'chuyenvien.test', password: TEST_PASSWORD });
    expect(a.status).toBe(403);
    // Route ghi bị từ chối: thân có dữ liệu nhận biết, query có giá trị nhận biết.
    const b = await request(app)
      .post('/api/fields?tim=QUERY-BI-MAT-40917')
      .set('Origin', HTTP_LOCAL)
      .set('Sec-Fetch-Site', 'cross-site')
      .set('Cookie', victim.cookie)
      .set('X-CSRF-Token', victim.csrf)
      .set('Authorization', `Bearer ${BEARER}`)
      .send({ code: 'OL_BI_MAT', name: SECRET_BODY });
    expect(b.status).toBe(403);
    expect(logged.rejections()).toHaveLength(2);
    const text = logged.raw.join('');
    const forbidden = [TEST_PASSWORD, victim.token, victim.csrf, BEARER, SECRET_BODY, 'OL_BI_MAT', 'QUERY-BI-MAT-40917', 'bnc_sid', 'UA-KIEM-TOAN-55120', 'duong-dan-bi-mat-77301', 'chuyenvien.test'];
    for (const secret of forbidden) expect(text.includes(secret), `log chứa: ${secret.slice(0, 10)}…`).toBe(false);
    for (const e of logged.rejections()) expect(Object.keys(e).sort()).toEqual(REJECTION_KEYS);
    await prisma.session.updateMany({ where: { id: victim.sessionId }, data: { revokedAt: new Date() } });
  });

  it('KHÔNG ghi dòng chẩn đoán khi yêu cầu hợp lệ (đăng nhập, ghi, đọc) với cả ba origin', async () => {
    logged.clear();
    for (const origin of ORIGINS) {
      const a = await login(app, 'quantri.test', TEST_PASSWORD, { Origin: origin, 'Sec-Fetch-Site': 'same-origin' });
      expect(a.res.status).toBe(200);
      expect((await call(app, 'POST', '/api/fields', { sess: a.sess, body: fieldBody(), headers: { Origin: origin } })).status).toBe(201);
      expect((await call(app, 'GET', '/api/fields', { sess: a.sess, headers: { Origin: origin } })).status).toBe(200);
      expect((await call(app, 'POST', '/api/auth/logout', { sess: a.sess, headers: { Origin: origin } })).status).toBe(204);
    }
    expect((await login(app, 'quantri.test', TEST_PASSWORD)).res.status).toBe(200);
    expect(logged.rejections()).toHaveLength(0);
    expect(logged.entries().length).toBeGreaterThanOrEqual(13);
    expect(logged.raw.join('')).not.toContain('kiểm tra nguồn gốc');
  });

  it('KHÔNG ghi dòng chẩn đoán khi lỗi là sai/thiếu CSRF token (Origin hợp lệ hoặc không có Origin) — vẫn 403 CSRF_INVALID', async () => {
    logged.clear();
    const other = await sessionFor(w.officer);
    const attempts = [
      await call(app, 'POST', '/api/fields', { sess: admin, csrf: false, body: fieldBody() }),
      await call(app, 'POST', '/api/fields', { sess: admin, csrf: 'A'.repeat(43), body: fieldBody() }),
      await call(app, 'POST', '/api/fields', { sess: admin, csrf: other.csrf, body: fieldBody(), headers: { Origin: FORWARDED } }),
      await call(app, 'POST', '/api/fields', { sess: admin, csrf: '', body: fieldBody(), headers: { Origin: HTTPS_LOCAL, 'Sec-Fetch-Site': 'same-origin' } }),
      // (Lần 9: ca này trước dùng Sec-Fetch-Site: same-site; theo 45(b) tổ hợp đó nay bị phép kiểm tra nguồn gốc chặn
      //  và CÓ dòng chẩn đoán — được kiểm ở ca "hai giá trị của reason". Ở đây cần một yêu cầu QUA được lớp nguồn gốc.)
      await call(app, 'DELETE', '/api/fields/khong-ton-tai', { sess: admin, csrf: false, headers: { Origin: HTTP_LOCAL, 'Sec-Fetch-Site': 'none' } }),
    ];
    for (const res of attempts) {
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
    }
    expect(logged.rejections()).toHaveLength(0);
    expect(logged.entries().filter((e) => e.res?.statusCode === 403)).toHaveLength(attempts.length);
  });

  it('KHÔNG ghi dòng chẩn đoán khi lỗi là sai Content-Type (kể cả khi Origin cũng lạ) — vẫn 403 CSRF_INVALID', async () => {
    logged.clear();
    const payload = JSON.stringify({ username: 'chuyenvien.test', password: TEST_PASSWORD });
    for (const headers of [{}, { Origin: HTTPS_LOCAL }, { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' }] as Array<Record<string, string>>) {
      for (const contentType of ['text/plain', 'application/x-www-form-urlencoded']) {
        let t = request(app).post('/api/auth/login').set('Content-Type', contentType);
        for (const [k, v] of Object.entries(headers)) t = t.set(k, v);
        const res = await t.send(payload);
        expect(res.status).toBe(403);
        expect(errorCode(res)).toBe('CSRF_INVALID');
      }
    }
    // Đăng nhập không có thân và không có Content-Type: bị verifyLoginRequest chặn ở bước Content-Type, trước bước nguồn gốc.
    const noBody = await request(app).post('/api/auth/login').set('Origin', 'https://evil.example').unset('Content-Type').send();
    expect(noBody.status).toBe(403);
    // Route ghi có thân không phải JSON.
    const form = await call(app, 'POST', '/api/fields', { sess: admin, raw: { contentType: 'text/plain', payload: '{"code":"OL_CT","name":"x"}' }, headers: { Origin: 'https://evil.example' } });
    expect(form.status).toBe(403);
    expect(errorCode(form)).toBe('CSRF_INVALID');
    expect(logged.rejections()).toHaveLength(0);
  });

  it('KHÔNG ghi dòng chẩn đoán cho yêu cầu không đi qua phép kiểm tra nguồn gốc: chưa đăng nhập (401), method đọc, healthz', async () => {
    logged.clear();
    const bad = { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' };
    const anon = await call(app, 'POST', '/api/fields', { body: fieldBody(), headers: bad });
    expect(anon.status).toBe(401);
    expect(errorCode(anon)).toBe('UNAUTHENTICATED');
    expect((await call(app, 'GET', '/api/fields', { sess: admin, headers: bad })).status).toBe(200);
    expect((await call(app, 'GET', '/api/auth/me', { sess: admin, headers: bad })).status).toBe(200);
    expect((await call(app, 'GET', '/api/healthz', { headers: bad })).status).toBe(200);
    expect(logged.rejections()).toHaveLength(0);
  });

  it('phản hồi cho client không tiết lộ lý do: thân và header của 403 do nguồn gốc GIỐNG HỆT 403 do sai CSRF token', async () => {
    const byToken = await call(app, 'POST', '/api/fields', { sess: admin, csrf: 'A'.repeat(43), body: fieldBody() });
    const byOrigin = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: 'https://evil.example' } });
    const bySite = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: HTTPS_LOCAL, 'Sec-Fetch-Site': 'cross-site' } });
    const loginByOrigin = (await login(app, 'chuyenvien.test', TEST_PASSWORD, { Origin: 'https://evil.example' })).res;
    const loginBySite = (await login(app, 'chuyenvien.test', TEST_PASSWORD, { 'Sec-Fetch-Site': 'cross-site' })).res;
    const volatile = new Set(['x-request-id', 'date', 'ratelimit', 'ratelimit-policy', 'etag']);
    const stable = (res: { headers: Record<string, unknown> }) => Object.fromEntries(Object.entries(res.headers).filter(([k]) => !volatile.has(k.toLowerCase())));
    for (const res of [byOrigin, bySite, loginByOrigin, loginBySite]) {
      expect(res.status).toBe(403);
      expect(res.body).toEqual(byToken.body);
      expect(res.text).toBe(byToken.text);
      expect(Object.keys(res.headers).sort()).toEqual(Object.keys(byToken.headers).sort());
      expect(stable(res)).toEqual(stable(byToken));
      expect(res.text).not.toMatch(/origin|cross-site|nguồn gốc|sec-fetch/i);
    }
  });

  it('giới hạn tần suất chung của /api chặn TRƯỚC phép kiểm tra nguồn gốc: vượt ngưỡng thì 429 và không còn dòng chẩn đoán', async () => {
    const limited = makeLoggedApp({ rateLimit: { login: { limit: 100_000 }, general: { limit: 5 } } });
    const statuses: number[] = [];
    for (let i = 0; i < 9; i += 1) {
      const res = await call(limited.app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: 'https://evil.example' } });
      statuses.push(res.status);
    }
    expect(statuses).toEqual([403, 403, 403, 403, 403, 429, 429, 429, 429]);
    expect(limited.rejections()).toHaveLength(5);
  });

  it('giới hạn tần suất đăng nhập (theo IP, tính lần không thành công) cũng chặn trước: vượt ngưỡng thì 429 và không còn dòng chẩn đoán', async () => {
    const limited = makeLoggedApp({ rateLimit: { login: { limit: 3 }, general: { limit: 1_000_000 } } });
    const statuses: number[] = [];
    for (let i = 0; i < 7; i += 1) statuses.push((await login(limited.app, 'chuyenvien.test', TEST_PASSWORD, { Origin: 'https://evil.example' })).res.status);
    expect(statuses).toEqual([403, 403, 403, 429, 429, 429, 429]);
    expect(limited.rejections()).toHaveLength(3);
  });

  it('mức log cao hơn warn (LOG_LEVEL=error) thì không có dòng chẩn đoán, phản hồi không đổi; mức warn thì có', async () => {
    const { pino } = await import('pino');
    const { createApp } = await import('@/api/app');
    for (const [level, expected] of [['error', 0], ['warn', 1], ['silent', 0]] as Array<[string, number]>) {
      const lines: string[] = [];
      const quiet = createApp({ logger: pino({ level }, { write: (s: string) => void lines.push(s) }), staticDir: NO_STATIC, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });
      const res = await call(quiet, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: { Origin: 'https://evil.example' } });
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(lines.join('').split('\n').filter((l) => l.includes('kiểm tra nguồn gốc'))).toHaveLength(expected);
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('D2. Quyết định 44 — gọi thẳng middleware (bộ ghi log vắng mặt, hỏng, hay ném lỗi không làm đổi kết quả)', () => {
  type Captured = { args: unknown[] };
  function fakeReq(headers: Record<string, string>, extra: Record<string, unknown> = {}): Request {
    const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
    return {
      method: 'POST',
      headers: lower,
      get: (name: string) => lower[name.toLowerCase()],
      is: (type: string) => ((lower['content-type'] ?? '').split(';')[0]!.trim() === type ? type : false),
      ...extra,
    } as unknown as Request;
  }
  function run(handler: typeof verifyLoginRequest, req: Request): unknown {
    const next = vi.fn();
    handler(req, {} as Response, next as unknown as NextFunction);
    expect(next).toHaveBeenCalledTimes(1);
    return next.mock.calls[0]![0];
  }
  const expectCsrfInvalid = (err: unknown) => {
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).code).toBe('CSRF_INVALID');
    expect((err as AppError).httpStatus).toBe(403);
    expect((err as AppError).message).toBe('Yêu cầu không hợp lệ. Vui lòng tải lại trang và thử lại.');
  };
  const JSON_CT = { 'Content-Type': 'application/json' };

  it('gọi warn ĐÚNG MỘT lần với (đối tượng đúng ba khóa, thông điệp cố định); giá trị client không nằm trong thông điệp', () => {
    const calls: Captured[] = [];
    const log = { warn: (...args: unknown[]) => void calls.push({ args }) };
    expectCsrfInvalid(run(verifyLoginRequest, fakeReq({ ...JSON_CT, Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site', Cookie: 'bnc_sid=COOKIE-BI-MAT-1', 'X-CSRF-Token': 'TOKEN-BI-MAT-1' }, { log })));
    expect(calls).toHaveLength(1);
    expect(calls[0]!.args).toHaveLength(2);
    expect(calls[0]!.args[0]).toEqual({ origin: 'https://evil.example', secFetchSite: 'cross-site', reason: 'origin-not-allowed' });
    expect(Object.keys(calls[0]!.args[0] as object)).toEqual(['origin', 'secFetchSite', 'reason']);
    expect(calls[0]!.args[1]).toBe(ORIGIN_REJECT_MESSAGE);
    expect(String(calls[0]!.args[1])).not.toContain('evil.example');
    expect(JSON.stringify(calls)).not.toMatch(/COOKIE-BI-MAT|TOKEN-BI-MAT/);
  });

  it('csrfProtection: cùng dòng log, cùng lỗi; không gọi warn khi nguồn gốc hợp lệ mà token sai', () => {
    const calls: Captured[] = [];
    const log = { warn: (...args: unknown[]) => void calls.push({ args }) };
    const auth = { csrfToken: 'T'.repeat(43) };
    expectCsrfInvalid(run(csrfProtection, fakeReq({ Origin: HTTPS_LOCAL, 'Sec-Fetch-Site': 'cross-site', 'X-CSRF-Token': auth.csrfToken }, { log, auth })));
    expect(calls).toHaveLength(1);
    expect(calls[0]!.args[0]).toEqual({ origin: HTTPS_LOCAL, secFetchSite: 'cross-site', reason: 'cross-site' });
    expectCsrfInvalid(run(csrfProtection, fakeReq({ Origin: HTTPS_LOCAL, 'X-CSRF-Token': 'S'.repeat(43) }, { log, auth })));
    expect(calls).toHaveLength(1);
    // Hợp lệ hoàn toàn → next() không lỗi, không log.
    expect(run(csrfProtection, fakeReq({ Origin: HTTPS_LOCAL, 'X-CSRF-Token': auth.csrfToken }, { log, auth }))).toBeUndefined();
    expect(calls).toHaveLength(1);
  });

  it('không có trường nào thì ghi null (không phải chuỗi "undefined"/rỗng)', () => {
    const calls: Captured[] = [];
    const log = { warn: (...args: unknown[]) => void calls.push({ args }) };
    expectCsrfInvalid(run(verifyLoginRequest, fakeReq({ ...JSON_CT, 'Sec-Fetch-Site': 'cross-site' }, { log })));
    expectCsrfInvalid(run(verifyLoginRequest, fakeReq({ ...JSON_CT, Origin: 'https://evil.example' }, { log })));
    expect(calls.map((c) => c.args[0])).toEqual([
      { origin: null, secFetchSite: 'cross-site', reason: 'cross-site' },
      { origin: 'https://evil.example', secFetchSite: null, reason: 'origin-not-allowed' },
    ]);
  });

  it.each([
    ['không có req.log', {}],
    ['req.log là null', { log: null }],
    ['req.log không có warn', { log: { info: () => undefined } }],
    ['req.log.warn không phải hàm', { log: { warn: 'khong-phai-ham' } }],
    [
      'req.log.warn ném lỗi',
      {
        log: {
          warn: () => {
            throw new Error('bộ ghi log hỏng');
          },
        },
      },
    ],
  ])('%s → không ném lỗi, vẫn trả CSRF_INVALID (đăng nhập và route ghi)', (_label, extra) => {
    expectCsrfInvalid(run(verifyLoginRequest, fakeReq({ ...JSON_CT, Origin: 'https://evil.example' }, extra)));
    expectCsrfInvalid(run(csrfProtection, fakeReq({ 'Sec-Fetch-Site': 'cross-site', 'X-CSRF-Token': 'T'.repeat(43) }, { ...extra, auth: { csrfToken: 'T'.repeat(43) } })));
    // Và yêu cầu hợp lệ vẫn qua.
    expect(run(verifyLoginRequest, fakeReq({ ...JSON_CT, Origin: HTTP_LOCAL }, extra))).toBeUndefined();
  });

  it('gọi thẳng middleware cho kết quả trùng lời tiên tri của quyết định 43 + 45(b) ở mọi tổ hợp của bảng chân trị', () => {
    for (const row of MATRIX) {
      const calls: Captured[] = [];
      const log = { warn: (...args: unknown[]) => void calls.push({ args }) };
      const err = run(verifyLoginRequest, fakeReq({ ...JSON_CT, ...headersOf(row) }, { log }));
      const want = specOracle(ORIGINS, row.origin, row.site);
      if (want === null) {
        expect(err, row.name).toBeUndefined();
        expect(calls, row.name).toHaveLength(0);
      } else {
        expectCsrfInvalid(err);
        expect(calls, row.name).toHaveLength(1);
        expect((calls[0]!.args[0] as { reason: string }).reason, row.name).toBe(want);
      }
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('E. src/api/server.ts — cảnh báo lúc khởi động khi APP_ORIGIN có hơn một origin (quyết định 43)', () => {
  const TSX = path.join(PROJECT_ROOT, 'node_modules', '.bin', 'tsx');
  const EMPTY_ENV = path.join(PROJECT_ROOT, 'tests', 'setup', 'empty.env');
  /** Chuỗi kết nối GIẢ không có mật khẩu, trỏ tới tên miền `.invalid` (không thể kết nối tới CSDL nào). */
  const FAKE = { host: 'csdl-kiem-toan-lan-8.invalid', db: 'tencsdl_do_ro_ri_test' };
  const fakeDbUrl = `postgresql://${FAKE.host}:5432/${FAKE.db}`;

  /** Xin hệ điều hành một cổng đang rảnh (không dùng cổng cố định, không bao giờ là cổng 3000 của ứng dụng). */
  function freePort(): Promise<number> {
    return new Promise((resolve, reject) => {
      const s = net.createServer();
      s.once('error', reject);
      s.listen(0, () => {
        const { port } = s.address() as net.AddressInfo;
        s.close(() => resolve(port));
      });
    });
  }

  function portOpen(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const c = net.connect({ port, host: '127.0.0.1' });
      c.once('connect', () => {
        c.destroy();
        resolve(true);
      });
      c.once('error', () => resolve(false));
    });
  }

  /**
   * Chạy điểm vào thật của máy chủ tới khi thấy dòng "API đang lắng nghe" (hoặc tiến trình thoát), rồi dừng nó.
   *
   * SỬA Ở LẦN 9 (lỗi của chính test này, viết ở lần 8): `node_modules/.bin/tsx` là một tiến trình bọc, nó lại
   * sinh ra tiến trình node chạy máy chủ. Bản cũ chỉ gửi SIGKILL cho tiến trình bọc; SIGKILL không chuyển tiếp
   * được nên tiến trình máy chủ thành mồ côi và TIẾP TỤC lắng nghe ở cổng thử (đã xảy ra: hai tiến trình bị bỏ
   * sót từ lần 8 tới lần 9). Nay: tiến trình con chạy trong nhóm tiến trình riêng (`detached`) và cả nhóm bị
   * dừng; sau đó test kiểm lại cổng đã thật sự được nhả (`portReleased`).
   */
  async function startServer(
    vars: Record<string, string>,
  ): Promise<{ output: string; lines: Array<Record<string, unknown>>; port: number; portReleased: boolean }> {
    const port = await freePort();
    const output = await new Promise<string>((resolve, reject) => {
      const child = spawn(TSX, ['src/api/server.ts'], {
        cwd: PROJECT_ROOT,
        env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', DOTENV_CONFIG_PATH: EMPTY_ENV, DOTENV_CONFIG_QUIET: 'true', NODE_ENV: 'test', LOG_LEVEL: 'info', DATABASE_URL: fakeDbUrl, ...vars, PORT: String(port) },
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: true,
      });
      let out = '';
      let done = false;
      const killGroup = () => {
        try {
          if (child.pid !== undefined) process.kill(-child.pid, 'SIGKILL');
        } catch {
          // Cả nhóm đã thoát.
        }
        child.kill('SIGKILL');
      };
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        killGroup();
        resolve(out);
      };
      const timer = setTimeout(finish, 40_000);
      const onData = (d: Buffer) => {
        out += d.toString('utf8');
        if (out.includes('API đang lắng nghe')) setTimeout(finish, 150);
      };
      child.stdout.on('data', onData);
      child.stderr.on('data', onData);
      child.on('error', (e) => {
        killGroup();
        reject(e);
      });
      child.on('exit', finish);
    });
    // Sau khi dừng: không còn tiến trình nào lắng nghe ở cổng thử (chờ tối đa 5 giây).
    let portReleased = false;
    for (let i = 0; i < 50 && !portReleased; i += 1) {
      portReleased = !(await portOpen(port));
      if (!portReleased) await new Promise((r) => setTimeout(r, 100));
    }
    const lines = output
      .split('\n')
      .filter((l) => l.trim().startsWith('{'))
      .map((l) => {
        try {
          return JSON.parse(l) as Record<string, unknown>;
        } catch {
          return {};
        }
      });
    return { output, lines, port, portReleased };
  }

  it('ba origin → đúng MỘT dòng warn nêu các origin; không lộ chuỗi kết nối hay biến khác', async () => {
    const { output, lines, port, portReleased } = await startServer({ APP_ORIGIN: ORIGINS.join(' , ') });
    const warns = lines.filter((l) => String(l.msg).includes('APP_ORIGIN có nhiều origin'));
    expect(warns).toHaveLength(1);
    expect(warns[0]!.level).toBe(40);
    expect(warns[0]!.origins).toEqual(ORIGINS);
    expect(Object.keys(warns[0]!).sort()).toEqual(['hostname', 'level', 'msg', 'origins', 'pid', 'time']);
    expect(String(warns[0]!.msg)).toMatch(/chỉ nên dùng cho bản thử/);
    // Máy chủ đã thật sự lắng nghe ở cổng thử, và dòng cảnh báo đứng TRƯỚC dòng "API đang lắng nghe".
    expect(output).not.toContain('EADDRINUSE');
    const listenAt = lines.findIndex((l) => l.msg === 'API đang lắng nghe');
    expect(listenAt).toBeGreaterThanOrEqual(0);
    expect(lines[listenAt]!.port).toBe(port);
    expect(lines.indexOf(warns[0]!)).toBeLessThan(listenAt);
    expect(JSON.stringify(warns[0])).not.toContain(FAKE.host);
    expect(JSON.stringify(warns[0])).not.toContain('postgresql://');
    expect(JSON.stringify(warns[0])).not.toContain(FAKE.db);
    expect(output.length).toBeGreaterThan(0);
    // Test không để lại tiến trình máy chủ nào còn lắng nghe.
    expect(portReleased, `cổng thử ${port} vẫn còn tiến trình lắng nghe sau khi test dừng máy chủ`).toBe(true);
  }, 60_000);

  it('một origin (cấu hình triển khai thật) → KHÔNG có dòng cảnh báo', async () => {
    const { output, lines, port, portReleased } = await startServer({ APP_ORIGIN: 'https://bnc.example.gov.vn' });
    expect(output).not.toContain('APP_ORIGIN có nhiều origin');
    expect(lines.filter((l) => l.origins !== undefined)).toHaveLength(0);
    // Đối chứng: tiến trình đã thật sự chạy qua đoạn cảnh báo và tới bước lắng nghe ở cổng thử.
    expect(output).toContain('API đang lắng nghe');
    expect(output).not.toContain('EADDRINUSE');
    expect(portReleased, `cổng thử ${port} vẫn còn tiến trình lắng nghe sau khi test dừng máy chủ`).toBe(true);
  }, 60_000);
});
