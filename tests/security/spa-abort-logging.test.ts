/**
 * SEC-006 (phát hiện ở kiểm toán lần 3) — client HỦY KẾT NỐI khi đang tải trang SPA làm máy chủ ghi log mức error.
 * ĐÃ SỬA ở lần 4 theo quyết định 13.30 (src/api/app.ts — callback của `res.sendFile` trong `mountSpa`;
 * src/api/middleware/client-abort.ts). Các test dưới đây là test HỒI QUY và được mở rộng ở lần 4.
 *
 * Lỗi cũ: `res.sendFile(indexFile, callback)` chuyển MỌI lỗi cho callback, kể cả `ECONNABORTED` ("Request aborted")
 * phát sinh khi client đóng kết nối trước lúc phản hồi được gửi; callback coi mọi lỗi không mang mã 4xx là lỗi máy
 * chủ nên mỗi lần client hủy sinh một dòng mức error "Không phục vụ được index.html (ECONNABORTED)". Bất kỳ ai, không
 * cần đăng nhập và không bị giới hạn tần suất, đều tạo được log mức error tùy ý.
 *
 * Nguyên tắc của quyết định 13.30: thứ người chưa đăng nhập tự gây ra được thì không được sinh log mức error.
 * Ma trận ở cuối tệp thử nhiều kiểu ngắt kết nối (đóng thường, RST, đóng nửa chừng, đóng sau byte đầu, đóng giữa
 * lúc tải tệp lớn, pipelining, thân gửi dở tới nhiều route) và đòi: không dòng log nào từ mức error, không có gì
 * in ra stderr, máy chủ vẫn phục vụ. Chiều ngược lại (lỗi máy chủ thật không bị nuốt) nằm ở
 * tests/security/server-error-not-swallowed.test.ts và ở các test quyết định 27 trong http-headers.test.ts.
 *
 * Test gửi yêu cầu thô qua socket tới một máy chủ tạm trên 127.0.0.1 (cổng ngẫu nhiên) rồi ngắt kết nối.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { connect } from 'node:net';
import type { AddressInfo, Socket } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';

type LogEntry = { level: number; msg?: string; err?: { message?: string }; res?: { statusCode?: number }; req?: { url?: string } };
type Ctx = { port: number; dir: string; entries: () => LogEntry[]; stderr: () => string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Dựng app với logger THẬT (LOG_LEVEL=info), bắt stdout, nghe ở cổng ngẫu nhiên; tự dọn khi xong. */
async function withLoggedServer(fn: (ctx: Ctx) => Promise<void>): Promise<void> {
  const root = mkdtempSync(path.join(os.tmpdir(), 'bnc-abort-'));
  const dir = path.join(root, 'client');
  mkdirSync(path.join(dir, 'assets'), { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), `<!doctype html><title>SPA_HUY</title>${'<!-- dem -->'.repeat(5000)}`);
  writeFileSync(path.join(dir, 'assets', 'a.js'), `console.log(1);${'// dem\n'.repeat(20000)}`);
  // Tệp lớn (6 MB) để có thể ngắt kết nối GIỮA lúc máy chủ đang truyền.
  writeFileSync(path.join(dir, 'assets', 'lon.js'), Buffer.alloc(6 * 1024 * 1024, 0x61));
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
    await fn({ port, dir, entries, stderr: () => errLines.join('') });
  } finally {
    if (server) {
      server.closeAllConnections();
      await new Promise((r) => server!.close(r));
    }
    spy.mockRestore();
    spyErr.mockRestore();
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

describe('[SEC-006 — đã sửa, hồi quy 13.30] Client hủy kết nối khi tải trang SPA không được sinh log mức error', () => {
  it(
    'GET / và route của SPA bị client hủy ngay (25 lần mỗi loại) → không có dòng log nào từ mức error trở lên',
    async () => {
      await withLoggedServer(async ({ port, entries }) => {
        for (let i = 0; i < 25; i++) await fireAndAbort(port, 'GET / HTTP/1.1', 'immediate');
        for (let i = 0; i < 25; i++) await fireAndAbort(port, 'GET /bao-cao/abc HTTP/1.1', 'immediate');
        await sleep(400);
        const errors = entries().filter((e) => e.level >= 50);
        // Trước bản sửa (lần 3): mỗi lần hủy sinh một dòng mức 50 "Lỗi không xác định" — "Không phục vụ được index.html (ECONNABORTED)".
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

// ---------------------------------------------------------------------------------------------
/**
 * MA TRẬN NGẮT KẾT NỐI (lần 4, quyết định 13.30 — "thứ người chưa đăng nhập tự gây ra được thì không được sinh log
 * mức error"). Mỗi ô gửi một yêu cầu thô rồi ngắt theo một kiểu; không ô nào cần đăng nhập.
 */
type AbortMode =
  | 'dong-ngay' // close() ngay sau khi gửi (FIN)
  | 'rst-ngay' // RST ngay sau khi gửi
  | 'dong-nua-chung' // chỉ đóng chiều gửi (half-close), vẫn đọc cho tới khi máy chủ đóng
  | 'dong-khi-co-du-lieu' // close() khi nhận byte đầu tiên
  | 'rst-khi-co-du-lieu' // RST khi nhận byte đầu tiên
  | 'rst-sau-64k' // RST sau khi đã nhận 64 KB (giữa lúc tải tệp lớn)
  | 'ngung-doc-roi-rst'; // ngừng đọc 120 ms (bộ đệm đầy) rồi RST

function fire(port: number, payload: string | Buffer, mode: AbortMode): Promise<void> {
  return new Promise((resolve) => {
    let received = 0;
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      resolve();
    };
    const s: Socket = connect(port, '127.0.0.1', () => {
      s.write(payload, () => {
        if (mode === 'dong-ngay') {
          s.destroy();
          finish();
        } else if (mode === 'rst-ngay') {
          s.resetAndDestroy();
          finish();
        } else if (mode === 'dong-nua-chung') {
          s.end();
        } else if (mode === 'ngung-doc-roi-rst') {
          s.pause();
          setTimeout(() => {
            s.resetAndDestroy();
            finish();
          }, 120);
        }
      });
    });
    s.on('data', (d: Buffer) => {
      received += d.length;
      if (mode === 'dong-khi-co-du-lieu') {
        s.destroy();
        finish();
      } else if (mode === 'rst-khi-co-du-lieu' || (mode === 'rst-sau-64k' && received >= 65536)) {
        s.resetAndDestroy();
        finish();
      }
    });
    s.on('error', finish);
    s.on('close', finish);
    setTimeout(() => {
      s.destroy();
      finish();
    }, 3000);
  });
}

const HOST = 'Host: localhost\r\n';
const get = (url: string, extra = ''): string => `GET ${url} HTTP/1.1\r\n${HOST}${extra}\r\n`;
const head = (url: string): string => `HEAD ${url} HTTP/1.1\r\n${HOST}\r\n`;
const LOGIN_JSON = JSON.stringify({ username: 'khong.ton.tai', password: 'Sai-Mat-Khau#2026aB' });
/** POST với `Content-Length` khai báo `declared` nhưng chỉ gửi `body` (có thể ngắn hơn → thân gửi dở). */
const post = (url: string, body: string | Buffer, declared: number, extra = ''): Buffer =>
  Buffer.concat([Buffer.from(`POST ${url} HTTP/1.1\r\n${HOST}Content-Type: application/json\r\nOrigin: http://localhost:5173\r\nContent-Length: ${declared}\r\n${extra}\r\n`), Buffer.from(body)]);
const LOGIN_GZIP = gzipSync(Buffer.from(LOGIN_JSON));

const MATRIX: Array<[string, string | Buffer, AbortMode[]]> = [
  ['GET /', get('/'), ['dong-ngay', 'rst-ngay', 'dong-nua-chung', 'dong-khi-co-du-lieu', 'rst-khi-co-du-lieu']],
  ['GET /bao-cao/abc (route của SPA)', get('/bao-cao/abc'), ['dong-ngay', 'rst-ngay', 'dong-khi-co-du-lieu']],
  ['HEAD /', head('/'), ['dong-ngay', 'rst-ngay', 'dong-nua-chung']],
  ['HEAD /assets/lon.js', head('/assets/lon.js'), ['dong-ngay', 'rst-ngay']],
  ['GET /assets/lon.js (6 MB)', get('/assets/lon.js'), ['dong-ngay', 'rst-ngay', 'dong-nua-chung', 'rst-khi-co-du-lieu', 'rst-sau-64k', 'ngung-doc-roi-rst']],
  ['GET /assets/lon.js kèm Range', get('/assets/lon.js', 'Range: bytes=100-5000000\r\n'), ['rst-sau-64k']],
  ['GET / kèm Range không thỏa', get('/', 'Range: bytes=999999999-\r\n'), ['dong-ngay', 'rst-ngay']],
  ['GET /khong-co.txt (404)', get('/khong-co.txt'), ['dong-ngay', 'rst-ngay']],
  ['pipelining 6 × GET /', get('/').repeat(6), ['dong-ngay', 'rst-ngay', 'rst-khi-co-du-lieu']],
  ['pipelining hỗn hợp (/, tệp lớn, healthz, SPA, HEAD)', get('/') + get('/assets/lon.js') + get('/api/healthz') + get('/bao-cao/x') + head('/'), ['dong-ngay', 'rst-ngay', 'rst-sau-64k']],
  ['GET /api/healthz', get('/api/healthz'), ['dong-ngay', 'rst-ngay']],
  ['GET /api/auth/me (401)', get('/api/auth/me'), ['dong-ngay', 'rst-ngay']],
  ['GET /api/users/%E0%A4%A (URI hỏng)', get('/api/users/%E0%A4%A'), ['dong-ngay', 'rst-ngay']],
  ['POST /api/auth/login đủ thân', post('/api/auth/login', LOGIN_JSON, Buffer.byteLength(LOGIN_JSON)), ['dong-ngay', 'rst-ngay', 'dong-nua-chung']],
  ['POST /api/auth/login thân gửi dở', post('/api/auth/login', LOGIN_JSON.slice(0, 10), 500), ['dong-ngay', 'rst-ngay', 'dong-nua-chung']],
  ['POST /api/auth/login gzip gửi dở', post('/api/auth/login', LOGIN_GZIP.subarray(0, 12), LOGIN_GZIP.length, 'Content-Encoding: gzip\r\n'), ['dong-ngay', 'rst-ngay', 'dong-nua-chung']],
  ['POST /api/reports thân gửi dở (chưa đăng nhập)', post('/api/reports', '{"periodId":"x', 4000), ['dong-ngay', 'rst-ngay']],
  ['PUT /api/reports/abc/values chunked gửi dở', Buffer.from(`PUT /api/reports/abc/values HTTP/1.1\r\n${HOST}Content-Type: application/json\r\nTransfer-Encoding: chunked\r\n\r\n5\r\n{"val\r\n`), ['dong-ngay', 'rst-ngay', 'dong-nua-chung']],
  ['POST kèm Expect: 100-continue rồi bỏ', Buffer.from(`POST /api/auth/login HTTP/1.1\r\n${HOST}Content-Type: application/json\r\nContent-Length: 50\r\nExpect: 100-continue\r\n\r\n`), ['dong-ngay', 'rst-ngay']],
  ['GET / HTTP/1.0', 'GET / HTTP/1.0\r\n\r\n', ['dong-ngay', 'rst-ngay']],
];
const PER_CELL = 6;

describe('13.30 — ma trận ngắt kết nối của người chưa đăng nhập: không sinh log mức error, không in gì ra stderr', () => {
  it('ma trận đủ rộng: có đóng thường, RST, đóng nửa chừng, ngắt giữa lúc tải tệp lớn, pipelining, thân gửi dở', () => {
    const cells = MATRIX.flatMap(([name, , modes]) => modes.map((m) => `${name} [${m}]`));
    expect(cells.length).toBeGreaterThanOrEqual(50);
    expect(new Set(MATRIX.flatMap(([, , modes]) => modes)).size).toBe(7);
  });

  it.each(MATRIX)(
    '%s',
    async (_name, payload, modes) => {
      await withLoggedServer(async ({ port, entries, stderr }) => {
        for (const mode of modes) {
          for (let i = 0; i < PER_CELL; i++) await fire(port, payload, mode);
          // Một loạt đồng thời cho mỗi kiểu.
          await Promise.all(Array.from({ length: PER_CELL }, () => fire(port, payload, mode)));
        }
        await sleep(300);
        const all = entries();
        expect(
          all.filter((e) => e.level >= 50).map((e) => `${e.level} ${e.msg ?? ''} ${e.err?.message ?? ''}`),
          'ngắt kết nối là tình huống do client gây ra, không phải lỗi máy chủ',
        ).toEqual([]);
        expect(all.some((e) => String(e.err?.message ?? '').includes('index.html'))).toBe(false);
        // Không có gì bị in thẳng ra stderr (ví dụ stack trace của trình xử lý lỗi mặc định).
        expect(stderr()).toBe('');
        // Máy chủ vẫn phục vụ đầy đủ sau đó.
        expect(await fetchStatusLine(port, '/')).toBe('HTTP/1.1 200 OK');
        expect(await fetchStatusLine(port, '/api/healthz')).toBe('HTTP/1.1 200 OK');
      });
    },
    60_000,
  );

  it('không phải ma trận rỗng: yêu cầu bị ngắt vẫn tới được ứng dụng (có dòng log truy cập dưới mức error cho yêu cầu bị ngắt)', async () => {
    await withLoggedServer(async ({ port, entries }) => {
      for (let i = 0; i < 10; i++) await fire(port, get('/'), 'dong-ngay');
      for (let i = 0; i < 10; i++) await fire(port, get('/assets/lon.js'), 'rst-sau-64k');
      for (let i = 0; i < 10; i++) await fire(port, post('/api/auth/login', LOGIN_JSON.slice(0, 10), 500), 'rst-ngay');
      await sleep(300);
      const all = entries();
      expect(all.filter((e) => e.level >= 50)).toEqual([]);
      for (const url of ['/', '/assets/lon.js', '/api/auth/login']) {
        expect(all.filter((e) => e.req?.url === url && e.level < 50).length, url).toBeGreaterThanOrEqual(3);
      }
      expect(all.some((e) => e.msg === 'request aborted')).toBe(true);
    });
  });

  it('đối chứng chiều ngược lại: thiếu index.html (lỗi máy chủ thật) vẫn sinh log mức error kể cả khi client nhận đủ phản hồi; tệp có lại thì hết', async () => {
    await withLoggedServer(async ({ port, dir, entries }) => {
      const index = path.join(dir, 'index.html');
      const backup = `${index}.bak`;
      const { renameSync } = await import('node:fs');
      renameSync(index, backup);
      try {
        expect(await fetchStatusLine(port, '/')).toBe('HTTP/1.1 500 Internal Server Error');
        await sleep(100);
        const errors = entries().filter((e) => e.level >= 50);
        expect(errors.some((e) => String(e.err?.message ?? '').includes('index.html') && String(e.err?.message ?? '').includes('ENOENT'))).toBe(true);
      } finally {
        renameSync(backup, index);
      }
      expect(await fetchStatusLine(port, '/')).toBe('HTTP/1.1 200 OK');
    });
  });
});
