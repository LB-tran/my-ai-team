/* Biểu mẫu (GIAO-DIEN.md mục 8.5, 8.6). Các ô chuyển tiếp ref và thuộc tính chuẩn của input,
   nên dùng được với react-hook-form (register). Lỗi và cảnh báo cạnh ô: aria-invalid và
   aria-describedby trỏ tới câu thông báo.

   Thành phần:
   - OChu: ô chữ (kiểu text, tel, email, search), nhãn, gợi ý, lỗi, cảnh báo.
   - OTimKiem: OChu kiểu search, nhãn mặc định "Tìm kiếm".
   - OMatKhau: ô mật khẩu với nút "Hiện" / "Ẩn" (cao 44px).
   - OChon: ô chọn (select); con là các option.
   - OVietTiep: ô viết (textarea) có bộ đếm, tối đa 1.000 ký tự; chuyển tiếp onChange của bạn.
   - HopChon: hộp chọn (checkbox), vùng bấm 44px.
   - ChuaCoSoLieu: hộp chọn "Chưa có số liệu" + ô lý do bắt buộc (hiện khi dangChon; điều khiển qua props).
   - NutChonTep: nút chọn tệp, hiện tên tệp đã chọn.

   Lớp CSS: .truong, .truong__nhan, .truong__goi-y, .truong--loi, .truong--canh, .o-mat-khau,
   .dem-ky-tu, .hop-chon, .nut-chon-tep, .ten-tep. Lời báo lỗi dùng .thong-bao (xem ThongBao).

   Ví dụ (react-hook-form):
   <OChu nhan="Số báo cáo" goiY="Ghi đủ ký hiệu, ví dụ: 31-BC/ĐU." loi={errors.soBaoCao?.message} {...register("soBaoCao")} />
   <OVietTiep nhan="Khó khăn, vướng mắc" {...register("khoKhan")} />
   <ChuaCoSoLieu dangChon={chon} onDoi={setChon} lyDoProps={register("lyDo")} /> */

import { forwardRef, useId, useState } from "react";
import type { ChangeEvent, ComponentPropsWithRef, ReactNode } from "react";
import { ghepLop, soVi } from "./ghep-lop";
import { ThongBao } from "./thong-bao";

function idSinh(id: string | undefined, hau: string): string {
  return id ?? hau;
}

/* ---------- Ô chữ ---------- */

export interface OChuProps extends Omit<ComponentPropsWithRef<"input">, "type"> {
  nhan: string;
  type?: "text" | "tel" | "email" | "search";
  goiY?: string;
  loi?: string;
  canh?: string;
}

export const OChu = forwardRef<HTMLInputElement, OChuProps>(function OChu(
  { nhan, type = "text", goiY, loi, canh, className, id, ...rest },
  ref,
) {
  const sinh = useId();
  const idO = idSinh(id, `o-${sinh}`);
  const idGoiY = `${idO}-goi-y`;
  const idLoi = `${idO}-loi`;
  const idCanh = `${idO}-canh`;
  const moTa = [goiY && idGoiY, loi && idLoi, !loi && canh && idCanh, rest["aria-describedby"]]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={ghepLop("truong", loi && "truong--loi", !loi && canh && "truong--canh", className)}>
      <label className="truong__nhan" htmlFor={idO}>
        {nhan}
      </label>
      <input
        ref={ref}
        id={idO}
        type={type}
        aria-invalid={loi ? true : undefined}
        aria-describedby={moTa || undefined}
        {...rest}
      />
      {goiY && (
        <p id={idGoiY} className="truong__goi-y">
          {goiY}
        </p>
      )}
      {loi && (
        <ThongBao id={idLoi} loai="loi">
          {loi}
        </ThongBao>
      )}
      {!loi && canh && (
        <ThongBao id={idCanh} loai="canh">
          {canh}
        </ThongBao>
      )}
    </div>
  );
});

export const OTimKiem = forwardRef<HTMLInputElement, Omit<OChuProps, "type" | "nhan"> & { nhan?: string }>(
  function OTimKiem({ nhan = "Tìm kiếm", ...rest }, ref) {
    return <OChu ref={ref} type="search" nhan={nhan} {...rest} />;
  },
);

/* ---------- Ô mật khẩu ---------- */

export interface OMatKhauProps extends Omit<ComponentPropsWithRef<"input">, "type"> {
  nhan: string;
  goiY?: string;
  loi?: string;
}

