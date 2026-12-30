// Quy tắc của việc có thời hạn, minh chứng và điều kiện gửi số liệu nền (ARCHITECTURE.md mục 17.3.1 đến 17.3.6).
// Hàm thuần: máy chủ dùng để quyết định, trình duyệt dùng để báo trước.
import { chuanHoaDoanVan, chuanHoaTen } from './chuan-hoa';
import type { ValidationIssue } from './errors';
import type {
  DeNghiViec,
  DieuKienThieu,
  LoaiMinhChung,
  LoaiTaiSan,
  Ngay,
  NhiemVu,
  NhomHienThi,
  NhomNhiemVu,
  TinhTrangViec,
  TrangThaiViec,
} from './kieu';
import { CAU_NGAY_SAI, laNgay } from './ngay';
import { hienSo } from './so';

export const DOAN_VAN_TOI_DA = 1000;
export const SO_MINH_CHUNG_TOI_DA = 10;
export const SO_VAN_BAN_TOI_DA = 50;
export const TRICH_YEU_TOI_DA = 300;

export const CAU_THIEU_BAN_KE_HOACH =
  "Chưa có bản PDF của kế hoạch nên chưa gửi xác nhận được. Tải bản PDF lên, hoặc đánh dấu 'Gửi theo đường văn bản mật' nếu kế hoạch là văn bản mật.";
export const CAU_HAI_NGUOI =
  'Báo cáo của chính Ban Nội chính: người nhập và người xác nhận phải là hai cán bộ khác nhau.';
export const CAU_XAC_NHAN_THIEU_MINH_CHUNG =
  'Việc này chưa có minh chứng nên chưa xác nhận hoàn thành được. Trả lại để đơn vị bổ sung.';
export const CAU_CHUA_NHAN_BAN_MAT =
  "Văn bản gửi theo đường văn bản mật: đánh dấu 'Đã nhận bản theo đường văn bản mật' rồi mới xác nhận.";

// ---------- Việc nào của đơn vị nào (17.3.1) ----------

type CoNhom = Pick<NhomNhiemVu, 'muc' | 'laViecChung' | 'mienViecChung' | 'laCuaBan'>;

const laNhomRieng = (n: CoNhom, mucViecRieng: readonly string[]): boolean =>
  !n.laViecChung && mucViecRieng.includes(n.muc);

export function phanLoaiDonVi(
  mucViecRieng: readonly string[],
  nhom: readonly CoNhom[],
): { nhapSo: boolean; laDonViCuaBan: boolean } {
  const rieng = nhom.filter((n) => laNhomRieng(n, mucViecRieng));
  return { nhapSo: !rieng.some((n) => n.mienViecChung), laDonViCuaBan: rieng.some((n) => n.laCuaBan) };
}

/** Mọi việc của đơn vị, theo thứ tự danh mục. `nhom` là danh mục đã bỏ việc ẩn. */
export function viecCuaDonVi<T>(
  mucViecRieng: readonly string[],
  nhom: readonly (CoNhom & { nhiemVu: readonly T[] })[],
): T[] {
  const { nhapSo } = phanLoaiDonVi(mucViecRieng, nhom);
  return nhom.filter((n) => (n.laViecChung ? nhapSo : laNhomRieng(n, mucViecRieng))).flatMap((n) => n.nhiemVu);
}

// ---------- Tình trạng (17.3.2) ----------

type NhiemVuXet = Pick<NhiemVu, 'hanNgay' | 'batBuocBanPdf' | 'chiDanhDauMat'>;
export interface MinhChungXet {
  loai: LoaiMinhChung;
  coTep: boolean;
}
/** Phần của bản ghi việc mà quy tắc cần; null là đơn vị chưa khai. */
export interface ViecXet {
  trangThai: TrangThaiViec;
  deNghi: DeNghiViec | null;
  ngayXongThucTe: Ngay | null;
  lyDoCham: string | null;
  ngayDuKien: Ngay | null;
  yKienTraLai: string | null;
  minhChung: readonly MinhChungXet[];
}

/** Hết ngày thời hạn mới là quá hạn: đúng ngày thời hạn vẫn còn hạn. */
export const daQuaHan = (hanNgay: Ngay | null, homNay: Ngay): boolean => hanNgay !== null && homNay > hanNgay;

const coTep = (ds: readonly MinhChungXet[]): boolean => ds.some((m) => m.coTep);
const coMat = (ds: readonly MinhChungXet[]): boolean => ds.some((m) => m.loai === 'VAN_BAN_MAT');

