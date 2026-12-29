/* Hoa văn mặt trống đồng Đông Sơn: hình trang trí, KHÔNG phải huy hiệu (GIAO-DIEN.md mục 6.2).
   Ẩn khỏi trình đọc màn hình. Màu lấy từ `color` của phần tử cha (currentColor, mặc định --nhan).

   Props:
   - className: lớp bổ sung, ví dụ "hoa-van hoa-van--vua" hoặc "mo-trong".
   - doDay: độ dày nét trong hệ tọa độ 240 (mặc định 1.5; thanh trên dùng 7 để nét đủ thấy ở 44px).

   Ví dụ: <HoaVanTrong className="hoa-van hoa-van--vua" /> */

import type { SVGProps } from "react";

const TIA = "M216 120L232 120M203.14 168L216.99 176M168 203.14L176 216.99M120 216L120 232M72 203.14L64 216.99M36.86 168L23.01 176M24 120L8 120M36.86 72L23.01 64M72 36.86L64 23.01M120 24L120 8M168 36.86L176 23.01M203.14 72L216.99 64";
const SAO = "120,106 122.3,114.46 129.9,110.1 125.54,117.7 134,120 125.54,122.3 129.9,129.9 122.3,125.54 120,134 117.7,125.54 110.1,129.9 114.46,122.3 106,120 114.46,117.7 110.1,110.1 117.7,114.46";

export interface HoaVanTrongProps extends Omit<SVGProps<SVGSVGElement>, "viewBox"> {
  doDay?: number;
}

export function HoaVanTrong({ doDay = 1.5, className, ...rest }: HoaVanTrongProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 240"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <g fill="none" stroke="currentColor" strokeWidth={doDay}>
        <circle cx="120" cy="120" r="40" />
        <circle cx="120" cy="120" r="80" />
        <circle cx="120" cy="120" r="112" />
        <path d={TIA} />
        <polygon points={SAO} />
      </g>
    </svg>
  );
}
