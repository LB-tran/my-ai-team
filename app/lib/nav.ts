/** Cấu hình menu theo quyền — khớp bảng trang ARCHITECTURE.md mục 11. */
import {
  BarChart3,
  Building2,
  CalendarRange,
  ClipboardList,
  FileText,
  Folders,
  History,
  LayoutDashboard,
  ListChecks,
  Shapes,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { AppNavGroup } from '@/components/ui';

export type NavItemConfig = {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  /** Hiện khi có ÍT NHẤT một quyền trong danh sách. Bỏ trống = mọi người đã đăng nhập. */
  anyOf?: readonly string[];
};
export type NavGroupConfig = { label?: string; items: NavItemConfig[] };

export const NAV_CONFIG: NavGroupConfig[] = [
  {
    items: [
      { to: '/', label: 'Tổng quan', icon: LayoutDashboard, end: true },
      { to: '/bao-cao', label: 'Báo cáo', icon: ClipboardList, anyOf: ['report.read.all', 'report.read.own'] },
      { to: '/ky-bao-cao', label: 'Kỳ báo cáo', icon: CalendarRange, anyOf: ['period.read'] },
      { to: '/tong-hop', label: 'Tổng hợp số liệu', icon: BarChart3, anyOf: ['aggregation.read'] },
    ],
  },
  {
    label: 'Danh mục',
    items: [
      { to: '/danh-muc/linh-vuc', label: 'Lĩnh vực', icon: Folders, anyOf: ['catalog.read'] },
      { to: '/danh-muc/chi-tieu', label: 'Chỉ tiêu', icon: ListChecks, anyOf: ['catalog.read'] },
      { to: '/danh-muc/bieu-mau', label: 'Biểu mẫu', icon: FileText, anyOf: ['catalog.read'] },
    ],
  },
  {
    label: 'Quản trị',
    items: [
      { to: '/quan-tri/loai-don-vi', label: 'Loại đơn vị', icon: Shapes, anyOf: ['unit.read'] },
      { to: '/quan-tri/don-vi', label: 'Đơn vị', icon: Building2, anyOf: ['unit.read'] },
      { to: '/quan-tri/nguoi-dung', label: 'Tài khoản', icon: Users, anyOf: ['user.manage'] },
      { to: '/quan-tri/nhat-ky', label: 'Nhật ký hệ thống', icon: History, anyOf: ['audit.read'] },
    ],
  },
];

/** Lọc menu theo quyền; bỏ nhóm rỗng. */
export function buildNavGroups(canAny: (permissions: readonly string[]) => boolean): AppNavGroup[] {
  return NAV_CONFIG.map((group) => ({
    label: group.label,
    items: group.items
      .filter((item) => !item.anyOf || canAny(item.anyOf))
      .map(({ to, label, icon, end }) => ({ to, label, icon, end })),
  })).filter((group) => group.items.length > 0);
}
