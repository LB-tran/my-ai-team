/* Khung trang đã đăng nhập: thanh trên, mục chính, khối người dùng, nút "Mục" trên điện thoại,
   liên kết "Bỏ qua, tới nội dung chính", dải "Số liệu minh họa", chân trang có ô huy hiệu.
   GIAO-DIEN.md mục 6, 7. Lớp CSS: .khung-trang, .thanh, .menu-chinh, .muc, .nguoi, .chan.

   Props:
   - mucChinh: [{ nhan, href, dangMo?, soDem? }] do trang truyền vào. Mục đang mở có aria-current="page".
     Mục có soDem hiện chip số, ví dụ "Chờ xác nhận (4)".
   - renderLienKet (tùy chọn): (muc, noiDung) => ReactNode, để frontend bọc bằng Link của React Router.
     Mặc định là thẻ a thường.
   - hoTen, tenQuyen: người đang đăng nhập và tên quyền (đặc tả mục 3.1).
   - dangXuat: ReactNode, ví dụ <button> hoặc <Link> "Đăng xuất" do frontend truyền vào.
   - taiKhoan (tùy chọn): ReactNode của liên kết "Tài khoản".
   - coDuLieuMau (tùy chọn): hiện dải "Số liệu minh họa" ở đầu nội dung.
   - trangChu (tùy chọn, mặc định "/"): đích của tên hệ thống.
   - renderTenHeThong (tùy chọn): ({ className, children }) => ReactNode. Tên hệ thống ở thanh trên là
     liên kết; frontend truyền Link của router và giữ className (lớp "thuong-hieu").
   Bấm một liên kết bên trong lớp phủ "Mục" thì lớp phủ tự đóng.

   Nút "Mục" là nút thật có aria-expanded. Enter và phím cách mở; Esc đóng; khi mở, tiêu điểm
   ở trong lớp phủ và vòng Tab khép kín trong lớp phủ; đóng xong tiêu điểm về nút "Mục".

   Ví dụ:
   <KhungTrang
     mucChinh={[{ nhan: "Tổng quan", href: "/tong-quan", dangMo: true }, { nhan: "Chờ xác nhận", href: "/cho-xac-nhan", soDem: 4 }]}
     hoTen="Cán bộ Mẫu" tenQuyen="Thẩm định" dangXuat={<button type="button">Đăng xuất</button>}>
     <TieuDeTrang tieu="Tổng quan" />
   </KhungTrang> */

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { DaiMinhHoa, HuyHieu } from "./dai-minh-hoa";
import { HoaVanTrong } from "./hoa-van-trong";
import { ghepLop } from "./ghep-lop";

export interface MucChinh {
  nhan: string;
  href: string;
  dangMo?: boolean;
  soDem?: number;
}

export interface KhungTrangProps {
  children: ReactNode;
  mucChinh: MucChinh[];
  hoTen: string;
  tenQuyen: string;
  dangXuat: ReactNode;
  taiKhoan?: ReactNode;
  coDuLieuMau?: boolean;
  /* Ngày giả lập đã định dạng dd/mm/yyyy (ARCHITECTURE.md 18.3.7): hiện thêm trong dải dữ liệu mẫu. */
  ngayGiaLap?: string;
  trangChu?: string;
  renderLienKet?: (muc: MucChinh, noiDung: ReactNode) => ReactNode;
  /* Tên hệ thống ở thanh trên là liên kết. Frontend truyền Link của router để bấm không tải lại trang. */
  renderTenHeThong?: (props: { className: string; children: ReactNode }) => ReactNode;
}

