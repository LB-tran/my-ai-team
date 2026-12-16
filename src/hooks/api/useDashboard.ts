import { useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type { Dashboard } from '@app/lib/api-types';
import { queryKeys } from './keys';

/** GET /dashboard — dữ liệu theo vai trò (`kind: 'BNC' | 'UNIT'`). */
export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.all,
    queryFn: ({ signal }) => api.get<Dashboard>('/dashboard', undefined, { signal }),
  });
}
