// Ma trận quyền hạn đợt 1 (ARCHITECTURE.md mục 4). Thuần, trình duyệt dùng được.
import type { Quyen } from './kieu';

export const CAC_QUYEN_HAN = [
  'don_vi.xem_cua_minh',
  'don_vi.xem_tat_ca',
  'tai_khoan.quan_ly',
  'nhap_danh_sach.thuc_hien',
  'nhat_ky.xem',
  'du_lieu_mau.xoa',
] as const;
export type QuyenHan = (typeof CAC_QUYEN_HAN)[number];

const MA_TRAN: Readonly<Record<Quyen, ReadonlySet<QuyenHan>>> = {
  DON_VI: new Set<QuyenHan>(['don_vi.xem_cua_minh']),
  THAM_DINH: new Set<QuyenHan>(['don_vi.xem_tat_ca']),
  LANH_DAO: new Set<QuyenHan>(['don_vi.xem_tat_ca']),
  QUAN_TRI: new Set<QuyenHan>([
    'don_vi.xem_tat_ca',
    'tai_khoan.quan_ly',
    'nhap_danh_sach.thuc_hien',
    'nhat_ky.xem',
    'du_lieu_mau.xoa',
  ]),
};

const TRANG_DAU: Readonly<Record<Quyen, string>> = {
  DON_VI: '/viec-cua-don-vi',
  THAM_DINH: '/tong-quan',
  LANH_DAO: '/tong-quan',
  QUAN_TRI: '/quan-tri',
};

/** Quyền lạ → false (đóng mặc định). */
export function coQuyen(quyen: Quyen, quyenHan: QuyenHan): boolean {
  return MA_TRAN[quyen]?.has(quyenHan) ?? false;
}

/** true khi có ÍT NHẤT MỘT quyền hạn trong danh sách. */
export function coMotTrongCacQuyen(quyen: Quyen, quyenHan: readonly QuyenHan[]): boolean {
  return quyenHan.some((q) => coQuyen(quyen, q));
}

/** Các quyền hạn của một quyền, theo thứ tự cố định. */
export function quyenHanCua(quyen: Quyen): QuyenHan[] {
  return CAC_QUYEN_HAN.filter((q) => coQuyen(quyen, q));
}

/** Trang mở ra sau khi đăng nhập. */
export function trangDauCua(quyen: Quyen): string {
  return TRANG_DAU[quyen] ?? '/';
}
