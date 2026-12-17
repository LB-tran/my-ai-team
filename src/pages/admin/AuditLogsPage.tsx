import { useEffect, useState } from 'react';
import { Eye, ScrollText } from 'lucide-react';
import type { AuditLog } from '@app/lib/api-types';
import { formatDateTime } from '@app/lib/format';
import { AuditDetailModal } from '@/components/admin/AuditDetailModal';
import { AUDIT_ACTION_CODES, AUDIT_ACTION_LABELS } from '@/components/admin/audit-actions';
import { PAGE_SIZE, useUrlFilters } from '@/components/admin/common';
import { QueryState } from '@/components/feedback/QueryState';
import {
  Badge,
  Button,
  EmptyState,
  FormField,
  IconButton,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
  TableContainer,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from '@/components/ui';
import { useAuditLogs } from '@/hooks/api/useAudit';
import { usePageTitle } from '@/hooks/usePageTitle';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** 'YYYY-MM-DD' (giờ Việt Nam) -> ISO 8601 đầu/cuối ngày. */
function dayBoundary(value: string, end: boolean): string | undefined {
  if (!DATE_PATTERN.test(value)) return undefined;
  const date = new Date(`${value}T${end ? '23:59:59.999' : '00:00:00.000'}+07:00`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function Results({ action, from, to }: { action: string; from: string; to: string }) {
  const filters = useUrlFilters();
  const [selected, setSelected] = useState<AuditLog | null>(null);
  const query = useAuditLogs({
    page: filters.page,
    pageSize: PAGE_SIZE,
    action: action || undefined,
    from: dayBoundary(from, false),
    to: dayBoundary(to, true),
  });
  const total = query.data?.meta.total;
  const { page, setPage } = filters;
  useEffect(() => {
    if (total !== undefined && total > 0 && page > Math.ceil(total / PAGE_SIZE)) setPage(Math.ceil(total / PAGE_SIZE));
  }, [total, page, setPage]);

  return (
    <>
      <QueryState
        query={query}
        empty={
          <EmptyState
            icon={<ScrollText className="size-6" aria-hidden="true" />}
            title="Không có bản ghi nhật ký"
            description={action || from || to ? 'Thử thay đổi hoặc xóa bộ lọc.' : undefined}
          />
        }
      >
        {({ data, meta }) => (
          <div className="flex flex-col gap-3">
            <TableContainer>
              <Table>
                <THead>
                  <Tr>
                    <Th>Thời gian</Th>
                    <Th>Người thực hiện</Th>
                    <Th>Hành động</Th>
                    <Th>Đối tượng</Th>
                    <Th>Địa chỉ IP</Th>
                    <Th align="right">Chi tiết</Th>
                  </Tr>
                </THead>
                <TBody>
                  {data.map((log) => (
                    <Tr key={log.id} className="cursor-pointer" onClick={() => setSelected(log)}>
                      <Td className="whitespace-nowrap">{formatDateTime(log.createdAt)}</Td>
                      <Td className="min-w-40">
                        {log.actor ? (
                          <>
                            <div className="font-medium">{log.actor.fullName}</div>
                            <div className="font-mono text-xs text-neutral-600">{log.actor.username}</div>
                          </>
                        ) : (
                          <span className="font-mono text-xs">{log.actorUsername ?? '—'}</span>
                        )}
                      </Td>
                      <Td className="min-w-48">
                        <div>{AUDIT_ACTION_LABELS[log.action] ?? 'Hành động khác'}</div>
                        <Badge className="mt-1 font-mono">{log.action}</Badge>
                      </Td>
                      <Td className="min-w-32 text-xs">
                        {log.entityType ? (
                          <>
                            <div>{log.entityType}</div>
                            {log.entityId && <div className="font-mono text-neutral-600">{log.entityId}</div>}
                          </>
                        ) : (
                          <span className="text-neutral-500">—</span>
                        )}
                      </Td>
                      <Td className="font-mono text-xs whitespace-nowrap">{log.ip ?? '—'}</Td>
                      <Td align="right">
                        <IconButton
                          aria-label={`Xem chi tiết nhật ký ${AUDIT_ACTION_LABELS[log.action] ?? log.action} lúc ${formatDateTime(log.createdAt)}`}
                          size="sm"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelected(log);
                          }}
                        >
                          <Eye className="size-4" aria-hidden="true" />
                        </IconButton>
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </TableContainer>
            <Pagination page={meta.page} pageSize={meta.pageSize} total={meta.total} onPageChange={filters.setPage} />
          </div>
        )}
      </QueryState>
      {selected && <AuditDetailModal log={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

export default function AuditLogsPage() {
  usePageTitle('Nhật ký hệ thống');
  const filters = useUrlFilters();
  const action = filters.get('action');
  const from = filters.get('from');
  const to = filters.get('to');
  const invalidRange = from !== '' && to !== '' && from > to;

  return (
    <>
      <PageHeader title="Nhật ký hệ thống" description="Lịch sử các thao tác quan trọng. Bấm vào một dòng để xem chi tiết." />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="search" aria-label="Bộ lọc nhật ký">
        <FormField label="Hành động">
          <Select value={action} onChange={(event) => filters.setFilter('action', event.target.value)}>
            <option value="">Tất cả hành động</option>
            {AUDIT_ACTION_CODES.map((code) => (
              <option key={code} value={code}>
                {AUDIT_ACTION_LABELS[code]} ({code})
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Từ ngày">
          <Input type="date" value={from} max={to || undefined} onChange={(event) => filters.setFilter('from', event.target.value)} />
        </FormField>
        <FormField label="Đến ngày" error={invalidRange ? '"Đến ngày" phải sau hoặc bằng "Từ ngày".' : undefined}>
          <Input type="date" value={to} min={from || undefined} onChange={(event) => filters.setFilter('to', event.target.value)} />
        </FormField>
        {filters.hasFilters && (
          <div className="flex items-end">
            <Button variant="ghost" onClick={filters.clear}>
              Xóa bộ lọc
            </Button>
          </div>
        )}
      </div>
      {invalidRange ? null : <Results action={action} from={from} to={to} />}
    </>
  );
}
