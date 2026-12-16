import { useState } from 'react';
import { Alert, Button, FormField, Modal, Textarea } from '@/components/ui';

export const RETURN_REASON_MIN = 5;
export const RETURN_REASON_MAX = 2000;

type Common = { open: boolean; loading: boolean; error: string | null; onClose: () => void };

export function ApproveModal({ open, loading, error, onClose, onSubmit }: Common & { onSubmit: (note: string) => void }) {
  const [note, setNote] = useState('');
  const tooLong = note.length > RETURN_REASON_MAX;
  return (
    <Modal
      open={open}
      onClose={() => !loading && onClose()}
      title="Duyệt báo cáo"
      description="Báo cáo đã duyệt sẽ được đưa vào số liệu tổng hợp."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>Hủy</Button>
          <Button loading={loading} disabled={tooLong} onClick={() => onSubmit(note.trim())}>Duyệt</Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        {error && <Alert tone="danger">{error}</Alert>}
        <FormField label="Ý kiến (không bắt buộc)" error={tooLong ? `Tối đa ${RETURN_REASON_MAX} ký tự.` : undefined}>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
        </FormField>
      </div>
    </Modal>
  );
}

export function ReturnModal({ open, loading, error, onClose, onSubmit }: Common & { onSubmit: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const trimmed = reason.trim();
  const problem =
    trimmed.length < RETURN_REASON_MIN
      ? `Vui lòng nhập lý do (tối thiểu ${RETURN_REASON_MIN} ký tự).`
      : trimmed.length > RETURN_REASON_MAX
        ? `Lý do tối đa ${RETURN_REASON_MAX} ký tự.`
        : undefined;
  return (
    <Modal
      open={open}
      onClose={() => !loading && onClose()}
      title="Trả lại báo cáo"
      description="Đơn vị sẽ nhận được lý do và có thể sửa, gửi lại."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>Hủy</Button>
          <Button
            variant="danger"
            loading={loading}
            onClick={() => {
              setTouched(true);
              if (!problem) onSubmit(trimmed);
            }}
          >
            Trả lại
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        {error && <Alert tone="danger">{error}</Alert>}
        <FormField label="Lý do trả lại" required error={touched ? problem : undefined} hint={`${trimmed.length}/${RETURN_REASON_MAX} ký tự`}>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} onBlur={() => setTouched(true)} />
        </FormField>
      </div>
    </Modal>
  );
}
