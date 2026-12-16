/**
 * Escape chuỗi người dùng trước khi đưa vào Prisma `contains` / `startsWith` / `endsWith` trên PostgreSQL
 * (ARCHITECTURE.md quyết định 13.20): `%` và `_` là ký tự đại diện của LIKE, `\` là ký tự escape mặc định.
 * Sau khi escape, chuỗi được so khớp theo nghĩa đen. Thuần, không phụ thuộc.
 */
export function escapeLike(term: string): string {
  // Escape `\` TRƯỚC để không nhân đôi các `\` vừa thêm cho `%`/`_`.
  return term.replace(/[\\%_]/g, (c) => `\\${c}`);
}
