/* Đổi "chi tiết" và "đối tượng" của nhật ký thành chữ tiếng Việt (ARCHITECTURE.md mục 6.9).
   Khóa hoặc dạng lạ thì hiện nguyên. */
import { dinhDangNgayGio } from '@app/lib/dinh-dang';
import { hienNgay } from '@/core/ngay';
import type { MucNhatKy } from '@/core/kieu';
import {
  TEN_BIEU_SO_RIENG,
  TEN_DE_NGHI_VIEC,
  TEN_LOAI_DON_VI,
  TEN_QUYEN,
  TEN_TRANG_THAI_TAI_KHOAN,
} from '@/core/nhan';
import { TEN_KET_QUA_BAN, TEN_LY_DO_SAO_LUU } from '@/core/sao-luu';
import { chuDungLuong } from './dung-luong';

const TEN_KHOA: Record<string, string> = {
  lyDo: 'Lý do',
  kichHoatTamKhoa: 'Lần sai này làm tạm khóa',
  daKhoa: 'Lần sai này làm tạm khóa',
  nguon: 'Nơi thực hiện',
  soDonVi: 'Số đơn vị',
  soTaiKhoan: 'Số tài khoản',
  soPhienThuHoi: 'Số phiên bị đăng xuất',
  soPhieu: 'Số phiếu',
  cacTaiKhoan: 'Tài khoản số',
  tenDangNhap: 'Tên đăng nhập',
  hoTen: 'Họ tên',
  quyen: 'Quyền',
  trangThaiTruoc: 'Trạng thái trước đó',
  tenTep: 'Tên tệp',
  maBamTep: 'Mã kiểm tệp',
  soDaTao: 'Số đã tạo',
  soDonViDaXoa: 'Số đơn vị đã xóa',
  soTaiKhoanDaXoa: 'Số tài khoản đã xóa',
  maViec: 'Mã việc',
  maDonVi: 'Đơn vị số',
  tenDonVi: 'Tên đơn vị',
  deNghi: 'Đề nghị',
  soMinhChung: 'Số minh chứng',
  kichThuoc: 'Dung lượng tệp',
  daNhanBanMat: 'Đã nhận bản theo đường văn bản mật',
  camKetKhacNguoiNhap: 'Cam kết không phải người nhập',
  nopSauHan: 'Nộp sau hạn',
  soNhom: 'Số nhóm',
  soNhiemVu: 'Số nhiệm vụ',
  daTaoKy: 'Đã tạo kỳ số liệu nền',
  ky: 'Kỳ',
  hanNop: 'Hạn nộp',
  hanNopCu: 'Hạn nộp trước đó',
  soKyTraVe: 'Số kỳ trả về chưa mở',
  soMuc: 'Số mục',
  soMucTaiSan: 'Số mục dự án, nhà đất đã xóa',
  loaiTep: 'Loại tệp',
  maMuc: 'Mã mục',
  maMucKia: 'Mã mục kia',
  maDonViKia: 'Đơn vị của mục kia số',
  truoc: 'Trước',
  sau: 'Sau',
  maO: 'Mã ô',
  soViecThem: 'Số việc thêm',
  soViecBot: 'Số việc bớt',
  soViecDaKhaiBiBot: 'Số việc đã khai bị bớt',
  soDonViDaKhai: 'Số đơn vị đã khai',
  soDonViCoViec: 'Số đơn vị có việc',
  soDonViCoSo: 'Số đơn vị có số',
  soDonViDaGui: 'Số đơn vị đã gửi báo cáo',
  noiDung: 'Nội dung',
  tenRutGon: 'Tên rút gọn',
  hanNgay: 'Thời hạn',
  thoiHanGhi: 'Thời hạn hiển thị',
  chuKy: 'Chu kỳ',
  canNop: 'Cần nộp',
  batBuocBanPdf: 'Phải có bản PDF',
  chiDanhDauMat: 'Chỉ đánh dấu gửi theo đường văn bản mật',
  tuKy: 'Tính từ kỳ',
  ma: 'Mã ô',
  ten: 'Tên',
  donViTinh: 'Đơn vị tính',
  kieu: 'Kiểu đếm',
  canCu: 'Căn cứ',
  aiBao: 'Ai báo',
  bieuSoRieng: 'Biểu số riêng',
  loai: 'Loại đơn vị',
  mucViecRieng: 'Mục việc riêng',
  anTuLuc: 'Tình trạng',
  'cao.boiSo': 'Cao bất thường: gấp mức giữa (lần)',
  'cao.tyTrong': 'Cao bất thường: tỷ trọng trong tổng',
  'cao.soDonViToiThieu': 'Cao bất thường: số đơn vị tối thiểu có số liệu',
  'cao.giaTriToiThieu': 'Cao bất thường: số tối thiểu được xét',
  'tangGiam.boiSo': 'Tăng giảm: gấp quý trước (lần)',
  'tangGiam.giaTriToiThieu': 'Tăng giảm: số tối thiểu được xét',
  ketQua: 'Kết quả',
  gioChup: 'Giờ chụp',
  lyDoLoi: 'Lý do lỗi',
  soTepThieu: 'Số tệp thiếu',
  soTepKhoHong: 'Số tệp trong kho bị hỏng',
  soTepMoiChep: 'Số tệp mới chép',
  soTepDaThem: 'Số tệp đã thêm lại',
  soBanDaBo: 'Số bản cũ đã bỏ',
};

