/* Khung trang đăng nhập (GIAO-DIEN.md mục 20.1): không có thanh mục và khối người dùng.
   Có tên hệ thống đầy đủ và tên Ban, hoa văn trống đồng trang trí ở đầu khối biểu mẫu,
   dải "Số liệu minh họa" khi còn dữ liệu mẫu, ô huy hiệu ở chân trang.
   Lớp CSS: .khung-dang-nhap, .dang-nhap-dau, .dang-nhap-chinh, .khoi-dang-nhap.

   Props:
   - children: khối biểu mẫu (hai ô "Tên đăng nhập" và "Mật khẩu", nút "Đăng nhập", chỗ hiện lỗi).
   - coDuLieuMau (tùy chọn): hiện dải "Số liệu minh họa" dưới khối biểu mẫu.

   Ví dụ:
   <KhungDangNhap>
     <form> ...<OChu nhan="Tên đăng nhập" .../><OMatKhau nhan="Mật khẩu" .../><Nut bien="chinh">Đăng nhập</Nut></form>
   </KhungDangNhap> */

import type { ReactNode } from "react";
import { DaiMinhHoa, HuyHieu } from "./dai-minh-hoa";
import { HoaVanTrong } from "./hoa-van-trong";

export interface KhungDangNhapProps {
  children: ReactNode;
  coDuLieuMau?: boolean;
  /* Ngày giả lập dd/mm/yyyy: hiện trong dải "Số liệu minh họa" của trang đăng nhập. */
  ngayGiaLap?: string;
}

export function KhungDangNhap({ children, coDuLieuMau = false, ngayGiaLap }: KhungDangNhapProps) {
  return (
    <div className="khung-dang-nhap">
      <a className="bo-qua" href="#noi-dung">
        Bỏ qua, tới nội dung chính
      </a>

      <header className="dang-nhap-dau">
        <p className="dang-nhap-dau__ten">
          Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU
        </p>
        <p className="dang-nhap-dau__don-vi">Ban Nội chính Tỉnh ủy Thanh Hóa</p>
      </header>

      <main id="noi-dung" className="dang-nhap-chinh" tabIndex={-1}>
        <div className="khoi-dang-nhap">
          <HoaVanTrong className="hoa-van hoa-van--vua" />
          {children}
        </div>
        {coDuLieuMau && <DaiMinhHoa ngayGiaLap={ngayGiaLap} />}
      </main>

      <footer className="chan">
        <HuyHieu />
      </footer>
    </div>
  );
}
