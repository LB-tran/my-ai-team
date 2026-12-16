/** Tiện ích cây chỉ tiêu cha–con ("trong đó"). Thứ tự đầu vào (theo máy chủ) được giữ giữa các anh em. */

type Node = { id: string; parentId: string | null };

export type TreeRow<T> = { item: T; depth: number };

/** Duyệt cây theo thứ tự cha trước con. Chỉ tiêu có cha nằm ngoài tập đầu vào được coi là gốc. */
export function orderTree<T extends Node>(items: readonly T[]): Array<TreeRow<T>> {
  const ids = new Set(items.map((item) => item.id));
  const children = new Map<string, T[]>();
  const roots: T[] = [];
  for (const item of items) {
    if (item.parentId && ids.has(item.parentId) && item.parentId !== item.id) {
      const list = children.get(item.parentId) ?? [];
      list.push(item);
      children.set(item.parentId, list);
    } else {
      roots.push(item);
    }
  }
  const result: Array<TreeRow<T>> = [];
  const visited = new Set<string>();
  const walk = (item: T, depth: number) => {
    if (visited.has(item.id)) return;
    visited.add(item.id);
    result.push({ item, depth });
    for (const child of children.get(item.id) ?? []) walk(child, depth + 1);
  };
  for (const root of roots) walk(root, 0);
  // Phòng dữ liệu vòng lặp: vẫn hiển thị phần còn sót.
  for (const item of items) walk(item, 0);
  return result;
}

/** Tập id con cháu (không gồm chính nó). */
export function descendantIds(items: readonly Node[], id: string): Set<string> {
  const children = new Map<string, string[]>();
  for (const item of items) {
    if (item.parentId) children.set(item.parentId, [...(children.get(item.parentId) ?? []), item.id]);
  }
  const result = new Set<string>();
  const stack = [...(children.get(id) ?? [])];
  while (stack.length > 0) {
    const current = stack.pop() as string;
    if (result.has(current)) continue;
    result.add(current);
    stack.push(...(children.get(current) ?? []));
  }
  return result;
}

/** Cấp của chỉ tiêu (gốc = 1). */
export function levelOf(items: readonly Node[], id: string): number {
  const byId = new Map(items.map((item) => [item.id, item]));
  let level = 1;
  let current = byId.get(id);
  const seen = new Set<string>();
  while (current?.parentId && !seen.has(current.id)) {
    seen.add(current.id);
    level += 1;
    current = byId.get(current.parentId);
  }
  return level;
}

/** Số cấp bên dưới (không con = 0). */
export function subtreeHeight(items: readonly Node[], id: string): number {
  const children = new Map<string, string[]>();
  for (const item of items) {
    if (item.parentId) children.set(item.parentId, [...(children.get(item.parentId) ?? []), item.id]);
  }
  const height = (current: string, seen: Set<string>): number => {
    if (seen.has(current)) return 0;
    seen.add(current);
    let max = 0;
    for (const child of children.get(current) ?? []) max = Math.max(max, 1 + height(child, seen));
    return max;
  };
  return height(id, new Set());
}

export const MAX_INDICATOR_LEVELS = 3;
