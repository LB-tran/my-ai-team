/* Đổi "chi tiết" và "đối tượng" của nhật ký thành chữ tiếng Việt (ARCHITECTURE.md mục 6.9).
   Khóa hoặc dạng lạ thì hiện nguyên. */
import type { MucNhatKy } from '@/core/kieu';
import { TEN_QUYEN, TEN_TRANG_THAI_TAI_KHOAN } from '@/core/nhan';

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
};

const LY_DO: Record<string, string> = {
  SAI_MAT_KHAU: 'Sai mật khẩu',
  KHONG_TON_TAI: 'Không có tài khoản này',
  TAM_KHOA: 'Tài khoản đang tạm khóa',
  BI_KHOA: 'Tài khoản đã bị khóa',
};

function tra(bang: Record<string, string>, chu: string): string {
  return Object.hasOwn(bang, chu) ? (bang[chu] ?? chu) : chu;
}

function chuThuong(v: unknown): string {
  if (typeof v === 'boolean') return v ? 'Có' : 'Không';
  if (Array.isArray(v)) return v.map(chuThuong).join(', ');
  if (v === null) return '–';
  return typeof v === 'object' ? JSON.stringify(v) : String(v);
}

function mucChiTiet(khoa: string, v: unknown): string {
  const chu = chuThuong(v);
  if (khoa === 'nguon' && chu === 'may_chu') return 'Thực hiện trên máy chủ';
  let giaTri = chu;
  if (khoa === 'lyDo') giaTri = tra(LY_DO, chu);
  else if (khoa === 'quyen') giaTri = tra(TEN_QUYEN, chu);
  else if (khoa === 'trangThaiTruoc') giaTri = tra(TEN_TRANG_THAI_TAI_KHOAN, chu);
  else if (khoa === 'maBamTep') giaTri = chu.slice(0, 12);
  return `${tra(TEN_KHOA, khoa)}: ${giaTri}`;
}

export function chuChiTiet(chiTiet: MucNhatKy['chiTiet']): string {
  return Object.entries(chiTiet ?? {}).map(([k, v]) => mucChiTiet(k, v)).join('; ') || '–';
}

export function chuDoiTuong(doiTuong: string | null): string {
  if (!doiTuong) return '–';
  const so = /^(tai_khoan|don_vi):(\d+)$/.exec(doiTuong);
  if (so) return `${so[1] === 'tai_khoan' ? 'Tài khoản' : 'Đơn vị'} số ${so[2]}`;
  const lo = /^lo_nhap:(.+)$/.exec(doiTuong);
  if (lo?.[1]) return `Lượt nhập ${lo[1].slice(0, 8)}`;
  return doiTuong;
}
