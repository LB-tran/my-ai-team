import type { ReactNode } from 'react';
import { AlertTriangle, CalendarClock, CheckCircle2, ClipboardCheck, FileClock, Inbox, RotateCcw, Send, Building2 } from 'lucide-react';
import { Link } from 'react-router';
import type { BncDashboard, Period, ReportSummary, UnitDashboard } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { dueInfo, formatDateTime, formatNumber } from '@app/lib/format';
import { ReportStatusBadge } from '@/components/common/StatusBadge';
import { QueryState } from '@/components/feedback/QueryState';
import { useDashboard } from '@/hooks/api/useDashboard';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Alert, Badge, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, ProgressBar, StatCard } from '@/components/ui';

const rowClass =
  'flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-primary-50 focus-visible:bg-primary-50 sm:flex-row sm:items-center sm:justify-between';

function ListCard({ title, empty, children, count }: { title: string; empty: string; children: ReactNode[]; count?: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {count !== undefined && count > 0 && <span className="text-sm text-neutral-600">{formatNumber(count)} mục</span>}
      </CardHeader>
      {children.length === 0 ? (
        <EmptyState icon={<Inbox className="size-6" aria-hidden="true" />} title={empty} className="py-8" />
      ) : (
        <ul className="divide-y divide-neutral-200">{children}</ul>
      )}
    </Card>
  );
}

function PeriodRow({ period }: { period: Period }) {
  const { progress } = period;
  const done = progress.submitted + progress.approved;
  const due = dueInfo(period.dueAt);
  return (
    <li>
      <Link to={`/ky-bao-cao/${period.id}`} className={rowClass}>
        <div className="min-w-0 sm:w-1/2">
          <p className="truncate font-medium text-neutral-900">{period.name}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-neutral-600">
            <span>{period.template.name}</span>
            <span aria-hidden="true">·</span>
            <span>Hạn nộp {formatDateTime(period.dueAt)}</span>
            <span className={due.overdue ? 'font-medium text-danger-700' : undefined}>({due.text})</span>
          </p>
        </div>
        <div className="flex flex-1 items-center gap-3 sm:max-w-sm">
          <ProgressBar
            className="flex-1"
            value={done}
            max={progress.total}
            tone={progress.late > 0 ? 'warning' : 'primary'}
            label={`${formatNumber(done)}/${formatNumber(progress.total)} đơn vị đã nộp`}
          />
          {progress.late > 0 && <Badge tone="danger">{formatNumber(progress.late)} nộp muộn</Badge>}
        </div>
      </Link>
    </li>
  );
}

function ReportRow({ report, showUnit = false, showDue = false }: { report: ReportSummary; showUnit?: boolean; showDue?: boolean }) {
  const due = dueInfo(report.period.dueAt);
  const overdue = report.isLate || (showDue && due.overdue);
  return (
    <li>
      <Link to={`/bao-cao/${report.id}`} className={rowClass}>
        <div className="min-w-0">
          <p className="truncate font-medium text-neutral-900">{showUnit ? report.unit.name : report.period.name}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-neutral-600">
            {showUnit && <span>{report.period.name}</span>}
            {!showUnit && <span>{report.period.template.name}</span>}
            {showDue ? (
              <>
                <span aria-hidden="true">·</span>
                <span>Hạn nộp {formatDateTime(report.period.dueAt)}</span>
                <span className={overdue ? 'inline-flex items-center gap-1 font-medium text-danger-700' : undefined}>
                  {overdue && <AlertTriangle aria-hidden="true" className="size-3.5" />}({overdue && !due.overdue ? 'Trễ hạn' : due.text})
                </span>
              </>
            ) : report.submittedAt ? (
              <>
                <span aria-hidden="true">·</span>
                <span>Gửi lúc {formatDateTime(report.submittedAt)}</span>
              </>
            ) : (
              <>
                <span aria-hidden="true">·</span>
                <span>Cập nhật {formatDateTime(report.updatedAt)}</span>
              </>
            )}
          </p>
        </div>
        <ReportStatusBadge status={report.status} started={report.started} isLate={report.isLate} />
      </Link>
    </li>
  );
}