const TEN_DOI_TUONG: Record<string, string> = { nhiem_vu: 'Nhiệm vụ', chi_tieu: 'Ô số liệu', viec: 'Việc', tep: 'Tệp', so_lieu_nen: 'Số liệu nền', ky: 'Kỳ báo cáo', bao_cao_quy: 'Báo cáo quý', tai_san: 'Mục dự án, nhà đất' };

const LY_DO: Record<string, string> = {
  SAI_MAT_KHAU: 'Sai mật khẩu',
  KHONG_TON_TAI: 'Không có tài khoản này',
  TAM_KHOA: 'Tài khoản đang tạm khóa',
  BI_KHOA: 'Tài khoản đã bị khóa',
  ...TEN_LY_DO_SAO_LUU,
};

const TEN_CHU_KY = { KHONG: 'Không lặp lại', MOI_QUY: 'Mỗi quý', MOI_NAM: 'Mỗi năm' };
const TEN_KIEU = { DEM: 'Đếm', TIEN: 'Tiền' };
const TEN_LOAI_TEP = { bao_cao: 'Báo cáo quý (Word)', nhiem_vu: 'Nhiệm vụ (Excel)', so_lieu: 'Số liệu (Excel)' };
const TEN_KET_QUA = { ...TEN_KET_QUA_BAN, KHONG_THANH_CONG: 'Không thành công' };

function tra(bang: Record<string, string>, chu: string): string {
  return Object.hasOwn(bang, chu) ? (bang[chu] ?? chu) : chu;
}

function chuThuong(v: unknown): string {
  if (typeof v === 'boolean') return v ? 'Có' : 'Không';
  if (Array.isArray(v)) return v.map(chuThuong).join(', ');
  if (v === null) return '–';
  return typeof v === 'object' ? JSON.stringify(v) : String(v);
}

function chuGiaTri(khoa: string, v: unknown): string {
  if (khoa === 'anTuLuc') return typeof v === 'string' ? `Đã ẩn từ ${dinhDangNgayGio(v)}` : 'Đang dùng';
  if (v === null || v === '' || (Array.isArray(v) && v.length === 0)) return 'Không có';
  const chu = chuThuong(v);
  let giaTri = chu;
  if (khoa === 'lyDo') giaTri = tra(LY_DO, chu);
  else if (khoa === 'quyen') giaTri = tra(TEN_QUYEN, chu);
  else if (khoa === 'trangThaiTruoc') giaTri = tra(TEN_TRANG_THAI_TAI_KHOAN, chu);
  else if (khoa === 'maBamTep') giaTri = chu.slice(0, 12);
  else if (khoa === 'deNghi') giaTri = tra(TEN_DE_NGHI_VIEC, chu);
  else if (khoa === 'hanNop' || khoa === 'hanNopCu' || khoa === 'hanNgay') giaTri = hienNgay(chu);
  else if (khoa === 'gioChup') giaTri = dinhDangNgayGio(chu);
  else if (khoa === 'chuKy') giaTri = tra(TEN_CHU_KY, chu);
  else if (khoa === 'kieu') giaTri = tra(TEN_KIEU, chu);
  else if (khoa === 'loaiTep') giaTri = tra(TEN_LOAI_TEP, chu);
  else if (khoa === 'ketQua') giaTri = tra(TEN_KET_QUA, chu);
  else if (khoa === 'loai') giaTri = tra(TEN_LOAI_DON_VI, chu);
  else if (khoa === 'bieuSoRieng') giaTri = tra(TEN_BIEU_SO_RIENG, chu);
  else if (khoa === 'cao.tyTrong' && typeof v === 'number') giaTri = `${Math.round(v * 100)}%`;
  else if (khoa === 'kichThuoc' && typeof v === 'number') giaTri = chuDungLuong(v);
  return giaTri;
}

