import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';

/** Một tab. `count` hiện số bên cạnh nhãn (vd số báo cáo chờ duyệt). */
export type TabItem<K extends string = string> = {
  key: K;
  label: ReactNode;
  count?: number;
};

export type TabsProps<K extends string = string> = {
  /** Danh sách tab. */
  tabs: TabItem<K>[];
  /** Khóa tab đang chọn. */
  value: K;
  /** Gọi khi chọn tab khác (bấm hoặc phím mũi tên). */
  onChange: (key: K) => void;
  /** Nhãn nhóm tab cho trình đọc màn hình. */
  ariaLabel?: string;
  className?: string;
};

/**
 * Thanh tab điều khiển bằng props (controlled). Hỗ trợ mũi tên trái/phải, Home, End.
 * Cuộn ngang trên màn hình hẹp.
 * @param props.tabs danh sách {key, label, count?}
 * @param props.value khóa đang chọn
 * @param props.onChange nhận khóa mới
 */
export function Tabs<K extends string = string>({ tabs, value, onChange, ariaLabel, className }: TabsProps<K>) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  function moveTo(index: number) {
    const tab = tabs[index];
    if (!tab) return;
    onChange(tab.key);
    buttons.current[index]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = tabs.findIndex((tab) => tab.key === value);
    const last = tabs.length - 1;
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        moveTo(current >= last ? 0 : current + 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        moveTo(current <= 0 ? last : current - 1);
        break;
      case 'Home':
        event.preventDefault();
        moveTo(0);
        break;
      case 'End':
        event.preventDefault();
        moveTo(last);
        break;
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={clsx('flex gap-1 overflow-x-auto border-b border-neutral-200', className)}
    >
      {tabs.map((tab, index) => {
        const active = tab.key === value;
        return (
          <button
            key={tab.key}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.key)}
            className={clsx(
              '-mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-medium whitespace-nowrap transition-colors',
              active
                ? 'border-primary-600 font-semibold text-primary-800'
                : 'border-transparent text-neutral-600 hover:border-neutral-300 hover:text-neutral-900',
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={clsx(
                  'inline-flex min-w-6 justify-center rounded-full px-1.5 text-xs tabular-nums',
                  active ? 'bg-primary-100 text-primary-800' : 'bg-neutral-200 text-neutral-700',
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
