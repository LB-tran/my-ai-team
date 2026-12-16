/**
 * INFO-20 (phát hiện ở kiểm toán lần 5) — yêu cầu tệp tĩnh/SPA gửi nối ống (HTTP pipelining) mà client KHÔNG đọc
 * phản hồi rồi ngắt kết nối làm máy chủ giữ lại mô tả tệp (file descriptor) của thư mục tĩnh mãi mãi.
 *
 * Nguyên nhân: với pipelining, các phản hồi sau còn xếp hàng (`res.socket === null`) cho tới khi phản hồi trước
 * gửi xong. `express.static`/`send` mở tệp ngay khi xử lý; nếu kết nối chết trong lúc phản hồi còn xếp hàng thì
 * phản hồi đó không bao giờ nhận được sự kiện 'close' nên luồng đọc tệp không được dọn → rò mô tả tệp. Vì phản hồi
 * xếp hàng không sinh dữ liệu ra nên Node không áp backpressure, một kết nối có thể dồn rất nhiều yêu cầu.
 *
 * ĐÃ SỬA ở lần 6 theo quyết định 13.34 (src/api/app.ts — middleware trong `mountSpa`, đặt TRƯỚC `express.static`):
 *   - Với GET/HEAD ngoài `/api`, nếu phản hồi còn xếp hàng thì CHƯA mở tệp; chỉ cho đi tiếp (mở tệp) khi phản hồi
 *     của chính nó đã tới lượt giữ socket (`res.once('socket')`). Kết nối đóng trước đó thì không bao giờ mở tệp.
 *   - Số yêu cầu bị hoãn trên MỘT kết nối giới hạn ở MAX_DEFERRED_PER_CONNECTION (16); vượt thì đóng kết nối, không
 *     phản hồi, không log mức error. Bộ đếm dùng WeakMap theo socket (không giữ tham chiếu mạnh) và không gắn
 *     listener lên socket (tránh cảnh báo MaxListeners ra stderr).
 *
 * Các test dưới đây là HỒI QUY cho bất biến của quyết định 13.34:
 *   (A) sau khi client ngắt, KHÔNG còn mô tả tệp nào của thư mục tĩnh bị giữ, kể cả khi nối ống + không đọc + ngắt;
 *   (B) ngưỡng hoãn mỗi kết nối là 16: trong ngưỡng nhận đủ phản hồi ĐÚNG THỨ TỰ; vượt ngưỡng thì kết nối bị đóng;
 *   (C) bộ đếm giảm lại sau mỗi đợt (nhiều đợt ≤ ngưỡng trên cùng kết nối vẫn chạy được) — không rò theo kết nối;
 *   (D) toàn bộ không sinh log từ mức error và không in gì ra stderr.
 *
 * Đo mô tả tệp bằng cách đếm các liên kết trong /proc/self/fd trỏ vào thư mục tĩnh tạm. Tải ở mức vừa phải.
 */
import fs from 'node:fs';
import type { Server } from 'node:http';
import { connect } from 'node:net';
import type { AddressInfo, Socket } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

