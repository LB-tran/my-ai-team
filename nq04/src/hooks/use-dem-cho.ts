import { useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';

export interface DemCho {
  viec: number;
  soLieuNen: number;
}

/** Số mục đang chờ Thẩm định. Không gọi theo chu kỳ; làm mới sau mỗi lần xử lý và khi chuyển trang. */
export function useDemCho(bat: boolean) {
  return useQuery({
    queryKey: ['tham-dinh', 'dem'],
    queryFn: ({ signal }) => api.get<DemCho>('/tham-dinh/dem', { signal }),
    enabled: bat,
  });
}
