/* Lỗi của một lệnh ghi. Dữ liệu đã đổi nơi khác (409 CONFLICT) thì cho tải lại, không tự ghi đè. */
import { ApiError } from '@app/lib/api-client';
import { BaoLoi } from '@/components/chung/bao-loi';
import { Nut } from '@/components/ui';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';

export function LoiGhi({ loi, onTaiLai }: { loi: unknown; onTaiLai: () => void }) {
  // Nút gửi có thể ở dải dính đáy còn câu báo ở cuối biểu: đưa người dùng tới câu báo.
  const vung = useGiuTieuDiem<HTMLDivElement>(loi, { tuNut: true });
  if (loi === null || loi === undefined) return null;
  return (
    <div ref={vung} tabIndex={-1} className="chong-khoi">
      <BaoLoi loi={loi} />
      {loi instanceof ApiError && loi.code === 'CONFLICT' && <Nut onClick={onTaiLai}>Tải lại dữ liệu</Nut>}
    </div>
  );
}

/** `details` của lỗi VALIDATION_ERROR → câu theo tên ô. */
export function loiTheoO(loi: unknown): Record<string, string> {
  if (!(loi instanceof ApiError) || !Array.isArray(loi.details)) return {};
  const ra: Record<string, string> = {};
  for (const d of loi.details as { path?: unknown; message?: unknown }[]) {
    if (typeof d?.path === 'string' && typeof d.message === 'string') ra[d.path] = d.message;
  }
  return ra;
}
