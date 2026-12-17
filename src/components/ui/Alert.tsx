import type { ReactNode } from 'react';
import clsx from 'clsx';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react';
import { IconButton } from './IconButton';

/** Mức thông báo. */
export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export type AlertProps = {
  /** Mức thông báo. Mặc định `info`. `warning` và `danger` được đọc ngay (role="alert"). */
  tone?: AlertTone;
  /** Tiêu đề ngắn (tùy chọn). */
  title?: ReactNode;
  /** Nội dung thông báo. */
  children?: ReactNode;
  /** Có nút đóng khi truyền vào. */
  onClose?: () => void;
  className?: string;
};

const styles: Record<AlertTone, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: 'border-info-200 bg-info-50 text-info-800', icon: 'text-info-600', Icon: Info },
  success: { box: 'border-success-200 bg-success-50 text-success-800', icon: 'text-success-600', Icon: CircleCheck },
  warning: { box: 'border-warning-200 bg-warning-50 text-warning-800', icon: 'text-warning-600', Icon: TriangleAlert },
  danger: { box: 'border-danger-200 bg-danger-50 text-danger-800', icon: 'text-danger-600', Icon: CircleX },
};

/**
 * Khối thông báo nội tuyến (thành công, cảnh báo, lỗi, thông tin).
 * @param props.tone mức: info | success | warning | danger
 * @param props.title tiêu đề tùy chọn
 * @param props.onClose hiện nút đóng khi truyền vào
 */
export function Alert({ tone = 'info', title, children, onClose, className }: AlertProps) {
  const { box, icon, Icon } = styles[tone];
  const urgent = tone === 'danger' || tone === 'warning';
  return (
    <div
      role={urgent ? 'alert' : 'status'}
      className={clsx('flex gap-3 rounded-md border px-4 py-3 text-sm', box, className)}
    >
      <Icon aria-hidden="true" className={clsx('mt-0.5 size-5 shrink-0', icon)} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={clsx(title && 'mt-0.5')}>{children}</div>}
      </div>
      {onClose && (
        <IconButton aria-label="Đóng" size="sm" variant="ghost" className="-my-1 -mr-2" onClick={onClose}>
          <X aria-hidden="true" className="size-4" />
        </IconButton>
      )}
    </div>
  );
}
