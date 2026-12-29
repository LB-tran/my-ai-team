/* Biểu báo cáo quý của đơn vị (ARCHITECTURE.md 18.3.2 đến 18.3.4, 18.5, 18.6.1; GIAO-DIEN.md mục 20.14).
   Trình bày thuần: không gọi API, không giữ logic nghiệp vụ. Giá trị đã định dạng (1.250,5; 30,6%; 26/06/2026)
   do người gọi truyền vào. Mọi chữ người dùng viết hiện như chữ thường.

   Thành phần và props chính:
   - OSoBaoCao: id, ma, ten, donViTinh, canCu, aiBao?, kieu ("DEM"|"TIEN"), giaTri (chuỗi đang gõ), onDoiGiaTri,
     chuaCoSoLieu, onDoiChuaCoSoLieu, lyDoTrong, onDoiLyDoTrong, quyTruoc? (chuỗi đã định dạng hoặc null), loi?, canh?.
   - KhoiSoTuTinh: muc [{ ten, giaTri?, tyLe?, khongPhatSinh?, chuaTinhDuocVi?, tamTinhVi?: string[] }].
   - KhoiKetQuaViec: viec [{ ma, ten, noiDung, onDoi, loi? }].
   - OVietMuc12: như OVietTiep, kèm lời nhắc mục 12 dạng gọn bên dưới (dùng cho khó khăn, đề xuất, lý do, ý kiến).
   - KhoiTepBaoCao: idTep, tenTep?, dungLuong?, dangTaiLen?, tienTrinh?, loi?, onChon(file), onHuy?, onTaiVe?, onXoa?.
   - KhoiBaoCao: id, tieu, children (khối "Số báo cáo và ngày ký", "Người lập", "Tệp báo cáo đã ký số").
   - DongHuyXacNhan: ngay (dd/mm/yyyy), lyDo (dùng cho việc, số liệu nền, báo cáo quý; ARCHITECTURE.md 18.13). */

import type { ChangeEvent, ReactNode } from "react";
import { HopChon, OVietTiep } from "./bieu-mau";
import type { OVietTiepProps } from "./bieu-mau";
import { ghepLop } from "./ghep-lop";
import { LoiNhacMat, ThongBao } from "./thong-bao";
import { NhanTrangThai } from "./nhan-trang-thai";
import { Nut } from "./nut";

export interface OSoBaoCaoProps {
  id: string;
  ma: string;
  ten: string;
  donViTinh: string;
  canCu: string;
  aiBao?: string | null;
  kieu: "DEM" | "TIEN";
  giaTri: string;
  onDoiGiaTri: (v: string) => void;
  chuaCoSoLieu: boolean;
  onDoiChuaCoSoLieu: (b: boolean) => void;
  lyDoTrong: string;
  onDoiLyDoTrong: (v: string) => void;
  quyTruoc?: string | null;
  loi?: string | null;
  canh?: string | null;
}

