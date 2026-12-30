/* Quản trị danh mục, ngưỡng, sao lưu, hướng dẫn (ARCHITECTURE.md mục 21; GIAO-DIEN.md mục 23; đợt 6).
   Trình bày thuần: không gọi API, không đọc số liệu của đơn vị, không gọi ra ngoài. Trạng thái do người gọi giữ.
   Không dùng thuộc tính style; không dangerouslySetInnerHTML (hướng dẫn chỉ tạo phần tử chữ).

   Thành phần và props chính:
   - BangDanhMuc(tieu, cot[], dong[{id, ma, nhan, phu?, o[], anTuLuc?, khongAnDuoc?, onSua?, onAn?, onHien?}], rong?):
     bảng danh mục cho nhiệm vụ và biểu số liệu. Dòng đã ẩn có nhãn chữ "Đã ẩn từ dd/mm/yyyy", không chỉ bằng màu.
   - KhoiNhomDanhMuc(ma, ten, soViec, mo?, children): khối thu gọn của một nhóm việc, có số việc ở tiêu đề.
   - KhoiAnhHuong(dong[], canhBao?[]): khối "Ảnh hưởng" hiện trước khi lưu.
   - KhoiGoXacNhan(maCan, value, onDoi, nhanNut, onXacNhan, dangXuLy?): ô gõ lại mã; nút chỉ bật khi gõ đúng.
   - ThongBaoCoNguoiSua(): thông báo 409 "có người vừa sửa".
   - BieuViecQuanTri(gia, loi?, kyChon[], onDoi, laThem, thoiHanGhi?): biểu thêm và sửa việc.
   - BieuOSoLieuQuanTri(gia, loi?, kyChon[], onDoi, laThem): biểu thêm và sửa ô số liệu.
   - BieuNguongCanhBao(nguong[{ma, nhan, giaiThich, khoang, macDinh, gia, loi?}], onDoi, onVeMacDinh).
   - TinhTrangSaoLuu(lanGanNhat, canhBao, dangChay, onSaoLuuNgay, ban[{gio, co, ketQua, pdfThieu?}]);
     DaiCanhBaoSaoLuu(soNgay).
   - HuongDanTrang(mucLuc[{id, nhan}], children): mục lục và vùng chữ; children là phần tử do frontend dựng từ tập con Markdown
     (lớp .huong-dan h2, h3, p, ol, ul, strong, table).
   - KhoiViecKhongConApDung(dong[{id, ma, ten, lyDo, xem?}]): khối thu gọn chỉ đọc; DaiChiXemViec(): dải báo của trang một việc.
   - ThongBaoTuChoiDonVi(): câu từ chối khi đơn vị đã có báo cáo đã gửi hoặc đã xác nhận. */

import { useEffect, useRef, type ReactNode } from "react";
import { ghepLop } from "./ghep-lop";
import { Nut } from "./nut";
import { HopChon, OChon, OChu, OVietTiep } from "./bieu-mau";
import { ONgay } from "./o-ngay-so";
import { ThongBao } from "./thong-bao";

/* ---------- Bảng danh mục ---------- */

export interface DongDanhMuc {
  id: string;
  ma: string;
  nhan: string;
  phu?: string;
  o: ReactNode[];
  /* Ngày ẩn đã định dạng dd/mm/yyyy; có thì dòng hiện "Đã ẩn từ ..." và nút "Hiện lại". */
  anTuLuc?: string | null;
  /* Có lý do thì không có nút Ẩn; dòng ghi "Không ẩn được. <lý do>". */
  khongAnDuoc?: string;
  onSua?: () => void;
  onAn?: () => void;
  onHien?: () => void;
}

export interface BangDanhMucProps {
  tieu: string;
  cot: string[];
  dong: DongDanhMuc[];
  rong?: string;
}

