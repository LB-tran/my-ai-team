/* Kiểm và đặt tên tệp PDF trước khi tải lên (ARCHITECTURE.md mục 17.3.7). Máy chủ vẫn tự kiểm lại. */
const TEP_TOI_DA = 20 * 1024 * 1024;

/** Câu báo khi tệp chưa nhận được; null khi gửi được. */
export function loiTepPdf(tep: File): string | null {
  if (!/\.pdf$/i.test(tep.name)) return 'Chỉ nhận tệp PDF (đuôi .pdf).';
  if (tep.size > TEP_TOI_DA) return 'Tệp vượt quá 20 MB.';
  return tep.size === 0 ? 'Tệp đang trống.' : null;
}

/** Cắt tên gốc còn tối đa 200 ký tự (giữ đuôi .pdf) rồi mới mã hóa. */
export function maHoaTenPdf(ten: string): string {
  const goc = Array.from(ten.replace(/\.pdf$/i, '').replace(/\p{Surrogate}/gu, ''));
  return encodeURIComponent(`${goc.slice(0, 196).join('')}.pdf`);
}
