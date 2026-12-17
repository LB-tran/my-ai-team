import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/**
 * Bộ lọc đồng bộ URL (?key=value). Đổi bất kỳ bộ lọc nào (không phải `page`) sẽ đưa `page` về 1.
 *
 *   const { get, getInt, set } = useUrlFilters();
 *   set({ status: 'DRAFT' });  // ''/undefined/null = xóa khỏi URL
 */
export function useUrlFilters() {
  const [params, setParams] = useSearchParams();

  const get = useCallback((key: string) => params.get(key) ?? '', [params]);
  const getInt = useCallback(
    (key: string, fallback?: number) => {
      const raw = params.get(key);
      if (raw === null || !/^\d{1,9}$/.test(raw)) return fallback;
      return Number(raw);
    },
    [params],
  );
  const set = useCallback(
    (updates: Record<string, string | number | null | undefined>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          let resetPage = false;
          for (const [key, value] of Object.entries(updates)) {
            if (key !== 'page') resetPage = true;
            if (value === undefined || value === null || value === '') next.delete(key);
            else next.set(key, String(value));
          }
          if (resetPage && !('page' in updates)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );
  return { params, get, getInt, set };
}
