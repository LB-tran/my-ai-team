import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router';
import type { ReportStatus } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { dueInfo, formatDateTime, REPORT_STATUS_LABELS } from '@app/lib/format';
import { useUrlFilters } from '@/components/common/useUrlFilters';
import { ReportStatusBadge } from '@/components/common/StatusBadge';
import { QueryState } from '@/components/feedback/QueryState';
import { useReportFilterOptions, useReports } from '@/hooks/api/useReports';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  Alert, Card, EmptyState, FormField, PageHeader, Pagination, Select, Table, TableContainer, TBody, Td, Th, THead, Tr,
} from '@/components/ui';

const PAGE_SIZE = 20;
const STATUSES = Object.keys(REPORT_STATUS_LABELS) as ReportStatus[];

export default function ReportsPage() {
  usePageTitle('Báo cáo');
  const { can } = useAuth();
  const all = can('report.read.all');
  const { get, getInt, set } = useUrlFilters();

  const periodId = get('periodId');
  const unitId = get('unitId');
  const year = getInt('year');
  const statusRaw = get('status');
  const status = (STATUSES as string[]).includes(statusRaw) ? (statusRaw as ReportStatus) : undefined;
  const page = getInt('page', 1) ?? 1;

  const { periods, units } = useReportFilterOptions(all);
  const query = useReports({
    periodId: periodId || undefined,
    unitId: all ? unitId || undefined : undefined,
    status,
    year,
    page,
    pageSize: PAGE_SIZE,
  });
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, i) => thisYear + 1 - i);

  return (
    <>
      <PageHeader
        title="Báo cáo"
        description={all ? 'Danh sách báo cáo của các đơn vị theo kỳ.' : 'Danh sách báo cáo của đơn vị bạn. Các báo cáo cần nhập được đánh dấu nổi bật.'}
      />
      <Card className="mb-4 p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {all && can('period.read') && (
            <FormField label="Kỳ báo cáo">
              <Select value={periodId} onChange={(e) => set({ periodId: e.target.value })}>
                <option value="">Tất cả</option>
                {periods.data?.data.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — {p.template.name}</option>
                ))}
              </Select>
            </FormField>
          )}
          {all && can('unit.read') && (
            <FormField label="Đơn vị">
              <Select value={unitId} onChange={(e) => set({ unitId: e.target.value })}>
                <option value="">Tất cả</option>
                {units.data?.data.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </Select>
            </FormField>
          )}
          <FormField label="Trạng thái">
            <Select value={status ?? ''} onChange={(e) => set({ status: e.target.value })}>
              <option value="">Tất cả</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{REPORT_STATUS_LABELS[s]}</option>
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
        </div>
      </Card>

      <QueryState
        query={query}
        empty={<Card><EmptyState title="Không có báo cáo nào" description="Thử đổi bộ lọc." /></Card>}
      >
        {(result) => {
          const actionable = (r: (typeof result.data)[number]) =>
            !all && r.period.status === 'OPEN' && (r.status === 'DRAFT' || r.status === 'RETURNED');
          const todo = result.data.filter(actionable);
          return (
            <div className="flex flex-col gap-4">
              {todo.length > 0 && (
                <Alert tone="warning" title={`${todo.length} báo cáo cần xử lý trong trang này`}>
                  Gồm báo cáo cần nhập hoặc bị trả lại. Các dòng được tô nổi bật bên dưới.
                </Alert>
              )}
              <TableContainer aria-label="Danh sách báo cáo">
                <Table>
                  <THead>
                    <Tr>
                      <Th>Kỳ báo cáo</Th>
                      <Th>Biểu mẫu</Th>
                      {all && <Th>Đơn vị</Th>}
                      <Th>Trạng thái</Th>
                      <Th>Hạn nộp</Th>
                      <Th>Gửi lúc</Th>
                      <Th>Cập nhật</Th>
                    </Tr>
                  </THead>
                  <TBody>
                    {result.data.map((r) => {
                      const due = dueInfo(r.period.dueAt);
                      const need = actionable(r);
                      const overdue = need && due.overdue;
                      return (
                        <Tr key={r.id} className={need ? 'bg-warning-50!' : undefined}>
                          <Td className="font-medium">
                            <Link to={`/bao-cao/${r.id}`} className="text-primary-700 hover:underline">
                              {r.period.name}
                            </Link>
                            {need && <div className="text-xs font-normal text-warning-800">{r.status === 'RETURNED' ? 'Bị trả lại — cần sửa' : 'Cần nhập'}</div>}
                          </Td>
                          <Td>{r.period.template.name}</Td>
                          {all && <Td>{r.unit.name}</Td>}
                          <Td><ReportStatusBadge status={r.status} started={r.started} isLate={r.isLate} /></Td>
                          <Td>
                            <div className="whitespace-nowrap">{formatDateTime(r.period.dueAt)}</div>
                            {overdue && (
                              <div className="flex items-center gap-1 text-xs font-medium text-danger-700">
                                <AlertTriangle aria-hidden="true" className="size-3.5" />{due.text}
                              </div>
                            )}
                          </Td>
                          <Td className="whitespace-nowrap">{formatDateTime(r.submittedAt)}</Td>
                          <Td className="whitespace-nowrap">{formatDateTime(r.updatedAt)}</Td>
                        </Tr>
                      );
                    })}
                  </TBody>
                </Table>
              </TableContainer>
              <Pagination page={result.meta.page} pageSize={result.meta.pageSize} total={result.meta.total} onPageChange={(p) => set({ page: p })} />
            </div>
          );
        }}
      </QueryState>
    </>
  );
}
