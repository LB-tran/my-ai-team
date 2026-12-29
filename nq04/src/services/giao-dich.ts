// Giao dịch CSDL dùng chung.
//
// MỌI lệnh ghi phải đi qua giaoDich(), kể cả khi chỉ có một lệnh. Bộ điều hợp better-sqlite3 dùng một
// kết nối: lệnh ghi chạy ngoài giao dịch mà rơi vào giữa giao dịch của yêu cầu khác sẽ nhập chung vào
// giao dịch đó, và mất theo nếu giao dịch đó bị hủy (ví dụ mất lượt đếm sai mật khẩu). Bắt đầu giao dịch
// thì phải xếp hàng, nên không xảy ra chuyện này.
import { conflict } from '@/core/errors';
import type { Prisma, PrismaClient } from '@/models/db';

export type Db = PrismaClient;
export type Tx = Prisma.TransactionClient;

/** Giữ `viec` ngắn: không băm mật khẩu, không đọc tệp trong giao dịch. */
export function giaoDich<T>(db: Db, viec: (tx: Tx) => Promise<T>): Promise<T> {
  // maxWait mặc định (2 giây) quá ngắn khi nhiều yêu cầu xếp hàng sau một lượt nhập danh sách.
  return db.$transaction(viec, { maxWait: 20_000, timeout: 60_000 });
}

/** Lỗi trùng khóa duy nhất. Nhận theo mã để không phải nạp client Prisma lúc chạy. */
export function laLoiTrungKhoa(e: unknown): boolean {
  return e instanceof Error && (e as Error & { code?: unknown }).code === 'P2002';
}

export const DA_DOI_NOI_KHAC = 'Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại.';

/** Hai yêu cầu cùng tạo bản ghi đầu tiên: người sau nhận CONFLICT như khi lệch phienBan. */
export function trungKhoaThanhConflict(e: unknown): never {
  throw laLoiTrungKhoa(e) ? conflict(DA_DOI_NOI_KHAC) : e;
}

/** giaoDich() cho các bản ghi có khóa lạc quan `phienBan`. */
export const giaoDichPhienBan = <T>(db: Db, viec: (tx: Tx) => Promise<T>): Promise<T> =>
  giaoDich(db, viec).catch(trungKhoaThanhConflict);

/** Chạy `viec` cho từng phần tử, tối đa `gioiHan` việc cùng lúc, giữ thứ tự kết quả. */
export async function chaySongSong<A, B>(ds: readonly A[], gioiHan: number, viec: (a: A) => Promise<B>): Promise<B[]> {
  const ket = new Array<B>(ds.length);
  let ke = 0;
  const tho = async (): Promise<void> => {
    while (ke < ds.length) {
      const i = ke++;
      ket[i] = await viec(ds[i] as A);
    }
  };
  await Promise.all(Array.from({ length: Math.min(gioiHan, ds.length) }, tho));
  return ket;
}
