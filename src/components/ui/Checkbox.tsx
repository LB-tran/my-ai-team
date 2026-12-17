import type { ComponentPropsWithRef, ReactNode } from 'react';
import clsx from 'clsx';

export type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  /** Đánh dấu sai: viền nổi đỏ và aria-invalid. */
  invalid?: boolean;
  /** Nhãn hiển thị bên phải ô; bấm nhãn cũng bật/tắt ô. */
  children?: ReactNode;
};

/**
 * Hộp chọn. Nhận mọi props gốc của `<input>` (trừ type), kèm `ref`.
 * @param props.invalid hiển thị trạng thái lỗi
 * @param props.children nhãn (tùy chọn)
 */
export function Checkbox({ invalid, children, className, ...rest }: CheckboxProps) {
  const box = (
    <input
      {...rest}
      type="checkbox"
      aria-invalid={invalid || rest['aria-invalid'] || undefined}
      className={clsx(
        'size-4 shrink-0 rounded border-neutral-500 accent-primary-600',
        invalid && 'outline-2 outline-offset-2 outline-danger-600',
        className,
      )}
    />
  );

  if (children === undefined || children === null) return box;

  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-neutral-800 has-disabled:cursor-not-allowed has-disabled:opacity-60">
      {box}
      <span>{children}</span>
    </label>
  );
}
