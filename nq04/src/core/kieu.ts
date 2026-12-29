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
