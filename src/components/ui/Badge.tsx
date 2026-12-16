import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';

/** Màu nhãn trạng thái. */
export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'primary';

export type BadgeProps = ComponentPropsWithRef<'span'> & {
  /** Màu theo ngữ nghĩa. Mặc định `neutral`. */
  tone?: BadgeTone;
};

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-neutral-100 text-neutral-700 ring-neutral-300',
  info: 'bg-info-50 text-info-700 ring-info-200',
  success: 'bg-success-50 text-success-700 ring-success-200',
  warning: 'bg-warning-50 text-warning-700 ring-warning-200',
  danger: 'bg-danger-50 text-danger-700 ring-danger-200',
  primary: 'bg-primary-50 text-primary-800 ring-primary-200',
};

/**
 * Nhãn ngắn trạng thái (vd "Đã gửi", "Nộp muộn").
 * @param props.tone màu: neutral | info | success | warning | danger | primary
 */
export function Badge({ tone = 'neutral', className, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        tones[tone],
        className,
      )}
    />
  );
}
