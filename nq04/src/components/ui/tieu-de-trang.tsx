/* Tiêu đề trang, dòng kỳ và hạn nộp, thanh mục con (GIAO-DIEN.md mục 6.4, 7, 20.3).

   Props:
   - TieuDeTrang: tieu (h1), phu (dòng phụ, ví dụ "Đang xem: ..."), hanhDong (nút hoặc liên kết bên phải).
   - DongKyHan: ky ("Kỳ quý II/2027 (01/04/2027 – 30/06/2027)"), han ("Hạn nộp 10/07/2027, còn 4 ngày"),
     quaHan (chỉ hiện chữ "Quá hạn", không hiện số ngày). Chỉ dùng ở trang gắn với một kỳ báo cáo.
   - ThanhMucCon: muc [{ nhan, href, dangMo? }], renderLienKet (tùy chọn, như KhungTrang). Mục con
     hiện ngang, xuống dòng khi hẹp. Không dùng menu dọc.

   Ví dụ:
   <TieuDeTrang tieu="Quản trị tài khoản" phu="Tài khoản do quản trị cấp và khóa." hanhDong={<Nut bien="chinh">Cấp tài khoản</Nut>} />
   <ThanhMucCon muc={[{ nhan: "Tài khoản", href: "/quan-tri/tai-khoan", dangMo: true }]} /> */

import type { ReactNode } from "react";
import { ghepLop } from "./ghep-lop";

export interface TieuDeTrangProps {
  tieu: string;
  phu?: ReactNode;
  hanhDong?: ReactNode;
}

export function TieuDeTrang({ tieu, phu, hanhDong }: TieuDeTrangProps) {
  return (
    <div className="tieu-de-trang">
      <div className="tieu-de-trang__hang">
        <div>
          <h1>{tieu}</h1>
          {phu !== undefined && <p className="tieu-de-trang__phu">{phu}</p>}
        </div>
        {hanhDong}
      </div>
    </div>
  );
}

export interface DongKyHanProps {
  ky: string;
  han: string;
  quaHan?: boolean;
}

export function DongKyHan({ ky, han, quaHan = false }: DongKyHanProps) {
  return (
    <p className="ky-han">
      <span>{ky}</span>
      <span className="ky-han__han">{han}</span>
      {quaHan && <span className="ky-han__qua-han">Quá hạn</span>}
    </p>
  );
}

export interface MucCon {
  nhan: string;
  href: string;
  dangMo?: boolean;
}

export interface ThanhMucConProps {
  muc: MucCon[];
  renderLienKet?: (muc: MucCon, noiDung: ReactNode) => ReactNode;
}

export function ThanhMucCon({ muc, renderLienKet }: ThanhMucConProps) {
  return (
    <nav aria-label="Mục con">
      <ul className={ghepLop("muc-con")}>
        {muc.map((m) => (
          <li key={`${m.href}-${m.nhan}`}>
            {renderLienKet ? (
              renderLienKet(m, m.nhan)
            ) : (
              <a href={m.href} aria-current={m.dangMo ? "page" : undefined}>
                {m.nhan}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
