import { useNavigate } from 'react-router';
import { useAuth } from '@app/lib/auth-context';
import { ChangePasswordForm } from '@/components/auth/ChangePasswordForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Alert, AuthLayout, Button } from '@/components/ui';

export default function ChangePasswordPage() {
  usePageTitle('Đổi mật khẩu');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const forced = user?.mustChangePassword ?? false;

  return (
    <AuthLayout
      title="Đổi mật khẩu"
      subtitle={forced ? 'Bạn cần đổi mật khẩu trước khi sử dụng hệ thống.' : 'Nhập mật khẩu hiện tại và mật khẩu mới.'}
      footer={
        forced ? (
          <Button variant="ghost" size="sm" onClick={() => void logout()}>
            Đăng xuất
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            Quay lại trang tổng quan
          </Button>
        )
      }
    >
      {forced && (
        <Alert tone="warning" className="mb-4">
          Tài khoản đang dùng mật khẩu tạm thời. Hãy đặt mật khẩu mới theo các điều kiện bên dưới.
        </Alert>
      )}
      <ChangePasswordForm onSuccess={() => navigate('/', { replace: true })} />
    </AuthLayout>
  );
}
