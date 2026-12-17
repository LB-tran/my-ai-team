/**
 * Unit — src/core/permissions.ts phải khớp ĐÚNG bảng ma trận quyền ARCHITECTURE.md mục 4.
 * Bảng dưới đây chép tay từ tài liệu (không lấy từ mã nguồn).
 */
import { describe, expect, it } from 'vitest';
import { PERMISSIONS, can, canAny, isPermission, permissionsOf, roleRequiresUnit } from '@/core/permissions';
import type { Permission } from '@/core/permissions';
import { ROLES } from '@/core/domain';
import type { Role } from '@/core/domain';

//                         ADMIN  OFFICER VIEWER UNIT
const MATRIX: Record<string, [boolean, boolean, boolean, boolean]> = {
  'user.manage': [true, false, false, false],
  'unit.manage': [true, false, false, false],
  'unit.read': [true, true, true, false],
  'catalog.manage': [true, true, false, false],
  'catalog.read': [true, true, true, false],
  'period.manage': [true, true, false, false],
  'period.read': [true, true, true, false],
  'report.read.all': [true, true, true, false],
  'report.read.own': [false, false, false, true],
  'report.edit.own': [false, false, false, true],
  'report.review': [true, true, false, false],
  'aggregation.read': [true, true, true, false],
  'aggregation.export': [true, true, true, false],
  'audit.read': [true, false, false, false],
};
const ROLE_ORDER: Role[] = ['ADMIN', 'BNC_OFFICER', 'BNC_VIEWER', 'UNIT_USER'];

describe('ma trận quyền (mục 4)', () => {
  it('danh sách mã quyền đúng 14 mã như tài liệu, không thừa không thiếu', () => {
    expect([...PERMISSIONS].sort()).toEqual(Object.keys(MATRIX).sort());
  });

  it('danh sách vai trò đúng 4 vai trò', () => {
    expect([...ROLES].sort()).toEqual([...ROLE_ORDER].sort());
  });

  const cells = Object.entries(MATRIX).flatMap(([perm, row]) => ROLE_ORDER.map((role, i) => [role, perm, row[i]] as [Role, string, boolean]));
  it.each(cells)('%s — %s → %s', (role, perm, expected) => {
    expect(can(role, perm as Permission)).toBe(expected);
  });

  it('permissionsOf trả đúng tập quyền của từng vai trò', () => {
    for (const [i, role] of ROLE_ORDER.entries()) {
      const want = Object.entries(MATRIX)
        .filter(([, row]) => row[i])
        .map(([p]) => p)
        .sort();
      expect([...permissionsOf(role)].sort()).toEqual(want);
    }
  });

  it('số quyền mỗi vai trò: ADMIN 12, BNC_OFFICER 9, BNC_VIEWER 6, UNIT_USER 2', () => {
    expect(permissionsOf('ADMIN')).toHaveLength(12);
    expect(permissionsOf('BNC_OFFICER')).toHaveLength(9);
    expect(permissionsOf('BNC_VIEWER')).toHaveLength(6);
    expect(permissionsOf('UNIT_USER')).toHaveLength(2);
  });

  it('UNIT_USER chỉ có report.read.own và report.edit.own', () => {
    expect([...permissionsOf('UNIT_USER')].sort()).toEqual(['report.edit.own', 'report.read.own']);
  });

  it('BNC_VIEWER không có quyền ghi/duyệt nào', () => {
    for (const p of ['user.manage', 'unit.manage', 'catalog.manage', 'period.manage', 'report.review', 'report.edit.own', 'audit.read'] as Permission[]) {
      expect(can('BNC_VIEWER', p)).toBe(false);
    }
  });

  it('đóng mặc định: vai trò lạ hoặc quyền lạ → false', () => {
    expect(can('SUPERUSER' as Role, 'user.manage')).toBe(false);
    expect(can(undefined as unknown as Role, 'user.manage')).toBe(false);
    expect(can('ADMIN', 'khong.ton.tai' as Permission)).toBe(false);
    expect(permissionsOf('SUPERUSER' as Role)).toEqual([]);
  });

  it('đóng mặc định: tên vai trò trùng thuộc tính của Object.prototype KHÔNG BAO GIỜ được cấp quyền', () => {
    // Thuộc tính bảo mật cần giữ: không cấp quyền. (Trả false hoặc ném lỗi đều là "đóng".)
    const granted = (role: string, perm: Permission): boolean => {
      try {
        return can(role as Role, perm) === true;
      } catch {
        return false;
      }
    };
    for (const role of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf']) {
      for (const perm of PERMISSIONS) expect(granted(role, perm), `${role}/${perm}`).toBe(false);
    }
  });

  it('canAny: có ít nhất một quyền', () => {
    expect(canAny('UNIT_USER', ['report.read.all', 'report.read.own'])).toBe(true);
    expect(canAny('BNC_VIEWER', ['report.read.all', 'report.read.own'])).toBe(true);
    expect(canAny('UNIT_USER', ['report.read.all', 'report.review'])).toBe(false);
    expect(canAny('ADMIN', [])).toBe(false);
  });

  it('isPermission', () => {
    expect(isPermission('audit.read')).toBe(true);
    expect(isPermission('audit.write')).toBe(false);
  });

  it('chỉ UNIT_USER bắt buộc gắn đơn vị', () => {
    expect(ROLE_ORDER.map(roleRequiresUnit)).toEqual([false, false, false, true]);
  });
});
