/**
 * SEC-007 — ĐÃ SỬA (quyết định 13.32, commit a209340). Các test `[SEC-007 — đã sửa, hồi quy 13.32]` dưới đây nay là
 * CHỐT HỒI QUY (phải XANH): bảo đảm lỗ hổng không quay lại (src/api/middleware/error-handler.ts và
 * src/api/middleware/client-abort.ts; sub-agent backend). Lịch sử: kiểm toán lần 4 phát hiện bản sửa SEC-006
 * (quyết định 13.30) làm `errorHandler` NUỐT IM LẶNG một lớp lỗi phía máy chủ.
 *
 * Lỗ hổng cũ: `errorHandler` gọi `isClientAbort(err)` cho MỌI lỗi của MỌI route và chỉ xét MÃ của lỗi (`ECONNRESET`,
 * `ETIMEDOUT`, `EPIPE`, `ECONNABORTED`, `ERR_STREAM_*`, `ERR_HTTP_REQUEST_TIMEOUT`, hoặc `syscall === 'write'`), không
 * xét lỗi sinh ra ở đâu và kết nối của client còn hay không. Một lỗi phía máy chủ mang một trong các mã đó — ví dụ
 * trình điều khiển PostgreSQL báo `write EPIPE` khi kết nối tới CSDL vừa bị đóng; Prisma giữ nguyên `code` của lỗi này
 * trên đối tượng lỗi nó ném ra — bị coi là "client hủy kết nối": máy chủ đóng kết nối của một client vẫn đang chờ,
 * KHÔNG trả `500`, KHÔNG ghi dòng log nào từ mức warn trở lên (chỉ còn dòng "request aborted" mức info của pino-http).
 * Sự cố vận hành thật vì thế biến mất khỏi giám sát. Trái mục 8.13 ("lỗi lạ → 500") và quyết định 13.14 ("mọi lỗi còn
 * lại vẫn phải là 500 INTERNAL_ERROR + log mức error"); quyết định 13.30 chỉ nói về việc client ngắt kết nối khi phục
 * vụ tệp tĩnh/SPA.
 *
 * Bản sửa (13.32): chỉ coi là client hủy khi mã thuộc danh sách tường minh VÀ `req.socket.destroyed === true` (hoặc
 * lỗi bộ đọc thân `type === 'request.aborted'`). Các điều kiện đó được chốt riêng ở tests/unit/client-abort.test.ts.
 *
 * Ba mức mô phỏng, đều với client CÒN KẾT NỐI và đang chờ phản hồi:
 *  (A) lỗi ném từ tầng repository của một route /api (cùng kỹ thuật với ma trận 13.14 trong internal-error.test.ts);
 *  (B) lỗi phát sinh ở mức trình điều khiển `pg` (thay `pg.Client.prototype.query` trong lúc test), đi qua Prisma và
 *      adapter THẬT rồi mới tới `errorHandler`;
 *  (C) lỗi HỆ TỆP khi phục vụ `index.html`/tệp tĩnh mang mã "giống ngắt kết nối" (ví dụ `ETIMEDOUT` của hệ tệp mạng):
 *      callback của `res.sendFile` trong src/api/app.ts cũng gọi `isClientAbort` rồi `return` mà không kết thúc phản
 *      hồi, nên yêu cầu bị TREO; qua `express.static` thì lỗi tới `errorHandler` và kết nối bị đóng im lặng. Quyết định
 *      13.27 và 13.30 đòi: không đọc được `index.html` là `500 INTERNAL_ERROR` kèm log mức error.
 * Test không giả định cách sửa cụ thể; chỉ đòi: client còn kết nối thì lỗi máy chủ phải thành `500 INTERNAL_ERROR`
 * chung và có một dòng log mức error mang chi tiết. Chiều ngược lại (client thật sự hủy thì không có log mức error)
 * do tests/security/spa-abort-logging.test.ts bảo vệ.
 *
 * Cuối tệp có nhóm hồi quy (phải xanh) cho nhánh `res.headersSent` mới của `errorHandler`: lỗi sau khi đã gửi header
 * được ghi log (4xx → warn, còn lại → error) rồi đóng kết nối, không để Express in stack ra stderr.
 */
