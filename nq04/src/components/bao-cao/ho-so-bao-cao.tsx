/* Phần "Báo cáo quý" ở Hồ sơ đơn vị (ARCHITECTURE.md 18.6; GIAO-DIEN.md mục 20.16). */
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { NhanKy, NhanTrangBaoCao, NhanTrangThai, Nut } from '@/components/ui';
import type { BaoCaoQuyTomTat } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';
import { tenKy } from '@/core/nhan';
import { BaoCaoCuaBan } from './ban-bao-cao';

export function HoSoBaoCao({ donViId, duyet }: { donViId: number; duyet: boolean }) {
  // Kỳ đang mở nằm trên địa chỉ trang để liên kết "Xem báo cáo" ở bảng số liệu mở được.
  const [tham, setTham] = useSearchParams();
  const thamKy = tham.get('baoCao');
  const chon = thamKy && /^[1-9]\d{0,8}$/.test(thamKy) ? Number(thamKy) : null;
  const setChon = (kyId: number | null) =>
    setTham(
      (cu) => {
        const p = new URLSearchParams(cu);
        if (kyId === null) p.delete('baoCao');
        else p.set('baoCao', String(kyId));
        return p;
      },
      { replace: true },
    );
  const { key, state } = useLocation();
  const vung = useRef<HTMLDivElement>(null);
  const toiBaoCao = (state as { toiBaoCao?: boolean } | null)?.toiBaoCao === true;
  useEffect(() => {
    if (toiBaoCao) vung.current?.focus();
  }, [key, toiBaoCao]);
  const q = useQuery({
    queryKey: ['don-vi', 'bao-cao-ds', donViId],
    queryFn: ({ signal }) => api.get<BaoCaoQuyTomTat[]>(`/don-vi/${donViId}/bao-cao-quy`, { signal }),
  });
  return (
    <>
      <section className="khoi" aria-labelledby="bao-cao-don-vi">
        <h2 id="bao-cao-don-vi">Báo cáo quý</h2>
        <TaiDuLieu q={q}>
          {(ds) =>
            ds.length === 0 ? (
              <p>Chưa có kỳ báo cáo quý nào.</p>
            ) : (
              <ul className="ky-bc">
                {ds.map((k) => (
                  <li className="ky-bc__dong" key={k.ky.id}>
                    <div className="ky-bc__noi-dung">
                      <p className="ky-bc__ten">{tenKy(k.ky)}</p>
                      <p className="ky-bc__han">Hạn nộp {hienNgay(k.ky.hanNop)}</p>
                      <div className="ky-bc__nhan">
                        <NhanKy trang={k.ky.trangThai} />
                        {k.trangThai ? (
                          <NhanTrangBaoCao trang={k.trangThai} />
                        ) : (
                          <NhanTrangThai loai="chua">Chưa có báo cáo</NhanTrangThai>
                        )}
                        {k.nopSauHan && <NhanTrangThai loai="qua">Nộp sau hạn</NhanTrangThai>}
                      </div>
                    </div>
                    {k.id !== null && <Nut onClick={() => setChon(k.ky.id)}>Mở báo cáo</Nut>}
                  </li>
                ))}
              </ul>
            )
          }
        </TaiDuLieu>
      </section>
      {chon !== null && (
        <div ref={vung} tabIndex={-1} className="chong-khoi">
          <BaoCaoCuaBan key={chon} donViId={donViId} kyId={chon} duyet={duyet} />
          <Nut onClick={() => setChon(null)}>Đóng chi tiết báo cáo</Nut>
        </div>
      )}
    </>
  );
}
