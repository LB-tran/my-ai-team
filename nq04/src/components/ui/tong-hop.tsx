/* Tổng hợp của Ban (ARCHITECTURE.md mục 20; GIAO-DIEN.md mục 9.1, 9.2, 9.3, 10.1 đến 10.5, 22).
   Trình bày thuần: không gọi API, không sắp theo số, không xếp hạng (không có chữ "hạng", "top", "cao nhất", "thấp nhất").
   Mọi con số bấm được là liên kết: người gọi truyền renderLienKet(khoa, chu) (ví dụ một Link của React Router mang lớp
   so-bam). Số là null thì hiện chữ thay thế (nhanRong) và không bấm. Kích thước đặt bằng thuộc tính SVG hoặc <meter>,
   không dùng thuộc tính style.

   Thành phần và props chính:
   - SoLienKet(chu, khoa?, renderLienKet?, nhanRong?): số một ô; chu null hiện nhanRong ("–" mặc định).
   - ThanhTienDo(tieu?, nhanPhu?, kieu?: "NHIEU" | "HAI_DOAN" | "NHAC_QUY_IV", nhom[{ma, nhan, so, khoa?}], tong?, nhanPhai?{chu, khoa?}, cau?, renderLienKet?). Bỏ tieu thì thanh nằm dưới tiêu đề của thanh trước.
   - BieuDoCotQuy(quy[{nhan, gia, chu, khoa?}], cauSoSanh?, renderLienKet?).
   - DaiLoaiDonVi(loai[{ten, gia, chu, khoa?, dongPhu?}], renderLienKet?).
   - BangSoTongHop(tieu, cot[], dong[{nhan, o[{chu, khoa?, nhanRong?}]}], cong?, renderLienKet?): bảng đếm (9.1, 9.2).
   - BangTungDonVi(cot[], cotDayDu?[], dong[{id, ten, loai, o[{chu, muc, cao, khoa?}], tinhTrang, khongSo?}], cong[{chu, khoa?}], nhanCong?, renderLienKet?, renderTen?, ghiChuCong?, ghiChu?). Điện thoại dùng danh sách thu gọn.
   - ChuThichDamNhat({gon?}).
   - KhoiDanhSachDonVi(tieu, con?, cot?[], cong?, dong[{id, ten, loai, phan?: (string|null)[] | string, tenLienKet?, lienKetPhu?}], rong?, quayLai?).
   - KhoiKhoKhanDeXuat(dong[{id, ten, loai, tinhTrang, khoKhan, deXuat, tenLienKet?}]).
   - VongTinhHinhBaoCao(doan[{ma, nhan, so, khoa?}], giua, renderLienKet?): vòng kiểu mặt trống, bốn đoạn.
   - KhoiViecCanXuLyTruoc(dong[{nhan, so, cau, khoa?}], renderLienKet?): tám dòng.
   - CauSoLieuTongHop(da, tong): "Số liệu tổng hợp đang tính trên X/Y đơn vị đã xác nhận."
   - ChonKyTongHop(ky[{id, nhan}], kyChon, onDoi).
   - KhoiXuatBaoCao(ky, kyChon, onDoiKy, onXuat, dangXuat?) và BangSoLieuCacQuy(quy, hang[{nhan, cac[], tuDauNam, mucGiua, tinhDen?}], ghiChu?). */

import type { ReactNode } from "react";
import { ghepLop, soVi } from "./ghep-lop";
import { Nut } from "./nut";
import { OChon } from "./bieu-mau";

export type MaNhomDem =
  | "HOAN_THANH" | "DANG_LAM_CON_HAN" | "QUA_HAN" | "CHUA_CO_SO_LIEU" | "THIEU_BAN_KE_HOACH" | "CHO_XAC_NHAN" | "KHONG_PHAT_SINH";

type RenderLienKet = (khoa: string, chu: string) => ReactNode;

export function SoLienKet({
  chu,
  khoa = null,
  renderLienKet,
  nhanRong = "–",
}: {
  chu: string | null;
  khoa?: string | null;
  renderLienKet?: RenderLienKet;
  nhanRong?: string;
}) {
  if (chu === null) return <span className="so-chua">{nhanRong}</span>;
  if (khoa && renderLienKet) return <>{renderLienKet(khoa, chu)}</>;
  return <span className="so-tinh">{chu}</span>;
}