export function OSoBaoCao(p: OSoBaoCaoProps) {
  const idNhap = `${p.id}-nhap`;
  const idLyDo = `${p.id}-ly-do`;
  return (
    <section className="o-so-bc" aria-labelledby={`${p.id}-tieu`}>
      <h3 className="o-so-bc__tieu" id={`${p.id}-tieu`}>
        <span className="o-so-bc__ma">{p.ma}</span> {p.ten}
      </h3>
      <p className="o-so-bc__thong-tin">
        Đơn vị tính: {p.donViTinh} · Căn cứ: {p.canCu}
        {p.aiBao ? ` · Ai báo: ${p.aiBao}` : ""}
      </p>
      <p className="o-so-bc__quy-truoc">
        {p.quyTruoc ? `Quý trước: ${p.quyTruoc}` : "Quý trước: chưa có số"}
      </p>
      <div className="truong">
        <label className="truong__nhan" htmlFor={idNhap}>
          Số ({p.donViTinh})
        </label>
        <input
          id={idNhap}
          type="text"
          inputMode="decimal"
          className="o-so-bc__nhap"
          value={p.giaTri}
          disabled={p.chuaCoSoLieu}
          placeholder="Nhập số"
          aria-invalid={p.loi ? true : undefined}
          aria-describedby={p.loi ? `${p.id}-loi` : p.canh ? `${p.id}-canh` : undefined}
          onChange={(e) => p.onDoiGiaTri(e.target.value)}
        />
      </div>
      <HopChon
        nhan="Chưa có số liệu"
        goiY="Chọn khi chưa có số và ghi lý do bên dưới. Số 0 là số đã có, không chọn ô này."
        checked={p.chuaCoSoLieu}
        onChange={(e) => p.onDoiChuaCoSoLieu(e.target.checked)}
      />
      {p.chuaCoSoLieu && (
        <OVietMuc12
          nhan="Lý do chưa có số liệu (bắt buộc)"
          value={p.lyDoTrong}
          onChange={(e) => p.onDoiLyDoTrong(e.target.value)}
          id={idLyDo}
          toiDa={500}
        />
      )}
      {p.loi && (
        <ThongBao loai="loi" id={`${p.id}-loi`}>
          {p.loi}
        </ThongBao>
      )}
      {p.canh && (
        <ThongBao loai="canh" id={`${p.id}-canh`}>
          {p.canh}
        </ThongBao>
      )}
    </section>
  );
}

/* Ô viết có lời nhắc mục 12 dạng gọn bên dưới (GIAO-DIEN.md mục 8.6; INFO-28). */
export function OVietMuc12(props: OVietTiepProps) {
  return (
    <>
      <OVietTiep {...props} />
      <LoiNhacMat gon />
    </>
  );
}

export interface MucTuTinh {
  ten: string;
  giaTri?: string | null;
  tyLe?: string | null;
  khongPhatSinh?: boolean;
  chuaTinhDuocVi?: string | null;
  tamTinhVi?: string[];
}

function ghepDanhSach(ds: string[]): string {
  if (ds.length <= 1) return ds.join("");
  return `${ds.slice(0, -1).join(", ")} và ${ds[ds.length - 1]}`;
}

