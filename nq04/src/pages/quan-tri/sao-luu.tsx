/* Sao lưu (ARCHITECTURE.md mục 21.7, 21.14 điểm 2). Không tải, không xóa, không phục hồi qua trang web. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api, choTheoMayChu } from '@app/lib/api-client';
import { dinhDangNgayGio } from '@app/lib/dinh-dang';
import { chuDungLuong } from '@/components/chung/dung-luong';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { docSaoLuu, KHOA_SAO_LUU, LoiQuanTri } from '@/components/quan-tri/chung';
import { ThongBao, TieuDeTrang, TinhTrangSaoLuu as KhoiSaoLuu } from '@/components/ui';
import { TEN_KET_QUA_BAN } from '@/core/sao-luu';
import type { TinhTrangSaoLuu } from '@/core/sao-luu';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const NHIP_HOI_MS = 3000;

export function SaoLuuPage() {
  useTrang('Sao lưu');
  const queryClient = useQueryClient();
  const q = useQuery({ queryKey: KHOA_SAO_LUU, queryFn: docSaoLuu, refetchOnMount: 'always' });
  // Giờ của bản mới nhất lúc bấm; undefined: chưa bấm.
  const [lucTruoc, setLucTruoc] = useState<string | undefined>(undefined);
  const ghi = useGui();
  const dangChay = q.data?.dangChay != null;

  // Đang có lượt chạy thì hỏi lại mỗi 3 giây; rời trang hay chạy xong thì dừng.
  // Bị máy chủ bảo chờ (429) thì đợi đúng khoảng đó rồi mới hỏi tiếp.
  const { refetch, dataUpdatedAt, errorUpdatedAt, error } = q;
  const nhip = Math.max(NHIP_HOI_MS, choTheoMayChu(error));
  useEffect(() => {
    if (!dangChay) return;
    const hen = setTimeout(() => void refetch(), nhip);
    return () => clearTimeout(hen);
  }, [dangChay, dataUpdatedAt, errorUpdatedAt, refetch, nhip]);

  function saoLuu() {
    const truoc = q.data?.banGanNhat?.luc ?? '';
    setLucTruoc(undefined);
    void ghi.chay(async () => {
      let t = await api.post<TinhTrangSaoLuu>('/quan-tri/sao-luu');
      // Không thấy lượt đang chạy, bản mới hay lỗi: hỏi lại một lần rồi mới kết luận.
      if (!t.dangChay && !t.loiGanNhat && (t.banGanNhat?.luc ?? '') <= truoc) t = await api.get<TinhTrangSaoLuu>('/quan-tri/sao-luu');
      queryClient.setQueryData(KHOA_SAO_LUU, t);
      setLucTruoc(truoc);
    });
  }

  return (
    <>
      <TieuDeTrang tieu="Sao lưu" />
      <ThanhQuanTri />
      <LoiQuanTri loi={ghi.loi} />
      <TaiDuLieu q={q}>
        {(d) => (
          <>
            {d.loiGanNhat && (
              <ThongBao loai="loi">
                Lượt sao lưu lúc {dinhDangNgayGio(d.loiGanNhat.luc)} không thành công. {d.loiGanNhat.thongBao}
              </ThongBao>
            )}
            {lucTruoc !== undefined &&
              !d.dangChay &&
              !d.loiGanNhat &&
              ((d.banGanNhat?.luc ?? '') > lucTruoc ? (
                <ThongBao loai="dat">Đã sao lưu xong. Bản mới nằm đầu bảng.</ThongBao>
              ) : (
                <ThongBao loai="canh">Chưa tạo được bản mới. Thử lại sau ít phút.</ThongBao>
              ))}
            <div aria-live="polite">{d.dangChay && <p>Đang sao lưu. Có thể mất vài phút.</p>}</div>
            {/* Cảnh báo quá hạn đã hiện ở đầu trang (dưới thanh mục). */}
            <KhoiSaoLuu
              lanGanNhat={d.banGanNhat ? dinhDangNgayGio(d.banGanNhat.luc) : null}
              canhBao={false}
              dai={false}
              dangChay={dangChay || ghi.dangGui}
              onSaoLuuNgay={saoLuu}
              ban={d.ds.map((b) => ({
                gio: dinhDangNgayGio(b.luc),
                co: chuDungLuong(b.kichThuoc),
                ketQua: b.ketQua === 'HONG' ? 'LOI' : 'THANH_CONG',
                pdfThieu: b.soTepThieu ?? undefined,
              }))}
            />
            {d.ds.some((b) => b.ketQua === 'HONG') && <p>Dòng ghi "Lỗi": {TEN_KET_QUA_BAN.HONG.toLowerCase()}.</p>}
            <p>Máy chủ giữ {d.giuSoBan} bản gần nhất.</p>
          </>
        )}
      </TaiDuLieu>
    </>
  );
}
