// Sắp xếp và phân trang trong bộ nhớ (vài trăm dòng). Không dùng contains của Prisma cho từ khóa (mục 7.1).
export interface Trang<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number };
}

const so = new Intl.Collator('vi', { numeric: true });
export const soChuoi = (a: string, b: string): number => so.compare(a, b);

export const catTrang = <T>(ds: readonly T[], page: number, pageSize: number): T[] =>
  ds.slice((page - 1) * pageSize, page * pageSize);

/** Xếp lại các dòng đọc bằng `id in (...)` theo đúng thứ tự của `ids`. */
export function theoThuTu<T extends { id: number }>(ids: readonly number[], dong: readonly T[]): T[] {
  const tra = new Map(dong.map((d) => [d.id, d]));
  return ids.flatMap((id) => tra.get(id) ?? []);
}
