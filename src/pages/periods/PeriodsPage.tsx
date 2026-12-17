import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import type { PeriodStatus } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { dueInfo, formatDateTime, formatNumber, PERIOD_STATUS_LABELS } from '@app/lib/format';
import { useUrlFilters } from '@/components/common/useUrlFilters';
import { PeriodStatusBadge } from '@/components/common/StatusBadge';
import { QueryState } from '@/components/feedback/QueryState';
import { PeriodActionButtons } from '@/components/periods/PeriodActions';
import { PeriodFormModal } from '@/components/periods/PeriodFormModal';
import { PeriodProgressCell } from '@/components/periods/PeriodProgressCell';
import { useTemplates } from '@/hooks/api/useCatalog';
import { usePeriods } from '@/hooks/api/usePeriods';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  Button, Card, EmptyState, FormField, Pagination, PageHeader, Select, Table, TableContainer, TBody, Td, Th, THead, Tr,
} from '@/components/ui';

const PAGE_SIZE = 20;
const STATUSES = Object.keys(PERIOD_STATUS_LABELS) as PeriodStatus[];

export default function PeriodsPage() {
  usePageTitle('Kỳ báo cáo');
  const { can } = useAuth();
  const canManage = can('period.manage');
  const { get, getInt, set } = useUrlFilters();
  const [creating, setCreating] = useState(false);

  const templateId = get('templateId');
  const year = getInt('year');
  const statusRaw = get('status');
  const status = (STATUSES as string[]).includes(statusRaw) ? (statusRaw as PeriodStatus) : undefined;
  const page = getInt('page', 1) ?? 1;

  const templates = useTemplates();
  const query = usePeriods({ templateId: templateId || undefined, year, status, page, pageSize: PAGE_SIZE });
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, i) => thisYear + 1 - i);

  return (
    <>
      <PageHeader
        title="Kỳ báo cáo"
        description="Quản lý các kỳ báo cáo và theo dõi tiến độ nộp của các đơn vị."
        actions={
          canManage && (
            <Button leftIcon={<Plus aria-hidden="true" className="size-4" />} onClick={() => setCreating(true)}>
              Tạo kỳ báo cáo
            </Button>
          )
        }
      />
      <Card className="mb-4 p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Biểu mẫu">
            <Select value={templateId} onChange={(e) => set({ templateId: e.target.value })}>
              <option value="">Tất cả</option>
              {templates.data?.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Năm">
            <Select value={year ?? ''} onChange={(e) => set({ year: e.target.value })}>
              <option value="">Tất cả</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Trạng thái">
            <Select value={status ?? ''} onChange={(e) => set({ status: e.target.value })}>
              <option value="">Tất cả</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{PERIOD_STATUS_LABELS[s]}</option>
              ))}
            </Select>
          </FormField>
        </div>
      </Card>

      <QueryState
        query={query}
        empty={<Card><EmptyState title="Chưa có kỳ báo cáo nào" description="Thử đổi bộ lọc hoặc tạo kỳ báo cáo mới." /></Card>}
      >
        {(result) => (
          <div className="flex flex-col gap-4">
            <TableContainer aria-label="Danh sách kỳ báo cáo">
              <Table>
                <THead>
                  <Tr>
                    <Th>Kỳ báo cáo</Th>
                    <Th>Biểu mẫu</Th>
                    <Th>Hạn nộp</Th>
                    <Th>Trạng thái</Th>
                    <Th>Tiến độ nộp</Th>
                    {canManage && <Th>Thao tác</Th>}
                  </Tr>
                </THead>
                <TBody>
                  {result.data.map((period) => {
                    const due = dueInfo(period.dueAt);
                    return (
                      <Tr key={period.id}>
                        <Td className="font-medium whitespace-nowrap">
                          <Link to={`/ky-bao-cao/${period.id}`} className="text-primary-700 hover:underline">
                            {period.name}
                          </Link>
                        </Td>
                        <Td>{period.template.name}</Td>
                        <Td>
                          <div className="whitespace-nowrap">{formatDateTime(period.dueAt)}</div>
                          {period.status === 'OPEN' && (
                            <div className={due.overdue ? 'text-xs font-medium text-danger-700' : 'text-xs text-neutral-600'}>{due.text}</div>
                          )}
                        </Td>
                        <Td><PeriodStatusBadge status={period.status} /></Td>
                        <Td>
                          {period.status === 'DRAFT' ? (
                            <span className="text-neutral-600">Chưa mở ({formatNumber(period.progress.total)} đơn vị)</span>
                          ) : (
                            <PeriodProgressCell progress={period.progress} />
                          )}
                        </Td>
                        {canManage && (
                          <Td>
                            <div className="flex flex-wrap gap-2"><PeriodActionButtons period={period} canManage /></div>
                          </Td>
                        )}
                      </Tr>
                    );
                  })}
                </TBody>
              </Table>
            </TableContainer>
            <Pagination page={result.meta.page} pageSize={result.meta.pageSize} total={result.meta.total} onPageChange={(p) => set({ page: p })} />
          </div>
        )}
      </QueryState>
      {creating && <PeriodFormModal open onClose={() => setCreating(false)} />}
    </>
  );
}
