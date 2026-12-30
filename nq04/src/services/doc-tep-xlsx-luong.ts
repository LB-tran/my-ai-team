// Mã chạy trong LUỒNG PHỤ do doc-tep-xlsx.ts mở: đọc tệp .xlsx không đáng tin thành các dòng chữ
// (ARCHITECTURE.md mục 6.5). Không được chạm CSDL, cấu hình, phiên.
import { parentPort, workerData } from 'node:worker_threads';
import readXlsxFile, { SheetNotFoundError, readSheet } from 'read-excel-file/node';
import type { CellValue, Row } from 'read-excel-file/node';
import { chuanHoaDoanVan, chuanHoaTen } from '@/core/chuan-hoa';
import { AppError, fileInvalid } from '@/core/errors';
import type { ErrorCode } from '@/core/errors';
import { CAC_COT, COT_DANH_SACH } from '@/core/nhap-danh-sach';
import type { DongTho } from '@/core/nhap-danh-sach';
import { CAC_COT_TAI_SAN, COT_TAI_SAN, O_EXCEL_TOI_DA, SO_DONG_EXCEL_TOI_DA, TRANG_DANH_MUC } from '@/core/tai-san';
import type { DongThoTaiSan } from '@/core/tai-san';
import { dinhDangNgay } from '@/core/thoi-gian';
import { CAU_NHIEU_CHU, CAU_QUA_LON, CAU_TEP_HONG, O_DAI_TOI_DA, SO_DONG_TOI_DA, TONG_CHU_TOI_DA, locTep } from './doc-tep-xlsx-quet';

/** Luồng chính báo cần đọc loại tệp nào bằng thông điệp đầu tiên. */
export type LoaiTepExcel = 'DON_VI' | 'TAI_SAN';
/** Các dạng duy nhất luồng phụ được gửi về. */
export type KetQuaLuong =
  | { dong: DongTho[] }
  | { dongTaiSan: DongThoTaiSan[] }
  | { loi: { code: ErrorCode; cau: string } };

const TEN_TRANG_TINH = 'Danh sách đơn vị';

/** Cách đọc một loại tệp. */
interface CachDoc<K extends string> {
  trangTinh: string;
  cac: readonly K[];
  ten: Readonly<Record<K, string>>;
  /** Trần của từng ô. Không khai thì ô bị cắt ở `O_DAI_TOI_DA`, phần còn lại đủ để báo lỗi quá dài. */
  tran?: Readonly<Record<K, number>>;
  /** Cột nhiều dòng chữ: giữ xuống dòng. */
  doanVan?: K;
}
const DOC_DON_VI = { trangTinh: TEN_TRANG_TINH, cac: CAC_COT, ten: COT_DANH_SACH } as const;
const DOC_TAI_SAN = {
  trangTinh: TRANG_DANH_MUC,
  cac: CAC_COT_TAI_SAN,
  ten: COT_TAI_SAN,
  tran: O_EXCEL_TOI_DA,
  doanVan: 'hienTrang',
} as const;

/** Chữ thô của một ô dài hơn thế này thì khỏi dọn, coi là quá dài. */
const THO_TOI_DA = Math.max(...Object.values(O_EXCEL_TOI_DA));

// ---------- Ô và dòng ----------

function chuTho(o: CellValue | null | undefined): string {
  if (o === null || o === undefined) return '';
  if (o instanceof Date) return Number.isNaN(o.getTime()) ? '' : dinhDangNgay(o);
  return String(o);
}

/** Ô trống là null. */
function sachChu(s: string, doanVan = false): string | null {
  // Bỏ ký tự điều khiển (kể cả NUL viết dạng _x0000_) và ký tự vô hình dán từ web: mắt không thấy nhưng làm
  // hai tên giống hệt nhau thành khác nhau.
  const bo = s.replace(/\p{Cf}/gu, '');
  return (doanVan ? chuanHoaDoanVan(bo) : chuanHoaTen(bo.replace(/\p{Cc}/gu, ' '))) || null;
}

const khoaCot = (s: string): string => s.toLowerCase();

/** Vị trí từng cột theo dòng tiêu đề, và các cột còn thiếu. */
function timCot<K extends string>(cach: CachDoc<K>, tieuDe: Row | undefined): { viTri: Map<K, number>; thieu: K[]; lap: K[] } {
  const theoTen = new Map(cach.cac.map((k) => [khoaCot(cach.ten[k]), k]));
  const viTri = new Map<K, number>();
  const lap: K[] = [];
  (tieuDe ?? []).forEach((o, i) => {
    const k = theoTen.get(khoaCot(sachChu(chuTho(o).slice(0, O_DAI_TOI_DA)) ?? ''));
    if (!k) return;
    if (!viTri.has(k)) viTri.set(k, i);
    else if (!lap.includes(k)) lap.push(k); // mỗi tên một lần, để câu báo không dài quá trần của thông điệp
  });
  return { viTri, lap, thieu: cach.cac.filter((k) => !viTri.has(k)) };
}

