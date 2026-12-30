/* Phần chung của các trang quản trị danh mục (mục 21.3 đến 21.7). */
import { Link, useLocation } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError, thongDiepLoi } from '@app/lib/api-client';
import { usePhien } from '@app/lib/phien';
import { DaiCanhBaoSaoLuu, ThongBao, ThongBaoCoNguoiSua } from '@/components/ui';
import { CAU_KHONG_GHI_DUOC, HAN_CANH_BAO_MS } from '@/core/sao-luu';
import type { TinhTrangSaoLuu } from '@/core/sao-luu';
import { NGAY } from '@/core/thoi-gian';

export const KHOA_SAO_LUU = ['quan-tri', 'sao-luu'];
export const SO_NGAY_CANH_BAO = HAN_CANH_BAO_MS / NGAY;

export const docSaoLuu = ({ signal }: { signal: AbortSignal }) => api.get<TinhTrangSaoLuu>('/quan-tri/sao-luu', { signal });

/** 409 vì người khác vừa sửa: câu riêng. Lỗi khác (kể cả từ chối theo trạng thái): câu của máy chủ. */
export const laNguoiKhacSua = (loi: unknown): boolean => loi instanceof ApiError && loi.code === 'CONFLICT';

export function LoiQuanTri({ loi }: { loi: unknown }) {
  if (loi === null || loi === undefined) return null;
  return laNguoiKhacSua(loi) ? <ThongBaoCoNguoiSua /> : <ThongBao loai="loi">{thongDiepLoi(loi)}</ThongBao>;
}

/** Dải đầu mọi trang Quản trị khi sao lưu quá hạn hoặc không đọc được thư mục sao lưu. */
export function CanhBaoSaoLuu() {
  const { coQuyenHan } = usePhien();
  const { pathname } = useLocation();
  const q = useQuery({ queryKey: KHOA_SAO_LUU, queryFn: docSaoLuu, enabled: coQuyenHan('sao_luu.thuc_hien') });
  const t = q.data;
  if (!t || (t.docDuoc && !t.quaHan)) return null;
  return (
    <>
      {!t.docDuoc ? <ThongBao loai="loi">{CAU_KHONG_GHI_DUOC}</ThongBao> : <DaiCanhBaoSaoLuu soNgay={SO_NGAY_CANH_BAO} chuaCoBan={t.banGanNhat === null} />}
      {pathname !== '/quan-tri/sao-luu' && (
        <p>
          <Link className="lien-ket-dong" to="/quan-tri/sao-luu">
            Mở trang Sao lưu
          </Link>
        </p>
      )}
    </>
  );
}
