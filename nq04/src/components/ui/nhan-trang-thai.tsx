/* Nhãn trạng thái (GIAO-DIEN.md mục 11). Luôn có chữ; màu và ký hiệu chỉ là phần phụ.

   Props:
   - loai: "ok" | "dang" | "qua" | "chua" | "thieu" | "loi" | "canh"
     (màu lấy từ --ok, --dang, --qua, --chua, --thieu, --loi, --canh).
   - ky (tùy chọn): ký hiệu đứng trước chữ. Mặc định: "×" cho loi, "!" cho canh và thieu.
   - children: chữ của nhãn, chép đúng nhãn đặc tả (ví dụ "Đang làm, còn hạn").

   Ví dụ: <NhanTrangThai loai="qua">Quá hạn</NhanTrangThai>
          <NhanTrangThai loai="thieu">Thiếu bản kế hoạch</NhanTrangThai> */

import type { ReactNode } from "react";

export type LoaiNhan = "ok" | "dang" | "qua" | "chua" | "thieu" | "loi" | "canh";

const KY_HIEU_MAC_DINH: Partial<Record<LoaiNhan, string>> = {
  loi: "×",
  canh: "!",
  thieu: "!",
};

export interface NhanTrangThaiProps {
  loai: LoaiNhan;
  ky?: string;
  children: ReactNode;
}

export function NhanTrangThai({ loai, ky, children }: NhanTrangThaiProps) {
  const kyHieu = ky ?? KY_HIEU_MAC_DINH[loai];
  return (
    <span className={`nhan-trang-thai nhan-trang-thai--${loai}`}>
      {kyHieu && (
        <span className="nhan-trang-thai__ky-hieu" aria-hidden="true">
          {kyHieu}
        </span>
      )}
      {children}
    </span>
  );
}

/* Ô màu nhỏ đi kèm chú giải. Luôn đặt cạnh chữ, không đứng một mình. */
export function OMau({ loai }: { loai: LoaiNhan }) {
  return <span className={`o-mau o-mau--${loai}`} aria-hidden="true" />;
}
