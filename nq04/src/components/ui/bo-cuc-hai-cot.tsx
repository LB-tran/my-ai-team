/* Bố cục "danh sách + phần cập nhật bên cạnh" (ARCHITECTURE.md 17.6; GIAO-DIEN.md mục 20.9).
   Từ 1024px hai cột cạnh nhau. Dưới 1024px một cột: khi dangXemCapNhat là true thì chỉ hiện phần cập nhật
   như một trang riêng, có nút quay lại. Trình bày thuần: việc chuyển trang do người gọi quyết (onQuayLai).

   Props:
   - danhSach: ReactNode (ví dụ DanhSachViec).
   - capNhat?: ReactNode (ví dụ KhoiCapNhatViec); không có thì chỉ hiện danh sách.
   - dangXemCapNhat?: boolean (điện thoại: hiện phần cập nhật thay cho danh sách).
   - onQuayLai?: () => void; nhanQuayLai?: string (mặc định "Về danh sách việc").

   Ví dụ: <BoCucHaiCot danhSach={<DanhSachViec ... />} capNhat={<KhoiCapNhatViec ... />} dangXemCapNhat={co} onQuayLai={...} /> */

import type { ReactNode } from "react";
import { Nut } from "./nut";

export interface BoCucHaiCotProps {
  danhSach: ReactNode;
  capNhat?: ReactNode;
  dangXemCapNhat?: boolean;
  onQuayLai?: () => void;
  nhanQuayLai?: string;
}

export function BoCucHaiCot({
  danhSach,
  capNhat,
  dangXemCapNhat = false,
  onQuayLai,
  nhanQuayLai = "Về danh sách việc",
}: BoCucHaiCotProps) {
  return (
    <div className={dangXemCapNhat && capNhat ? "bo-cuc-hai-cot bo-cuc-hai-cot--trang-cap-nhat" : "bo-cuc-hai-cot"}>
      <div className="bo-cuc-hai-cot__danh-sach">{danhSach}</div>
      {capNhat && (
        <div className="bo-cuc-hai-cot__cap-nhat">
          {onQuayLai && (
            <div className="bo-cuc-hai-cot__quay-lai">
              <Nut onClick={onQuayLai}>{nhanQuayLai}</Nut>
            </div>
          )}
          {capNhat}
        </div>
      )}
    </div>
  );
}
