import type { ReactNode } from 'react';
import clsx from 'clsx';

/** Màu thanh tiến độ. */
export type ProgressTone = 'primary' | 'info' | 'success' | 'warning' | 'danger';

export type ProgressBarProps = {
  /** Giá trị hiện tại. */
  value: number;
  /** Giá trị tối đa (100% khi value = max). */
  max: number;
  /** Màu thanh. Mặc định `primary`. */
  tone?: ProgressTone;
  /** Nhãn hiển thị phía trên bên trái (tùy chọn). */
  label?: ReactNode;
  className?: string;
};

const fills: Record<ProgressTone, string> = {
  primary: 'bg-primary-600',
  info: 'bg-info-600',
  success: 'bg-success-600',
  warning: 'bg-warning-600',
  danger: 'bg-danger-600',
};

/**
 * Thanh tiến độ với phần trăm. Có role="progressbar" và aria-value*.
 * @param props.value giá trị hiện tại
 * @param props.max giá trị tối đa
 * @param props.tone màu thanh
 * @param props.label nhãn tùy chọn
 */
export function ProgressBar({ value, max, tone = 'primary', label, className }: ProgressBarProps) {
  const safeMax = Math.max(0, max);
  const clamped = Math.min(Math.max(0, value), safeMax);
  const percent = safeMax > 0 ? (clamped / safeMax) * 100 : 0;
  const rounded = Math.round(percent);

  return (
    <div className={clsx('w-full', className)}>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
        <span className="text-neutral-700">{label}</span>
        <span className="font-medium text-neutral-900 tabular-nums">{rounded}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={typeof label === 'string' ? label : undefined}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={`${rounded}%`}
        className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200"
      >
        <div
          className={clsx('h-full rounded-full transition-[width] duration-300', fills[tone])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
