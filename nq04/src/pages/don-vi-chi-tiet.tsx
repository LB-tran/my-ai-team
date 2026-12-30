import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { dinhDangNgayGio } from '@app/lib/dinh-dang';
import { usePhien } from '@app/lib/phien';
import { HoSoBaoCao } from '@/components/bao-cao/ho-so-bao-cao';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { NhanTaiKhoan } from '@/components/chung/nhan-tai-khoan';
import {
  DonViTruocSau,
  KeHoachVaTep,
  KhoKhanTungKy,
  SoLieuCacQuy,
  TaiSanCuaHoSo,
  useHoSo,
  ViecThuongXuyen,
} from '@/components/tong-hop/ho-so-ban';
import { HoSoViec } from '@/components/viec/ho-so-viec';
import { KhongConApDungCuaBan } from '@/components/viec/khong-ap-dung';
import { KhoiThongTin, TieuDeTrang } from '@/components/ui';
import type { DonVi } from '@/core/kieu';
import { TEN_BIEU_SO_RIENG, TEN_LOAI_DON_VI } from '@/core/nhan';
import { useTrang } from '@/hooks/use-trang';
import { TrangKhongTimThayPage } from './trang-loi';

export function ChiTietDonViPage() {
  const { id = '' } = useParams();
  if (!/^[1-9]\d{0,8}$/.test(id)) return <TrangKhongTimThayPage />;
  return <ChiTiet key={id} id={id} />;
}

function ChiTiet({ id }: { id: string }) {
  const { coQuyenHan } = usePhien();
  const q = useQuery({
    queryKey: ['don-vi', 'chi-tiet', id],
    queryFn: ({ signal }) => api.get<DonVi>(`/don-vi/${id}`, { signal }),
  });

  if (q.error instanceof ApiError && q.error.status === 404) return <TrangKhongTimThayPage />;
  return (
    <>
      <NoiDung q={q} xemTatCa={coQuyenHan('don_vi.xem_tat_ca')} quanTri={coQuyenHan('tai_khoan.quan_ly')} />
      {q.data && coQuyenHan('danh_muc.sua') && (
        <p>
          <Link className="lien-ket-dong" to={`/quan-tri/don-vi/${q.data.id}/sua`}>
            Sửa đơn vị
          </Link>
        </p>
      )}
      {q.data && coQuyenHan('du_lieu.xem_tat_ca') && (
        <PhanCuaBan donViId={q.data.id} duyet={coQuyenHan('tham_dinh.thuc_hien')} />
      )}
    </>
  );
}

/** Thứ tự các phần theo mục 20.4. */
function PhanCuaBan({ donViId, duyet }: { donViId: number; duyet: boolean }) {
  const hoSo = useHoSo(donViId);
  const d = hoSo.data;
  return (
    <>
      <TaiDuLieu q={hoSo}>{(h) => <KeHoachVaTep d={h} />}</TaiDuLieu>
      <HoSoBaoCao donViId={donViId} duyet={duyet} />
      {d && <SoLieuCacQuy q={hoSo} />}
      <HoSoViec donViId={donViId} duyet={duyet} />
      {d && (
        <>
          <ViecThuongXuyen d={d} />
          <TaiSanCuaHoSo d={d} />
          <KhoKhanTungKy d={d} />
          <KhongConApDungCuaBan donViId={donViId} ds={d.khongConApDung} />
          <DonViTruocSau d={d} />
        </>
      )}
    </>
  );
}

function NoiDung({
  q,
  xemTatCa,
  quanTri,
}: {
  q: ReturnType<typeof useQuery<DonVi>>;
  xemTatCa: boolean;
  quanTri: boolean;
}) {
  useTrang(q.data?.ten ?? 'Hồ sơ đơn vị');
  return (
    <>
      <TieuDeTrang tieu={q.data?.ten ?? 'Hồ sơ đơn vị'} />
      <section className="khoi" aria-labelledby="thong-tin">
        <h2 id="thong-tin">Thông tin đơn vị</h2>
        <TaiDuLieu q={q}>
          {(d) => (
            <KhoiThongTin
              dong={[
                { nhan: 'Tên đơn vị', giaTri: d.ten },
                { nhan: 'Loại đơn vị', giaTri: TEN_LOAI_DON_VI[d.loai] },
                { nhan: 'Mục việc riêng', giaTri: d.mucViecRieng.join(', ') || 'Không có' },
                { nhan: 'Biểu số riêng', giaTri: d.bieuSoRieng ? TEN_BIEU_SO_RIENG[d.bieuSoRieng] : 'Không có' },
                ...(quanTri && d.taiKhoan
                  ? [
                      { nhan: 'Tên đăng nhập', giaTri: d.taiKhoan.tenDangNhap },
                      {
                        nhan: 'Trạng thái tài khoản',
                        giaTri: <NhanTaiKhoan trangThai={d.taiKhoan.trangThai} />,
                      },
                      {
                        nhan: 'Đăng nhập lần cuối',
                        giaTri: d.taiKhoan.dangNhapCuoiLuc
                          ? dinhDangNgayGio(d.taiKhoan.dangNhapCuoiLuc)
                          : 'Chưa đăng nhập lần nào',
                      },
                    ]
                  : []),
              ]}
            />
          )}
        </TaiDuLieu>
        {xemTatCa && (
          <Link className="lien-ket-dong" to="/don-vi">
            Về danh sách đơn vị
          </Link>
        )}
      </section>
    </>
  );
}
