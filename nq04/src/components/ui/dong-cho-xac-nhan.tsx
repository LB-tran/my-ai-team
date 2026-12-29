/* Một dòng trong hàng chờ của Thẩm định (ARCHITECTURE.md 17.6, trang /cho-xac-nhan; GIAO-DIEN.md mục 20.9).
   Có tên đơn vị, loại, nội dung, thời điểm gửi, các dấu hiệu, và nút mở chi tiết.

   Props:
   - DongChoXacNhan: donVi, loaiDonVi, noiDung, thoiDiemGui ("HH:mm dd/mm/yyyy"), dauHieu? (ReactNode, ví dụ DauHieuViec),
     onMo(), nhanNut? (mặc định "Mở chi tiết").
   Nội dung và tên đơn vị hiện như chữ thường. */

import type { ReactNode } from "react";
import { Nut } from "./nut";

export interface DongChoXacNhanProps {
  donVi: string;
  loaiDonVi: string;
  noiDung: string;
  thoiDiemGui: string;
  dauHieu?: ReactNode;
  onMo: () => void;
  nhanNut?: string;
}

export function DongChoXacNhan({ donVi, loaiDonVi, noiDung, thoiDiemGui, dauHieu, onMo, nhanNut = "Mở chi tiết" }: DongChoXacNhanProps) {
  return (
    <li className="dong-cho-xac-nhan">
      <div className="dong-cho-xac-nhan__thong-tin">
        <p className="dong-cho-xac-nhan__don-vi">
          <strong>{donVi}</strong> <span>· {loaiDonVi}</span>
        </p>
        <p>{noiDung}</p>
        <p className="truong__goi-y">Gửi lúc {thoiDiemGui}</p>
        {dauHieu && <div className="dong-cho-xac-nhan__dau-hieu">{dauHieu}</div>}
      </div>
      <Nut onClick={onMo}>{nhanNut}</Nut>
    </li>
  );
}
