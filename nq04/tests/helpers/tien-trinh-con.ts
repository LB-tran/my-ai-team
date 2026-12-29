// Đọc một tệp .xlsx trong tiến trình con có TRẦN BỘ NHỚ và HẠN THỜI GIAN.
// Dùng cho các tệp cố tình làm bộ đọc treo hoặc hết bộ nhớ: nếu mã còn lỗi thì chỉ tiến trình con bị hủy.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { inject } from 'vitest';

const GOC = path.resolve(import.meta.dirname, '..', '..');
// Nạp tsx ngay trong tiến trình con (--import), KHÔNG qua lệnh `tsx`: lệnh đó bật thêm một tiến trình cháu,
// trần bộ nhớ không áp vào nó và hủy tiến trình con thì nó vẫn chạy.
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;
const LENH = path.join(GOC, 'tests', 'helpers', 'chay-doc-tep.ts');

export interface KetQuaDocCon {
  /** `xong`: tiến trình con tự kết thúc và in kết quả. `qua-han`: quá hạn, bị hủy. `chet`: tự chết (hết bộ nhớ...). */
  ketThuc: 'xong' | 'qua-han' | 'chet';
  /** Thời gian cả tiến trình con (gồm lúc khởi động), mili giây. */
  tongMs: number;
  /** Thời gian riêng của hàm đọc tệp, mili giây (chỉ có khi `xong`). */
  ms?: number;
  ok?: boolean;
  soDong?: number;
  code?: string;
  cau?: string;
  tinHieu?: string | null;
}

export interface GioiHanCon {
  /** Hạn cho cả tiến trình con. Mặc định 20 giây. */
  hanMs?: number;
  /** Trần vùng nhớ của V8 (--max-old-space-size). Mặc định 256 MB. */
  boNhoMb?: number;
}

export function docTrongTienTrinhCon(tep: Buffer, gioiHan: GioiHanCon = {}): Promise<KetQuaDocCon> {
  const hanMs = gioiHan.hanMs ?? 20_000;
  const thuMuc = path.join(inject('thuMucTam'), 'doc-tep-con');
  mkdirSync(thuMuc, { recursive: true });
  const duongDan = path.join(thuMuc, `${randomUUID()}.xlsx`);
  writeFileSync(duongDan, tep);

  return new Promise((xong) => {
    const t0 = performance.now();
    const con = spawn(process.execPath, [`--max-old-space-size=${gioiHan.boNhoMb ?? 256}`, '--import', TSX, LENH, duongDan], {
      cwd: GOC,
      stdio: ['ignore', 'pipe', 'ignore'],
      env: { ...process.env, NODE_ENV: 'test' },
    });
    let ra = '';
    let quaHan = false;
    con.stdout.on('data', (khoi: Buffer) => (ra += khoi.toString('utf8')));
    // Chỉ hủy đúng tiến trình con do chính hàm này bật.
    const hen = setTimeout(() => {
      quaHan = true;
      con.kill('SIGKILL');
    }, hanMs);
    con.on('close', (ma, tinHieu) => {
      clearTimeout(hen);
      rmSync(duongDan, { force: true });
      const tongMs = Math.round(performance.now() - t0);
      const dong = /^KET_QUA (.+)$/m.exec(ra);
      if (quaHan) xong({ ketThuc: 'qua-han', tongMs, tinHieu });
      else if (ma === 0 && dong) xong({ ketThuc: 'xong', tongMs, ...(JSON.parse(dong[1]!) as object) });
      else xong({ ketThuc: 'chet', tongMs, tinHieu });
    });
  });
}
