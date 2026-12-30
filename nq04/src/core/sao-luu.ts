// Sao lưu và phục hồi, phần thuần (ARCHITECTURE.md mục 21.7): tên bản, chọn bản phải bỏ, kiểu dữ liệu, câu báo.
import { GIO, NGAY } from './thoi-gian';

export type LyDoSaoLuu = 'tu_dong' | 'quan_tri' | 'lenh' | 'truoc_cap_nhat';

export const TEN_LY_DO_SAO_LUU: Readonly<Record<LyDoSaoLuu, string>> = {
  tu_dong: 'Tự động hằng ngày',
  quan_tri: 'Quản trị bấm sao lưu',
  lenh: 'Chạy lệnh trên máy chủ',
  truoc_cap_nhat: 'Trước khi cập nhật phần mềm',
};

/**
 * DAT: bản đủ dữ liệu và tệp. THIEU_TEP: dữ liệu đủ, nhưng có tệp PDF không có bản sao đúng.
 * HONG: thiếu tệp thông tin đi kèm, hoặc cỡ tệp không khớp: không phục hồi được.
 */
export type KetQuaBan = 'DAT' | 'THIEU_TEP' | 'HONG';

export const TEN_KET_QUA_BAN: Readonly<Record<KetQuaBan, string>> = {
  DAT: 'Đạt',
  THIEU_TEP: 'Thiếu tệp PDF',
  HONG: 'Bản hỏng, không dùng được',
};

/** MA_SAI: dòng trong bảng tep có mã lưu hoặc mã băm không đúng dạng. */
export type LoiTep = 'THIEU' | 'SAI_BAM' | 'KHONG_DOC_DUOC' | 'MA_SAI';

export interface TepCoVanDe {
  tepId: number;
  /** null khi mã lưu trong CSDL không đúng dạng. */
  maLuu: string | null;
  loi: LoiTep;
}

/** Các số đếm; null khi CSDL thuộc bản cũ, chưa có bảng đó, hoặc không đọc được. */
export interface SoDemDuLieu {
  soDonVi: number | null;
  soTaiKhoan: number | null;
  /** Báo cáo quý. */
  soBaoCao: number | null;
  /** Tệp PDF. */
  soTep: number | null;
}

/** Nội dung tệp .json đi kèm mỗi bản chụp. */
export interface ThongTinBan extends SoDemDuLieu {
  ten: string;
  /** Lúc chụp, ISO, theo giờ thật (không theo ngày giả lập). */
  luc: string;
  banPhanMem: string;
  migration: string[];
  kichThuoc: number;
  bam: string;
  lyDo: LyDoSaoLuu;
  /** Tệp mà bản sao lưu KHÔNG có bản đúng: phục hồi sẽ thiếu. */
  tepThieu: TepCoVanDe[];
  /** Tệp thiếu hoặc hỏng trong kho đang dùng, nhưng bản sao lưu đã có bản đúng từ trước. */
  tepKhoHong: TepCoVanDe[];
}

/** Một dòng trong danh sách bản sao lưu. Không có đường dẫn, không có nội dung. */
export interface BanSaoLuu extends SoDemDuLieu {
  ten: string;
  luc: string;
  kichThuoc: number;
  ketQua: KetQuaBan;
  /** Các trường dưới đây null khi `ketQua` là HONG. */
  lyDo: LyDoSaoLuu | null;
  banPhanMem: string | null;
  soTepThieu: number | null;
  soTepKhoHong: number | null;
}

export interface TinhTrangSaoLuu {
  /** false: có thư mục sao lưu mà không đọc được (ổ rời bị rút, không đủ quyền). */
  docDuoc: boolean;
  dangChay: { tuLuc: string; lyDo: LyDoSaoLuu } | null;
  /** Bản dùng được gần nhất. */
  banGanNhat: BanSaoLuu | null;
  /** Quá 2 ngày chưa có bản nào dùng được (kể cả chưa từng có). */
  quaHan: boolean;
  /** Lượt gần nhất không thành công kể từ khi máy chủ chạy; null khi lượt gần nhất thành công. */
  loiGanNhat: { luc: string; lyDo: LyDoSaoLuu; thongBao: string } | null;
  giuSoBan: number;
  /** Mới nhất đứng trước. */
  ds: BanSaoLuu[];
}

export const GIU_SO_BAN_MAC_DINH = 30;
export const HAN_CANH_BAO_MS = 2 * NGAY;
/** Phải gõ đúng cụm này trước khi phục hồi. */
export const CUM_TU_PHUC_HOI = 'PHUC HOI';

export const CAU_DANG_SAO_LUU = 'Đang có một lượt sao lưu hoặc phục hồi khác chạy. Chờ xong rồi thử lại.';
export const CAU_MAY_CHU_DANG_TAT = 'Hệ thống đang tắt nên lượt sao lưu đã dừng. Không để lại bản dở.';
export const CAU_DIA_DAY =
  'Ổ đĩa chứa bản sao lưu đã đầy nên lượt này không thành công. Các bản sao lưu cũ còn nguyên. Dọn bớt ổ đĩa rồi sao lưu lại.';
export const CAU_KHONG_GHI_DUOC =
  'Không đọc hoặc ghi được vào thư mục sao lưu, thư mục dữ liệu. Kiểm tra ổ đĩa đã cắm và quyền của thư mục.';
