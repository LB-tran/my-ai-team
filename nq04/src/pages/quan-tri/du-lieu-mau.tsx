import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { dinhDangSo } from '@app/lib/dinh-dang';
import { BaoLoi } from '@/components/chung/bao-loi';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { HopXacNhan, KhoiThongTin, Nut, ThongBao, TieuDeTrang } from '@/components/ui';
import type { TinhTrangDuLieuMau } from '@/core/kieu';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const CUM_TU = 'XOA DU LIEU MAU';

export function DuLieuMauPage() {
  useTrang('Dữ liệu mẫu');
  const queryClient = useQueryClient();
  const [hoi, setHoi] = useState(false);
  const [ketQua, setKetQua] = useState<string | null>(null);
  const { dangGui, loi, chay, xoaLoi } = useGui();
  const vungBao = useGiuTieuDiem<HTMLDivElement>(loi ?? ketQua);
  const q = useQuery({
    queryKey: ['quan-tri', 'du-lieu-mau'],
    queryFn: ({ signal }) => api.get<TinhTrangDuLieuMau>('/quan-tri/du-lieu-mau', { signal }),
  });

  function xoa() {
    void chay(async () => {
      const r = await api.post<{ soDonViDaXoa: number; soTaiKhoanDaXoa: number }>('/quan-tri/du-lieu-mau/xoa', {
        xacNhan: CUM_TU,
      });
      setKetQua(
        `Đã xóa ${dinhDangSo(r.soDonViDaXoa)} đơn vị mẫu và ${dinhDangSo(r.soTaiKhoanDaXoa)} tài khoản mẫu.`,
      );
      // Cập nhật lại dải "Số liệu minh họa" và các danh sách.
      await queryClient.invalidateQueries();
    }).finally(() => setHoi(false));
  }

  return (
    <>
      <TieuDeTrang tieu="Dữ liệu mẫu" />
      <ThanhQuanTri />
      <div ref={vungBao} tabIndex={-1} className="chong-khoi">
        {ketQua && <ThongBao loai="dat">{ketQua}</ThongBao>}
        <BaoLoi loi={loi} />
      </div>
      <section className="khoi" aria-labelledby="tinh-trang">
        <h2 id="tinh-trang">Tình trạng dữ liệu mẫu</h2>
        <TaiDuLieu q={q}>
          {(d) =>
            d.coDuLieuMau ? (
              <>
                <KhoiThongTin
                  dong={[
                    { nhan: 'Số đơn vị mẫu', giaTri: dinhDangSo(d.soDonVi) },
                    { nhan: 'Số tài khoản mẫu', giaTri: dinhDangSo(d.soTaiKhoan) },
                  ]}
                />
                <p>Xóa dữ liệu mẫu trước khi đưa hệ thống vào dùng thật.</p>
                <Nut
                  bien="nguy"
                  dangXuLy={dangGui}
                  onClick={() => {
                    setKetQua(null);
                    xoaLoi();
                    setHoi(true);
                  }}
                >
                  Xóa toàn bộ dữ liệu mẫu
                </Nut>
              </>
            ) : (
              <p>Hệ thống không có dữ liệu mẫu.</p>
            )
          }
        </TaiDuLieu>
      </section>
      <HopXacNhan
        mo={hoi}
        tieu="Xóa toàn bộ dữ liệu mẫu?"
        nhanNutNguyHiem="Xóa dữ liệu mẫu"
        cumTuXacNhan={CUM_TU}
        dangXuLy={dangGui}
        onXacNhan={xoa}
        onHuy={() => setHoi(false)}
      >
        Mọi đơn vị mẫu và tài khoản mẫu sẽ bị xóa. Dữ liệu thật và nhật ký được giữ nguyên. Không hoàn lại được.
      </HopXacNhan>
    </>
  );
}
