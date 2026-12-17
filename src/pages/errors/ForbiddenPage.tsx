import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Button, Card, EmptyState } from '@/components/ui';

export function ForbiddenPage() {
  usePageTitle('Không có quyền truy cập');
  const navigate = useNavigate();
  return (
    <Card>
      <EmptyState
        icon={<ShieldAlert className="size-6" aria-hidden="true" />}
        title="Bạn không có quyền truy cập trang này"
        description="Tài khoản hiện tại chưa được cấp quyền với chức năng này. Vui lòng liên hệ quản trị hệ thống nếu cần."
        action={<Button onClick={() => navigate('/')}>Về trang tổng quan</Button>}
      />
    </Card>
  );
}

export default ForbiddenPage;
