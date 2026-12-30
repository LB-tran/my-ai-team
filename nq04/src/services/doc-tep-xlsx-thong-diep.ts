// Kiểm thông điệp luồng phụ gửi về (ARCHITECTURE.md mục 6.5). Luồng phụ đọc tệp không đáng tin, nên thứ nó gửi về
// cũng không đáng tin: sai dạng dù chỉ một chỗ thì bỏ cả thông điệp.
import type { ErrorCode } from '@/core/errors';
import { CAC_COT } from '@/core/nhap-danh-sach';
import type { DongTho } from '@/core/nhap-danh-sach';
import { CAC_COT_TAI_SAN } from '@/core/tai-san';
import type { DongThoTaiSan } from '@/core/tai-san';
import type { KetQuaLuong, LoaiTepExcel } from './doc-tep-xlsx-luong';
import { O_DAI_TOI_DA, O_TAI_SAN_DAI_TOI_DA, SO_DONG_TOI_DA } from './doc-tep-xlsx-quet';

/** Luồng phụ cắt rồi mới chuẩn hóa NFC, mà NFC có thể làm chuỗi dài ra tối đa ba lần. */
const NO_NFC = 3;
const CAU_DAI_TOI_DA = 500;
const SO_DONG_EXCEL = 1_048_576;
/** Mã khác (401, 403, 500...) mà lọt qua thì trình duyệt hiểu nhầm về phiên hay về máy chủ. */
const MA_CHO_PHEP: ReadonlySet<unknown> = new Set<ErrorCode>(['FILE_INVALID', 'PAYLOAD_TOO_LARGE']);

const laDoiTuong = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

const dungKhoa = (x: Record<string, unknown>, khoa: readonly string[]): boolean =>
  Object.keys(x).length === khoa.length && khoa.every((k) => Object.hasOwn(x, k));

/** Khóa của thông điệp, các cột của một dòng và độ dài tối đa của ô, theo loại tệp đã yêu cầu. */
const DANG = {
  DON_VI: { khoa: 'dong', cot: CAC_COT, dai: O_DAI_TOI_DA * NO_NFC },
  TAI_SAN: { khoa: 'dongTaiSan', cot: CAC_COT_TAI_SAN, dai: O_TAI_SAN_DAI_TOI_DA * NO_NFC },
} as const satisfies Record<LoaiTepExcel, unknown>;

function laDong(x: unknown, cot: readonly string[], dai: number): boolean {
  if (!laDoiTuong(x) || !dungKhoa(x, ['soDong', ...cot])) return false;
  const so = x.soDong;
  if (!Number.isInteger(so) || (so as number) < 1 || (so as number) > SO_DONG_EXCEL) return false;
  return cot.every((k) => {
    const v = x[k];
    return v === null || (typeof v === 'string' && v.length <= dai);
  });
}

/** Thông điệp đúng dạng của loại tệp đã yêu cầu, hoặc null. */
export function kiemThongDiep(x: unknown, loai: LoaiTepExcel = 'DON_VI'): KetQuaLuong | null {
  const { khoa, cot, dai } = DANG[loai];
  if (!laDoiTuong(x)) return null;
  if (dungKhoa(x, [khoa])) {
    const ds = x[khoa];
    if (!Array.isArray(ds) || ds.length > SO_DONG_TOI_DA) return null;
    // Vòng theo chỉ số: `every` bỏ qua chỗ trống của mảng thưa.
    for (let i = 0; i < ds.length; i++) if (!laDong(ds[i], cot, dai)) return null;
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
