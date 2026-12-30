// Đọc tệp .xlsx từ người dùng thành các dòng chữ (ARCHITECTURE.md mục 6.5). Tệp vào không đáng tin, nên mọi việc
// đọc chạy trong luồng phụ (doc-tep-xlsx-luong.ts) có trần bộ nhớ và thời gian: tệp xấu kiểu gì cũng chỉ làm hỏng
// lượt đọc của chính nó, máy chủ vẫn trả lời người khác.
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { AppError, fileInvalid, payloadTooLarge, rateLimited } from '@/core/errors';
import type { DongTho } from '@/core/nhap-danh-sach';
import type { DongThoTaiSan } from '@/core/tai-san';
import { CAU_KHONG_PHAI_XLSX } from './doc-tep-xlsx-quet';
import type { KetQuaLuong, LoaiTepExcel } from './doc-tep-xlsx-luong';
import { kiemThongDiep } from './doc-tep-xlsx-thong-diep';

/** MB. Danh mục dự án, nhà đất theo mục 19.6.1. */
const KICH_THUOC_TOI_DA: Readonly<Record<LoaiTepExcel, number>> = { DON_VI: 2, TAI_SAN: 5 };
const THOI_GIAN_TOI_DA_MS = 10_000;
const BO_NHO_TOI_DA_MB = 256;
const NHIP_CANH_MS = 100;

const CAU_DANG_BAN = 'Hệ thống đang đọc một tệp khác. Thử lại sau ít phút.';
const CAU_KHONG_DOC_DUOC = 'Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại.';

/**
 * Mã luồng phụ khi chạy từ nguồn TypeScript (dev, test): Node không tự hiểu lối tắt "@/", nên gói bằng esbuild một
 * lần cho cả tiến trình. Nạp tsx trong từng luồng cũng được nhưng mỗi lượt đọc chậm thêm khoảng 0,2 giây.
 */
let maNguon: Promise<string> | undefined;
const goiMaNguon = (duong: URL): Promise<string> =>
  (maNguon ??= import('esbuild').then(async ({ build }) => {
    const r = await build({ entryPoints: [fileURLToPath(duong)], bundle: true, platform: 'node', format: 'cjs', target: 'node22', write: false, logLevel: 'silent' });
    return r.outputFiles[0]!.text;
  }));

async function moLuong(tep: Buffer): Promise<Worker> {
  const tuNguon = import.meta.url.endsWith('.ts');
  // Bản gói nằm cạnh index.js.
  const ma = tuNguon
    ? await goiMaNguon(new URL('./doc-tep-xlsx-luong.ts', import.meta.url))
    : new URL('./doc-tep-xlsx-luong.js', import.meta.url);
  // Chép ra vùng nhớ riêng: Buffer nhỏ nằm chung vùng nhớ với dữ liệu khác của máy chủ.
  const byte = new Uint8Array(tep);
  return new Worker(ma, {
    eval: tuNguon,
    workerData: byte,
    transferList: [byte.buffer],
    env: {}, // biến môi trường có thể chứa bí mật
    execArgv: [],
    resourceLimits: { maxOldGenerationSizeMb: BO_NHO_TOI_DA_MB },
  });
}

/**
 * Canh bộ nhớ từ luồng chính. `resourceLimits` bị vô hiệu khi máy chủ chạy với NODE_OPTIONS=--max-old-space-size,
 * nên không dựa riêng vào nó. Trả hàm ngừng canh.
 */
function canhBoNho(luong: Worker, quaTran: () => void): () => void {
  let dangHoi = false;
  const nhip = setInterval(() => {
    // Node 22 bản cũ chưa có hàm này: khi đó chỉ còn resourceLimits và trần thời gian.
    if (dangHoi || typeof luong.getHeapStatistics !== 'function') return;
    dangHoi = true;
    luong.getHeapStatistics().then(
      (t) => {
        dangHoi = false;
        if (t.total_heap_size > BO_NHO_TOI_DA_MB * 1.25 * 1024 * 1024) quaTran();
      },
      () => {}, // luồng đã kết thúc
    );
  }, NHIP_CANH_MS);
  return () => clearInterval(nhip);
}

