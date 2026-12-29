/* Thẻ chuyển nội dung (tabs) dùng được bằng bàn phím (GIAO-DIEN.md mục 14; ARCHITECTURE.md 17.6).
   Mũi tên trái/phải và Home/End đổi thẻ và đưa tiêu điểm tới thẻ đó. Mỗi thẻ có số đếm (tùy chọn).
   Nội dung từng thẻ do người gọi hiện theo dangChon. Chỉ thẻ đang chọn có aria-controls (trỏ tới id "noi-dung-<ma>"
   mà người gọi đặt trên vùng nội dung của thẻ đó); thẻ chưa chọn không có aria-controls (INFO-30).

   Props:
   - ThanhThe: muc [{ ma, nhan, soDem? }], dangChon (ma), onDoi(ma), nhanNhom (aria-label, bắt buộc).
     Mỗi thẻ cao 44px; số đếm hiện cạnh chữ, chữ số đầy đủ kể cả 0.
   Ví dụ: <ThanhThe nhanNhom="Mục việc" muc={[{ ma: "tai-khoan", nhan: "Tài khoản", soDem: 22 }]} dangChon="tai-khoan" onDoi={setMa} /> */

import { useRef } from "react";
import type { KeyboardEvent } from "react";
import { ghepLop, soVi } from "./ghep-lop";

export interface MucThe {
  ma: string;
  nhan: string;
  soDem?: number;
}

export interface ThanhTheProps {
  muc: MucThe[];
  dangChon: string;
  onDoi: (ma: string) => void;
  nhanNhom: string;
}

export function ThanhThe({ muc, dangChon, onDoi, nhanNhom }: ThanhTheProps) {
  const nut = useRef<(HTMLButtonElement | null)[]>([]);
  function bam(e: KeyboardEvent<HTMLButtonElement>, chiSo: number) {
    let dich: number | null = null;
    if (e.key === "ArrowRight") dich = (chiSo + 1) % muc.length;
    else if (e.key === "ArrowLeft") dich = (chiSo - 1 + muc.length) % muc.length;
    else if (e.key === "Home") dich = 0;
    else if (e.key === "End") dich = muc.length - 1;
    if (dich === null) return;
    e.preventDefault();
    const m = muc[dich];
    if (!m) return;
    onDoi(m.ma);
    nut.current[dich]?.focus();
  }
  return (
    <div className="thanh-the" role="tablist" aria-label={nhanNhom}>
      {muc.map((m, i) => {
        const chon = m.ma === dangChon;
        return (
          <button
            key={m.ma}
            ref={(el) => {
              nut.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`the-${m.ma}`}
            aria-selected={chon}
            aria-controls={chon ? `noi-dung-${m.ma}` : undefined}
            tabIndex={chon ? 0 : -1}
            className={ghepLop("thanh-the__the", chon && "thanh-the__the--chon")}
            onClick={() => onDoi(m.ma)}
            onKeyDown={(e) => bam(e, i)}
          >
            {m.nhan}
            {m.soDem !== undefined && <span className="thanh-the__so">{soVi(m.soDem)}</span>}
          </button>
        );
      })}
    </div>
  );
}
