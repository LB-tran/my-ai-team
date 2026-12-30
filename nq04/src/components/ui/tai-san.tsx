/* Dự án, nhà đất (ARCHITECTURE.md mục 19, trọng tâm 19.3.4, 19.3.6, 19.6; GIAO-DIEN.md mục 21).
   Trình bày thuần: không gọi API, không logic nghiệp vụ (tình trạng, đếm, gộp do máy chủ và src/core tính).
   Mọi chữ người dùng viết hiện như chữ thường. Số đếm do người gọi truyền vào; null = "–" (đơn vị chưa khai).

   Thành phần và props chính:
   - NhanTinhTrangTaiSan: tinhTrang ("CHUA_CO_PHUONG_AN" | "DA_CO_PHUONG_AN" | "DA_XU_LY_XONG"), quaHan?, daGop?, daBo?.
   - BonSoTaiSan: tieu (loại: "Nhà, đất dôi dư" ...), tong, chuaCoPhuongAn, daCoPhuongAn, xongXuLy (number | null), dangLoc? (ma đang lọc), onLoc?(ma).
   - DongTaiSan (thẻ một mục): ma, ten, diaBan: string[], donViPhaiXuLy?, tinhTrang, quaHan?, han? (dd/mm/yyyy), daGop?, daBo?, gopVaoMa?, onMo?.
   - ChonDiaBan: nhieu (true: dự án, tối đa toiDa; false: nhà, đất đúng một), tuyChon [{ id, ten }], chon (id[]), onDoi(id[]), tenTim, onTim(chuỗi), toiDa?.
   - KhoiDonViKhongCo: loai (tên loại), trangThai ("CHUA_KHAI" | "KHONG_CO" | "CO_MUC"), onDoi(boolean).
   - LichSuTaiSan: dong [{ luc, nguoi, viec, tuTinhTrang?, denTinhTrang?, ghiChu? }].
   - BangXemTruocTaiSan: dong [{ dong, loai, ten, diaBan, phuongAn, han, ketQua: { loai: "ok"|"loi"|"canh", chu } }], tomTat, coLoi, onThem, nhanNut, lyDoKhoa?.
   - ChuyenCheDoTaiSan: che ("XA" | "DON_VI"), onDoi(che).
   - DongCoTheTrung: a { ma, ten }, b { ma, ten }, onSoSanh().
   - KhoiMucDaGop: dong [{ ma, ten, donViKhai, noiDung, minhChung, lichSu }] (minhChung, lichSu: ReactNode).
   - DongDaGopVao: maGiu, onHuyGop?().
   - DongDemPhan2: loai [{ ten, tinh: "CO_MUC" | "KHONG_CO" | "CHUA_KHAI", soMuc? }], onMo? (liên kết "Mở Dự án, nhà đất của đơn vị").
   - CAU_NHAC_MUC_12 (nguyên văn, dùng cạnh ô hiện trạng và nút tải tệp). */

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { HopChon, OChu, OChon, OVietTiep } from "./bieu-mau";
import { ghepLop, soVi } from "./ghep-lop";
import { NhanTrangThai } from "./nhan-trang-thai";
import type { LoaiNhan } from "./nhan-trang-thai";
import { BangDuLieu } from "./bang-du-lieu";
import { LoiNhacMat, CAU_NHAC_MAT, ThongBao } from "./thong-bao";
import { Nut } from "./nut";

export const CAU_NHAC_MUC_12 = CAU_NHAC_MAT;

export type TinhTrangTaiSan = "CHUA_CO_PHUONG_AN" | "DA_CO_PHUONG_AN" | "DA_XU_LY_XONG";

const NHAN_TINH_TRANG: Record<TinhTrangTaiSan, { loai: LoaiNhan; chu: string }> = {
  CHUA_CO_PHUONG_AN: { loai: "chua", chu: "Chưa có phương án" },
  DA_CO_PHUONG_AN: { loai: "dang", chu: "Đã có phương án" },
  DA_XU_LY_XONG: { loai: "ok", chu: "Đã xử lý xong" },
};