export function tinhTrangViec(nhiemVu: NhiemVuXet, viec: ViecXet | null, homNay: Ngay): TinhTrangViec {
  if (!viec) return 'CHUA_CO_SO_LIEU';
  const { trangThai, minhChung } = viec;
  if (trangThai === 'HOAN_THANH') {
    return daQuaHan(nhiemVu.hanNgay, viec.ngayXongThucTe ?? '') ? 'HOAN_THANH_CHAM' : 'HOAN_THANH_DUNG_HAN';
  }
  if (trangThai === 'KHONG_PHAT_SINH' || trangThai === 'CHO_XAC_NHAN') return trangThai;
  // Đứng trước "Quá hạn": đặc tả đòi đếm riêng, không gộp.
  const coVanBan = minhChung.some((m) => m.loai === 'VAN_BAN');
  if (nhiemVu.batBuocBanPdf && coVanBan && !coTep(minhChung) && !coMat(minhChung)) return 'THIEU_BAN_KE_HOACH';
  return daQuaHan(nhiemVu.hanNgay, homNay) ? 'QUA_HAN' : 'CON_HAN';
}

export const CAC_NHOM_DEM = [
  'HOAN_THANH',
  'DANG_LAM_CON_HAN',
  'QUA_HAN',
  'CHUA_CO_SO_LIEU',
  'THIEU_BAN_KE_HOACH',
  'CHO_XAC_NHAN',
  'KHONG_PHAT_SINH',
] as const;
/** Năm nhóm của đặc tả 5.3, và hai tình trạng cuối đếm riêng. */
export type NhomDem = (typeof CAC_NHOM_DEM)[number];

export function nhomDem(t: TinhTrangViec): NhomDem {
  if (t === 'HOAN_THANH_DUNG_HAN' || t === 'HOAN_THANH_CHAM') return 'HOAN_THANH';
  return t === 'CON_HAN' ? 'DANG_LAM_CON_HAN' : t;
}

function nhomHienThi(t: TinhTrangViec, quaHan: boolean, biTraLai: boolean): NhomHienThi {
  if (biTraLai || t === 'QUA_HAN' || t === 'THIEU_BAN_KE_HOACH' || (t === 'CHUA_CO_SO_LIEU' && quaHan)) {
    return 'CAN_XU_LY';
  }
  const xong = t === 'HOAN_THANH_DUNG_HAN' || t === 'HOAN_THANH_CHAM' || t === 'KHONG_PHAT_SINH';
  return xong ? 'DA_HOAN_THANH' : 'CO_THOI_HAN';
}

export interface KetQuaXetViec {
  tinhTrang: TinhTrangViec;
  nhomHienThi: NhomHienThi;
  daQuaHan: boolean;
  thieuMinhChung: boolean;
  biTraLai: boolean;
}

/** Tình trạng và mọi dấu hiệu kèm theo, tính một lần cho một ngày. */
export function xetViec(nhiemVu: NhiemVuXet, viec: ViecXet | null, homNay: Ngay): KetQuaXetViec {
  const tinhTrang = tinhTrangViec(nhiemVu, viec, homNay);
  const quaHan = daQuaHan(nhiemVu.hanNgay, homNay);
  const biTraLai = viec !== null && viec.yKienTraLai !== null;
  return {
    tinhTrang,
    nhomHienThi: nhomHienThi(tinhTrang, quaHan, biTraLai),
    daQuaHan: quaHan,
    thieuMinhChung: tinhTrang === 'CHO_XAC_NHAN' && viec?.deNghi === 'HOAN_THANH' && viec.minhChung.length === 0,
    biTraLai,
  };
}

/** Đơn vị chỉ sửa được khi chưa khai, "Chưa làm" hoặc "Đang làm". */
export const duocSuaViec = (trangThai: TrangThaiViec | null): boolean =>
  trangThai === null || trangThai === 'CHUA_LAM' || trangThai === 'DANG_LAM';

// ---------- Kiểm nội dung đơn vị gửi lên (17.3.3) ----------

/** Kết quả kiểm: hoặc các lỗi theo trường, hoặc giá trị đã chuẩn hóa. */
export type KetQuaKiem<T> = { loi: ValidationIssue[]; giaTri: null } | { loi: []; giaTri: T };

const ketQua = <T>(loi: ValidationIssue[], giaTri: T): KetQuaKiem<T> =>
  loi.length > 0 ? { loi, giaTri: null } : { loi: [], giaTri };

/** Đoạn văn sau chuẩn hóa; chuỗi rỗng thành null. */
export const gonDoanVan = (s: string | null | undefined): string | null => chuanHoaDoanVan(s ?? '') || null;

