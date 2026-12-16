import { Badge, ProgressBar } from '@/components/ui';
import type { PeriodProgress } from '@app/lib/api-types';
import { formatNumber } from '@app/lib/format';

/** Thanh tiến độ nộp: (đã gửi + đã duyệt) / tổng, kèm số nộp muộn. */
export function PeriodProgressCell({ progress }: { progress: PeriodProgress }) {
  const done = progress.submitted + progress.approved;
  return (
    <div className="flex min-w-52 items-center gap-2">
      <ProgressBar
        className="flex-1"
        value={done}
        max={progress.total}
        tone={progress.late > 0 ? 'warning' : 'primary'}
        label={`${formatNumber(done)}/${formatNumber(progress.total)}`}
      />
      {progress.late > 0 && <Badge tone="danger">{formatNumber(progress.late)} nộp muộn</Badge>}
    </div>
  );
}
