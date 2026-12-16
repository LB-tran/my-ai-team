import type { ReactNode } from 'react';
import clsx from 'clsx';
import { CircleX } from 'lucide-react';
import { Button } from './Button';

export type ErrorStateProps = {
  /** Tiêu đề. Mặc định "Không tải được dữ liệu". */
  title?: ReactNode;
  /** Thông báo lỗi chi tiết (tiếng Việt, lấy từ error.message của API). */
  message: ReactNode;
  /** Gọi lại khi bấm "Thử lại". Không truyền thì không hiện nút. */
  onRetry?: () => void;
  /** Nhãn nút thử lại. Mặc định "Thử lại". */
  retryLabel?: string;
  className?: string;
};

/**
 * Trạng thái lỗi của một khối dữ liệu, kèm nút thử lại. Có role="alert".
 * @param props.message nội dung lỗi
 * @param props.onRetry gọi lại khi bấm thử lại
 */
export function ErrorState({
  title = 'Không tải được dữ liệu',
  message,
  onRetry,
  retryLabel = 'Thử lại',
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={clsx('flex flex-col items-center justify-center gap-2 px-6 py-12 text-center', className)}
    >
      <CircleX aria-hidden="true" className="size-10 text-danger-600" />
      <p className="text-base font-semibold text-neutral-900">{title}</p>
      <p className="max-w-md text-sm text-neutral-700">{message}</p>
      {onRetry && (
        <div className="mt-3">
          <Button variant="outline" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