export function BangDanhMuc({ tieu, cot, dong, rong = "Chưa có dòng nào." }: BangDanhMucProps) {
  if (dong.length === 0) return <p className="bang-rong">{rong}</p>;
  return (
    <div className="bang-tong-hop-wrap">
      <table className="bang-tong-hop bang-danh-muc">
        <caption>{tieu}</caption>
        <thead>
          <tr>
            <th scope="col">Mã</th>
            <th scope="col">Tên</th>
            {cot.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
            <th scope="col">Trạng thái</th>
            <th scope="col">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {dong.map((d) => (
            <tr key={d.id} className={ghepLop("bang-danh-muc__dong", d.anTuLuc && "bang-danh-muc__dong--an")}>
              <th scope="row">{d.ma}</th>
              <td data-nhan="Tên">
                {d.nhan}
                {d.phu && <span className="bang-danh-muc__phu">{d.phu}</span>}
              </td>
              {d.o.map((o, i) => (
                <td key={i} data-nhan={cot[i] ?? ""}>
                  {o}
                </td>
              ))}
              <td data-nhan="Trạng thái">
                {d.anTuLuc ? <span className="nhan-an">Đã ẩn từ {d.anTuLuc}</span> : <span className="nhan-dang-dung">Đang dùng</span>}
              </td>
              <td data-nhan="Thao tác">
                <div className="bang-danh-muc__hanh">
                  {d.onSua && <Nut onClick={d.onSua} aria-label={`Sửa ${d.ma}`}>Sửa</Nut>}
                  {d.khongAnDuoc ? (
                    <span className="bang-danh-muc__khong-an">Không ẩn được. {d.khongAnDuoc}</span>
                  ) : d.anTuLuc ? (
                    d.onHien && <Nut onClick={d.onHien} aria-label={`Hiện lại ${d.ma}`}>Hiện lại</Nut>
                  ) : (
                    d.onAn && <Nut onClick={d.onAn} aria-label={`Ẩn ${d.ma}`}>Ẩn</Nut>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* Khối thu gọn của một nhóm việc: tiêu đề có mã nhóm, tên và số việc. */
/* Neo là nhom-<ma> (đợt 6 lượt 2): liên kết tới nhóm tự mở khối và không bị thanh đầu trang che (dot-6.css). */
export function KhoiNhomDanhMuc({
  ma,
  ten,
  soViec,
  mo = false,
  children,
  id,
}: {
  ma: string;
  ten: string;
  soViec: number;
  mo?: boolean;
  children: ReactNode;
  id?: string;
}) {
  const idNhom = id ?? `nhom-${ma}`;
  const goc = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (window.location.hash.slice(1) === idNhom && goc.current) goc.current.open = true;
  }, [idNhom]);
  return (
    <details className="nhom-danh-muc" id={idNhom} ref={goc} open={mo}>
      <summary>
        <span className="nhom-danh-muc__ma">{ma}</span>
        <span className="nhom-danh-muc__ten">{ten}</span>
        <span className="nhom-danh-muc__so">{soViec} việc</span>
      </summary>
      <div className="nhom-danh-muc__noi">{children}</div>
    </details>
  );
}

/* ---------- Ảnh hưởng, xác nhận ---------- */

export function KhoiAnhHuong({ dong, canhBao = [] }: { dong: string[]; canhBao?: string[] }) {
  return (
    <section className="khoi anh-huong" aria-labelledby="anh-huong-tieu">
      <h2 id="anh-huong-tieu">Ảnh hưởng</h2>
      <ul className="anh-huong__ds">
        {dong.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {canhBao.map((c) => (
        <ThongBao key={c} loai="canh" nhan="Lưu ý">
          {c}
        </ThongBao>
      ))}
    </section>
  );
}

/* Nút chỉ bật khi gõ đúng mã; lý do khóa được đọc bởi trình đọc màn hình. */
export function KhoiGoXacNhan({
  maCan,
  value,
  onDoi,
  nhanNut,
  onXacNhan,
  dangXuLy = false,
}: {
  maCan: string;
  value: string;
  onDoi: (v: string) => void;
  nhanNut: string;
  onXacNhan: () => void;
  dangXuLy?: boolean;
}) {
  const dung = value.trim() === maCan;
  return (
    <div className="go-xac-nhan">
      <OChu
        nhan={`Gõ đúng "${maCan}" để xác nhận`}
        goiY={`Nút chỉ bật khi gõ đúng "${maCan}".`}
        value={value}
        autoComplete="off"
        onChange={(e) => onDoi(e.target.value)}
      />
      <Nut bien="nguy" khoa={!dung} lyDoKhoa={`Gõ đúng "${maCan}" để bật nút.`} dangXuLy={dangXuLy} onClick={onXacNhan}>
        {nhanNut}
      </Nut>
    </div>
  );
}

export function ThongBaoCoNguoiSua() {
  return (
    <ThongBao loai="loi" nhan="Có người vừa sửa">
      Có người vừa sửa mục này. Trang đã nạp lại dữ liệu mới nhất; xem lại rồi lưu lần nữa.
    </ThongBao>
  );
}

export const CAU_TU_CHOI_DON_VI =
  "Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được phần này. Cần đổi thì báo người hỗ trợ.";

export function ThongBaoTuChoiDonVi() {
  return <ThongBao loai="loi">{CAU_TU_CHOI_DON_VI}</ThongBao>;
}

/* ---------- Biểu việc và ô số liệu ---------- */

export type ChuKyViec = "KHONG_LAP" | "MOI_QUY" | "MOI_NAM";

export interface GiaTriViec {
  noiDung: string;
  tenRutGon: string;
  thoiHan: string;
  chuKy: ChuKyViec;
  canNop: string;
  coPdf: boolean;
  vanBanMat: boolean;
  kyBatDau: string;
}

const NHAN_CHU_KY: Record<ChuKyViec, string> = { KHONG_LAP: "Không lặp lại", MOI_QUY: "Mỗi quý", MOI_NAM: "Mỗi năm" };

export interface BieuViecQuanTriProps {
  gia: GiaTriViec;
  loi?: Partial<Record<keyof GiaTriViec, string>>;
  kyChon: { id: string; nhan: string }[];
  onDoi: <K extends keyof GiaTriViec>(truong: K, giaTri: GiaTriViec[K]) => void;
  laThem: boolean;
  thoiHanGhi?: string;
}

export function BieuViecQuanTri({ gia, loi = {}, kyChon, onDoi, laThem, thoiHanGhi }: BieuViecQuanTriProps) {
  return (
    <fieldset className="bieu-quan-tri">
      <legend className="sr-only">{laThem ? "Thêm việc" : "Sửa việc"}</legend>
      <OVietTiep
        nhan="Nội dung việc"
        toiDa={1000}
        value={gia.noiDung}
        loi={loi.noiDung}
        onChange={(e) => onDoi("noiDung", e.target.value)}
      />
      <OChu
        nhan="Tên rút gọn"
        maxLength={60}
        goiY="Bắt buộc với việc chung: trang Tổng quan dùng tên này."
        value={gia.tenRutGon}
        loi={loi.tenRutGon}
        onChange={(e) => onDoi("tenRutGon", e.target.value)}
      />
      <ONgay
        nhan="Thời hạn"
        goiY="Ghi ngày dạng dd/mm/yyyy. Có thể để trống với việc lặp lại không có hạn."
        value={gia.thoiHan}
        loi={loi.thoiHan}
        onChange={(e) => onDoi("thoiHan", e.target.value)}
      />
      {thoiHanGhi && <p className="bieu-quan-tri__ghi">Thời hạn hiển thị: {thoiHanGhi}</p>}
      <OChon nhan="Chu kỳ" value={gia.chuKy} onChange={(e) => onDoi("chuKy", e.target.value as ChuKyViec)}>
        {(Object.keys(NHAN_CHU_KY) as ChuKyViec[]).map((k) => (
          <option key={k} value={k}>
            {NHAN_CHU_KY[k]}
          </option>
        ))}
      </OChon>
      {gia.chuKy !== "KHONG_LAP" && (
        <OChon
          nhan="Kỳ bắt đầu"
          goiY="Việc lặp lại chỉ tính từ kỳ này."
          value={gia.kyBatDau}
          loi={loi.kyBatDau}
          onChange={(e) => onDoi("kyBatDau", e.target.value)}
        >
          {kyChon.map((k) => (
            <option key={k.id} value={k.id}>
              {k.nhan}
            </option>
          ))}
        </OChon>
      )}
      <OVietTiep nhan="Cần nộp" toiDa={300} value={gia.canNop} loi={loi.canNop} onChange={(e) => onDoi("canNop", e.target.value)} />
      <HopChon nhan="Phải có bản PDF" checked={gia.coPdf} loi={loi.coPdf} onChange={(e) => onDoi("coPdf", e.target.checked)} />
      <HopChon
        nhan="Chỉ đánh dấu gửi theo đường văn bản mật"
        checked={gia.vanBanMat}
        loi={loi.vanBanMat}
        onChange={(e) => onDoi("vanBanMat", e.target.checked)}
      />
    </fieldset>
  );
}

export interface GiaTriOSo {
  ma: string;
  ten: string;
  donViTinh: string;
  kieu: "DEM" | "TIEN";
  canCu: string;
  aiBao: string;
  bieu: "CHUNG" | "CONG_AN" | "VIEN_KIEM_SAT" | "TOA_AN";
  kyBatDau: string;
}

const NHAN_BIEU: Record<GiaTriOSo["bieu"], string> = {
  CHUNG: "Số chung",
  CONG_AN: "Số riêng: Công an",
  VIEN_KIEM_SAT: "Số riêng: Viện Kiểm sát",
  TOA_AN: "Số riêng: Tòa án",
};

export interface BieuOSoLieuQuanTriProps {
  gia: GiaTriOSo;
  loi?: Partial<Record<keyof GiaTriOSo, string>>;
  kyChon: { id: string; nhan: string }[];
  onDoi: <K extends keyof GiaTriOSo>(truong: K, giaTri: GiaTriOSo[K]) => void;
  laThem: boolean;
  /* Đợt 6 (21.4): ô chưa có số liệu nào thì mã, kiểu, thuộc biểu sửa được. Cờ do frontend tính. */
  suaDuocMaKieuBieu?: boolean;
  /* Lý do khóa mã, kiểu, thuộc biểu khi không sửa được (câu do máy chủ đặt; có mặc định). */
  lyDoKhoaMaKieuBieu?: string;
  /* Lý do khóa ô đơn vị tính (ví dụ đã có số liệu). Kiểu tiền luôn khóa ở "Triệu đồng". */
  khoaDonViTinh?: string;
  /* Mã kế tiếp gợi ý, ví dụ "S13". */
  maGoiY?: string;
  /* Cảnh báo khi chọn kỳ đã có báo cáo đã gửi (câu do máy chủ đặt). */
  canhBaoKy?: string;
}

const LY_KHOA_MA_KIEU_BIEU = "Mã, kiểu và thuộc biểu chỉ sửa được khi ô chưa có số liệu nào.";
const LY_KHOA_TIEN = "Kiểu tiền: đơn vị tính là Triệu đồng.";

export function BieuOSoLieuQuanTri({
  gia,
  loi = {},
  kyChon,
  onDoi,
  laThem,
  suaDuocMaKieuBieu = false,
  lyDoKhoaMaKieuBieu,
  khoaDonViTinh,
  maGoiY,
  canhBaoKy,
}: BieuOSoLieuQuanTriProps) {
  const khoaMaKieuBieu = laThem || suaDuocMaKieuBieu ? undefined : lyDoKhoaMaKieuBieu ?? LY_KHOA_MA_KIEU_BIEU;
  const laTien = gia.kieu === "TIEN";
  const khoaDVT = laTien ? LY_KHOA_TIEN : khoaDonViTinh;
  return (
    <fieldset className="bieu-quan-tri">
      <legend className="sr-only">{laThem ? "Thêm ô số liệu" : "Sửa ô số liệu"}</legend>
      <OChu
        nhan="Mã ô"
        goiY={khoaMaKieuBieu ?? (maGoiY ? `Mẫu: một chữ cái hoặc hơn, rồi một đến hai chữ số. Gợi ý: ${maGoiY}.` : "Mẫu: một chữ cái hoặc hơn, rồi một đến hai chữ số.")}
        value={gia.ma}
        disabled={Boolean(khoaMaKieuBieu)}
        loi={loi.ma}
        onChange={(e) => onDoi("ma", e.target.value)}
      />
      <OChu nhan="Tên ô" maxLength={200} value={gia.ten} loi={loi.ten} onChange={(e) => onDoi("ten", e.target.value)} />
      <OChu
        nhan="Đơn vị tính"
        maxLength={30}
        goiY={khoaDVT}
        value={laTien ? "Triệu đồng" : gia.donViTinh}
        disabled={Boolean(khoaDVT)}
        loi={loi.donViTinh}
        onChange={(e) => onDoi("donViTinh", e.target.value)}
      />
      <OChon
        nhan="Kiểu đếm"
        value={gia.kieu}
        disabled={Boolean(khoaMaKieuBieu)}
        goiY={khoaMaKieuBieu}
        loi={loi.kieu}
        onChange={(e) => onDoi("kieu", e.target.value as GiaTriOSo["kieu"])}
      >
        <option value="DEM">Đếm (số nguyên)</option>
        <option value="TIEN">Tiền (có hai chữ số lẻ)</option>
      </OChon>
      <OVietTiep nhan="Căn cứ" toiDa={300} value={gia.canCu} loi={loi.canCu} onChange={(e) => onDoi("canCu", e.target.value)} />
      <OChu nhan="Ai báo" maxLength={100} value={gia.aiBao} loi={loi.aiBao} onChange={(e) => onDoi("aiBao", e.target.value)} />
      <OChon
        nhan="Thuộc biểu"
        value={gia.bieu}
        disabled={Boolean(khoaMaKieuBieu)}
        goiY={khoaMaKieuBieu}
        loi={loi.bieu}
        onChange={(e) => onDoi("bieu", e.target.value as GiaTriOSo["bieu"])}
      >
        {(Object.keys(NHAN_BIEU) as GiaTriOSo["bieu"][]).map((k) => (
          <option key={k} value={k}>
            {NHAN_BIEU[k]}
          </option>
        ))}
      </OChon>
      {laThem && (
        <OChon
          nhan="Kỳ bắt đầu"
          goiY="Ô chỉ tính từ kỳ này trở đi."
          value={gia.kyBatDau}
          loi={loi.kyBatDau}
          onChange={(e) => onDoi("kyBatDau", e.target.value)}
        >
          {kyChon.map((k) => (
            <option key={k.id} value={k.id}>
              {k.nhan}
            </option>
          ))}
        </OChon>
      )}
      {canhBaoKy && (
        <ThongBao loai="canh" nhan="Kỳ đã có báo cáo">
          {canhBaoKy}
        </ThongBao>
      )}
    </fieldset>
  );
}

/* ---------- Ngưỡng cảnh báo ---------- */

export interface NguongMuc {
  /* Nhóm có tên, ví dụ "Số cao bất thường" hoặc "Tăng giảm so với quý trước"; các ngưỡng cùng nhóm đứng liền nhau. */
  nhom?: string;
  ma: string;
  nhan: string;
  giaiThich: string;
  khoang: string;
  macDinh: string;
  gia: string;
  loi?: string;
}

export function BieuNguongCanhBao({
  nguong,
  onDoi,
  onVeMacDinh,
  nutLuu,
}: {
  nguong: NguongMuc[];
  onDoi: (ma: string, gia: string) => void;
  onVeMacDinh: () => void;
  /* Nút "Lưu ngưỡng" của frontend: đặt cùng hàng với "Về mặc định". */
  nutLuu?: ReactNode;
}) {
  const nhoms: { ten: string; ds: NguongMuc[] }[] = [];
  for (const n of nguong) {
    const ten = n.nhom ?? "";
    const g = nhoms.find((x) => x.ten === ten);
    if (g) g.ds.push(n);
    else nhoms.push({ ten, ds: [n] });
  }
  const oNguong = (n: NguongMuc) => (
    <OChu
      key={n.ma}
      nhan={n.nhan}
      goiY={`${n.giaiThich} Cho phép: ${n.khoang}. Mặc định: ${n.macDinh}.`}
      inputMode="numeric"
      value={n.gia}
      loi={n.loi}
      onChange={(e) => onDoi(n.ma, e.target.value)}
    />
  );
  return (
    <section className="khoi nguong" aria-label="Các ngưỡng cảnh báo">
      <p className="nguong__ghi">Cảnh báo tính lại theo ngưỡng mới mỗi lần mở trang.</p>
      {nhoms.map((g) =>
        g.ten ? (
          <fieldset className="nguong__nhom" key={g.ten}>
            <legend>{g.ten}</legend>
            {g.ds.map(oNguong)}
          </fieldset>
        ) : (
          <div className="nguong__nhom" key="khong-nhom">
            {g.ds.map(oNguong)}
          </div>
        ),
      )}
      <div className="nhom-nut nguong__nut">
        <Nut onClick={onVeMacDinh}>Về mặc định</Nut>
        {nutLuu}
      </div>
    </section>
  );
}

/* ---------- Sao lưu ---------- */

export interface BanSaoLuu {
  gio: string;
  co: string;
  ketQua: "THANH_CONG" | "LOI";
  pdfThieu?: number;
}

/* chuaCoBan: hệ thống chưa từng có bản nào (lanGanNhat rỗng); khác với "quá 2 ngày chưa có bản mới". */
export function DaiCanhBaoSaoLuu({ soNgay = 2, chuaCoBan = false }: { soNgay?: number; chuaCoBan?: boolean }) {
  if (chuaCoBan) {
    return (
      <ThongBao loai="canh" nhan="Chưa có bản">
        Chưa có bản sao lưu nào. Vào Sao lưu để sao lưu ngay.
      </ThongBao>
    );
  }
  return (
    <ThongBao loai="canh" nhan="Chưa sao lưu">
      Chưa có bản sao lưu nào trong {soNgay} ngày. Vào Sao lưu để sao lưu ngay.
    </ThongBao>
  );
}

export function TinhTrangSaoLuu({
  lanGanNhat,
  canhBao,
  dangChay,
  onSaoLuuNgay,
  ban,
  dai = true,
}: {
  /* dai: đặt false khi trang đã hiện dải cảnh báo ở đầu khu Quản trị (tránh hai dải cùng nội dung). */
  dai?: boolean;
  /* Rỗng (null) khi chưa có bản nào: dải "Chưa có bản" và dòng "Chưa có bản nào". */
  lanGanNhat: string | null;
  /* Quá 2 ngày chưa có bản mới (khi đã có bản cũ). */
  canhBao: boolean;
  dangChay: boolean;
  onSaoLuuNgay: () => void;
  ban: BanSaoLuu[];
}) {
  return (
    <section className="khoi sao-luu" aria-label="Tình trạng và các bản sao lưu">
      {dai && (canhBao || lanGanNhat === null) && <DaiCanhBaoSaoLuu soNgay={2} chuaCoBan={lanGanNhat === null} />}
      <dl className="sao-luu__tinh-trang">
        <div>
          <dt>Bản gần nhất</dt>
          <dd>{lanGanNhat ?? "Chưa có bản nào"}</dd>
        </div>
      </dl>
      <div className="sao-luu__nut">
        <Nut dangXuLy={dangChay} onClick={onSaoLuuNgay}>
          {dangChay ? "Đang sao lưu…" : "Sao lưu ngay"}
        </Nut>
      </div>
      <div className="bang-tong-hop-wrap">
        <table className="bang-tong-hop bang-sao-luu">
          <caption>Các bản sao lưu</caption>
          <thead>
            <tr>
              <th scope="col">Giờ</th>
              <th scope="col">Cỡ</th>
              <th scope="col">Kết quả</th>
              <th scope="col">Tệp PDF thiếu</th>
            </tr>
          </thead>
          <tbody>
            {ban.length === 0 && (
              <tr>
                <td colSpan={4}>Chưa có bản nào.</td>
              </tr>
            )}
            {ban.map((b) => (
              <tr key={b.gio}>
                <th scope="row" data-nhan="Giờ">
                  {b.gio}
                </th>
                <td data-nhan="Cỡ">{b.co}</td>
                <td data-nhan="Kết quả">{b.ketQua === "THANH_CONG" ? "Xong" : "Lỗi"}</td>
                <td data-nhan="Tệp PDF thiếu">{b.pdfThieu ? `${b.pdfThieu} tệp` : "Không"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sao-luu__ghi">Phục hồi chỉ làm trên máy chủ, theo hướng dẫn sao lưu và phục hồi.</p>
    </section>
  );
}

/* ---------- Hướng dẫn ---------- */

export function HuongDanTrang({ mucLuc, children }: { mucLuc: { id: string; nhan: string }[]; children: ReactNode }) {
  return (
    <div className="huong-dan">
      <details className="huong-dan__muc-luc">
        <summary>Mục lục ({mucLuc.length} mục)</summary>
        <ol>
          {mucLuc.map((m) => (
            <li key={m.id}>
              <a href={`#${m.id}`}>{m.nhan}</a>
            </li>
          ))}
        </ol>
      </details>
      <div className="huong-dan__noi">{children}</div>
    </div>
  );
}

/* ---------- Việc không còn áp dụng (chỉ đọc) ---------- */

export function KhoiViecKhongConApDung({ dong }: { dong: { id: string; ma: string; ten: string; lyDo: string; xem?: ReactNode }[] }) {
  if (dong.length === 0) return null;
  return (
    <details className="khoi-khong-ap-dung">
      <summary>
        Việc không còn áp dụng <span className="khoi-khong-ap-dung__so">({dong.length})</span>
      </summary>
      <ul className="khoi-khong-ap-dung__ds">
        {dong.map((d) => (
          <li key={d.id}>
            <span className="khoi-khong-ap-dung__ma">{d.ma}</span> {d.ten}
            <span className="khoi-khong-ap-dung__ly"> {d.lyDo}</span>
            {d.xem}
          </li>
        ))}
      </ul>
    </details>
  );
}

export function DaiChiXemViec() {
  return <ThongBao loai="luu-y">Việc này không còn áp dụng cho đơn vị. Chỉ xem được.</ThongBao>;
}

/* ---------- Sửa đơn vị (mục 21.6) ---------- */

export interface BieuDonViQuanTriProps {
  ten: string;
  loai: string;
  cacLoai: { ma: string; nhan: string }[];
  /* 13 nhóm việc riêng: chọn nhiều. */
  nhomRieng: { ma: string; nhan: string }[];
  chonNhom: string[];
  /* Đợt 6: mục đã có kết quả trong báo cáo đã gửi: ô vẫn hiện, bị khóa, có lý do (theo mã nhóm). */
  khoaNhom?: Record<string, string>;
  bieu: string;
  cacBieu: { ma: string; nhan: string }[];
  /* Lý do khóa biểu số riêng (đã có báo cáo đã gửi hoặc đã xác nhận). */
  khoaBieu?: string;
  /* Lý do khóa ô Loại đơn vị (ví dụ đã có báo cáo đã gửi); ô hiện bị khóa kèm lý do, như các ô khóa khác. */
  khoaLoai?: string;
  loi?: { ten?: string; loai?: string; nhom?: string; bieu?: string };
  onDoiTen: (ten: string) => void;
  onDoiLoai: (loai: string) => void;
  onDoiNhom: (ma: string, chon: boolean) => void;
  onDoiBieu: (bieu: string) => void;
}

export function BieuDonViQuanTri({
  ten,
  loai,
  cacLoai,
  nhomRieng,
  chonNhom,
  khoaNhom = {},
  bieu,
  cacBieu,
  khoaBieu,
  khoaLoai,
  loi = {},
  onDoiTen,
  onDoiLoai,
  onDoiNhom,
  onDoiBieu,
}: BieuDonViQuanTriProps) {
  const idNhom = "bieu-don-vi-nhom";
  return (
    <fieldset className="bieu-quan-tri">
      <legend className="sr-only">Sửa đơn vị</legend>
      <OChu nhan="Tên đơn vị" maxLength={200} value={ten} loi={loi.ten} onChange={(e) => onDoiTen(e.target.value)} />
      <OChon
        nhan="Loại đơn vị"
        value={loai}
        disabled={Boolean(khoaLoai)}
        goiY={khoaLoai ?? "Đổi loại: số của đơn vị ở mọi kỳ chuyển sang loại mới trong bảng tổng hợp. Tổng toàn tỉnh không đổi."}
        loi={loi.loai}
        onChange={(e) => onDoiLoai(e.target.value)}
      >
        {cacLoai.map((l) => (
          <option key={l.ma} value={l.ma}>
            {l.nhan}
          </option>
        ))}
      </OChon>
      <fieldset className="bieu-quan-tri__nhom" aria-describedby={loi.nhom ? idNhom : undefined} aria-invalid={loi.nhom ? true : undefined}>
        <legend>Mục việc riêng</legend>
        {nhomRieng.map((n) => (
          <HopChon
            key={n.ma}
            nhan={n.nhan}
            checked={chonNhom.includes(n.ma)}
            disabled={Boolean(khoaNhom[n.ma])}
            goiY={khoaNhom[n.ma]}
            onChange={(e) => onDoiNhom(n.ma, e.target.checked)}
          />
        ))}
        {loi.nhom && (
          <ThongBao id={idNhom} loai="loi">
            {loi.nhom}
          </ThongBao>
        )}
      </fieldset>
      <OChon nhan="Biểu số riêng" value={bieu} disabled={Boolean(khoaBieu)} goiY={khoaBieu} loi={loi.bieu} onChange={(e) => onDoiBieu(e.target.value)}>
        {cacBieu.map((b) => (
          <option key={b.ma} value={b.ma}>
            {b.nhan}
          </option>
        ))}
      </OChon>
      <p className="bieu-quan-tri__ghi">Tên đăng nhập của tài khoản đơn vị không đổi theo tên mới.</p>
    </fieldset>
  );
}

/* ---------- Đợt 7: câu báo chờ khi máy chủ giới hạn (429) ---------- */

/* Dùng chung cho mọi nơi máy chủ bảo chờ: đăng nhập, lưu nháp, tải tệp, sao lưu, tổng quan.
   Loại cảnh báo (vàng), nhãn "Chờ một lát", câu của máy chủ giữ nguyên. Nút "Thử lại" 44 px, khóa tới lúc được phép.
   Vùng báo là role status (đọc lịch sự, không cướp tiêu điểm). Tiêu điểm không tự nhảy; người dùng bấm Tab tới nút. */
export function ThongBaoGioiHan({
  cau,
  onThuLai,
  khoaThuLai = false,
  dangThuLai = false,
}: {
  cau: string;
  onThuLai?: () => void;
  khoaThuLai?: boolean;
  dangThuLai?: boolean;
}) {
  return (
    <ThongBao loai="canh" nhan="Chờ một lát">
      {cau}
      {onThuLai && (
        <span className="thong-bao__hanh">
          <Nut onClick={onThuLai} khoa={khoaThuLai} lyDoKhoa={khoaThuLai ? "Chờ hết thời gian máy chủ yêu cầu rồi thử lại." : undefined} dangXuLy={dangThuLai}>
            Thử lại
          </Nut>
        </span>
      )}
    </ThongBao>
  );
}
