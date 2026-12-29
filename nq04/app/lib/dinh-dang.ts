/** Định dạng ngày, giờ, số theo ARCHITECTURE.md mục 6.10 và GIAO-DIEN.md mục 4.3. */

const MUI_GIO = 'Asia/Ho_Chi_Minh';

const bo = new Intl.DateTimeFormat('en-GB', {
  timeZone: MUI_GIO,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function phan(iso: string): Record<string, string> | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return Object.fromEntries(bo.formatToParts(d).map((p) => [p.type, p.value]));
}

export function dinhDangNgay(iso: string): string {
  const p = phan(iso);
  return p ? `${p.day}/${p.month}/${p.year}` : '–';
}

export function dinhDangGio(iso: string): string {
  const p = phan(iso);
  return p ? `${p.hour}:${p.minute}` : '–';
}

export function dinhDangNgayGio(iso: string): string {
  const p = phan(iso);
  return p ? `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}` : '–';
}

const boSo = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
export function dinhDangSo(n: number): string {
  return boSo.format(n);
}

/** "dd/mm/yyyy" (ngày, tháng một hoặc hai chữ số) → "yyyy-mm-dd"; null nếu không phải ngày có thật. */
export function doiNgayGo(s: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const ngay = Number(m[1]);
  const thang = Number(m[2]);
  const nam = Number(m[3]);
  const d = new Date(Date.UTC(nam, thang - 1, ngay));
  if (nam < 2000 || d.getUTCDate() !== ngay || d.getUTCMonth() !== thang - 1) return null;
  return `${m[3]}-${String(thang).padStart(2, '0')}-${String(ngay).padStart(2, '0')}`;
}
