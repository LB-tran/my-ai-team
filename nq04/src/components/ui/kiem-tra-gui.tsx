/* Khối "Kiểm tra trước khi gửi" (GIAO-DIEN.md mục 8.7) và dải gửi dính đáy (mục 8.8).
   Ba nhóm, mỗi nhóm có tiêu đề kèm số: "Lỗi chặn gửi (n)", "Cảnh báo, vẫn gửi được (n)", "Các mục đã đạt (n)".
   Mục đã đạt không có liên kết.

   Props:
   - KiemTraGui: loi, canh, dat: [{ noiDung: string; lien?: { nhan: string; href: string } }].
     Lỗi và cảnh báo có "Đi tới ..." (ví dụ "Đi tới S05") trỏ tới neo của ô liên quan.
   - DaiGuiDinh: tomTat (ReactNode, ví dụ "3 lỗi · 1 cảnh báo"), nutLuu, nutGui; đặt cố định dưới màn hình.

   Ví dụ: <KiemTraGui loi={[{ noiDung: "S05 (3 người) lớn hơn S03 (2 người).", lien: { nhan: "Đi tới S05", href: "#S05" } }]} canh={[]} dat={[]} /> */

import type { ReactNode } from "react";
import { NhanTrangThai } from "./nhan-trang-thai";

export interface MucKiemTra {
  noiDung: string;
  lien?: { nhan: string; href: string };
}

export interface KiemTraGuiProps {
  loi: MucKiemTra[];
  canh: MucKiemTra[];
  dat: MucKiemTra[];
}

function Nhom({ tieu, muc, loai }: { tieu: string; muc: MucKiemTra[]; loai: "loi" | "canh" | "ok" }) {
  return (
    <div className="kiem-tra-nhom">
      <h3>
        {tieu} ({muc.length})
      </h3>
      {muc.length === 0 ? (
        <p className="truong__goi-y">Không có mục nào.</p>
      ) : (
        <ul>
          {muc.map((m, i) => (
            <li key={i}>
              <NhanTrangThai loai={loai}>{loai === "loi" ? "Lỗi" : loai === "canh" ? "Cảnh báo" : "Đạt"}</NhanTrangThai>{" "}
              <span>{m.noiDung}</span>
              {m.lien && (
                <a className="di-toi" href={m.lien.href}>
                  {m.lien.nhan}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function KiemTraGui({ loi, canh, dat }: KiemTraGuiProps) {
  return (
    <section className="khoi kiem-tra-gui" aria-labelledby="kiem-tra-gui-tieu">
      <h2 id="kiem-tra-gui-tieu">Kiểm tra trước khi gửi</h2>
      <p className="truong__goi-y">Lỗi và cảnh báo cũng hiện ngay tại ô liên quan.</p>
      <Nhom tieu="Lỗi chặn gửi" muc={loi} loai="loi" />
      <Nhom tieu="Cảnh báo, vẫn gửi được" muc={canh} loai="canh" />
      <Nhom tieu="Các mục đã đạt" muc={dat} loai="ok" />
    </section>
  );
}

export interface DaiGuiDinhProps {
  tomTat: ReactNode;
  nutLuu?: ReactNode;
  nutGui: ReactNode;
}

export function DaiGuiDinh({ tomTat, nutLuu, nutGui }: DaiGuiDinhProps) {
  return (
    <div className="dai-gui" role="region" aria-label="Gửi báo cáo">
      <p className="dai-gui__tom-tat">{tomTat}</p>
      <div className="dai-gui__nut">
        {nutLuu}
        {nutGui}
      </div>
    </div>
  );
}
