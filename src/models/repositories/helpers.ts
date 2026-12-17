import type { Prisma } from '@/models/db';
import { escapeLike } from '@/core/like';

/** Bỏ các khóa có giá trị undefined (PATCH: undefined = giữ nguyên). */
export function defined<T extends Record<string, unknown>>(obj: T): { [K in keyof T]?: Exclude<T[K], undefined> } {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as { [K in keyof T]?: Exclude<T[K], undefined> };
}

/** Điều kiện tìm kiếm theo nghĩa đen (đã escape %, _, \\), không phân biệt hoa thường, trên nhiều cột. */
export function containsAny(fields: string[], search: string): Prisma.JsonObject[] {
  return fields.map((f) => ({ [f]: { contains: escapeLike(search), mode: 'insensitive' } }));
}
