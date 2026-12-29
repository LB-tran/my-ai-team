/* Báo cáo một quý của đơn vị: biểu nhập khi còn sửa được, ngược lại chỉ xem (ARCHITECTURE.md 18.6, 18.6.1). */
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { BieuBaoCao } from '@/components/bao-cao/bieu-bao-cao';
import { conNgay } from '@/components/bao-cao/bieu';
import { ChiXemBaoCao } from '@/components/bao-cao/chi-xem';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { chuHanNop, DongKyHan, NhanTrangBaoCao, ThongBao, TieuDeTrang } from '@/components/ui';
import type { BaoCaoQuy } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';
import { tenKy } from '@/core/nhan';
import { tenKyTrongCau } from '@/core/ky';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useTrang } from '@/hooks/use-trang';
import { TrangKhongTimThayPage } from './trang-loi';

export function BaoCaoQuyChiTietPage() {
  const { kyId = '' } = useParams();
  if (!/^[1-9]\d{0,8}$/.test(kyId)) return <TrangKhongTimThayPage />;
  return <MotKy key={kyId} kyId={Number(kyId)} />;
}

function MotKy({ kyId }: { kyId: number }) {
  const khoa = ['bao-cao', 'cua-toi', kyId];
  const q = useQuery({
    queryKey: khoa,
    queryFn: ({ signal }) => api.get<BaoCaoQuy>(`/bao-cao-quy/cua-toi/${kyId}`, { signal }),
    // Luôn đọc bản mới khi mở, để phienBan gửi đi đúng với nội dung đang xem.
    gcTime: 0,
  });
  const tieu = q.data ? `Báo cáo ${tenKyTrongCau(q.data.ky)}` : 'Báo cáo quý';
  useTrang(tieu, 'bao-cao-quy-chi-tiet');
  // Gửi xong thì nút vừa bấm biến mất cùng biểu: đưa tiêu điểm tới câu báo đã gửi.
  const [daGui, setDaGui] = useState(false);
  const oDaGui = useGiuTieuDiem<HTMLDivElement>(daGui ? q.data?.trangThai : null);

  // null: kỳ không bị khóa trong lúc đang nhập.
  const [khoaKhiNhap, setKhoaKhiNhap] = useState<{ giuNhap: boolean } | null>(null);
  const oKhoa = useGiuTieuDiem<HTMLDivElement>(khoaKhiNhap ? q.data?.ky.trangThai : null);

  if (q.error instanceof ApiError && q.error.status === 404) return <TrangKhongTimThayPage />;
  return (
    <>
      <TieuDeTrang tieu={tieu} />
      <Link className="lien-ket-dong" to="/bao-cao-quy">
        Về danh sách kỳ
      </Link>
      <TaiDuLieu q={q}>
        {(d) => (
          <>
            <DongKyHan ky={tenKy(d.ky)} han={chuHanNop(hienNgay(d.ky.hanNop), conNgay(d.homNay, d.ky.hanNop))} />
            <p>
              <NhanTrangBaoCao trang={d.trangThai ?? 'NHAP'} />
            </p>
            {d.ky.trangThai === 'DA_KHOA' && (
              <div ref={oKhoa} tabIndex={-1}>
                <ThongBao loai="luu-y">
                  Kỳ này đã khóa.
                  {khoaKhiNhap?.giuNhap &&
                    ' Nội dung đang nhập dở được giữ lại; khi kỳ mở lại, mở báo cáo sẽ thấy lời mời khôi phục.'}
                </ThongBao>
              </div>
            )}
            {d.trangThai === 'DA_GUI' && (
              <div ref={oDaGui} tabIndex={-1}>
                <ThongBao loai="dat">Đã gửi Phòng 2. Chờ xác nhận.</ThongBao>
              </div>
            )}
            {d.duocSua ? (
              <BieuBaoCao
                d={d}
                khoaTruyVan={khoa}
                onTaiLai={() => void q.refetch()}
                onDaGui={() => setDaGui(true)}
                onKyKhoa={(giuNhap) => {
                  setKhoaKhiNhap({ giuNhap });
                  void q.refetch();
                }}
              />
            ) : (
              <ChiXemBaoCao d={d} />
            )}
          </>
        )}
      </TaiDuLieu>
    </>
  );
}
