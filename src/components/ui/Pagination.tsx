import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from './IconButton';

export type PaginationProps = {
  /** Trang hiện tại, bắt đầu từ 1. */
  page: number;
  /** Số dòng mỗi trang. */
  pageSize: number;
  /** Tổng số dòng. */
  total: number;
  /** Gọi khi người dùng chuyển trang. */
  onPageChange: (page: number) => void;
  className?: string;
};

/**
 * Phân trang: "Hiển thị a–b trong tổng số n" và nút trang trước/sau.
 * @param props.page trang hiện tại (từ 1)
 * @param props.pageSize số dòng mỗi trang
 * @param props.total tổng số dòng
 * @param props.onPageChange nhận số trang mới
 */
export function Pagination({ page, pageSize, total, onPageChange, className }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, total);

  return (
    <nav
      aria-label="Phân trang"
      className={clsx('flex flex-col items-center justify-between gap-3 text-sm text-neutral-700 sm:flex-row', className)}
    >
      <p className="tabular-nums">
        Hiển thị <span className="font-semibold text-neutral-900">{start}–{end}</span> trong tổng số{' '}
        <span className="font-semibold text-neutral-900">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <IconButton
          aria-label="Trang trước"
          variant="outline"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </IconButton>
        <span className="min-w-24 text-center tabular-nums">
          Trang {current} / {totalPages}
        </span>
        <IconButton
          aria-label="Trang sau"
          variant="outline"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </IconButton>
      </div>
    </nav>
  );
}