import fs, { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { connect } from 'node:net';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import pg from 'pg';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

/** Lỗi mà `listUnitTypes` sẽ ném ở lần gọi kế tiếp. */
const control = vi.hoisted(() => ({ next: undefined as { value: unknown } | undefined }));

vi.mock('@/models/repositories/unit-type-repository', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/models/repositories/unit-type-repository')>();
  return {
    ...original,
    listUnitTypes: async (...args: Parameters<typeof original.listUnitTypes>) => {
      if (control.next) throw control.next.value;
      return original.listUnitTypes(...args);
    },
  };
});

import { resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { NO_STATIC } from '../helpers/http';

const MARKER = 'CHI_TIET_LOI_MAY_CHU_55731';
const GENERIC_500 = { error: { code: 'INTERNAL_ERROR', message: 'Có lỗi hệ thống. Vui lòng thử lại sau.' } };

type LogEntry = { level: number; msg?: string; err?: { message?: string; code?: string }; res?: { statusCode?: number } };
/** `timedOut`: hết thời gian chờ mà máy chủ không trả lời cũng không đóng kết nối (yêu cầu bị treo). */
type Outcome = { status: number | null; body: unknown; raw: string; timedOut: boolean };
type Ctx = { get: (url: string, waitMs?: number) => Promise<Outcome>; entries: () => LogEntry[] };

let w: World;
let sAdmin: Sess;

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);
});

beforeEach(() => {
  control.next = undefined;
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Dựng app với logger THẬT (LOG_LEVEL=info), bắt stdout, nghe ở cổng ngẫu nhiên trên 127.0.0.1; tự dọn khi xong. */
async function withLoggedApp<T>(fn: (ctx: Ctx) => Promise<T>, staticDir: string = NO_STATIC): Promise<T> {
  const lines: string[] = [];
  vi.stubEnv('LOG_LEVEL', 'info');
  vi.resetModules();
  const spy = vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
    lines.push(String(chunk));
    return true;
  }) as never);
  let server: Server | undefined;
  try {
    const { createApp } = await import('@/api/app');
    const app = createApp({ staticDir, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });
    server = app.listen(0, '127.0.0.1');
    await new Promise((r) => server!.once('listening', r));
    const port = (server.address() as AddressInfo).port;
    const entries = (): LogEntry[] =>
      lines
        .join('')
        .split('\n')
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => JSON.parse(l) as LogEntry);
    /** GET có phiên ADMIN qua socket thô; client GIỮ kết nối và chờ tới khi máy chủ trả lời hoặc đóng. */
    const get = (url: string, waitMs = 8000): Promise<Outcome> =>
      new Promise((resolve) => {
        let raw = '';
        let settled = false;
        let timedOut = false;
        const finish = (): void => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          s.destroy();
          const m = /^HTTP\/1\.1 (\d{3})/.exec(raw);
          let body: unknown = null;
          const i = raw.indexOf('\r\n\r\n');
          if (i >= 0) {
            try {
              body = JSON.parse(raw.slice(i + 4));
            } catch {
              body = raw.slice(i + 4);
            }
          }
          resolve({ status: m ? Number(m[1]) : null, body, raw, timedOut });
        };
        const s = connect(port, '127.0.0.1', () => s.write(`GET ${url} HTTP/1.1\r\nHost: localhost\r\nCookie: bnc_sid=${sAdmin.token}\r\nConnection: close\r\n\r\n`));
        s.on('data', (d) => (raw += d.toString('utf8')));
        s.on('end', finish);
        s.on('close', finish);
        s.on('error', finish);
        const timer = setTimeout(() => {
          timedOut = true;
          finish();
        }, waitMs);
      });
    return await fn({ get, entries });
  } finally {
    if (server) {
      server.closeAllConnections();
      await new Promise((r) => server!.close(r));
    }
    spy.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
}

const withProps = (message: string, props: Record<string, unknown>): Error => Object.assign(new Error(`${message} ${MARKER}`), props);

/** Khẳng định chung: client nhận 500 chung chung, log có đúng chi tiết ở mức error, không lộ chi tiết ra phản hồi. */
async function expectServerError(ctx: Ctx, before: number, outcome: Outcome, detail: string): Promise<void> {
  await sleep(60);
  const mine = ctx.entries().slice(before);
  const what =
    outcome.status !== null
      ? `nhận mã ${outcome.status}`
      : outcome.timedOut
        ? 'KHÔNG nhận được phản hồi nào (yêu cầu bị TREO tới hết thời gian chờ, kết nối vẫn mở)'
        : 'KHÔNG nhận được phản hồi nào (kết nối bị máy chủ đóng)';
  expect(outcome.status, `client còn kết nối nhưng ${what}`).toBe(500);
  expect(outcome.body).toEqual(GENERIC_500);
  expect(outcome.raw).not.toContain(MARKER);
  const errorEntries = mine.filter((e) => e.level >= 50);
  expect(
    errorEntries.some((e) => String(e.err?.message ?? '').includes(detail)),
    `không có dòng log mức error mang chi tiết lỗi; các dòng của yêu cầu: ${mine.map((e) => `${e.level}:${e.msg}`).join(' | ') || '(không có)'}`,
  ).toBe(true);
}

