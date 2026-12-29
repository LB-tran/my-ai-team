// Kiểu dữ liệu của API (ARCHITECTURE.md mục 7.2), máy chủ và trình duyệt dùng chung.

export const CAC_QUYEN = ['DON_VI', 'THAM_DINH', 'LANH_DAO', 'QUAN_TRI'] as const;
export type Quyen = (typeof CAC_QUYEN)[number];

export const CAC_LOAI_DON_VI = ['XA_PHUONG', 'SO_NGANH', 'CO_QUAN_RIENG'] as const;
export type LoaiDonVi = (typeof CAC_LOAI_DON_VI)[number];

export const CAC_BIEU_SO_RIENG = ['CONG_AN', 'VIEN_KIEM_SAT', 'TOA_AN'] as const;
export type BieuSoRieng = (typeof CAC_BIEU_SO_RIENG)[number];

/** Thứ tự là thứ tự ưu tiên: một tài khoản chỉ mang trạng thái đứng trước nhất. */
export const CAC_TRANG_THAI_TAI_KHOAN = ['BI_KHOA', 'TAM_KHOA', 'CHUA_DANG_NHAP', 'BINH_THUONG'] as const;
export type TrangThaiTaiKhoan = (typeof CAC_TRANG_THAI_TAI_KHOAN)[number];

export interface DonViTomTat {
  id: number;
  ten: string;
  loai: LoaiDonVi;
  laMau: boolean;
}

export interface DonVi extends DonViTomTat {
  mucViecRieng: string[];
  bieuSoRieng: BieuSoRieng | null;
  /** Đơn vị làm 10 việc chung và nhập số (mục 17.3.1). */
  nhapSo: boolean;
  /** Đơn vị của chính Ban Nội chính: người xác nhận phải khác người nhập (mục 17.3.9). */
  laDonViCuaBan: boolean;
  taoLuc: string;
  /** Chỉ có khi người xem là QUAN_TRI hoặc chính đơn vị đó; các quyền khác nhận null. */
  taiKhoan: {
    id: number;
    tenDangNhap: string;
    trangThai: TrangThaiTaiKhoan;
    dangNhapCuoiLuc: string | null;
  } | null;
}

export interface TaiKhoan {
  id: number;
  tenDangNhap: string;
  quyen: Quyen;
  hoTen: string | null;
  donVi: DonViTomTat | null;
  trangThai: TrangThaiTaiKhoan;
  phaiDoiMatKhau: boolean;
  khoaDen: string | null;
  dangNhapCuoiLuc: string | null;
  laMau: boolean;
  taoLuc: string;
}

export interface Toi {
  id: number;
  tenDangNhap: string;
  quyen: Quyen;
  /** Họ tên, hoặc tên đơn vị. */
  tenHienThi: string;
  donVi: DonViTomTat | null;
  phaiDoiMatKhau: boolean;
  quyenHan: string[];
  trangDau: string;
  phutNhanRoi: number;
}

export interface PhienThongTin {
  toi: Toi;
  csrfToken: string;
}

export interface TrangThaiHeThong {
  coDuLieuMau: boolean;
}

export interface MucNhatKy {
  id: number;
  thoiDiem: string;
  tenDangNhap: string | null;
  quyen: Quyen | null;
  hanhDong: string;
  hanhDongTen: string;
  doiTuong: string | null;
  chiTiet: Record<string, unknown> | null;
  ip: string | null;
}

export type TrangThaiDong = 'SE_TAO' | 'DA_CO' | 'KHONG_CAP' | 'LOI';

export interface DongXemTruoc {
  /** Số dòng trong tệp Excel (dòng tiêu đề là 1). */
  soDong: number;
  tenDonVi: string | null;
  loaiDonVi: string | null;
  tenDangNhap: string | null;
  tenDangNhapTuTao: boolean;
  mucViecRieng: string | null;
  bieuSoRieng: string | null;
  capTaiKhoan: string | null;
  trangThai: TrangThaiDong;
  loi: { ma: string; thongBao: string }[];
  ghiChu: string[];
}

