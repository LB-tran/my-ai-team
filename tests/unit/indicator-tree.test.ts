/**
 * Unit — src/core/indicator-tree.ts: cây chỉ tiêu (mục 7.3): cha cùng lĩnh vực, không tạo vòng, sâu tối đa 3 cấp.
 */
import { describe, expect, it } from 'vitest';
import { checkIndicatorTree } from '@/core/indicator-tree';
import type { IndicatorNode } from '@/core/indicator-tree';
import { MAX_INDICATOR_DEPTH } from '@/core/domain';

const F1 = 'field-1';
const F2 = 'field-2';
const n = (id: string, parentId: string | null = null, fieldId = F1): IndicatorNode => ({ id, fieldId, parentId });

describe('checkIndicatorTree', () => {
  it('giới hạn độ sâu là 3 cấp', () => {
    expect(MAX_INDICATOR_DEPTH).toBe(3);
  });

  describe('tạo mới', () => {
    it('chỉ tiêu gốc → cấp 1', () => {
      expect(checkIndicatorTree([], { id: null, fieldId: F1, parentId: null })).toEqual({ ok: true, depth: 1 });
    });
    it('con của gốc → cấp 2; cháu → cấp 3', () => {
      const nodes = [n('a'), n('b', 'a')];
      expect(checkIndicatorTree(nodes, { id: null, fieldId: F1, parentId: 'a' })).toEqual({ ok: true, depth: 2 });
      expect(checkIndicatorTree(nodes, { id: null, fieldId: F1, parentId: 'b' })).toEqual({ ok: true, depth: 3 });
    });
    it('cấp 4 → TOO_DEEP', () => {
      const nodes = [n('a'), n('b', 'a'), n('c', 'b')];
      expect(checkIndicatorTree(nodes, { id: null, fieldId: F1, parentId: 'c' })).toMatchObject({ ok: false, code: 'TOO_DEEP', path: 'parentId' });
    });
    it('cha không tồn tại → PARENT_NOT_FOUND', () => {
      expect(checkIndicatorTree([n('a')], { id: null, fieldId: F1, parentId: 'khong-co' })).toMatchObject({ ok: false, code: 'PARENT_NOT_FOUND', path: 'parentId' });
    });
    it('cha khác lĩnh vực → PARENT_FIELD_MISMATCH', () => {
      expect(checkIndicatorTree([n('a', null, F2)], { id: null, fieldId: F1, parentId: 'a' })).toMatchObject({ ok: false, code: 'PARENT_FIELD_MISMATCH', path: 'parentId' });
    });
  });

  describe('sửa', () => {
    it('tự làm cha của chính mình → PARENT_SELF', () => {
      expect(checkIndicatorTree([n('a')], { id: 'a', fieldId: F1, parentId: 'a' })).toMatchObject({ ok: false, code: 'PARENT_SELF' });
    });

    it('vòng trực tiếp: a ← b, đặt cha của a = b → CYCLE', () => {
      const nodes = [n('a'), n('b', 'a')];
      expect(checkIndicatorTree(nodes, { id: 'a', fieldId: F1, parentId: 'b' })).toMatchObject({ ok: false, code: 'CYCLE', path: 'parentId' });
    });

    it('vòng gián tiếp: a ← b ← c, đặt cha của a = c → CYCLE', () => {
      const nodes = [n('a'), n('b', 'a'), n('c', 'b')];
      expect(checkIndicatorTree(nodes, { id: 'a', fieldId: F1, parentId: 'c' })).toMatchObject({ ok: false, code: 'CYCLE' });
    });

    it('chuyển cả nhánh làm vượt 3 cấp → TOO_DEEP', () => {
      // x ← y (cấp 2); b ← c (nhánh cao 2). Gắn b dưới y → c ở cấp 4.
      const nodes = [n('x'), n('y', 'x'), n('b'), n('c', 'b')];
      expect(checkIndicatorTree(nodes, { id: 'b', fieldId: F1, parentId: 'y' })).toMatchObject({ ok: false, code: 'TOO_DEEP' });
      // Gắn b dưới x thì vừa đủ 3 cấp.
      expect(checkIndicatorTree(nodes, { id: 'b', fieldId: F1, parentId: 'x' })).toEqual({ ok: true, depth: 2 });
    });

    it('nhánh cao 3 không thể gắn dưới bất kỳ chỉ tiêu nào', () => {
      const nodes = [n('x'), n('a'), n('b', 'a'), n('c', 'b')];
      expect(checkIndicatorTree(nodes, { id: 'a', fieldId: F1, parentId: 'x' })).toMatchObject({ ok: false, code: 'TOO_DEEP' });
    });

    it('bỏ cha (đưa về gốc) luôn hợp lệ', () => {
      const nodes = [n('a'), n('b', 'a'), n('c', 'b')];
      expect(checkIndicatorTree(nodes, { id: 'b', fieldId: F1, parentId: null })).toEqual({ ok: true, depth: 1 });
    });

    it('đổi lĩnh vực khi còn con ở lĩnh vực cũ → CHILD_FIELD_MISMATCH', () => {
      const nodes = [n('a'), n('b', 'a')];
      expect(checkIndicatorTree(nodes, { id: 'a', fieldId: F2, parentId: null })).toMatchObject({ ok: false, code: 'CHILD_FIELD_MISMATCH', path: 'fieldId' });
    });

    it('đổi lĩnh vực của chỉ tiêu con mà cha vẫn ở lĩnh vực cũ → PARENT_FIELD_MISMATCH', () => {
      const nodes = [n('a'), n('b', 'a')];
      expect(checkIndicatorTree(nodes, { id: 'b', fieldId: F2, parentId: 'a' })).toMatchObject({ ok: false, code: 'PARENT_FIELD_MISMATCH' });
    });

    it('sửa không đổi cấu trúc → hợp lệ, trả đúng cấp', () => {
      const nodes = [n('a'), n('b', 'a'), n('c', 'b')];
      expect(checkIndicatorTree(nodes, { id: 'c', fieldId: F1, parentId: 'b' })).toEqual({ ok: true, depth: 3 });
    });
  });

  describe('an toàn với dữ liệu cũ bị hỏng', () => {
    it('cây hiện có đã lặp vòng: không treo, trả CYCLE', () => {
      const nodes = [n('a', 'b'), n('b', 'a')];
      const res = checkIndicatorTree(nodes, { id: null, fieldId: F1, parentId: 'a' });
      expect(res.ok).toBe(false);
      expect(res).toMatchObject({ code: expect.stringMatching(/^(CYCLE|TOO_DEEP)$/) });
    });

    it('cây rất lớn vẫn trả kết quả', () => {
      const nodes: IndicatorNode[] = [n('root')];
      for (let i = 0; i < 5000; i++) nodes.push(n(`leaf${i}`, 'root'));
      expect(checkIndicatorTree(nodes, { id: null, fieldId: F1, parentId: 'leaf4999' })).toEqual({ ok: true, depth: 3 });
    });
  });
});
