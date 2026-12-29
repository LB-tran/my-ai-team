// Dựng mọi service từ một CSDL và một cấu hình. Ứng dụng, script và test cùng dùng hàm này.
// Gọi MỘT lần cho mỗi tiến trình: kho phiếu giao nằm trong đối tượng trả về.
import { taoAccountService } from '@/auth/account-service';
import { taoAuthService } from '@/auth/auth-service';
import type { CauHinhXacThuc } from '@/auth/context';
import { taoDonViService } from './don-vi-service';
import { taoDuLieuMauService } from './du-lieu-mau-service';
import type { Db } from './giao-dich';
import { taoNhapDanhSachService } from './nhap-danh-sach-service';
import { taoPhieuGiaoService } from './phieu-giao-service';

export function taoDichVu(db: Db, cauHinh: CauHinhXacThuc) {
  const phieuGiao = taoPhieuGiaoService(db, cauHinh);
  return {
    xacThuc: taoAuthService(db, cauHinh),
    taiKhoan: taoAccountService(db, phieuGiao),
    nhapDanhSach: taoNhapDanhSachService(db, phieuGiao),
    phieuGiao,
    duLieuMau: taoDuLieuMauService(db),
    donVi: taoDonViService(db),
  };
}
export type DichVu = ReturnType<typeof taoDichVu>;