describe('đối chứng (phải luôn xanh): lỗi máy chủ thông thường → 500 INTERNAL_ERROR + log mức error', () => {
  it('không giả lập lỗi → 200', async () => {
    await withLoggedApp(async (ctx) => {
      const r = await ctx.get('/api/unit-types');
      expect(r.status).toBe(200);
      expect(ctx.entries().filter((e) => e.level >= 50)).toEqual([]);
    });
  });

  it.each([
    ['lỗi thường không có mã', withProps('Lỗi thường', {})],
    ['ECONNREFUSED (CSDL từ chối kết nối)', withProps('connect ECONNREFUSED 127.0.0.1:5432', { errno: -111, code: 'ECONNREFUSED', syscall: 'connect' })],
    ['EHOSTUNREACH', withProps('connect EHOSTUNREACH', { errno: -113, code: 'EHOSTUNREACH', syscall: 'connect' })],
    ['ENOSPC khi đọc (syscall read)', withProps('ENOSPC', { errno: -28, code: 'ENOSPC', syscall: 'read' })],
    ['lỗi kiểu Prisma P1001', withProps("Can't reach database server", { code: 'P1001', clientVersion: '7' })],
    ['lỗi kiểu Prisma P1017', withProps('Server has closed the connection.', { code: 'P1017', clientVersion: '7' })],
  ])('%s', async (_name, thrown) => {
    await withLoggedApp(async (ctx) => {
      const before = ctx.entries().length;
      control.next = { value: thrown };
      const outcome = await ctx.get('/api/unit-types');
      await expectServerError(ctx, before, outcome, MARKER);
    });
  });
});

describe('[SEC-007 — đã sửa, hồi quy 13.32] (A) lỗi từ tầng repository mang mã lỗi kết nối, client CÒN kết nối → vẫn phải là 500 + log mức error (không bị coi là "client hủy")', () => {
  it.each([
    ['read ECONNRESET (mất kết nối tới CSDL)', withProps('read ECONNRESET', { errno: -104, code: 'ECONNRESET', syscall: 'read' })],
    ['connect ETIMEDOUT (không tới được CSDL)', withProps('connect ETIMEDOUT 10.0.0.5:5432', { errno: -110, code: 'ETIMEDOUT', syscall: 'connect' })],
    ['write EPIPE (ghi vào kết nối CSDL đã đóng)', withProps('write EPIPE', { errno: -32, code: 'EPIPE', syscall: 'write' })],
    ['ECONNABORTED', withProps('ECONNABORTED', { errno: -103, code: 'ECONNABORTED' })],
    ['ENOSPC khi ghi tệp (syscall write)', withProps('ENOSPC: no space left on device, write', { errno: -28, code: 'ENOSPC', syscall: 'write' })],
    ['EIO khi ghi (syscall write)', withProps('EIO: i/o error, write', { errno: -5, code: 'EIO', syscall: 'write' })],
    ['ERR_STREAM_PREMATURE_CLOSE', withProps('Premature close', { code: 'ERR_STREAM_PREMATURE_CLOSE' })],
    ['ERR_STREAM_DESTROYED', withProps('Cannot call write after a stream was destroyed', { code: 'ERR_STREAM_DESTROYED' })],
    ['ERR_STREAM_WRITE_AFTER_END', withProps('write after end', { code: 'ERR_STREAM_WRITE_AFTER_END' })],
    ['ERR_HTTP_REQUEST_TIMEOUT', withProps('Request timeout', { code: 'ERR_HTTP_REQUEST_TIMEOUT' })],
  ])('%s', async (_name, thrown) => {
    await withLoggedApp(async (ctx) => {
      const before = ctx.entries().length;
      control.next = { value: thrown };
      const outcome = await ctx.get('/api/unit-types');
      control.next = undefined;
      await expectServerError(ctx, before, outcome, MARKER);
      // Sau đó dịch vụ vẫn phục vụ bình thường.
      expect((await ctx.get('/api/unit-types')).status).toBe(200);
    });
  });
});

