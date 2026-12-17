/** Kỳ báo cáo (đọc: period.read; ghi: period.manage). */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type {
  ID,
  Period,
  PeriodCreateBody,
  PeriodListQuery,
  PeriodProgressResult,
  PeriodUpdateBody,
} from '@app/lib/api-types';
import { queryKeys } from './keys';

export function usePeriods(params: PeriodListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.periods.list(params),
    queryFn: ({ signal }) => api.getPage<Period>('/periods', params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function usePeriod(id: ID | undefined) {
  return useQuery({
    queryKey: queryKeys.periods.detail(id ?? ''),
    queryFn: ({ signal }) => api.get<Period>(`/periods/${id}`, undefined, { signal }),
    enabled: !!id,
  });
}

/** GET /periods/:id/progress — tiến độ + danh sách báo cáo của kỳ. */
export function usePeriodProgress(id: ID | undefined) {
  return useQuery({
    queryKey: queryKeys.periods.progress(id ?? ''),
    queryFn: ({ signal }) => api.get<PeriodProgressResult>(`/periods/${id}/progress`, undefined, { signal }),
    enabled: !!id,
  });
}

/** Sau khi kỳ thay đổi: làm mới kỳ (kể cả tiến độ), báo cáo (mở kỳ/đồng bộ đơn vị tạo báo cáo), tổng hợp, dashboard. */
function useInvalidatePeriods() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.periods.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.aggregation.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    ]);
}

export function useCreatePeriod() {
  const invalidate = useInvalidatePeriods();
  return useMutation({ mutationFn: (body: PeriodCreateBody) => api.post<Period>('/periods', body), onSuccess: invalidate });
}

export function useUpdatePeriod() {
  const invalidate = useInvalidatePeriods();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: PeriodUpdateBody }) => api.patch<Period>(`/periods/${id}`, body),
    onSuccess: invalidate,
  });
}

export type PeriodAction = 'open' | 'close' | 'reopen' | 'sync-units';

/** POST /periods/:id/{open|close|reopen|sync-units} */
export function usePeriodAction() {
  const invalidate = useInvalidatePeriods();
  return useMutation({
    mutationFn: ({ id, action }: { id: ID; action: PeriodAction }) => api.post<Period>(`/periods/${id}/${action}`),
    onSuccess: invalidate,
  });
}
