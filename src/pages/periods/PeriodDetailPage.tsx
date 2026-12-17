import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import type { ReportSummary } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { dueInfo, formatDate, formatDateTime, formatNumber, labelOf, PERIOD_TYPE_LABELS } from '@app/lib/format';
import { PeriodStatusBadge, ReportStatusBadge } from '@/components/common/StatusBadge';
import { QueryState } from '@/components/feedback/QueryState';
import { PeriodActionButtons } from '@/components/periods/PeriodActions';
import { PeriodProgressCell } from '@/components/periods/PeriodProgressCell';
import { usePeriod, usePeriodProgress } from '@/hooks/api/usePeriods';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  Button, Card, CardContent, CardHeader, CardTitle, EmptyState, Input, FormField, PageHeader, StatCard, Table, TableContainer, TBody, Td, Th, THead, Tabs, Tr,
} from '@/components/ui';

type TabKey = 'ALL' | 'NOT_STARTED' | 'DRAFT' | 'SUBMITTED' | 'RETURNED' | 'APPROVED' | 'LATE';

function matches(report: ReportSummary, tab: TabKey): boolean {
  switch (tab) {
    case 'ALL': return true;
    case 'NOT_STARTED': return report.status === 'DRAFT' && !report.started;
    case 'DRAFT': return report.status === 'DRAFT' && report.started;
    case 'LATE': return report.isLate;
    default: return report.status === tab;
  }
}

