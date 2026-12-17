import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { getErrorMessage } from '@app/lib/api-client';
import { EmptyState, ErrorState, LoadingBlock } from '@/components/ui';

/** Phần tối thiểu của UseQueryResult mà QueryState cần. */
type QueryLike<T> = {
  data: T | undefined;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => unknown;
};

type Props<T> = {
  query: QueryLike<T>;
  /** Render khi có dữ liệu (và không rỗng). */
  children: (data: T) => ReactNode;
  /** Quyết định "rỗng". Mặc định: mảng rỗng, hoặc `{ data: [] }` của danh sách phân trang. */
  isEmpty?: (data: T) => boolean;
  /** Nội dung khi rỗng. Mặc định: EmptyState "Chưa có dữ liệu". */
  empty?: ReactNode;
  loadingLabel?: string;
  errorTitle?: string;
};

function defaultIsEmpty(data: unknown): boolean {
  if (Array.isArray(data)) return data.length === 0;
  if (data && typeof data === 'object' && 'data' in data && Array.isArray((data as { data: unknown }).data)) {
    return (data as { data: unknown[] }).data.length === 0;
  }
  return false;
}

/**
 * Bọc trạng thái tải / lỗi (kèm "Thử lại") / rỗng của một useQuery.
 *
 *   const query = useUnits(params);
 *   <QueryState query={query} empty={<EmptyState title="Chưa có đơn vị" />}>
 *     {(page) => <UnitTable rows={page.data} meta={page.meta} />}
 *   </QueryState>
 */
export function QueryState<T>({ query, children, isEmpty = defaultIsEmpty, empty, loadingLabel, errorTitle }: Props<T>) {
  if (query.isPending) return <LoadingBlock label={loadingLabel} />;
  if (query.isError || query.data === undefined) {
    return (
      <ErrorState title={errorTitle} message={getErrorMessage(query.error)} onRetry={() => void query.refetch()} />
    );
  }
  if (isEmpty(query.data)) {
    return (
      <>
        {empty ?? (
          <EmptyState icon={<Inbox className="size-6" aria-hidden="true" />} title="Chưa có dữ liệu" />
        )}
      </>
    );
  }
  return <>{children(query.data)}</>;
}
