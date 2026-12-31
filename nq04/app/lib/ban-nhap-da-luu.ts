/* Sổ nhớ của phiên về bản nháp, để câu báo hết phiên nói đúng và để lưu nốt ngay trước khi tự đăng xuất.
   Không chứa nội dung; không lưu vào trình duyệt. */
const khoaDaLuu = new Set<string>();
/** Khóa có lượt lưu gần nhất không thành công. */
const khoaLoi = new Set<string>();
/** Biểu đang mở: gọi để gửi ngay nội dung chưa lưu, trả về khi lượt gửi đã xong (được hay không). */
const bieuDangMo = new Set<() => Promise<unknown>>();
let chuaKip = false;

const CHO_TOI_DA = 5_000;

export function ghiNhoBanNhap(khoa: string): void {
  khoaDaLuu.add(khoa);
  khoaLoi.delete(khoa);
}
export function ghiNhoLuuLoi(khoa: string): void {
  khoaLoi.add(khoa);
}
export function boNhoBanNhap(khoa: string): void {
  khoaDaLuu.delete(khoa);
  khoaLoi.delete(khoa);
}
export function quenBanNhapDaLuu(): void {
  khoaDaLuu.clear();
  khoaLoi.clear();
  chuaKip = false;
}

export function dangKyLuuNgay(luu: () => Promise<unknown>): () => void {
  bieuDangMo.add(luu);
  return () => void bieuDangMo.delete(luu);
}

/** Gọi ngay trước khi tự đăng xuất. Mạng treo thì chỉ chờ vài giây. */
export async function luuNhapNgay(): Promise<void> {
  let hen: ReturnType<typeof setTimeout> | undefined;
  const quaLau = new Promise<boolean>((xong) => {
    hen = setTimeout(() => xong(true), CHO_TOI_DA);
  });
  // Biểu trả về false: còn nội dung chưa lên được máy chủ (đang khóa vì chưa đọc được bản nháp, hay lưu hỏng).
  chuaKip = await Promise.race([Promise.all([...bieuDangMo].map((f) => f())).then((kq) => kq.includes(false)), quaLau]);
  clearTimeout(hen);
}

/** Câu nối thêm vào thông báo hết phiên; chuỗi rỗng khi không có bản nháp nào liên quan. */
export function cauVeBanNhap(): string {
  if (chuaKip || khoaLoi.size > 0) return ' Nội dung gõ trong vài giây cuối có thể chưa kịp lưu.';
  return khoaDaLuu.size > 0 ? ' Nội dung đang nhập dở đã được lưu nháp.' : '';
}
