/* Lỗi của một lệnh ghi. Dữ liệu đã đổi nơi khác (409 CONFLICT) thì cho tải lại, không tự ghi đè. */
import { ApiError, thongDiepLoi } from '@app/lib/api-client';
import { Nut, ThongBao } from '@/components/ui';

export function LoiGhi({ loi, onTaiLai }: { loi: unknown; onTaiLai: () => void }) {
  if (loi === null || loi === undefined) return null;
  return (
    <>
      <ThongBao loai="loi">{thongDiepLoi(loi)}</ThongBao>
      {loi instanceof ApiError && loi.code === 'CONFLICT' && <Nut onClick={onTaiLai}>Tải lại dữ liệu</Nut>}
    </>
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
