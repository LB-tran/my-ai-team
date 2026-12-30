// Số do người dùng gõ (ARCHITECTURE.md mục 17.3.11): chấm ngăn nghìn, phẩy thập phân. Không đoán.
// Tiền tính bằng số nguyên NGHÌN đồng, đổi bằng cách ghép chữ số nên không có sai số dấu phẩy động.

/** 999.999.999,999 triệu đồng. Nhỏ hơn 2^53 nên là số nguyên chính xác. */
export const TIEN_NGHIN_TOI_DA = 999_999_999_999;
export const DON_TON_TOI_DA = 9_999_999;

export const CAU_SO_SAI = 'Số chưa đúng dạng. Ví dụ đúng: 1.234,5';
/** Ô đếm không nhận phần lẻ nên ví dụ cũng không có phần lẻ. */
export const CAU_SO_DEM_SAI = 'Số chưa đúng dạng. Ví dụ đúng: 1.234';
export const CAU_SO_AM = 'Không nhận số âm.';
export const CAU_KHONG_THAP_PHAN = 'Ô này chỉ nhận số nguyên, không có phần thập phân.';
export const CAU_THAP_PHAN_DAI = 'Chỉ ghi tối đa 3 chữ số sau dấu phẩy.';

/** `giaTri` null: ô để trống, tức "chưa có số liệu", khác số 0. */
export type KetQuaDocSo = { ok: true; giaTri: number | null } | { ok: false; thongBao: string };

const loi = (thongBao: string): KetQuaDocSo => ({ ok: false, thongBao });
const MAU_SO = /^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d+))?$/;

function tachSo(s: string, cauSai: string): { nguyen: string; le: string } | string {
  if (/^[-\u2212]\s*\d/.test(s)) return CAU_SO_AM;
  const m = MAU_SO.exec(s);
  return m ? { nguyen: m[1]!.replaceAll('.', ''), le: m[2] ?? '' } : cauSai;
}

/** Ô tiền gõ theo triệu đồng → nghìn đồng. "1.234,5" → 1234500. */
export function docTienTrieu(chu: string): KetQuaDocSo {
  const s = chu.trim();
  if (s === '') return { ok: true, giaTri: null };
  const t = tachSo(s, CAU_SO_SAI);
  if (typeof t === 'string') return loi(t);
  if (t.le.length > 3) return loi(CAU_THAP_PHAN_DAI);
  // Chuỗi quá dài thì Number() mất chính xác nhưng vẫn lớn hơn trần, nên vẫn bị chặn đúng.
  const nghin = Number(t.nguyen + t.le.padEnd(3, '0'));
  if (nghin > TIEN_NGHIN_TOI_DA) return loi(`Số tiền tối đa là ${hienTienTrieu(TIEN_NGHIN_TOI_DA)} triệu đồng.`);
  return { ok: true, giaTri: nghin };
}

/** Ô đếm: số nguyên từ 0 đến `toiDa`. */
export function docSoDem(chu: string, toiDa = DON_TON_TOI_DA): KetQuaDocSo {
  const s = chu.trim();
  if (s === '') return { ok: true, giaTri: null };
  const t = tachSo(s, CAU_SO_DEM_SAI);
  if (typeof t === 'string') return loi(t);
  if (t.le !== '') return loi(CAU_KHONG_THAP_PHAN);
  const n = Number(t.nguyen);
  if (n > toiDa) return loi(`Số tối đa là ${hienSo(toiDa)}.`);
  return { ok: true, giaTri: n };
}

const ngan = (s: string): string => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Số nguyên không âm → "1.234". */
export const hienSo = (n: number): string => ngan(String(n));

/** Nghìn đồng → chữ theo triệu đồng: 1234500 → "1.234,5"; gõ lại chữ này vào docTienTrieu() ra đúng số cũ. */
export function hienTienTrieu(nghin: number): string {
  const s = String(Math.abs(nghin)).padStart(4, '0');
  const le = s.slice(-3).replace(/0+$/, '');
  return (nghin < 0 ? '-' : '') + ngan(s.slice(0, -3)) + (le && `,${le}`);
}

/** Số tiền hợp lệ do API nhận: số nguyên nghìn đồng trong khoảng cho phép. */
export const laTienNghin = (v: unknown): v is number =>
  Number.isSafeInteger(v) && (v as number) >= 0 && (v as number) <= TIEN_NGHIN_TOI_DA;

export const laDonTon = (v: unknown): v is number =>
  Number.isSafeInteger(v) && (v as number) >= 0 && (v as number) <= DON_TON_TOI_DA;
