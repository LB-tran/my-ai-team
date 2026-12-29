/* Ghép tên lớp CSS, bỏ giá trị rỗng hoặc sai.
   Dùng trong các thành phần ui. Ví dụ: ghepLop("nut", bien === "chinh" && "nut--chinh", className). */

export function ghepLop(...ds: ReadonlyArray<string | false | null | undefined>): string {
  return ds.filter((d): d is string => typeof d === "string" && d.length > 0).join(" ");
}

/* Ghi số theo quy ước của hệ thống: chấm ngăn nghìn (ví dụ 1.234). Số thập phân dùng phẩy ở nơi khác. */
export function soVi(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