function BncView({ data }: { data: BncDashboard }) {
  const { stats } = data;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Đơn vị hoạt động" value={formatNumber(stats.activeUnits)} tone="primary" icon={<Building2 className="size-5" aria-hidden="true" />} />
        <StatCard label="Kỳ đang mở" value={formatNumber(stats.openPeriods)} tone="info" icon={<CalendarClock className="size-5" aria-hidden="true" />} />
        <StatCard label="Báo cáo chờ duyệt" value={formatNumber(stats.pendingReview)} tone="warning" icon={<ClipboardCheck className="size-5" aria-hidden="true" />} />
        <StatCard label="Quá hạn chưa nộp" value={formatNumber(stats.lateReports)} tone={stats.lateReports > 0 ? 'danger' : 'success'} icon={<AlertTriangle className="size-5" aria-hidden="true" />} />
      </div>
      <ListCard title="Kỳ báo cáo đang mở" empty="Hiện không có kỳ báo cáo nào đang mở" count={data.openPeriods.length}>
        {data.openPeriods.map((period) => (
          <PeriodRow key={period.id} period={period} />
        ))}
      </ListCard>
      <ListCard title="Báo cáo chờ duyệt" empty="Không có báo cáo nào chờ duyệt" count={data.pendingReview.length}>
        {data.pendingReview.map((report) => (
          <ReportRow key={report.id} report={report} showUnit />
        ))}
      </ListCard>
    </div>
  );
}

function UnitView({ data }: { data: UnitDashboard }) {
  const { stats } = data;
  const overdueCount = data.todo.filter((report) => report.isLate || dueInfo(report.period.dueAt).overdue).length;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Cần nhập" value={formatNumber(stats.todo)} tone="primary" icon={<FileClock className="size-5" aria-hidden="true" />} />
        <StatCard label="Bị trả lại" value={formatNumber(stats.returned)} tone={stats.returned > 0 ? 'warning' : 'neutral'} icon={<RotateCcw className="size-5" aria-hidden="true" />} />
        <StatCard label="Đã gửi, chờ duyệt" value={formatNumber(stats.submitted)} tone="info" icon={<Send className="size-5" aria-hidden="true" />} />
        <StatCard label="Đã duyệt" value={formatNumber(stats.approved)} tone="success" icon={<CheckCircle2 className="size-5" aria-hidden="true" />} />
      </div>
      {overdueCount > 0 && (
        <Alert tone="warning" title="Có báo cáo quá hạn nộp">
          {formatNumber(overdueCount)} báo cáo đã quá hạn nộp. Vui lòng hoàn thành và gửi sớm.
        </Alert>
      )}
      <ListCard title="Việc cần làm" empty="Bạn không có báo cáo nào cần nhập" count={data.todo.length}>
        {data.todo.map((report) => (
          <ReportRow key={report.id} report={report} showDue />
        ))}
      </ListCard>
      <ListCard title="Báo cáo gần đây" empty="Chưa có báo cáo nào" count={data.recent.length}>
        {data.recent.map((report) => (
          <ReportRow key={report.id} report={report} />
        ))}
      </ListCard>
    </div>
  );
}

export default function DashboardPage() {
  usePageTitle('Tổng quan');
  const { user } = useAuth();
  const query = useDashboard();
  return (
    <>
      <PageHeader title="Tổng quan" description={user ? `Xin chào, ${user.fullName}.` : undefined} />
      <QueryState query={query} isEmpty={() => false}>
        {(data) => (data.kind === 'BNC' ? <BncView data={data} /> : <UnitView data={data} />)}
      </QueryState>
    </>
  );
}
