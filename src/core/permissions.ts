/** Ma trận quyền — ARCHITECTURE.md mục 4. Thuần, dùng được ở client. */
import type { Role } from './domain';

export const PERMISSIONS = [
  'user.manage',
  'unit.manage',
  'unit.read',
  'catalog.manage',
  'catalog.read',
  'period.manage',
  'period.read',
  'report.read.all',
  'report.read.own',
  'report.edit.own',
  'report.review',
  'aggregation.read',
  'aggregation.export',
  'audit.read',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const MATRIX: Readonly<Record<Role, ReadonlySet<Permission>>> = {
  ADMIN: new Set<Permission>([
    'user.manage',
    'unit.manage',
    'unit.read',
    'catalog.manage',
    'catalog.read',
    'period.manage',
    'period.read',
    'report.read.all',
    'report.review',
    'aggregation.read',
    'aggregation.export',
    'audit.read',
  ]),
  BNC_OFFICER: new Set<Permission>([
    'unit.read',
    'catalog.manage',
    'catalog.read',
    'period.manage',
    'period.read',
    'report.read.all',
    'report.review',
    'aggregation.read',
    'aggregation.export',
  ]),
  BNC_VIEWER: new Set<Permission>([
    'unit.read',
    'catalog.read',
    'period.read',
    'report.read.all',
    'aggregation.read',
    'aggregation.export',
  ]),
  UNIT_USER: new Set<Permission>(['report.read.own', 'report.edit.own']),
};

export function isPermission(value: string): value is Permission {
  return (PERMISSIONS as readonly string[]).includes(value);
}

/** true nếu vai trò có quyền. Vai trò lạ → false (đóng mặc định). */
export function can(role: Role, permission: Permission): boolean {
  return MATRIX[role]?.has(permission) ?? false;
}

/** true nếu vai trò có ÍT NHẤT MỘT quyền trong danh sách. */
export function canAny(role: Role, permissions: readonly Permission[]): boolean {
  return permissions.some((p) => can(role, p));
}

/** Danh sách quyền của vai trò, theo thứ tự cố định của PERMISSIONS. */
export function permissionsOf(role: Role): Permission[] {
  return PERMISSIONS.filter((p) => can(role, p));
}

/** Vai trò bắt buộc gắn đơn vị (CHECK trong CSDL). */
export function roleRequiresUnit(role: Role): boolean {
  return role === 'UNIT_USER';
}
