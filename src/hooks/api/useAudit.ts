import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type { AuditLog, AuditLogListQuery } from '@app/lib/api-types';
import { queryKeys } from './keys';

/** GET /audit-logs (phân trang) — cần `audit.read`. */
export function useAuditLogs(params: AuditLogListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.auditLogs.list(params),
    queryFn: ({ signal }) => api.getPage<AuditLog>('/audit-logs', params, { signal }),
    placeholderData: keepPreviousData,
  });
}
