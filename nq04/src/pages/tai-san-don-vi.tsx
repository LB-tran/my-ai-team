/* Dự án, nhà đất của đơn vị (ARCHITECTURE.md mục 19.6.1). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, choTheoMayChu } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { LoiGhi } from '@/components/viec/loi-ghi';
import { GOC_DON_VI } from '@/components/tai-san/chung';
import { KhoiLoai } from '@/components/tai-san/khoi-loai';
import { KhoiDonViKhongCo, LienKetNut, Nut, TieuDeTrang } from '@/components/ui';
import type { LoaiTaiSan, TaiSanCuaDonVi } from '@/core/kieu';
import { TEN_LOAI_TAI_SAN } from '@/core/nhan';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

export function TaiSanDonViPage() {
  useTrang('Dự án, nhà đất của đơn vị', 'tai-san-don-vi');
  const [tham] = useSearchParams();
  const daBo = tham.get('daBo') === 'true';
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const khoa = ['tai-san', 'cua-toi', daBo];
  const q = useQuery({
    queryKey: khoa,
    queryFn: ({ signal }) =>
      api.get<TaiSanCuaDonVi>('/tai-san-cua-toi', { query: { daBo: daBo ? 'true' : undefined }, signal }),
    gcTime: 0,
  });
  const ghi = useGui();

  function datKhongCo(loai: LoaiTaiSan, khongCo: boolean) {
    void ghi.chay(async () => {
      try {
        queryClient.setQueryData(khoa, await api.put<TaiSanCuaDonVi>('/tai-san-cua-toi/khong-co', { loai, khongCo }));
      } catch (e) {
        // Bị giới hạn (429) thì không gọi thêm ngay.
        if (!choTheoMayChu(e)) void q.refetch();
        throw e;
      }
    });
  }

  return (
    <>
      <TieuDeTrang tieu="Dự án, nhà đất của đơn vị" />
      <TaiDuLieu q={q}>
        {(d) => {
          const soDaBo = d.nhaDat.soDaBo + d.duAn.soDaBo;
          return (
            <>
              {daBo ? (
                <p>
                  Đang xem các mục đã bỏ. <Link to={GOC_DON_VI}>Về danh sách đang khai</Link>
                </p>
              ) : (
                <div className="nhom-nut">
                  <LienKetNut href={`${GOC_DON_VI}/nhap-excel`} bien="phu" onClick={(e) => {
                    e.preventDefault();
                    void navigate(`${GOC_DON_VI}/nhap-excel`);
                  }}>
                    Nhập từ Excel
                  </LienKetNut>
                  {soDaBo > 0 && <Link to={`${GOC_DON_VI}?daBo=true`}>Xem mục đã bỏ ({soDaBo})</Link>}
                </div>
              )}
              <LoiGhi loi={ghi.loi} onTaiLai={() => void q.refetch()} />
              {(['NHA_DAT', 'DU_AN'] as const).map((l) => {
                const khoi = l === 'NHA_DAT' ? d.nhaDat : d.duAn;
                return (
                  <KhoiLoai key={l} loai={l} khoi={khoi} onMo={(m) => void navigate(`${GOC_DON_VI}/${m.id}`)}>
                    {!daBo && (
                      <>
                        <KhoiDonViKhongCo
                          loai={TEN_LOAI_TAI_SAN[l].toLocaleLowerCase('vi')}
                          trangThai={khoi.tinhTrangKhai}
                          onDoi={(v) => datKhongCo(l, v)}
                        />
                        <Nut bien="chinh" data-them={l} onClick={() => void navigate(`${GOC_DON_VI}/them?loai=${l}`)}>
                          Thêm mục
                        </Nut>
                      </>
                    )}
                    {daBo && khoi.muc.length === 0 && <p>Không có mục đã bỏ.</p>}
                  </KhoiLoai>
                );
              })}
            </>
          );
        }}
      </TaiDuLieu>
    </>
  );
}
