// Dựng mọi service từ một CSDL và một cấu hình. Ứng dụng, script và test cùng dùng hàm này.
// Gọi MỘT lần cho mỗi tiến trình: kho phiếu giao và bộ đếm lượt tải tệp nằm trong đối tượng trả về.
import { taoAccountService } from '@/auth/account-service';
import { taoAuthService } from '@/auth/auth-service';
import type { CauHinhXacThuc } from '@/auth/context';
import { taoBanNhapService } from './ban-nhap-service';
import { taoDanhMucService } from './danh-muc-service';
import { taoDonViService } from './don-vi-service';
import { taoDuLieuMauService } from './du-lieu-mau-service';
import type { Db } from './giao-dich';
import { taoNhapDanhSachService } from './nhap-danh-sach-service';
import { taoPhieuGiaoService } from './phieu-giao-service';
import { taoSoLieuNenService } from './so-lieu-nen-service';
import { taoTepService } from './tep-service';
import { taoViecService } from './viec-service';

export function taoDichVu(db: Db, cauHinh: CauHinhXacThuc) {
  const phieuGiao = taoPhieuGiaoService(db, cauHinh);
  const xacThuc = taoAuthService(db, cauHinh);
  const danhMuc = taoDanhMucService(db);
  const tep = taoTepService(db, cauHinh);
  const viec = taoViecService(db, tep);
  const soLieuNen = taoSoLieuNenService(db);
  return {
    xacThuc,
    taiKhoan: taoAccountService(db, phieuGiao),
    nhapDanhSach: taoNhapDanhSachService(db, phieuGiao),
    phieuGiao,
    duLieuMau: taoDuLieuMauService(db, { danhMuc, viec, soLieuNen, tep }),
    donVi: taoDonViService(db),
    danhMuc,
    tep,
    viec,
    soLieuNen,
    banNhap: taoBanNhapService(db),
    /**
     * Mọi việc phải làm trước khi máy chủ nhận yêu cầu đầu tiên. Chỉ máy chủ gọi, các lệnh khác thì không:
     * lệnh chạy lúc máy chủ đang bật sẽ xóa nhầm tệp đang tải lên. Kết quả để ghi log.
     */
    khoiDong: async () => {
      await xacThuc.khoiDong();
      return { danhMuc: await danhMuc.khoiTao(), tep: await tep.donDep() };
    },
  };
}
export type DichVu = ReturnType<typeof taoDichVu>;
