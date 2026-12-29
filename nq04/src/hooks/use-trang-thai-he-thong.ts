import { useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type { TrangThaiHeThong } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';

export const KHOA_TRANG_THAI = ['he-thong', 'trang-thai'] as const;

/** Còn dữ liệu mẫu hay không, để hiện dải "Số liệu minh họa". */
export function useTrangThaiHeThong(): TrangThaiHeThong | undefined {
  return useQuery({
    queryKey: KHOA_TRANG_THAI,
    queryFn: ({ signal }) => api.get<TrangThaiHeThong>('/he-thong/trang-thai', { signal, boQuaXuLyChung: true }),
    staleTime: 5 * 60_000,
  }).data;
}

export function useCoDuLieuMau(): boolean {
  return useTrangThaiHeThong()?.coDuLieuMau ?? false;
}

/** Ngày giả lập "dd/mm/yyyy" của bản thử; undefined khi đang chạy theo ngày thật. */
export function useNgayGiaLap(): string | undefined {
  const ngay = useTrangThaiHeThong()?.ngayGiaLap;
  return ngay ? hienNgay(ngay) : undefined;
}
