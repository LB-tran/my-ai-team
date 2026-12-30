// Dựng mọi service từ một CSDL và một cấu hình. Ứng dụng, script và test cùng dùng hàm này.
// Gọi MỘT lần cho mỗi tiến trình: kho phiếu giao và bộ đếm lượt tải tệp nằm trong đối tượng trả về.
import { taoAccountService } from '@/auth/account-service';
import { taoAuthService } from '@/auth/auth-service';
import type { CauHinhXacThuc } from '@/auth/context';
import { napDuLieuGocDot3 } from '@/models/du-lieu-goc';
import { taoBanNhapService } from './ban-nhap-service';
import { taoBaoCaoService } from './bao-cao-service';
import { taoChiTieuService } from './chi-tieu-service';
import { taoDanhMucService } from './danh-muc-service';
import { taoDonViService } from './don-vi-service';
import { taoDongHoService } from './dong-ho-service';
import { taoDuLieuMauService } from './du-lieu-mau-service';
import type { Db } from './giao-dich';
import { taoKyService } from './ky-service';
import { taoNhapDanhSachService } from './nhap-danh-sach-service';
import { taoNhapTaiSanService } from './nhap-tai-san-service';
import { taoPhieuGiaoService } from './phieu-giao-service';
import { taoQuanTriChiTieuService } from './quan-tri-chi-tieu-service';
import { taoQuanTriDonViService } from './quan-tri-don-vi-service';
import { taoQuanTriNguongService } from './quan-tri-nguong-service';
import { taoQuanTriNhiemVuService } from './quan-tri-nhiem-vu-service';
import { taoSoLieuNenService } from './so-lieu-nen-service';
import { taoTaiSanService } from './tai-san-service';
import { taoTepService } from './tep-service';
import { taoTongHopService } from './tong-hop-service';
import { taoViecService } from './viec-service';
import { taoXuatNhiemVuService } from './xuat-nhiem-vu-service';
import { taoXuatSoLieuService } from './xuat-so-lieu-service';
import { taoXuatTaiSanService } from './xuat-tai-san-service';
import { taoXuatWordService } from './xuat-word-service';

export function taoDichVu(db: Db, cauHinh: CauHinhXacThuc) {
  const phieuGiao = taoPhieuGiaoService(db, cauHinh);
  const xacThuc = taoAuthService(db, cauHinh);
  const danhMuc = taoDanhMucService(db);
  const tep = taoTepService(db, cauHinh, cauHinh.TEP_TAI_CUNG_LUC);
  const viec = taoViecService(db, tep);
  const soLieuNen = taoSoLieuNenService(db);
  const baoCao = taoBaoCaoService(db, tep);
  const taiSan = taoTaiSanService(db, tep);
  const dongHo = taoDongHoService(cauHinh);
  const duLieuMau = taoDuLieuMauService(db, { danhMuc, viec, soLieuNen, baoCao, taiSan, tep, dongHo });
  return {
    xacThuc,
    taiKhoan: taoAccountService(db, phieuGiao),
    nhapDanhSach: taoNhapDanhSachService(db, phieuGiao),
    phieuGiao,
    duLieuMau,
    donVi: taoDonViService(db),
    danhMuc,
    tep,
    viec,
    soLieuNen,
    ky: taoKyService(db),
    chiTieu: taoChiTieuService(db),
    baoCao,
    taiSan,
    nhapTaiSan: taoNhapTaiSanService(db),
    xuatTaiSan: taoXuatTaiSanService(db),
    tongHop: taoTongHopService(db),
    xuatSoLieu: taoXuatSoLieuService(db),
    xuatNhiemVu: taoXuatNhiemVuService(db),
    xuatWord: taoXuatWordService(db),
    banNhap: taoBanNhapService(db),
    quanTriNhiemVu: taoQuanTriNhiemVuService(db),
    quanTriChiTieu: taoQuanTriChiTieuService(db),
    quanTriNguong: taoQuanTriNguongService(db),
    quanTriDonVi: taoQuanTriDonViService(db),
    /**
     * Mọi việc phải làm trước khi máy chủ nhận yêu cầu đầu tiên. Chỉ máy chủ gọi, các lệnh khác thì không:
     * lệnh chạy lúc máy chủ đang bật sẽ xóa nhầm tệp đang tải lên. Kết quả để ghi log.
     */
    khoiDong: async () => {
      await xacThuc.khoiDong();
      const ket = { danhMuc: await danhMuc.khoiTao(), bieuSoLieu: await napDuLieuGocDot3(db), tep: await tep.donDep() };
      dongHo.tat();
      const { ngayGiaLap } = await duLieuMau.trangThai();
      return {
        ...ket,
        ngayGiaLap,
        /** Câu phải ghi vào log ở mức cảnh báo; null khi không có gì để báo. */
        canhBaoNgayGiaLap: dongHo.biBoQua()
          ? 'NGAY_GIA_LAP không có hiệu lực vì hệ thống không có dữ liệu mẫu. Đang chạy theo ngày thật.'
          : null,
      };
    },
  };
}
export type DichVu = ReturnType<typeof taoDichVu>;
