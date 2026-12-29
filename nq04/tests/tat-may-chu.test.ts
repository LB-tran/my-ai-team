// Tắt máy chủ chủ động (ARCHITECTURE.md mục 10; AUDIT.md INFO-06, lượt kiểm 2).
// Chạy đúng tệp máy chủ thật (src/api/server.ts) trong một tiến trình con, CSDL tạm NGOÀI kho mã, cổng tự chọn.
// Chỉ gửi tín hiệu cho tiến trình con do chính test bật.
// Trên Windows, Node không gửi được SIGINT/SIGTERM/SIGHUP cho tiến trình con theo cách người dùng đóng cửa sổ,
// nên nhóm test này chỉ chạy trên hệ khác Windows; trên Windows phải thử tay (đã ghi ở AUDIT.md).
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, inject, it } from 'vitest';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;
const LA_WINDOWS = process.platform === 'win32';

const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

function congTrong(): Promise<number> {
  return new Promise((xong, loi) => {
    const s = net.createServer();
    s.once('error', loi);
    s.listen(0, '127.0.0.1', () => {
      const cong = (s.address() as net.AddressInfo).port;
      s.close(() => xong(cong));
    });
  });
}

interface MayChu {
  con: ChildProcess;
  cong: number;
  tep: string;
  ra: () => string;
  thoat: Promise<{ ma: number | null; tinHieu: NodeJS.Signals | null; luc: number }>;
}

const dangChay: ChildProcess[] = [];

async function batMayChu(): Promise<MayChu> {
  const thuMuc = path.join(inject('thuMucTam'), 'tat-may-chu');
  mkdirSync(thuMuc, { recursive: true });
  const tep = path.join(thuMuc, `${randomUUID()}.db`);
  copyFileSync(inject('tepKhuon'), tep);
  const cong = await congTrong();
  const con = spawn(process.execPath, ['--import', TSX, path.join(GOC, 'src', 'api', 'server.ts')], {
    cwd: GOC,
    env: {
      ...process.env,
      DATABASE_URL: `file:${tep}`,
      PORT: String(cong),
      HOST: '127.0.0.1',
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  dangChay.push(con);
  let ra = '';
  con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
  con.stderr!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
  const thoat = new Promise<{ ma: number | null; tinHieu: NodeJS.Signals | null; luc: number }>((r) =>
    con.once('exit', (ma, tinHieu) => r({ ma, tinHieu, luc: Date.now() })),
  );
  for (let i = 0; i < 400 && !ra.includes('Hệ thống đã chạy') && con.exitCode === null; i++) await ngu(100);
  if (!ra.includes('Hệ thống đã chạy')) throw new Error(`Máy chủ thử không lên được: ${ra.slice(0, 400)}`);
  return { con, cong, tep, ra: () => ra, thoat };
}

afterEach(() => {
  // Dọn đúng các tiến trình con của test này nếu test hỏng giữa chừng.
  for (const con of dangChay.splice(0)) if (con.exitCode === null && con.signalCode === null) con.kill('SIGKILL');
});

describe.skipIf(LA_WINDOWS)('Tắt máy chủ bằng tín hiệu (INFO-06)', () => {
  it.each(['SIGINT', 'SIGTERM', 'SIGHUP'] as const)(
    '%s khi máy chủ đang rỗi: thoát mã 0 trong dưới 2 giây, đoạn tắt chỉ chạy một lần, CSDL đóng sạch',
    async (tinHieu) => {
      const mc = await batMayChu();
      const r = await fetch(`http://127.0.0.1:${mc.cong}/api/he-thong/trang-thai`);
      expect(r.status).toBe(200);
      await r.text();
      const t = Date.now();
      mc.con.kill(tinHieu);
      mc.con.kill(tinHieu);
      const kq = await mc.thoat;
      expect({ ma: kq.ma, tinHieu: kq.tinHieu }).toEqual({ ma: 0, tinHieu: null });
      expect(kq.luc - t).toBeLessThan(2000);
      expect(mc.ra().split('Đang tắt hệ thống...').length - 1).toBe(1);
      // Đóng sạch: không còn tệp WAL dở cạnh tệp CSDL.
      expect(existsSync(`${mc.tep}-wal`)).toBe(false);
      // Cổng đã được trả lại.
      await expect(fetch(`http://127.0.0.1:${mc.cong}/api/he-thong/trang-thai`)).rejects.toThrow();
    },
  );

  it('còn một kết nối dở (yêu cầu gửi chưa xong): vẫn thoát mã 0, sau khoảng 3 giây, không quá 6 giây', async () => {
    const mc = await batMayChu();
    const o = net.connect(mc.cong, '127.0.0.1');
    o.on('error', () => undefined);
    await new Promise<void>((r) => o.once('connect', () => r()));
    // Gửi nửa yêu cầu rồi để đó: kết nối này không rỗi nên không bị đóng ngay.
    o.write(`POST /api/auth/login HTTP/1.1\r\nHost: 127.0.0.1:${mc.cong}\r\nContent-Type: application/json\r\nContent-Length: 100\r\n\r\n{"tenDangNhap":`);
    await ngu(300);
    const t = Date.now();
    mc.con.kill('SIGTERM');
    const kq = await mc.thoat;
    o.destroy();
    expect({ ma: kq.ma, tinHieu: kq.tinHieu }).toEqual({ ma: 0, tinHieu: null });
    expect(kq.luc - t).toBeGreaterThanOrEqual(2500);
    expect(kq.luc - t).toBeLessThan(6500);
    expect(existsSync(`${mc.tep}-wal`)).toBe(false);
  });

  it('cổng đang bận: báo đúng câu tiếng Việt và thoát mã 1 (chay.bat dựa vào mã này)', async () => {
    const mc = await batMayChu();
    const tep2 = path.join(inject('thuMucTam'), 'tat-may-chu', `${randomUUID()}.db`);
    copyFileSync(inject('tepKhuon'), tep2);
    const con2 = spawn(process.execPath, ['--import', TSX, path.join(GOC, 'src', 'api', 'server.ts')], {
      cwd: GOC,
      env: { ...process.env, DATABASE_URL: `file:${tep2}`, PORT: String(mc.cong), HOST: '127.0.0.1', NODE_ENV: 'test', LOG_LEVEL: 'silent' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    dangChay.push(con2);
    let ra2 = '';
    con2.stdout!.on('data', (d: Buffer) => (ra2 += d.toString('utf8')));
    con2.stderr!.on('data', (d: Buffer) => (ra2 += d.toString('utf8')));
    const ma2 = await new Promise<number | null>((r) => con2.once('exit', (ma) => r(ma)));
    expect(ma2).toBe(1);
    expect(ra2).toContain(`Cổng ${mc.cong} đang được dùng. Có thể hệ thống đã chạy ở một cửa sổ khác.`);
    // Máy chủ đầu không bị ảnh hưởng.
    expect((await fetch(`http://127.0.0.1:${mc.cong}/api/he-thong/trang-thai`)).status).toBe(200);
    mc.con.kill('SIGTERM');
    expect((await mc.thoat).ma).toBe(0);
  });
});