function mucChiTiet(khoa: string, v: unknown): string {
  if (khoa === 'nguon' && v === 'may_chu') return 'Thực hiện trên máy chủ';
  return `${tra(TEN_KHOA, khoa)}: ${chuGiaTri(khoa, v)}`;
}

/** Phần chi tiết thường; `truoc`, `sau` hiện riêng theo từng trường. */
export function chuChiTiet(chiTiet: MucNhatKy['chiTiet']): string {
  return (
    Object.entries(chiTiet ?? {})
      // Dòng thêm ô ghi mã hai lần (`maO` và `ma`): chỉ hiện một.
      .filter(([k, v]) => k !== 'truoc' && k !== 'sau' && !(k === 'ma' && v === chiTiet?.maO))
      .map(([k, v]) => mucChiTiet(k, v))
      .join('; ') || '–'
  );
}

/** Đối tượng lồng (ngưỡng) thành khóa có dấu chấm. */
function trai(v: unknown, dau = ''): Record<string, unknown> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return dau ? { [dau]: v } : {};
  return Object.assign({}, ...Object.entries(v).map(([k, x]) => trai(x, dau ? `${dau}.${k}` : k))) as Record<string, unknown>;
}

export interface TruongDoi {
  khoa: string;
  nhan: string;
  truoc: string;
  sau: string;
}

/** Các trường có đổi giữa `truoc` và `sau`. */
export function truongDoi(chiTiet: MucNhatKy['chiTiet']): TruongDoi[] {
  const truoc = trai(chiTiet?.truoc);
  const sau = trai(chiTiet?.sau);
  return Object.keys({ ...truoc, ...sau })
    .filter((k) => JSON.stringify(truoc[k]) !== JSON.stringify(sau[k]))
    .map((k) => ({
      khoa: k,
      nhan: tra(TEN_KHOA, k),
      truoc: chuGiaTri(k, truoc[k] ?? null),
      sau: chuGiaTri(k, sau[k] ?? null),
    }));
}

/** Chi tiết có mã (việc, ô) hoặc tên đơn vị thì dùng chữ đó thay cho số nội bộ. */
function tenTheoChiTiet(doiTuong: string, chiTiet: MucNhatKy['chiTiet']): string | null {
  const [loai] = doiTuong.split(':');
  const chu = (khoa: string): string | null => {
    const v = chiTiet?.[khoa];
    return typeof v === 'string' && v !== '' ? v : null;
  };
  if (loai === 'nhiem_vu' || loai === 'viec') return chu('maViec') && `Việc ${chu('maViec')}`;
  if (loai === 'chi_tieu') return chu('maO') && `Ô ${chu('maO')}`;
  if (loai === 'don_vi') return chu('tenDonVi');
  return null;
}

export function chuDoiTuong(doiTuong: string | null, chiTiet: MucNhatKy['chiTiet'] = null): string {
  if (!doiTuong) return '–';
  const ten = tenTheoChiTiet(doiTuong, chiTiet);
  if (ten) return ten;
  const so = /^(tai_khoan|don_vi):(\d+)$/.exec(doiTuong);
  if (so) return `${so[1] === 'tai_khoan' ? 'Tài khoản' : 'Đơn vị'} số ${so[2]}`;
  if (doiTuong === 'cau_hinh:nguong') return 'Ngưỡng cảnh báo';
  if (doiTuong.startsWith('sao_luu:')) return 'Bản sao lưu';
  const khac = /^(nhiem_vu|chi_tieu|viec|tep|so_lieu_nen|ky|bao_cao_quy|tai_san):(\d+)$/.exec(doiTuong);
  if (khac) return `${tra(TEN_DOI_TUONG, khac[1] ?? '')} số ${khac[2]}`;
  const lo = /^lo_nhap:(.+)$/.exec(doiTuong);
  if (lo?.[1]) return `Lượt nhập ${lo[1].slice(0, 8)}`;
  return doiTuong;
}
