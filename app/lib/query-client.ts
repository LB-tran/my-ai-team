import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api-client';

/** Không thử lại với lỗi 4xx (lỗi do yêu cầu/quyền); lỗi mạng/5xx thử lại tối đa 2 lần. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      refetchOnWindowFocus: false,
      staleTime: 15_000,
    },
    mutations: { retry: false },
  },
});