export function NhanTinhTrangTaiSan({
  tinhTrang,
  quaHan = false,
  daGop = false,
  daBo = false,
}: {
  tinhTrang: TinhTrangTaiSan;
  quaHan?: boolean;
  daGop?: boolean;
  daBo?: boolean;
}) {
  return (
    <>
      <NhanTrangThai loai={NHAN_TINH_TRANG[tinhTrang].loai}>{NHAN_TINH_TRANG[tinhTrang].chu}</NhanTrangThai>
      {quaHan && <NhanTrangThai loai="qua">Quá hạn xử lý</NhanTrangThai>}
      {daGop && <NhanTrangThai loai="chua">Đã gộp</NhanTrangThai>}
      {daBo && <NhanTrangThai loai="chua">Đã bỏ</NhanTrangThai>}
    </>
  );
}

/* Bốn số của một loại; mỗi số là nút lọc (không sắp theo số lượng). null hiện "–" (chưa khai, khác 0). */
export function BonSoTaiSan({
  tieu,
  tong,
  chuaCoPhuongAn,
  daCoPhuongAn,
  xongXuLy,
  dangLoc,
  onLoc,
}: {
  tieu: string;
  tong: number | null;
  chuaCoPhuongAn: number | null;
  daCoPhuongAn: number | null;
  xongXuLy: number | null;
  dangLoc?: string;
  onLoc?: (ma: string) => void;
}) {
  const so: { ma: string; nhan: string; gia: number | null }[] = [
    { ma: "TONG", nhan: "Tổng số", gia: tong },
    { ma: "CHUA_CO_PHUONG_AN", nhan: "Chưa có phương án", gia: chuaCoPhuongAn },
    { ma: "DA_CO_PHUONG_AN", nhan: "Đã có phương án", gia: daCoPhuongAn },
    { ma: "DA_XU_LY_XONG", nhan: "Đã xử lý xong", gia: xongXuLy },
  ];
  /* Không có onLoc: bốn số chỉ đọc (không phải nút, không nhận tiêu điểm). */
  const chiDoc = !onLoc;
  return (
    <section className="bon-so-ts" aria-label={tieu}>
      <h2 className="bon-so-ts__tieu">{tieu}</h2>
      <ul className="bon-so-ts__ds">
        {so.map((s) =>
          chiDoc ? (
            <li key={s.ma}>
              <div className="bon-so-ts__nut bon-so-ts__nut--chi-doc">
                <span className="bon-so-ts__so">{s.gia === null ? "–" : soVi(s.gia)}</span>
                <span className="bon-so-ts__nhan">{s.nhan}</span>
              </div>
            </li>
          ) : (
          <li key={s.ma}>
            <button
              type="button"
              className={ghepLop("bon-so-ts__nut", dangLoc === s.ma && "bon-so-ts__nut--chon")}
              aria-pressed={dangLoc === s.ma}
              onClick={() => onLoc?.(s.ma)}
            >
              <span className="bon-so-ts__so">{s.gia === null ? "–" : soVi(s.gia)}</span>
              <span className="bon-so-ts__nhan">{s.nhan}</span>
            </button>
          </li>
          ),
        )}
      </ul>
    </section>
  );
}

export interface DongTaiSanProps {
  ma: string;
  ten: string;
  diaBan: string[];
  donViPhaiXuLy?: string;
  tinhTrang: TinhTrangTaiSan;
  quaHan?: boolean;
  han?: string | null;
  daGop?: boolean;
  daBo?: boolean;
  gopVaoMa?: string | null;
  /* Câu riêng, ví dụ "Phòng 2 đã gộp mục này vào DA-0002."; thay cho dòng "Đã gộp vào …" nếu có. */
  ghiChuGop?: string | null;
  onMo?: () => void;
}

