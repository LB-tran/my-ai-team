// Ma trận quyền hạn (ARCHITECTURE.md mục 4, 17.4, 18.4, 19.4, 21.1). Thuần, trình duyệt dùng được.
import type { Quyen } from './kieu';

export const CAC_QUYEN_HAN = [
  'don_vi.xem_cua_minh',
  'don_vi.xem_tat_ca',
  'tai_khoan.quan_ly',
  'nhap_danh_sach.thuc_hien',
  'nhat_ky.xem',
  'du_lieu_mau.xoa',
  'viec.cua_minh',
  'tai_san.cua_minh',
  'du_lieu.xem_tat_ca',
  'tham_dinh.thuc_hien',
  'danh_muc.xem',
  'ky.xem',
  'ky.quan_ly',
  'danh_muc.sua',
  'sao_luu.thuc_hien',
] as const;
export type QuyenHan = (typeof CAC_QUYEN_HAN)[number];

const MA_TRAN: Readonly<Record<Quyen, ReadonlySet<QuyenHan>>> = {
  DON_VI: new Set<QuyenHan>(['don_vi.xem_cua_minh', 'viec.cua_minh', 'tai_san.cua_minh', 'ky.xem']),
  THAM_DINH: new Set<QuyenHan>(['don_vi.xem_tat_ca', 'du_lieu.xem_tat_ca', 'tham_dinh.thuc_hien', 'danh_muc.xem', 'ky.xem']),
  LANH_DAO: new Set<QuyenHan>(['don_vi.xem_tat_ca', 'du_lieu.xem_tat_ca', 'danh_muc.xem', 'ky.xem']),
  // Cố ý không có du_lieu.xem_tat_ca: quản trị không xem số liệu, minh chứng, tệp của đơn vị.
  QUAN_TRI: new Set<QuyenHan>([
    'don_vi.xem_tat_ca',
    'tai_khoan.quan_ly',
    'nhap_danh_sach.thuc_hien',
    'nhat_ky.xem',
    'du_lieu_mau.xoa',
    'danh_muc.xem',
    'ky.xem',
    'ky.quan_ly',
    'danh_muc.sua',
    'sao_luu.thuc_hien',
  ]),
};

const TRANG_DAU: Readonly<Record<Quyen, string>> = {
  DON_VI: '/viec-cua-don-vi',
  THAM_DINH: '/tong-quan',
  LANH_DAO: '/tong-quan',
  QUAN_TRI: '/quan-tri',
};

// Tra bảng bằng hasOwn: tên như `constructor`, `__proto__` không được lấy phải thuộc tính thừa kế.

/** Quyền lạ → false (đóng mặc định). */
export function coQuyen(quyen: Quyen, quyenHan: QuyenHan): boolean {
  return Object.hasOwn(MA_TRAN, quyen) && MA_TRAN[quyen].has(quyenHan);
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
  return Object.hasOwn(TRANG_DAU, quyen) ? TRANG_DAU[quyen] : '/';
}