export interface XemTruoc {
  id: string;
  tenTep: string;
  taoLuc: string;
  hetHanLuc: string;
  trangThai: 'CHO_XAC_NHAN' | 'DA_THUC_HIEN' | 'DA_HUY' | 'HET_HAN';
  dem: { tongDong: number; seTao: number; daCo: number; khongCap: number; loi: number };
  dong: DongXemTruoc[];
}

export interface PhieuGiao {
  token: string;
  soPhieu: number;
  hetHanLuc: string;
}

export interface KetQuaNhap {
  daTao: number;
  phieu: PhieuGiao;
}

export interface TinhTrangDuLieuMau {
  coDuLieuMau: boolean;
  soDonVi: number;
  soTaiKhoan: number;
}

// ---------- Đợt 2 (mục 17.5) ----------

/** 'yyyy-mm-dd'. So sánh trước sau bằng so chuỗi. */
export type Ngay = string;

export const CAC_CHU_KY = ['KHONG', 'MOI_QUY', 'MOI_NAM'] as const;
export type ChuKy = (typeof CAC_CHU_KY)[number];

export const CAC_TRANG_THAI_VIEC = ['CHUA_LAM', 'DANG_LAM', 'CHO_XAC_NHAN', 'HOAN_THANH', 'KHONG_PHAT_SINH'] as const;
export type TrangThaiViec = (typeof CAC_TRANG_THAI_VIEC)[number];

export const CAC_DE_NGHI_VIEC = ['HOAN_THANH', 'KHONG_PHAT_SINH'] as const;
export type DeNghiViec = (typeof CAC_DE_NGHI_VIEC)[number];

export const CAC_TINH_TRANG_VIEC = [
  'CHUA_CO_SO_LIEU',
  'CON_HAN',
  'QUA_HAN',
  'THIEU_BAN_KE_HOACH',
  'CHO_XAC_NHAN',
  'HOAN_THANH_DUNG_HAN',
  'HOAN_THANH_CHAM',
  'KHONG_PHAT_SINH',
] as const;
export type TinhTrangViec = (typeof CAC_TINH_TRANG_VIEC)[number];

export const CAC_NHOM_HIEN_THI = ['CAN_XU_LY', 'CO_THOI_HAN', 'DA_HOAN_THANH'] as const;
export type NhomHienThi = (typeof CAC_NHOM_HIEN_THI)[number];

export const CAC_LOAI_MINH_CHUNG = ['VAN_BAN', 'TEP', 'VAN_BAN_MAT'] as const;
export type LoaiMinhChung = (typeof CAC_LOAI_MINH_CHUNG)[number];

/** "Khóa" là trạng thái của kỳ, không có ở đây. */
export const CAC_TRANG_THAI_BAO_CAO = ['NHAP', 'DA_GUI', 'TRA_LAI', 'DA_XAC_NHAN'] as const;
export type TrangThaiBaoCao = (typeof CAC_TRANG_THAI_BAO_CAO)[number];

export type LoaiKy = 'SO_LIEU_NEN' | 'QUY';
export type TrangThaiKy = 'CHUA_MO' | 'DANG_MO' | 'DA_KHOA';

export interface NhomNhiemVu {
  id: number;
  ma: string;
  muc: string;
  ten: string;
  ghiChu: string | null;
  laViecChung: boolean;
  mienViecChung: boolean;
  laCuaBan: boolean;
}

export interface NhiemVu {
  id: number;
  ma: string;
  nhomMa: string;
  nhomTen: string;
  laViecChung: boolean;
  noiDung: string;
  tenRutGon: string | null;
  hanNgay: Ngay | null;
  chuKy: ChuKy;
  thoiHanGhi: string;
  canNop: string;
  batBuocBanPdf: boolean;
  chiDanhDauMat: boolean;
}