type LogEntry = { level: number; msg?: string };
type Ctx = {
  port: number;
  root: string;
  heldStaticFds: () => number;
  errorEntries: () => LogEntry[];
  stderr: () => string;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const NUM_FILES = 24;

/** Đếm mô tả tệp đang mở trỏ vào thư mục tĩnh `root` (qua /proc/self/fd). */
function heldStaticFds(root: string): number {
  let n = 0;
  for (const f of fs.readdirSync('/proc/self/fd')) {
    try {
      if (fs.readlinkSync(`/proc/self/fd/${f}`).startsWith(root)) n++;
    } catch {
      /* fd đã đóng giữa lúc duyệt */
    }
  }
  return n;
}

async function withServer(fn: (ctx: Ctx) => Promise<void>): Promise<void> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bnc-pipe-'));
  const dir = path.join(root, 'client');
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  // index.html phải tồn tại để createApp gắn mountSpa.
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><title>SPA_PIPE</title>${'<!-- x -->'.repeat(4000)}`);
  // Tệp đủ lớn để phản hồi còn xếp hàng vẫn giữ luồng đọc (và mô tả tệp) khi client không đọc.
  for (let i = 0; i < NUM_FILES; i++) {
    fs.writeFileSync(path.join(dir, 'assets', `f${i}.js`), `/*F${i}*/` + 'y'.repeat(200_000));
  }
  const lines: string[] = [];
  const errLines: string[] = [];
  let carry = '';
  vi.stubEnv('LOG_LEVEL', 'info');
  vi.resetModules();
  const spy = vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
    carry += String(chunk);
    let i: number;
    while ((i = carry.indexOf('\n')) >= 0) {
      lines.push(carry.slice(0, i));
      carry = carry.slice(i + 1);
    }
    return true;
  }) as never);
  const spyErr = vi.spyOn(process.stderr, 'write').mockImplementation(((chunk: unknown) => {
    errLines.push(String(chunk));
    return true;
  }) as never);
  let server: Server | undefined;
  try {
    const { createApp } = await import('@/api/app');
    const app = createApp({ staticDir: dir, rateLimit: { login: { limit: 10_000_000 }, general: { limit: 10_000_000 } } });
    server = app.listen(0, '127.0.0.1');
    await new Promise((r) => server!.once('listening', r));
    const port = (server.address() as AddressInfo).port;
    const errorEntries = () =>
      lines
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => {
          try {
            return JSON.parse(l) as LogEntry;
          } catch {
            return { level: 0 };
          }
        })
        .filter((e) => e.level >= 50);
    await fn({ port, root: dir, heldStaticFds: () => heldStaticFds(dir), errorEntries, stderr: () => errLines.join('') });
  } finally {
    if (server) {
      server.closeAllConnections();
      await new Promise((r) => server!.close(r));
    }
    // Để các thao tác tệp còn dang dở (sendFile của yêu cầu đầu trên một kết nối bị ngắt) kết thúc KHI thư mục còn
    // tồn tại: khi đó chúng kết thúc im lặng như một client-abort hợp lệ, thay vì trả ENOENT sau khi xóa thư mục.
    await sleep(300);
    spy.mockRestore();
    spyErr.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
    fs.rmSync(root, { recursive: true, force: true });
  }
}

type Conn = { s: Socket; chunks: Buffer[]; closed: boolean };
function openConn(port: number, read: boolean): Promise<Conn> {
  return new Promise((resolve, reject) => {
    const c: Conn = { s: connect(port, '127.0.0.1'), chunks: [], closed: false };
    c.s.on('error', () => {});
    c.s.on('close', () => (c.closed = true));
    c.s.once('connect', () => {
      if (read) c.s.on('data', (d: Buffer) => c.chunks.push(d));
      else c.s.pause();
      resolve(c);
    });
    c.s.once('error', reject);
  });
}
const write = (c: Conn, data: string) => new Promise<void>((r) => c.s.write(data, () => r()));
const reqLine = (method: string, url: string) => `${method} ${url} HTTP/1.1\r\nHost: localhost\r\nConnection: keep-alive\r\n\r\n`;

/** Tách các phản hồi HTTP/1.1 nối tiếp trong một bộ đệm. */
function parseResponses(buf: Buffer, methods: string[]): { status: number; body: Buffer }[] {
  const res: { status: number; body: Buffer }[] = [];
  let pos = 0;
  for (let i = 0; i < methods.length; i++) {
    const end = buf.indexOf('\r\n\r\n', pos);
    if (end < 0) break;
    const head = buf.subarray(pos, end).toString('latin1').split('\r\n');
    const status = Number((head[0] ?? '').split(' ')[1]);
    let len = 0;
    for (const h of head.slice(1)) {
      const k = h.indexOf(':');
      if (h.slice(0, k).toLowerCase() === 'content-length') len = Number(h.slice(k + 1).trim());
    }
    if (methods[i] === 'HEAD') len = 0;
    if (end + 4 + len > buf.length) break;
    res.push({ status, body: buf.subarray(end + 4, end + 4 + len) });
    pos = end + 4 + len;
  }
  return res;
}
async function waitFor(cond: () => boolean, ms: number): Promise<void> {
  const t0 = Date.now();
  while (!cond() && Date.now() - t0 < ms) await sleep(10);
}

describe('[INFO-20 — đã sửa, hồi quy 13.34] Nối ống tệp tĩnh không đọc rồi ngắt kết nối không được rò mô tả tệp', () => {
  it(
    '(A) nối ống + KHÔNG đọc + ngắt (đóng/RST), cho cả express.static và SPA sendFile → 0 mô tả tệp bị giữ sau khi ngắt',
    async () => {
      await withServer(async (ctx) => {
        expect(ctx.heldStaticFds(), 'không có fd thư mục tĩnh khi bắt đầu').toBe(0);
        const scenarios: [string, string][] = [
          ['express.static', '/assets/f0.js'],
          ['SPA index (GET /)', '/'],
          ['SPA route sendFile', '/bao-cao/muc-tieu'],
        ];
        for (const [, url] of scenarios) {
          for (const kill of ['destroy', 'rst'] as const) {
            await Promise.all(
              Array.from({ length: 10 }, async () => {
                const c = await openConn(ctx.port, false);
                // 10 yêu cầu nối ống trong một lần ghi; không đọc gì.
                await write(c, reqLine('GET', url).repeat(10));
                if (kill === 'rst') c.s.resetAndDestroy();
                else c.s.destroy();
              }),
            );
            // Chờ máy chủ dọn sau khi phát hiện kết nối đóng.
            await waitFor(() => ctx.heldStaticFds() === 0, 4000);
            expect(ctx.heldStaticFds(), `sau khi ngắt (${url}, ${kill}) không được giữ mô tả tệp`).toBe(0);
          }
        }
        expect(ctx.errorEntries(), 'client tự ngắt không phải lỗi máy chủ').toEqual([]);
        expect(ctx.stderr()).toBe('');
      });
    },
    60_000,
  );

  it(
    '(B) trong ngưỡng 16: nối ống có đọc nhận ĐỦ phản hồi đúng thứ tự; đúng 17 cũng đủ; từ 18 trở lên máy chủ đóng kết nối',
    async () => {
      await withServer(async (ctx) => {
        // 16 và 17 yêu cầu (bản thân yêu cầu đầu không bị hoãn nên ngưỡng hoãn 16 cho phép tổng 17) → nhận đủ.
        for (const n of [1, 16, 17]) {
          const c = await openConn(ctx.port, true);
          const urls = Array.from({ length: n }, (_, i) => `/assets/f${i % NUM_FILES}.js`);
          const methods = urls.map(() => 'GET');
          await write(c, urls.map((u) => reqLine('GET', u)).join(''));
          await waitFor(() => c.closed || parseResponses(Buffer.concat(c.chunks), methods).length >= n, 5000);
          const rs = parseResponses(Buffer.concat(c.chunks), methods);
          expect(rs.length, `n=${n}: phải nhận đủ ${n} phản hồi`).toBe(n);
          rs.forEach((r, i) => {
            expect(r.status, `n=${n} phản hồi ${i}`).toBe(200);
            expect(r.body.toString('latin1', 0, 12).startsWith(`/*F${i % NUM_FILES}*/`), `n=${n} đúng thứ tự tại ${i}`).toBe(true);
          });
          c.s.destroy();
        }
        // 18 và 30 yêu cầu nối ống → vượt ngưỡng hoãn → máy chủ đóng kết nối, không trả phản hồi nào.
        for (const n of [18, 30]) {
          const c = await openConn(ctx.port, true);
          const methods = Array.from({ length: n }, () => 'GET');
          await write(c, Array.from({ length: n }, (_, i) => reqLine('GET', `/assets/f${i % NUM_FILES}.js`)).join(''));
          await waitFor(() => c.closed, 4000);
          expect(c.closed, `n=${n}: máy chủ phải đóng kết nối khi vượt ngưỡng`).toBe(true);
          expect(parseResponses(Buffer.concat(c.chunks), methods).length, `n=${n}: không trả phản hồi khi vượt ngưỡng`).toBe(0);
          c.s.destroy();
        }
        await sleep(200);
        expect(ctx.heldStaticFds(), 'không rò mô tả tệp sau các kết nối vượt ngưỡng').toBe(0);
        expect(ctx.errorEntries(), 'đóng do vượt ngưỡng không sinh log mức error').toEqual([]);
        expect(ctx.stderr(), 'không in gì ra stderr, kể cả cảnh báo MaxListeners').toBe('');
      });
    },
    60_000,
  );

  it(
    '(C) nhiều đợt nối ống ≤ ngưỡng trên CÙNG một kết nối: bộ đếm giảm lại sau mỗi đợt (không rò theo kết nối)',
    async () => {
      await withServer(async (ctx) => {
        const c = await openConn(ctx.port, true);
        const methods: string[] = [];
        let expected = 0;
        for (let batch = 0; batch < 20; batch++) {
          const urls = Array.from({ length: 16 }, (_, i) => `/assets/f${(batch + i) % NUM_FILES}.js`);
          for (const _ of urls) methods.push('GET');
          await write(c, urls.map((u) => reqLine('GET', u)).join(''));
          expected += 16;
          await waitFor(() => c.closed || parseResponses(Buffer.concat(c.chunks), methods).length >= expected, 5000);
          expect(c.closed, `đợt ${batch}: kết nối không được bị đóng (bộ đếm phải đã giảm về 0)`).toBe(false);
        }
        const rs = parseResponses(Buffer.concat(c.chunks), methods);
        expect(rs.length, '20 đợt x 16 yêu cầu phải nhận đủ 320 phản hồi').toBe(320);
        expect(rs.every((r) => r.status === 200)).toBe(true);
        c.s.destroy();
        await sleep(200);
        expect(ctx.heldStaticFds()).toBe(0);
        expect(ctx.errorEntries()).toEqual([]);
        expect(ctx.stderr()).toBe('');
      });
    },
    60_000,
  );

  it(
    '(D) một kết nối còn mở giữ phản hồi xếp hàng: khi bắt đầu đọc vẫn nhận đủ và đúng thứ tự, đóng xong không còn fd',
    async () => {
      await withServer(async (ctx) => {
        const c = await openConn(ctx.port, false);
        const urls = Array.from({ length: 16 }, (_, i) => `/assets/f${i}.js`);
        const methods = urls.map(() => 'GET');
        await write(c, urls.map((u) => reqLine('GET', u)).join(''));
        await sleep(400);
        // Kết nối còn mở, không đọc: chỉ phản hồi đầu đang giữ socket nên chỉ một mô tả tệp được mở.
        expect(ctx.heldStaticFds(), 'kết nối còn mở chỉ giữ tối đa một mô tả tệp (phản hồi đang tới lượt)').toBeLessThanOrEqual(1);
        // Bắt đầu đọc → nhận đủ 16 phản hồi đúng thứ tự.
        c.s.on('data', (d: Buffer) => c.chunks.push(d));
        c.s.resume();
        await waitFor(() => parseResponses(Buffer.concat(c.chunks), methods).length >= 16, 15000);
        const rs = parseResponses(Buffer.concat(c.chunks), methods);
        expect(rs.length).toBe(16);
        rs.forEach((r, i) => {
          expect(r.status).toBe(200);
          expect(r.body.toString('latin1', 0, 12).startsWith(`/*F${i}*/`)).toBe(true);
        });
        c.s.destroy();
        await waitFor(() => ctx.heldStaticFds() === 0, 3000);
        expect(ctx.heldStaticFds()).toBe(0);
        expect(ctx.errorEntries()).toEqual([]);
        expect(ctx.stderr()).toBe('');
      });
    },
    60_000,
  );
});
