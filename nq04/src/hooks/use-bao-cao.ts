import { useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type { BaoCaoQuyTomTat, ViecCuaDonVi } from '@/core/kieu';

/** Mọi kỳ quý đã mở của đơn vị, mới trước. */
export function useDsBaoCao() {
  return useQuery({
    queryKey: ['bao-cao', 'ds'],
    queryFn: ({ signal }) => api.get<BaoCaoQuyTomTat[]>('/bao-cao-quy/cua-toi', { signal }),
  });
}

/** Ngày hôm nay theo máy chủ (không theo đồng hồ máy người dùng). Chỉ tài khoản đơn vị gọi được. */
export function useHomNay() {
  return useQuery({
    queryKey: ['viec', 'cua-toi'],
    queryFn: ({ signal }) => api.get<ViecCuaDonVi>('/viec-cua-toi', { signal }),
    select: (d) => d.homNay,
  });
}