export interface DanhMucNhiemVu {
  nhom: (NhomNhiemVu & { nhiemVu: NhiemVu[] })[];
  dem: { tong: number; viecChung: number; viecRieng: number; coThoiHan: number; moiQuy: number; moiNam: number };
}

export interface TepTomTat {
  id: number;
  tenGoc: string;
  kichThuoc: number;
}

export interface MinhChung {
  id: number;
  loai: LoaiMinhChung;
  soVanBan: string | null;
  ngayVanBan: Ngay | null;
  trichYeu: string | null;
  tep: TepTomTat | null;
  taoLuc: string;
}

/** Một việc có thời hạn của một đơn vị. */
export interface ViecHienThi {
  /** id của ViecDonVi; null khi đơn vị chưa khai. */
  id: number | null;
  nhiemVu: NhiemVu;
  tinhTrang: TinhTrangViec;
  nhomHienThi: NhomHienThi;
  trangThai: TrangThaiViec | null;
  deNghi: DeNghiViec | null;
  daQuaHan: boolean;
  thieuMinhChung: boolean;
  biTraLai: boolean;
  ngayXongThucTe: Ngay | null;
  lyDoCham: string | null;
  ngayDuKien: Ngay | null;
  lyDoKhongPhatSinh: string | null;
  yKienTraLai: string | null;
  traLaiLuc: string | null;
  guiLuc: string | null;
  xacNhanLuc: string | null;
  daNhanBanMat: boolean;
  soMinhChung: number;
  /** Gửi lại đúng số này khi ghi; chưa khai thì là 0. */
  phienBan: number;
}

export interface ViecChiTiet extends ViecHienThi {
  donVi: DonViTomTat;
  minhChung: MinhChung[];
  /** Trạng thái hiện tại cho phép đơn vị sửa. */
  duocSua: boolean;
  laDonViCuaBan: boolean;
  /** Chỉ người của Ban thấy; đơn vị luôn nhận null. */
  xacNhanBoiTen: string | null;
}

export interface ViecCuaDonVi {
  donVi: DonViTomTat;
  homNay: Ngay;
  nhapSo: boolean;
  laDonViCuaBan: boolean;
  coThoiHan: ViecHienThi[];
  moiQuy: NhiemVu[];
  moiNam: NhiemVu[];
}

export interface KyBaoCao {
  id: number;
  loai: LoaiKy;
  nam: number;
  /** 1 đến 4; 0 với số liệu nền. */
  quy: number;
  ten: string;
  tuNgay: Ngay | null;
  denNgay: Ngay;
  hanNop: Ngay;
  trangThai: TrangThaiKy;
}

/** Một điều kiện gửi chưa đạt. */
export interface DieuKienThieu {
  ma: string;
  thongBao: string;
}

export interface SoLieuNen {
  id: number | null;
  donVi: DonViTomTat;
  ky: KyBaoCao;
  /** null: chưa lưu lần nào. */
  trangThai: TrangThaiBaoCao | null;
  daKhoa: boolean;
  nhapSo: boolean;
  laDonViCuaBan: boolean;
  duocSua: boolean;
  /** Nghìn đồng. null là "chưa có số liệu", khác số 0. */
  conPhaiThuHoiNghin: number | null;
  donTon: number | null;
  viecNam2026: ViecHienThi[];
  thieu: DieuKienThieu[];
  nopSauHan: boolean;
  yKienTraLai: string | null;
  traLaiLuc: string | null;
  guiLuc: string | null;
  xacNhanLuc: string | null;
  phienBan: number;
}

export interface ViecChoXacNhan {
  donVi: DonViTomTat & { laDonViCuaBan: boolean };
  viec: ViecHienThi;
}

export interface SoLieuNenTomTat {
  id: number;
  donVi: DonViTomTat;
  trangThai: TrangThaiBaoCao;
  guiLuc: string | null;
  nopSauHan: boolean;
}

export interface BanNhap {
  khoa: string;
  duLieu: Record<string, unknown>;
  capNhatLuc: string;
}
