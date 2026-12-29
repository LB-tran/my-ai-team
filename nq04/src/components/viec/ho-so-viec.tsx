/* Phần thêm của đợt 2 ở hồ sơ đơn vị: việc và số liệu nền (mục 17.6). */
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { DanhSachViec, Nut } from '@/components/ui';
import type { ViecCuaDonVi } from '@/core/kieu';
import { SoLieuCuaBan } from './ban-so-lieu';
import { ViecCuaBan } from './ban-viec';
import { theoNhom } from './hien-viec';

export function HoSoViec({ donViId, duyet }: { donViId: number; duyet: boolean }) {
  const [chon, setChon] = useState<number | null>(null);
  const q = useQuery({
    queryKey: ['don-vi', 'ds-viec', donViId],
    queryFn: ({ signal }) => api.get<ViecCuaDonVi>(`/don-vi/${donViId}/viec`, { signal }),
  });
  return (
    <>
      <section className="khoi" aria-labelledby="viec-don-vi">
        <h2 id="viec-don-vi">Việc có thời hạn của đơn vị</h2>
        <TaiDuLieu q={q}>
          {(d) => (
            <DanhSachViec
              nhom={theoNhom(d.coThoiHan)}
              maChon={d.coThoiHan.find((v) => v.nhiemVu.id === chon)?.nhiemVu.ma}
              onChon={(ma) => setChon(d.coThoiHan.find((v) => v.nhiemVu.ma === ma)?.nhiemVu.id ?? null)}
              rongChu="Đơn vị không có việc có thời hạn."
            />
          )}
        </TaiDuLieu>
      </section>
      {chon !== null && (
        <>
          <ViecCuaBan key={chon} donViId={donViId} nhiemVuId={chon} duyet={duyet} />
          <Nut onClick={() => setChon(null)}>Đóng chi tiết việc</Nut>
        </>
      )}
      <SoLieuCuaBan donViId={donViId} duyet={duyet} onChonViec={setChon} />
    </>
  );
}