/** Lỗi của một đoạn văn đã qua gonDoanVan(); `cauThieu` khác null nghĩa là bắt buộc. */
function loiDoanVan(path: string, s: string | null, cauThieu: string | null, toiDa = DOAN_VAN_TOI_DA): ValidationIssue[] {
  if (s === null) return cauThieu === null ? [] : [{ path, message: cauThieu }];
  return s.length > toiDa ? [{ path, message: `Chỉ viết tối đa ${hienSo(toiDa)} ký tự.` }] : [];
}

/** Đoạn văn bắt buộc: ý kiến trả lại, lý do hủy xác nhận, lý do không phát sinh. */
export function kiemDoanVan(path: string, s: string | null | undefined, cauThieu: string): KetQuaKiem<string> {
  const gon = gonDoanVan(s);
  return ketQua(loiDoanVan(path, gon, cauThieu), gon ?? '');
}

export interface NoiDungLuu {
  trangThai: 'CHUA_LAM' | 'DANG_LAM';
  lyDoCham: string | null;
  ngayDuKien: Ngay | null;
}

export function kiemLuuTinhTrang(vao: NoiDungLuu, hanNgay: Ngay | null, homNay: Ngay): KetQuaKiem<NoiDungLuu> {
  const quaHan = daQuaHan(hanNgay, homNay);
  const lyDoCham = gonDoanVan(vao.lyDoCham);
  const { ngayDuKien } = vao;
  const loi = loiDoanVan('lyDoCham', lyDoCham, quaHan ? 'Việc đã quá hạn: ghi lý do chậm.' : null);
  if (ngayDuKien === null) {
    if (quaHan) loi.push({ path: 'ngayDuKien', message: 'Việc đã quá hạn: ghi ngày dự kiến hoàn thành.' });
  } else if (!laNgay(ngayDuKien)) loi.push({ path: 'ngayDuKien', message: CAU_NGAY_SAI });
  else if (ngayDuKien < homNay) {
    loi.push({ path: 'ngayDuKien', message: 'Ngày dự kiến hoàn thành phải từ hôm nay trở đi.' });
  }
  return ketQua(loi, { trangThai: vao.trangThai, lyDoCham, ngayDuKien });
}

export interface NoiDungHoanThanh {
  ngayXongThucTe: Ngay;
  lyDoCham: string | null;
}

export function kiemGuiHoanThanh(
  vao: { ngayXongThucTe: Ngay | null; lyDoCham: string | null },
  hanNgay: Ngay | null,
  homNay: Ngay,
): KetQuaKiem<NoiDungHoanThanh> {
  const ngay = vao.ngayXongThucTe;
  const lyDoCham = gonDoanVan(vao.lyDoCham);
  const loi: ValidationIssue[] = [];
  if (!ngay) loi.push({ path: 'ngayXongThucTe', message: 'Ghi ngày xong thực tế.' });
  else if (!laNgay(ngay)) loi.push({ path: 'ngayXongThucTe', message: CAU_NGAY_SAI });
  else if (ngay > homNay) loi.push({ path: 'ngayXongThucTe', message: 'Ngày xong thực tế không được sau hôm nay.' });
  const cham = loi.length === 0 && daQuaHan(hanNgay, ngay!);
  loi.push(...loiDoanVan('lyDoCham', lyDoCham, cham ? 'Việc xong sau thời hạn: ghi lý do chậm.' : null));
  return ketQua(loi, { ngayXongThucTe: ngay ?? '', lyDoCham });
}

/** Việc phải có bản PDF: có tệp, hoặc có dấu gửi theo đường văn bản mật. */
export const duBanKeHoach = (nhiemVu: NhiemVuXet, minhChung: readonly MinhChungXet[]): boolean =>
  !nhiemVu.batBuocBanPdf || coTep(minhChung) || coMat(minhChung);

/**
 * Xác nhận hoàn thành việc này có phải kèm dấu "Đã nhận bản theo đường văn bản mật" không: việc phải có bản PDF mà
 * không có tệp, hoặc mọi minh chứng chỉ là dấu mật, tức không có số, ngày hay tệp nào để đối chiếu.
 */
export const canNhanBanMat = (nhiemVu: NhiemVuXet, minhChung: readonly MinhChungXet[]): boolean =>
  (nhiemVu.batBuocBanPdf && !coTep(minhChung)) ||
  (minhChung.length > 0 && minhChung.every((m) => m.loai === 'VAN_BAN_MAT'));

// ---------- Minh chứng (17.3.4) ----------

