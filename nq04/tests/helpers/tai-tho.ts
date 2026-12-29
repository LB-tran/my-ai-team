// Máy chủ HTTP thật trên cổng tự chọn và socket thô, cho các ca tải tệp "giữa chừng" (đang tải thì chen lượt khác,
// ngắt kết nối). Cùng cách làm với tests/dot2-tep.test.ts; tách ra đây để test của đợt 3 dùng lại.
import { existsSync, readdirSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { KIEU_PDF } from './dot-2';
import { COOKIE } from './khach';
import type { Khach } from './khach';
import type { BoThu } from './ung-dung';

export const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
export async function choDen(dieuKien: () => boolean | Promise<boolean>, ten: string, hanMs = 8000): Promise<void> {
  const het = Date.now() + hanMs;
  for (;;) {
    if (await dieuKien()) return;
    if (Date.now() > het) throw new Error(`Quá hạn chờ: ${ten}`);
    await ngu(20);
  }
}

/** Mọi tệp (không kể thư mục) dưới kho, đường dẫn tương đối dùng "/". */
export function lietKe(goc: string): string[] {
  if (!existsSync(goc)) return [];
  return (readdirSync(goc, { recursive: true, withFileTypes: true }) as Dirent[])
    .filter((d) => d.isFile())
    .map((d) => path.relative(goc, path.join(d.parentPath, d.name)).split(path.sep).join('/'))
    .sort();
}
export const tepTam = (goc: string): string[] => lietKe(goc).filter((t) => t.startsWith('tam/'));
export const tepChinhThuc = (goc: string): string[] => lietKe(goc).filter((t) => !t.startsWith('tam/'));

export interface MayChuThu {
  cong: number;
  dong(): Promise<void>;
}
export function moCong(bo: BoThu): Promise<MayChuThu> {
  return new Promise((xong) => {
    const s = http.createServer(bo.app);
    s.listen(0, '127.0.0.1', () =>
      xong({
        cong: (s.address() as net.AddressInfo).port,
        dong: () =>
          new Promise<void>((r) => {
            s.closeAllConnections();
            s.close(() => r());
          }),
      }),
    );
  });
}

export interface TaiTho {
  o: net.Socket;
  gui(khoi: Buffer | string): Promise<void>;
  ngat(): void;
  /** Phản hồi nhận được khi kết nối đóng; `status` là NaN nếu chưa có dòng trạng thái. */
  ket: Promise<{ status: number; than: string; body: { error?: { code?: string; message?: string }; data?: unknown } }>;
}
/** Mở một yêu cầu tải tệp, gửi xong phần header rồi DỪNG: test tự quyết gửi thân lúc nào, bao nhiêu. */
export function moTaiTho(cong: number, k: Khach, phuongThuc: 'POST' | 'PUT', url: string, dau: Record<string, string>): Promise<TaiTho> {
  return new Promise((xong, hong) => {
    const o = net.connect(cong, '127.0.0.1');
    let nhan = Buffer.alloc(0);
    o.on('data', (d: Buffer) => (nhan = Buffer.concat([nhan, d])));
    const ket = new Promise<Awaited<TaiTho['ket']>>((r) =>
      o.on('close', () => {
        const chu = nhan.toString('utf8');
        const tach = chu.indexOf('\r\n\r\n');
        const than = tach < 0 ? '' : chu.slice(tach + 4);
        let body: Awaited<TaiTho['ket']>['body'] = {};
        try {
          body = JSON.parse(than) as typeof body;
        } catch {
          // Thân không phải JSON (kết nối bị ngắt).
        }
        r({ status: Number(/^HTTP\/1\.1 (\d{3})/.exec(chu)?.[1] ?? NaN), than, body });
      }),
    );
    o.on('error', () => undefined);
    o.once('error', hong);
    o.once('connect', () => {
      const dong = [
        `${phuongThuc} ${url} HTTP/1.1`,
        `Host: 127.0.0.1:${cong}`,
        `Cookie: ${COOKIE}=${encodeURIComponent(k.token ?? '')}`,
        `X-CSRF-Token: ${k.csrf ?? ''}`,
        `Content-Type: ${KIEU_PDF}`,
        'Connection: close',
        ...Object.entries(dau).map(([ten, v]) => `${ten}: ${v}`),
        '',
        '',
      ].join('\r\n');
      o.write(dong, () =>
        xong({
          o,
          gui: (khoi) => new Promise<void>((r) => (o.destroyed ? r() : o.write(khoi, () => r()))),
          ngat: () => o.destroy(),
          ket,
        }),
      );
    });
  });
}
