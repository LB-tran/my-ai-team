/* Nhãn trạng thái tài khoản, luôn có chữ. */
import { dinhDangGio } from '@app/lib/dinh-dang';
import { NhanTrangThai } from '@/components/ui';
import type { TrangThaiTaiKhoan } from '@/core/kieu';
import { TEN_TRANG_THAI_TAI_KHOAN } from '@/core/nhan';

export function NhanTaiKhoan({ trangThai, khoaDen }: { trangThai: TrangThaiTaiKhoan; khoaDen?: string | null }) {
  const chu = TEN_TRANG_THAI_TAI_KHOAN[trangThai];
  switch (trangThai) {
    case 'BI_KHOA':
      return <NhanTrangThai loai="loi">{chu}</NhanTrangThai>;
    case 'TAM_KHOA':
      return <NhanTrangThai loai="canh">{khoaDen ? `${chu} đến ${dinhDangGio(khoaDen)}` : chu}</NhanTrangThai>;
    case 'CHUA_DANG_NHAP':
      return <NhanTrangThai loai="chua">{chu}</NhanTrangThai>;
    default:
      return <NhanTrangThai loai="ok">{chu}</NhanTrangThai>;
  }
}
