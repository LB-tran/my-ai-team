import { SearchX } from 'lucide-react';
import { useNavigate } from 'react-router';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Button, Card, EmptyState } from '@/components/ui';

export function NotFoundPage() {
  usePageTitle('Không tìm thấy trang');
  const navigate = useNavigate();
  return (
    <Card>
      <EmptyState
        icon={<SearchX className="size-6" aria-hidden="true" />}
        title="Không tìm thấy trang"
        description="Đường dẫn không tồn tại hoặc đã được thay đổi."
        action={<Button onClick={() => navigate('/')}>Về trang tổng quan</Button>}
      />
    </Card>
  );
}

export default NotFoundPage;
