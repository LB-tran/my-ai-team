import type { ReactNode } from 'react';
import clsx from 'clsx';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

/** Một mục đường dẫn. Mục cuối không cần `to`. */
export type Breadcrumb = {
  label: ReactNode;
  /** Đường dẫn đích (react-router). Bỏ trống với mục hiện tại. */
  to?: string;
};

export type PageHeaderProps = {
  /** Tiêu đề trang (h1). */
  title: ReactNode;
  /** Mô tả ngắn dưới tiêu đề. */
  description?: ReactNode;
  /** Đường dẫn phía trên tiêu đề. */
  breadcrumbs?: Breadcrumb[];
  /** Nút hành động bên phải (trên màn hình hẹp xuống dưới). */
  actions?: ReactNode;
  className?: string;
};

/**
 * Đầu trang: đường dẫn, tiêu đề, mô tả và các nút hành động.
 * @param props.title tiêu đề trang
 * @param props.description mô tả tùy chọn
 * @param props.breadcrumbs danh sách {label, to?}
 * @param props.actions vùng nút bên phải
 */
export function PageHeader({ title, description, breadcrumbs, actions, className }: PageHeaderProps) {
  return (
    <div className={clsx('mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Đường dẫn" className="mb-1.5">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-neutral-600">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <li key={index} className="flex items-center gap-1">
                    {crumb.to && !isLast ? (
                      <Link to={crumb.to} className="rounded-sm hover:text-primary-700 hover:underline">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current={isLast ? 'page' : undefined}>{crumb.label}</span>
                    )}
                    {!isLast && <ChevronRight aria-hidden="true" className="size-3.5 text-neutral-500" />}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        <h1 className="text-xl font-semibold text-neutral-900 sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-neutral-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
