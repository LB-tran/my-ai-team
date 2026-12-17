import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

/** Cỡ hộp thoại. */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export type ModalProps = {
  /** Hiển thị hay không. */
  open: boolean;
  /** Gọi khi đóng (Esc, bấm nền, nút Đóng). Cha phải đặt open = false. */
  onClose: () => void;
  /** Tiêu đề hộp thoại. */
  title: ReactNode;
  /** Mô tả ngắn dưới tiêu đề (tùy chọn). */
  description?: ReactNode;
  /** Vùng chân (thường là các nút). */
  footer?: ReactNode;
  /** Cỡ hộp thoại. Mặc định `md`. */
  size?: ModalSize;
  children?: ReactNode;
  /** Class thêm cho khung hộp thoại. */
  className?: string;
};

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const sizes: Record<ModalSize, string> = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-3xl',
  xl: 'sm:max-w-5xl',
};

/**
 * Hộp thoại modal. Đóng bằng Esc, bấm nền hoặc nút Đóng; khóa cuộn nền; giữ focus trong hộp;
 * trả focus về phần tử cũ khi đóng. Trên mobile hiện dạng tấm trượt từ đáy.
 * @param props.open hiển thị hay không
 * @param props.onClose gọi khi cần đóng
 * @param props.title tiêu đề
 * @param props.description mô tả tùy chọn
 * @param props.footer vùng nút chân hộp thoại
 * @param props.size sm | md | lg | xl
 */
export function Modal({ open, onClose, title, description, footer, size = 'md', children, className }: ModalProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Đưa focus vào hộp thoại, khóa cuộn nền, và trả focus khi đóng.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [open]);

  // Esc đóng; Tab được khoanh trong hộp thoại.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/60 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={clsx(
          'flex max-h-[92dvh] w-full flex-col rounded-t-lg bg-white shadow-overlay focus:outline-none sm:rounded-lg',
          sizes[size],
          className,
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-neutral-900">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-sm text-neutral-600">
                {description}
              </p>
            )}
          </div>
          <IconButton aria-label="Đóng" size="sm" variant="ghost" onClick={() => onCloseRef.current()}>
            <X aria-hidden="true" className="size-5" />
          </IconButton>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 rounded-b-lg border-t border-neutral-200 bg-neutral-50 px-5 py-3">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
