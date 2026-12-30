/* Danh mục nhiệm vụ theo nhóm (ARCHITECTURE.md 17.6, trang /nhiem-vu; đặc tả mục 6.1). Trình bày thuần.
   Tên nhóm dài tới khoảng 70 ký tự, xuống dòng, không cắt. Các số đếm do người gọi tính từ dữ liệu, không viết cứng.

   Props:
   - BangNhiemVu: nhom [{ ten, viec: [{ ma, noiDung, thoiHan, canNop? }] }].
     thoiHan: chữ nguyên văn của đặc tả (ví dụ "Trước 30/06/2027" hoặc "Mỗi quý"); canNop: chữ (ví dụ "Bản PDF kế hoạch").
   - Hiện câu "Nội dung đã rút gọn; khi dùng chính thức, Ban đối chiếu lại với bản gốc." (cố định, theo 17.6).

   Ví dụ: <BangNhiemVu nhom={[{ ten: "Nhóm A", viec: [{ ma: "CHUNG-01", noiDung: "...", thoiHan: "..." }] }]} /> */

import { useEffect, useRef } from "react";
import { soVi } from "./ghep-lop";

export interface NhiemVuMuc {
  ma: string;
  noiDung: string;
  thoiHan: string;
  canNop?: string;
}

export interface NhomNhiemVu {
  /* Mã nhóm (ví dụ "CHUNG"): neo là nhom-<ma>. Không có thì neo theo số thứ tự. */
  ma?: string;
  ten: string;
  viec: NhiemVuMuc[];
}

export interface BangNhiemVuProps {
  nhom: NhomNhiemVu[];
  /* Đợt 6: mỗi nhóm là khối thu gọn (tiêu đề có số việc). Nhóm được neo tới thì tự mở. */
  thuGon?: boolean;
}

export function BangNhiemVu({ nhom, thuGon = false }: BangNhiemVuProps) {
  const tongViec = nhom.reduce((s, n) => s + n.viec.length, 0);
  const goc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!thuGon) return;
    const h = window.location.hash.slice(1);
    if (!h || !goc.current) return;
    const el = goc.current.querySelector<HTMLElement>(`[id="${h}"]`);
    if (el && el.tagName === "DETAILS") (el as HTMLDetailsElement).open = true;
  }, [thuGon]);
  return (
    <div className="bang-nhiem-vu" ref={goc}>
      <p className="bang-nhiem-vu__tom-tat">
        Có {soVi(tongViec)} nhiệm vụ trong {soVi(nhom.length)} nhóm.
      </p>
      <p className="truong__goi-y">Nội dung đã rút gọn; khi dùng chính thức, Ban đối chiếu lại với bản gốc.</p>
      {nhom.map((n, i) => {
        const idNhom = `nhom-${n.ma ?? i}`;
        const bang = (
          <div className="bang-wrap" role="region" aria-labelledby={`nhiem-vu-nhom-${i}`} tabIndex={0}>
            <table className="bang-du-lieu">
              <thead>
                <tr>
                  <th scope="col">Mã</th>
                  <th scope="col">Nội dung</th>
                  <th scope="col">Thời hạn</th>
                  <th scope="col">Cần nộp</th>
                </tr>
              </thead>
              <tbody>
                {n.viec.map((v) => (
                  <tr key={v.ma}>
                    <th scope="row">{v.ma}</th>
                    <td>{v.noiDung}</td>
                    <td>{v.thoiHan}</td>
                    <td>{v.canNop ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        if (thuGon) {
          return (
            <details className="bang-nhiem-vu__nhom bang-nhiem-vu__nhom--thu-gon" id={idNhom} key={n.ten}>
              <summary>
                <span className="bang-nhiem-vu__ten" id={`nhiem-vu-nhom-${i}`}>
                  {n.ten}
                </span>
                <span className="bang-nhiem-vu__so">{soVi(n.viec.length)} việc</span>
              </summary>
              {bang}
            </details>
          );
        }
        return (
          <section className="bang-nhiem-vu__nhom" id={idNhom} aria-labelledby={`nhiem-vu-nhom-${i}`} key={n.ten}>
            <h2 id={`nhiem-vu-nhom-${i}`}>{n.ten}</h2>
            {bang}
          </section>
        );
      })}
    </div>
  );
}
