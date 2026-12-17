import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@app/lib/auth-context';
import { buildLoginUrl } from '@app/lib/safe-redirect';
import { ErrorState, LoadingBlock } from '@/components/ui';

/**
 * Chặn trang cần đăng nhập.
 * - đang nạp phiên: hiện tải; lỗi nạp phiên: hiện lỗi + thử lại;
 * - chưa đăng nhập: về /dang-nhap?redirect=<đường dẫn nội bộ hiện tại>;
 * - mustChangePassword: ép sang /doi-mat-khau (trừ khi đang ở đó).
 */
export function RequireAuth({ allowPasswordChange = false }: { allowPasswordChange?: boolean }) {
  const { status, user, error, signedOutByUser, refresh } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-50">
        <LoadingBlock label="Đang kiểm tra phiên đăng nhập…" />
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-50">
        <ErrorState
          title="Không kiểm tra được phiên đăng nhập"
          message={error ?? 'Vui lòng thử lại.'}
          onRetry={() => void refresh()}
        />
      </div>
    );
  }
  if (status === 'anonymous' || !user) {
    const target = signedOutByUser ? '/dang-nhap' : buildLoginUrl(location.pathname + location.search + location.hash);
    return <Navigate to={target} replace />;
  }
  if (user.mustChangePassword && !allowPasswordChange) {
    return <Navigate to="/doi-mat-khau" replace />;
  }
  return <Outlet />;
}