const lietKe = <K extends string>(cach: CachDoc<K>, ds: readonly K[]): string => ds.map((k) => `"${cach.ten[k]}"`).join(', ');

async function docCacDong<K extends string>(cach: CachDoc<K>, goi: Buffer): Promise<Row[]> {
  try {
    return await readSheet(goi, cach.trangTinh);
  } catch (e) {
    if (!(e instanceof SheetNotFoundError)) throw e;
  }
  const trang = await readXlsxFile(goi);
  const dungTen = trang.find((t) => khoaCot(chuanHoaTen(t.sheet)) === khoaCot(cach.trangTinh));
  const chon = dungTen ?? trang.find((t) => timCot(cach, t.data[0]).thieu.length === 0);
  if (chon) return chon.data;
  if (trang.length === 1) return trang[0]!.data; // để báo đúng cột nào thiếu
  throw fileInvalid(`Tệp không có trang tính "${cach.trangTinh}" và không trang tính nào có đủ các cột ${lietKe(cach, cach.cac)}.`);
}

type DongDoc<K extends string> = { soDong: number; quaDai?: K[] } & Record<K, string | null>;

async function docTep<K extends string>(cach: CachDoc<K>, tep: Buffer, soDongToiDa: number): Promise<DongDoc<K>[]> {
  let dong: Row[];
  try {
    dong = await docCacDong(cach, await locTep(tep));
  } catch (e) {
    if (e instanceof AppError) throw e.message === CAU_QUA_LON ? fileInvalid(CAU_QUA_LON.replace(TEN_TRANG_TINH, cach.trangTinh)) : e;
    throw fileInvalid(CAU_TEP_HONG);
  }

  const { viTri, thieu, lap } = timCot(cach, dong[0]);
  if (thieu.length > 0) {
    throw fileInvalid(`Dòng đầu của trang tính thiếu cột: ${lietKe(cach, thieu)}. Tên cột phải ghi đúng như mẫu.`);
  }
  if (lap.length > 0) throw fileInvalid(`Có nhiều hơn một cột tên ${lietKe(cach, lap)}. Chỉ để lại một cột.`);

  const ket: DongDoc<K>[] = [];
  let conChu = TONG_CHU_TOI_DA;
  for (let i = 1; i < dong.length; i++) {
    const quaDai: K[] = [];
    const o = Object.fromEntries(
      cach.cac.map((k) => {
        const tho = chuTho(dong[i]![viTri.get(k)!]);
        // Đếm chữ thô, trước mọi phép đổi chữ: tới đây các ô vẫn dùng chung một chuỗi nên chưa tốn bộ nhớ.
        conChu -= tho.length;
        if (conChu < 0) throw fileInvalid(CAU_NHIEU_CHU);
        const doanVan = k === cach.doanVan;
        if (!cach.tran) return [k, sachChu(tho.slice(0, O_DAI_TOI_DA), doanVan)];
        const chu = tho.length > THO_TOI_DA ? null : sachChu(tho, doanVan);
        if (tho.length <= THO_TOI_DA && (chu === null || chu.length <= cach.tran[k])) return [k, chu];
        quaDai.push(k);
        return [k, null];
      }),
    ) as Record<K, string | null>;
    // Trống ở mọi cột cần đọc: chỉ còn số thứ tự kéo sẵn hoặc ghi chú, không phải một dòng danh sách.
    if (quaDai.length === 0 && cach.cac.every((k) => o[k] === null)) continue;
    ket.push({ soDong: i + 1, ...(quaDai.length > 0 ? { quaDai } : {}), ...o });
    if (ket.length > soDongToiDa) {
      throw fileInvalid(`Tệp có hơn ${soDongToiDa.toLocaleString('vi-VN')} dòng dữ liệu. Chia thành nhiều tệp.`);
    }
  }
  if (ket.length === 0) throw fileInvalid('Tệp không có dòng dữ liệu nào dưới dòng tiêu đề.');
  return ket;
}

if (parentPort) {
  const cong = parentPort;
  cong.once('message', (loai: LoaiTepExcel) => {
    const tep = Buffer.from(workerData as Uint8Array);
    const doc: Promise<KetQuaLuong> =
      loai === 'TAI_SAN'
        ? docTep(DOC_TAI_SAN, tep, SO_DONG_EXCEL_TOI_DA).then((dongTaiSan) => ({ dongTaiSan }))
        : docTep(DOC_DON_VI, tep, SO_DONG_TOI_DA).then((dong) => ({ dong }));
    doc.then(
      (ket) => cong.postMessage(ket),
      (e: unknown) => {
        const loi = e instanceof AppError ? e : fileInvalid(CAU_TEP_HONG);
        cong.postMessage({ loi: { code: loi.code, cau: loi.message } } satisfies KetQuaLuong);
      },
    );
  });
}
