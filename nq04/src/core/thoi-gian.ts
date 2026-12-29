// Nguồn giờ duy nhất của máy chủ (ARCHITECTURE.md mục 6.10) và cách hiển thị theo giờ Việt Nam.

let dongHo: (() => Date) | null = null;
let lechMs = 0;

/**
 * Giờ thật, không chịu ngày giả lập. Dùng cho mọi thời hạn bảo mật (phiên, tạm khóa, phiếu giao, lô nhập): bật tắt
 * ngày giả lập làm giờ nghiệp vụ nhảy vài tháng, các thời hạn này không được dài ra hay ngắn đi theo.
 */
export function gioThat(): Date {
  return dongHo ? dongHo() : new Date();
}

/** Giờ nghiệp vụ: giờ thật cộng độ lệch của ngày giả lập (mục 18.3.7). */
export function bayGio(): Date {
  const luc = gioThat();
  return lechMs === 0 ? luc : new Date(luc.getTime() + lechMs);
}

/** Độ lệch cố định của bayGio() so với giờ thật; 0 là chạy theo ngày thật. Chỉ dong-ho-service.ts gọi. */
export function datLechDongHo(ms: number): void {
  lechMs = ms;
}
export const lechDongHo = (): number => lechMs;

/** Test thay đồng hồ; truyền null để trở lại đồng hồ thật. */
export function datDongHo(fn: (() => Date) | null): void {
  dongHo = fn;
}

export const PHUT = 60_000;
export const GIO = 60 * PHUT;
export const NGAY = 24 * GIO;

// Việt Nam cố định UTC+7, không đổi giờ mùa hè: tính thẳng, khỏi phụ thuộc dữ liệu múi giờ của máy.
const LECH_VN = 7 * GIO;
const hai = (n: number): string => String(n).padStart(2, '0');

function phanVN(d: Date) {
  const v = new Date(d.getTime() + LECH_VN);
  return {
    nam: String(v.getUTCFullYear()).padStart(4, '0'),
    thang: hai(v.getUTCMonth() + 1),
    ngay: hai(v.getUTCDate()),
    gio: hai(v.getUTCHours()),
    phut: hai(v.getUTCMinutes()),
  };
}

/** dd/mm/yyyy theo giờ Việt Nam. */
export function dinhDangNgay(d: Date): string {
  const p = phanVN(d);
  return `${p.ngay}/${p.thang}/${p.nam}`;
}

/** HH:mm theo giờ Việt Nam. */
export function dinhDangGio(d: Date): string {
  const p = phanVN(d);
  return `${p.gio}:${p.phut}`;
}

/** yyyymmdd-hhmm theo giờ Việt Nam, dùng trong tên tệp tải về. */
export function dauThoiGianTep(d: Date): string {
  const p = phanVN(d);
  return `${p.nam}${p.thang}${p.ngay}-${p.gio}${p.phut}`;
}

/** 'yyyy-mm-dd' → 0 giờ ngày đó theo giờ Việt Nam; null khi không phải ngày có thật. */
export function dauNgayVN(s: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const utc = new Date(`${s}T00:00:00.000Z`);
  // new Date tự dời 30/02 sang tháng 3 ở vài định dạng: so ngược lại để chắc chắn.
  if (Number.isNaN(utc.getTime()) || utc.toISOString().slice(0, 10) !== s) return null;
  return new Date(utc.getTime() - LECH_VN);
}
