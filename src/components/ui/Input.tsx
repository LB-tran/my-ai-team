import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';
import { controlBase, controlInvalid, controlNormal } from './form-control';

export type InputProps = ComponentPropsWithRef<'input'> & {
  /** Đánh dấu sai: viền đỏ và aria-invalid. */
  invalid?: boolean;
};

/**
 * Ô nhập một dòng. Nhận mọi props gốc của `<input>`, kèm `ref` (React 19).
 * @param props.invalid hiển thị trạng thái lỗi
 */
export function Input({ invalid, className, type = 'text', ...rest }: InputProps) {
  return (
    <input
      {...rest}
      type={type}
      aria-invalid={invalid || rest['aria-invalid'] || undefined}
      className={clsx(controlBase, 'h-10 px-3', invalid ? controlInvalid : controlNormal, className)}
    />
  );
}

export type NumberInputProps = InputProps;

/**
 * Ô nhập số liệu: căn phải, số tabular, bàn phím thập phân.
 * Không tự định dạng giá trị; việc đó thuộc tầng logic.
 * @param props.invalid hiển thị trạng thái lỗi
 */
export function NumberInput({ className, ...rest }: NumberInputProps) {
  return (
    <Input
      inputMode="decimal"
      autoComplete="off"
      {...rest}
      className={clsx('text-right tabular-nums', className)}
    />
  );
}
