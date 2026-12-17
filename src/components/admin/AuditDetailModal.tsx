import type { AuditLog } from '@app/lib/api-types';
import { formatDateTime } from '@app/lib/format';
import { Button, Modal } from '@/components/ui';
import { AUDIT_ACTION_LABELS } from './audit-actions';

/** Chuyển `detail` thành văn bản JSON. Hiển thị như TEXT trong <pre> (React tự thoát ký tự, không HTML). */
function stringifyDetail(detail: unknown): string {
  if (detail === null || detail === undefined) return 'Không có chi tiết.';
  try {
    return JSON.stringify(detail, null, 2) ?? String(detail);
  } catch {
    return 'Không hiển thị được chi tiết.';
  }
}

export function AuditDetailModal({ log, onClose }: { log: AuditLog; onClose: () => void }) {
  const actor = log.actor ? `${log.actor.fullName} (${log.actor.username})` : (log.actorUsername ?? 'Hệ thống / chưa xác định');
  const rows: Array<[string, string]> = [
    ['Thời gian', formatDateTime(log.createdAt)],
    ['Người thực hiện', actor],
    ['Hành động', `${AUDIT_ACTION_LABELS[log.action] ?? log.action} (${log.action})`],
    ['Đối tượng', log.entityType ? `${log.entityType}${log.entityId ? ` · ${log.entityId}` : ''}` : '—'],
    ['Địa chỉ IP', log.ip ?? '—'],
  ];
  return (
    <Modal
      open
      size="lg"
      title="Chi tiết nhật ký"
      onClose={onClose}
      footer={<Button onClick={onClose}>Đóng</Button>}
    >
      <dl className="mb-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
        {rows.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="font-medium text-neutral-700">{term}</dt>
            <dd className="break-words text-neutral-900">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mb-1.5 text-sm font-medium text-neutral-700">Dữ liệu chi tiết</h3>
      <pre
        tabIndex={0}
        aria-label="Dữ liệu chi tiết dạng JSON"
        className="max-h-96 overflow-auto rounded-md border border-neutral-300 bg-neutral-50 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-neutral-900"
      >
        {stringifyDetail(log.detail)}
      </pre>
    </Modal>
  );
}