export function KhungTrang({
  children,
  mucChinh,
  hoTen,
  tenQuyen,
  dangXuat,
  taiKhoan,
  coDuLieuMau = false,
  ngayGiaLap,
  trangChu = "/",
  renderLienKet,
  renderTenHeThong,
}: KhungTrangProps) {
  const [moMuc, setMoMuc] = useState(false);
  const nutRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const idMenu = useId();

  /* Khi mở trên điện thoại, đưa tiêu điểm vào mục đầu tiên của lớp phủ. */
  useEffect(() => {
    if (!moMuc) return;
    menuRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
  }, [moMuc]);

  /* Trả tiêu điểm về nút "Mục" sau khi lớp phủ đóng và nút hiện lại (không gọi focus() ngay,
     vì lúc đó nút còn bị CSS ẩn trên điện thoại). */
  const traTieuDiem = useRef(false);
  useEffect(() => {
    if (!moMuc && traTieuDiem.current) {
      traTieuDiem.current = false;
      nutRef.current?.focus();
    }
  }, [moMuc]);

  function dongMuc() {
    traTieuDiem.current = true;
    setMoMuc(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!moMuc) return;
    if (e.key === "Escape") {
      e.preventDefault();
      dongMuc();
      return;
    }
    if (e.key !== "Tab" || !menuRef.current) return;
    const dsMuc = menuRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
    if (dsMuc.length === 0) return;
    const dau = dsMuc[0];
    const cuoi = dsMuc[dsMuc.length - 1];
    if (e.shiftKey && document.activeElement === dau) {
      e.preventDefault();
      cuoi.focus();
    } else if (!e.shiftKey && document.activeElement === cuoi) {
      e.preventDefault();
      dau.focus();
    }
  }

  return (
    <div className="khung-trang" data-mo-muc={moMuc ? "true" : "false"} onKeyDown={onKeyDown}>
      <a className="bo-qua" href="#noi-dung">
        Bỏ qua, tới nội dung chính
      </a>

      <header className="thanh">
        {(() => {
          const noiDungTen = (
            <>
              <HoaVanTrong className="mo-trong" doDay={7} />
              <span>
                <span className="thuong-hieu__ten">Hệ thống theo dõi NQ 04 / CTr 27</span>
                <span className="thuong-hieu__don-vi">Ban Nội chính Tỉnh ủy Thanh Hóa</span>
              </span>
            </>
          );
          return renderTenHeThong ? (
            renderTenHeThong({ className: "thuong-hieu", children: noiDungTen })
          ) : (
            <a
              className="thuong-hieu"
              href={trangChu}
              title="Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU"
            >
              {noiDungTen}
            </a>
          );
        })()}

        <button
          ref={nutRef}
          type="button"
          className="nut-muc"
          aria-expanded={moMuc}
          aria-controls={idMenu}
          onClick={() => setMoMuc((v) => !v)}
        >
          <span className="nut-muc__vach" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          Mục
        </button>

        <div
          className="menu-chinh"
          id={idMenu}
          ref={menuRef}
          onClick={(e) => {
            /* Bấm một liên kết trong lớp phủ thì đóng lớp phủ (chuyển trang vẫn do liên kết làm). */
            if (moMuc && (e.target as Element).closest("a")) dongMuc();
          }}
        >
          <p className="ten-he-thong">Hệ thống theo dõi NQ 04 / CTr 27</p>
          <nav aria-label="Mục chính">
            <ul className="muc">
              {mucChinh.map((m) => {
                const noiDung = (
                  <>
                    {m.nhan}
                    {m.soDem !== undefined && (
                      <span className="so-dem" aria-label={`${m.soDem} mục`}>
                        {m.soDem}
                      </span>
                    )}
                  </>
                );
                return (
                  <li key={`${m.href}-${m.nhan}`}>
                    {renderLienKet ? (
                      renderLienKet(m, noiDung)
                    ) : (
                      <a href={m.href} aria-current={m.dangMo ? "page" : undefined}>
                        {noiDung}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="nguoi">
            <span className="nguoi__ten" title={hoTen}>
              {hoTen}
            </span>
            <span className="nguoi__quyen">{tenQuyen}</span>
            {taiKhoan}
            {dangXuat}
          </div>
          <button type="button" className="nut-dong-muc" onClick={dongMuc}>
            Đóng menu
          </button>
        </div>
      </header>

      <main id="noi-dung" className="trang" tabIndex={-1}>
        {coDuLieuMau && <DaiMinhHoa ngayGiaLap={ngayGiaLap} />}
        {children}
      </main>

      <footer className={ghepLop("chan")}>
        {coDuLieuMau && (
          <div className="minh-hoa-chan">
            <strong>Số liệu minh họa.</strong>
            <span>Đây là dữ liệu mẫu của bản dùng thử, không phải số liệu thật.</span>
            {ngayGiaLap && <span>Ngày giả lập: {ngayGiaLap}.</span>}
          </div>
        )}
        <HuyHieu />
      </footer>
    </div>
  );
}
