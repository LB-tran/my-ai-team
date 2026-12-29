import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api-client';

/** Không gọi ngầm: tắt gọi lại theo chu kỳ, khi quay lại cửa sổ, khi có mạng lại (mục 6.4). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (lan, loi) => !(loi instanceof ApiError && loi.status >= 400 && loi.status < 500) && lan < 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchInterval: false,
      staleTime: 15_000,
    },
  },
});
