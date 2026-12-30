/* Khung trang đã đăng nhập: mục chính theo quyền (ARCHITECTURE.md mục 8.1), khối người dùng. */
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { useToi } from '@app/lib/phien';
import { KhungTrang } from '@/components/ui';
import type { MucChinh } from '@/components/ui';
import type { Quyen } from '@/core/kieu';
import { TEN_QUYEN } from '@/core/nhan';
import { useDemCho } from '@/hooks/use-dem-cho';
import { useCoDuLieuMau, useNgayGiaLap } from '@/hooks/use-trang-thai-he-thong';
import { NutDangXuat } from './nut-dang-xuat';

const HO_SO: MucChinh = { nhan: 'Hồ sơ đơn vị', href: '/don-vi' };
const TONG_QUAN: MucChinh = { nhan: 'Tổng quan', href: '/tong-quan' };
const DANH_MUC: MucChinh = { nhan: 'Danh mục nhiệm vụ', href: '/nhiem-vu' };
const TAI_SAN: MucChinh = { nhan: 'Dự án, nhà đất', href: '/du-an-nha-dat' };
const SO_LIEU: MucChinh = { nhan: 'Số liệu', href: '/so-lieu' };
/** Ba trang cùng nằm dưới mục "Số liệu". */
const TRANG_SO_LIEU = ['/bang-don-vi', '/kho-khan-de-xuat'];
const HUONG_DAN: MucChinh = { nhan: 'Hướng dẫn', href: '/huong-dan' };
const CHO_XAC_NHAN: MucChinh = { nhan: 'Chờ xác nhận', href: '/cho-xac-nhan' };

const MUC_THEO_QUYEN: Record<Quyen, MucChinh[]> = {
  DON_VI: [
    { nhan: 'Việc của đơn vị', href: '/viec-cua-don-vi' },
    { nhan: 'Số liệu nền', href: '/so-lieu-nen' },
    { nhan: 'Dự án, nhà đất', href: '/du-an-nha-dat-cua-don-vi' },
    { nhan: 'Báo cáo quý', href: '/bao-cao-quy' },
    HUONG_DAN,
  ],
  THAM_DINH: [TONG_QUAN, CHO_XAC_NHAN, SO_LIEU, HO_SO, TAI_SAN, DANH_MUC, HUONG_DAN],
  LANH_DAO: [TONG_QUAN, SO_LIEU, HO_SO, TAI_SAN, DANH_MUC, HUONG_DAN],
  QUAN_TRI: [{ nhan: 'Quản trị', href: '/quan-tri' }, HO_SO, DANH_MUC, HUONG_DAN],
};

export function KhungUngDung({ children }: { children: ReactNode }) {
  const toi = useToi();
  const { pathname } = useLocation();
  const coDuLieuMau = useCoDuLieuMau();
  const ngayGiaLap = useNgayGiaLap();

  const dem = useDemCho(toi.quyen === 'THAM_DINH');
  const soCho = dem.data ? dem.data.viec + dem.data.soLieuNen + dem.data.baoCaoQuy : undefined;

  const muc = MUC_THEO_QUYEN[toi.quyen].map((m) => ({
    ...m,
    soDem: m === CHO_XAC_NHAN ? soCho : undefined,
    dangMo:
      pathname === m.href || pathname.startsWith(`${m.href}/`) || (m === SO_LIEU && TRANG_SO_LIEU.includes(pathname)),
  }));

  return (
    <KhungTrang
      mucChinh={muc}
      hoTen={toi.tenHienThi}
      tenQuyen={TEN_QUYEN[toi.quyen]}
      coDuLieuMau={coDuLieuMau}
      ngayGiaLap={ngayGiaLap}
      renderTenHeThong={({ className, children: ten }) => (
        <Link
          className={className}
          to={toi.trangDau}
          title="Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU"
        >
          {ten}
        </Link>
      )}
      renderLienKet={(m, noiDung) => (
        <Link to={m.href} aria-current={m.dangMo ? 'page' : undefined}>
          {noiDung}
        </Link>
      )}
      taiKhoan={
        <>
          <Link to="/tai-khoan">Tài khoản của tôi</Link>
          <Link to="/doi-mat-khau">Đổi mật khẩu</Link>
        </>
      }
      dangXuat={<NutDangXuat />}
    >
      {children}
    </KhungTrang>
  );
}
