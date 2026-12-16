import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';

/** Căn lề ô. */
export type TableAlign = 'left' | 'center' | 'right';

const alignClass: Record<TableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

/* Cột đầu cố định khi cuộn ngang. Ô nền dùng bg-inherit để theo màu hàng (kể cả hàng xen kẽ). */
const stickyFirstColumnClass = [
  '[&_thead_th:first-child]:sticky [&_thead_th:first-child]:left-0 [&_thead_th:first-child]:z-20',
  '[&_tbody_td:first-child]:sticky [&_tbody_td:first-child]:left-0 [&_tbody_td:first-child]:z-[1] [&_tbody_td:first-child]:bg-inherit',
].join(' ');

export type TableContainerProps = ComponentPropsWithRef<'div'> & {
  /** Cố định cột đầu khi cuộn ngang. */
  stickyFirstColumn?: boolean;
};

/**
 * Vùng bọc bảng: cuộn ngang khi hẹp, có thể lấy tiêu điểm bằng bàn phím.
 * Muốn tiêu đề dính khi cuộn dọc, truyền className kiểu `max-h-[70dvh]`.
 * @param props.stickyFirstColumn cố định cột đầu
 */
export function TableContainer({ stickyFirstColumn = false, className, children, ...rest }: TableContainerProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Bảng dữ liệu"
      {...rest}
      className={clsx(
        'relative w-full overflow-auto rounded-lg border border-neutral-200 bg-white shadow-card',
        stickyFirstColumn && stickyFirstColumnClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Bảng dữ liệu dày đặc, viền mảnh, cỡ chữ 14px. */
export function Table({ className, ...rest }: ComponentPropsWithRef<'table'>) {
  return <table {...rest} className={clsx('w-full border-separate border-spacing-0 text-sm', className)} />;
}

/** Đầu bảng (thead). */
export function THead({ className, ...rest }: ComponentPropsWithRef<'thead'>) {
  return <thead {...rest} className={clsx(className)} />;
}

/** Thân bảng (tbody). Hàng chẵn có nền xám nhạt; rê chuột có nền đỏ nhạt. */
export function TBody({ className, ...rest }: ComponentPropsWithRef<'tbody'>) {
  return (
    <tbody
      {...rest}
      className={clsx('[&>tr:nth-child(even)]:bg-neutral-50 [&>tr:hover]:bg-primary-50', className)}
    />
  );
}

/** Hàng bảng (tr). */
export function Tr({ className, ...rest }: ComponentPropsWithRef<'tr'>) {
  return <tr {...rest} className={clsx(className)} />;
}

export type ThProps = ComponentPropsWithRef<'th'> & {
  /** Căn lề. Mặc định trái, hoặc phải khi `numeric`. */
  align?: TableAlign;
  /** Cột số liệu: căn phải, số tabular. */
  numeric?: boolean;
};

/**
 * Ô tiêu đề cột. Dính đầu bảng khi cuộn.
 * @param props.align căn lề left | center | right
 * @param props.numeric cột số: căn phải, tabular-nums
 */
export function Th({ align, numeric = false, className, ...rest }: ThProps) {
  const resolved: TableAlign = align ?? (numeric ? 'right' : 'left');
  return (
    <th
      scope="col"
      {...rest}
      className={clsx(
        'sticky top-0 z-10 border-b border-neutral-300 bg-neutral-100 px-3 py-2.5 text-xs font-semibold whitespace-nowrap text-neutral-700',
        alignClass[resolved],
        numeric && 'tabular-nums',
        className,
      )}
    />
  );
}

export type TdProps = ComponentPropsWithRef<'td'> & {
  /** Căn lề. Mặc định trái, hoặc phải khi `numeric`. */
  align?: TableAlign;
  /** Ô số liệu: căn phải, số tabular. */
  numeric?: boolean;
};

/**
 * Ô dữ liệu.
 * @param props.align căn lề left | center | right
 * @param props.numeric ô số liệu: căn phải, tabular-nums
 */
export function Td({ align, numeric = false, className, ...rest }: TdProps) {
  const resolved: TableAlign = align ?? (numeric ? 'right' : 'left');
  return (
    <td
      {...rest}
      className={clsx(
        'border-b border-neutral-200 px-3 py-2.5 align-middle text-neutral-800',
        alignClass[resolved],
        numeric && 'tabular-nums',
        className,
      )}
    />
  );
}

/** Tên bảng hiển thị phía trên (caption). */
export function TableCaption({ className, ...rest }: ComponentPropsWithRef<'caption'>) {
  return (
    <caption
      {...rest}
      className={clsx(
        'caption-top border-b border-neutral-200 px-4 py-3 text-left text-sm font-semibold text-neutral-900',
        className,
      )}
    />
  );
}