export function DongTaiSan(p: DongTaiSanProps) {
  return (
    <li className={ghepLop("dong-ts", (p.daGop || p.daBo) && "dong-ts--mo")}>
      <div className="dong-ts__noi-dung">
        <p className="dong-ts__tieu">
          <span className="dong-ts__ma">{p.ma}</span> <span className="dong-ts__ten">{p.ten}</span>
        </p>
        <p className="dong-ts__dia-ban">Địa bàn: {p.diaBan.join("; ") || "chưa chọn"}</p>
        {p.donViPhaiXuLy && <p className="dong-ts__dia-ban">Đơn vị phải xử lý: {p.donViPhaiXuLy}</p>}
        <p className="dong-ts__han">{p.han ? `Hạn xử lý xong: ${p.han}` : "Chưa có hạn xử lý"}</p>
        <div className="dong-ts__nhan">
          <NhanTinhTrangTaiSan tinhTrang={p.tinhTrang} quaHan={p.quaHan} daGop={p.daGop} daBo={p.daBo} />
        </div>
        {p.ghiChuGop ? <p className="dong-ts__han">{p.ghiChuGop}</p> : p.gopVaoMa && <p className="dong-ts__han">Đã gộp vào {p.gopVaoMa}.</p>}
      </div>
      {p.onMo && <Nut onClick={p.onMo}>Mở mục</Nut>}
    </li>
  );
}

export interface ChonDiaBanProps {
  nhieu: boolean;
  tuyChon: { id: number; ten: string }[];
  chon: number[];
  onDoi: (ids: number[]) => void;
  tenTim: string;
  onTim: (chuoi: string) => void;
  toiDa?: number;
  /* Địa bàn thêm vào khi gộp (diaBanThemKhiGop): hiện "(thêm khi gộp)", không có nút Gỡ. */
  diaBanDoGop?: number[];
}

/* Bỏ dấu tiếng Việt để tìm (ví dụ "Ha Noi" tìm được "Hà Nội"). */
export function boDau(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLocaleLowerCase("vi");
}

