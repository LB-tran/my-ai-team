import { useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type { TrangThaiHeThong } from '@/core/kieu';

export const KHOA_TRANG_THAI = ['he-thong', 'trang-thai'] as const;

/** Còn dữ liệu mẫu hay không, để hiện dải "Số liệu minh họa". */
export function useCoDuLieuMau(): boolean {
  const q = useQuery({
    queryKey: KHOA_TRANG_THAI,
    queryFn: ({ signal }) => api.get<TrangThaiHeThong>('/he-thong/trang-thai', { signal, boQuaXuLyChung: true }),
    staleTime: 5 * 60_000,
  });
  return q.data?.coDuLieuMau ?? false;
}