describe('[SEC-007 — đã sửa, hồi quy 13.32] (B) lỗi ở mức trình điều khiển pg đi qua Prisma và adapter thật', () => {
  type QueryFn = (this: unknown, ...args: unknown[]) => unknown;
  const proto = pg.Client.prototype as unknown as { query: QueryFn };

  /** Trong lúc chạy `fn`, mọi truy vấn pg có văn bản khớp `match` thất bại với `err` (như khi socket tới CSDL lỗi). */
  async function withFailingQueries<T>(match: RegExp, err: Error, fn: (hits: () => number) => Promise<T>): Promise<T> {
    const original = proto.query;
    let hits = 0;
    proto.query = function patched(this: unknown, ...args: unknown[]): unknown {
      const first = args[0] as { text?: string } | string | undefined;
      const text = typeof first === 'string' ? first : (first?.text ?? '');
      if (!match.test(text)) return original.apply(this, args);
      hits += 1;
      const cb = args[args.length - 1];
      if (typeof cb === 'function') {
        process.nextTick(() => (cb as (e: Error) => void)(err));
        return undefined;
      }
      return Promise.reject(err);
    };
    try {
      return await fn(() => hits);
    } finally {
      proto.query = original;
    }
  }

  it('đối chứng: `read ECONNRESET` từ pg được adapter ánh xạ thành lỗi Prisma (P1017) → 500 + log mức error', async () => {
    await withLoggedApp(async (ctx) => {
      const before = ctx.entries().length;
      const err = Object.assign(new Error('read ECONNRESET'), { errno: -104, code: 'ECONNRESET', syscall: 'read' });
      const { outcome, hits } = await withFailingQueries(/"UnitType"/, err, async (h) => ({ outcome: await ctx.get('/api/unit-types'), hits: h() }));
      expect(hits, 'mô phỏng không trúng truy vấn nào').toBeGreaterThanOrEqual(1);
      await expectServerError(ctx, before, outcome, 'Server has closed the connection');
    });
  });

  it.each([
    ['write EPIPE', { errno: -32, code: 'EPIPE', syscall: 'write' }],
    ['read EPIPE', { errno: -32, code: 'EPIPE', syscall: 'read' }],
    ['write ECONNABORTED', { errno: -103, code: 'ECONNABORTED', syscall: 'write' }],
  ])('pg báo `%s` khi truy vấn (kết nối tới CSDL vừa bị đóng) → client còn kết nối phải nhận 500, log phải có dòng mức error', async (message, props) => {
    await withLoggedApp(async (ctx) => {
      const before = ctx.entries().length;
      const err = Object.assign(new Error(message), props);
      const { outcome, hits } = await withFailingQueries(/"UnitType"/, err, async (h) => ({ outcome: await ctx.get('/api/unit-types'), hits: h() }));
      expect(hits, 'mô phỏng không trúng truy vấn nào').toBeGreaterThanOrEqual(1);
      await expectServerError(ctx, before, outcome, message);
      // Kết nối CSDL tự phục hồi: yêu cầu kế tiếp thành công.
      expect((await ctx.get('/api/unit-types')).status).toBe(200);
    });
  });

  it('lỗi ở bước xác thực phiên (truy vấn Session thất bại với `write EPIPE`) cũng phải là 500 + log, không phải kết nối bị đóng im lặng', async () => {
    await withLoggedApp(async (ctx) => {
      const before = ctx.entries().length;
      const err = Object.assign(new Error('write EPIPE'), { errno: -32, code: 'EPIPE', syscall: 'write' });
      const { outcome, hits } = await withFailingQueries(/"Session"/, err, async (h) => ({ outcome: await ctx.get('/api/auth/me'), hits: h() }));
      expect(hits, 'mô phỏng không trúng truy vấn nào').toBeGreaterThanOrEqual(1);
      await expectServerError(ctx, before, outcome, 'write EPIPE');
      expect((await ctx.get('/api/auth/me')).status).toBe(200);
    });
  });
});