/** Chờ luồng phụ trả kết quả. Mọi đường ra đều gỡ hẹn giờ và kết thúc luồng trước khi trả về. */
async function docTrongLuong(tep: Buffer, loai: LoaiTepExcel): Promise<Exclude<KetQuaLuong, { loi: unknown }>> {
  let luong: Worker | undefined;
  let hen: NodeJS.Timeout | undefined;
  let ngungCanh: (() => void) | undefined;
  let thongDiep: unknown;
  try {
    const l = (luong = await moLuong(tep));
    thongDiep = await new Promise<unknown>((xong, hong) => {
      hen = setTimeout(() => xong(null), THOI_GIAN_TOI_DA_MS);
      ngungCanh = canhBoNho(l, () => xong(null));
      l.once('message', xong);
      l.once('messageerror', () => xong(null));
      // Gồm cả hết bộ nhớ. Dùng `on`: lỗi đến muộn mà không ai nghe thì làm chết tiến trình.
      l.on('error', (e: Error & { code?: string }) => {
        // Bản cài thiếu tệp luồng phụ: lỗi của hệ thống, không đổ cho tệp của người dùng.
        if (e.code === 'ERR_MODULE_NOT_FOUND' || e.code === 'MODULE_NOT_FOUND') hong(e);
        else xong(null);
      });
      l.once('exit', () => xong(null));
      // Loại tệp là hằng của mã nguồn, gửi riêng để dữ liệu mở luồng chỉ gồm các byte của tệp.
      l.postMessage(loai);
    });
  } finally {
    clearTimeout(hen);
    ngungCanh?.();
    await luong?.terminate();
  }
  const ket = kiemThongDiep(thongDiep, loai);
  if (!ket) throw fileInvalid(CAU_KHONG_DOC_DUOC);
  if ('loi' in ket) throw new AppError(ket.loi.code, ket.loi.cau);
  return ket;
}

let dangDoc = false;

/**
 * Mọi lỗi của tệp → FILE_INVALID với câu tiếng Việt, không lộ lỗi của thư viện.
 * Mỗi lúc chỉ đọc một tệp; lượt đến khi đang bận bị từ chối ngay, để các tệp chờ không chiếm bộ nhớ.
 */
async function docTep(tep: Buffer, loai: LoaiTepExcel): Promise<Exclude<KetQuaLuong, { loi: unknown }>> {
  if (dangDoc) throw rateLimited(CAU_DANG_BAN);
  const toiDa = KICH_THUOC_TOI_DA[loai];
  if (tep.length > toiDa * 1024 * 1024) throw payloadTooLarge(`Tệp lớn hơn ${toiDa} MB.`);
  if (tep.length === 0) throw fileInvalid('Tệp rỗng.');
  if (tep.length < 22 || tep.readUInt32LE(0) !== 0x04034b50) throw fileInvalid(CAU_KHONG_PHAI_XLSX);
  dangDoc = true;
  try {
    return await docTrongLuong(tep, loai);
  } finally {
    dangDoc = false;
  }
}

/** Danh sách đơn vị (mục 6.5). */
export async function docDanhSachDonVi(tep: Buffer): Promise<DongTho[]> {
  const ket = await docTep(tep, 'DON_VI');
  return 'dong' in ket ? ket.dong : [];
}

/** Danh mục dự án, nhà đất (mục 19.3.9). */
export async function docDanhMucTaiSan(tep: Buffer): Promise<DongThoTaiSan[]> {
  const ket = await docTep(tep, 'TAI_SAN');
  return 'dongTaiSan' in ket ? ket.dongTaiSan : [];
}
