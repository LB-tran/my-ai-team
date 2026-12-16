import type { ReactNode } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

export type ConfirmDialogProps = {
  /** Hiển thị hay không. */
  open: boolean;
  /** Tiêu đề, vd "Trả lại báo cáo?". */
  title: ReactNode;
  /** Nội dung xác nhận. */
  message: ReactNode;
  /** Nhãn nút xác nhận. Mặc định "Xác nhận". */
  confirmLabel?: string;
  /** Nhãn nút hủy. Mặc định "Hủy". */
  cancelLabel?: string;
  /** `danger` cho thao tác không hoàn tác (xóa, trả lại…). Mặc định `primary`. */
  tone?: 'primary' | 'danger';
  /** Đang xử lý: khóa hai nút và không cho đóng bằng Esc/nền. */
  loading?: boolean;
  /** Người dùng xác nhận. */
  onConfirm: () => void;
  /** Người dùng hủy hoặc đóng hộp thoại. */
  onCancel: () => void;
};

/**
 * Hộp thoại xác nhận hành động. Dùng Modal cỡ nhỏ.
 * @param props.tone primary | danger
 * @param props.loading khóa nút khi đang gửi yêu cầu
 * @param props.onConfirm gọi khi xác nhận
 * @param props.onCancel gọi khi hủy
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  tone = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      title={title}
      size="sm"
      onClose={() => {
        if (!loading) onCancel();
      }}
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-sm leading-relaxed text-neutral-700">{message}</div>
    </Modal>
  );
}
