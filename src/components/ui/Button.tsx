import type { ButtonHTMLAttributes, ComponentPropsWithRef, ReactNode } from 'react';
import clsx from 'clsx';

/** Kiểu nút: primary (hành động chính), secondary, outline, ghost (nút phụ), danger (xóa, hủy hại). */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
/** Kích thước nút. sm = 36px, md = 40px, lg = 48px chiều cao. */
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  /** Kiểu nút. Mặc định `primary`. */
  variant?: ButtonVariant;
  /** Kích thước. Mặc định `md`. */
  size?: ButtonSize;
  /** Đang xử lý: hiện spinner, khóa nút, đặt aria-busy. */
  loading?: boolean;
  /** Icon đặt trước nhãn, vd `<Plus className="size-4" aria-hidden="true" />`. */
  leftIcon?: ReactNode;
  /** Kiểu nút HTML. Mặc định `button` (tránh submit ngoài ý muốn). */
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
  className?: string;
};

/** Class nền tảng của mọi nút (dùng lại bởi IconButton). */
export const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap select-none transition-colors disabled:cursor-not-allowed disabled:opacity-60';

/** Class màu theo kiểu nút (dùng lại bởi IconButton). */
export const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 text-white shadow-sm hover:bg-primary-700 active:bg-primary-800',
  secondary: 'bg-neutral-200 text-neutral-900 hover:bg-neutral-300 active:bg-neutral-400/60',
  outline: 'border border-neutral-500 bg-white text-neutral-800 shadow-sm hover:bg-neutral-100',
  ghost: 'text-neutral-700 hover:bg-neutral-200/60 hover:text-neutral-900',
  danger: 'bg-danger-600 text-white shadow-sm hover:bg-danger-700 active:bg-danger-800',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

/**
 * Nút bấm chuẩn. Mặc định `type="button"`.
 * @param props.variant kiểu nút (primary | secondary | outline | ghost | danger)
 * @param props.size kích thước (sm | md | lg)
 * @param props.loading hiện spinner và khóa nút khi đang xử lý
 * @param props.leftIcon icon đặt trước nhãn
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  disabled,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(buttonBase, buttonVariants[variant], sizes[size], className)}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      ) : (
        leftIcon
      )}
      {children}
    </button>
  );
}
