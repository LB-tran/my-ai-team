import clsx from 'clsx';

export type BrandMarkProps = {
  /** Cỡ biểu trưng, mặc định 40px (`size-10`). */
  className?: string;
};

/**
 * Biểu trưng GIỮ CHỖ: ngôi sao vàng trên nền đỏ trong hình tròn.
 * Đây KHÔNG phải huy hiệu chính thức; khi có logo chính thức, thay toàn bộ SVG này.
 * Trang trí thuần, ẩn khỏi trình đọc màn hình (tên đơn vị hiển thị bằng chữ kế bên).
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={clsx('size-10 shrink-0', className)}
    >
      <circle cx="16" cy="16" r="16" className="fill-primary-600" />
      <polygon
        points="16,6 18.35,12.76 25.51,12.91 19.8,17.24 21.88,24.09 16,20 10.12,24.09 12.2,17.24 6.49,12.91 13.65,12.76"
        className="fill-accent-500"
      />
    </svg>
  );
}
