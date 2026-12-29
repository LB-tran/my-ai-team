/* Dòng báo bản nháp tự lưu (ARCHITECTURE.md 17.3.10; GIAO-DIEN.md mục 20.9). Nội dung nhập dở không được hiện
   ở đây; chỉ có thời điểm và nút bỏ.

   Props:
   - DongKhoiPhucNhap: gioLuu ("HH:mm dd/mm/yyyy", ví dụ "09:15 06/07/2027"), onBo.
     Hiện: "Đã khôi phục nội dung nhập dở, tự lưu lúc 09:15 06/07/2027." kèm nút "Bỏ nội dung nhập dở".
   - DongLuuNhap: gioLuu (chỉ "HH:mm", ví dụ "09:15"). Hiện: "Đã lưu nháp lúc 09:15."

   Ví dụ: <DongKhoiPhucNhap gioLuu="09:15 06/07/2027" onBo={bo} /> */

import { Nut } from "./nut";

export interface DongKhoiPhucNhapProps {
  gioLuu: string;
  onBo: () => void;
}

export function DongKhoiPhucNhap({ gioLuu, onBo }: DongKhoiPhucNhapProps) {
  return (
    <div className="dong-ban-nhap" role="status">
      <p>
        Đã khôi phục nội dung nhập dở, tự lưu lúc {gioLuu}.
      </p>
      <Nut onClick={onBo}>Bỏ nội dung nhập dở</Nut>
    </div>
  );
}

export interface DongLuuNhapProps {
  gioLuu: string;
}

export function DongLuuNhap({ gioLuu }: DongLuuNhapProps) {
  return (
    <p className="dong-ban-nhap" role="status">
      Đã lưu nháp lúc {gioLuu}.
    </p>
  );
}
