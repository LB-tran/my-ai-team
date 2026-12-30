/* Người của Ban xem một việc của đơn vị; Thẩm định xác nhận, trả lại, hủy xác nhận (mục 17.3.5). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { DaiChiXemViec, DauHieuViec, DongHuyXacNhan, KhoiCapNhatViec, KhoiThongTin, ThongBao } from '@/components/ui';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import type { ViecChiTiet } from '@/core/kieu';
import { hienNgay, ngayHaiChuSoTrongChu } from '@/core/ngay';
import { TEN_TINH_TRANG_VIEC } from '@/core/nhan';
import { canNhanBanMat, CAU_XAC_NHAN_THIEU_MINH_CHUNG } from '@/core/viec';
import { gioNgay, ngayVN, NhanViec, xongSauHan } from './hien-viec';
import { MinhChungViec } from './minh-chung-viec';
import { ThaoTacThamDinh } from './thao-tac-tham-dinh';

export function ViecCuaBan({ donViId, nhiemVuId, duyet }: { donViId: number; nhiemVuId: number; duyet: boolean }) {
  const queryClient = useQueryClient();
  const khoa = ['don-vi', 'viec', donViId, nhiemVuId];
  const q = useQuery({
    queryKey: khoa,
    queryFn: ({ signal }) => api.get<ViecChiTiet>(`/don-vi/${donViId}/viec/${nhiemVuId}`, { signal }),
    gcTime: 0,
  });
  const [thongBao, setThongBao] = useState<string | null>(null);
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);

  function lamMoi() {
    void queryClient.invalidateQueries({ queryKey: ['tham-dinh'] });
    void queryClient.invalidateQueries({ queryKey: ['don-vi', 'ds-viec', donViId] });
  }

  return (
    <TaiDuLieu q={q}>
      {(v) => (
        <>
          {v.khongConApDung && <DaiChiXemViec />}
          <KhoiCapNhatViec
            ma={v.nhiemVu.ma}
            noiDung={v.nhiemVu.noiDung}
            hanGoc={v.nhiemVu.hanNgay ? hienNgay(v.nhiemVu.hanNgay) : ngayHaiChuSoTrongChu(v.nhiemVu.thoiHanGhi)}
            canNop={v.nhiemVu.canNop}
            tinhTrang={null}
            chiXem
            chuTinhTrang={
              v.tinhTrang === 'CHUA_CO_SO_LIEU' && v.daQuaHan
                ? 'Chưa có số liệu, đã qua thời hạn'
                : TEN_TINH_TRANG_VIEC[v.tinhTrang]
            }
          />
          <section className="khoi">
            <p>
              <strong>{v.donVi.ten}</strong> <NhanViec v={v} />
              <DauHieuViec xongSauHan={xongSauHan(v)} />
            </p>
            {v.huyXacNhan && <DongHuyXacNhan ngay={ngayVN(v.huyXacNhan.luc)} lyDo={v.huyXacNhan.lyDo} />}
            <KhoiThongTin
              dong={[
                ...(v.ngayXongThucTe ? [{ nhan: 'Ngày xong thực tế', giaTri: hienNgay(v.ngayXongThucTe) }] : []),
                ...(v.lyDoCham ? [{ nhan: 'Lý do chậm', giaTri: v.lyDoCham }] : []),
                ...(v.ngayDuKien ? [{ nhan: 'Ngày dự kiến hoàn thành', giaTri: hienNgay(v.ngayDuKien) }] : []),
                ...(v.lyDoKhongPhatSinh ? [{ nhan: 'Lý do không phát sinh', giaTri: v.lyDoKhongPhatSinh }] : []),
                ...(v.guiLuc ? [{ nhan: 'Gửi lúc', giaTri: gioNgay(v.guiLuc) }] : []),
                ...(v.xacNhanLuc
                  ? [{ nhan: 'Xác nhận lúc', giaTri: `${gioNgay(v.xacNhanLuc)}${v.xacNhanBoiTen ? `, ${v.xacNhanBoiTen}` : ''}` }]
                  : []),
                ...(v.daNhanBanMat ? [{ nhan: 'Văn bản mật', giaTri: 'Đã nhận bản theo đường văn bản mật' }] : []),
                ...(v.yKienTraLai ? [{ nhan: 'Ý kiến đã trả lại', giaTri: v.yKienTraLai }] : []),
              ]}
            />
            <MinhChungViec viec={v} chiXem onTaiLai={() => void q.refetch()} />
          </section>
          {thongBao && (
            <div ref={oXong} tabIndex={-1}>
              <ThongBao loai="dat">{thongBao}</ThongBao>
            </div>
          )}
          {duyet && v.id !== null && !v.khongConApDung && (
            <ThaoTacThamDinh
              key={v.phienBan}
              tieu="Thẩm định việc này"
              goc={`/tham-dinh/viec/${v.id}`}
              phienBan={v.phienBan}
              choXacNhan={v.trangThai === 'CHO_XAC_NHAN'}
              daXacNhan={v.trangThai === 'HOAN_THANH' || v.trangThai === 'KHONG_PHAT_SINH'}
              canBanMat={
                v.deNghi === 'HOAN_THANH' &&
                canNhanBanMat(
                  v.nhiemVu,
                  v.minhChung.map((m) => ({ loai: m.loai, coTep: m.tep !== null })),
                )
              }
              canCamKet={v.laDonViCuaBan}
              lyDoKhoa={v.deNghi === 'HOAN_THANH' && v.minhChung.length === 0 ? CAU_XAC_NHAN_THIEU_MINH_CHUNG : null}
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
