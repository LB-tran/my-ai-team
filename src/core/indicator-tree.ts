/**
 * Quy tắc cây chỉ tiêu (mục 7.3): cha cùng lĩnh vực, không tạo vòng, sâu tối đa 3 cấp.
 * Thuần — backend nạp danh sách chỉ tiêu (ít nhất của lĩnh vực liên quan) rồi gọi hàm này
 * trước khi tạo/sửa chỉ tiêu.
 */
import { MAX_INDICATOR_DEPTH } from './domain';

export type IndicatorNode = { id: string; fieldId: string; parentId: string | null };

export type IndicatorTreeIssueCode =
  | 'PARENT_NOT_FOUND'
  | 'PARENT_SELF'
  | 'PARENT_FIELD_MISMATCH'
  | 'CHILD_FIELD_MISMATCH'
  | 'CYCLE'
  | 'TOO_DEEP';

export type IndicatorTreeCheck =
  | { ok: true; depth: number }
  | { ok: false; code: IndicatorTreeIssueCode; path: 'parentId' | 'fieldId'; message: string };

/**
 * @param nodes   các chỉ tiêu hiện có (bao gồm bản ghi cũ của `candidate` nếu đang sửa).
 * @param candidate trạng thái MỚI của chỉ tiêu; `id` = null khi tạo mới.
 * @returns depth = cấp của chỉ tiêu sau thay đổi (1 = gốc).
 */
export function checkIndicatorTree(
  nodes: readonly IndicatorNode[],
  candidate: { id: string | null; fieldId: string; parentId: string | null },
): IndicatorTreeCheck {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  // Ghi đè trạng thái mới của candidate để mọi phép duyệt dùng đúng cây sau thay đổi.
  if (candidate.id) byId.set(candidate.id, { id: candidate.id, fieldId: candidate.fieldId, parentId: candidate.parentId });

  const children = new Map<string, IndicatorNode[]>();
  for (const n of byId.values()) {
    if (!n.parentId) continue;
    const list = children.get(n.parentId) ?? [];
    list.push(n);
    children.set(n.parentId, list);
  }

  // Đổi lĩnh vực khi đang có con → con sẽ lệch lĩnh vực.
  if (candidate.id) {
    const kids = children.get(candidate.id) ?? [];
    if (kids.some((k) => k.fieldId !== candidate.fieldId)) {
      return { ok: false, code: 'CHILD_FIELD_MISMATCH', path: 'fieldId', message: 'Không thể đổi lĩnh vực khi chỉ tiêu còn chỉ tiêu con thuộc lĩnh vực khác.' };
    }
  }

  // Số cấp dưới candidate (bao gồm chính nó) — tính bằng BFS có giới hạn để an toàn khi dữ liệu cũ có vòng.
  const subtreeHeight = (rootId: string): number => {
    let level = 1;
    let frontier = [rootId];
    const visited = new Set<string>([rootId]);
    while (level <= MAX_INDICATOR_DEPTH + 1) {
      const next: string[] = [];
      for (const id of frontier) {
        for (const k of children.get(id) ?? []) {
          if (!visited.has(k.id)) {
            visited.add(k.id);
            next.push(k.id);
          }
        }
      }
      if (next.length === 0) break;
      frontier = next;
      level += 1;
    }
    return level;
  };
  const height = candidate.id ? subtreeHeight(candidate.id) : 1;

  if (!candidate.parentId) {
    return height > MAX_INDICATOR_DEPTH
      ? { ok: false, code: 'TOO_DEEP', path: 'parentId', message: `Cây chỉ tiêu tối đa ${MAX_INDICATOR_DEPTH} cấp.` }
      : { ok: true, depth: 1 };
  }

  if (candidate.id && candidate.parentId === candidate.id) {
    return { ok: false, code: 'PARENT_SELF', path: 'parentId', message: 'Chỉ tiêu không thể là cha của chính nó.' };
  }
  const parent = byId.get(candidate.parentId);
  if (!parent) {
    return { ok: false, code: 'PARENT_NOT_FOUND', path: 'parentId', message: 'Chỉ tiêu cha không tồn tại.' };
  }
  if (parent.fieldId !== candidate.fieldId) {
    return { ok: false, code: 'PARENT_FIELD_MISMATCH', path: 'parentId', message: 'Chỉ tiêu cha phải cùng lĩnh vực.' };
  }

  // Đi ngược lên tổ tiên: gặp lại candidate → vòng; đếm độ sâu của cha.
  let parentDepth = 0;
  let cursor: IndicatorNode | undefined = parent;
  const seen = new Set<string>();
  while (cursor) {
    if (candidate.id && cursor.id === candidate.id) {
      return { ok: false, code: 'CYCLE', path: 'parentId', message: 'Không thể chọn chỉ tiêu con làm chỉ tiêu cha (tạo vòng).' };
    }
    if (seen.has(cursor.id)) {
      return { ok: false, code: 'CYCLE', path: 'parentId', message: 'Cây chỉ tiêu hiện có bị lặp vòng.' };
    }
    seen.add(cursor.id);
    parentDepth += 1;
    if (parentDepth > MAX_INDICATOR_DEPTH) break;
    cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
  }

  const depth = parentDepth + 1;
  if (depth + height - 1 > MAX_INDICATOR_DEPTH) {
    return { ok: false, code: 'TOO_DEEP', path: 'parentId', message: `Cây chỉ tiêu tối đa ${MAX_INDICATOR_DEPTH} cấp.` };
  }
  return { ok: true, depth };
}
