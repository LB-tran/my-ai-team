// Kiểm thông điệp luồng phụ gửi về (ARCHITECTURE.md mục 6.5). Luồng phụ đọc tệp không đáng tin, nên thứ nó gửi về
// cũng không đáng tin: sai dạng dù chỉ một chỗ thì bỏ cả thông điệp.
import type { ErrorCode } from '@/core/errors';
import { CAC_COT } from '@/core/nhap-danh-sach';
import type { DongTho } from '@/core/nhap-danh-sach';
import type { KetQuaLuong } from './doc-tep-xlsx-luong';
import { O_DAI_TOI_DA, SO_DONG_TOI_DA } from './doc-tep-xlsx-quet';

/** Luồng phụ cắt rồi mới chuẩn hóa NFC, mà NFC có thể làm chuỗi dài ra tối đa ba lần. */
const CHUOI_DAI_TOI_DA = O_DAI_TOI_DA * 3;
const CAU_DAI_TOI_DA = 500;
const SO_DONG_EXCEL = 1_048_576;
/** Mã khác (401, 403, 500...) mà lọt qua thì trình duyệt hiểu nhầm về phiên hay về máy chủ. */
const MA_CHO_PHEP: ReadonlySet<unknown> = new Set<ErrorCode>(['FILE_INVALID', 'PAYLOAD_TOO_LARGE']);

const laDoiTuong = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

const dungKhoa = (x: Record<string, unknown>, khoa: readonly string[]): boolean =>
  Object.keys(x).length === khoa.length && khoa.every((k) => Object.hasOwn(x, k));

const KHOA_DONG = ['soDong', ...CAC_COT] as const;

function laDong(x: unknown): x is DongTho {
  if (!laDoiTuong(x) || !dungKhoa(x, KHOA_DONG)) return false;
  const so = x.soDong;
  if (!Number.isInteger(so) || (so as number) < 1 || (so as number) > SO_DONG_EXCEL) return false;
  return CAC_COT.every((k) => {
    const v = x[k];
    return v === null || (typeof v === 'string' && v.length <= CHUOI_DAI_TOI_DA);
  });
}

/** Thông điệp đúng dạng, hoặc null. */
export function kiemThongDiep(x: unknown): KetQuaLuong | null {
  if (!laDoiTuong(x)) return null;
  if (dungKhoa(x, ['dong'])) {
    const ds = x.dong;
    if (!Array.isArray(ds) || ds.length > SO_DONG_TOI_DA) return null;
    // Vòng theo chỉ số: `every` bỏ qua chỗ trống của mảng thưa.
    for (let i = 0; i < ds.length; i++) if (!laDong(ds[i])) return null;
    return { dong: ds as DongTho[] };
  }
  if (dungKhoa(x, ['loi'])) {
    const loi = x.loi;
    if (!laDoiTuong(loi) || !dungKhoa(loi, ['code', 'cau']) || !MA_CHO_PHEP.has(loi.code)) return null;
    if (typeof loi.cau !== 'string' || loi.cau === '' || loi.cau.length > CAU_DAI_TOI_DA) return null;
    return { loi: { code: loi.code as ErrorCode, cau: loi.cau } };
  }
  return null;
}
