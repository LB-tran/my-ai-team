/* Minh chứng của một việc (ARCHITECTURE.md 17.3.4, 17.3.7, 17.3.8, 17.11 điểm 10 và 11; GIAO-DIEN.md mục 8.6, 20.9).
   Nội dung người dùng viết (số, trích yếu, tên tệp) hiện như chữ thường.

   Props:
   - DanhSachMinhChung: dong [MinhChungDong], chiXem?, onTai?(id), onXoa?(id), onGanTep?(id, tep: File),
     onHuyGan?(id) (nút "Hủy tải lên" cho dòng đang gắn tệp; không có thì không hiện nút hủy).
     MinhChungDong: id, loai ("VAN_BAN" | "TEP" | "VAN_BAN_MAT"), soVanBan?, ngayVanBan?, trichYeu?, tenTep?, dungLuong?,
     dangGan? ({ tenTep, dungLuong?, tienTrinh? }: đang gắn tệp cho dòng này; hiện như KhoiTepPdf đang tải lên).
     Dòng VAN_BAN chưa có tệp, khi không chiXem và có onGanTep: nút "Gắn tệp PDF" (ô chọn tệp ẩn, dùng được bằng bàn phím).
     Loại VAN_BAN_MAT hiện "Gửi theo đường văn bản mật" (không có tệp).
   - KhoiTepPdf: tenTep?, dungLuong?, dangTaiLen?, tienTrinh? (0 đến 100; không có thì chỉ hiện câu chờ),
     loi?, batBuoc? (mặc định false; chỉ khi true mới hiện "Bắt buộc khi gửi."), onChon(file), onHuy?, idTep?.
     Câu "Chỉ nhận PDF, tối đa 20 MB." luôn hiện. Câu cảnh báo mục 12 (đúng nguyên văn CAU_NHAC_MAT) hiện bên dưới.
   - KhoiThemMinhChung: tieu? (mặc định "Thêm minh chứng"), children.

   Ví dụ: <DanhSachMinhChung dong={[{ id: "3", loai: "VAN_BAN", soVanBan: "15-KH/ĐU" }]} onGanTep={(id, f) => gan(id, f)} />
          <KhoiTepPdf batBuoc onChon={(f) => tai(f)} dangTaiLen={dang} tienTrinh={40} onHuy={huy} /> */

import { useId } from "react";
import type { ReactNode } from "react";
import { Nut } from "./nut";
import { CAU_NHAC_MAT, LoiNhacMat } from "./thong-bao";
import { NhanTrangThai } from "./nhan-trang-thai";

export interface DangGanTep {
  tenTep: string;
  dungLuong?: string;
  tienTrinh?: number;
}

export interface MinhChungDong {
  id: string;
  loai: "VAN_BAN" | "TEP" | "VAN_BAN_MAT";
  soVanBan?: string;
  ngayVanBan?: string;
  trichYeu?: string;
  tenTep?: string;
  dungLuong?: string;
  dangGan?: DangGanTep;
}

export interface DanhSachMinhChungProps {
  dong: MinhChungDong[];
  chiXem?: boolean;
  onTai?: (id: string) => void;
  onXoa?: (id: string) => void;
  onGanTep?: (id: string, tep: File) => void;
  onHuyGan?: (id: string) => void;
}

function TrangThaiTaiLen({ tenTep, dungLuong, tienTrinh, onHuy }: DangGanTep & { onHuy?: () => void }) {
  return (
    <div className="trang-tai-len" role="status" aria-live="polite">
      <p className="trang-tai-len__ten">
        Đang tải lên <span className="ten-tep">{tenTep}</span>
        {dungLuong ? ` (${dungLuong})` : ""}. Xin chờ.
      </p>
      {tienTrinh !== undefined && (
        <div className="trang-tai-len__tien-trinh">
          <progress value={Math.round(tienTrinh)} max={100} aria-label="Tiến trình tải lên" />
          <span className="trang-tai-len__phan-tram">{Math.round(tienTrinh)}%</span>
        </div>
      )}
      {onHuy && <Nut onClick={onHuy}>Hủy tải lên</Nut>}
    </div>
  );
}

