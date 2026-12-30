/* Các đơn vị tạo nên một con số (ARCHITECTURE.md mục 20.2.9). */
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useSearchParams } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { chuSo, lienKetDonVi, phanTram } from '@/components/tong-hop/chung';
import { KhoiDanhSachDonVi, TieuDeTrang } from '@/components/ui';
import type { DanhSachCuaSo, LocMucTaiSan } from '@/core/kieu';
import { TEN_LOAI_DON_VI } from '@/core/nhan';
import { useTrang } from '@/hooks/use-trang';

function duongMuc(l: LocMucTaiSan, donViId: number): string {
  const p = new URLSearchParams({ loai: l.loai, donViId: String(donViId) });
  if (l.tinhTrang) p.set('tinhTrang', l.tinhTrang);
  if (l.quaHan) p.set('quaHan', 'true');
  return `/du-an-nha-dat?${p}`;
}

function KhongThay() {
  return (
    <section className="khoi">
      <p>Không tìm thấy danh sách này.</p>
      <Link className="lien-ket-dong" to="/tong-quan">
        Về Tổng quan
      </Link>
    </section>
  );
}

export function TongHopDanhSachPage() {
  useTrang('Danh sách đơn vị');
  const [tham] = useSearchParams();
  const { state } = useLocation();
  const khoa = tham.get('khoa') ?? '';
  const hopLe = /^[A-Za-z0-9:_.-]{1,100}$/.test(khoa);
  const q = useQuery({
    queryKey: ['tong-hop', 'danh-sach', khoa],
    queryFn: ({ signal }) => api.get<DanhSachCuaSo>('/tong-hop/don-vi', { query: { khoa }, signal }),
    enabled: hopLe,
    refetchOnMount: 'always',
  });
  const hong = !hopLe || (q.error instanceof ApiError && (q.error.status === 400 || q.error.status === 404));
  const tu = (state as { tu?: unknown } | null)?.tu;
  const quayLai = typeof tu === 'string' && tu.startsWith('/') && !tu.startsWith('//') ? tu : null;
  return (
    <>
      <TieuDeTrang tieu="Danh sách đơn vị" />
      {hong ? <KhongThay /> : <TaiDuLieu q={q}>{(d) => <DanhSach d={d} quayLai={quayLai} />}</TaiDuLieu>}
    </>
  );
}

function DanhSach({ d, quayLai }: { d: DanhSachCuaSo; quayLai: string | null }) {
  // Tử số, mẫu số của tỷ lệ thu hồi là tiền; của tỷ lệ giải quyết đơn là số đơn.
  const kieuPhan = d.khoa.includes(':TY_LE_THU_HOI:') ? 'TIEN' : 'DEM';
  const haiSo = (t: { tu: number; mau: number } | null) => [chuSo(t?.tu ?? null, kieuPhan), chuSo(t?.mau ?? null, kieuPhan)];
  const tong = chuSo(d.giaTri, d.kieuSo);

  const con =
    d.kieu === 'TY_LE'
      ? d.tyLe
        ? phanTram(d.tyLe)
        : 'Chưa có số liệu'
      : d.kieu === 'DEM_DON_VI'
        ? `${d.dong.length} đơn vị`
        : tong === null
          ? 'Chưa có số liệu'
          : `${tong} ${d.donViTinh.toLowerCase()}`;
  const cot =
    d.kieu === 'DEM_DON_VI'
      ? undefined
      : d.kieu === 'TY_LE'
        ? kieuPhan === 'TIEN'
          ? ['Tử số (triệu đồng)', 'Mẫu số (triệu đồng)']
          : ['Tử số', 'Mẫu số']
        : [d.donViTinh];

  return (
    <KhoiDanhSachDonVi
      tieu={d.tieuDe}
      con={`(${con})`}
      cot={cot}
      cong={d.kieu === 'DEM_DON_VI' ? undefined : d.kieu === 'TY_LE' ? haiSo(d.tyLe) : [tong]}
      quayLai={
        <p>
          <Link className="lien-ket-dong" to={quayLai ?? '/tong-quan'}>
            {quayLai ? 'Quay lại' : 'Về Tổng quan'}
          </Link>
        </p>
      }
      dong={d.dong.map((h) => ({
        id: h.donVi.id,
        ten: h.donVi.ten,
        tenLienKet: lienKetDonVi(h.donVi.id, h.donVi.ten),
        loai: TEN_LOAI_DON_VI[h.donVi.loai],
        phan: d.kieu === 'DEM_DON_VI' ? undefined : d.kieu === 'TY_LE' ? haiSo(h.tyLe) : [chuSo(h.giaTri, d.kieuSo)],
        lienKetPhu: d.locMuc ? (
          <>
            {' '}
            <Link className="lien-ket-dong" to={duongMuc(d.locMuc, h.donVi.id)}>
              Xem các mục
            </Link>
          </>
        ) : undefined,
      }))}
    />
  );
}
