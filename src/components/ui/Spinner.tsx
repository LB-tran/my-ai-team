import clsx from 'clsx';

export type SpinnerProps = {
  /** Cỡ vòng quay. Mặc định `md`. */
  size?: 'sm' | 'md' | 'lg';
  /** Nhãn đọc cho trình đọc màn hình. Mặc định "Đang tải…". */
  label?: string;
  className?: string;
};

const sizes = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-10 border-[3px]',
} as const;

/**
 * Vòng quay chờ, có vùng thông báo trạng thái cho trình đọc màn hình.
 * @param props.size sm | md | lg
 * @param props.label nhãn đọc, mặc định "Đang tải…"
 */
export function Spinner({ size = 'md', label = 'Đang tải…', className }: SpinnerProps) {
  return (
    <span role="status" className={clsx('inline-flex items-center justify-center', className)}>
      <span
        aria-hidden="true"
        className={clsx('animate-spin rounded-full border-neutral-300 border-t-primary-600', sizes[size])}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export type LoadingBlockProps = {
  /** Chữ hiển thị dưới vòng quay. Mặc định "Đang tải…". */
  label?: string;
  className?: string;
};

/**
 * Khối "Đang tải…" canh giữa, dùng thay cho bảng/thẻ đang nạp dữ liệu.
 * @param props.label chữ hiển thị
 */
export function LoadingBlock({ label = 'Đang tải…', className }: LoadingBlockProps) {
  return (
    <div className={clsx('flex min-h-40 flex-col items-center justify-center gap-3 px-6 py-10', className)}>
      <Spinner size="lg" label={label} />
      <p aria-hidden="true" className="text-sm text-neutral-600">
        {label}
      </p>
    </div>
  );
}
