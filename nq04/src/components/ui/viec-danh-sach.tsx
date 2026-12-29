/* Danh sách việc của đơn vị và hàng chờ của Thẩm định (ARCHITECTURE.md 17.3.2, 17.6; GIAO-DIEN.md mục 20.9).
   Trình bày thuần: chọn việc qua onChon, không gọi API.

   Props:
   - DanhSachViec: nhom [{ tieu, viec: DongViec[] }], maChon? (mã việc đang mở), onChon(ma), rongChu? (khi không có việc).
     Tiêu đề nhóm và số việc hiện ngay trên đầu nhóm: "Cần xử lý trước (2)".
   - DongViec: ma, noiDung (tên rút gọn hoặc đầy đủ), thoiHan? (chữ nguyên văn), nhan (ReactNode: NhanTinhTrangViec),
     dauHieu? (ReactNode: DauHieuViec), viecChung? (true: thẻ "Việc chung"), tenNhomRieng? (thẻ tên nhóm việc riêng).
   - Nội dung người dùng viết hiện như chữ thường (không chèn HTML).

   Ví dụ: <DanhSachViec nhom={[{ tieu: "Cần xử lý trước", viec: [...] }]} maChon="CHUNG-03" onChon={setMa} /> */

import type { ReactNode } from "react";
import { ghepLop } from "./ghep-lop";

export interface DongViec {
  ma: string;
  noiDung: string;
  thoiHan?: string;
  nhan: ReactNode;
  dauHieu?: ReactNode;
  viecChung?: boolean;
  tenNhomRieng?: string;
}

export interface NhomViec {
  tieu: string;
  viec: DongViec[];
}

export interface DanhSachViecProps {
  nhom: NhomViec[];
  maChon?: string;
  onChon?: (ma: string) => void;
  rongChu?: string;
}

export function DanhSachViec({ nhom, maChon, onChon, rongChu = "Chưa có việc nào." }: DanhSachViecProps) {
  const coViec = nhom.some((n) => n.viec.length > 0);
  if (!coViec) return <p className="bang-rong">{rongChu}</p>;
  return (
    <div className="danh-sach-viec">
      {nhom
        .filter((n) => n.viec.length > 0)
        .map((n, chiSo) => (
          <section className="nhom-viec" aria-labelledby={`nhom-viec-${chiSo}`} key={n.tieu}>
            <h2 className="nhom-viec__tieu" id={`nhom-viec-${chiSo}`}>
              {n.tieu} <span className="nhom-viec__so">({n.viec.length})</span>
            </h2>
            <ul className="nhom-viec__ds">
              {n.viec.map((v) => {
                const chon = v.ma === maChon;
                return (
                  <li key={v.ma}>
                    <button
                      type="button"
                      className={ghepLop("dong-viec", chon && "dong-viec--chon")}
                      aria-current={chon ? "true" : undefined}
                      onClick={() => onChon?.(v.ma)}
                    >
                      <span className="dong-viec__dau">
                        <span className="dong-viec__ma">{v.ma}</span>
                        {v.viecChung && <span className="the-viec">Việc chung</span>}
                        {v.tenNhomRieng && <span className="the-viec">{v.tenNhomRieng}</span>}
                      </span>
                      <span className="dong-viec__noi-dung">{v.noiDung}</span>
                      {v.thoiHan && <span className="dong-viec__han">Thời hạn: {v.thoiHan}</span>}
                      <span className="dong-viec__nhan">
                        {v.nhan}
                        {v.dauHieu}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
    </div>
  );
}
