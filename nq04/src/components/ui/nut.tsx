/* Nút và liên kết trông như nút (GIAO-DIEN.md mục 8.1). Cao tối thiểu 44px.

   Nut (button):
   - bien: "chinh" | "phu" (mặc định) | "nguy".
   - dangXuLy: đang xử lý (aria-busy, không bấm được).
   - khoa + lyDoKhoa: bị khóa, lý do hiện ngay trong nút bằng chữ, nối bằng aria-describedby.
   - type mặc định "button"; mọi thuộc tính button khác được chuyển tiếp (ref cũng vậy).

   LienKetNut (liên kết trông như nút):
   - href bắt buộc; thanhPhan (tùy chọn) để đổi thẻ, ví dụ Link của React Router.

   NhomNut: xếp nút thành hàng; cotDoi = hai cột đều nhau (dải dính đáy trên điện thoại).

   Ví dụ:
   <Nut bien="chinh" type="submit">Đăng nhập</Nut>
   <Nut khoa lyDoKhoa="Còn 3 lỗi phải sửa">Gửi báo cáo</Nut>
   <LienKetNut href="/quan-tri/nhap-danh-sach" bien="phu">Nhập danh sách</LienKetNut> */

import { forwardRef, useId } from "react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ElementType, ReactNode } from "react";
import { ghepLop } from "./ghep-lop";

export type BienNut = "chinh" | "phu" | "nguy";

export interface NutProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  bien?: BienNut;
  dangXuLy?: boolean;
  khoa?: boolean;
  lyDoKhoa?: string;
}

export const Nut = forwardRef<HTMLButtonElement, NutProps>(function Nut(
  { bien = "phu", dangXuLy = false, khoa = false, lyDoKhoa, className, children, disabled, type, ...rest },
  ref,
) {
  const idLyDo = useId();
  const bi = Boolean(disabled || khoa || dangXuLy);
  const moTa = lyDoKhoa ? idLyDo : rest["aria-describedby"];
  return (
    <button
      ref={ref}
      type={type ?? "button"}
      className={ghepLop("nut", bien === "chinh" && "nut--chinh", bien === "nguy" && "nut--nguy", className)}
      disabled={bi}
      aria-busy={dangXuLy ? true : undefined}
      {...rest}
      aria-describedby={moTa}
    >
      {children}
      {lyDoKhoa && (
        <span className="nut__ly-do" id={idLyDo}>
          {lyDoKhoa}
        </span>
      )}
    </button>
  );
});

export interface LienKetNutProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  bien?: BienNut;
  thanhPhan?: ElementType;
  children?: ReactNode;
}

export function LienKetNut({ bien = "phu", thanhPhan, className, children, ...rest }: LienKetNutProps) {
  const Tag: ElementType = thanhPhan ?? "a";
  return (
    <Tag
      className={ghepLop("nut", bien === "chinh" && "nut--chinh", bien === "nguy" && "nut--nguy", className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export interface NhomNutProps {
  children: ReactNode;
  cotDoi?: boolean;
}

export function NhomNut({ children, cotDoi = false }: NhomNutProps) {
  return <div className={ghepLop("nhom-nut", cotDoi && "nhom-nut--cot-doi")}>{children}</div>;
}
