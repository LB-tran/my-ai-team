// Hợp đồng dữ liệu của các trang quản trị danh mục, ngưỡng, sửa đơn vị (ARCHITECTURE.md mục 21.3 đến 21.6).
// Chỉ có số đếm, không có số liệu, minh chứng, tệp của đơn vị nào.
import type { NguongCanhBao } from './canh-bao';
import type { NoiDungChiTieu, NoiDungDonVi, NoiDungNhiemVu } from './danh-muc';
import type { ChiTieu, KyBaoCao, LoaiDonVi, NhiemVu, NhomNhiemVu } from './kieu';

export type KyTomTat = Pick<KyBaoCao, 'id' | 'ten' | 'trangThai'>;
/** Các kỳ chọn được làm kỳ bắt đầu, cũ trước mới sau, và kỳ chọn sẵn. */
export interface ChonKyBatDau {
  cacKy: KyTomTat[];
  macDinhId: number | null;
}

// ---------- Nhiệm vụ ----------

export interface NhiemVuQuanTri extends NhiemVu {
  /** Null: từ đầu. */
  tuKy: KyTomTat | null;
  /** Lúc bị ẩn; null: đang dùng. */
  anTuLuc: string | null;
  soDonViCoViec: number;
  /** Đơn vị đã khai tình trạng, hoặc đã ghi kết quả việc này trong một báo cáo quý. */
  soDonViDaKhai: number;
  phienBan: number;
}
export interface NhomQuanTri extends NhomNhiemVu {
  soDonVi: number;
  maKeTiep: string;
  nhiemVu: NhiemVuQuanTri[];
}
export interface DanhMucQuanTri {
  nhom: NhomQuanTri[];
  kyBatDau: ChonKyBatDau;
}
/** `tuKyId`: chỉ xét khi việc lặp lại; bỏ trống thì lấy kỳ chọn sẵn. */
export type VaoThemNhiemVu = NoiDungNhiemVu & { nhomId: number; tuKyId?: number | null | undefined; xacNhan?: string | null | undefined };
/** `tuKyId`: chỉ xét khi đổi chu kỳ sang mỗi quý, mỗi năm. */
export type VaoSuaNhiemVu = NoiDungNhiemVu & { phienBan: number; tuKyId?: number | null | undefined; xacNhan?: string | null | undefined };
export interface XemTruocNhiemVu {
  /** Mã sẽ cấp hoặc mã đang có; cũng là chuỗi phải gõ khi `canXacNhan`. */
  ma: string;
  thoiHanGhi: string;
  soDonViCoViec: number;
  soDonViQuaHanNgay: number;
  soDonViDaKhai: number;
  canXacNhan: boolean;
  /** Các câu hiện trước khi lưu. */
  cau: string[];
}

// ---------- Biểu số liệu ----------

export interface ChiTieuQuanTri extends ChiTieu {
  tuKy: KyTomTat | null;
  anTuLuc: string | null;
  /** Ô dùng trong công thức: không ẩn, không đổi mã, kiểu, biểu. */
  laHeThong: boolean;
  /** Số đơn vị có số ở ô này, ở kỳ bất kỳ. */
  soDonViCoSo: number;
  /** Chưa có số liệu nào và không phải ô hệ thống. */
  suaDuocMaKieuBieu: boolean;
  phienBan: number;
}
export interface BieuSoLieuQuanTri {
  chiTieu: ChiTieuQuanTri[];
  /** Null: biểu đã dùng hết số. */
  maKeTiep: Record<'CHUNG' | 'CONG_AN' | 'VIEN_KIEM_SAT' | 'TOA_AN', string | null>;
  kyBatDau: ChonKyBatDau;
}
export type VaoThemChiTieu = NoiDungChiTieu & { tuKyId: number | null };
export type VaoSuaChiTieu = NoiDungChiTieu & { phienBan: number };
export interface XemTruocChiTieu {
  soDonViPhaiNhap: number;
  /** Trong đó đã gửi hoặc đã được xác nhận báo cáo của kỳ bắt đầu. */
  soDonViDaGui: number;
  cau: string[];
}

// ---------- Ngưỡng cảnh báo ----------

export interface NguongQuanTri {
  /** Trang gửi lại nguyên giá trị này ở `dangCo` khi lưu. */
  nguong: NguongCanhBao;
  macDinh: NguongCanhBao;
}
export interface VaoSuaNguong {
  dangCo: NguongCanhBao;
  nguong: NguongCanhBao;
}

// ---------- Sửa đơn vị ----------

export interface DonViDeSua extends NoiDungDonVi {
  id: number;
  laMau: boolean;
  /** Tên đang lưu có ký tự vô hình hoặc khoảng trắng thừa: lưu lại là sạch. */
  tenCanLamSach: boolean;
  /** Đã có báo cáo gửi hoặc xác nhận: không đổi được việc nhập số chung và biểu số riêng. */
  khoaPhanSoLieu: boolean;
  /**
   * Trong `mucViecRieng`: các mục không bỏ được, vì báo cáo quý đã gửi hoặc đã xác nhận có kết quả việc của nhóm đó.
   * Có mục ở đây thì cũng không đổi được loại đơn vị, vì chỉ "Cơ quan có việc riêng" mới có mục việc riêng.
   */
  mucViecRiengKhoa: string[];
  phienBan: number;
}
export interface XemTruocDonVi {
  soViecThem: number;
  soViecBot: number;
  /** Trong số bớt đi: đơn vị đã khai, sẽ thành "không còn áp dụng". */
  soViecDaKhaiBiBot: number;
  doiLoai: { tu: LoaiDonVi; den: LoaiDonVi } | null;
  doiNhapSo: { tu: boolean; den: boolean } | null;
  doiBieuSoRieng: { tu: NoiDungDonVi['bieuSoRieng']; den: NoiDungDonVi['bieuSoRieng'] } | null;
  /** Các mục đang định bỏ mà không bỏ được (cùng nghĩa với `DonViDeSua.mucViecRiengKhoa`). */
  mucViecRiengKhoa: string[];
  /** Câu từ chối khi không lưu được; null khi lưu được. */
  khongLuuDuocVi: string | null;
  canXacNhan: boolean;
  /** Chuỗi phải gõ khi `canXacNhan`: tên đang lưu của đơn vị. */
  chuoiXacNhan: string;
  cau: string[];
}
export type VaoSuaDonVi = NoiDungDonVi & { phienBan: number; xacNhan?: string | null | undefined };
