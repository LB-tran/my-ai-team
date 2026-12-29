/* Khối cập nhật một việc có thời hạn (ARCHITECTURE.md 17.3.3; GIAO-DIEN.md mục 20.9).
   Bốn lựa chọn tình trạng: Chưa làm, Đang làm, Hoàn thành, Không phát sinh (nhãn theo đặc tả mục 8).
   Các ô theo từng lựa chọn do người gọi đặt trong children (hiện khi lựa chọn tương ứng).
   Khi chiXem: chỉ hiện chữ, không có lựa chọn (đang chờ xác nhận hoặc đã hoàn thành).

   Props:
   - ma, noiDung (nội dung đầy đủ), hanGoc (thời hạn gốc, dd/mm/yyyy), canNop (chữ "Cần nộp", ví dụ "Bản PDF kế hoạch").
   - tinhTrang: null | "CHUA_LAM" | "DANG_LAM" | "HOAN_THANH" | "KHONG_PHAT_SINH"; onDoiTinhTrang(giaTri).
   - chiXem?: boolean; chuTinhTrang? (chữ hiện khi chỉ xem).
   - yKienPhong2?: { ngay: string; noiDung: string } (khối "Phòng 2 trả lại").
   - children: các ô theo lựa chọn.
   - idNhom?: tiền tố id (mặc định dùng useId).

   Ví dụ: <KhoiCapNhatViec ma="CHUNG-03" noiDung="..." hanGoc="30/06/2027" canNop="Bản PDF kế hoạch"
            tinhTrang={tt} onDoiTinhTrang={setTt}>{tt === "DANG_LAM" && <OChu ... />}</KhoiCapNhatViec> */

import { useId } from "react";
import type { ReactNode } from "react";
import { ThongBao } from "./thong-bao";

export type TinhTrangChonViec = "CHUA_LAM" | "DANG_LAM" | "HOAN_THANH" | "KHONG_PHAT_SINH";

const LUA_CHON: { gia: TinhTrangChonViec; nhan: string }[] = [
  { gia: "CHUA_LAM", nhan: "Chưa làm" },
  { gia: "DANG_LAM", nhan: "Đang làm" },
  { gia: "HOAN_THANH", nhan: "Hoàn thành" },
  { gia: "KHONG_PHAT_SINH", nhan: "Không phát sinh" },
];

export interface KhoiCapNhatViecProps {
  ma: string;
  noiDung: string;
  hanGoc: string;
  canNop?: string;
  tinhTrang: TinhTrangChonViec | null;
  onDoiTinhTrang?: (gia: TinhTrangChonViec) => void;
  chiXem?: boolean;
  chuTinhTrang?: string;
  yKienPhong2?: { ngay: string; noiDung: string };
  idNhom?: string;
  children?: ReactNode;
}

export function KhoiCapNhatViec({
  ma,
  noiDung,
  hanGoc,
  canNop,
  tinhTrang,
  onDoiTinhTrang,
  chiXem = false,
  chuTinhTrang,
  yKienPhong2,
  idNhom,
  children,
}: KhoiCapNhatViecProps) {
  const sinh = useId();
  const id = idNhom ?? sinh;
  const nhanTinhTrang = LUA_CHON.find((l) => l.gia === tinhTrang)?.nhan;
  return (
    <section className="khoi-cap-nhat" aria-labelledby={`${id}-tieu`}>
      <h2 className="khoi-cap-nhat__tieu" id={`${id}-tieu`}>
        <span className="khoi-cap-nhat__ma">{ma}</span> {noiDung}
      </h2>
      <dl className="khoi-cap-nhat__thong-tin">
        <div>
          <dt>Thời hạn gốc</dt>
          <dd>{hanGoc}</dd>
        </div>
        {canNop && (
          <div>
            <dt>Cần nộp</dt>
            <dd>{canNop}</dd>
          </div>
        )}
      </dl>

      {yKienPhong2 && (
        <ThongBao loai="loi" nhan="Phòng 2 trả lại">
          <span className="khoi-cap-nhat__ngay">Ngày {yKienPhong2.ngay}.</span> {yKienPhong2.noiDung}
        </ThongBao>
      )}

      {chiXem ? (
        <p className="khoi-cap-nhat__chi-xem">
          <span className="khoi-cap-nhat__nhan">Tình trạng:</span> {chuTinhTrang ?? nhanTinhTrang ?? "Chưa khai"}
        </p>
      ) : (
        <fieldset className="khoi-cap-nhat__lua-chon">
          <legend>Tình trạng</legend>
          {LUA_CHON.map((l) => (
            <label className="lua-chon-tinh-trang" key={l.gia}>
              <input
                type="radio"
                name={`${id}-tinh-trang`}
                value={l.gia}
                checked={tinhTrang === l.gia}
                onChange={() => onDoiTinhTrang?.(l.gia)}
              />
              <span>{l.nhan}</span>
            </label>
          ))}
        </fieldset>
      )}

      {!chiXem && tinhTrang && <div className="khoi-cap-nhat__o">{children}</div>}
    </section>
  );
}