export const CAU_CHUNG_THU_MUC = 'Thư mục sao lưu không được trùng, nằm trong hay chứa kho tệp. Đặt lại THU_MUC_SAO_LUU.';
export const CAU_THU_MUC_LA =
  'Trong thư mục sao lưu hoặc kho tệp có thư mục là liên kết tới nơi khác, hoặc không phải thư mục. Không ghi vào đó.';
export const CAU_CHUA_CO_CSDL = 'Chưa có cơ sở dữ liệu để sao lưu.';
export const CAU_CSDL_HONG = 'Tệp cơ sở dữ liệu bị hỏng nên không sao lưu được. Báo người hỗ trợ ngay.';
export const CAU_CSDL_BAN = 'Cơ sở dữ liệu đang bận. Chờ một phút rồi thử lại.';
export const CAU_TEN_BAN_SAI = 'Tên bản sao lưu chưa đúng. Chỉ nhận tên có trong danh sách, ví dụ nq04-20261230-010000.db.';
export const CAU_KHONG_CO_BAN = 'Không có bản sao lưu này trong thư mục sao lưu.';
export const CAU_BAN_THIEU_THONG_TIN =
  'Bản sao lưu này thiếu tệp thông tin .json đi kèm hoặc tệp đó bị hỏng nên không kiểm được. Chọn bản khác.';
export const CAU_BAN_SAI_BAM = 'Bản sao lưu này đã bị hỏng hoặc bị sửa (mã kiểm không khớp). Chọn bản khác.';
export const CAU_BAN_HONG = 'Bản sao lưu này bị hỏng bên trong, không mở được. Chọn bản khác.';
export const CAU_BAN_MOI_HON =
  'Bản sao lưu này thuộc phiên bản phần mềm mới hơn bản đang cài. Cài đúng bản phần mềm mới rồi phục hồi.';
export const CAU_MAY_CHU_DANG_CHAY =
  'Hệ thống đang chạy nên chưa phục hồi được. Đóng cửa sổ chay.bat rồi chạy lại. Đã đóng mà vẫn thấy câu này thì khởi động lại máy tính (Restart) rồi làm lại.';
export const cauCongDangDung = (cong: number): string =>
  `Cổng ${cong} đang có chương trình chạy, có thể là hệ thống này. Đóng cửa sổ chay.bat rồi chạy lại.`;

const LECH_VN = 7 * GIO;
const MAU_TEN = /^nq04-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})\.db$/;

/** yyyymmdd-hhmmss theo giờ Việt Nam. */
export function dauGiay(d: Date): string {
  const s = new Date(d.getTime() + LECH_VN).toISOString();
  return `${s.slice(0, 10).replaceAll('-', '')}-${s.slice(11, 19).replaceAll(':', '')}`;
}

export const tenBanSaoLuu = (d: Date): string => `nq04-${dauGiay(d)}.db`;
/** Tệp thông tin đi kèm một bản. Chỉ gọi với tên đã qua gioCuaBan(). */
export const tenTepThongTin = (tenBan: string): string => tenBan.replace(/\.db$/, '.json');

/**
 * Giờ chụp ghi trong tên bản; null khi không đúng mẫu tên do dịch vụ đặt. Đây là phép kiểm tên duy nhất:
 * tên đạt thì không thể chứa dấu gạch chéo, "..", ổ đĩa hay ký tự lạ.
 */
export function gioCuaBan(ten: unknown): Date | null {
  const m = typeof ten === 'string' ? MAU_TEN.exec(ten) : null;
  if (!m) return null;
  const ms = Date.parse(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.000Z`);
  if (Number.isNaN(ms)) return null;
  const d = new Date(ms - LECH_VN);
  // Ngày như 30/02 có thể bị dời sang tháng sau: tạo lại tên để so.
  return tenBanSaoLuu(d) === ten ? d : null;
}

/** Số bản giữ lại: số nguyên từ 1; giá trị hỏng thì về mặc định, để không bao giờ xóa nhầm hết. */
export const chuanSoBan = (n: number | undefined): number =>
  Number.isSafeInteger(n) && n! >= 1 ? n! : GIU_SO_BAN_MAC_DINH;

/**
 * Các bản phải bỏ để còn đúng `giu` bản mới nhất. Tên lạ không bao giờ nằm trong kết quả. `vuaTao` luôn được giữ,
 * kể cả khi đồng hồ máy chạy lùi làm nó trông như bản cũ nhất.
 */
export function chonBanPhaiBo(cacTen: readonly string[], giu: number, vuaTao: string): string[] {
  const con = cacTen.filter((t) => t !== vuaTao && gioCuaBan(t) !== null).sort();
  return con.slice(0, Math.max(0, con.length - (chuanSoBan(giu) - 1)));
}

export const banDungDuoc = (b: BanSaoLuu): boolean => b.ketQua !== 'HONG';

/** Bỏ qua bản mang giờ ở tương lai (đồng hồ từng sai), nếu không nó che mất cảnh báo mãi mãi. */
export function banGanNhat(ds: readonly BanSaoLuu[], luc: Date): BanSaoLuu | null {
  let ket: BanSaoLuu | null = null;
  for (const b of ds) {
    if (!banDungDuoc(b) || Date.parse(b.luc) > luc.getTime() + GIO) continue;
    if (ket === null || b.luc > ket.luc) ket = b;
  }
  return ket;
}

export const quaHanSaoLuu = (gan: BanSaoLuu | null, luc: Date): boolean =>
  gan === null || luc.getTime() - Date.parse(gan.luc) > HAN_CANH_BAO_MS;
