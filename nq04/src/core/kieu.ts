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
  /** Hôm nay theo đồng hồ giả lập của bản thử (mục 18.3.7); null khi đang chạy theo ngày thật. */
  ngayGiaLap: Ngay | null;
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

/** Lần hủy xác nhận gần nhất. Không kèm tên người hủy. */
export interface HuyXacNhan {
  lyDo: string;
  luc: string;
}

export interface ViecChiTiet extends ViecHienThi {
  donVi: DonViTomTat;
  minhChung: MinhChung[];
  /** Trạng thái hiện tại cho phép đơn vị sửa. */
  duocSua: boolean;
  laDonViCuaBan: boolean;
  /** Chỉ người của Ban thấy; đơn vị luôn nhận null. */
  xacNhanBoiTen: string | null;
  huyXacNhan: HuyXacNhan | null;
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
  /** Lý do lần mở lại gần nhất. Đơn vị luôn nhận null. */
  lyDoMoLai: string | null;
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
  /** Danh mục dự án, nhà đất theo tình trạng khai hiện tại, kể cả khi số liệu nền đã gửi. */
  phan2: KhaiTaiSan;
  nopSauHan: boolean;
  yKienTraLai: string | null;
  traLaiLuc: string | null;
  guiLuc: string | null;
  xacNhanLuc: string | null;
  huyXacNhan: HuyXacNhan | null;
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

// ---------- Đợt 3: báo cáo quý (mục 18.5) ----------

export const CAC_KIEU_CHI_TIEU = ['DEM', 'TIEN'] as const;
export type KieuChiTieu = (typeof CAC_KIEU_CHI_TIEU)[number];

export interface ChiTieu {
  id: number;
  ma: string;
  ten: string;
  donViTinh: string;
  kieu: KieuChiTieu;
  bieuSoRieng: BieuSoRieng | null;
  canCu: string;
  aiBao: string | null;
}

export interface OSoLieu {
  chiTieu: ChiTieu;
  /** DEM: số đếm; TIEN: nghìn đồng, số nguyên. */
  giaTri: number | null;
  chuaCoSoLieu: boolean;
  lyDoTrong: string | null;
  /** Cùng ô ở báo cáo quý liền trước của đơn vị; null: không có số. */
  quyTruoc: number | null;
}

export const CAC_MA_SO_TU_TINH = ['THU_HOI_DAU', 'THU_HOI_CUOI', 'TY_LE_THU_HOI', 'DON_DAU', 'DON_CUOI', 'TY_LE_DON'] as const;
export type MaSoTuTinh = (typeof CAC_MA_SO_TU_TINH)[number];

export interface SoTuTinh {
  ma: MaSoTuTinh;
  kieu: 'TIEN' | 'DEM' | 'TY_LE';
  /** TIEN: nghìn đồng; DEM: số; với TY_LE luôn null. */
  giaTri: number | null;
  /** Chỉ với TY_LE; `mau` = 0 thì hiện "Không phát sinh". */
  tyLe: { tu: number; mau: number } | null;
  /** Các ô chưa có số đang bị coi là 0 ("S07", hoặc "S07 của quý I/2027"); rỗng: không tạm tính. */
  tamTinhVi: string[];
  /** Lý do chưa tính được; khi đó `giaTri` và `tyLe` đều null. */
  chuaTinhDuocVi: string | null;
}

/** Kết quả trong quý của một việc thường xuyên; null: "Chưa báo cáo". */
export interface KetQuaViec {
  nhiemVu: NhiemVu;
  noiDung: string | null;
}

export type MaKiemTra = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C8' | 'W1' | 'W2' | 'W3' | 'W4';

export interface MucKiemTra {
  ma: MaKiemTra;
  /** Mã ô ("S05") hoặc tên trường ("soBaoCao", "tep"). */
  o: string | null;
  thongBao: string;
}

export interface KetQuaKiemTra {
  loi: MucKiemTra[];
  canhBao: MucKiemTra[];
}

/** Điều kiện ngoài 8 điều chặn: kỳ, số liệu nền, báo cáo quý liền trước. */
export interface ChuaGuiDuocVi {
  ma: 'KY' | 'SO_LIEU_NEN' | 'QUY_TRUOC';
  thongBao: string;
}

export interface BaoCaoQuy {
  id: number | null;
  donVi: DonViTomTat;
  ky: KyBaoCao;
  homNay: Ngay;
  /** null: chưa lưu lần nào. */
  trangThai: TrangThaiBaoCao | null;
  nhapSo: boolean;
  laDonViCuaBan: boolean;
  duocSua: boolean;
  /** `soLieu` và `soTuTinh` đều rỗng khi đơn vị không nhập số. */
  soLieu: OSoLieu[];
  soTuTinh: SoTuTinh[];
  ketQuaViec: KetQuaViec[];
  soBaoCao: string | null;
  ngayKy: Ngay | null;
  khoKhan: string | null;
  deXuat: string | null;
  nguoiLapHoTen: string | null;
  nguoiLapSdt: string | null;
  tep: TepTomTat | null;
  /** Tính trên dữ liệu đã lưu. */
  kiemTra: KetQuaKiemTra;
  chuaGuiDuocVi: ChuaGuiDuocVi[];
  nopSauHan: boolean;
  yKienTraLai: string | null;
  traLaiLuc: string | null;
  huyXacNhan: HuyXacNhan | null;
  guiLuc: string | null;
  xacNhanLuc: string | null;
  /** Chỉ người của Ban thấy; đơn vị luôn nhận null. */
  xacNhanBoiTen: string | null;
  phienBan: number;
}

export interface BaoCaoQuyTomTat {
  ky: KyBaoCao;
  id: number | null;
  trangThai: TrangThaiBaoCao | null;
  guiLuc: string | null;
  nopSauHan: boolean;
  duocSua: boolean;
}

export const CAC_DAU_HIEU_BAO_CAO = ['W1', 'W2', 'W4', 'NOP_SAU_HAN'] as const;
export type DauHieuBaoCao = (typeof CAC_DAU_HIEU_BAO_CAO)[number];

export interface BaoCaoChoXacNhan {
  id: number;
  donVi: DonViTomTat & { laDonViCuaBan: boolean };
  ky: KyBaoCao;
  trangThai: TrangThaiBaoCao;
  soBaoCao: string | null;
  ngayKy: Ngay | null;
  guiLuc: string | null;
  dauHieu: DauHieuBaoCao[];
  coKhoKhan: boolean;
  coDeXuat: boolean;
}

// ---------- Dự án tồn đọng và nhà, đất dôi dư (mục 19) ----------

export const CAC_LOAI_TAI_SAN = ['NHA_DAT', 'DU_AN'] as const;
export type LoaiTaiSan = (typeof CAC_LOAI_TAI_SAN)[number];
export const CAC_PHUONG_AN = ['CHUA_CO', 'CHUYEN_CONG_NANG', 'DIEU_CHUYEN', 'DAU_GIA_THANH_LY', 'KHAC'] as const;
export type PhuongAnXuLy = (typeof CAC_PHUONG_AN)[number];
export const CAC_TINH_TRANG_TAI_SAN = ['CHUA_CO_PHUONG_AN', 'DA_CO_PHUONG_AN', 'DA_XU_LY_XONG'] as const;
export type TinhTrangTaiSan = (typeof CAC_TINH_TRANG_TAI_SAN)[number];
export type HanhDongTaiSan =
  | 'TAO'
  | 'SUA'
  | 'DOI_TINH_TRANG'
  | 'BO'
  | 'KHOI_PHUC'
  | 'GOP'
  | 'HUY_GOP'
  | 'GIU_RIENG'
  | 'BO_GIU_RIENG';
/** `CHUA_KHAI` là chưa có số liệu, khác với không có. */
export type TinhTrangKhai = 'CO_MUC' | 'KHONG_CO' | 'CHUA_KHAI';

/** Một đơn vị loại Xã, phường, dùng làm địa bàn. */
export interface DiaBan {
  id: number;
  ten: string;
}

/** Bốn số của một loại, kèm số quá hạn (nằm trong `daCoPhuongAn`). */
export interface DemTaiSan {
  tong: number;
  chuaCoPhuongAn: number;
  daCoPhuongAn: number;
  daXuLyXong: number;
  quaHan: number;
}

/** `soMuc`: mục đơn vị đã khai và chưa bỏ, kể cả mục đã bị gộp. */
export interface KhaiMotLoai {
  tinhTrangKhai: TinhTrangKhai;
  soMuc: number;
}
export interface KhaiTaiSan {
  nhaDat: KhaiMotLoai;
  duAn: KhaiMotLoai;
}

export interface TaiSanTomTat {
  id: number;
  ma: string;
  loai: LoaiTaiSan;
  ten: string;
  diaBan: DiaBan[];
  /** Đơn vị phải xử lý. */
  donVi: DonViTomTat;
  phuongAn: PhuongAnXuLy;
  hanXuLy: Ngay | null;
  ngayXuLyXong: Ngay | null;
  tinhTrang: TinhTrangTaiSan;
  quaHanXuLy: boolean;
  soMinhChung: number;
  daBo: boolean;
  daGop: boolean;
  /** Mã của mục đã nhận gộp. */
  gopVaoMa: string | null;
  /** Đơn vị chỉ nhận id khi mục kia cũng là của mình. */
  gopVaoId: number | null;
  phienBan: number;
}

export interface LichSuTaiSan {
  id: number;
  luc: string;
  /** Tên lúc ghi. Đơn vị xem thì cán bộ của Ban hiện là "Phòng 2". */
  nguoi: string;
  hanhDong: HanhDongTaiSan;
  hanhDongTen: string;
  tuTinhTrang: TinhTrangTaiSan | null;
  denTinhTrang: TinhTrangTaiSan | null;
  lienQuanId: number | null;
  lienQuanMa: string | null;
  ghiChu: string | null;
}

export interface TaiSanChiTiet extends TaiSanTomTat {
  hienTrang: string;
  phuongAnKhac: string | null;
  boLuc: string | null;
  lyDoBo: string | null;
  gopLuc: string | null;
  /** id các địa bàn có thêm do gộp; đơn vị không bỏ được khi chưa hủy gộp. */
  diaBanDoGop: number[];
  duocSua: boolean;
  minhChung: MinhChung[];
  /** Mới nhất đứng đầu. */
  lichSu: LichSuTaiSan[];
  taoLuc: string;
  capNhatLuc: string;
}

/** Trang chi tiết của Ban. */
export interface TaiSanChiTietBan extends TaiSanChiTiet {
  mucDaGop: TaiSanChiTiet[];
  /** Nhiều nhất 20 mục đầu. */
  coTheTrung: TaiSanTomTat[];
  /** Số mục máy tìm được, kể cả mục không nằm trong `coTheTrung`. */
  coTheTrungTong: number;
  /** Danh mục rất lớn nên máy mới dò được một phần: `coTheTrungTong` có thể còn thiếu. */
  coTheTrungChuaDoHet: boolean;
  /** Các mục Phòng 2 đã quyết định giữ riêng với mục này. */
  giuRiengVoi: TaiSanTomTat[];
}

/** Câu nhắc cho đơn vị, chỉ về mục của chính đơn vị. */
export interface NhacTrung {
  id: number;
  ma: string;
  ten: string;
  thongBao: string;
}
export interface KetQuaLuuTaiSan {
  muc: TaiSanChiTiet;
  /** Nhiều nhất 5 câu. */
  coTheTrung: NhacTrung[];
  /** Còn mục khác gần giống ngoài các câu đã nêu, hoặc máy chưa so hết. */
  coTheTrungConNua: boolean;
}

export interface KhoiTaiSan {
  tinhTrangKhai: TinhTrangKhai;
  dem: DemTaiSan;
  muc: TaiSanTomTat[];
  soDaBo: number;
}
export interface TaiSanCuaDonVi {
  donVi: DonViTomTat;
  homNay: Ngay;
  nhaDat: KhoiTaiSan;
  duAn: KhoiTaiSan;
}

export interface DemToanTinh {
  dem: DemTaiSan;
  khai: { coMuc: number; khongCo: number; chuaKhai: number };
  donViChuaKhai: DonViTomTat[];
}
export interface TaiSanToanTinh {
  homNay: Ngay;
  nhaDat: DemToanTinh;
  duAn: DemToanTinh;
}

/** Một xã, phường hoặc một đơn vị phải xử lý. Số đếm tính trên mọi mục đúng bộ lọc, không chỉ trang đang xem. */
export interface NhomTaiSan {
  id: number;
  ten: string;
  nhaDat: DemTaiSan;
  duAn: DemTaiSan;
}
export interface TrangTaiSan {
  /** Mục nằm trên nhiều xã có một dòng ở mỗi xã khi xem theo xã, phường. */
  data: { nhomId: number; muc: TaiSanTomTat }[];
  /** Các nhóm có mặt ở trang này, đúng thứ tự. */
  nhom: NhomTaiSan[];
  /** `total`: số dòng; `soMuc`: số mục, mỗi mục tính một lần. */
  meta: { page: number; pageSize: number; total: number; soMuc: number };
}

export interface CapCoTheTrung {
  a: TaiSanTomTat;
  b: TaiSanTomTat;
}
export interface TrangCoTheTrung {
  data: CapCoTheTrung[];
  /** `chuaDoHet`: danh mục quá lớn nên máy mới dò được một phần, danh sách và `total` có thể thiếu. */
  meta: { page: number; pageSize: number; total: number; chuaDoHet: boolean };
}

// Nhập từ Excel (mục 19.3.9)

export interface DongXemTruocTaiSan {
  soDong: number;
  /** Chữ như trong tệp. */
  loai: string | null;
  ten: string | null;
  diaBan: string | null;
  phuongAn: string | null;
  hanXuLy: string | null;
  trangThai: 'SE_TAO' | 'LOI';
  /** Mỗi câu đã nêu đủ dòng, cột. */
  loi: { cot: string; thongBao: string }[];
  /** "mục ND-0003", "dòng 9 của tệp". Không chặn việc thêm. */
  coTheTrung: string[];
}
export interface XemTruocTaiSan {
  id: string;
  tenTep: string;
  taoLuc: string;
  hetHanLuc: string;
  trangThai: XemTruoc['trangThai'];
  dem: { tongDong: number; seTao: number; loi: number; coTheTrung: number; boQua: number };
  /** Chưa so hết với các mục đã khai: `coTheTrung` có thể còn thiếu. */
  chuaDoHet: boolean;
  /** Câu báo khi thêm cả tệp thì vượt số mục tối đa của đơn vị; khác null thì không thực hiện được. */
  vuotSoMuc: string | null;
  dong: DongXemTruocTaiSan[];
}
