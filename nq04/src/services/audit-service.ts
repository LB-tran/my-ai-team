// Nhật ký thao tác (ARCHITECTURE.md mục 6.9). Chỉ thêm; trigger CSDL chặn sửa, xóa.
import type { NguoiThucHien } from '@/auth/context';
import { chuanHoaIp } from '@/auth/context';
import type { HanhDong } from '@/core/nhan';
import { bayGio } from '@/core/thoi-gian';
import type { Prisma } from '@/models/db';
import type { Tx } from './giao-dich';

export interface MucGhiNhatKy {
  hanhDong: HanhDong;
  /** null khi chưa biết là ai (đăng nhập thất bại) hoặc khi chạy từ lệnh trên máy chủ. */
  nguoi: NguoiThucHien | null;
  /** Dùng khi `nguoi` là null. */
  tenDangNhap?: string | null;
  ip?: string | null;
  doiTuong?: string | null;
  chiTiet?: Record<string, unknown>;
}

// Thà loại nhầm còn hơn để lọt bí mật: khóa chứa bất kỳ chuỗi con nào dưới đây đều bị bỏ.
const KHOA_NHAY_CAM =
  /pass|pwd|token|secret|cookie|session|sid|csrf|hash|authorization|credential|bearer|otp|mat_?khau|bam|phien|bi_?mat/i;
// Ngoại lệ cố định, đòi cả tên khóa lẫn dạng giá trị nên không dùng để lọt bí mật được.
const NGOAI_LE: Readonly<Record<string, (v: unknown) => boolean>> = {
  soPhienThuHoi: (v) => Number.isSafeInteger(v) && (v as number) >= 0,
  maBamTep: (v) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v),
};
const CHUOI_TOI_DA = 500;
/** Sửa danh mục ghi đủ trước và sau (21.14 điểm 7): mức này cao hơn ô dài nhất, NOI_DUNG_VIEC_TOI_DA. */
const CHUOI_DANH_MUC_TOI_DA = 2_000;
const MANG_TOI_DA = 500;
const DO_SAU_TOI_DA = 6;

const duocGiu = (khoa: string, v: unknown): boolean =>
  !KHOA_NHAY_CAM.test(khoa) || (Object.hasOwn(NGOAI_LE, khoa) && NGOAI_LE[khoa]!(v));

/** Bỏ khóa nhạy cảm, cắt chuỗi dài, giới hạn độ sâu và kích thước. */
export function locChiTiet(v: unknown, sau = 0, chuoiToiDa = CHUOI_TOI_DA): Prisma.InputJsonValue | null {
  if (sau > DO_SAU_TOI_DA) return '[…]';
  if (typeof v === 'string') return v.length > chuoiToiDa ? `${v.slice(0, chuoiToiDa)}…` : v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'boolean') return v;
  if (typeof v !== 'object' || v === null) return null;
  if (v instanceof Date) return v.toISOString();
  if (Array.isArray(v)) return v.slice(0, MANG_TOI_DA).map((x) => locChiTiet(x, sau + 1, chuoiToiDa));
  return Object.fromEntries(
    Object.entries(v)
      .filter(([k, x]) => duocGiu(k, x))
      .map(([k, x]) => [k, locChiTiet(x, sau + 1, chuoiToiDa)]),
  );
}

/** Ghi trong cùng giao dịch với việc được ghi lại: việc bị hủy thì nhật ký cũng hủy theo, và ngược lại. */
export async function ghiNhatKy(tx: Tx, muc: MucGhiNhatKy): Promise<void> {
  const chiTiet = muc.chiTiet
    ? locChiTiet(muc.chiTiet, 0, muc.hanhDong.startsWith('danh_muc.') ? CHUOI_DANH_MUC_TOI_DA : CHUOI_TOI_DA)
    : null;
  await tx.nhatKy.create({
    data: {
      thoiDiem: bayGio(),
      taiKhoanId: muc.nguoi?.taiKhoanId ?? null,
      tenDangNhap: muc.nguoi?.tenDangNhap ?? muc.tenDangNhap ?? null,
      quyen: muc.nguoi?.quyen ?? null,
      hanhDong: muc.hanhDong,
      doiTuong: muc.doiTuong ?? null,
      ...(chiTiet === null ? {} : { chiTiet }),
      ip: chuanHoaIp(muc.nguoi?.ip ?? muc.ip),
    },
  });
}
