/* Câu máy chủ trả cho một lệnh. Bị giới hạn (429) thì là "Chờ một lát", không phải lỗi (GIAO-DIEN.md đợt 7). */
import { biGioiHan, thongDiepLoi } from '@app/lib/api-client';
import { ThongBao, ThongBaoGioiHan } from '@/components/ui';

/** `loi`: lỗi bắt được, hoặc câu viết sẵn (kiểm ở trang); null thì không hiện gì. `truoc`, `sau`: chữ thêm của trang. */
export function BaoLoi({ loi, truoc = '', sau = '' }: { loi: unknown; truoc?: string; sau?: string }) {
  if (loi === null || loi === undefined) return null;
  const cau = typeof loi === 'string' ? loi : thongDiepLoi(loi);
  if (biGioiHan(loi)) return <ThongBaoGioiHan cau={cau} />;
  return (
    <ThongBao loai="loi">
      {truoc}
      {cau}
      {sau}
    </ThongBao>
  );
}
