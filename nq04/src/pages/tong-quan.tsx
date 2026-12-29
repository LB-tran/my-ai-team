import { Link } from 'react-router';
import { TieuDeTrang } from '@/components/ui';
import { useTrang } from '@/hooks/use-trang';

export function TongQuanPage() {
  useTrang('Tổng quan');
  return (
    <>
      <TieuDeTrang tieu="Tổng quan" />
      <section className="khoi">
        <p>Trang Tổng quan chưa có trong bản dùng thử này.</p>
        <Link className="lien-ket-dong" to="/don-vi">
          Hồ sơ đơn vị
        </Link>
      </section>
    </>
  );
}
