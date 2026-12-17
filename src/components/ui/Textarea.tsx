import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';
import { controlBase, controlInvalid, controlNormal } from './form-control';

export type TextareaProps = ComponentPropsWithRef<'textarea'> & {
  /** Đánh dấu sai: viền đỏ và aria-invalid. */
  invalid?: boolean;
};

/**
 * Ô nhập nhiều dòng. Nhận mọi props gốc của `<textarea>`, kèm `ref`.
 * @param props.invalid hiển thị trạng thái lỗi
 */
export function Textarea({ invalid, className, ...rest }: TextareaProps) {
  return (
    <textarea
      rows={4}
      {...rest}
      aria-invalid={invalid || rest['aria-invalid'] || undefined}
      className={clsx(
        controlBase,
        'min-h-24 resize-y px-3 py-2',
        invalid ? controlInvalid : controlNormal,
        className,
      )}
    />
  );
}