export function ChonDiaBan({ nhieu, tuyChon, chon, onDoi, tenTim, onTim, toiDa = 30, diaBanDoGop = [] }: ChonDiaBanProps) {
  const sinh = useId();
  const [dangMo, setDangMo] = useState(false);
  /* Tiêu điểm sau khi gỡ (INFO-73): nút "Gỡ" kế bên (sau, rồi trước); hết nhãn thì nút "Chọn xã, phường". */
  const nutGo = useRef<Map<number, HTMLButtonElement>>(new Map());
  const nutMo = useRef<HTMLButtonElement | null>(null);
  const chuyenTiep = useRef<number | "mo" | null>(null);
  useEffect(() => {
    const dich = chuyenTiep.current;
    if (dich === null) return;
    chuyenTiep.current = null;
    if (dich === "mo") nutMo.current?.focus();
    else nutGo.current.get(dich)?.focus();
  }, [chon]);
  const tim = boDau(tenTim.trim());
  const dung = tuyChon.filter((x) => (tim === "" ? true : boDau(x.ten).includes(tim)));
  const daChon = tuyChon.filter((x) => chon.includes(x.id));
  if (!nhieu) {
    return (
      <OChon
        nhan="Địa bàn (xã, phường)"
        value={chon[0] ?? ""}
        onChange={(e) => onDoi(e.target.value ? [Number(e.target.value)] : [])}
      >
        <option value="">Chọn xã, phường</option>
        {tuyChon.map((x) => (
          <option key={x.id} value={x.id}>
            {x.ten}
          </option>
        ))}
      </OChon>
    );
  }
  return (
    <fieldset className="chon-dia-ban">
      <legend>Địa bàn (xã, phường), từ 1 đến {toiDa}</legend>
      {daChon.length > 0 && (
        <ul className="chon-dia-ban__chip" aria-label="Các xã, phường đã chọn">
          {daChon.map((x, i) => {
            const doGop = diaBanDoGop.includes(x.id);
            return (
              <li key={x.id}>
                <span>
                  {x.ten}
                  {doGop ? " (thêm khi gộp)" : ""}
                </span>
                {!doGop && (
                  <Nut
                    ref={(el) => {
                      if (el) nutGo.current.set(x.id, el);
                      else nutGo.current.delete(x.id);
                    }}
                    onClick={() => {
                      const sau = daChon.slice(i + 1).find((y) => !diaBanDoGop.includes(y.id));
                      const truoc = [...daChon.slice(0, i)].reverse().find((y) => !diaBanDoGop.includes(y.id));
                      chuyenTiep.current = sau ? sau.id : truoc ? truoc.id : "mo";
                      onDoi(chon.filter((c) => c !== x.id));
                    }}
                    aria-label={`Gỡ ${x.ten}`}
                  >
                    Gỡ
                  </Nut>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {diaBanDoGop.length > 0 && <p className="chon-dia-ban__ghi-chu">Địa bàn thêm khi gộp chỉ bỏ được khi Phòng 2 hủy gộp.</p>}
      <OChu
        nhan="Tìm xã, phường"
        goiY="Gõ có dấu hoặc không dấu đều được."
        type="search"
        value={tenTim}
        onChange={(e) => onTim(e.target.value)}
        id={`${sinh}-tim`}
      />
      <Nut ref={nutMo} onClick={() => setDangMo(!dangMo)} aria-expanded={dangMo}>
        {dangMo ? "Ẩn danh sách" : `Chọn xã, phường (${chon.length} đã chọn)`}
      </Nut>
      {dangMo && (
        <ul className="chon-dia-ban__ds">
          {dung.map((x) => (
            <li key={x.id}>
              <HopChon
                nhan={x.ten}
                checked={chon.includes(x.id)}
                disabled={!chon.includes(x.id) && chon.length >= toiDa}
                onChange={(e) => onDoi(e.target.checked ? [...chon, x.id] : chon.filter((c) => c !== x.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}

export interface KhoiDonViKhongCoProps {
  loai: string;
  trangThai: "CHUA_KHAI" | "KHONG_CO" | "CO_MUC";
  onDoi: (khongCo: boolean) => void;
}

export function KhoiDonViKhongCo({ loai, trangThai, onDoi }: KhoiDonViKhongCoProps) {
  if (trangThai === "CO_MUC") return null;
  return (
    <div className="don-vi-khong-co">
      {trangThai === "CHUA_KHAI" && (
        <p>Chưa khai. Thêm mục, hoặc đánh dấu ô dưới đây nếu đơn vị không có.</p>
      )}
      {trangThai === "KHONG_CO" && <p className="don-vi-khong-co__trang-thai">Đơn vị đã khai: không có.</p>}
      <HopChon
        nhan={`Đơn vị không có ${loai}`}
        checked={trangThai === "KHONG_CO"}
        onChange={(e) => onDoi(e.target.checked)}
      />
    </div>
  );
}

export interface LichSuTaiSanProps {
  dong: { luc: string; nguoi: string; viec: string; tuTinhTrang?: string; denTinhTrang?: string; ghiChu?: string }[];
  /* Tiền tố id (không trùng khi một trang có nhiều khối lịch sử); mặc định tự sinh. */
  tienTo?: string;
  /* Cấp tiêu đề "Lịch sử": 2, 3 hoặc 4 (mặc định 2). */
  capTieuDe?: 2 | 3 | 4;
}

export function LichSuTaiSan({ dong, tienTo, capTieuDe = 2 }: LichSuTaiSanProps) {
  const sinh = useId();
  const id = `${tienTo ?? sinh}-lich-su`;
  const Tieu = `h${capTieuDe}` as "h2" | "h3" | "h4";
  return (
    <section className="lich-su-ts" aria-labelledby={`${id}-tieu`}>
      <Tieu id={`${id}-tieu`}>Lịch sử</Tieu>
      {dong.length === 0 ? (
        <p className="bang-rong">Chưa có lịch sử.</p>
      ) : (
        <ol className="lich-su-ts__ds">
          {dong.map((d, i) => (
            <li key={i}>
              <p>
                <strong>{d.luc}</strong> · {d.nguoi}
              </p>
              <p>{d.viec}</p>
              {d.tuTinhTrang && d.denTinhTrang && (
                <p className="truong__goi-y">
                  Từ "{d.tuTinhTrang}" sang "{d.denTinhTrang}"
                </p>
              )}
              {d.ghiChu && <p className="lich-su-ts__ghi-chu">{d.ghiChu}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export interface BangXemTruocTaiSanProps {
  dong: {
    dong: number;
    loai: string;
    ten: string;
    diaBan: string;
    phuongAn: string;
    han: string;
    ketQua: { loai: "ok" | "loi" | "canh"; chu: string };
  }[];
  tomTat: string;
  coLoi: boolean;
  onThem: () => void;
  nhanNut: string;
  lyDoKhoa?: string;
  /* Đang gửi lệnh thêm: nút mờ, chữ "Đang thêm…". */
  dangThem?: boolean;
}

export function BangXemTruocTaiSan({ dong, tomTat, coLoi, onThem, nhanNut, lyDoKhoa, dangThem = false }: BangXemTruocTaiSanProps) {
  return (
    <div className="xem-truoc-ts">
      <p className="xem-truoc-ts__tom-tat">{tomTat}</p>
      <BangDuLieu
        caption="Xem trước tệp Excel"
        dong={dong}
        khoaDong={(r) => String(r.dong)}
        cot={[
          { khoa: "dong", tieu: "Dòng", hienThi: (r) => String(r.dong), cotDau: true },
          { khoa: "loai", tieu: "Loại", hienThi: (r) => r.loai },
          { khoa: "ten", tieu: "Tên", hienThi: (r) => r.ten },
          { khoa: "diaBan", tieu: "Địa bàn", hienThi: (r) => r.diaBan },
          { khoa: "phuongAn", tieu: "Phương án", hienThi: (r) => r.phuongAn },
          { khoa: "han", tieu: "Hạn", hienThi: (r) => r.han },
          {
            khoa: "ketQua",
            tieu: "Kết quả",
            hienThi: (r) => <NhanTrangThai loai={r.ketQua.loai === "ok" ? "ok" : r.ketQua.loai === "loi" ? "loi" : "canh"}>{r.ketQua.chu}</NhanTrangThai>,
          },
        ]}
      />
      <Nut bien="chinh" khoa={coLoi} lyDoKhoa={coLoi ? lyDoKhoa : undefined} dangXuLy={dangThem} onClick={onThem}>
        {dangThem ? "Đang thêm…" : nhanNut}
      </Nut>
    </div>
  );
}

export interface ChuyenCheDoTaiSanProps {
  che: "XA" | "DON_VI";
  onDoi: (che: "XA" | "DON_VI") => void;
}

export function ChuyenCheDoTaiSan({ che, onDoi }: ChuyenCheDoTaiSanProps) {
  return (
    <div className="chuyen-che-ts" role="group" aria-label="Cách xem">
      <Nut aria-pressed={che === "XA"} onClick={() => onDoi("XA")} bien={che === "XA" ? "chinh" : "phu"}>
        Theo xã, phường
      </Nut>
      <Nut aria-pressed={che === "DON_VI"} onClick={() => onDoi("DON_VI")} bien={che === "DON_VI" ? "chinh" : "phu"}>
        Theo đơn vị phải xử lý
      </Nut>
    </div>
  );
}

export function DongCoTheTrung({ a, b, onSoSanh }: { a: { ma: string; ten: string }; b: { ma: string; ten: string }; onSoSanh: () => void }) {
  return (
    <li className="dong-co-the-trung">
      <p>
        <span className="dong-ts__ma">{a.ma}</span> {a.ten}
      </p>
      <p>
        <span className="dong-ts__ma">{b.ma}</span> {b.ten}
      </p>
      <Nut onClick={onSoSanh}>So sánh</Nut>
    </li>
  );
}

export function KhoiMucDaGop({
  dong,
  tienTo,
  capTieuDe = 2,
}: {
  dong: { ma: string; ten: string; donViKhai: string; noiDung: ReactNode; minhChung: ReactNode; lichSu: ReactNode }[];
  tienTo?: string;
  capTieuDe?: 2 | 3;
}) {
  const sinh = useId();
  const id = `${tienTo ?? sinh}-da-gop`;
  const Tieu = `h${capTieuDe}` as "h2" | "h3";
  if (dong.length === 0) return null;
  return (
    <section className="khoi khoi-da-gop" aria-labelledby={`${id}-tieu`}>
      <Tieu id={`${id}-tieu`}>Mục đã gộp vào đây</Tieu>
      {dong.map((d) => (
        <article className="da-gop-ts" key={d.ma}>
          <h3>
            <span className="dong-ts__ma">{d.ma}</span> {d.ten}
          </h3>
          <p>Đơn vị khai: {d.donViKhai}</p>
          <div>{d.noiDung}</div>
          <div>{d.minhChung}</div>
          <div>{d.lichSu}</div>
        </article>
      ))}
    </section>
  );
}

export function DongDaGopVao({ maGiu, onHuyGop }: { maGiu: string; onHuyGop?: () => void }) {
  return (
    <div className="dong-da-gop-vao">
      <p>Đã gộp vào {maGiu}.</p>
      {onHuyGop && <Nut bien="nguy" onClick={onHuyGop}>Hủy gộp</Nut>}
    </div>
  );
}

export function DongDemPhan2({ loai, onMo }: { loai: { ten: string; tinh: "CO_MUC" | "KHONG_CO" | "CHUA_KHAI"; soMuc?: number }[]; onMo?: () => void }) {
  return (
    <section className="phan-2-ts" aria-labelledby="phan-2-ts-tieu">
      <h2 id="phan-2-ts-tieu">Phần 2. Danh mục dự án tồn đọng và nhà, đất dôi dư</h2>
      <ul>
        {loai.map((l) => (
          <li key={l.ten}>
            {l.ten}:{" "}
            {l.tinh === "CO_MUC" ? `${soVi(l.soMuc ?? 0)} mục` : l.tinh === "KHONG_CO" ? "Đơn vị không có" : "Chưa khai"}
          </li>
        ))}
      </ul>
      {onMo && <Nut onClick={onMo}>Mở Dự án, nhà đất của đơn vị</Nut>}
    </section>
  );
}

export interface SoSanhTaiSanProps {
  tieuA: string;
  tieuB: string;
  truong: { nhan: string; a: ReactNode; b: ReactNode; khac: boolean }[];
  chonGiu?: { gia: string; onDoi: (gia: string) => void; luaChon: { gia: string; nhan: string }[] };
  coGop?: boolean;
  onGop?: () => void;
  onGiuRieng?: () => void;
  lyDoKhongGop?: string;
  /* anTieuDe: true khi trang đã có tiêu đề "So sánh hai mục" (tránh hai lần). capTieuDe: cấp của tiêu đề trong thành phần. */
  anTieuDe?: boolean;
  capTieuDe?: 2 | 3;
}

export function SoSanhTaiSan(p: SoSanhTaiSanProps) {
  const sinh = useId();
  const Tieu = `h${p.capTieuDe ?? 2}` as "h2" | "h3";
  return (
    <section className="so-sanh-ts" aria-labelledby={p.anTieuDe ? undefined : `${sinh}-tieu`} aria-label={p.anTieuDe ? "So sánh hai mục" : undefined}>
      {!p.anTieuDe && <Tieu id={`${sinh}-tieu`}>So sánh hai mục</Tieu>}
      <div className="so-sanh-ts__tieu-cot" aria-hidden="true">
        <span>{p.tieuA}</span>
        <span>{p.tieuB}</span>
      </div>
      <dl className="so-sanh-ts__ds">
        {p.truong.map((t) => (
          <div className="so-sanh-ts__dong" key={t.nhan}>
            <dt>
              {t.nhan} {t.khac && <span className="so-sanh-ts__khac">Khác</span>}
            </dt>
            <dd>
              <span className="so-sanh-ts__nhan-cot">{p.tieuA}: </span>
              {t.a}
            </dd>
            <dd>
              <span className="so-sanh-ts__nhan-cot">{p.tieuB}: </span>
              {t.b}
            </dd>
          </div>
        ))}
      </dl>
      {p.chonGiu && (
        <fieldset className="so-sanh-ts__giu">
          <legend>Giữ mục nào?</legend>
          {p.chonGiu.luaChon.map((l) => (
            <label className="lua-chon-tinh-trang" key={l.gia}>
              <input type="radio" name={`${sinh}-giu`} value={l.gia} checked={p.chonGiu?.gia === l.gia} onChange={() => p.chonGiu?.onDoi(l.gia)} />
              <span>{l.nhan}</span>
            </label>
          ))}
        </fieldset>
      )}
      {p.coGop !== undefined && (
        <div className="so-sanh-ts__nut">
          {p.coGop ? <Nut bien="chinh" onClick={p.onGop}>Gộp hai mục</Nut> : <Nut bien="chinh" khoa lyDoKhoa={p.lyDoKhongGop}>Gộp hai mục</Nut>}
          <Nut onClick={p.onGiuRieng}>Giữ riêng</Nut>
        </div>
      )}
    </section>
  );
}

export interface KhoiTaiSanBieuProps {
  tieuTruong?: string;
  children: ReactNode;
  lyDoBoMuc?: string;
}

export function KhoiBieuTaiSan({ children }: KhoiTaiSanBieuProps) {
  return (
    <section className="khoi bieu-ts" aria-label="Biểu một mục">
      {children}
      <LoiNhacMat />
    </section>
  );
}

export function ThongBaoTrungTaiSan({ ten, maTrung }: { ten: string; maTrung: string }) {
  return (
    <ThongBao loai="luu-y" nhan="Có thể trùng">
      Tên này gần giống mục {maTrung} đơn vị đã khai ({ten}). Kiểm tra để không khai hai lần.
    </ThongBao>
  );
}

/* Biểu một mục (ARCHITECTURE.md 19.6.1; đặc tả mục 7). Các ô đúng tên trường của đặc tả.
   Ô địa bàn, minh chứng, tệp, lịch sử do người gọi đặt qua props ReactNode (ChonDiaBan, DanhSachMinhChung, LichSuTaiSan).
   Lỗi cạnh từng ô do người gọi truyền (loi: { truong: "hienTrang" | "hanXuLy" | ... : chữ }). */

export const PHUONG_AN_TAI_SAN: { gia: string; nhan: string }[] = [
  { gia: "CHUA_CO", nhan: "Chưa có phương án" },
  { gia: "CHUYEN_CONG_NANG", nhan: "Chuyển công năng" },
  { gia: "DIEU_CHUYEN", nhan: "Điều chuyển" },
  { gia: "DAU_GIA_THANH_LY", nhan: "Đấu giá, thanh lý" },
  { gia: "KHAC", nhan: "Phương án khác" },
];

export interface BieuMotMucTaiSanProps {
  loaiMuc: "NHA_DAT" | "DU_AN";
  /* Chỉ khi thêm mục mới; khi sửa thì loại không đổi. */
  choLoai?: boolean;
  onDoiLoai?: (loai: "NHA_DAT" | "DU_AN") => void;
  ten: string;
  onDoiTen: (v: string) => void;
  diaBan: ReactNode;
  donViPhaiXuLy: string;
  hienTrang: string;
  onDoiHienTrang: (v: string) => void;
  phuongAn: string;
  onDoiPhuongAn: (v: string) => void;
  phuongAnKhac: string;
  onDoiPhuongAnKhac: (v: string) => void;
  hanXuLy: string;
  onDoiHanXuLy: (v: string) => void;
  ngayXuLyXong: string;
  onDoiNgayXuLyXong: (v: string) => void;
  minhChung: ReactNode;
  loi?: Partial<Record<"ten" | "hienTrang" | "phuongAnKhac" | "hanXuLy" | "ngayXuLyXong" | "minhChung", string>>;
  onLuu: () => void;
  onBoMuc?: () => void;
  onKhoiPhuc?: () => void;
  daBo?: boolean;
  daGop?: boolean;
  lichSu?: ReactNode;
  khoaLuu?: boolean;
  lyDoKhoaLuu?: string;
}

export function BieuMotMucTaiSan(p: BieuMotMucTaiSanProps) {
  return (
    <form
      className="bieu-ts"
      aria-label="Biểu một mục"
      onSubmit={(e) => {
        e.preventDefault();
        p.onLuu();
      }}
    >
      {p.choLoai && p.onDoiLoai && (
        <OChon nhan="Loại" value={p.loaiMuc} onChange={(e) => p.onDoiLoai?.(e.target.value as "NHA_DAT" | "DU_AN")}>
          <option value="NHA_DAT">Nhà, đất dôi dư</option>
          <option value="DU_AN">Dự án, công trình tồn đọng</option>
        </OChon>
      )}
      <OChu nhan="Tên" value={p.ten} onChange={(e) => p.onDoiTen(e.target.value)} loi={p.loi?.ten} maxLength={300} />
      {p.diaBan}
      <p className="bieu-ts__chi-doc">Đơn vị phải xử lý: {p.donViPhaiXuLy}</p>
      <div className="truong">
        <OVietTiep
          nhan="Hiện trạng, nguyên nhân"
          value={p.hienTrang}
          onChange={(e) => p.onDoiHienTrang(e.target.value)}
          toiDa={1000}
          loi={p.loi?.hienTrang}
        />
      </div>
      <LoiNhacMat gon />
      <OChon nhan="Phương án xử lý" value={p.phuongAn} onChange={(e) => p.onDoiPhuongAn(e.target.value)}>
        {PHUONG_AN_TAI_SAN.map((x) => (
          <option key={x.gia} value={x.gia}>
            {x.nhan}
          </option>
        ))}
      </OChon>
      {p.phuongAn === "KHAC" && (
        <OChu nhan="Phương án khác (ghi rõ)" value={p.phuongAnKhac} onChange={(e) => p.onDoiPhuongAnKhac(e.target.value)} loi={p.loi?.phuongAnKhac} maxLength={300} />
      )}
      <OChu nhan="Hạn xử lý xong" goiY="Định dạng dd/mm/yyyy" inputMode="numeric" value={p.hanXuLy} onChange={(e) => p.onDoiHanXuLy(e.target.value)} loi={p.loi?.hanXuLy} />
      <OChu nhan="Ngày xử lý xong" goiY="Định dạng dd/mm/yyyy" inputMode="numeric" value={p.ngayXuLyXong} onChange={(e) => p.onDoiNgayXuLyXong(e.target.value)} loi={p.loi?.ngayXuLyXong} />
      <fieldset className="bieu-ts__minh-chung">
        <legend>Minh chứng</legend>
        {p.minhChung}
        {p.loi?.minhChung && <ThongBao loai="loi">{p.loi.minhChung}</ThongBao>}
      </fieldset>
      <div className="bieu-ts__nut">
        <Nut type="submit" bien="chinh" khoa={p.khoaLuu} lyDoKhoa={p.khoaLuu ? p.lyDoKhoaLuu : undefined} disabled={p.daGop}>
          Lưu
        </Nut>
        {p.daBo ? (
          p.onKhoiPhuc && <Nut onClick={p.onKhoiPhuc}>Khôi phục</Nut>
        ) : (
          p.onBoMuc && (
            <Nut bien="nguy" onClick={p.onBoMuc}>
              Bỏ mục này
            </Nut>
          )
        )}
      </div>
      {p.daBo && <ThongBao loai="luu-y">Mục bị ẩn khỏi danh sách và không được tính. Khôi phục được.</ThongBao>}
      {p.lichSu}
    </form>
  );
}