export const OMatKhau = forwardRef<HTMLInputElement, OMatKhauProps>(function OMatKhau(
  { nhan, goiY, loi, id, ...rest },
  ref,
) {
  const sinh = useId();
  const idO = idSinh(id, `mk-${sinh}`);
  const idGoiY = `${idO}-goi-y`;
  const idLoi = `${idO}-loi`;
  const [hien, setHien] = useState(false);
  const moTa = [goiY && idGoiY, loi && idLoi, rest["aria-describedby"]].filter(Boolean).join(" ");
  return (
    <div className={ghepLop("truong", loi && "truong--loi")}>
      <label className="truong__nhan" htmlFor={idO}>
        {nhan}
      </label>
      <div className="o-mat-khau">
        <input
          ref={ref}
          id={idO}
          type={hien ? "text" : "password"}
          autoComplete="current-password"
          aria-invalid={loi ? true : undefined}
          aria-describedby={moTa || undefined}
          {...rest}
        />
        <button
          type="button"
          className="o-mat-khau__nut"
          aria-pressed={hien}
          aria-label={hien ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          onClick={() => setHien((v) => !v)}
        >
          {hien ? "Ẩn" : "Hiện"}
        </button>
      </div>
      {goiY && (
        <p id={idGoiY} className="truong__goi-y">
          {goiY}
        </p>
      )}
      {loi && (
        <ThongBao id={idLoi} loai="loi">
          {loi}
        </ThongBao>
      )}
    </div>
  );
});

/* ---------- Ô chọn ---------- */

export interface OChonProps extends ComponentPropsWithRef<"select"> {
  nhan: string;
  goiY?: string;
  loi?: string;
  children: ReactNode;
}

export const OChon = forwardRef<HTMLSelectElement, OChonProps>(function OChon(
  { nhan, goiY, loi, id, className, children, ...rest },
  ref,
) {
  const sinh = useId();
  const idO = idSinh(id, `chon-${sinh}`);
  const idGoiY = `${idO}-goi-y`;
  const idLoi = `${idO}-loi`;
  const moTa = [goiY && idGoiY, loi && idLoi, rest["aria-describedby"]].filter(Boolean).join(" ");
  return (
    <div className={ghepLop("truong", loi && "truong--loi", className)}>
      <label className="truong__nhan" htmlFor={idO}>
        {nhan}
      </label>
      <select ref={ref} id={idO} aria-invalid={loi ? true : undefined} aria-describedby={moTa || undefined} {...rest}>
        {children}
      </select>
      {goiY && (
        <p id={idGoiY} className="truong__goi-y">
          {goiY}
        </p>
      )}
      {loi && (
        <ThongBao id={idLoi} loai="loi">
          {loi}
        </ThongBao>
      )}
    </div>
  );
});

/* ---------- Ô viết có bộ đếm ---------- */

export interface OVietTiepProps extends ComponentPropsWithRef<"textarea"> {
  nhan: string;
  goiY?: string;
  loi?: string;
  toiDa?: number;
}

export const OVietTiep = forwardRef<HTMLTextAreaElement, OVietTiepProps>(function OVietTiep(
  { nhan, goiY, loi, toiDa = 1000, id, className, onChange, ...rest },
  ref,
) {
  const sinh = useId();
  const idO = idSinh(id, `viet-${sinh}`);
  const idGoiY = `${idO}-goi-y`;
  const idLoi = `${idO}-loi`;
  const idDem = `${idO}-dem`;
  const [dai, setDai] = useState(() => String(rest.defaultValue ?? "").length);
  const soKyTu = rest.value !== undefined ? String(rest.value).length : dai;
  function doiNoiDung(e: ChangeEvent<HTMLTextAreaElement>) {
    setDai(e.target.value.length);
    onChange?.(e);
  }
  const moTa = [goiY && idGoiY, loi && idLoi, idDem, rest["aria-describedby"]].filter(Boolean).join(" ");
  return (
    <div className={ghepLop("truong", loi && "truong--loi", className)}>
      <label className="truong__nhan" htmlFor={idO}>
        {nhan}
      </label>
      <textarea
        ref={ref}
        id={idO}
        maxLength={toiDa}
        aria-invalid={loi ? true : undefined}
        aria-describedby={moTa}
        onChange={doiNoiDung}
        {...rest}
      />
      <p id={idDem} className={ghepLop("dem-ky-tu", soKyTu > toiDa * 0.9 && "dem-ky-tu--gan-het")}>
        {soVi(soKyTu)}/{soVi(toiDa)} ký tự
      </p>
      {goiY && (
        <p id={idGoiY} className="truong__goi-y">
          {goiY}
        </p>
      )}
      {loi && (
        <ThongBao id={idLoi} loai="loi">
          {loi}
        </ThongBao>
      )}
    </div>
  );
});

/* ---------- Hộp chọn ---------- */

export interface HopChonProps extends Omit<ComponentPropsWithRef<"input">, "type"> {
  nhan: ReactNode;
  goiY?: string;
  /* Lỗi ngay tại ô (đợt 6): cùng kiểu lỗi của ô chữ, có aria-describedby. */
  loi?: string;
}

export const HopChon = forwardRef<HTMLInputElement, HopChonProps>(function HopChon(
  { nhan, goiY, loi, className, id, ...rest },
  ref,
) {
  const sinh = useId();
  const idO = idSinh(id, `hop-${sinh}`);
  const idGoiY = `${idO}-goi-y`;
  const idLoi = `${idO}-loi`;
  const moTa = [goiY && idGoiY, loi && idLoi].filter(Boolean).join(" ");
  return (
    <div className={ghepLop("truong", loi && "truong--loi", className)}>
      <label className="hop-chon" htmlFor={idO}>
        <input ref={ref} id={idO} type="checkbox" aria-invalid={loi ? true : undefined} aria-describedby={moTa || undefined} {...rest} />
        <span>{nhan}</span>
      </label>
      {goiY && (
        <p id={idGoiY} className="truong__goi-y">
          {goiY}
        </p>
      )}
      {loi && (
        <ThongBao id={idLoi} loai="loi">
          {loi}
        </ThongBao>
      )}
    </div>
  );
});

/* ---------- "Chưa có số liệu" và ô lý do ---------- */

export interface ChuaCoSoLieuProps {
  dangChon: boolean;
  onDoi: (dangChon: boolean) => void;
  lyDoProps?: ComponentPropsWithRef<"textarea">;
  nhanLyDo?: string;
  idLyDo?: string;
}

export function ChuaCoSoLieu({
  dangChon,
  onDoi,
  lyDoProps,
  nhanLyDo = "Lý do chưa có số liệu (bắt buộc)",
  idLyDo,
}: ChuaCoSoLieuProps) {
  const sinh = useId();
  const id = idLyDo ?? `ly-do-${sinh}`;
  return (
    <div className="truong">
      <label className="hop-chon">
        <input
          type="checkbox"
          checked={dangChon}
          onChange={(e) => onDoi(e.target.checked)}
        />
        <span>Chưa có số liệu</span>
      </label>
      {dangChon && (
        <div className="truong truong--ly-do">
          <label className="truong__nhan" htmlFor={id}>
            {nhanLyDo}
          </label>
          <textarea id={id} rows={3} required {...lyDoProps} />
        </div>
      )}
    </div>
  );
}

/* ---------- Nút chọn tệp ---------- */

export interface NutChonTepProps extends Omit<ComponentPropsWithRef<"input">, "type"> {
  nhan: string;
  nhanNut?: string;
  goiY?: string;
  loi?: string;
}

export const NutChonTep = forwardRef<HTMLInputElement, NutChonTepProps>(function NutChonTep(
  { nhan, nhanNut = "Chọn tệp", goiY, loi, id, onChange, accept, ...rest },
  ref,
) {
  const sinh = useId();
  const idO = idSinh(id, `tep-${sinh}`);
  const idGoiY = `${idO}-goi-y`;
  const [tenTep, setTenTep] = useState<string | null>(null);
  function doiTep(e: ChangeEvent<HTMLInputElement>) {
    setTenTep(e.target.files?.[0]?.name ?? null);
    onChange?.(e);
  }
  return (
    <div className={ghepLop("truong", loi && "truong--loi")}>
      <span className="truong__nhan">{nhan}</span>
      <label className="nut-chon-tep">
        {nhanNut}
        <input
          ref={ref}
          id={idO}
          type="file"
          accept={accept}
          aria-describedby={goiY ? idGoiY : undefined}
          onChange={doiTep}
          {...rest}
        />
      </label>
      <p className="ten-tep">{tenTep ?? "Chưa chọn tệp."}</p>
      {goiY && (
        <p id={idGoiY} className="truong__goi-y">
          {goiY}
        </p>
      )}
      {loi && <ThongBao loai="loi">{loi}</ThongBao>}
    </div>
  );
});
