import { useEffect, useMemo, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@app/lib/auth-context';
import { labelOf, ROLE_LABELS } from '@app/lib/format';
import { buildNavGroups } from '@app/lib/nav';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { AppShell } from '@/components/ui';

/** Khung ứng dụng cho người đã đăng nhập: menu theo quyền, thông tin người dùng, đăng xuất. */
export function AppLayout() {
  const { user, canAny, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const firstRender = useRef(true);

  const navGroups = useMemo(() => buildNavGroups(canAny), [canAny]);

  // Khi chuyển trang: đưa focus về vùng nội dung chính (trợ năng) và cuộn lên đầu.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById('noi-dung-chinh')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (!user) return null;

  return (
    <AppShell
      brand={{ title: 'Báo cáo số liệu nội chính', subtitle: 'Ban Nội chính Tỉnh ủy Thanh Hóa' }}
      navGroups={navGroups}
      user={{ fullName: user.fullName, roleLabel: labelOf(ROLE_LABELS, user.role), unitName: user.unit?.name }}
      onProfile={() => navigate('/tai-khoan')}
      onLogout={() => {
        void logout().then(() => navigate('/dang-nhap', { replace: true }));
      }}
    >
      <ErrorBoundary key={location.pathname}>
        <Outlet />
      </ErrorBoundary>
    </AppShell>
  );
}