describe('[SEC-007 — đã sửa, hồi quy 13.32] (C) lỗi hệ tệp mang mã "giống ngắt kết nối" khi phục vụ index.html/tệp tĩnh, client CÒN kết nối', () => {
  type Inject = { stage: 'read' | 'stat'; err: Error } | null;
  type FsFn = (...args: unknown[]) => unknown;

  /** Dựng thư mục tĩnh tạm và cho `fs.stat`/`fs.createReadStream` (thư viện `send` dùng) thất bại với lỗi được tiêm. */
  async function withFailingStaticFs(fn: (ctx: Ctx, inject: (v: Inject) => void) => Promise<void>): Promise<void> {
    const root = mkdtempSync(path.join(os.tmpdir(), 'bnc-sec007-'));
    const dir = path.join(root, 'client');
    mkdirSync(path.join(dir, 'assets'), { recursive: true });
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>SEC007</title>');
    writeFileSync(path.join(dir, 'assets', 'a.js'), 'console.log(1);');
    let current: Inject = null;
    const origRead = fs.createReadStream as unknown as FsFn;
    const origStat = fs.stat as unknown as FsFn;
    const readSpy = vi.spyOn(fs, 'createReadStream').mockImplementation(((...args: unknown[]) => {
      if (current?.stage === 'read' && String(args[0]).startsWith(dir)) {
        const err = current.err;
        const stream = new Readable({ read() {} });
        process.nextTick(() => stream.destroy(err));
        return stream;
      }
      return origRead.apply(fs, args);
    }) as never);
    const statSpy = vi.spyOn(fs, 'stat').mockImplementation(((...args: unknown[]) => {
      const cb = args[args.length - 1];
      if (current?.stage === 'stat' && String(args[0]).startsWith(dir) && typeof cb === 'function') {
        const err = current.err;
        process.nextTick(() => (cb as (e: Error) => void)(err));
        return undefined;
      }
      return origStat.apply(fs, args);
    }) as never);
    try {
      await withLoggedApp(
        (ctx) =>
          fn(ctx, (v) => {
            current = v;
          }),
        dir,
      );
    } finally {
      current = null;
      readSpy.mockRestore();
      statSpy.mockRestore();
      rmSync(root, { recursive: true, force: true });
    }
  }

  const fsError = (code: string, syscall: string, errno: number): Error => Object.assign(new Error(`${syscall} ${code} ${MARKER}`), { errno, code, syscall });
  const WAIT_MS = 2500;

  it.each([
    ['GET /', 'read', 'EIO', '/', -5],
    ['GET /assets/a.js', 'stat', 'EIO', '/assets/a.js', -5],
  ] as const)('đối chứng (phải xanh): %s gặp lỗi hệ tệp `%s %s` → 500 chung + log mức error', async (_name, stage, code, url, errno) => {
    await withFailingStaticFs(async (ctx, inject) => {
      expect((await ctx.get(url, WAIT_MS)).status).toBe(200);
      const before = ctx.entries().length;
      inject({ stage, err: fsError(code, stage, errno) });
      const outcome = await ctx.get(url, WAIT_MS);
      inject(null);
      await expectServerError(ctx, before, outcome, code);
      expect((await ctx.get(url, WAIT_MS)).status).toBe(200);
    });
  });

  it.each([
    ['GET / (index.html)', 'read', 'ETIMEDOUT', '/', -110],
    ['GET /bao-cao/x (route của SPA)', 'read', 'ECONNRESET', '/bao-cao/x', -104],
    ['GET / (index.html)', 'stat', 'ETIMEDOUT', '/', -110],
    ['GET /assets/a.js', 'read', 'ETIMEDOUT', '/assets/a.js', -110],
  ] as const)('%s gặp lỗi hệ tệp `%s %s` → phải là 500 chung + log mức error (không treo, không đóng im lặng)', async (_name, stage, code, url, errno) => {
    await withFailingStaticFs(async (ctx, inject) => {
      const before = ctx.entries().length;
      inject({ stage, err: fsError(code, stage, errno) });
      const outcome = await ctx.get(url, WAIT_MS);
      inject(null);
      await expectServerError(ctx, before, outcome, code);
      // Sau đó trang vẫn phục vụ bình thường.
      expect((await ctx.get(url, WAIT_MS)).status).toBe(200);
    });
  });
});