/** Câu từ chối khi không thêm được minh chứng loại này; null khi thêm được. */
export function loiThemMinhChung(
  nhiemVu: NhiemVuXet,
  loai: LoaiMinhChung,
  daCo: readonly Pick<MinhChungXet, 'loai'>[],
): string | null {
  if (nhiemVu.chiDanhDauMat && loai !== 'VAN_BAN_MAT') {
    return "Việc này chỉ báo tình trạng, không tải văn bản. Dùng dấu 'Gửi theo đường văn bản mật'.";
  }
  if (loai === 'VAN_BAN_MAT' && daCo.some((m) => m.loai === 'VAN_BAN_MAT')) {
    return "Việc này đã có dấu 'Gửi theo đường văn bản mật'.";
  }
  if (daCo.length >= SO_MINH_CHUNG_TOI_DA) return `Mỗi việc chỉ ghi tối đa ${SO_MINH_CHUNG_TOI_DA} minh chứng.`;
  return null;
}

export interface NoiDungVanBan {
  soVanBan: string;
  ngayVanBan: Ngay;
  trichYeu: string | null;
}

export function kiemVanBan(
  vao: { soVanBan: string; ngayVanBan: Ngay; trichYeu: string | null },
  homNay: Ngay,
): KetQuaKiem<NoiDungVanBan> {
  // Số văn bản là một dòng: gộp mọi khoảng trắng.
  const soVanBan = chuanHoaTen(chuanHoaDoanVan(vao.soVanBan));
  const trichYeu = gonDoanVan(vao.trichYeu);
  const loi = loiDoanVan('soVanBan', soVanBan || null, 'Ghi số văn bản.', SO_VAN_BAN_TOI_DA);
  if (!laNgay(vao.ngayVanBan)) loi.push({ path: 'ngayVanBan', message: CAU_NGAY_SAI });
  else if (vao.ngayVanBan > homNay) loi.push({ path: 'ngayVanBan', message: 'Ngày văn bản không được sau hôm nay.' });
  loi.push(...loiDoanVan('trichYeu', trichYeu, null, TRICH_YEU_TOI_DA));
  return ketQua(loi, { soVanBan, ngayVanBan: vao.ngayVanBan, trichYeu });
}

// ---------- Điều kiện gửi số liệu nền (17.3.6) ----------

export interface SoLieuNenXet {
  nam: number;
  nhapSo: boolean;
  viec: readonly { ma: string; trangThai: TrangThaiViec | null; daQuaHan: boolean; lyDoCham: string | null; ngayDuKien: Ngay | null }[];
  conPhaiThuHoiNghin: number | null;
  donTon: number | null;
  /** Loại chưa có mục nào và cũng chưa đánh dấu "Đơn vị không có" (mục 19.3.5). */
  taiSanChuaKhai: readonly LoaiTaiSan[];
}

const CAU_CHUA_KHAI_TAI_SAN: Readonly<Record<LoaiTaiSan, string>> = {
  NHA_DAT: 'Chưa khai nhà, đất dôi dư: thêm mục hoặc đánh dấu Đơn vị không có.',
  DU_AN: 'Chưa khai dự án, công trình tồn đọng: thêm mục hoặc đánh dấu Đơn vị không có.',
};

/** Mảng rỗng là gửi được. */
export function dieuKienGuiSoLieuNen(x: SoLieuNenXet): DieuKienThieu[] {
  const thieu: DieuKienThieu[] = [];
  const themViec = (ma: string, ds: SoLieuNenXet['viec'], cau: string): void => {
    if (ds.length > 0) thieu.push({ ma, thongBao: `Còn ${ds.length} việc ${cau}: ${ds.map((v) => v.ma).join(', ')}.` });
  };
  themViec('VIEC_CHUA_KHAI', x.viec.filter((v) => v.trangThai === null), `năm ${x.nam} chưa khai tình trạng`);
  // Xét theo ngày, không theo nhãn: việc đang hiện "Thiếu bản kế hoạch" cũng phải có lý do.
  themViec(
    'VIEC_THIEU_LY_DO_CHAM',
    x.viec.filter((v) => v.trangThai !== null && duocSuaViec(v.trangThai) && v.daQuaHan && !(v.lyDoCham && v.ngayDuKien)),
    'đã quá hạn chưa ghi lý do chậm và ngày dự kiến hoàn thành',
  );
  if (x.nhapSo && x.conPhaiThuHoiNghin === null) {
    thieu.push({ ma: 'THIEU_SO_TIEN', thongBao: 'Chưa nhập số tiền còn phải thu hồi. Không còn khoản nào thì nhập 0.' });
  }
  if (x.nhapSo && x.donTon === null) {
    thieu.push({ ma: 'THIEU_DON_TON', thongBao: 'Chưa nhập số đơn còn tồn. Không còn đơn nào thì nhập 0.' });
  }
  for (const l of x.taiSanChuaKhai) thieu.push({ ma: `CHUA_KHAI_${l}`, thongBao: CAU_CHUA_KHAI_TAI_SAN[l] });
  return thieu;
}
