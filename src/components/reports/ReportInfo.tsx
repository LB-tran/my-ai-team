import { AlertTriangle } from 'lucide-react';
import type { ReportDetail } from '@app/lib/api-types';
import { dueInfo, formatDateTime, labelOf, REPORT_HISTORY_LABELS } from '@app/lib/format';
import { PeriodStatusBadge, ReportStatusBadge } from '@/components/common/StatusBadge';
import { Alert, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

export function ReportInfo({ report }: { report: ReportDetail }) {
  const due = dueInfo(report.period.dueAt);
  const pending = report.status === 'DRAFT' || report.status === 'RETURNED';
  const rows: Array<[string, React.ReactNode]> = [
    ['Kỳ báo cáo', report.period.name],
    ['Biểu mẫu', report.period.template.name],
    ['Đơn vị', report.unit.name],
    ['Trạng thái báo cáo', <ReportStatusBadge key="s" status={report.status} started={report.started} isLate={report.isLate} />],
    ['Trạng thái kỳ', <PeriodStatusBadge key="p" status={report.period.status} />],
    [
      'Hạn nộp',
      <span key="d">
        {formatDateTime(report.period.dueAt)}
        {pending && report.period.status === 'OPEN' && (
          <span className={due.overdue ? 'ml-1 inline-flex items-center gap-1 font-medium text-danger-700' : 'ml-1 text-neutral-600'}>
            {due.overdue && <AlertTriangle aria-hidden="true" className="size-3.5" />}({due.text})
          </span>
        )}
      </span>,
    ],
    ['Người gửi', report.submittedBy ? `${report.submittedBy.fullName} — ${formatDateTime(report.submittedAt)}` : '—'],
    ['Người duyệt / trả lại', report.reviewedBy ? `${report.reviewedBy.fullName} — ${formatDateTime(report.reviewedAt)}` : '—'],
  ];
  return (
    <div className="flex flex-col gap-4">
      {report.status === 'RETURNED' && (
        <Alert tone="warning" title="Báo cáo bị trả lại">
          {report.reviewNote ? <span className="whitespace-pre-wrap">{report.reviewNote}</span> : 'Không có lý do được ghi.'}
        </Alert>
      )}
      {report.status === 'APPROVED' && report.reviewNote && (
        <Alert tone="success" title="Ý kiến duyệt">
          <span className="whitespace-pre-wrap">{report.reviewNote}</span>
        </Alert>
      )}
      <Card>
        <CardContent>
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-neutral-600">{label}</dt>
                <dd className="mt-0.5 font-medium break-words text-neutral-900">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}

export function ReportHistory({ history }: { history: ReportDetail['history'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lịch sử xử lý</CardTitle>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="text-sm text-neutral-600">Chưa có hoạt động nào.</p>
        ) : (
          <ol className="relative ml-2 border-l-2 border-neutral-200">
            {[...history].reverse().map((h) => (
              <li key={h.id} className="mb-5 ml-5 last:mb-0">
                <span aria-hidden="true" className="absolute -left-[7px] mt-1.5 size-3 rounded-full border-2 border-white bg-primary-600" />
                <p className="text-sm font-semibold text-neutral-900">{labelOf(REPORT_HISTORY_LABELS, h.action)}</p>
                <p className="text-xs text-neutral-600">
                  {h.actor.fullName} · {formatDateTime(h.createdAt)}
                </p>
                {h.note && <p className="mt-1 text-sm whitespace-pre-wrap text-neutral-800">{h.note}</p>}
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
