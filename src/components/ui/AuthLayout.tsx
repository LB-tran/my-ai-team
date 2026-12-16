import type { ReactNode } from 'react';
import clsx from 'clsx';
import { BrandMark } from './BrandMark';
import { Card, CardContent, CardFooter } from './Card';

export type AuthLayoutProps = {
  /** Tiêu đề trang (h1), vd "Đăng nhập". */
  title: ReactNode;
  /** Mô tả ngắn dưới tiêu đề. */
  subtitle?: ReactNode;
  /** Biểu mẫu. */
  children: ReactNode;
  /** Chân thẻ (tùy chọn), vd liên kết hỗ trợ. */
  footer?: ReactNode;
  /** Khối thương hiệu phía trên thẻ. Mặc định là tên hệ thống và đơn vị. */
  brand?: { title: string; subtitle?: string };
  className?: string;
};

const defaultBrand = {
  title: 'Hệ thống báo cáo & tổng hợp số liệu nội chính',
  subtitle: 'Ban Nội chính Tỉnh ủy Thanh Hóa',
};

/**
 * Bố cục trang đăng nhập / đổi mật khẩu: khối thương hiệu và thẻ form ở giữa màn hình.
 * @param props.title tiêu đề trang
 * @param props.subtitle mô tả dưới tiêu đề
 * @param props.footer chân thẻ tùy chọn
 * @param props.brand khối thương hiệu tùy chọn
 */
export function AuthLayout({ title, subtitle, children, footer, brand = defaultBrand, className }: AuthLayoutProps) {
  return (
    <div
      className={clsx(
        'flex min-h-dvh flex-col items-center justify-center bg-neutral-50 px-4 py-10 sm:py-16',
        className,
      )}
    >
      <div className="mb-6 flex max-w-md flex-col items-center gap-3 text-center">
        <BrandMark className="size-14" />
        <p className="text-base font-semibold text-primary-800">{brand.title}</p>
        {brand.subtitle && <p className="text-sm text-neutral-600">{brand.subtitle}</p>}
      </div>

      <main className="w-full max-w-md">
        <Card className="overflow-hidden border-t-4 border-t-primary-600">
          <CardContent className="px-6 py-8 sm:px-8">
            <h1 className="text-xl font-semibold text-neutral-900">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </CardContent>
          {footer && <CardFooter className="justify-center text-sm text-neutral-600">{footer}</CardFooter>}
        </Card>
      </main>
    </div>
  );
}
