/**
 * PHÁT HIỆN SEC-006 (kiểm toán lần 3) — client HỦY KẾT NỐI khi đang tải trang SPA làm máy chủ ghi log mức error.
 * GIỮ TEST ĐỎ cho tới khi sửa (src/api/app.ts — hàm `mountSpa`, callback của `res.sendFile`; sub-agent backend).
 *
 * `res.sendFile(indexFile, callback)` chuyển MỌI lỗi cho callback, kể cả `ECONNABORTED` ("Request aborted") phát sinh
 * khi client đóng kết nối trước lúc phản hồi được gửi. Callback hiện coi mọi lỗi không mang mã 4xx là lỗi phía máy
 * chủ: `next(new Error('Không phục vụ được index.html (ECONNABORTED)'))` → `errorHandler` ghi một dòng mức error
 * "Lỗi không xác định" kèm stack. Hệ quả: bất kỳ ai, không cần đăng nhập và không bị giới hạn tần suất (các route
 * tĩnh nằm ngoài bộ giới hạn của /api), đều tạo được log mức error tùy ý (nhiễu giám sát, cảnh báo giả với thông báo
 * dẫn người vận hành tới sai nguyên nhân); trình duyệt hủy điều hướng trong vận hành bình thường cũng gây ra.
 * Trái nguyên tắc của quyết định 13.14 (tình huống do client gây ra không ghi log mức error) và vượt phạm vi quyết
 * định 27 (chỉ việc THIẾU index.html mới là lỗi máy chủ). Hành vi mặc định của Express (khi không truyền callback)
 * là bỏ qua `ECONNABORTED` và lỗi ghi socket.
 *
 * Test gửi yêu cầu thô qua socket tới một máy chủ tạm trên 127.0.0.1 (cổng ngẫu nhiên) rồi đóng kết nối ngay.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { connect } from 'node:net';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

type LogEntry = { level: number; msg?: string; err?: { message?: string }; res?: { statusCode?: number }; req?: { url?: string } };
type Ctx = { port: number; dir: string; entries: () => LogEntry[] };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Dựng app với logger THẬT (LOG_LEVEL=info), bắt stdout, nghe ở cổng ngẫu nhiên; tự dọn khi xong. */
async function withLoggedServer(fn: (ctx: Ctx) => Promise<void>): Promise<void> {
  const root = mkdtempSync(path.join(os.tmpdir(), 'bnc-abort-'));
  const dir = path.join(root, 'client');
  mkdirSync(path.join(dir, 'assets'), { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), `<!doctype html><title>SPA_HUY</title>${'<!-- dem -->'.repeat(5000)}`);
  writeFileSync(path.join(dir, 'assets', 'a.js'), `console.log(1);${'// dem\n'.repeat(20000)}`);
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
    const app = createApp({ staticDir: dir, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });
    server = app.listen(0, '127.0.0.1');
    await new Promise((r) => server!.once('listening', r));
    const port = (server.address() as AddressInfo).port;
    const entries = () =>
      lines
        .join('')
        .split('\n')
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => JSON.parse(l) as LogEntry);
    await fn({ port, dir, entries });
  } finally {
    if (server) await new Promise((r) => server!.close(r));
    spy.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
    rmSync(root, { recursive: true, force: true });
  }
}

/** Gửi một yêu cầu thô rồi đóng kết nối: ngay sau khi ghi xong ('immediate') hoặc khi nhận byte đầu tiên ('onData'). */
function fireAndAbort(port: number, requestLine: string, mode: 'immediate' | 'onData'): Promise<void> {
  return new Promise((resolve) => {
    const s = connect(port, '127.0.0.1', () => {
      s.write(`${requestLine}\r\nHost: localhost\r\nConnection: keep-alive\r\n\r\n`, () => {
        if (mode === 'immediate') {
          s.destroy();
          resolve();
        }
      });
    });
    if (mode === 'onData') {
      s.once('data', () => {
        s.destroy();
        resolve();
      });
    }
    s.on('error', () => resolve());
  });
}

/** GET trọn vẹn qua socket thô; trả dòng trạng thái. */
function fetchStatusLine(port: number, url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let buf = '';
    const s = connect(port, '127.0.0.1', () => s.write(`GET ${url} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n`));
    s.on('data', (d) => (buf += d.toString('utf8')));
    s.on('end', () => resolve(buf.split('\r\n')[0] ?? ''));
    s.on('error', reject);
  });
}

describe('[SEC-006] Client hủy kết nối khi tải trang SPA không được sinh log mức error', () => {
  it(
    'GET / và route của SPA bị client hủy ngay (25 lần mỗi loại) → không có dòng log nào từ mức error trở lên',
    async () => {
      await withLoggedServer(async ({ port, entries }) => {
        for (let i = 0; i < 25; i++) await fireAndAbort(port, 'GET / HTTP/1.1', 'immediate');
        for (let i = 0; i < 25; i++) await fireAndAbort(port, 'GET /bao-cao/abc HTTP/1.1', 'immediate');
        await sleep(400);
        const errors = entries().filter((e) => e.level >= 50);
        // Thực tế hiện nay: mỗi lần hủy sinh một dòng mức 50 "Lỗi không xác định" — "Không phục vụ được index.html (ECONNABORTED)".
        expect(
          errors.map((e) => `${e.level} ${e.msg ?? ''} ${e.err?.message ?? ''}`),
          'client hủy kết nối là tình huống do client gây ra, không phải lỗi máy chủ',
        ).toEqual([]);
        // Máy chủ vẫn phục vụ bình thường sau đó.
        expect(await fetchStatusLine(port, '/')).toBe('HTTP/1.1 200 OK');
      });
    },
    60_000,
  );

  it(
    'đối chứng: hủy khi đang tải tài nguyên tĩnh, hủy yêu cầu API, hoặc hủy SAU khi đã nhận byte đầu của trang SPA → không có log mức error; máy chủ vẫn hoạt động',
    async () => {
      await withLoggedServer(async ({ port, entries }) => {
        for (let i = 0; i < 15; i++) await fireAndAbort(port, 'GET /assets/a.js HTTP/1.1', 'immediate');
        for (let i = 0; i < 15; i++) await fireAndAbort(port, 'GET /assets/a.js HTTP/1.1', 'onData');
        for (let i = 0; i < 15; i++) await fireAndAbort(port, 'GET /api/healthz HTTP/1.1', 'immediate');
        for (let i = 0; i < 15; i++) await fireAndAbort(port, 'GET / HTTP/1.1', 'onData');
        await sleep(400);
        expect(entries().filter((e) => e.level >= 50)).toEqual([]);
        expect(await fetchStatusLine(port, '/')).toBe('HTTP/1.1 200 OK');
        expect(await fetchStatusLine(port, '/assets/a.js')).toBe('HTTP/1.1 200 OK');
        expect(await fetchStatusLine(port, '/api/healthz')).toBe('HTTP/1.1 200 OK');
        // Yêu cầu hoàn tất bình thường vẫn có dòng log truy cập dưới mức error.
        expect(entries().some((e) => e.res?.statusCode === 200 && e.level < 50)).toBe(true);
      });
    },
    60_000,
  );
});
