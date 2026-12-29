/* Bộ lọc trên đầu bảng dài (GIAO-DIEN.md mục 20.4, đề xuất): ô tìm và các ô chọn xếp thành lưới.
   Từ 1024px: một hàng, ô đầu (thường là ô tìm) rộng gấp đôi, các ô còn lại đều nhau, tối thiểu 200px.
   721 đến 1023px: hai cột. Điện thoại: một cột. Nhãn luôn nằm trên ô, ô cao 44px.
   Thành phần chỉ bố cục: các ô con là OTimKiem, OChon... do frontend đặt vào.

   Props:
   - children: các ô lọc. Ô đầu tiên được nới rộng.
   - ariaLabel (tùy chọn): tên nhóm cho trình đọc màn hình, ví dụ "Bộ lọc tài khoản".

   Ví dụ:
   <BoLoc ariaLabel="Bộ lọc tài khoản">
     <OTimKiem nhan="Tìm tài khoản" ... />
     <OChon nhan="Trạng thái">...</OChon>
     <OChon nhan="Quyền">...</OChon>
   </BoLoc> */

import type { ReactNode } from "react";

export interface BoLocProps {
  children: ReactNode;
  ariaLabel?: string;
}

export function BoLoc({ children, ariaLabel }: BoLocProps) {
  return (
    <div className="bo-loc" role="group" aria-label={ariaLabel}>
      {children}
    </div>
  );
}
