// Đường dẫn gốc nq04/, nạp .env và quy đổi đường dẫn CSDL. Dùng chung cho Prisma CLI và ứng dụng.
import { config } from 'dotenv';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CSDL_MAC_DINH = 'file:./du-lieu/nq04.db';

// Đi ngược lên tới package.json của nq04, đúng cả khi chạy từ src/ lẫn dist/server/.
function timThuMucGoc(): string {
  let thuMuc = dirname(fileURLToPath(import.meta.url));
  for (;;) {
    const tep = join(thuMuc, 'package.json');
    if (existsSync(tep) && JSON.parse(readFileSync(tep, 'utf8')).name === 'nq04-theo-doi') {
      return thuMuc;
    }
    const cha = dirname(thuMuc);
    if (cha === thuMuc) throw new Error('Không tìm thấy thư mục gốc của hệ thống (package.json).');
    thuMuc = cha;
  }
}

export const THU_MUC_GOC = timThuMucGoc();

// Chỉ đọc nq04/.env (nếu có); biến môi trường đã đặt sẵn được giữ nguyên.
export function napTepEnv(): void {
  config({ path: join(THU_MUC_GOC, '.env'), quiet: true });
}

// Đổi "file:..." tương đối thành tuyệt đối theo nq04/.
export function quyDoiUrlCsdl(url: string): string {
  if (!url.startsWith('file:')) throw new Error('DATABASE_URL phải có dạng file:<đường dẫn>.');
  const duongDan = url.slice('file:'.length);
  if (duongDan === '') throw new Error('DATABASE_URL thiếu đường dẫn tệp CSDL.');
  if (duongDan === ':memory:') return url;
  const tuyetDoi = isAbsolute(duongDan) ? duongDan : resolve(THU_MUC_GOC, duongDan);
  return `file:${tuyetDoi}`;
}

// Quy đổi đường dẫn và tạo thư mục chứa tệp CSDL nếu chưa có.
export function chuanBiCsdl(url: string): string {
  const ketQua = quyDoiUrlCsdl(url);
  const duongDan = ketQua.slice('file:'.length);
  if (duongDan !== ':memory:') mkdirSync(dirname(duongDan), { recursive: true });
  return ketQua;
}
