// Kiểm thông điệp luồng phụ gửi về (ARCHITECTURE.md mục 6.5). Luồng phụ đọc tệp không đáng tin, nên thứ nó gửi về
// cũng không đáng tin: sai dạng dù chỉ một chỗ thì bỏ cả thông điệp.
import type { ErrorCode } from '@/core/errors';
import { CAC_COT } from '@/core/nhap-danh-sach';
import type { DongTho } from '@/core/nhap-danh-sach';
import { CAC_COT_TAI_SAN, O_EXCEL_TOI_DA, SO_DONG_EXCEL_TOI_DA } from '@/core/tai-san';
import type { DongThoTaiSan } from '@/core/tai-san';
import type { KetQuaLuong, LoaiTepExcel } from './doc-tep-xlsx-luong';
import { O_DAI_TOI_DA, SO_DONG_TOI_DA } from './doc-tep-xlsx-quet';

/** Luồng phụ cắt rồi mới chuẩn hóa NFC, mà NFC có thể làm chuỗi dài ra tối đa ba lần. */
const NO_NFC = 3;
const CAU_DAI_TOI_DA = 500;
const SO_DONG_EXCEL = 1_048_576;
/** Mã khác (401, 403, 500...) mà lọt qua thì trình duyệt hiểu nhầm về phiên hay về máy chủ. */
const MA_CHO_PHEP: ReadonlySet<unknown> = new Set<ErrorCode>(['FILE_INVALID', 'PAYLOAD_TOO_LARGE']);

const laDoiTuong = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

const dungKhoa = (x: Record<string, unknown>, khoa: readonly string[]): boolean =>
  Object.keys(x).length === khoa.length && khoa.every((k) => Object.hasOwn(x, k));

/** Khóa của thông điệp, số dòng, các cột của một dòng kèm độ dài tối đa, theo loại tệp đã yêu cầu. */
const DANG: Readonly<Record<LoaiTepExcel, { khoa: string; soDong: number; cot: ReadonlyMap<string, number>; coQuaDai: boolean }>> = {
  DON_VI: { khoa: 'dong', soDong: SO_DONG_TOI_DA, cot: new Map(CAC_COT.map((k) => [k, O_DAI_TOI_DA * NO_NFC])), coQuaDai: false },
  TAI_SAN: { khoa: 'dongTaiSan', soDong: SO_DONG_EXCEL_TOI_DA, cot: new Map(CAC_COT_TAI_SAN.map((k) => [k, O_EXCEL_TOI_DA[k]])), coQuaDai: true },
};

/** Các cột có ô quá dài: mỗi cột một lần, chữ của ô đã bỏ. */
const laQuaDai = (ds: unknown, x: Record<string, unknown>, cot: ReadonlyMap<string, number>): boolean =>
  Array.isArray(ds) &&
  ds.length > 0 &&
  ds.length <= cot.size &&
  new Set(ds).size === ds.length &&
  Array.from(ds as unknown[]).every((k) => typeof k === 'string' && cot.has(k) && x[k] === null);

function laDong(x: unknown, { cot, coQuaDai }: (typeof DANG)[LoaiTepExcel]): boolean {
  if (!laDoiTuong(x)) return false;
  const quaDai = coQuaDai && Object.hasOwn(x, 'quaDai');
  if (!dungKhoa(x, ['soDong', ...(quaDai ? ['quaDai'] : []), ...cot.keys()])) return false;
  if (quaDai && !laQuaDai(x.quaDai, x, cot)) return false;
  const so = x.soDong;
  if (!Number.isInteger(so) || (so as number) < 1 || (so as number) > SO_DONG_EXCEL) return false;
  return [...cot].every(([k, dai]) => {
    const v = x[k];
    return v === null || (typeof v === 'string' && v.length <= dai);
  });
}

/** Thông điệp đúng dạng của loại tệp đã yêu cầu, hoặc null. */
export function kiemThongDiep(x: unknown, loai: LoaiTepExcel = 'DON_VI'): KetQuaLuong | null {
  const dang = DANG[loai];
  const { khoa } = dang;
  if (!laDoiTuong(x)) return null;
  if (dungKhoa(x, [khoa])) {
    const ds = x[khoa];
    if (!Array.isArray(ds) || ds.length > dang.soDong) return null;
    // Vòng theo chỉ số: `every` bỏ qua chỗ trống của mảng thưa.
    for (let i = 0; i < ds.length; i++) if (!laDong(ds[i], dang)) return null;
    return loai === 'TAI_SAN' ? { dongTaiSan: ds as DongThoTaiSan[] } : { dong: ds as DongTho[] };
  }
  if (dungKhoa(x, ['loi'])) {
    const loi = x.loi;
    if (!laDoiTuong(loi) || !dungKhoa(loi, ['code', 'cau']) || !MA_CHO_PHEP.has(loi.code)) return null;
    if (typeof loi.cau !== 'string' || loi.cau === '' || loi.cau.length > CAU_DAI_TOI_DA) return null;
    return { loi: { code: loi.code as ErrorCode, cau: loi.cau } };
  }
  return null;
}
