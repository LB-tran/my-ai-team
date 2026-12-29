import { useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { KhoiThongTin, TieuDeTrang } from '@/components/ui';
import type { DonVi } from '@/core/kieu';
import { TEN_LOAI_DON_VI } from '@/core/nhan';
import { useTrang } from '@/hooks/use-trang';

export function ViecCuaDonViPage() {
  useTrang('Việc của đơn vị');
  const q = useQuery({
    queryKey: ['don-vi', 'cua-toi'],
    queryFn: ({ signal }) => api.get<DonVi>('/don-vi/cua-toi', { signal }),
  });
  return (
    <>
      <TieuDeTrang tieu="Việc của đơn vị" />
      <section className="khoi" aria-labelledby="thong-tin">
        <h2 id="thong-tin">Thông tin đơn vị</h2>
        <TaiDuLieu q={q}>
          {(d) => (
            <KhoiThongTin
              dong={[
                { nhan: 'Tên đơn vị', giaTri: d.ten },
                { nhan: 'Loại đơn vị', giaTri: TEN_LOAI_DON_VI[d.loai] },
                { nhan: 'Mục việc riêng', giaTri: d.mucViecRieng.join(', ') || 'Không có' },
              ]}
            />
          )}
        </TaiDuLieu>
        <p>Danh sách việc sẽ có ở đợt 2.</p>
      </section>
    </>
  );
}