describe('hồi quy lần 4 — nhánh `res.headersSent` của errorHandler: lỗi SAU khi đã gửi header được ghi log rồi đóng kết nối, không in stack ra stderr', () => {
  type Result = { raw: string; timedOut: boolean; entries: LogEntry[]; stderr: string };

  /** App tối thiểu: logger thật + một route gửi header và một phần thân rồi báo lỗi + `errorHandler` thật. */
  async function errorAfterHeaders(thrown: unknown): Promise<Result> {
    const lines: string[] = [];
    const errLines: string[] = [];
    vi.stubEnv('LOG_LEVEL', 'info');
    vi.resetModules();
    const spy = vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
      lines.push(String(chunk));
      return true;
    }) as never);
    const spyErr = vi.spyOn(process.stderr, 'write').mockImplementation(((chunk: unknown) => {
      errLines.push(String(chunk));
      return true;
    }) as never);
    let server: Server | undefined;
    try {
      const express = (await import('express')).default;
      const { errorHandler } = await import('@/api/middleware/error-handler');
      const { createLogger, requestLogger } = await import('@/api/middleware/logger');
      const app = express();
      app.use(requestLogger(createLogger(true)));
      app.get('/sau-header', (_req, res, next) => {
        res.status(200).setHeader('Content-Type', 'text/plain');
        // Báo lỗi SAU khi phần đầu đã thực sự ra tới client (như lỗi xảy ra giữa lúc đang truyền dữ liệu).
        res.write('PHAN_DAU', () => setTimeout(() => next(thrown), 20));
      });
      app.use(errorHandler);
      server = app.listen(0, '127.0.0.1');
      await new Promise((r) => server!.once('listening', r));
      const port = (server.address() as AddressInfo).port;
      const { raw, timedOut } = await new Promise<{ raw: string; timedOut: boolean }>((resolve) => {
        let buf = '';
        let settled = false;
        const finish = (t: boolean): void => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          s.destroy();
          resolve({ raw: buf, timedOut: t });
        };
        const s = connect(port, '127.0.0.1', () => s.write('GET /sau-header HTTP/1.1\r\nHost: localhost\r\n\r\n'));
        s.on('data', (d) => (buf += d.toString('utf8')));
        s.on('close', () => finish(false));
        s.on('error', () => finish(false));
        const timer = setTimeout(() => finish(true), 3000);
      });
      await sleep(80);
      const entries = lines
        .join('')
        .split('\n')
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => JSON.parse(l) as LogEntry);
      return { raw, timedOut, entries, stderr: errLines.join('') };
    } finally {
      if (server) {
        server.closeAllConnections();
        await new Promise((r) => server!.close(r));
      }
      spy.mockRestore();
      spyErr.mockRestore();
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  }

  it('lỗi máy chủ sau khi đã gửi header → một dòng log mức error mang chi tiết, kết nối bị đóng (thân không trọn vẹn), không có gì trên stderr, không lộ chi tiết cho client', async () => {
    const r = await errorAfterHeaders(new Error(`Lỗi giữa chừng ${MARKER}`));
    expect(r.timedOut, 'máy chủ phải đóng kết nối chứ không để treo').toBe(false);
    expect(r.raw.startsWith('HTTP/1.1 200')).toBe(true);
    expect(r.raw).toContain('PHAN_DAU');
    // Thân chunked không có khối kết thúc: client biết phản hồi bị cắt.
    expect(r.raw.endsWith('0\r\n\r\n')).toBe(false);
    expect(r.raw).not.toContain(MARKER);
    const hits = r.entries.filter((e) => e.msg === 'Lỗi sau khi đã gửi header');
    expect(hits).toHaveLength(1);
    expect(hits[0]!.level).toBe(50);
    expect(String(hits[0]!.err?.message)).toContain(MARKER);
    expect(r.stderr).toBe('');
  });

  it('lỗi 4xx của client sau khi đã gửi header → chỉ log mức warn (không có dòng nào từ mức error), kết nối bị đóng, không có gì trên stderr', async () => {
    const r = await errorAfterHeaders(Object.assign(new Error(`Range sai ${MARKER}`), { status: 416 }));
    expect(r.timedOut).toBe(false);
    expect(r.raw.startsWith('HTTP/1.1 200')).toBe(true);
    expect(r.raw).not.toContain(MARKER);
    const hits = r.entries.filter((e) => e.msg === 'Lỗi yêu cầu sau khi đã gửi header');
    expect(hits).toHaveLength(1);
    expect(hits[0]!.level).toBe(40);
    expect(r.entries.filter((e) => e.level >= 50)).toEqual([]);
    expect(r.stderr).toBe('');
  });
});
