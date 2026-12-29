// Bản ghi Prisma → kiểu của API (ARCHITECTURE.md mục 7.2).
import type { Prisma } from '@/models/db';
import type {
  DonVi,
  DonViTomTat,
  MucNhatKy,
  TaiKhoan,
  Toi,
  TrangThaiTaiKhoan,
} from '@/core/kieu';
import { tenHanhDong } from '@/core/nhan';
import { quyenHanCua, trangDauCua } from '@/core/permissions';
import { bayGio } from '@/core/thoi-gian';

const isoHoacNull = (d: Date | null): string | null => (d ? d.toISOString() : null);

// ---------- Mục việc riêng: lưu "IV.7,IV.1" ----------

export const docMucViecRieng = (s: string | null): string[] => (s ? s.split(',') : []);
export const ghiMucViecRieng = (ds: readonly string[]): string | null => (ds.length > 0 ? ds.join(',') : null);

// ---------- Trạng thái tài khoản ----------

type CotTrangThai = { biKhoa: boolean; khoaDen: Date | null; dangNhapCuoiLuc: Date | null };

export function trangThaiTaiKhoan(t: CotTrangThai, luc: Date = bayGio()): TrangThaiTaiKhoan {
  if (t.biKhoa) return 'BI_KHOA';
  if (t.khoaDen && t.khoaDen > luc) return 'TAM_KHOA';
  return t.dangNhapCuoiLuc ? 'BINH_THUONG' : 'CHUA_DANG_NHAP';
}

/** Điều kiện lọc danh sách, đặt cạnh trangThaiTaiKhoan() để hai nơi không lệch nhau. */
export function dieuKienTrangThai(trangThai: TrangThaiTaiKhoan, luc: Date = bayGio()): Prisma.TaiKhoanWhereInput {
  const khongTamKhoa: Prisma.TaiKhoanWhereInput = { OR: [{ khoaDen: null }, { khoaDen: { lte: luc } }] };
  switch (trangThai) {
    case 'BI_KHOA':
      return { biKhoa: true };
    case 'TAM_KHOA':
      return { biKhoa: false, khoaDen: { gt: luc } };
    case 'CHUA_DANG_NHAP':
      return { AND: [{ biKhoa: false, dangNhapCuoiLuc: null }, khongTamKhoa] };
    case 'BINH_THUONG':
      return { AND: [{ biKhoa: false, dangNhapCuoiLuc: { not: null } }, khongTamKhoa] };
  }
}

// ---------- Đơn vị ----------

export const cotDonViTomTat = { id: true, ten: true, loai: true, laMau: true } as const satisfies Prisma.DonViSelect;

export function sangDonViTomTat(d: DonViTomTat): DonViTomTat {
  return { id: d.id, ten: d.ten, loai: d.loai, laMau: d.laMau };
}

/** `include` cho sangDonVi. Chỉ lấy các cột được trả ra, không kéo theo bản băm mật khẩu. */
export const kemTaiKhoan = {
  taiKhoan: { select: { id: true, tenDangNhap: true, biKhoa: true, khoaDen: true, dangNhapCuoiLuc: true } },
} as const satisfies Prisma.DonViInclude;
export type DongDonVi = Prisma.DonViGetPayload<{ include: typeof kemTaiKhoan }>;

/** `xemTaiKhoan`: true khi người xem là QUAN_TRI hoặc chính đơn vị đó. */
export function sangDonVi(d: DongDonVi, xemTaiKhoan: boolean, luc: Date = bayGio()): DonVi {
  const t = xemTaiKhoan ? d.taiKhoan : null;
  return {
    ...sangDonViTomTat(d),
    mucViecRieng: docMucViecRieng(d.mucViecRieng),
    bieuSoRieng: d.bieuSoRieng,
    taoLuc: d.taoLuc.toISOString(),
    taiKhoan: t && {
      id: t.id,
      tenDangNhap: t.tenDangNhap,
      trangThai: trangThaiTaiKhoan(t, luc),
      dangNhapCuoiLuc: isoHoacNull(t.dangNhapCuoiLuc),
    },
  };
}

// ---------- Tài khoản ----------

/** `select` cho sangTaiKhoan, cố ý không có matKhauBam. */
export const cotTaiKhoan = {
  id: true,
  tenDangNhap: true,
  quyen: true,
  hoTen: true,
  phaiDoiMatKhau: true,
  biKhoa: true,
  khoaDen: true,
  dangNhapCuoiLuc: true,
  laMau: true,
  taoLuc: true,
  donVi: { select: cotDonViTomTat },
} as const satisfies Prisma.TaiKhoanSelect;
export type DongTaiKhoan = Prisma.TaiKhoanGetPayload<{ select: typeof cotTaiKhoan }>;

export function sangTaiKhoan(t: DongTaiKhoan, luc: Date = bayGio()): TaiKhoan {
  return {
    id: t.id,
    tenDangNhap: t.tenDangNhap,
    quyen: t.quyen,
    hoTen: t.hoTen,
    donVi: t.donVi && sangDonViTomTat(t.donVi),
    trangThai: trangThaiTaiKhoan(t, luc),
    phaiDoiMatKhau: t.phaiDoiMatKhau,
    // Mốc đã qua không còn nghĩa với người xem.
    khoaDen: t.khoaDen && t.khoaDen > luc ? t.khoaDen.toISOString() : null,
    dangNhapCuoiLuc: isoHoacNull(t.dangNhapCuoiLuc),
    laMau: t.laMau,
    taoLuc: t.taoLuc.toISOString(),
  };
}

/** Họ tên, hoặc tên đơn vị. */
export const tenHienThi = (t: { hoTen: string | null; tenDangNhap: string; donVi: { ten: string } | null }): string =>
  t.donVi?.ten ?? t.hoTen ?? t.tenDangNhap;

export function sangToi(
  t: Pick<DongTaiKhoan, 'id' | 'tenDangNhap' | 'quyen' | 'hoTen' | 'phaiDoiMatKhau' | 'donVi'>,
  phutNhanRoi: number,
): Toi {
  return {
    id: t.id,
    tenDangNhap: t.tenDangNhap,
    quyen: t.quyen,
    tenHienThi: tenHienThi(t),
    donVi: t.donVi && sangDonViTomTat(t.donVi),
    phaiDoiMatKhau: t.phaiDoiMatKhau,
    quyenHan: quyenHanCua(t.quyen),
    trangDau: trangDauCua(t.quyen),
    phutNhanRoi,
  };
}

// ---------- Nhật ký ----------

export function sangMucNhatKy(n: Prisma.NhatKyGetPayload<object>): MucNhatKy {
  const ct = n.chiTiet;
  return {
    id: n.id,
    thoiDiem: n.thoiDiem.toISOString(),
    tenDangNhap: n.tenDangNhap,
    quyen: n.quyen,
    hanhDong: n.hanhDong,
    hanhDongTen: tenHanhDong(n.hanhDong),
    doiTuong: n.doiTuong,
    chiTiet: ct !== null && typeof ct === 'object' && !Array.isArray(ct) ? (ct as Record<string, unknown>) : null,
    ip: n.ip,
  };
}
