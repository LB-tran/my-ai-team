/**
 * Khóa truy vấn TanStack Query — nguồn duy nhất cho toàn ứng dụng.
 * Quy ước: [miền, 'list' | 'detail' | ..., tham số]. Gốc `xxx.all` dùng để invalidate cả miền.
 */
import type { ID } from '@app/lib/api-types';

export const queryKeys = {
  auth: { all: ['auth'] as const },
  dashboard: { all: ['dashboard'] as const },
  users: {
    all: ['users'] as const,
    list: (params: object) => ['users', 'list', params] as const,
    detail: (id: ID) => ['users', 'detail', id] as const,
  },
  unitTypes: {
    all: ['unit-types'] as const,
    list: (params: object) => ['unit-types', 'list', params] as const,
  },
  units: {
    all: ['units'] as const,
    list: (params: object) => ['units', 'list', params] as const,
    detail: (id: ID) => ['units', 'detail', id] as const,
  },
  fields: {
    all: ['fields'] as const,
    list: (params: object) => ['fields', 'list', params] as const,
  },
  indicators: {
    all: ['indicators'] as const,
    list: (params: object) => ['indicators', 'list', params] as const,
  },
  templates: {
    all: ['templates'] as const,
    list: (params: object) => ['templates', 'list', params] as const,
    detail: (id: ID) => ['templates', 'detail', id] as const,
  },
  periods: {
    all: ['periods'] as const,
    list: (params: object) => ['periods', 'list', params] as const,
    detail: (id: ID) => ['periods', 'detail', id] as const,
    progress: (id: ID) => ['periods', 'progress', id] as const,
  },
  reports: {
    all: ['reports'] as const,
    list: (params: object) => ['reports', 'list', params] as const,
    detail: (id: ID) => ['reports', 'detail', id] as const,
  },
  aggregation: {
    all: ['aggregation'] as const,
    period: (periodId: ID, params: object) => ['aggregation', 'period', periodId, params] as const,
    range: (params: object) => ['aggregation', 'range', params] as const,
    trend: (params: object) => ['aggregation', 'trend', params] as const,
  },
  auditLogs: {
    all: ['audit-logs'] as const,
    list: (params: object) => ['audit-logs', 'list', params] as const,
  },
};
