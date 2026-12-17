import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';
import clsx from 'clsx';
import { CircleAlert } from 'lucide-react';

export type FormFieldProps = {
  /** Nhãn hiển thị phía trên ô nhập. */
  label: ReactNode;
  /** id của ô nhập (gắn vào `for` của label). Nếu bỏ trống sẽ tự sinh và gán cho ô nhập. */
  htmlFor?: string;
  /** Hiện dấu * và ghi chú "bắt buộc" cho trình đọc màn hình. */
  required?: boolean;
  /** Gợi ý ngắn, hiển thị dưới ô nhập. */
  hint?: ReactNode;
  /** Thông báo lỗi; khi có, ô nhập được đánh dấu aria-invalid. */
  error?: ReactNode;
  /** Ô nhập (một phần tử duy nhất, vd `<Input />`). */
  children: ReactNode;
  className?: string;
};

type ControlProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
};

/**
 * Khung một trường biểu mẫu: label, gợi ý, lỗi, nối aria (`for`, `aria-describedby`, `aria-invalid`)
 * tự động vào ô nhập con.
 * @param props.label nhãn
 * @param props.htmlFor id của ô nhập
 * @param props.required đánh dấu bắt buộc
 * @param props.hint gợi ý
 * @param props.error thông báo lỗi
 */
export function FormField({ label, htmlFor, required, hint, error, children, className }: FormFieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  let control: ReactNode = children;
  if (isValidElement(children)) {
    const child = children as ReactElement<ControlProps>;
    const childProps = child.props;
    control = cloneElement(child, {
      id: childProps.id ?? id,
      'aria-describedby':
        [childProps['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined,
      'aria-invalid': error ? true : childProps['aria-invalid'],
    });
  }

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-neutral-800">
        {label}
        {required && (
          <>
            <span aria-hidden="true" className="ml-0.5 text-danger-600">
              *
            </span>
            <span className="sr-only"> (bắt buộc)</span>
          </>
        )}
      </label>
      {control}
      {hint && (
        <p id={hintId} className="text-xs text-neutral-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-danger-700">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
