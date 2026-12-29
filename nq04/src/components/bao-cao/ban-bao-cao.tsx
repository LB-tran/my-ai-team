/* Người của Ban xem báo cáo quý của một đơn vị; Thẩm định xác nhận, trả lại, hủy xác nhận (ARCHITECTURE.md 18.3.6). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThongBao } from '@/components/ui';
import { ThaoTacThamDinh } from '@/components/viec/thao-tac-tham-dinh';
import type { BaoCaoQuy } from '@/core/kieu';
import { tenKy } from '@/core/nhan';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { ChiXemBaoCao } from './chi-xem';

export function BaoCaoCuaBan({
  donViId,
  kyId,
  duyet,
  lienKetHoSo = false,
}: {
  donViId: number;
  kyId: number;
  duyet: boolean;
  lienKetHoSo?: boolean;
}) {
  const queryClient = useQueryClient();
  const khoa = ['don-vi', 'bao-cao', donViId, kyId];
  const q = useQuery({
    queryKey: khoa,
    queryFn: ({ signal }) => api.get<BaoCaoQuy>(`/don-vi/${donViId}/bao-cao-quy/${kyId}`, { signal }),
    gcTime: 0,
  });
  const [thongBao, setThongBao] = useState<string | null>(null);
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);
  const lamMoi = () => {
    void queryClient.invalidateQueries({ queryKey: ['tham-dinh'] });
    void queryClient.invalidateQueries({ queryKey: ['don-vi', 'bao-cao-ds', donViId] });
  };

  return (
    <TaiDuLieu q={q}>
      {(d) => (
        <>
          <section className="khoi" aria-label="Đơn vị và kỳ báo cáo">
            <p>
              <strong>{d.donVi.ten}</strong> · {tenKy(d.ky)}
            </p>
            {lienKetHoSo && (
              <Link className="lien-ket-dong" to={`/don-vi/${donViId}`}>
                Mở Hồ sơ đơn vị
              </Link>
            )}
          </section>
          {d.trangThai === null ? (
            <ThongBao loai="luu-y">Đơn vị chưa lập báo cáo kỳ này.</ThongBao>
          ) : (
            <ChiXemBaoCao d={d} laBan />
          )}
          {thongBao && (
            <div ref={oXong} tabIndex={-1}>
              <ThongBao loai="dat">{thongBao}</ThongBao>
            </div>
          )}
          {duyet && d.ky.trangThai === 'DA_KHOA' && <ThongBao loai="luu-y">Kỳ này đã khóa.</ThongBao>}
          {duyet && d.id !== null && d.ky.trangThai === 'DANG_MO' && (
            <ThaoTacThamDinh<BaoCaoQuy>
              key={d.phienBan}
              tieu="Thẩm định báo cáo quý"
              goc={`/tham-dinh/bao-cao-quy/${d.id}`}
              phienBan={d.phienBan}
              choXacNhan={d.trangThai === 'DA_GUI'}
              daXacNhan={d.trangThai === 'DA_XAC_NHAN'}
              canCamKet={d.laDonViCuaBan}
              onXong={(moi, cau) => {
                queryClient.setQueryData(khoa, moi);
                setThongBao(cau);
                lamMoi();
              }}
              onTaiLai={() => {
                setThongBao(null);
                void q.refetch();
                lamMoi();
              }}
            />
          )}
        </>
      )}
    </TaiDuLieu>
  );
}