/* Giữ tên cũ cho tương thích với trang mẫu đợt 5 trước đó. */
export const SoBam = SoLienKet;

function lopMa(ma: string): string {
  return ma.toLowerCase().replace(/_/g, "-");
}

export interface ThanhTienDoProps {
  /* Bỏ trống (undefined) khi thanh này nằm dưới tiêu đề của thanh trước, ví dụ việc vừa có thời hạn vừa mỗi quý. */
  tieu?: string;
  /* Nhãn nhỏ phía trên thanh khi không có tiêu đề riêng, ví dụ "Việc có thời hạn" hoặc "Việc mỗi quý". */
  nhanPhu?: string;
  kieu?: "NHIEU" | "HAI_DOAN" | "NHAC_QUY_IV";
  nhom: { ma: string; nhan: string; so: number | null; khoa?: string | null }[];
  tong?: number;
  nhanPhai?: { chu: string; khoa?: string | null };
  cau?: string;
  renderLienKet?: RenderLienKet;
}

export function ThanhTienDo({ tieu, nhanPhu, kieu = "NHIEU", nhom, tong, nhanPhai, cau, renderLienKet }: ThanhTienDoProps) {
  const coTieu = tieu !== undefined;
  if (kieu === "NHAC_QUY_IV") {
    return (
      <figure className="thanh-tien-do">
        {coTieu && <figcaption className="thanh-tien-do__tieu">{tieu}</figcaption>}
        {!coTieu && nhanPhu && <p className="thanh-tien-do__nhan-phu">{nhanPhu}</p>}
        <p className="thanh-tien-do__nhac">Nhắc ở quý IV.</p>
      </figure>
    );
  }
  const tongSo = nhom.reduce((s, n) => s + (n.so ?? 0), 0) || 1;
  let x = 0;
  return (
    <figure className={ghepLop("thanh-tien-do", !coTieu && "thanh-tien-do--tiep")}>
      {coTieu ? (
        <figcaption className="thanh-tien-do__tieu">
          {tieu}
          {tong !== undefined && <>: {soVi(tong)} việc</>}
          {nhanPhai && (
            <span className="thanh-tien-do__phai">
              {" "}
              <SoLienKet chu={nhanPhai.chu} khoa={nhanPhai.khoa} renderLienKet={renderLienKet} />
            </span>
          )}
        </figcaption>
      ) : (
        (nhanPhu || tong !== undefined) && (
          <p className="thanh-tien-do__nhan-phu">
            {nhanPhu}
            {tong !== undefined && <>{nhanPhu ? ": " : ""}{soVi(tong)} việc</>}
          </p>
        )
      )}
      {coTieu && nhanPhu && <p className="thanh-tien-do__nhan-phu">{nhanPhu}</p>}
      <svg className="thanh-tien-do__hinh" viewBox="0 0 1000 16" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {nhom.map((n) => {
          if (n.so === null || n.so === 0) return null;
          const w = (n.so / tongSo) * 1000;
          const el = <rect key={n.ma} className={`thanh-tien-do__doan thanh-tien-do__doan--${lopMa(n.ma)}`} x={x} y="0" width={w} height="16" />;
          x += w;
          return el;
        })}
      </svg>
      <ul className="thanh-tien-do__chu-giai">
        {nhom.map((n) => (
          <li key={n.ma}>
            <span className={`thanh-tien-do__o thanh-tien-do__o--${lopMa(n.ma)}`} aria-hidden="true" />
            {n.nhan}:{"\u00A0\u2060"}
            <SoLienKet chu={n.so === null ? null : soVi(n.so)} khoa={n.khoa} renderLienKet={renderLienKet} nhanRong="Chưa có số liệu" />
          </li>
        ))}
      </ul>
      {cau && <p className="thanh-tien-do__cau">{cau}</p>}
    </figure>
  );
}

export interface BieuDoCotQuyProps {
  quy: { nhan: string; gia: number | null; chu: string | null; khoa?: string | null }[];
  cauSoSanh?: string;
  renderLienKet?: RenderLienKet;
}

const CAO_COT = 120;

