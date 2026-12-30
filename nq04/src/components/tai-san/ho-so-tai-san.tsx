/* Khối "Dự án, nhà đất" trong Hồ sơ đơn vị (mục 19.6.4). */
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import type { TaiSanCuaDonVi } from '@/core/kieu';
import { TEN_LOAI_TAI_SAN, TEN_TINH_TRANG_KHAI } from '@/core/nhan';
import { GOC_BAN } from './chung';
import { KhoiLoai } from './khoi-loai';

export function HoSoTaiSan({ donViId }: { donViId: number }) {
  const navigate = useNavigate();
  const q = useQuery({
    queryKey: ['tai-san-ban', 'don-vi', donViId],
    queryFn: ({ signal }) => api.get<TaiSanCuaDonVi>(`/don-vi/${donViId}/tai-san`, { signal }),
  });
  return (
    <section aria-labelledby="tai-san-don-vi">
      <h2 id="tai-san-don-vi">Dự án, nhà đất</h2>
      <TaiDuLieu q={q}>
        {(d) => (
          <>
            {(['NHA_DAT', 'DU_AN'] as const).map((l) => {
              const khoi = l === 'NHA_DAT' ? d.nhaDat : d.duAn;
              return (
                <KhoiLoai key={l} loai={l} khoi={khoi} choLoc onMo={(m) => void navigate(`${GOC_BAN}/${m.id}`)}>
                  <p>
                    {TEN_LOAI_TAI_SAN[l]}: {TEN_TINH_TRANG_KHAI[khoi.tinhTrangKhai]}
                  </p>
                </KhoiLoai>
              );
            })}
          </>
        )}
      </TaiDuLieu>
    </section>
  );
}
