import type { ReactNode } from 'react';
import { Outlet } from 'react-router';
import { useAuth } from '@app/lib/auth-context';
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage';

type Props = {
  /** Cần ÍT NHẤT một quyền trong danh sách. */
  anyOf: readonly string[];
  /** Mặc định render <Outlet /> (dùng làm route bố). */
  children?: ReactNode;
};

/** Ẩn trang khi thiếu quyền (hiện trang 403). Server vẫn kiểm tra lại mọi yêu cầu. */
export function RequirePermission({ anyOf, children }: Props) {
  const { canAny } = useAuth();
  if (!canAny(anyOf)) return <ForbiddenPage />;
  return <>{children ?? <Outlet />}</>;
}
