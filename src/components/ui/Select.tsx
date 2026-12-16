import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import { controlBase, controlInvalid, controlNormal } from './form-control';

export type SelectProps = ComponentPropsWithRef<'select'> & {
  /** Đánh dấu sai: viền đỏ và aria-invalid. */
  invalid?: boolean;
};

/**
 * Danh sách chọn (native `<select>`, có mũi tên tùy biến). Truyền `<option>` qua children.
 * @param props.invalid hiển thị trạng thái lỗi
 */
export function Select({ invalid, className, children, ...rest }: SelectProps) {
  return (
    <div className="relative w-full">
      <select
        {...rest}
        aria-invalid={invalid || rest['aria-invalid'] || undefined}
        className={clsx(
          controlBase,
          'h-10 appearance-none py-0 pr-9 pl-3',
          invalid ? controlInvalid : controlNormal,
          className,
        )}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-500"
      />
    </div>
  );
}
