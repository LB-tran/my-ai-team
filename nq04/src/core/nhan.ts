// Tên hiển thị tiếng Việt của các mã trong hệ thống.
import type {
  BieuSoRieng,
  DauHieuBaoCao,
  DeNghiViec,
  HanhDongTaiSan,
  LoaiDonVi,
  LoaiKy,
  LoaiMinhChung,
  LoaiTaiSan,
  MaNhomViec,
  MaSoTuTinh,
  PhamViLoai,
  PhuongAnXuLy,
  Quyen,
  TinhTrangKhai,
  TinhTrangNop,
  TinhTrangTaiSan,
  TinhTrangViec,
  TrangThaiBaoCao,
  TrangThaiDong,
  TrangThaiKy,
  TrangThaiTaiKhoan,
  TrangThaiViec,
} from './kieu';
import { hienNgay } from './ngay';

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

// ---------- Việc, báo cáo, kỳ (GIAO-DIEN.md mục 11) ----------

export const TEN_TRANG_THAI_VIEC: Readonly<Record<TrangThaiViec, string>> = {
  CHUA_LAM: 'Chưa làm',
  DANG_LAM: 'Đang làm',
  CHO_XAC_NHAN: 'Chờ xác nhận',
  HOAN_THANH: 'Hoàn thành',
  KHONG_PHAT_SINH: 'Không phát sinh',
};

/** `CON_HAN` thì hiện chữ của trạng thái đã khai (Chưa làm, Đang làm); "Còn hạn" chỉ dùng khi đếm. */
export const TEN_TINH_TRANG_VIEC: Readonly<Record<TinhTrangViec, string>> = {
  CHUA_CO_SO_LIEU: 'Chưa có số liệu',
  CON_HAN: 'Còn hạn',
  QUA_HAN: 'Quá hạn',
  THIEU_BAN_KE_HOACH: 'Thiếu bản kế hoạch',
  CHO_XAC_NHAN: 'Chờ xác nhận',
  HOAN_THANH_DUNG_HAN: 'Hoàn thành đúng hạn',
  HOAN_THANH_CHAM: 'Hoàn thành chậm',
  KHONG_PHAT_SINH: 'Không phát sinh',
};

export const TEN_DE_NGHI_VIEC: Readonly<Record<DeNghiViec, string>> = {
  HOAN_THANH: 'hoàn thành',
  KHONG_PHAT_SINH: 'không phát sinh',
};

export const TEN_LOAI_MINH_CHUNG: Readonly<Record<LoaiMinhChung, string>> = {
  VAN_BAN: 'Văn bản',
  TEP: 'Tệp PDF',
  VAN_BAN_MAT: 'Gửi theo đường văn bản mật',
};

export const TEN_TRANG_THAI_BAO_CAO: Readonly<Record<TrangThaiBaoCao, string>> = {
  NHAP: 'Nháp',
  DA_GUI: 'Đã gửi',
  TRA_LAI: 'Trả lại',
  DA_XAC_NHAN: 'Đã xác nhận',
};

export const TEN_TRANG_THAI_KY: Readonly<Record<TrangThaiKy, string>> = {
  CHUA_MO: 'Chưa mở',
  DANG_MO: 'Đang mở',
  DA_KHOA: 'Đã khóa',
};

/** Sáu số hệ thống tự tính (mục 18.6.1). */
export const TEN_SO_TU_TINH: Readonly<Record<MaSoTuTinh, string>> = {
  THU_HOI_DAU: 'Còn phải thu hồi đầu quý',
  THU_HOI_CUOI: 'Còn phải thu hồi cuối quý',
  TY_LE_THU_HOI: 'Tỷ lệ thu hồi',
  DON_DAU: 'Đơn tồn đầu quý',
  DON_CUOI: 'Đơn tồn cuối quý',
  TY_LE_DON: 'Tỷ lệ giải quyết đơn',
};

