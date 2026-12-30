// Chuẩn hóa chữ (ARCHITECTURE.md mục 6.1).

export const MAU_TEN_DANG_NHAP = /^[a-z0-9][a-z0-9._-]{2,49}$/;
export const TEN_DANG_NHAP_TOI_DA = 50;
export const TEN_DON_VI_TOI_DA = 200;
export const HO_TEN_TOI_DA = 100;

export const CAU_TEN_DANG_NHAP_KHONG_HOP_LE =
  'Tên đăng nhập phải viết liền, không dấu, dài 3 đến 50 ký tự, chỉ gồm chữ, số, dấu chấm, gạch dưới, gạch ngang và bắt đầu bằng chữ hoặc số.';

// Ký tự định dạng không nhìn thấy (đảo chiều chữ, khoảng trắng không độ rộng...): làm chữ hiện ra khác nội dung thật, hoặc hai
// tên giống hệt nhau thành khác nhau. Bỏ TRƯỚC khi ghép NFC, vì nó có thể nằm giữa chữ cái và dấu.
const boVoHinh = (s: string): string => s.replace(/\p{Cf}/gu, '');

/** NFC, bỏ ký tự vô hình, bỏ khoảng trắng hai đầu, gộp khoảng trắng liền nhau. Dùng cho tên đơn vị, họ tên. */
export function chuanHoaTen(s: string): string {
  return boVoHinh(s).normalize('NFC').replace(/\s+/gu, ' ').trim();
}

/** Đoạn văn người dùng viết (lý do, ý kiến, trích yếu): giữ xuống dòng, bỏ ký tự điều khiển khác và ký tự vô hình. */
export function chuanHoaDoanVan(s: string): string {
  return boVoHinh(s)
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{Cc}\n\t]/gu, '')
    .trim();
}

/** Chữ thường, bỏ dấu, đ → d. Dùng để tìm kiếm. */
export function boDau(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\p{M}\p{Cf}]/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd');
}

// Vần oa, oe, uy đứng cuối tiếng, thanh nằm ở chữ sau ("hoà"). Còn chữ hay dấu theo sau ("hoàn", "hoằng") thì không khớp.
const THANH_O_CHU_SAU = /(?:(o)([ae])|(u)(y))([\u0300\u0301\u0303\u0309\u0323])(?![\p{L}\p{M}])/gu;

/**
 * Khóa so trùng tên đơn vị: không phân biệt hoa thường nhưng GIỮ dấu, vì hai đơn vị có thật có thể chỉ khác dấu.
 * Riêng hai kiểu đặt dấu thanh ("hoà" và "hòa", "thuỷ" và "thủy") là một chữ nên quy về một dạng.
 */
export function khoaTen(s: string): string {
  return chuanHoaTen(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(THANH_O_CHU_SAU, (_m, o = '', ae = '', u = '', y = '', thanh: string) => `${o}${u}${thanh}${ae}${y}`)
    .normalize('NFC');
}

export function chuanHoaTenDangNhap(s: string): string {
  return s.normalize('NFC').trim().toLowerCase();
}

/** Nhận chuỗi ĐÃ qua chuanHoaTenDangNhap. */
export function laTenDangNhapHopLe(s: string): boolean {
  return MAU_TEN_DANG_NHAP.test(s);
}

/** Tên đăng nhập gốc từ tên đơn vị, chưa xét trùng. null khi còn dưới 3 ký tự. */
export function taoTenDangNhapTuTen(tenDonVi: string): string | null {
  const s = boDau(tenDonVi).replace(/[^a-z0-9]/g, '').slice(0, TEN_DANG_NHAP_TOI_DA);
  return s.length < 3 ? null : s;
}
