import { useState } from 'react';
import { LockKeyhole, LockKeyholeOpen, Pencil, Play, RefreshCw } from 'lucide-react';
import { getErrorMessage } from '@app/lib/api-client';
import type { Period } from '@app/lib/api-types';
import { type PeriodAction, usePeriodAction } from '@/hooks/api/usePeriods';
import { useToast } from '@/hooks/useToast';
import { Button, ConfirmDialog } from '@/components/ui';
import { PeriodFormModal } from './PeriodFormModal';

const ACTIONS: Record<
  PeriodAction,
  { label: string; title: string; message: string; success: string; tone: 'primary' | 'danger' }
> = {
  open: {
    label: 'Mở kỳ',
    title: 'Mở kỳ báo cáo',
    message:
      'Hệ thống sẽ chụp danh sách chỉ tiêu hiện tại của biểu mẫu và tạo báo cáo (trạng thái nhập liệu) cho mọi đơn vị thuộc phạm vi áp dụng. Sau khi mở, việc sửa biểu mẫu không còn ảnh hưởng đến kỳ này. Kỳ không mở được nếu biểu mẫu chưa có chỉ tiêu hoặc chưa có đơn vị.',
    success: 'Đã mở kỳ báo cáo.',
    tone: 'primary',
  },
  close: {
    label: 'Khóa sổ',
    title: 'Khóa sổ kỳ báo cáo',
    message:
      'Sau khi khóa sổ, các đơn vị không thể sửa, gửi hoặc rút báo cáo của kỳ này nữa. Bạn có thể mở lại kỳ khi cần.',
    success: 'Đã khóa sổ kỳ báo cáo.',
    tone: 'danger',
  },
  reopen: {
    label: 'Mở lại',
    title: 'Mở lại kỳ báo cáo',
    message: 'Kỳ sẽ trở lại trạng thái đang mở; các đơn vị có thể tiếp tục nhập, gửi hoặc rút báo cáo.',
    success: 'Đã mở lại kỳ báo cáo.',
    tone: 'primary',
  },
  'sync-units': {
    label: 'Đồng bộ đơn vị',
    title: 'Đồng bộ đơn vị',
    message:
      'Thêm báo cáo cho các đơn vị mới được giao biểu mẫu sau khi kỳ đã mở. Các báo cáo đã có không bị xóa hay thay đổi.',
    success: 'Đã đồng bộ đơn vị.',
    tone: 'primary',
  },
};

/** Các nút thao tác của một kỳ (chỉ hiện khi có quyền period.manage), theo trạng thái. Mọi hành động qua ConfirmDialog. */
export function PeriodActionButtons({ period, canManage, size = 'sm' }: { period: Period; canManage: boolean; size?: 'sm' | 'md' }) {
  const toast = useToast();
  const mutation = usePeriodAction();
  const [pending, setPending] = useState<PeriodAction | null>(null);
  const [editing, setEditing] = useState(false);

  if (!canManage) return null;

  const available: PeriodAction[] =
    period.status === 'DRAFT' ? ['open'] : period.status === 'OPEN' ? ['sync-units', 'close'] : ['reopen'];
  const icons: Record<PeriodAction, React.ReactNode> = {
    open: <Play aria-hidden="true" className="size-4" />,
    close: <LockKeyhole aria-hidden="true" className="size-4" />,
    reopen: <LockKeyholeOpen aria-hidden="true" className="size-4" />,
    'sync-units': <RefreshCw aria-hidden="true" className="size-4" />,
  };
  const config = pending ? ACTIONS[pending] : null;

  async function confirm() {
    if (!pending || !config) return;
    try {
      await mutation.mutateAsync({ id: period.id, action: pending });
      toast.success(config.success);
    } catch (error) {
      toast.error(getErrorMessage(error), `Không thực hiện được: ${config.label}`);
    } finally {
      setPending(null);
    }
  }

  return (
    <>
      <Button variant="outline" size={size} leftIcon={<Pencil aria-hidden="true" className="size-4" />} onClick={() => setEditing(true)}>
        Sửa
      </Button>
      {available.map((action) => (
        <Button
          key={action}
          size={size}
          variant={action === 'open' || action === 'reopen' ? 'primary' : 'outline'}
          leftIcon={icons[action]}
          onClick={() => setPending(action)}
        >
          {ACTIONS[action].label}
        </Button>
      ))}
      <ConfirmDialog
        open={pending !== null}
        title={config?.title ?? ''}
        message={
          <>
            <p className="font-medium text-neutral-900">{period.name}</p>
            <p className="mt-2">{config?.message}</p>
          </>
        }
        confirmLabel={config?.label}
        tone={config?.tone}
        loading={mutation.isPending}
        onConfirm={() => void confirm()}
        onCancel={() => setPending(null)}
      />
      {editing && <PeriodFormModal open period={period} onClose={() => setEditing(false)} />}
    </>
  );
}
