/* Trạng thái đang tải, rỗng, lỗi tải, không tìm thấy, không có quyền, phiên hết hạn
   (GIAO-DIEN.md mục 20.8). Chữ đầy đủ, không hình quay (không có chuyển động).

   Props:
   - DangTai: noiDung (mặc định "Đang tải dữ liệu...").
   - DongRong: noiDung (mặc định "Chưa có dòng nào").
   - TrangLoiTai: thongDiep (lấy từ error.message của phản hồi), onThuLai.
   - TrangKhongTimThay: lienKet (ví dụ nút "Về trang chính").
   - TrangKhongCoQuyen: lienKet (ví dụ nút "Về trang của bạn"). Không hiện dữ liệu nào.
   - PhienHetHan: lienKet (ví dụ nút "Đăng nhập lại"); soPhut (mặc định 30); daLuuNhap (mặc định false,
     chỉ khi true mới hiện câu về lưu nháp; dùng ở trang có biểu nhập, từ đợt 2).

   Ví dụ: <TrangLoiTai thongDiep={loi.message} onThuLai={() => refetch()} /> */

import type { ReactNode } from "react";
import { Nut } from "./nut";

export function DangTai({ noiDung = "Đang tải dữ liệu..." }: { noiDung?: string }) {
  return (
    <p className="dang-tai" role="status">
      {noiDung}
    </p>
  );
}

export function DongRong({ noiDung = "Chưa có dòng nào" }: { noiDung?: string }) {
  return <p className="bang-rong">{noiDung}</p>;
}

/* Lỗi tải (GIAO-DIEN.md mục 23 đợt 7): nút "Thử lại" là nút phụ 44 px.
   gioiHan: máy chủ giới hạn (429). Khi đó tiêu đề là "Chờ một lát.", khung là cảnh báo (không phải lỗi), vùng báo là status. */
export function TrangLoiTai({ thongDiep, onThuLai, gioiHan = false }: { thongDiep: string; onThuLai: () => void; gioiHan?: boolean }) {
  return (
    <div className={gioiHan ? "trang-trang-thai trang-trang-thai--cho" : "trang-trang-thai"} role={gioiHan ? "status" : "alert"}>
      <h2 className="trang-trang-thai__tieu">{gioiHan ? "Chờ một lát." : "Không tải được dữ liệu."}</h2>
      <p className="trang-trang-thai__noi-dung">{thongDiep}</p>
      <Nut bien="phu" onClick={onThuLai}>
        Thử lại
      </Nut>
    </div>
  );
}

export function TrangKhongTimThay({ lienKet }: { lienKet?: ReactNode }) {
  return (
    <div className="trang-trang-thai">
      <h1 className="trang-trang-thai__tieu">Không tìm thấy trang</h1>
      <p className="trang-trang-thai__noi-dung">Địa chỉ này không có trong hệ thống.</p>
      {lienKet}
    </div>
  );
}

export function TrangKhongCoQuyen({ lienKet }: { lienKet?: ReactNode }) {
  return (
    <div className="trang-trang-thai">
      <h1 className="trang-trang-thai__tieu">Không có quyền</h1>
      <p className="trang-trang-thai__noi-dung">Bạn không có quyền xem mục này.</p>
      {lienKet}
    </div>
  );
}

export function PhienHetHan({
  lienKet,
  soPhut = 30,
  daLuuNhap = false,
}: {
  lienKet?: ReactNode;
  soPhut?: number;
  daLuuNhap?: boolean;
}) {
  return (
    <div className="trang-trang-thai" role="alert">
      <h1 className="trang-trang-thai__tieu">Phiên làm việc đã hết</h1>
      <p className="trang-trang-thai__noi-dung">
        Phiên làm việc đã hết vì không thao tác trong {soPhut} phút.{daLuuNhap ? " Nội dung đang nhập đã được lưu nháp." : ""}
      </p>
      {lienKet}
    </div>
  );
}
