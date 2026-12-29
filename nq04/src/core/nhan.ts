// Tên hiển thị tiếng Việt của các mã trong hệ thống.
import type { BieuSoRieng, LoaiDonVi, Quyen, TrangThaiDong, TrangThaiTaiKhoan } from './kieu';

export const TEN_QUYEN: Readonly<Record<Quyen, string>> = {
  DON_VI: 'Đơn vị',
  THAM_DINH: 'Thẩm định',
  LANH_DAO: 'Lãnh đạo',
  QUAN_TRI: 'Quản trị',
};

/** Đồng thời là chữ hợp lệ ở cột "Loại đơn vị" của tệp Excel. */
export const TEN_LOAI_DON_VI: Readonly<Record<LoaiDonVi, string>> = {
  XA_PHUONG: 'Xã, phường',
  SO_NGANH: 'Sở, ngành',
  CO_QUAN_RIENG: 'Cơ quan có việc riêng',
};

/** Đồng thời là chữ hợp lệ ở cột "Biểu số riêng" của tệp Excel. */
export const TEN_BIEU_SO_RIENG: Readonly<Record<BieuSoRieng, string>> = {
  CONG_AN: 'Công an',
  VIEN_KIEM_SAT: 'Viện Kiểm sát',
  TOA_AN: 'Tòa án',
};

export const TEN_TRANG_THAI_TAI_KHOAN: Readonly<Record<TrangThaiTaiKhoan, string>> = {
  BI_KHOA: 'Đã khóa',
  TAM_KHOA: 'Tạm khóa',
  CHUA_DANG_NHAP: 'Chưa đăng nhập lần nào',
  BINH_THUONG: 'Bình thường',
};

export const TEN_TRANG_THAI_DONG: Readonly<Record<TrangThaiDong, string>> = {
  SE_TAO: 'Sẽ tạo',
  DA_CO: 'Đã có',
  KHONG_CAP: 'Không cấp',
  LOI: 'Lỗi',
};

/** Hành động nhật ký (mục 6.9). */
export const TEN_HANH_DONG = {
  'dang_nhap.thanh_cong': 'Đăng nhập',
  'dang_nhap.that_bai': 'Đăng nhập không thành công',
  dang_xuat: 'Đăng xuất',
  'mat_khau.doi': 'Đổi mật khẩu',
  'mat_khau.doi_that_bai': 'Đổi mật khẩu không thành công',
  'tai_khoan.tao': 'Cấp tài khoản',
  'tai_khoan.khoa': 'Khóa tài khoản',
  'tai_khoan.mo_khoa': 'Mở khóa tài khoản',
  'tai_khoan.dat_lai_mat_khau': 'Đặt lại mật khẩu',
  'tai_khoan.cap_lai_hang_loat': 'Cấp lại mật khẩu hàng loạt',
  'nhap_danh_sach.thuc_hien': 'Nhập danh sách từ Excel',
  'phieu_giao.tai': 'Tải danh sách giao tài khoản',
  'du_lieu_mau.nap': 'Nạp dữ liệu mẫu',
  'du_lieu_mau.xoa': 'Xóa dữ liệu mẫu',
  'quan_tri.khoi_tao': 'Tạo tài khoản quản trị trên máy chủ',
  'quan_tri.dat_lai_tu_may_chu': 'Đặt lại mật khẩu quản trị trên máy chủ',
} as const satisfies Record<string, string>;

export type HanhDong = keyof typeof TEN_HANH_DONG;
export const CAC_HANH_DONG = Object.keys(TEN_HANH_DONG) as HanhDong[];

/** Mã lạ (bản cũ hoặc bản mới hơn ghi) thì hiện chính mã đó. */
export function tenHanhDong(ma: string): string {
  return Object.hasOwn(TEN_HANH_DONG, ma) ? TEN_HANH_DONG[ma as HanhDong] : ma;
}
