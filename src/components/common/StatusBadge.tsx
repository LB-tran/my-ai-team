import { Badge, type BadgeTone } from '@/components/ui';
import type { PeriodStatus, ReportStatus } from '@app/lib/api-types';
import { labelOf, PERIOD_STATUS_LABELS, REPORT_STATUS_LABELS } from '@app/lib/format';

const REPORT_TONES: Record<ReportStatus, BadgeTone> = {
  DRAFT: 'neutral',
  SUBMITTED: 'info',
  RETURNED: 'warning',
  APPROVED: 'success',
};

const PERIOD_TONES: Record<PeriodStatus, BadgeTone> = {
  DRAFT: 'neutral',
  OPEN: 'success',
  CLOSED: 'primary',
};

/**
 * Trạng thái báo cáo. Truyền `started={false}` để hiện "Chưa nhập" cho báo cáo DRAFT chưa bắt đầu;
 * `isLate` thêm nhãn "Trễ hạn".
 */
export function ReportStatusBadge({
  status,
  started = true,
  isLate = false,
}: {
  status: ReportStatus;
  started?: boolean;
  isLate?: boolean;
}) {
  const notStarted = status === 'DRAFT' && !started;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Badge tone={REPORT_TONES[status] ?? 'neutral'}>{notStarted ? 'Chưa nhập' : labelOf(REPORT_STATUS_LABELS, status)}</Badge>
      {isLate && status !== 'APPROVED' && <Badge tone="danger">Nộp muộn</Badge>}
    </span>
  );
}

export function PeriodStatusBadge({ status }: { status: PeriodStatus }) {
  return <Badge tone={PERIOD_TONES[status] ?? 'neutral'}>{labelOf(PERIOD_STATUS_LABELS, status)}</Badge>;
}
