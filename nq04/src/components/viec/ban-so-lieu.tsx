/* Người của Ban xem số liệu nền của một đơn vị; Thẩm định xác nhận, trả lại, hủy xác nhận (mục 17.3.6). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { Phan2 } from '@/components/tai-san/phan-2';
import { DanhSachViec, DauHieuViec, DongHuyXacNhan, KhoiThongTin, NhanTrangBaoCao, NhanTrangThai, ThongBao } from '@/components/ui';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import type { SoLieuNen } from '@/core/kieu';
import { tenKy } from '@/core/nhan';
import { hienSo, hienTienTrieu } from '@/core/so';
import { dongViec, gioNgay, ngayVN } from './hien-viec';
import { ThaoTacThamDinh } from './thao-tac-tham-dinh';

export function SoLieuCuaBan({
  donViId,
  duyet,
  onChonViec,
}: {
  donViId: number;
  duyet: boolean;
  onChonViec?: (nhiemVuId: number) => void;
}) {
  const queryClient = useQueryClient();
  const khoa = ['don-vi', 'so-lieu-nen', donViId];
  const q = useQuery({
    queryKey: khoa,
    queryFn: ({ signal }) => api.get<SoLieuNen>(`/don-vi/${donViId}/so-lieu-nen`, { signal }),
    gcTime: 0,
  });
  const [thongBao, setThongBao] = useState<string | null>(null);
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);
  const lamMoi = () => void queryClient.invalidateQueries({ queryKey: ['tham-dinh'] });

  return (
    <TaiDuLieu q={q}>
      {(d) => (
        <>
          <section className="khoi" aria-labelledby="so-lieu-don-vi">
            <h2 id="so-lieu-don-vi">{tenKy(d.ky)}</h2>
            <p>
              <strong>{d.donVi.ten}</strong>
            </p>
            <p>
              {d.daKhoa || d.trangThai ? (
                <NhanTrangBaoCao trang={d.trangThai ?? 'NHAP'} daKhoa={d.daKhoa} />
              ) : (
                <NhanTrangThai loai="chua">Chưa lưu lần nào</NhanTrangThai>
              )}
              <DauHieuViec nopSauHan={d.nopSauHan} />
            </p>
            {d.huyXacNhan && <DongHuyXacNhan ngay={ngayVN(d.huyXacNhan.luc)} lyDo={d.huyXacNhan.lyDo} />}
            <KhoiThongTin
              dong={[
                ...(d.nhapSo
                  ? [
                      {
                        nhan: 'Số tiền còn phải thu hồi (triệu đồng)',
                        giaTri: d.conPhaiThuHoiNghin === null ? 'Chưa có số liệu' : hienTienTrieu(d.conPhaiThuHoiNghin),
                      },
                      { nhan: 'Số đơn còn tồn', giaTri: d.donTon === null ? 'Chưa có số liệu' : hienSo(d.donTon) },
                    ]
                  : [{ nhan: 'Hai số', giaTri: 'Đơn vị này không nhập số' }]),
                ...(d.guiLuc ? [{ nhan: 'Gửi lúc', giaTri: gioNgay(d.guiLuc) }] : []),
                ...(d.xacNhanLuc ? [{ nhan: 'Xác nhận lúc', giaTri: gioNgay(d.xacNhanLuc) }] : []),
                ...(d.yKienTraLai ? [{ nhan: 'Ý kiến đã trả lại', giaTri: d.yKienTraLai }] : []),
              ]}
            />
          </section>
          <Phan2 phan2={d.phan2} />
          {thongBao && (
            <div ref={oXong} tabIndex={-1}>
              <ThongBao loai="dat">{thongBao}</ThongBao>
            </div>
          )}
          {duyet && d.id !== null && !d.daKhoa && (
            <ThaoTacThamDinh<SoLieuNen>
              key={d.phienBan}
              tieu="Thẩm định số liệu nền"
              goc={`/tham-dinh/so-lieu-nen/${d.id}`}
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
          <section className="khoi" aria-label={`Việc trong năm ${d.ky.nam}`}>
            <DanhSachViec
              nhom={[{ tieu: `Việc trong năm ${d.ky.nam}`, viec: d.viecNam2026.map(dongViec) }]}
              onChon={(ma) => {
                const v = d.viecNam2026.find((x) => x.nhiemVu.ma === ma);
                if (v) onChonViec?.(v.nhiemVu.id);
              }}
              rongChu="Không có việc nào trong năm."
            />
          </section>
        </>
      )}
    </TaiDuLieu>
  );
}
