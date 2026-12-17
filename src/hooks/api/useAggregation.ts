/** Tổng hợp (đọc: aggregation.read; xuất: aggregation.export). */
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type {
  AggregationExportQuery,
  AggregationPeriodQuery,
  AggregationRangeQuery,
  AggregationResult,
  AggregationTrendQuery,
  ID,
  Trend,
} from '@app/lib/api-types';
import { queryKeys } from './keys';

/** GET /aggregation/periods/:periodId. `enabled` mặc định = có periodId. */
export function usePeriodAggregation(periodId: ID | undefined, params: AggregationPeriodQuery = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.aggregation.period(periodId ?? '', params),
    queryFn: ({ signal }) =>
      api.get<AggregationResult>(`/aggregation/periods/${periodId}`, params, { signal }),
    enabled: enabled && !!periodId,
  });
}

/** GET /aggregation/range — luôn truyền `enabled` = form lọc đã đủ điều kiện. */
export function useRangeAggregation(params: AggregationRangeQuery | null) {
  return useQuery({
    queryKey: queryKeys.aggregation.range(params ?? {}),
    queryFn: ({ signal }) => api.get<AggregationResult>('/aggregation/range', params ?? {}, { signal }),
    enabled: params !== null,
  });
}

/** GET /aggregation/trend */
export function useTrend(params: AggregationTrendQuery | null) {
  return useQuery({
    queryKey: queryKeys.aggregation.trend(params ?? {}),
    queryFn: ({ signal }) => api.get<Trend>('/aggregation/trend', params ?? {}, { signal }),
    enabled: params !== null,
  });
}

/** Xuất .xlsx theo kỳ. mutate({ periodId, include }) → tải tệp xuống; kết quả là tên tệp. */
export function useExportPeriodAggregation() {
  return useMutation({
    mutationFn: ({ periodId, ...query }: { periodId: ID } & AggregationExportQuery) =>
      api.download(`/aggregation/periods/${periodId}/export`, query, 'tong-hop-ky.xlsx'),
  });
}

/** Xuất .xlsx theo khoảng kỳ (cùng tham số /aggregation/range). */
export function useExportRangeAggregation() {
  return useMutation({
    mutationFn: (query: AggregationRangeQuery) => api.download('/aggregation/range/export', query, 'tong-hop-khoang-ky.xlsx'),
  });
}
