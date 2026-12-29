export const KICH_THUOC_TOI_DA = 2 * 1024 * 1024;

/** Câu lỗi nếu tệp không gửi được; null nếu đạt. */
export function loiTep(tep: File): string | null {
  if (!/\.xlsx$/i.test(tep.name)) return 'Chỉ nhận tệp Excel có đuôi .xlsx.';
  if (tep.size === 0) return 'Tệp đang trống.';
  if (tep.size > KICH_THUOC_TOI_DA) return 'Tệp lớn hơn 2 MB. Bớt nội dung thừa rồi chọn lại.';
  return null;
}

/** Tên tệp cho header X-Ten-Tep: cắt theo tên gốc còn tối đa 200 ký tự (giữ đuôi .xlsx) rồi mới mã hóa. */
export function maHoaTenTep(ten: string): string {
  const goc = Array.from(ten.replace(/\.xlsx$/i, '').replace(/\p{Surrogate}/gu, ''));
  return encodeURIComponent(`${goc.slice(0, 195).join('')}.xlsx`);
}
