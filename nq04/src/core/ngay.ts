// Ngày lịch dạng chuỗi 'yyyy-mm-dd' (ARCHITECTURE.md mục 17.2, 17.3.11). Không dùng Date để khỏi lệch múi giờ.
import type { Ngay } from './kieu';
import { bayGio, dauNgayVN, dinhDangNgay } from './thoi-gian';

const NAM_DAU = 2000;
const NAM_CUOI = 2100;
const MOT_NGAY = 86_400_000;

export const CAU_NGAY_SAI = 'Ngày chưa đúng. Ghi theo dạng dd/mm/yyyy, ví dụ 30/06/2026.';

/** Ngày có thật, năm từ 2000 đến 2100. */
export function laNgay(v: unknown): v is Ngay {
  if (typeof v !== 'string' || dauNgayVN(v) === null) return false;
  const nam = Number(v.slice(0, 4));
  return nam >= NAM_DAU && nam <= NAM_CUOI;
}

/** Người dùng gõ `dd/mm/yyyy` hoặc `d/m/yyyy` → 'yyyy-mm-dd'; null khi sai. */
export function docNgay(s: string): Ngay | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const n = `${m[3]}-${m[2]!.padStart(2, '0')}-${m[1]!.padStart(2, '0')}`;
  return laNgay(n) ? n : null;
}

/** 'yyyy-mm-dd' → 'dd/mm/yyyy'. Chuỗi dạng khác được giữ nguyên. */
export function hienNgay(n: Ngay): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : n;
}

/** Ngày theo giờ Việt Nam của một thời điểm. */
export function ngayCua(d: Date): Ngay {
  const [ngay, thang, nam] = dinhDangNgay(d).split('/');
  return `${nam}-${thang}-${ngay}`;
}

/** Hôm nay theo giờ Việt Nam. Trình duyệt nên dùng `homNay` máy chủ trả về, vì giờ máy trạm có thể sai. */
export const homNay = (): Ngay => ngayCua(bayGio());

export function congNgay(n: Ngay, soNgay: number): Ngay {
  return new Date(Date.parse(`${n}T00:00:00.000Z`) + soNgay * MOT_NGAY).toISOString().slice(0, 10);
}

// Không dùng lookbehind: trình duyệt cũ không hiểu thì hỏng cả trang.
const NGAY_TRONG_CHU = /(^|[^\d/])(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])\/(\d{4})(?!\/?\d)/g;

/** Viết đủ hai chữ số cho mọi ngày nằm trong một câu: "30/9/2026, sau đó mỗi quý" → "30/09/2026, sau đó mỗi quý". */
export function ngayHaiChuSoTrongChu(chu: string): string {
  return chu.replace(
    NGAY_TRONG_CHU,
    (_m, truoc: string, ngay: string, thang: string, nam: string) =>
      `${truoc}${ngay.padStart(2, '0')}/${thang.padStart(2, '0')}/${nam}`,
  );
}