function NutGanTep({ id, onGanTep }: { id: string; onGanTep: (id: string, tep: File) => void }) {
  const sinh = useId();
  const idTep = `gan-tep-${sinh}`;
  return (
    <label className="nut nut-chon-tep" htmlFor={idTep}>
      Gắn tệp PDF
      <input
        id={idTep}
        type="file"
        accept="application/pdf"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onGanTep(id, f);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export function DanhSachMinhChung({ dong, chiXem = false, onTai, onXoa, onGanTep, onHuyGan }: DanhSachMinhChungProps) {
  if (dong.length === 0) return <p className="bang-rong">Chưa có minh chứng nào.</p>;
  return (
    <ol className="minh-chung">
      {dong.map((m, i) => (
        <li className="minh-chung__dong" key={m.id}>
          <div className="minh-chung__noi-dung">
            {m.loai === "VAN_BAN_MAT" ? (
              <NhanTrangThai loai="chua">Gửi theo đường văn bản mật</NhanTrangThai>
            ) : m.loai === "VAN_BAN" ? (
              <span>
                Văn bản số {m.soVanBan}
                {m.ngayVanBan ? `, ngày ${m.ngayVanBan}` : ""}
                {m.trichYeu ? `. ${m.trichYeu}` : ""}
              </span>
            ) : (
              <span>Tệp PDF</span>
            )}
            {m.tenTep && (
              <span className="minh-chung__tep">
                {m.tenTep}
                {m.dungLuong ? ` · ${m.dungLuong}` : ""}
              </span>
            )}
            {m.dangGan && <TrangThaiTaiLen {...m.dangGan} onHuy={onHuyGan ? () => onHuyGan(m.id) : undefined} />}
          </div>
          <div className="minh-chung__hanh-dong">
            {m.tenTep && onTai && (
              <Nut onClick={() => onTai(m.id)}>
                Tải tệp về<span className="sr-only"> (minh chứng {i + 1})</span>
              </Nut>
            )}
            {!chiXem && m.loai === "VAN_BAN" && !m.tenTep && !m.dangGan && onGanTep && (
              <NutGanTep id={m.id} onGanTep={onGanTep} />
            )}
            {!chiXem && onXoa && (
              <Nut bien="nguy" onClick={() => onXoa(m.id)}>
                Xóa<span className="sr-only"> minh chứng {i + 1}</span>
              </Nut>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface KhoiTepPdfProps {
  tenTep?: string;
  dungLuong?: string;
  dangTaiLen?: boolean;
  tienTrinh?: number;
  loi?: string;
  batBuoc?: boolean;
  onChon: (tep: File) => void;
  onHuy?: () => void;
  idTep?: string;
}

export function KhoiTepPdf({
  tenTep,
  dungLuong,
  dangTaiLen = false,
  tienTrinh,
  loi,
  batBuoc = false,
  onChon,
  onHuy,
  idTep = "tep-pdf",
}: KhoiTepPdfProps): ReactNode {
  return (
    <div className="khoi-tep-pdf">
      {dangTaiLen ? (
        <>
          <TrangThaiTaiLen tenTep={tenTep ?? ""} dungLuong={dungLuong} tienTrinh={tienTrinh} />
          {onHuy && <Nut onClick={onHuy}>Hủy</Nut>}
        </>
      ) : (
        <>
          <p className="khoi-tep-pdf__ten">
            {tenTep ? "Đã chọn" : "Chưa chọn tệp."} {tenTep && <span className="ten-tep">{tenTep}</span>}
          </p>
          {dungLuong && <p className="truong__goi-y">Dung lượng: {dungLuong}</p>}
          <label className="nut nut-chon-tep" htmlFor={idTep}>
            Chọn tệp PDF
            <input
              id={idTep}
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onChon(f);
                e.target.value = "";
              }}
            />
          </label>
        </>
      )}
      <p className="truong__goi-y">Chỉ nhận PDF, tối đa 20 MB.</p>
      {batBuoc && <p className="truong__goi-y">Bắt buộc khi gửi.</p>}
      <LoiNhacMat />
      {loi && (
        <p className="thong-bao thong-bao--loi" role="alert">
          <span className="thong-bao__nhan">Lỗi</span> {loi}
        </p>
      )}
    </div>
  );
}

export interface KhoiThemMinhChungProps {
  tieu?: string;
  children: ReactNode;
}

export function KhoiThemMinhChung({ tieu = "Thêm minh chứng", children }: KhoiThemMinhChungProps) {
  return (
    <fieldset className="khoi-them-minh-chung">
      <legend>{tieu}</legend>
      {children}
      <p className="truong__goi-y">{CAU_NHAC_MAT}</p>
    </fieldset>
  );
}
