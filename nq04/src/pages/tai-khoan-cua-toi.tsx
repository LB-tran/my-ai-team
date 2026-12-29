import { Link } from 'react-router';
import { useToi } from '@app/lib/phien';
import { KhoiThongTin, TieuDeTrang } from '@/components/ui';
import { TEN_LOAI_DON_VI, TEN_QUYEN } from '@/core/nhan';
import { useTrang } from '@/hooks/use-trang';

export function TaiKhoanCuaToiPage() {
  useTrang('Tài khoản của tôi');
  const toi = useToi();
  return (
    <>
      <TieuDeTrang tieu="Tài khoản của tôi" />
      <section className="khoi" aria-labelledby="thong-tin">
        <h2 id="thong-tin">Thông tin tài khoản</h2>
        <KhoiThongTin
          dong={[
            { nhan: 'Tên đăng nhập', giaTri: toi.tenDangNhap },
            { nhan: toi.donVi ? 'Đơn vị' : 'Họ tên', giaTri: toi.tenHienThi },
            ...(toi.donVi ? [{ nhan: 'Loại đơn vị', giaTri: TEN_LOAI_DON_VI[toi.donVi.loai] }] : []),
            { nhan: 'Quyền', giaTri: TEN_QUYEN[toi.quyen] },
          ]}
        />
        <Link className="lien-ket-dong" to="/doi-mat-khau">
          Đổi mật khẩu
        </Link>
      </section>
    </>
  );
}
