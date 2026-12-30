// Đường dẫn gốc nq04/, nạp .env và quy đổi đường dẫn CSDL. Dùng chung cho Prisma CLI và ứng dụng.
import { config } from 'dotenv';
import { existsSync, mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CSDL_MAC_DINH = 'file:./du-lieu/nq04.db';
export const THU_MUC_TEP_MAC_DINH = './du-lieu/tep';
export const THU_MUC_SAO_LUU_MAC_DINH = './sao-luu';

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

// Dữ liệu gốc của danh mục nhiệm vụ (ARCHITECTURE.md mục 17.2).
export const TEP_DANH_MUC_GOC = join(THU_MUC_GOC, 'prisma', 'du-lieu-goc', 'danh-muc-nhiem-vu.json');

// Đường dẫn tuyệt đối của kho tệp; tương đối thì tính từ nq04/. Không tạo thư mục ở đây.
export function quyDoiThuMucTep(duongDan: string): string {
  return resolve(THU_MUC_GOC, duongDan);
}

// Đường dẫn tuyệt đối của thư mục sao lưu; tương đối thì tính từ nq04/. Không tạo thư mục ở đây.
export function quyDoiThuMucSaoLuu(duongDan: string): string {
  return resolve(THU_MUC_GOC, duongDan);
}

// Chỉ đọc nq04/.env (nếu có); biến môi trường đã đặt sẵn được giữ nguyên.
export function napTepEnv(): void {
  config({ path: join(THU_MUC_GOC, '.env'), quiet: true });
}

// Phân giải liên kết tượng trưng của phần đường dẫn đã tồn tại; phần chưa có thì giữ nguyên.
function duongThat(duongDan: string): string {
  try {
    return realpathSync.native(duongDan);
  } catch {
    const cha = dirname(duongDan);
    return cha === duongDan ? duongDan : join(duongThat(cha), basename(duongDan));
  }
}

// relative() của Windows không phân biệt hoa thường.
function namTrong(thuMuc: string, duongDan: string): boolean {
  const r = relative(thuMuc, duongDan);
  return r !== '..' && !r.startsWith(`..${sep}`) && !isAbsolute(r);
}

/**
 * Kho tệp không được đặt ở đây (mục 17.11.3, 17.11.20): trong nq04/ thì chỉ được nằm trong nq04/du-lieu/.
 * Xét cả đường dẫn như đã ghi (liên kết nằm trong dist/ mà trỏ ra ngoài vẫn được phục vụ công khai) và đường dẫn thật
 * (liên kết ở ngoài mà trỏ vào src/).
 */
export function namTrongThuMucCam(duongDanTuyetDoi: string): boolean {
  const cam = (goc: string, p: string): boolean => namTrong(goc, p) && !namTrong(join(goc, 'du-lieu'), p);
  return cam(THU_MUC_GOC, duongDanTuyetDoi) || cam(duongThat(THU_MUC_GOC), duongThat(duongDanTuyetDoi));
}

// Mã, thư viện và thư mục phục vụ web: cập nhật phần mềm ghi đè chúng, và không được để bản sao lưu lọt ra web.
const THU_MUC_MA = ['app', 'dist', 'docs', 'mocks', 'node_modules', 'prisma', 'public', 'scripts', 'src', 'tests'];

/**
 * Bản sao lưu (chứa mọi số liệu và mã băm mật khẩu) không được là chính nq04/ hay nằm trong thư mục mã, thư mục
 * phục vụ web của nó (mục 21.7). Xét cả đường dẫn như đã ghi và đường dẫn thật, như kho tệp.
 */
export function namTrongThuMucCamSaoLuu(duongDanTuyetDoi: string): boolean {
  const cam = (goc: string, p: string): boolean =>
    relative(goc, p) === '' || THU_MUC_MA.some((t) => namTrong(join(goc, t), p));
  return cam(THU_MUC_GOC, duongDanTuyetDoi) || cam(duongThat(THU_MUC_GOC), duongThat(duongDanTuyetDoi));
}

/** Thư mục sao lưu và kho tệp không được trùng hay chứa nhau: bản sao trong <sao lưu>/tep sẽ đè lên kho. */
export function chongKhoTep(thuMucSaoLuu: string, thuMucTep: string): boolean {
  const chong = (a: string, b: string): boolean => namTrong(a, b) || namTrong(b, a);
  return chong(thuMucSaoLuu, thuMucTep) || chong(duongThat(thuMucSaoLuu), duongThat(thuMucTep));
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

/** URL đã quy đổi trỏ tới tệp chưa có: mở nó sẽ tạo ra một CSDL rỗng. Chỉ đọc, không tạo gì. */
export function thieuTepCsdl(url: string): boolean {
  const duongDan = url.slice('file:'.length);
  return duongDan !== ':memory:' && !existsSync(duongDan);
}

// Quy đổi đường dẫn và tạo thư mục chứa tệp CSDL nếu chưa có.
export function chuanBiCsdl(url: string): string {
  const ketQua = quyDoiUrlCsdl(url);
  const duongDan = ketQua.slice('file:'.length);
  if (duongDan !== ':memory:') mkdirSync(dirname(duongDan), { recursive: true });
  return ketQua;
}
