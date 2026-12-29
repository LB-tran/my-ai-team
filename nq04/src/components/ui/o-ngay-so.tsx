/* Ô ngày, ô số của số liệu nền và ô đếm (GIAO-DIEN.md mục 8.5, 4.3; ARCHITECTURE.md 17.3.11).
   Người dùng gõ; máy chủ và trình duyệt cùng kiểm định dạng (ngày dd/mm/yyyy; số dấu chấm ngăn nghìn,
   dấu phẩy thập phân). Thành phần này không tự đổi định dạng.

   Props:
   - ONgay: như OChu (nhan, goiY, loi, canh), gợi ý mặc định "Định dạng dd/mm/yyyy", inputMode numeric.
   - OSoNen (ô số theo 8.5): ten; ma, donVi, canCu, aiBao đều tùy chọn (chỉ hiện trường có giá trị); nhan (mặc định "Số"),
     goiY (mặc định "Nhập số"), loi, canh, id; chuyển tiếp ref và thuộc tính input (dùng được với react-hook-form).
     Hai số của số liệu nền (ARCHITECTURE.md 17.11 điểm 14) chỉ có tên và đơn vị tính: truyền ten và donVi, không truyền canCu, aiBao.
     Ô này không có hộp "Chưa có số liệu" (việc đó là của số liệu theo khối, không của số liệu nền).

   Ví dụ: <ONgay nhan="Ngày ký" {...register("ngayKy")} />
          <OSoNen ten="Số tiền còn phải thu hồi" donVi="Triệu đồng" nhan="Số (triệu đồng)" /> */

import { forwardRef, useId } from "react";
import type { ComponentPropsWithRef } from "react";
import { OChu } from "./bieu-mau";
import type { OChuProps } from "./bieu-mau";
import { ghepLop } from "./ghep-lop";

export const ONgay = forwardRef<HTMLInputElement, OChuProps>(function ONgay({ goiY, ...rest }, ref) {
  return <OChu ref={ref} inputMode="numeric" goiY={goiY ?? "Định dạng dd/mm/yyyy"} {...rest} />;
});

export interface OSoNenProps extends Omit<ComponentPropsWithRef<"input">, "type"> {
  ma?: string;
  ten: string;
  donVi?: string;
  canCu?: string;
  aiBao?: string;
  nhan?: string;
  goiY?: string;
  loi?: string;
  canh?: string;
}

export const OSoNen = forwardRef<HTMLInputElement, OSoNenProps>(function OSoNen(
  { ma, ten, donVi, canCu, aiBao, nhan = "Số", goiY = "Nhập số", loi, canh, id, className, ...rest },
  ref,
) {
  const sinh = useId();
  const idO = id ?? sinh;
  const moTa = [loi ? `${idO}-loi` : null, canh ? `${idO}-canh` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={ghepLop("o-so-nen", loi && "o-so-nen--loi", canh && "o-so-nen--canh")}>
      <p className="o-so-nen__ma">
        {ma && <span className="o-so-nen__ma-chip">{ma}</span>} <span className="o-so-nen__ten">{ten}</span>
      </p>
      {(donVi || canCu || aiBao) && (
        <p className="o-so-nen__thong-tin">
          {[donVi && `Đơn vị tính: ${donVi}`, canCu && `Căn cứ: ${canCu}`, aiBao && `Ai báo: ${aiBao}`].filter(Boolean).join(" · ")}
        </p>
      )}
      <div className="truong">
        <label className="truong__nhan" htmlFor={idO}>
          {nhan}
        </label>
        <input
          ref={ref}
          id={idO}
          type="text"
          inputMode="decimal"
          className="o-so-nen__nhap"
          placeholder={goiY}
          aria-invalid={loi ? true : undefined}
          aria-describedby={moTa}
          {...rest}
        />
        {loi && <p className="thong-bao thong-bao--loi" id={`${idO}-loi`}><span className="thong-bao__nhan">× Lỗi</span> {loi}</p>}
        {canh && <p className="thong-bao thong-bao--canh" id={`${idO}-canh`}><span className="thong-bao__nhan">! Cảnh báo</span> {canh}</p>}
      </div>
    </div>
  );
});
