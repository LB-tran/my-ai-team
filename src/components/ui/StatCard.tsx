import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Card } from './Card';

/** Màu biểu tượng của thẻ chỉ số. */
export type StatTone = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';

export type StatCardProps = {
  /** Nhãn chỉ số, vd "Đơn vị hoạt động". */
  label: ReactNode;
  /** Giá trị đã định dạng (chuỗi hoặc số). */
  value: ReactNode;
  /** Icon bên phải (tùy chọn). */
  icon?: ReactNode;
  /** Màu nền icon. Mặc định `neutral`. */
  tone?: StatTone;
  /** Ghi chú nhỏ dưới giá trị (tùy chọn). */
  hint?: ReactNode;
  className?: string;
};

const iconTones: Record<StatTone, string> = {
  neutral: 'bg-neutral-100 text-neutral-600',
  primary: 'bg-primary-50 text-primary-700',
  info: 'bg-info-50 text-info-700',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-700',
  danger: 'bg-danger-50 text-danger-700',
};

/**
 * Thẻ chỉ số tóm tắt (KPI) cho bảng điều khiển.
 * @param props.label nhãn
 * @param props.value giá trị
 * @param props.icon icon tùy chọn
 * @param props.tone màu icon: neutral | primary | info | success | warning | danger
 * @param props.hint ghi chú tùy chọn
 */
export function StatCard({ label, value, icon, tone = 'neutral', hint, className }: StatCardProps) {
  return (
    <Card className={clsx('p-5', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-neutral-600">{label}</p>
          <p className="mt-1 truncate text-2xl font-semibold tabular-nums text-neutral-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-neutral-600">{hint}</p>}
        </div>
        {icon && (
          <div className={clsx('flex size-10 shrink-0 items-center justify-center rounded-lg', iconTones[tone])}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
