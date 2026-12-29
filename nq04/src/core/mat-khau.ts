// Chính sách mật khẩu mới (ARCHITECTURE.md mục 6.2), máy chủ và trình duyệt dùng chung.
// Cố ý KHÔNG đòi chữ hoa, chữ số, ký tự đặc biệt: đặc tả chỉ yêu cầu độ dài.
import { chuanHoaTenDangNhap } from './chuan-hoa';

export const MAT_KHAU_TOI_THIEU = 10;
export const MAT_KHAU_TOI_DA = 128;

export type MaLoiMatKhau = 'QUA_NGAN' | 'QUA_DAI' | 'KY_TU_DIEU_KHIEN' | 'TRUNG_TEN_DANG_NHAP' | 'TRUNG_MAT_KHAU_CU';
export interface LoiMatKhau {
  ma: MaLoiMatKhau;
  thongBao: string;
}

export const CAU_TRUNG_MAT_KHAU_CU = 'Mật khẩu mới phải khác mật khẩu đang dùng.';

/**
 * Trả mảng rỗng khi đạt. `matKhauHienTai` chỉ có khi người dùng vừa gõ nó (trang Đổi mật khẩu);
 * máy chủ còn so lại với bản băm.
 */
export function kiemTraMatKhauMoi(
  matKhau: string,
  boiCanh: { tenDangNhap?: string | null; matKhauHienTai?: string | null } = {},
): LoiMatKhau[] {
  const chuan = matKhau.normalize('NFC');
  const loi: LoiMatKhau[] = [];
  const doDai = [...chuan].length; // đếm theo ký tự, không theo đơn vị UTF-16
  if (doDai < MAT_KHAU_TOI_THIEU) {
    loi.push({ ma: 'QUA_NGAN', thongBao: `Mật khẩu mới phải có tối thiểu ${MAT_KHAU_TOI_THIEU} ký tự.` });
  }
  if (doDai > MAT_KHAU_TOI_DA) {
    loi.push({ ma: 'QUA_DAI', thongBao: `Mật khẩu mới không được dài quá ${MAT_KHAU_TOI_DA} ký tự.` });
  }
  // Phím mũi tên, phím xóa gõ nhầm ở cửa sổ dòng lệnh sinh ký tự không nhìn thấy: chặn để khỏi mất mật khẩu.
  if (/\p{Cc}/u.test(chuan)) {
    loi.push({ ma: 'KY_TU_DIEU_KHIEN', thongBao: 'Mật khẩu mới chứa ký tự không nhìn thấy được. Gõ lại mật khẩu.' });
  }
  if (boiCanh.tenDangNhap && chuanHoaTenDangNhap(chuan) === chuanHoaTenDangNhap(boiCanh.tenDangNhap)) {
    loi.push({ ma: 'TRUNG_TEN_DANG_NHAP', thongBao: 'Mật khẩu mới không được trùng tên đăng nhập.' });
  }
  if (boiCanh.matKhauHienTai && chuan === boiCanh.matKhauHienTai.normalize('NFC')) {
    loi.push({ ma: 'TRUNG_MAT_KHAU_CU', thongBao: CAU_TRUNG_MAT_KHAU_CU });
  }
  return loi;
}