export function BieuDoCotQuy({ quy, cauSoSanh, renderLienKet }: BieuDoCotQuyProps) {
  const max = Math.max(1, ...quy.map((q) => q.gia ?? 0));
  return (
    <figure className="bieu-do-cot">
      <div className="bieu-do-cot__doc">
        {quy.map((q) => {
          /* Mỗi quý là một cột cùng cấu trúc (hình, số, nhãn) nên chân cột và nhãn luôn thẳng hàng. */
          const h = q.gia === null ? 0 : Math.round((q.gia / max) * (CAO_COT - 4));
          return (
            <div className="bieu-do-cot__o" key={q.nhan}>
              <svg className="bieu-do-cot__hinh" viewBox={`0 0 64 ${CAO_COT}`} aria-hidden="true" focusable="false">
                {h > 0 && <rect className="bieu-do-cot__cot" x="10" y={CAO_COT - h} width="44" height={h} />}
                <rect className="bieu-do-cot__chan" x="0" y={CAO_COT - 1} width="64" height="1" />
              </svg>
              <span className="bieu-do-cot__so">
                <SoLienKet chu={q.chu} khoa={q.khoa} renderLienKet={renderLienKet} nhanRong="–" />
              </span>
              <span className="bieu-do-cot__nhan">{q.nhan}</span>
            </div>
          );
        })}
      </div>
      <div className="bieu-do-cot__ngang">
        {quy.map((q) => (
          <div className="bieu-do-cot__thanh" key={q.nhan}>
            <p>
              <span className="bieu-do-cot__nhan">{q.nhan}</span>{" "}
              <span className="bieu-do-cot__so">
                <SoLienKet chu={q.chu} khoa={q.khoa} renderLienKet={renderLienKet} nhanRong="–" />
              </span>
            </p>
            {q.gia !== null && <meter min={0} max={max} value={q.gia} aria-label={`${q.nhan}: ${q.chu}`} />}
          </div>
        ))}
      </div>
      {cauSoSanh && <figcaption className="bieu-do-cot__cau">{cauSoSanh}</figcaption>}
    </figure>
  );
}

export interface DaiLoaiDonViProps {
  loai: { ten: string; gia: number | null; chu: string | null; khoa?: string | null; dongPhu?: string | null }[];
  renderLienKet?: RenderLienKet;
}

export function DaiLoaiDonVi({ loai, renderLienKet }: DaiLoaiDonViProps) {
  const max = Math.max(1, ...loai.map((l) => l.gia ?? 0));
  return (
    <ul className="dai-loai-dv">
      {loai.map((l) => (
        <li key={l.ten}>
          <p className="dai-loai-dv__ten">{l.ten}</p>
          <p className="dai-loai-dv__so">
            <SoLienKet chu={l.chu} khoa={l.khoa} renderLienKet={renderLienKet} nhanRong="Chưa có số liệu" />
          </p>
          {l.dongPhu && <p className="dai-loai-dv__chu">{l.dongPhu}</p>}
          {l.gia !== null && <meter min={0} max={max} value={l.gia} aria-label={`${l.ten}: ${l.chu}`} />}
        </li>
      ))}
    </ul>
  );
}

export interface BangSoTongHopProps {
  tieu: string;
  cot: string[];
  /* tomTat: câu tóm tắt của dòng trên điện thoại khi gonTrenDienThoai (ví dụ "12 đơn vị, 7 chưa nộp"). */
  dong: { nhan: string; tomTat?: string; o: { chu: string | null; khoa?: string | null; nhanRong?: string }[] }[];
  cong?: { chu: string | null; khoa?: string | null }[];
  /* Nhãn dòng cộng do người gọi truyền; mặc định "Cộng". */
  nhanCong?: string;
  /* Câu tóm tắt của dòng cộng trên điện thoại (khối đóng sẵn); không truyền thì chỉ có nhãn. */
  tomTatCong?: string;
  /* Dưới 720px: mỗi dòng là một khối đóng sẵn (summary: nhãn và tomTat), mở ra thấy các cặp nhãn, số. Không đặt liên kết trong summary. */
  gonTrenDienThoai?: boolean;
  renderLienKet?: RenderLienKet;
}

