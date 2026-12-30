// Ai đang thao tác. Tách khỏi middleware để service không phụ thuộc Express.
import { forbidden } from '@/core/errors';
import type { Quyen, Toi } from '@/core/kieu';
import { coQuyen } from '@/core/permissions';
import type { QuyenHan } from '@/core/permissions';
import type { Env } from '@/models/env';

/** Phần cấu hình mà auth và các service cần (kể cả kho tệp); truyền thẳng `env` vào được. */
export type CauHinhXacThuc = Pick<
  Env,
  | 'SESSION_IDLE_MINUTES'
  | 'SESSION_ABSOLUTE_HOURS'
  | 'LOGIN_MAX_FAILURES'
  | 'LOGIN_LOCK_MINUTES'
  | 'COOKIE_SECURE'
  | 'ALLOWED_HOSTS'
  | 'THU_MUC_TEP'
  | 'TEP_MOI_DON_VI_MB'
  | 'TEP_TONG_GB'
  | 'NGAY_GIA_LAP'
> &
  /** Không có là tắt: các lệnh trên máy chủ và test không cần khai. */
  Partial<Pick<Env, 'CHAY_TREN_INTERNET'>> & {
    /** Không có thì dùng mặc định của tep-service. */
    TEP_TAI_CUNG_LUC?: number;
  };

/** Lấy từ CSDL ở mỗi yêu cầu, không bao giờ từ dữ liệu trình duyệt gửi lên. */
export interface NguoiThucHien {
  taiKhoanId: number;
  tenDangNhap: string;
  quyen: Quyen;
  donViId: number | null;
  ip: string | null;
}

/** Giá trị của `req.auth`. */
export interface NguCanhXacThuc {
  toi: Toi;
  nguoi: NguoiThucHien;
  phienId: string;
  csrfToken: string;
}

export function chuanHoaIp(ip: string | null | undefined): string | null {
  return ip ? ip.slice(0, 64) : null;
}

/** Kiểm lại quyền hạn ở tầng service, phòng khi một route quên gắn middleware. */
export function doiHoiQuyen(nguoi: NguoiThucHien, quyenHan: QuyenHan): void {
  if (!coQuyen(nguoi.quyen, quyenHan)) throw forbidden();
}
