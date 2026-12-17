import { useEffect, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';
import { LogOut, Menu, User, X } from 'lucide-react';
import { NavLink } from 'react-router';
import { BrandMark } from './BrandMark';
import { Button } from './Button';
import { IconButton } from './IconButton';

/** Một mục menu. */
export type AppNavItem = {
  /** Đường dẫn (react-router). */
  to: string;
  label: string;
  icon?: LucideIcon;
  /** Chỉ tô đậm khi khớp đúng đường dẫn (dùng cho trang gốc như "/"). */
  end?: boolean;
};

/** Nhóm menu có nhãn tùy chọn. */
export type AppNavGroup = {
  label?: string;
  items: AppNavItem[];
};

export type AppShellProps = {
  /** Tên hệ thống (title) và dòng phụ (subtitle, tùy chọn). */
  brand: { title: string; subtitle?: string };
  /** Các nhóm menu bên trái. */
  navGroups: AppNavGroup[];
  /** Người dùng đang đăng nhập. */
  user: { fullName: string; roleLabel: string; unitName?: string };
  /** Khối menu người dùng tùy biến; nếu có thì thay cho nút Tài khoản/Đăng xuất mặc định. */
  userMenu?: ReactNode;
  /** Gọi khi bấm Đăng xuất (dùng khi không truyền userMenu). */
  onLogout?: () => void;
  /** Gọi khi bấm Tài khoản (dùng khi không truyền userMenu). */
  onProfile?: () => void;
  /** Nội dung trang. */
  children: ReactNode;
  className?: string;
};

/**
 * Khung ứng dụng: sidebar điều hướng, topbar, vùng nội dung.
 * Desktop: sidebar cố định bên trái. Tablet/mobile: sidebar thành ngăn kéo mở bằng nút trên topbar.
 * Mục đang chọn được tô bằng NavLink. Esc hoặc chọn một mục sẽ đóng ngăn kéo.
 */
export function AppShell({
  brand,
  navGroups,
  user,
  userMenu,
  onLogout,
  onProfile,
  children,
  className,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setDrawerOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className={clsx('flex min-h-dvh bg-neutral-50', className)}>
      <a
        href="#noi-dung-chinh"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-neutral-900 focus:shadow-overlay"
      >
        Chuyển tới nội dung chính
      </a>

      {drawerOpen && (
        <div aria-hidden="true" onClick={closeDrawer} className="fixed inset-0 z-40 bg-neutral-900/60 lg:hidden" />
      )}

      <aside
        id="menu-dieu-huong"
        aria-label="Menu chính"
        className={clsx(
          'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-primary-900 text-white shadow-overlay',
          'transition-[transform,visibility] duration-200 print:hidden',
          'lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:w-64 lg:max-w-none lg:shrink-0 lg:self-start lg:translate-x-0 lg:visible lg:shadow-none',
          drawerOpen ? 'visible translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <div className="relative flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <BrandMark className="size-10" />
          <div className="min-w-0">
            <p className="text-sm leading-tight font-semibold">{brand.title}</p>
            {brand.subtitle && <p className="mt-0.5 truncate text-xs text-primary-100/80">{brand.subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={closeDrawer}
            className="absolute top-2 right-2 inline-flex size-9 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10 lg:hidden"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <nav aria-label="Điều hướng" className="flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group, groupIndex) => (
            <div key={group.label ?? groupIndex} className="mb-4 last:mb-0">
              {group.label && (
                <p className="px-3 pb-2 text-xs font-semibold tracking-wide text-primary-100/70 uppercase">
                  {group.label}
                </p>
              )}
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={closeDrawer}
                        className={({ isActive }) =>
                          clsx(
                            'flex min-h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors',
                            isActive
                              ? 'bg-white/15 font-semibold text-white shadow-[inset_3px_0_0_0_var(--color-accent-500)]'
                              : 'text-primary-50/90 hover:bg-white/10 hover:text-white',
                          )
                        }
                      >
                        {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-neutral-200 bg-white px-4 shadow-card print:hidden sm:px-6">
          <IconButton
            aria-label="Mở menu"
            aria-expanded={drawerOpen}
            aria-controls="menu-dieu-huong"
            variant="ghost"
            className="lg:hidden"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu aria-hidden="true" className="size-5" />
          </IconButton>
          <p className="truncate text-sm font-semibold text-primary-800 lg:hidden">{brand.title}</p>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="truncate text-sm font-semibold text-neutral-900">{user.fullName}</p>
              <p className="truncate text-xs text-neutral-600">
                {user.roleLabel}
                {user.unitName ? ` · ${user.unitName}` : ''}
              </p>
            </div>
            {userMenu ?? (
              <>
                {onProfile && (
                  <IconButton aria-label="Tài khoản" variant="ghost" onClick={onProfile}>
                    <User aria-hidden="true" className="size-5" />
                  </IconButton>
                )}
                {onLogout && (
                  <Button variant="outline" size="sm" onClick={onLogout} leftIcon={<LogOut aria-hidden="true" className="size-4" />}>
                    Đăng xuất
                  </Button>
                )}
              </>
            )}
          </div>
        </header>

        <main id="noi-dung-chinh" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8 print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