export function BangSoTongHop({ tieu, cot, dong, cong, nhanCong = "Cộng", tomTatCong, gonTrenDienThoai = false, renderLienKet }: BangSoTongHopProps) {
  return (
    <div className="bang-tong-hop-wrap">
      <table className={ghepLop("bang-tong-hop bang-so-tong-hop", gonTrenDienThoai && "bang-tong-ban")}>
        <caption>{tieu}</caption>
        <thead>
          <tr>
            <th scope="col" />
            {cot.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dong.map((d) => (
            <tr key={d.nhan}>
              <th scope="row">{d.nhan}</th>
              {d.o.map((o, i) => (
                <td key={i} data-nhan={cot[i] ?? ""}>
                  <SoLienKet chu={o.chu} khoa={o.khoa} renderLienKet={renderLienKet} nhanRong={o.nhanRong} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {cong && (
          <tfoot>
            <tr>
              <th scope="row">{nhanCong}</th>
              {cong.map((c, i) => (
                <td key={i} data-nhan={cot[i] ?? ""}>
                  <SoLienKet chu={c.chu} khoa={c.khoa} renderLienKet={renderLienKet} nhanRong="Chưa có số liệu" />
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
      {gonTrenDienThoai && (
        <div className="bang-so-dt">
          <p className="bang-so-dt__tieu">{tieu}</p>
          {dong.map((d) => (
            <details className="bang-so-dt__dv" key={d.nhan}>
              <summary>
                <span className="bang-so-dt__nhan">{d.nhan}</span>
                {d.tomTat && <span className="bang-so-dt__tom">{d.tomTat}</span>}
              </summary>
              <dl className="bang-so-dt__cap">
                {d.o.map((o, i) => (
                  <div key={i}>
                    <dt>{cot[i] ?? ""}</dt>
                    <dd>
                      <SoLienKet chu={o.chu} khoa={o.khoa} renderLienKet={renderLienKet} nhanRong={o.nhanRong} />
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
          {cong && (
            <details className="bang-so-dt__cong">
              <summary>
                <span className="bang-so-dt__nhan">{nhanCong}</span>
                {tomTatCong && <span className="bang-so-dt__tom">{tomTatCong}</span>}
              </summary>
              <dl className="bang-so-dt__cap">
                {cong.map((c, i) => (
                  <div key={i}>
                    <dt>{cot[i] ?? ""}</dt>
                    <dd>
                      <SoLienKet chu={c.chu} khoa={c.khoa} renderLienKet={renderLienKet} nhanRong="Chưa có số liệu" />
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

/* Ba mức đậm nhạt có dấu hiệu ngoài màu: số vạch (1, 2, 3). Mức 0 không tô, không vạch. */
function Vach({ muc }: { muc: 0 | 1 | 2 | 3 }) {
  if (muc === 0) return null;
  return (
    <svg className="vach" viewBox="0 0 12 14" aria-hidden="true" focusable="false">
      {Array.from({ length: muc }).map((_, i) => (
        <rect key={i} x={i * 4} y={0} width={3} height={14} />
      ))}
    </svg>
  );
}

export type OTungDonVi = { chu: string | null; muc: 0 | 1 | 2 | 3; cao: boolean; khoa?: string | null };

export interface BangTungDonViProps {
  cot: string[];
  /* Tên đầy đủ của từng cột, ví dụ "S01. Cuộc kiểm tra, giám sát": nhãn trên điện thoại. Mặc định là cot. */
  cotDayDu?: string[];
  dong: {
    id: number;
    ten: string;
    loai: string;
    o: OTungDonVi[];
    tinhTrang: string;
    /* Chưa nộp hoặc đang bị trả lại: không có số, các ô gộp thành một chữ (ví dụ "Chưa nộp báo cáo"). Khi có, o bị bỏ qua. */
    khongSo?: string;
  }[];
  cong: { chu: string | null; khoa?: string | null }[];
  /* Nhãn dòng cộng do người gọi truyền; mặc định "Cộng". */
  nhanCong?: string;
  renderLienKet?: RenderLienKet;
  renderTen?: (id: number, ten: string) => ReactNode;
  ghiChuCong?: string;
  ghiChu?: string;
}

function OSoTungDonVi({ o, renderLienKet }: { o: OTungDonVi; renderLienKet?: RenderLienKet }) {
  if (o.chu === null) {
    return (
      <span className="so-chua">
        –<span className="sr-only"> Chưa có số liệu</span>
      </span>
    );
  }
  return (
    <>
      <span className="o-tong__so">
        <SoLienKet chu={o.chu} khoa={o.khoa} renderLienKet={renderLienKet} />
      </span>
      <Vach muc={o.muc} />
    </>
  );
}

export function BangTungDonVi({ cot, cotDayDu, dong, cong, nhanCong = "Cộng", renderLienKet, renderTen, ghiChuCong, ghiChu }: BangTungDonViProps) {
  const nhan = (i: number) => cotDayDu?.[i] ?? cot[i] ?? "";
  return (
    <div className="bang-tong-hop-wrap">
      {/* Khung bảng (từ 720px) tách khỏi danh sách thu gọn của điện thoại: dưới 720px khung bị ẩn bằng CSS
          nên không là điểm dừng Tab (INFO-116). Khung cuộn ngang được bằng bàn phím. */}
      <div className="bang-tong-khung" role="region" aria-label="Bảng từng đơn vị" tabIndex={0}>
      <table className="bang-tong-hop bang-tong-ban">
        <caption>Bảng từng đơn vị</caption>
        <thead>
          <tr>
            <th scope="col">Đơn vị</th>
            <th scope="col">Loại</th>
            {cot.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
            <th scope="col">Tình trạng báo cáo</th>
          </tr>
        </thead>
        <tbody>
          {dong.map((d) => (
            <tr key={d.id}>
              <th scope="row">{renderTen ? renderTen(d.id, d.ten) : d.ten}</th>
              <td>{d.loai}</td>
              {d.khongSo ? (
                <td colSpan={cot.length} className="bang-tong-hop__khong-so">
                  <span className="bang-tong-hop__khong-so-chu">{d.khongSo}</span>
                </td>
              ) : (
                d.o.map((o, i) => (
                  <td key={i} className={ghepLop("o-tong", `o-tong--${o.muc}`, o.cao && "o-tong--cao")}>
                    <OSoTungDonVi o={o} renderLienKet={renderLienKet} />
                    {o.cao && <span className="o-tong__cao">Cao bất thường</span>}
                  </td>
                ))
              )}
              <td>{d.tinhTrang}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{nhanCong}</th>
            <td />
            {cong.map((c, i) => (
              <td key={i} className="o-tong-cong">
                <SoLienKet chu={c.chu} khoa={c.khoa} renderLienKet={renderLienKet} nhanRong="Chưa có số liệu" />
              </td>
            ))}
            <td />
          </tr>
        </tfoot>
      </table>
      </div>
      <div className="bang-tong-dt">
        <p className="bang-tong-dt__ten-bang">Bảng từng đơn vị</p>
        {dong.map((d) => (
          <details className="bang-tong-dt__dv" key={d.id}>
            <summary>
              <span className="bang-tong-dt__ten">{d.ten}</span>
              <span className="bang-tong-dt__loai">{d.loai}</span>
              <span className="bang-tong-dt__tinh">{d.tinhTrang}</span>
              {d.o.some((o) => o.cao) && <span className="o-tong__cao">Cao bất thường</span>}
            </summary>
            <div className="bang-tong-dt__noi">
              {renderTen && <p className="bang-tong-dt__lien">{renderTen(d.id, d.ten)}</p>}
              {d.khongSo ? (
                <p className="bang-tong-hop__khong-so">{d.khongSo}</p>
              ) : (
                <dl className="bang-tong-dt__so">
                  {d.o.map((o, i) => (
                    <div key={i} className={ghepLop("bang-tong-dt__o", `o-tong--${o.muc}`, o.cao && "o-tong--cao")}>
                      <dt>{nhan(i)}</dt>
                      <dd>
                        <OSoTungDonVi o={o} renderLienKet={renderLienKet} />
                        {o.cao && <span className="o-tong__cao">Cao bất thường</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </details>
        ))}
        <div className="bang-tong-dt__cong">
          <p className="bang-tong-dt__tieu">{nhanCong}</p>
          <dl className="bang-tong-dt__so">
            {cong.map((c, i) => (
              <div key={i} className="bang-tong-dt__o">
                <dt>{nhan(i)}</dt>
                <dd>
                  <SoLienKet chu={c.chu} khoa={c.khoa} renderLienKet={renderLienKet} nhanRong="Chưa có số liệu" />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {ghiChuCong && <p className="bang-tong-hop__ghi">{ghiChuCong}</p>}
      {ghiChu && <p className="bang-tong-hop__ghi">{ghiChu}</p>}
    </div>
  );
}

/* gon: đặt trong khối thu gọn "Ý nghĩa các cột" (mặc định đóng, mọi màn hình). */
export function ChuThichDamNhat({ gon = false }: { gon?: boolean }) {
  const danh = (
    <ul className="chu-thich-dam-nhat">
      <li>
        <span className="so-chua chu-thich-o">–</span> "–": chưa có số liệu.
      </li>
      <li>
        <span className="o-tong o-tong--0 chu-thich-o">0</span> Không tô: số là 0, hoặc số lớn nhất của cột dưới 4.
      </li>
      <li>
        <span className="o-tong o-tong--1 chu-thich-o">
          <Vach muc={1} />
        </span>{" "}
        Một vạch: đến 1/3 số lớn nhất của cột.
      </li>
      <li>
        <span className="o-tong o-tong--2 chu-thich-o">
          <Vach muc={2} />
        </span>{" "}
        Hai vạch: đến 2/3 số lớn nhất.
      </li>
      <li>
        <span className="o-tong o-tong--3 chu-thich-o">
          <Vach muc={3} />
        </span>{" "}
        Ba vạch: trên 2/3 số lớn nhất. Ô cao bất thường không tính vào cột và có chữ "Cao bất thường".
      </li>
    </ul>
  );
  if (!gon) return danh;
  return (
    <details className="chu-thich-gon">
      <summary>Ý nghĩa các cột</summary>
      {danh}
    </details>
  );
}

export interface KhoiDanhSachDonViProps {
  tieu: string;
  con?: string;
  cot?: string[];
  cong?: (string | null)[];
  dong: { id: number; ten: string; loai: string; phan?: (string | null)[] | string; tenLienKet?: ReactNode; lienKetPhu?: ReactNode }[];
  rong?: string;
  quayLai?: ReactNode;
}

export function KhoiDanhSachDonVi({ tieu, con, cot, cong, dong, rong = "Không có đơn vị nào.", quayLai }: KhoiDanhSachDonViProps) {
  return (
    <section className="khoi danh-sach-dv" aria-labelledby="danh-sach-dv-tieu">
      <h2 id="danh-sach-dv-tieu">
        {tieu}
        {con !== undefined && <span className="danh-sach-dv__con"> {con}</span>}
      </h2>
      {quayLai}
      {dong.length === 0 ? (
        <p className="bang-rong">{rong}</p>
      ) : cot ? (
        <div className="bang-tong-hop-wrap">
          <table className="bang-tong-hop">
            <caption>{tieu}</caption>
            <thead>
              <tr>
                <th scope="col">Đơn vị</th>
                {cot.map((c) => (
                  <th scope="col" key={c}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dong.map((d) => (
                <tr key={d.id}>
                  <th scope="row" data-nhan="Đơn vị">
                    {d.tenLienKet ?? d.ten}
                    <span className="danh-sach-dv__loai"> · {d.loai}</span>
                    {d.lienKetPhu}
                  </th>
                  {(Array.isArray(d.phan) ? d.phan : [d.phan ?? null]).map((p, i) => (
                    <td key={i} data-nhan={cot[i] ?? ""}>
                      {p ?? "–"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {cong && (
              <tfoot>
                <tr>
                  <th scope="row">Cộng</th>
                  {cong.map((c, i) => (
                    <td key={i} data-nhan={cot[i] ?? ""}>
                      {c ?? "–"}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      ) : (
        <ul className="danh-sach-dv__ds">
          {dong.map((d) => (
            <li key={d.id}>
              {d.tenLienKet ?? <strong>{d.ten}</strong>} <span className="danh-sach-dv__loai">· {d.loai}</span>
              {d.lienKetPhu}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function KhoiKhoKhanDeXuat({
  dong,
}: {
  dong: { id: number; ten: string; loai: string; tinhTrang: string; khoKhan: string | null; deXuat: string | null; tenLienKet?: ReactNode }[];
}) {
  return (
    <section className="khoi kho-khan-dx" aria-labelledby="kho-khan-tieu">
      <h2 id="kho-khan-tieu">Khó khăn, đề xuất</h2>
      {dong.length === 0 && <p className="bang-rong">Không có đơn vị nào.</p>}
      {dong.map((d) => (
        <article className="kho-khan-dx__dong" key={d.id}>
          <h3>
            {d.tenLienKet ?? d.ten} <span className="danh-sach-dv__loai">· {d.loai}</span>
          </h3>
          <p className="kho-khan-dx__tinh-trang">Tình trạng báo cáo: {d.tinhTrang}</p>
          {d.khoKhan && (
            <>
              <h4>Khó khăn, vướng mắc</h4>
              <p className="kho-khan-dx__chu">{d.khoKhan}</p>
            </>
          )}
          {d.deXuat && (
            <>
              <h4>Đề xuất, kiến nghị</h4>
              <p className="kho-khan-dx__chu">{d.deXuat}</p>
            </>
          )}
        </article>
      ))}
    </section>
  );
}

/* Vòng kiểu mặt trống (mục 10.1): bốn đoạn, số giữa vòng là HTML; chú giải có số của mọi đoạn kể cả 0. */
export function VongTinhHinhBaoCao({
  doan,
  giua,
  renderLienKet,
}: {
  doan: { ma: string; nhan: string; so: number; khoa?: string | null }[];
  giua: string;
  renderLienKet?: RenderLienKet;
}) {
  const tong = doan.reduce((s, d) => s + d.so, 0) || 1;
  /* Bán kính nét 86, độ dày 18: lòng vòng rộng khoảng 64% chiều rộng, đủ cho "192/192". */
  let dauDoan = 0;
  return (
    <figure className="vong-tinh-hinh">
      <div className="vong-tinh-hinh__vung">
        <svg className="vong-tinh-hinh__hinh" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
          <circle className="vong-tinh-hinh__ray" cx="120" cy="120" r="86" fill="none" strokeWidth="18" />
          {doan.map((d) => {
            if (d.so === 0) return null;
            const doDai = d.so / tong;
            const el = (
              <circle
                key={d.ma}
                className={`vong-tinh-hinh__doan vong-tinh-hinh__doan--${lopMa(d.ma)}`}
                cx="120"
                cy="120"
                r="86"
                fill="none"
                strokeWidth="18"
                pathLength={20}
                strokeDasharray={`${doDai * 20} 20`}
                strokeDashoffset={-dauDoan * 20}
                transform="rotate(-90 120 120)"
              />
            );
            dauDoan += doDai;
            return el;
          })}
        </svg>
        <p className="vong-tinh-hinh__giua">{giua}</p>
      </div>
      <ul className="vong-tinh-hinh__chu-giai">
        {doan.map((d) => (
          <li key={d.ma}>
            <span className={`vong-tinh-hinh__o vong-tinh-hinh__o--${lopMa(d.ma)}`} aria-hidden="true" />
            <span className="vong-tinh-hinh__nhan">{d.nhan}:{"\u00A0\u2060"}</span>
            <SoLienKet chu={String(d.so)} khoa={d.khoa} renderLienKet={renderLienKet} />
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function KhoiViecCanXuLyTruoc({ dong, renderLienKet }: { dong: { nhan: string; so: number | null; cau: string; khoa?: string | null }[]; renderLienKet?: RenderLienKet }) {
  return (
    <section className="khoi viec-can-xu-ly" aria-labelledby="viec-can-xu-ly-tieu">
      <h2 id="viec-can-xu-ly-tieu">Việc cần xử lý trước</h2>
      <ul>
        {dong.map((d) => (
          <li key={d.nhan}>
            <span className="viec-can-xu-ly__nhan">{d.nhan}</span>{" "}
            <SoLienKet chu={d.so === null ? null : soVi(d.so)} khoa={d.khoa} renderLienKet={renderLienKet} nhanRong="–" />
            <p className="viec-can-xu-ly__cau">{d.cau}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CauSoLieuTongHop({ da, tong }: { da: number; tong: number }) {
  return <p className="cau-so-lieu-tong-hop">Số liệu tổng hợp đang tính trên {da}/{tong} đơn vị đã xác nhận.</p>;
}

export function ChonKyTongHop({ ky, kyChon, onDoi }: { ky: { id: number; nhan: string }[]; kyChon: number; onDoi: (id: number) => void }) {
  return (
    <OChon nhan="Kỳ" value={kyChon} onChange={(e) => onDoi(Number(e.target.value))}>
      {ky.map((k) => (
        <option key={k.id} value={k.id}>
          {k.nhan}
        </option>
      ))}
    </OChon>
  );
}

export function KhoiXuatBaoCao({
  ky,
  kyChon,
  onDoiKy,
  onXuat,
  dangXuat = false,
}: {
  ky: { id: number; nhan: string }[];
  kyChon: number;
  onDoiKy: (id: number) => void;
  onXuat: (loai: "excel-so-lieu" | "excel-nhiem-vu" | "excel-dan-nha-dat" | "word") => void;
  dangXuat?: boolean;
}) {
  return (
    <section className="khoi xuat-bao-cao" aria-labelledby="xuat-bc-tieu">
      <h2 id="xuat-bc-tieu">Xuất báo cáo</h2>
      <ChonKyTongHop ky={ky} kyChon={kyChon} onDoi={onDoiKy} />
      <div className="xuat-bao-cao__nut">
        <Nut dangXuLy={dangXuat} onClick={() => onXuat("excel-so-lieu")}>
          Bảng số liệu từng đơn vị (Excel)
        </Nut>
        <Nut dangXuLy={dangXuat} onClick={() => onXuat("excel-nhiem-vu")}>
          Danh mục nhiệm vụ (Excel)
        </Nut>
        <Nut dangXuLy={dangXuat} onClick={() => onXuat("excel-dan-nha-dat")}>
          Danh mục dự án, nhà đất (Excel)
        </Nut>
        <Nut dangXuLy={dangXuat} onClick={() => onXuat("word")}>
          Dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy (Word)
        </Nut>
      </div>
    </section>
  );
}

export function BangSoLieuCacQuy({
  quy,
  hang,
  ghiChu,
  nhanTuDauNam = "Từ đầu năm",
}: {
  quy: string[];
  hang: { nhan: string; cac: (string | null)[]; tuDauNam: string | null; mucGiua: string | null; tinhDen?: string | null }[];
  ghiChu?: string;
  /* Nhãn cột "Từ đầu năm" (tiêu đề và data-nhan); mặc định "Từ đầu năm". */
  nhanTuDauNam?: string;
}) {
  return (
    <div className="bang-tong-hop-wrap">
      <table className="bang-tong-hop bang-so-lieu-quy">
        <caption>Số liệu các quý</caption>
        <thead>
          <tr>
            <th scope="col">Số liệu</th>
            {quy.map((q) => (
              <th scope="col" key={q}>
                {q}
              </th>
            ))}
            <th scope="col">{nhanTuDauNam}</th>
            <th scope="col">Mức giữa đơn vị cùng loại</th>
          </tr>
        </thead>
        <tbody>
          {hang.map((h) => (
            <tr key={h.nhan}>
              <th scope="row" data-nhan="Số liệu">
                {h.nhan}
              </th>
              {h.cac.map((c, i) => (
                <td key={i} data-nhan={quy[i] ?? ""}>
                  {c === null ? <span className="so-chua">–</span> : c}
                </td>
              ))}
              <td data-nhan={nhanTuDauNam}>
                {h.tuDauNam ?? <span className="so-chua">–</span>}
                {h.tinhDen && <span className="bang-tong-hop__ghi"> tính đến {h.tinhDen}</span>}
              </td>
              <td data-nhan="Mức giữa đơn vị cùng loại">{h.mucGiua ?? <span className="so-chua">–</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {ghiChu && <p className="bang-tong-hop__ghi">{ghiChu}</p>}
    </div>
  );
}

export function DieuHuongDonVi({ ten, onTruoc, onSau }: { ten: string; onTruoc?: () => void; onSau?: () => void }) {
  return (
    <nav className="dieu-huong-dv" aria-label={`Đơn vị: ${ten}`}>
      {onTruoc && <Nut onClick={onTruoc}>Đơn vị trước</Nut>}
      {onSau && <Nut onClick={onSau}>Đơn vị sau</Nut>}
    </nav>
  );
}