export const TEN_DAU_HIEU_BAO_CAO: Readonly<Record<DauHieuBaoCao, string>> = {
  W1: 'Số cao bất thường',
  W2: 'Tăng, giảm mạnh so với quý trước',
  W4: 'Ký trước ngày cuối quý',
  NOP_SAU_HAN: 'Nộp sau hạn',
};

// ---------- Dự án, nhà đất (mục 19) ----------

/** Đồng thời là chữ hợp lệ ở cột "Loại" của tệp Excel. */
export const TEN_LOAI_TAI_SAN: Readonly<Record<LoaiTaiSan, string>> = {
  NHA_DAT: 'Nhà, đất dôi dư',
  DU_AN: 'Dự án, công trình tồn đọng',
};

/** Đồng thời là chữ hợp lệ ở cột "Phương án xử lý" của tệp Excel. */
export const TEN_PHUONG_AN: Readonly<Record<PhuongAnXuLy, string>> = {
  CHUA_CO: 'Chưa có phương án',
  CHUYEN_CONG_NANG: 'Chuyển công năng',
  DIEU_CHUYEN: 'Điều chuyển',
  DAU_GIA_THANH_LY: 'Đấu giá, thanh lý',
  KHAC: 'Phương án khác',
};

export const TEN_TINH_TRANG_TAI_SAN: Readonly<Record<TinhTrangTaiSan, string>> = {
  CHUA_CO_PHUONG_AN: 'Chưa có phương án',
  DA_CO_PHUONG_AN: 'Đã có phương án',
  DA_XU_LY_XONG: 'Đã xử lý xong',
};

export const TEN_HANH_DONG_TAI_SAN: Readonly<Record<HanhDongTaiSan, string>> = {
  TAO: 'Thêm mục',
  SUA: 'Sửa nội dung',
  DOI_TINH_TRANG: 'Đổi tình trạng',
  BO: 'Bỏ mục',
  KHOI_PHUC: 'Khôi phục mục',
  GOP: 'Gộp mục',
  HUY_GOP: 'Hủy gộp',
  GIU_RIENG: 'Giữ riêng',
  BO_GIU_RIENG: 'Bỏ quyết định giữ riêng',
};

export const TEN_TINH_TRANG_KHAI: Readonly<Record<TinhTrangKhai, string>> = {
  CO_MUC: 'Đã khai',
  KHONG_CO: 'Đơn vị không có',
  CHUA_KHAI: 'Chưa khai',
};

// ---------- Tổng hợp (mục 20) ----------

/** Bảy nhóm đếm việc có thời hạn (GIAO-DIEN.md mục 11.2b). */
export const TEN_NHOM_VIEC: Readonly<Record<MaNhomViec, string>> = {
  HOAN_THANH: 'Hoàn thành',
  DANG_LAM_CON_HAN: 'Đang làm, còn hạn',
  QUA_HAN: 'Quá hạn',
  CHUA_CO_SO_LIEU: 'Chưa có số liệu',
  THIEU_BAN_KE_HOACH: 'Thiếu bản kế hoạch',
  CHO_XAC_NHAN: 'Chờ xác nhận',
  KHONG_PHAT_SINH: 'Không phát sinh',
};

export const TEN_TINH_TRANG_NOP: Readonly<Record<TinhTrangNop, string>> = {
  DA_XAC_NHAN: 'Đã xác nhận',
  DA_GUI: 'Đã gửi, chờ xác nhận',
  TRA_LAI: 'Trả lại',
  CHUA_NOP: 'Chưa nộp',
};

export const TEN_PHAM_VI_LOAI: Readonly<Record<PhamViLoai, string>> = { ...TEN_LOAI_DON_VI, TAT_CA: 'Tất cả đơn vị' };

/** "Số liệu nền đến 31/12/2026", "Quý I/2027". */
export function tenKy(k: { loai: LoaiKy; nam: number; quy: number; denNgay: string }): string {
  if (k.loai === 'SO_LIEU_NEN') return `Số liệu nền đến ${hienNgay(k.denNgay)}`;
  return `Quý ${['I', 'II', 'III', 'IV'][k.quy - 1] ?? k.quy}/${k.nam}`;
}

