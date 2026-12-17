/**
 * Tiện ích HTTP cho test API (Supertest + createApp).
 */
import path from 'node:path';
import type { Express } from 'express';
import request from 'supertest';
import type { Response, Test } from 'supertest';
import { createApp } from '@/api/app';
import type { AppOptions } from '@/api/app';
import type { Sess } from './db';

/** Thư mục không tồn tại → không gắn SPA tĩnh (test API không phụ thuộc bản build `dist/`). */
export const NO_STATIC = path.join(process.cwd(), 'tests', '.no-static-dir');

/**
 * App cho test: tắt log, không phục vụ SPA, ngưỡng rate limit rất cao (để các bộ test nhiều request
 * không bị 429). Test về rate limit tự truyền ngưỡng thấp.
 */
export function makeApp(options: AppOptions = {}): Express {
  return createApp({
    logging: false,
    staticDir: NO_STATIC,
    rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } },
    ...options,
  });
}

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type CallOptions = {
  /** Phiên dùng cho request (cookie + CSRF). Bỏ trống = chưa đăng nhập. */
  sess?: Sess | null;
  body?: unknown;
  /** false = không gửi header X-CSRF-Token; chuỗi = gửi giá trị này thay cho token của phiên. */
  csrf?: boolean | string;
  headers?: Record<string, string>;
  /** Gửi thân thô (chuỗi) với Content-Type tùy ý. */
  raw?: { contentType: string; payload: string };
};

/** Gửi một request tới app. Với method ghi: tự gắn X-CSRF-Token của phiên (trừ khi `csrf: false`). */
export function call(app: Express, method: Method, url: string, opts: CallOptions = {}): Test {
  const agent = request(app);
  let t: Test;
  switch (method) {
    case 'GET':
      t = agent.get(url);
      break;
    case 'POST':
      t = agent.post(url);
      break;
    case 'PUT':
      t = agent.put(url);
      break;
    case 'PATCH':
      t = agent.patch(url);
      break;
    case 'DELETE':
      t = agent.delete(url);
      break;
  }
  if (opts.sess) t = t.set('Cookie', opts.sess.cookie);
  if (method !== 'GET') {
    if (typeof opts.csrf === 'string') t = t.set('X-CSRF-Token', opts.csrf);
    else if (opts.csrf !== false && opts.sess) t = t.set('X-CSRF-Token', opts.sess.csrf);
  }
  for (const [k, v] of Object.entries(opts.headers ?? {})) t = t.set(k, v);
  if (opts.raw) return t.set('Content-Type', opts.raw.contentType).send(opts.raw.payload);
  if (method !== 'GET' && opts.body !== undefined) return t.send(opts.body as object);
  return t;
}

/** Đăng nhập thật qua API. Trả phản hồi và (nếu thành công) phiên. */
export async function login(app: Express, username: string, password: string, headers: Record<string, string> = {}): Promise<{ res: Response; sess: Sess | null }> {
  let t = request(app).post('/api/auth/login');
  for (const [k, v] of Object.entries(headers)) t = t.set(k, v);
  const res = await t.send({ username, password });
  if (res.status !== 200) return { res, sess: null };
  const token = sessionTokenFrom(res);
  if (!token) throw new Error('login: không thấy cookie bnc_sid');
  const body = res.body as { data: { csrfToken: string; user: { id: string } } };
  return { res, sess: { cookie: `bnc_sid=${token}`, csrf: body.data.csrfToken, token, sessionId: '', userId: body.data.user.id } };
}

export function setCookies(res: Response): string[] {
  const raw = res.headers['set-cookie'] as unknown;
  if (!raw) return [];
  return Array.isArray(raw) ? (raw as string[]) : [String(raw)];
}

/** Dòng Set-Cookie của cookie phiên (nếu có). */
export function sessionSetCookie(res: Response): string | undefined {
  return setCookies(res).find((c) => c.startsWith('bnc_sid='));
}

export function sessionTokenFrom(res: Response): string | null {
  const line = sessionSetCookie(res);
  if (!line) return null;
  const value = line.split(';')[0]?.slice('bnc_sid='.length) ?? '';
  return value === '' ? null : decodeURIComponent(value);
}

export type ErrorBody = { error: { code: string; message: string; details?: unknown } };

export function errorCode(res: Response): string | undefined {
  return (res.body as Partial<ErrorBody> | undefined)?.error?.code;
}