export default function PeriodDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useAuth();
  const periodQuery = usePeriod(id);
  const progressQuery = usePeriodProgress(id);
  const [tab, setTab] = useState<TabKey>('ALL');
  const [search, setSearch] = useState('');
  usePageTitle(periodQuery.data?.name ?? 'Chi tiết kỳ báo cáo');

  const reports = progressQuery.data?.reports;
  const counts = useMemo(() => {
    const keys: TabKey[] = ['ALL', 'NOT_STARTED', 'DRAFT', 'SUBMITTED', 'RETURNED', 'APPROVED', 'LATE'];
    return Object.fromEntries(keys.map((k) => [k, (reports ?? []).filter((r) => matches(r, k)).length])) as Record<TabKey, number>;
  }, [reports]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (reports ?? []).filter(
      (r) => matches(r, tab) && (!q || r.unit.name.toLowerCase().includes(q) || r.unit.code.toLowerCase().includes(q)),
    );
  }, [reports, tab, search]);

  return (
    <QueryState query={periodQuery} isEmpty={() => false}>
      {(period) => {
        const summary = progressQuery.data?.summary ?? period.progress;
        const due = dueInfo(period.dueAt);
        const canManage = can('period.manage');
        const info: Array<[string, React.ReactNode]> = [
          ['Biểu mẫu', `${period.template.name} (${labelOf(PERIOD_TYPE_LABELS, period.template.periodType)})`],
          ['Trạng thái', <PeriodStatusBadge key="s" status={period.status} />],
          ['Hạn nộp', <>{formatDateTime(period.dueAt)}{period.status === 'OPEN' && <span className={due.overdue ? ' font-medium text-danger-700' : ' text-neutral-600'}> ({due.text})</span>}</>],
          ['Kỳ số liệu', period.dataFrom || period.dataTo ? `${formatDate(period.dataFrom)} – ${formatDate(period.dataTo)}` : '—'],
          ['Mở lúc', formatDateTime(period.openedAt)],
          ['Khóa sổ lúc', formatDateTime(period.closedAt)],
        ];
        return (
          <>
            <PageHeader
              title={period.name}
              breadcrumbs={[{ label: 'Kỳ báo cáo', to: '/ky-bao-cao' }, { label: period.name }]}
              actions={
                <>
                  {can('aggregation.read') && (
                    <Button variant="outline" size="sm" leftIcon={<BarChart3 aria-hidden="true" className="size-4" />} onClick={() => navigate(`/tong-hop?periodId=${period.id}`)}>
                      Xem tổng hợp
                    </Button>
                  )}
                  <PeriodActionButtons period={period} canManage={canManage} />
                </>
              }
            />
            <Card className="mb-6">
              <CardContent>
                <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  {info.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-neutral-600">{label}</dt>
                      <dd className="mt-0.5 font-medium text-neutral-900">{value}</dd>
                    </div>
                  ))}
                </dl>
                {period.status !== 'DRAFT' && <div className="mt-4 max-w-md"><PeriodProgressCell progress={summary} /></div>}
              </CardContent>
            </Card>

            <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
              <StatCard label="Chưa nhập" value={formatNumber(summary.notStarted)} />
              <StatCard label="Đang nhập" value={formatNumber(summary.draft)} tone="primary" />
              <StatCard label="Đã gửi" value={formatNumber(summary.submitted)} tone="info" />
              <StatCard label="Bị trả lại" value={formatNumber(summary.returned)} tone="warning" />
              <StatCard label="Đã duyệt" value={formatNumber(summary.approved)} tone="success" />
              <StatCard label="Nộp muộn" value={formatNumber(summary.late)} tone={summary.late > 0 ? 'danger' : 'neutral'} hint="đã gửi/duyệt sau hạn" />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Báo cáo theo đơn vị</CardTitle>
                <div className="w-full sm:w-72">
                  <FormField label="Tìm đơn vị">
                    <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tên hoặc mã đơn vị" />
                  </FormField>
                </div>
              </CardHeader>
              <QueryState query={progressQuery} isEmpty={() => false}>
                {() => (
                  <>
                    <Tabs<TabKey>
                      ariaLabel="Lọc theo trạng thái báo cáo"
                      value={tab}
                      onChange={setTab}
                      className="px-3"
                      tabs={[
                        { key: 'ALL', label: 'Tất cả', count: counts.ALL },
                        { key: 'NOT_STARTED', label: 'Chưa nhập', count: counts.NOT_STARTED },
                        { key: 'DRAFT', label: 'Đang nhập', count: counts.DRAFT },
                        { key: 'SUBMITTED', label: 'Đã gửi', count: counts.SUBMITTED },
                        { key: 'RETURNED', label: 'Bị trả lại', count: counts.RETURNED },
                        { key: 'APPROVED', label: 'Đã duyệt', count: counts.APPROVED },
                        { key: 'LATE', label: 'Nộp muộn', count: counts.LATE },
                      ]}
                    />
                    {visible.length === 0 ? (
                      <EmptyState title="Không có báo cáo phù hợp" className="py-10" />
                    ) : (
                      <TableContainer className="rounded-none border-0 shadow-none" aria-label="Báo cáo theo đơn vị">
                        <Table>
                          <THead>
                            <Tr>
                              <Th>Đơn vị</Th>
                              <Th>Trạng thái</Th>
                              <Th>Gửi lúc</Th>
                              <Th>Duyệt lúc</Th>
                              <Th>Cập nhật</Th>
                            </Tr>
                          </THead>
                          <TBody>
                            {visible.map((r) => (
                              <Tr key={r.id}>
                                <Td className="font-medium">
                                  <Link to={`/bao-cao/${r.id}`} className="text-primary-700 hover:underline">{r.unit.name}</Link>
                                </Td>
                                <Td><ReportStatusBadge status={r.status} started={r.started} isLate={r.isLate} /></Td>
                                <Td className="whitespace-nowrap">{formatDateTime(r.submittedAt)}</Td>
                                <Td className="whitespace-nowrap">{formatDateTime(r.reviewedAt)}</Td>
                                <Td className="whitespace-nowrap">{formatDateTime(r.updatedAt)}</Td>
                              </Tr>
                            ))}
                          </TBody>
                        </Table>
                      </TableContainer>
                    )}
                  </>
                )}
              </QueryState>
            </Card>
          </>
        );
      }}
    </QueryState>
  );
}
