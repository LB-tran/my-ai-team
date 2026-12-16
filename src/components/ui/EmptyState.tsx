import type { ReactNode } from 'react';
import clsx from 'clsx';

export type EmptyStateProps = {
  /** Icon minh họa (vd `<Inbox className="size-6" aria-hidden="true" />`). */
  icon?: ReactNode;
  /** Tiêu đề ngắn, vd "Chưa có báo cáo nào". */
  title: ReactNode;
  /** Mô tả thêm (tùy chọn). */
  description?: ReactNode;
  /** Hành động gợi ý, vd một nút. */
  action?: ReactNode;
  className?: string;
};

/**
 * Trạng thái rỗng: không có dữ liệu để hiển thị.
 * @param props.title tiêu đề
 * @param props.description mô tả
 * @param props.action nút hành động
 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-2 px-6 py-12 text-center', className)}>
      {icon && (
        <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
          {icon}
        </div>
      )}
      <p className="text-base font-semibold text-neutral-900">{title}</p>
      {description && <p className="max-w-md text-sm text-neutral-600">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
