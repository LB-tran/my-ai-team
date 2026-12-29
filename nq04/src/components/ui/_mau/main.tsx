/* Điểm vào trang tự kiểm giao diện. Không nằm trong bản dựng chính.
   Dựng bằng: npx vite build src/components/ui/_mau --outDir <thư mục tạm ngoài kho>.
   Mở ?khung=dang-nhap để xem khung đăng nhập. Chỉ dùng số giả và tên mẫu. */

import { createRoot } from "react-dom/client";
import "../../../styles/index.css";
import { TrangMau } from "./TrangMau";
import { KhungDangNhap } from "../khung-dang-nhap";
import { OChu, OMatKhau, Nut } from "../index";

const khung = new URLSearchParams(window.location.search).get("khung");

const goc = document.getElementById("goc");
if (goc) {
  createRoot(goc).render(
    khung === "dang-nhap" ? (
      <KhungDangNhap coDuLieuMau>
        <h1>Đăng nhập</h1>
        <form>
          <OChu nhan="Tên đăng nhập" name="tenDangNhap" autoComplete="username" />
          <OMatKhau nhan="Mật khẩu" name="matKhau" />
          <Nut bien="chinh" type="submit">
            Đăng nhập
          </Nut>
        </form>
      </KhungDangNhap>
    ) : (
      <TrangMau />
    ),
  );
}
