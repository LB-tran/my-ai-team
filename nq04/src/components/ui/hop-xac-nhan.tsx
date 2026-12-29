/* Hộp xác nhận cho thao tác khó hoàn lại (GIAO-DIEN.md mục 20.6): khóa tài khoản, đặt lại mật khẩu,
   xóa toàn bộ dữ liệu mẫu (gõ lại cụm từ theo đặc tả mục 14).

   Props:
   - mo: đang mở hay không (khi đóng, thành phần không hiện gì).
   - tieu: tiêu đề hộp (h2), nêu thao tác.
   - children: nội dung nêu hậu quả và việc không hoàn lại được.
   - nhanNutNguyHiem: chữ nút nguy hiểm, ví dụ "Khóa tài khoản".
   - onXacNhan, onHuy: hai hành động. Hủy và Esc đều gọi onHuy.
   - cumTuXacNhan (tùy chọn): có thì hiện ô gõ lại cụm từ; nút nguy hiểm chỉ bật khi gõ đúng.
   - dangXuLy (tùy chọn): khóa nút nguy hiểm trong lúc gửi.
   - bienXacNhan (tùy chọn): "nguy" (mặc định) hoặc "chinh" cho thao tác không nguy hiểm, như mở khóa.

   Cụm từ được so sau khi bỏ khoảng trắng đầu cuối và không phân biệt hoa thường (như máy chủ).
   Chữ đã gõ được xóa mỗi khi hộp đóng.

   Hành vi: role="dialog", aria-modal. Khi mở, tiêu điểm vào nút "Hủy". Tab khép kín trong hộp.
   Esc đóng (gọi onHuy). Khi đóng, tiêu điểm trả về phần tử đã có tiêu điểm trước khi mở.

   Ví dụ:
   <HopXacNhan mo={mo} tieu="Xóa toàn bộ dữ liệu mẫu?" nhanNutNguyHiem="Xóa dữ liệu mẫu"
     cumTuXacNhan="XOA DU LIEU MAU" onXacNhan={xoa} onHuy={() => setMo(false)}>
     Thao tác này không hoàn lại được.
   </HopXacNhan> */

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Nut } from "./nut";

export interface HopXacNhanProps {
  mo: boolean;
  tieu: string;
  children: ReactNode;
  nhanNutNguyHiem: string;
  onXacNhan: () => void;
  onHuy: () => void;
  cumTuXacNhan?: string;
  dangXuLy?: boolean;
  /* Kiểu nút xác nhận: "nguy" (mặc định, thao tác khó hoàn lại) hoặc "chinh" (thao tác không nguy hiểm, như mở khóa). */
  bienXacNhan?: "nguy" | "chinh";
}

/* So cụm từ như máy chủ: bỏ khoảng trắng đầu cuối, không phân biệt hoa thường. */
function chuanHoaCum(s: string): string {
  return s.trim().toLocaleLowerCase("vi");
}

export function HopXacNhan({
  mo,
  tieu,
  children,
  nhanNutNguyHiem,
  onXacNhan,
  onHuy,
  cumTuXacNhan,
  dangXuLy = false,
  bienXacNhan = "nguy",
}: HopXacNhanProps) {
  const sinh = useId();
  const idTieu = `${sinh}-tieu`;
  const idNoiDung = `${sinh}-noi-dung`;
  const idCum = `${sinh}-cum-tu`;
  const hopRef = useRef<HTMLDivElement>(null);
  const nutHuyRef = useRef<HTMLButtonElement>(null);
  const [nhap, setNhap] = useState("");

  /* Đóng hộp thì xóa chữ đã gõ, để lần mở sau bắt đầu sạch. */
  useEffect(() => {
    if (!mo) setNhap("");
  }, [mo]);

  useEffect(() => {
    if (!mo) return;
    const truocDo = document.activeElement as HTMLElement | null;
    nutHuyRef.current?.focus();
    return () => {
      truocDo?.focus();
    };
  }, [mo]);

  if (!mo) return null;

  const cumDung = cumTuXacNhan === undefined || chuanHoaCum(nhap) === chuanHoaCum(cumTuXacNhan);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      onHuy();
      return;
    }
    if (e.key !== "Tab" || !hopRef.current) return;
    const dsPhanTu = hopRef.current.querySelectorAll<HTMLElement>(
      "input:not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]",
    );
    if (dsPhanTu.length === 0) return;
    const dau = dsPhanTu[0];
    const cuoi = dsPhanTu[dsPhanTu.length - 1];
    if (e.shiftKey && document.activeElement === dau) {
      e.preventDefault();
      cuoi.focus();
    } else if (!e.shiftKey && document.activeElement === cuoi) {
      e.preventDefault();
      dau.focus();
    }
  }

  return (
    <div className="lop-phu-hop" onKeyDown={onKeyDown}>
      <div
        ref={hopRef}
        className="hop-xac-nhan"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTieu}
        aria-describedby={idNoiDung}
      >
        <h2 id={idTieu} className="hop-xac-nhan__tieu">
          {tieu}
        </h2>
        <div id={idNoiDung} className="hop-xac-nhan__noi-dung">
          {children}
        </div>
        {cumTuXacNhan !== undefined && (
          <div className="truong hop-xac-nhan__cum-tu">
            <label className="truong__nhan" htmlFor={idCum}>
              Gõ đúng cụm từ "{cumTuXacNhan}" để xác nhận.
            </label>
            <input
              id={idCum}
              type="text"
              autoComplete="off"
              value={nhap}
              onChange={(e) => setNhap(e.target.value)}
            />
          </div>
        )}
        <div className="hop-xac-nhan__hanh-dong">
          <Nut bien={bienXacNhan} disabled={!cumDung || dangXuLy} dangXuLy={dangXuLy} onClick={onXacNhan}>
            {nhanNutNguyHiem}
          </Nut>
          <Nut ref={nutHuyRef} onClick={onHuy}>
            Hủy
          </Nut>
        </div>
      </div>
    </div>
  );
}
