import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';

/**
 * Thẻ nội dung: nền trắng, viền nhạt, bo góc.
 * Ghép với CardHeader, CardTitle, CardContent, CardFooter.
 */
export function Card({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div {...rest} className={clsx('rounded-lg border border-neutral-200 bg-white shadow-card', className)} />;
}

/** Phần đầu thẻ: tiêu đề bên trái, hành động bên phải, có đường kẻ dưới. */
export function CardHeader({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      {...rest}
      className={clsx('flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4', className)}
    />
  );
}

/** Tiêu đề thẻ, render thẻ `h2`. */
export function CardTitle({ className, ...rest }: ComponentPropsWithRef<'h2'>) {
  return <h2 {...rest} className={clsx('text-base font-semibold text-neutral-900', className)} />;
}

/** Vùng nội dung chính của thẻ. */
export function CardContent({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div {...rest} className={clsx('px-5 py-4', className)} />;
}

/** Chân thẻ: nền xám rất nhạt, căn phải, có đường kẻ trên. */
export function CardFooter({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      {...rest}
      className={clsx(
        'flex flex-wrap items-center justify-end gap-2 rounded-b-lg border-t border-neutral-200 bg-neutral-50 px-5 py-3',
        className,
      )}
    />
  );
}
