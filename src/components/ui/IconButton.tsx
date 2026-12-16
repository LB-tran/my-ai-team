import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';
import { buttonBase, buttonVariants, type ButtonVariant } from './Button';

export type IconButtonProps = Omit<ComponentPropsWithRef<'button'>, 'aria-label'> & {
  /** Nhãn truy cập bắt buộc (vì nút chỉ có icon). */
  'aria-label': string;
  /** Kiểu nút. Mặc định `ghost`. */
  variant?: ButtonVariant;
  /** Kích thước vuông: sm = 36px, md = 40px. */
  size?: 'sm' | 'md';
  className?: string;
};

const squareSizes = {
  sm: 'size-9',
  md: 'size-10',
} as const;

/**
 * Nút chỉ có icon, vuông. Bắt buộc `aria-label`. Mặc định `type="button"`.
 * @param props.aria-label nhãn đọc cho trình đọc màn hình (bắt buộc)
 * @param props.variant kiểu nút (mặc định ghost)
 * @param props.size sm (36px) | md (40px)
 */
export function IconButton({
  variant = 'ghost',
  size = 'md',
  type = 'button',
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={clsx(
        buttonBase,
        buttonVariants[variant],
        squareSizes[size],
        'shrink-0 p-0',
        className,
      )}
    >
      {children}
    </button>
  );
}
