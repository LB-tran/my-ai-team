// Mã chạy trong LUỒNG PHỤ do doc-tep-xlsx.ts mở: đọc tệp .xlsx không đáng tin thành các dòng chữ
// (ARCHITECTURE.md mục 6.5). Không được chạm CSDL, cấu hình, phiên.
import { parentPort, workerData } from 'node:worker_threads';
import readXlsxFile, { SheetNotFoundError, readSheet } from 'read-excel-file/node';
import type { CellValue, Row } from 'read-excel-file/node';
import { chuanHoaTen } from '@/core/chuan-hoa';
import { AppError, fileInvalid } from '@/core/errors';
import type { ErrorCode } from '@/core/errors';
import { CAC_COT, COT_DANH_SACH } from '@/core/nhap-danh-sach';
import type { DongTho, KhoaCot } from '@/core/nhap-danh-sach';
import { dinhDangNgay } from '@/core/thoi-gian';
import { CAU_TEP_HONG, O_DAI_TOI_DA, SO_DONG_TOI_DA, locTep } from './doc-tep-xlsx-quet';

/** Hai dạng duy nhất luồng phụ được gửi về. */
export type KetQuaLuong = { dong: DongTho[] } | { loi: { code: ErrorCode; cau: string } };

const TEN_TRANG_TINH = 'Danh sách đơn vị';

// ---------- Ô và dòng ----------

function chuCuaO(o: CellValue | null | undefined): string | null {
  if (o === null || o === undefined) return null;
  let s: string;
  if (o instanceof Date) s = Number.isNaN(o.getTime()) ? '' : dinhDangNgay(o);
  else s = String(o);
  // Bỏ ký tự điều khiển (kể cả NUL viết dạng _x0000_) và ký tự vô hình dán từ web: mắt không thấy nhưng làm
  // hai tên giống hệt nhau thành khác nhau.
  s = chuanHoaTen(s.slice(0, O_DAI_TOI_DA).replace(/\p{Cf}/gu, '').replace(/\p{Cc}/gu, ' '));
  return s === '' ? null : s;
}

const khoaCot = (s: string): string => s.toLowerCase();
const COT_THEO_TEN = new Map(CAC_COT.map((k) => [khoaCot(COT_DANH_SACH[k]), k]));

/** Vị trí từng cột theo dòng tiêu đề, và các cột còn thiếu. */
function timCot(tieuDe: Row | undefined): { viTri: Map<KhoaCot, number>; thieu: KhoaCot[]; lap: KhoaCot[] } {
  const viTri = new Map<KhoaCot, number>();
  const lap: KhoaCot[] = [];
  (tieuDe ?? []).forEach((o, i) => {
    const k = COT_THEO_TEN.get(khoaCot(chuCuaO(o) ?? ''));
    if (!k) return;
    if (!viTri.has(k)) viTri.set(k, i);
    else if (!lap.includes(k)) lap.push(k); // mỗi tên một lần, để câu báo không dài quá trần của thông điệp
  });
  return { viTri, lap, thieu: CAC_COT.filter((k) => !viTri.has(k)) };
}

const lietKe = (ds: readonly KhoaCot[]): string => ds.map((k) => `"${COT_DANH_SACH[k]}"`).join(', ');

async function docCacDong(goi: Buffer): Promise<Row[]> {
  try {
    return await readSheet(goi, TEN_TRANG_TINH);
  } catch (e) {
    if (!(e instanceof SheetNotFoundError)) throw e;
  }
  const trang = await readXlsxFile(goi);
  const dungTen = trang.find((t) => khoaCot(chuanHoaTen(t.sheet)) === khoaCot(TEN_TRANG_TINH));
  const chon = dungTen ?? trang.find((t) => timCot(t.data[0]).thieu.length === 0);
  if (chon) return chon.data;
  if (trang.length === 1) return trang[0]!.data; // để báo đúng cột nào thiếu
  throw fileInvalid(`Tệp không có trang tính "${TEN_TRANG_TINH}" và không trang tính nào có đủ các cột ${lietKe(CAC_COT)}.`);
}

async function docTep(tep: Buffer): Promise<DongTho[]> {
  let dong: Row[];
  try {
    dong = await docCacDong(await locTep(tep));
  } catch (e) {
    if (e instanceof AppError) throw e;
    throw fileInvalid(CAU_TEP_HONG);
  }

  const { viTri, thieu, lap } = timCot(dong[0]);
  if (thieu.length > 0) {
    throw fileInvalid(`Dòng đầu của trang tính thiếu cột: ${lietKe(thieu)}. Tên cột phải ghi đúng như mẫu.`);
  }
  if (lap.length > 0) throw fileInvalid(`Có nhiều hơn một cột tên ${lietKe(lap)}. Chỉ để lại một cột.`);

  const ket: DongTho[] = [];
  for (let i = 1; i < dong.length; i++) {
    const cua = (k: KhoaCot): string | null => chuCuaO(dong[i]![viTri.get(k)!]);
    // Trống ở cả sáu cột cần đọc: chỉ còn số thứ tự kéo sẵn hoặc ghi chú, không phải một dòng danh sách.
    const d: DongTho = {
      soDong: i + 1,
      tenDonVi: cua('tenDonVi'),
      loaiDonVi: cua('loaiDonVi'),
      tenDangNhap: cua('tenDangNhap'),
      mucViecRieng: cua('mucViecRieng'),
      bieuSoRieng: cua('bieuSoRieng'),
      capTaiKhoan: cua('capTaiKhoan'),
    };
    if (CAC_COT.every((k) => d[k] === null)) continue;
    ket.push(d);
    if (ket.length > SO_DONG_TOI_DA) throw fileInvalid(`Tệp có hơn ${SO_DONG_TOI_DA.toLocaleString('vi-VN')} dòng dữ liệu. Chia thành nhiều tệp.`);
  }
  if (ket.length === 0) throw fileInvalid('Tệp không có dòng dữ liệu nào dưới dòng tiêu đề.');
  return ket;
}

if (parentPort) {
  const cong = parentPort;
  docTep(Buffer.from(workerData as Uint8Array)).then(
    (dong) => cong.postMessage({ dong } satisfies KetQuaLuong),
    (e: unknown) => {
      const loi = e instanceof AppError ? e : fileInvalid(CAU_TEP_HONG);
      cong.postMessage({ loi: { code: loi.code, cau: loi.message } } satisfies KetQuaLuong);
    },
  );
}
