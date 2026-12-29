/* Khối thông tin "nhãn: giá trị", các bước 1-2-3 của luồng nhập Excel (GIAO-DIEN.md mục 20.5),
   dòng đếm có nhãn trạng thái (xem trước nhập danh sách).

   Props:
   - KhoiThongTin: dong [{ nhan, giaTri }]. Dùng cho hồ sơ đơn vị, trang tài khoản.
   - BuocNhap: buoc [{ nhan }], buocHienTai (đếm từ 1). Bước đang làm có aria-current="step".
   - DongDem: muc [{ loai, nhan, so }]. Số hiện bằng chữ số, kể cả số 0.

   Ví dụ:
   <BuocNhap buoc={[{ nhan: "Chọn tệp" }, { nhan: "Xem trước" }, { nhan: "Tạo tài khoản" }]} buocHienTai={2} />
   <DongDem muc={[{ loai: "ok", nhan: "Sẽ tạo", so: 18 }, { loai: "loi", nhan: "Lỗi", so: 2 }]} /> */

import { Fragment } from "react";
import type { ReactNode } from "react";
import { NhanTrangThai } from "./nhan-trang-thai";
import type { LoaiNhan } from "./nhan-trang-thai";
import { soVi } from "./ghep-lop";

export interface KhoiThongTinProps {
  dong: { nhan: string; giaTri: ReactNode }[];
}

export function KhoiThongTin({ dong }: KhoiThongTinProps) {
  return (
    <dl className="khoi-thong-tin">
      {dong.map((d) => (
        <Fragment key={d.nhan}>
          <dt>{d.nhan}</dt>
          <dd>{d.giaTri}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

export interface BuocNhapProps {
  buoc: { nhan: string }[];
  buocHienTai: number;
}

export function BuocNhap({ buoc, buocHienTai }: BuocNhapProps) {
  return (
    <ol className="buoc-nhap">
      {buoc.map((b, i) => {
        const so = i + 1;
        const trangThai = so < buocHienTai ? "xong" : so === buocHienTai ? "dang" : "chua";
        return (
          <li
            key={b.nhan}
            className={`buoc-nhap__buoc${trangThai === "dang" ? " buoc-nhap__buoc--dang" : ""}${
              trangThai === "xong" ? " buoc-nhap__buoc--xong" : ""
            }`}
            aria-current={trangThai === "dang" ? "step" : undefined}
          >
            <span className="buoc-nhap__so" aria-hidden="true">
              {so}
            </span>
            <span>
              Bước {so}: {b.nhan}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export interface DongDemProps {
  muc: { loai: LoaiNhan; nhan: string; so: number }[];
}

export function DongDem({ muc }: DongDemProps) {
  return (
    <div className="dong-dem">
      {muc.map((m) => (
        <span key={m.nhan} className="dong-dem__muc">
          <NhanTrangThai loai={m.loai}>{m.nhan}</NhanTrangThai>
          <span className="dong-dem__so">{soVi(m.so)}</span>
        </span>
      ))}
    </div>
  );
}
