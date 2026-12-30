/* Các cổng của router: đăng nhập, đổi mật khẩu bắt buộc, quyền. Máy chủ vẫn là nơi quyết định. */
import { useCallback } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router';
import type { TrangThaiToiDangNhap } from '@app/lib/chuyen-huong';
import { usePhien, useToi } from '@app/lib/phien';
import { DangTai, KhungDangNhap, TrangLoiTai } from '@/components/ui';
import type { Quyen } from '@/core/kieu';
import type { QuyenHan } from '@/core/permissions';
import { cauVeBanNhap, luuNhapNgay } from '@app/lib/ban-nhap-da-luu';
import { useHetPhien } from '@/hooks/use-het-phien';
import { TrangKhongCoQuyenPage } from '@/pages/trang-loi';
import { KhungUngDung } from './khung-ung-dung';

export function ManHinhCho() {
  const { trangThai, loi, loiGioiHan, taiLai } = usePhien();
  // Lỗi thì đặt trong khung có tên hệ thống và tên Ban, để người dùng biết mình đang ở đâu. Đang tải thì không:
  // mở trang bình thường sẽ nháy khung đăng nhập.
  if (trangThai === 'loi') {
    return (
      <KhungDangNhap>
        <TrangLoiTai thongDiep={loi ?? ''} gioiHan={loiGioiHan} onThuLai={taiLai} />
      </KhungDangNhap>
    );
  }
  return (
    <main className="trang">
      <DangTai />
    </main>
  );
}

function TrongPhien() {
  const toi = useToi();
  const { dangXuat } = usePhien();
  const het = useCallback(() => void luuNhapNgay().then(() => dangXuat('het-phien')), [dangXuat]);
  useHetPhien(toi.phutNhanRoi, het);
  return <Outlet />;
}

export function CongDangNhap() {
  const { trangThai, toi, lyDoRa, phutNhanRoiCu = 30 } = usePhien();
  const { pathname, search } = useLocation();

  if (trangThai === 'dang-tai' || trangThai === 'loi') return <ManHinhCho />;
  if (!toi) {
    const state: TrangThaiToiDangNhap = {};
    if (lyDoRa === 'chua-dang-nhap') state.tu = `${pathname}${search}`;
    if (lyDoRa === 'het-phien') {
      state.thongBao = `Phiên làm việc đã hết vì không thao tác trong ${phutNhanRoiCu} phút.`;
      state.thongBao += cauVeBanNhap();
    }
    if (lyDoRa === 'mat-phien') state.thongBao = 'Phiên làm việc đã hết. Đăng nhập lại để tiếp tục.';
    return <Navigate to="/dang-nhap" replace state={state} />;
  }
  return <TrongPhien key={toi.id} />;
}

/** Mọi trang trừ Đổi mật khẩu: còn phải đổi thì chuyển về đó; còn lại đặt trong khung trang. */
export function CongKhungTrang() {
  const toi = useToi();
  if (toi.phaiDoiMatKhau) return <Navigate to="/doi-mat-khau" replace />;
  return (
    <KhungUngDung>
      <Outlet />
    </KhungUngDung>
  );
}

export function CongQuyen({ canMot, quyen }: { canMot?: QuyenHan[]; quyen?: Quyen[] }) {
  const toi = useToi();
  const { coQuyenHan } = usePhien();
  const duoc = (quyen ? quyen.includes(toi.quyen) : true) && (canMot ? canMot.some(coQuyenHan) : true);
  return duoc ? <Outlet /> : <TrangKhongCoQuyenPage />;
}

export function VeTrangDau() {
  const toi = useToi();
  return <Navigate to={toi.trangDau} replace />;
}

export function LienKetVeTrang({ chu }: { chu: string }) {
  const { toi } = usePhien();
  return (
    <Link className="nut nut--chinh" to={toi?.trangDau ?? '/'}>
      {chu}
    </Link>
  );
}