/** Hành động nhật ký (mục 6.9, 17.3.12, 18.3.8, 19.3.11, 20.6, 21.9). */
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
  'danh_muc.khoi_tao': 'Khởi tạo danh mục nhiệm vụ',
  'viec.gui': 'Gửi việc chờ xác nhận',
  'viec.xac_nhan': 'Xác nhận việc',
  'viec.tra_lai': 'Trả lại việc',
  'viec.huy_xac_nhan': 'Hủy xác nhận việc',
  'so_lieu_nen.gui': 'Gửi số liệu nền',
  'so_lieu_nen.xac_nhan': 'Xác nhận số liệu nền',
  'so_lieu_nen.tra_lai': 'Trả lại số liệu nền',
  'so_lieu_nen.huy_xac_nhan': 'Hủy xác nhận số liệu nền',
  'bao_cao.gui': 'Gửi báo cáo quý',
  'bao_cao.xac_nhan': 'Xác nhận báo cáo quý',
  'bao_cao.tra_lai': 'Trả lại báo cáo quý',
  'bao_cao.huy_xac_nhan': 'Hủy xác nhận báo cáo quý',
  'ky.tao': 'Tạo kỳ báo cáo',
  'ky.mo': 'Mở kỳ báo cáo',
  'ky.khoa': 'Khóa kỳ báo cáo',
  'ky.mo_lai': 'Mở lại kỳ báo cáo',
  'ky.sua_han': 'Sửa hạn nộp của kỳ báo cáo',
  'tep.tai_len': 'Tải tệp lên',
  'tep.xoa': 'Xóa tệp',
  'tai_san.gop': 'Gộp hai mục dự án, nhà đất',
  'tai_san.huy_gop': 'Hủy gộp mục dự án, nhà đất',
  'tai_san.giu_rieng': 'Giữ riêng hai mục dự án, nhà đất',
  'tai_san.bo_giu_rieng': 'Bỏ quyết định giữ riêng hai mục dự án, nhà đất',
  'tai_san.nhap_excel': 'Nhập dự án, nhà đất từ Excel',
  'tai_san.xuat_excel': 'Xuất Excel danh mục dự án, nhà đất',
  'tong_hop.xuat_excel': 'Xuất Excel tổng hợp',
  'tong_hop.xuat_word': 'Xuất Word dự thảo báo cáo',
  'danh_muc.them_viec': 'Thêm nhiệm vụ',
  'danh_muc.sua_viec': 'Sửa nhiệm vụ',
  'danh_muc.an_viec': 'Ẩn nhiệm vụ',
  'danh_muc.hien_viec': 'Hiện lại nhiệm vụ',
  'danh_muc.them_o': 'Thêm ô số liệu',
  'danh_muc.sua_o': 'Sửa ô số liệu',
  'danh_muc.an_o': 'Ẩn ô số liệu',
  'danh_muc.hien_o': 'Hiện lại ô số liệu',
  'cau_hinh.sua': 'Sửa ngưỡng cảnh báo',
  'don_vi.sua': 'Sửa đơn vị',
  'sao_luu.tao': 'Sao lưu dữ liệu',
  'sao_luu.phuc_hoi': 'Phục hồi dữ liệu từ bản sao lưu',
  'quan_tri.khoi_tao': 'Tạo tài khoản quản trị trên máy chủ',
  'quan_tri.dat_lai_tu_may_chu': 'Đặt lại mật khẩu quản trị trên máy chủ',
} as const satisfies Record<string, string>;

export type HanhDong = keyof typeof TEN_HANH_DONG;
export const CAC_HANH_DONG = Object.keys(TEN_HANH_DONG) as HanhDong[];

/** Mã lạ (bản cũ hoặc bản mới hơn ghi) thì hiện chính mã đó. */
export function tenHanhDong(ma: string): string {
  return Object.hasOwn(TEN_HANH_DONG, ma) ? TEN_HANH_DONG[ma as HanhDong] : ma;
}
