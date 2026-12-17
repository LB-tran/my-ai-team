/** Báo cáo (đọc: report.read.all | report.read.own; ghi: report.edit.own; duyệt: report.review). */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type {
  ApproveReportBody,
  ID,
  Period,
  Unit,
  ReportDetail,
  ReportListQuery,
  ReportSummary,
  ReturnReportBody,
  SaveReportValuesBody,
  SubmitReportBody,
} from '@app/lib/api-types';
import { queryKeys } from './keys';

export function useReports(params: ReportListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.reports.list(params),
    queryFn: ({ signal }) => api.getPage<ReportSummary>('/reports', params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useReport(id: ID | undefined) {
  return useQuery({
    queryKey: queryKeys.reports.detail(id ?? ''),
    queryFn: ({ signal }) => api.get<ReportDetail>(`/reports/${id}`, undefined, { signal }),
    enabled: !!id,
  });
}

/**
 * Mọi mutation báo cáo trả ReportDetail: ghi vào cache chi tiết, làm mới danh sách,
 * tiến độ kỳ, tổng hợp (số đã duyệt đổi) và dashboard.
 */
function useReportMutationSuccess() {
  const queryClient = useQueryClient();
  return async (detail: ReportDetail) => {
    queryClient.setQueryData(queryKeys.reports.detail(detail.id), detail);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [...queryKeys.reports.all, 'list'] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.periods.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.aggregation.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    ]);
  };
}

/** PUT /reports/:id/values — lưu nháp (ghi đè toàn bộ). Lỗi VERSION_CONFLICT: nạp lại báo cáo. */
export function useSaveReportValues() {
  const onSuccess = useReportMutationSuccess();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: SaveReportValuesBody }) =>
      api.put<ReportDetail>(`/reports/${id}/values`, body),
    onSuccess,
  });
}

/** POST /reports/:id/submit. Lỗi REPORT_INVALID có `details: ReportIssue[]`. */
export function useSubmitReport() {
  const onSuccess = useReportMutationSuccess();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: SubmitReportBody }) =>
      api.post<ReportDetail>(`/reports/${id}/submit`, body),
    onSuccess,
  });
}

export function useWithdrawReport() {
  const onSuccess = useReportMutationSuccess();
  return useMutation({
    mutationFn: (id: ID) => api.post<ReportDetail>(`/reports/${id}/withdraw`),
    onSuccess,
  });
}

export function useApproveReport() {
  const onSuccess = useReportMutationSuccess();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body?: ApproveReportBody }) =>
      api.post<ReportDetail>(`/reports/${id}/approve`, body),
    onSuccess,
  });
}

/** reason bắt buộc, 5..2000 ký tự. */
export function useReturnReport() {
  const onSuccess = useReportMutationSuccess();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: ReturnReportBody }) =>
      api.post<ReportDetail>(`/reports/${id}/return`, body),
    onSuccess,
  });
}

/**
 * Tùy chọn cho bộ lọc trang /bao-cao (kỳ, đơn vị). Chỉ gọi khi `enabled` (Ban Nội chính có period.read/unit.read).
 * Dùng chung khóa với usePeriods/useUnits nên tái dụng cache.
 */
export function useReportFilterOptions(enabled: boolean) {
  const periods = useQuery({
    queryKey: queryKeys.periods.list({ pageSize: 100 }),
    queryFn: ({ signal }) => api.getPage<Period>('/periods', { pageSize: 100 }, { signal }),
    enabled,
  });
  const units = useQuery({
    queryKey: queryKeys.units.list({ pageSize: 100, isActive: true }),
    queryFn: ({ signal }) => api.getPage<Unit>('/units', { pageSize: 100, isActive: true }, { signal }),
    enabled,
  });
  return { periods, units };
}