export function KhoiSoTuTinh({ muc }: { muc: MucTuTinh[] }) {
  return (
    <section className="khoi khoi-tu-tinh" aria-labelledby="so-tu-tinh-tieu">
      <h2 id="so-tu-tinh-tieu">Số hệ thống tự tính</h2>
      <p className="khoi-tu-tinh__nhan">Tự tính, không sửa</p>
      <dl className="khoi-tu-tinh__ds">
        {muc.map((m) => (
          <div className="khoi-tu-tinh__dong" key={m.ten}>
            <dt>{m.ten}</dt>
            <dd>
              {m.khongPhatSinh ? (
                <span className="khoi-tu-tinh__gia-tri">Không phát sinh</span>
              ) : m.chuaTinhDuocVi ? (
                <>
                  <span className="khoi-tu-tinh__gia-tri">Chưa tính được</span>
                  <span className="khoi-tu-tinh__ly-do">{m.chuaTinhDuocVi}</span>
                </>
              ) : (
                <span className="khoi-tu-tinh__gia-tri">{m.tyLe ?? m.giaTri}</span>
              )}
              {!m.khongPhatSinh && !m.chuaTinhDuocVi && m.tamTinhVi && m.tamTinhVi.length > 0 && (
                <span className="khoi-tu-tinh__ly-do">tạm tính, vì {ghepDanhSach(m.tamTinhVi)} chưa có số liệu</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export interface ViecBaoCao {
  ma: string;
  ten: string;
  noiDung: string;
  onDoi: (v: string) => void;
  loi?: string | null;
}

export function KhoiKetQuaViec({ viec }: { viec: ViecBaoCao[] }) {
  return (
    <section className="khoi khoi-viec-bc" aria-labelledby="ket-qua-viec-tieu">
      <h2 id="ket-qua-viec-tieu">Kết quả việc thường xuyên</h2>
      {viec.map((v) => {
        const daBao = v.noiDung.trim().length > 0;
        return (
          <div className="viec-bc" key={v.ma}>
            <h3 className="viec-bc__tieu">
              <span className="viec-bc__ma">{v.ma}</span> {v.ten}{" "}
              <NhanTrangThai loai={daBao ? "ok" : "chua"}>{daBao ? "Đã báo cáo" : "Chưa báo cáo"}</NhanTrangThai>
            </h3>
            <OVietMuc12
              nhan="Kết quả"
              value={v.noiDung}
              onChange={(e) => v.onDoi(e.target.value)}
              toiDa={1000}
              loi={v.loi ?? undefined}
            />
          </div>
        );
      })}
    </section>
  );
}

export interface KhoiTepBaoCaoProps {
  idTep: string;
  tenTep?: string | null;
  dungLuong?: string;
  dangTaiLen?: boolean;
  tienTrinh?: number;
  loi?: string | null;
  onChon: (tep: File) => void;
  onHuy?: () => void;
  onTaiVe?: () => void;
  onXoa?: () => void;
}

export function KhoiTepBaoCao(p: KhoiTepBaoCaoProps) {
  const chon = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) p.onChon(f);
    e.target.value = "";
  };
  return (
    <div className="khoi-tep-bc">
      {p.dangTaiLen ? (
        <div className="trang-tai-len" role="status" aria-live="polite">
          <p className="trang-tai-len__ten">
            Đang tải lên <span className="ten-tep">{p.tenTep ?? ""}</span>
            {p.dungLuong ? ` (${p.dungLuong})` : ""}. Xin chờ.
          </p>
          {p.tienTrinh !== undefined && (
            <div className="trang-tai-len__tien-trinh">
              <progress value={Math.round(p.tienTrinh)} max={100} aria-label="Tiến trình tải lên" />
              <span className="trang-tai-len__phan-tram">{Math.round(p.tienTrinh)}%</span>
            </div>
          )}
          {p.onHuy && <Nut onClick={p.onHuy}>Hủy</Nut>}
        </div>
      ) : p.tenTep ? (
        <>
          <p className="khoi-tep-bc__ten">
            Đã tải lên <span className="ten-tep">{p.tenTep}</span>
            {p.dungLuong ? ` · ${p.dungLuong}` : ""}
          </p>
          <div className="khoi-tep-bc__nut">
            {p.onTaiVe && <Nut onClick={p.onTaiVe}>Tải tệp về</Nut>}
            <TepNut id={p.idTep} nhan="Thay tệp" onChon={chon} />
            {p.onXoa && (
              <Nut bien="nguy" onClick={p.onXoa}>
                Xóa tệp
              </Nut>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="khoi-tep-bc__ten">Chưa có tệp.</p>
          <div className="khoi-tep-bc__nut">
            <TepNut id={p.idTep} nhan="Chọn tệp PDF" onChon={chon} />
          </div>
        </>
      )}
      <p className="truong__goi-y">Chỉ nhận PDF, tối đa 20 MB. Bắt buộc khi gửi.</p>
      <LoiNhacMat gon />
      {p.loi && (
        <p className="thong-bao thong-bao--loi" role="alert">
          <span className="thong-bao__nhan">Lỗi</span> {p.loi}
        </p>
      )}
    </div>
  );
}

function TepNut({ id, nhan, onChon }: { id: string; nhan: string; onChon: (e: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className="nut nut-chon-tep" htmlFor={id}>
      {nhan}
      <input id={id} type="file" accept="application/pdf" className="sr-only" onChange={onChon} />
    </label>
  );
}

export interface KhoiBaoCaoProps {
  id: string;
  tieu: string;
  children: ReactNode;
}

export function KhoiBaoCao({ id, tieu, children }: KhoiBaoCaoProps) {
  return (
    <section className={ghepLop("khoi", "khoi-bao-cao")} aria-labelledby={`${id}-tieu`}>
      <h2 id={`${id}-tieu`}>{tieu}</h2>
      {children}
    </section>
  );
}

export function DongHuyXacNhan({ ngay, lyDo }: { ngay: string; lyDo: string }) {
  return (
    <p className="dong-huy-xac-nhan" role="status">
      Phòng 2 đã hủy xác nhận ngày {ngay}. Lý do: {lyDo}
    </p>
  );
}

