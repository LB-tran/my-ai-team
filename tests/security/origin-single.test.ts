/**
 * ĐỢT KIỂM TOÁN LẦN 8 — quyết định 43 KHÔNG được nới lỏng cấu hình triển khai thật (APP_ORIGIN có đúng MỘT origin).
 *
 * Tệp này chạy với cấu hình mặc định của bộ test (tests/setup/test-env.ts: APP_ORIGIN=http://localhost:5173, một origin).
 *  A. `specOracle` (viết từ lời văn quyết định 43) và `legacyAllowed` (chép nguyên logic của mã TRƯỚC thay đổi, commit
 *     d98d781) cho cùng kết quả ở MỌI tổ hợp Origin × Sec-Fetch-Site khi danh sách có một phần tử;
 *  B. ứng dụng thật (qua HTTP) cho đúng kết quả đó ở đăng nhập và ở một route ghi có csrfProtection;
 *  C. các origin localhost của bản thử Codespaces KHÔNG được nhận khi không có trong cấu hình.
 * Cấu hình nhiều origin: tests/security/origin-list.test.ts.
 */
import type { NextFunction, Request, Response } from 'express';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { csrfProtection, verifyLoginRequest } from '@/auth/middleware';
import { env } from '@/models/env';
import { TEST_PASSWORD, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, login, sessionSetCookie } from '../helpers/http';
import { SITE_CASES, buildMatrix, headersOf, legacyAllowed, makeLoggedApp, originCases, specOracle } from '../helpers/origin-matrix';

const SINGLE = 'http://localhost:5173';
/** Origin mà bản thử Codespaces thêm vào danh sách — ở cấu hình một origin chúng phải bị coi là origin lạ. */
const TRIAL_ONLY = ['https://localhost:5173', 'https://localhost:3000', 'http://localhost:3000', 'https://ten-codespace-gia-3000.app.github.dev', 'http://localhost', 'http://127.0.0.1:5173'];
const MATRIX = buildMatrix([SINGLE]);
const logged = makeLoggedApp();
const app = logged.app;

let w: World;
let admin: Sess;
let seq = 0;
const fieldBody = () => ({ code: `OS_${Date.now().toString(36).toUpperCase()}_${(seq += 1)}`, name: 'Kiểm tra một origin' });

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  admin = await sessionFor(w.admin);
});

describe('A. Một origin: quyết định 43 trùng khít hành vi trước thay đổi', () => {
  it('cấu hình của bộ test là đúng một origin; env.APP_ORIGIN vẫn là chuỗi như trước', () => {
    expect(env.APP_ORIGINS).toEqual([SINGLE]);
    expect(env.APP_ORIGIN).toBe(SINGLE);
    expect(typeof env.APP_ORIGIN).toBe('string');
  });

  it('lời tiên tri theo quyết định 43 và logic cũ (d98d781) cho cùng kết quả ở mọi tổ hợp, kể cả các origin của bản thử', () => {
    const origins = [...originCases([SINGLE]), ...TRIAL_ONLY.map((origin) => ({ label: origin, origin }))];
    let allowed = 0;
    let total = 0;
    for (const o of origins) {
      for (const s of SITE_CASES) {
        total += 1;
        const spec = specOracle([SINGLE], o.origin, s.site) === null;
        const legacy = legacyAllowed(SINGLE, o.origin, s.site);
        expect(spec, `${o.label} × ${s.label}`).toBe(legacy);
        if (spec) allowed += 1;
      }
    }
    expect(total).toBeGreaterThan(200);
    // Cho phép = (không Origin × {không có, same-origin, none}) + (đúng APP_ORIGIN × {không có, same-origin, none, same-site}) = 7.
    expect(allowed).toBe(7);
  });

  it('gọi thẳng middleware: kết quả trùng logic cũ ở mọi tổ hợp (đăng nhập và route ghi)', () => {
    const fakeReq = (headers: Record<string, string>, extra: Record<string, unknown> = {}): Request => {
      const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
      return { method: 'POST', headers: lower, get: (n: string) => lower[n.toLowerCase()], is: (t: string) => (lower['content-type'] === t ? t : false), ...extra } as unknown as Request;
    };
    const blocked = (handler: typeof verifyLoginRequest, req: Request): boolean => {
      const next = vi.fn();
      handler(req, {} as Response, next as unknown as NextFunction);
      expect(next).toHaveBeenCalledTimes(1);
      return next.mock.calls[0]![0] !== undefined;
    };
    const token = 'T'.repeat(43);
    for (const row of [...MATRIX, ...TRIAL_ONLY.flatMap((origin) => SITE_CASES.map((s) => ({ name: `${origin} × ${s.label}`, origin, site: s.site })))]) {
      const want = !legacyAllowed(SINGLE, row.origin, row.site);
      expect(blocked(verifyLoginRequest, fakeReq({ 'content-type': 'application/json', ...headersOf(row) })), `login: ${row.name}`).toBe(want);
      expect(blocked(csrfProtection, fakeReq({ 'x-csrf-token': token, ...headersOf(row) }, { auth: { csrfToken: token } })), `ghi: ${row.name}`).toBe(want);
    }
  });
});

describe('B1. Bảng chân trị một origin — POST /api/auth/login', () => {
  it.each(MATRIX)('$name', async (row) => {
    expect(row.expected === null).toBe(legacyAllowed(SINGLE, row.origin, row.site));
    logged.clear();
    const before = await prisma.session.count();
    const { res, sess } = await login(app, 'chuyenvien.test', TEST_PASSWORD, headersOf(row));
    if (row.expected === null) {
      expect(res.status).toBe(200);
      expect(sess).not.toBeNull();
      expect(logged.rejections()).toHaveLength(0);
    } else {
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(sessionSetCookie(res)).toBeUndefined();
      expect(await prisma.session.count()).toBe(before);
      expect(logged.rejections()).toHaveLength(1);
      expect(logged.rejections()[0]!.reason).toBe(row.expected);
    }
  });
});

describe('B2. Bảng chân trị một origin — POST /api/fields (csrfProtection)', () => {
  it.each(MATRIX)('$name', async (row) => {
    logged.clear();
    const before = await prisma.field.count();
    const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers: headersOf(row) });
    if (row.expected === null) {
      expect(res.status).toBe(201);
      expect(logged.rejections()).toHaveLength(0);
    } else {
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
      expect(await prisma.field.count()).toBe(before);
      expect(logged.rejections()).toHaveLength(1);
      expect(logged.rejections()[0]!.reason).toBe(row.expected);
    }
  });
});

describe('C. Origin của bản thử không được nhận khi không có trong cấu hình', () => {
  it.each(TRIAL_ONLY)('Origin %s → 403 CSRF_INVALID ở đăng nhập và route ghi, với mọi giá trị Sec-Fetch-Site', async (origin) => {
    for (const s of SITE_CASES) {
      const headers = headersOf({ origin, site: s.site });
      const a = await login(app, 'chuyenvien.test', TEST_PASSWORD, headers);
      expect(a.res.status, s.label).toBe(403);
      expect(errorCode(a.res)).toBe('CSRF_INVALID');
      const res = await call(app, 'POST', '/api/fields', { sess: admin, body: fieldBody(), headers });
      expect(res.status, s.label).toBe(403);
      expect(errorCode(res)).toBe('CSRF_INVALID');
    }
  });
});
