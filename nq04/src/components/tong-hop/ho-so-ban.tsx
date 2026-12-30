/* Phần của Ban trong Hồ sơ đơn vị (ARCHITECTURE.md mục 20.4). Chỉ dựng khi người xem có du_lieu.xem_tat_ca. */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, thongDiepLoi } from '@app/lib/api-client';
import { bonSo, chuaKhai, GOC_BAN } from '@/components/tai-san/chung';
import { NhanViec } from '@/components/viec/hien-viec';
import { chuDungLuong } from '@/components/chung/dung-luong';
import {
  BangSoLieuCacQuy,
  BangSoTongHop,
  BonSoTaiSan,
  DanhSachMinhChung,
  DieuHuongDonVi,
  Nut,
  OChon,
  ThongBao,
} from '@/components/ui';
import type { HangSoLieuHoSo, HoSoDonVi } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';
import { tenKy, TEN_LOAI_TAI_SAN, TEN_TINH_TRANG_KHAI, TEN_TRANG_THAI_BAO_CAO } from '@/core/nhan';
import { chuSo, phanTram, useThamSo } from './chung';

export function useHoSo(donViId: number) {
  const { tham } = useThamSo();
  const nam = /^[1-9]\d{3}$/.test(tham.get('nam') ?? '') ? tham.get('nam')! : undefined;
  return useQuery({
    queryKey: ['tong-hop', 'ho-so', donViId, nam ?? null],
    queryFn: ({ signal }) => api.get<HoSoDonVi>(`/don-vi/${donViId}/ho-so`, { query: { nam }, signal }),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
}
type TruyVan = UseQueryResult<HoSoDonVi>;

export function KeHoachVaTep({ d }: { d: HoSoDonVi }) {
  const [loi, setLoi] = useState<string | null>(null);
  const tai = (id: number, ten: string) => {
    setLoi(null);
    api.taiVe(`/tep/${id}`, ten).catch((e: unknown) => setLoi(thongDiepLoi(e)));
  };
  const coTep = d.cacQuy.filter((q) => q.tep);
  return (
    <section className="khoi" aria-labelledby="ke-hoach">
      <h2 id="ke-hoach">Kế hoạch và tệp báo cáo</h2>
      <div className="chong-khoi">
        {d.keHoach ? (
          <>
            <p>
              {d.keHoach.viec.nhiemVu.tenRutGon ?? d.keHoach.viec.nhiemVu.noiDung}: <NhanViec v={d.keHoach.viec} />
            </p>
            <DanhSachMinhChung
              chiXem
              dong={d.keHoach.minhChung.map((m) => ({
                id: String(m.id),
                loai: m.loai,
                soVanBan: m.soVanBan ?? undefined,
                ngayVanBan: m.ngayVanBan ? hienNgay(m.ngayVanBan) : undefined,
                trichYeu: m.trichYeu ?? undefined,
                tenTep: m.tep?.tenGoc,
                dungLuong: m.tep ? chuDungLuong(m.tep.kichThuoc) : undefined,
              }))}
              onTai={(id) => {
                const tep = d.keHoach?.minhChung.find((m) => String(m.id) === id)?.tep;
                if (tep) tai(tep.id, tep.tenGoc);
              }}
            />
          </>
        ) : (
          <p>Đơn vị không có việc ban hành kế hoạch.</p>
        )}
        <h3>Tệp báo cáo quý{d.nam ? ` năm ${d.nam}` : ''}</h3>
        {coTep.length === 0 && <p className="bang-rong">Chưa có tệp báo cáo nào.</p>}
        {coTep.map((q) => (
          <p key={q.ky.id}>
            <Nut onClick={() => tai(q.tep!.id, q.tep!.tenGoc)}>Tải tệp {tenKy(q.ky)}</Nut>
          </p>
        ))}
        {loi && <ThongBao loai="loi">{loi}</ThongBao>}
      </div>
    </section>
  );
}

/** Số tự tính có thể âm. */
const chuCoDau = (n: number | null, kieu: string): string | null =>
  n === null ? null : (n < 0 ? '\u2212' : '') + chuSo(Math.abs(n), kieu);

/** Mức giữa có thể lẻ nửa đơn vị. */
const chuMucGiua = (n: number | null, kieu: string): string | null =>
  n === null ? null : kieu === 'TIEN' ? chuSo(Math.round(n), 'TIEN') : Number.isInteger(n) ? chuSo(n) : String(n).replace('.', ',');

export function SoLieuCacQuy({ q }: { q: TruyVan }) {
  const d = q.data!;
  const { dat } = useThamSo();
  const nhanQuy = d.cacQuy.map(
    (x) => `${tenKy(x.ky)} (${x.trangThai ? TEN_TRANG_THAI_BAO_CAO[x.trangThai] : 'Chưa có báo cáo'})`,
  );
  const hang = (ds: HangSoLieuHoSo[]) =>
    ds.map((h) => ({
      nhan: `${h.chiTieu.ma}. ${h.chiTieu.ten} (${h.chiTieu.donViTinh})`,
      cac: h.cac.map((v) => chuSo(v, h.chiTieu.kieu)),
      tuDauNam: chuSo(h.tuDauNam, h.chiTieu.kieu),
      mucGiua: chuMucGiua(h.mucGiua, h.chiTieu.kieu),
    }));
  const nhanTuDauNam = d.soLieu?.tinhDen ? `Từ đầu năm (tính đến ${d.soLieu.tinhDen})` : 'Từ đầu năm';
  const GHI_CHU = 'Mức giữa tính trên các đơn vị cùng loại đã có báo cáo được xác nhận trong năm; chỉ để tham khảo.';
  return (
    <section className="khoi" aria-labelledby="so-lieu-quy">
      <h2 id="so-lieu-quy">Số liệu các quý</h2>
      <div className="chong-khoi">
        {d.cacNam.length > 0 && (
          <OChon nhan="Năm" value={d.nam ?? ''} onChange={(e) => dat({ nam: e.target.value })}>
            {d.cacNam.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </OChon>
        )}
        {d.nam === null ? (
          <p>Chưa có kỳ báo cáo quý nào.</p>
        ) : !d.soLieu ? (
          <p>Đơn vị này không phải nhập số liệu.</p>
        ) : (
          <>
            <BangSoLieuCacQuy nhanTuDauNam={nhanTuDauNam} quy={nhanQuy} hang={hang(d.soLieu.chung)} ghiChu={GHI_CHU} />
            {d.soLieu.rieng.length > 0 && (
              <>
                <h3>Số riêng của đơn vị</h3>
                <BangSoLieuCacQuy nhanTuDauNam={nhanTuDauNam} quy={nhanQuy} hang={hang(d.soLieu.rieng)} />
              </>
            )}
            <h3>Số hệ thống tự tính</h3>
            <BangSoLieuCacQuy
              nhanTuDauNam={nhanTuDauNam}
              quy={nhanQuy}
              hang={d.soLieu.tuTinh.map((h) => ({
                nhan: h.kieu === 'TIEN' ? `${h.ten} (triệu đồng)` : h.ten,
                cac: h.cac.map((s) => {
                  if (!s) return null;
                  if (s.chuaTinhDuocVi !== null) return 'Chưa tính được';
                  // Đơn vị đã ghi ở tên hàng. Tỷ lệ không có giaTri mà có tử số, mẫu số.
                  const chu = s.kieu === 'TY_LE' ? (s.tyLe && phanTram(s.tyLe)) : chuCoDau(s.giaTri, s.kieu);
                  return chu && s.tamTinhVi.length > 0 ? `${chu} (tạm tính)` : chu;
                }),
                tuDauNam: chuCoDau(h.tuDauNam, h.kieu),
                mucGiua: chuMucGiua(h.mucGiua, h.kieu),
              }))}
            />
            <LyDoTuTinh d={d} />
          </>
        )}
      </div>
    </section>
  );
}

/** Ô "tạm tính" hay "Chưa tính được": lý do nằm ở báo cáo quý, mở ngay trên trang này. */
function LyDoTuTinh({ d }: { d: HoSoDonVi }) {
  const { tham } = useThamSo();
  const canXem = d.cacQuy.filter((q, i) =>
    d.soLieu?.tuTinh.some((h) => {
      const s = h.cac[i];
      return s && (s.chuaTinhDuocVi !== null || s.tamTinhVi.length > 0);
    }),
  );
  if (canXem.length === 0) return null;
  const toi = (kyId: number) => {
    const p = new URLSearchParams(tham);
    p.set('baoCao', String(kyId));
    return `?${p}`;
  };
  return (
    <div>
      <p>Lý do xem ở báo cáo quý của đơn vị.</p>
      {canXem.map((q) => (
        <p key={q.ky.id}>
          <Link className="lien-ket-dong" to={toi(q.ky.id)} replace state={{ toiBaoCao: true }}>
            Xem báo cáo {tenKy(q.ky)}
          </Link>
        </p>
      ))}
    </div>
  );
}

export function ViecThuongXuyen({ d }: { d: HoSoDonVi }) {
  if (d.viecThuongXuyen.length === 0 || d.cacQuy.length === 0) return null;
  return (
    <section className="khoi" aria-labelledby="viec-thuong-xuyen">
      <h2 id="viec-thuong-xuyen">Việc mỗi quý, mỗi năm</h2>
      <div className="chong-khoi">
        <BangSoTongHop
          tieu={`Tình hình báo cáo từng việc, năm ${d.nam}`}
          cot={d.cacQuy.map((x) => tenKy(x.ky))}
          dong={d.viecThuongXuyen.map((v) => ({
            nhan: `${v.nhiemVu.ma}. ${v.nhiemVu.tenRutGon ?? v.nhiemVu.noiDung}`,
            o: v.cac.map((c) => ({ chu: c === null ? null : c ? 'Đã báo cáo' : 'Chưa báo cáo', nhanRong: '–' })),
          }))}
        />
      </div>
    </section>
  );
}

export function TaiSanCuaHoSo({ d }: { d: HoSoDonVi }) {
  return (
    <section className="khoi" aria-labelledby="tai-san-don-vi">
      <h2 id="tai-san-don-vi">Dự án, nhà đất</h2>
      <div className="chong-khoi">
        {d.taiSan.map((t) => {
          const so = bonSo(t.dem, chuaKhai(t.tinhTrangKhai));
          return (
            <div key={t.loai}>
              <BonSoTaiSan
                tieu={TEN_LOAI_TAI_SAN[t.loai]}
                tong={so.tong}
                chuaCoPhuongAn={so.chuaCoPhuongAn}
                daCoPhuongAn={so.daCoPhuongAn}
                xongXuLy={so.xongXuLy}
              />
              <p>
                {TEN_TINH_TRANG_KHAI[t.tinhTrangKhai]}.{t.dem.quaHan > 0 && ` Quá hạn xử lý: ${t.dem.quaHan} mục.`}{' '}
                <Link className="lien-ket-dong" to={`${GOC_BAN}?loai=${t.loai}&donViId=${d.donVi.id}`}>
                  Xem các mục: {TEN_LOAI_TAI_SAN[t.loai].toLowerCase()}
                </Link>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function KhoKhanTungKy({ d }: { d: HoSoDonVi }) {
  const co = d.cacQuy.filter((q) => q.khoKhan || q.deXuat);
  return (
    <section className="khoi kho-khan-dx" aria-labelledby="kho-khan-don-vi">
      <h2 id="kho-khan-don-vi">Khó khăn, đề xuất</h2>
      {co.length === 0 && <p className="bang-rong">Đơn vị chưa nêu khó khăn, đề xuất trong năm.</p>}
      {co.map((q) => (
        <article className="kho-khan-dx__dong" key={q.ky.id}>
          <h3>{tenKy(q.ky)}</h3>
          {q.khoKhan && (
            <>
              <h4>Khó khăn, vướng mắc</h4>
              <p className="kho-khan-dx__chu">{q.khoKhan}</p>
            </>
          )}
          {q.deXuat && (
            <>
              <h4>Đề xuất, kiến nghị</h4>
              <p className="kho-khan-dx__chu">{q.deXuat}</p>
            </>
          )}
        </article>
      ))}
    </section>
  );
}

export function DonViTruocSau({ d }: { d: HoSoDonVi }) {
  const navigate = useNavigate();
  const toi = (id: number) => void navigate(`/don-vi/${id}`);
  return (
    <DieuHuongDonVi
      ten={d.donVi.ten}
      onTruoc={d.truoc ? () => toi(d.truoc!.id) : undefined}
      onSau={d.sau ? () => toi(d.sau!.id) : undefined}
    />
  );
}
