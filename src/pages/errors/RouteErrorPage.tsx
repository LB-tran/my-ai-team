import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Button, ErrorState } from '@/components/ui';

/**
 * errorElement của router: lỗi render/lazy-load/route. `standalone` = đứng độc lập (không trong khung ứng dụng).
 */
export function RouteErrorPage({ standalone = false }: { standalone?: boolean }) {
  usePageTitle('Đã xảy ra lỗi');
  const error = useRouteError();
  const navigate = useNavigate();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  if (!notFound) console.error('Lỗi route:', error);

  const content = (
    <ErrorState
      title={notFound ? 'Không tìm thấy trang' : 'Không tải được trang'}
      message={
        notFound
          ? 'Đường dẫn không tồn tại hoặc đã được thay đổi.'
          : 'Đã xảy ra lỗi khi hiển thị trang (có thể do mất kết nối hoặc phiên bản ứng dụng đã thay đổi). Vui lòng tải lại trang.'
      }
      onRetry={notFound ? undefined : () => window.location.reload()}
      retryLabel="Tải lại trang"
    />
  );
  const home = (
    <div className="flex justify-center">
      <Button variant="ghost" onClick={() => navigate('/')}>
        Về trang tổng quan
      </Button>
    </div>
  );

  if (!standalone) {
    return (
      <>
        {content}
        {home}
      </>
    );
  }
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-neutral-50">
      {content}
      {home}
    </div>
  );
}

export default RouteErrorPage;
