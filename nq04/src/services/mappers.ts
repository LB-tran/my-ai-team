// Bản ghi Prisma → kiểu của API (ARCHITECTURE.md mục 7.2, 17.5, 18.5).
import type { Prisma } from '@/models/db';
import type {
  BanNhap,
  ChiTieu,
  DonVi,
  DonViTomTat,
  HuyXacNhan,
  KyBaoCao,
  MinhChung,
  MucNhatKy,
  Ngay,
  NhiemVu,
  NhomNhiemVu,
  SoLieuNenTomTat,
  TaiKhoan,
  Toi,
  TrangThaiTaiKhoan,
  ViecHienThi,
} from '@/core/kieu';
import { boHieuLuc } from '@/core/danh-muc';
import type { HieuLuc, NhiemVuCoKy } from '@/core/danh-muc';
import { ngayCua } from '@/core/ngay';
import { tenHanhDong, tenKy } from '@/core/nhan';
import { quyenHanCua, trangDauCua } from '@/core/permissions';
import { gioThat } from '@/core/thoi-gian';
import { phanLoaiDonVi, xetViec } from '@/core/viec';
import type { ViecXet } from '@/core/viec';

export const isoHoacNull = (d: Date | null): string | null => (d ? d.toISOString() : null);

// ---------- Mục việc riêng: lưu "IV.7,IV.1" ----------

export const docMucViecRieng = (s: string | null): string[] => (s ? s.split(',') : []);
export const ghiMucViecRieng = (ds: readonly string[]): string | null => (ds.length > 0 ? ds.join(',') : null);

// ---------- Trạng thái tài khoản ----------

type CotTrangThai = { biKhoa: boolean; khoaDen: Date | null; dangNhapCuoiLuc: Date | null };

export function trangThaiTaiKhoan(t: CotTrangThai, luc: Date = gioThat()): TrangThaiTaiKhoan {
  if (t.biKhoa) return 'BI_KHOA';
  if (t.khoaDen && t.khoaDen > luc) return 'TAM_KHOA';
  return t.dangNhapCuoiLuc ? 'BINH_THUONG' : 'CHUA_DANG_NHAP';
}

/** Điều kiện lọc danh sách, đặt cạnh trangThaiTaiKhoan() để hai nơi không lệch nhau. */
export function dieuKienTrangThai(trangThai: TrangThaiTaiKhoan, luc: Date = gioThat()): Prisma.TaiKhoanWhereInput {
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

/**
 * `xemTaiKhoan`: true khi người xem là QUAN_TRI hoặc chính đơn vị đó.
 * `nhom`: kết quả docNhom(). Thiếu thì mọi đơn vị đều ra nhapSo = true, laDonViCuaBan = false.
 */
export function sangDonVi(
  d: DongDonVi,
  xemTaiKhoan: boolean,
  nhom: readonly NhomNhiemVu[] = [],
  luc: Date = gioThat(),
): DonVi {
  const t = xemTaiKhoan ? d.taiKhoan : null;
  const mucViecRieng = docMucViecRieng(d.mucViecRieng);
  return {
    ...sangDonViTomTat(d),
    mucViecRieng,
    bieuSoRieng: d.bieuSoRieng,
    ...phanLoaiDonVi(mucViecRieng, nhom),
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

export function sangTaiKhoan(t: DongTaiKhoan, luc: Date = gioThat()): TaiKhoan {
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

// ---------- Danh mục nhiệm vụ ----------

export function sangNhomNhiemVu(n: NhomNhiemVu): NhomNhiemVu {
  return {
    id: n.id,
    ma: n.ma,
    muc: n.muc,
    ten: n.ten,
    ghiChu: n.ghiChu,
    laViecChung: n.laViecChung,
    mienViecChung: n.mienViecChung,
    laCuaBan: n.laCuaBan,
  };
}

type DongNhiemVu = Omit<NhiemVu, 'nhomMa' | 'nhomTen' | 'laViecChung'>;

/** `ngayCuoiKy`: id kỳ → ngày cuối kỳ. */
export const sangHieuLuc = (x: { tuKyId: number | null; anTuLuc: Date | null }, ngayCuoiKy: ReadonlyMap<number, Ngay>): HieuLuc => ({
  tuNgay: x.tuKyId === null ? null : (ngayCuoiKy.get(x.tuKyId) ?? null),
  anTuNgay: x.anTuLuc && ngayCua(x.anTuLuc),
});

export function sangNhiemVu(n: DongNhiemVu, nhom: Pick<NhomNhiemVu, 'ma' | 'ten' | 'laViecChung'>): NhiemVu {
  return {
    id: n.id,
    ma: n.ma,
    nhomMa: nhom.ma,
    nhomTen: nhom.ten,
    laViecChung: nhom.laViecChung,
    noiDung: n.noiDung,
    tenRutGon: n.tenRutGon,
    hanNgay: n.hanNgay,
    chuKy: n.chuKy,
    thoiHanGhi: n.thoiHanGhi,
    canNop: n.canNop,
    batBuocBanPdf: n.batBuocBanPdf,
    chiDanhDauMat: n.chiDanhDauMat,
  };
}

// ---------- Việc và minh chứng ----------

/** `select` của minh chứng, cố ý không lấy maLuu và bam của tệp. */
export const cotMinhChung = {
  id: true,
  loai: true,
  soVanBan: true,
  ngayVanBan: true,
  trichYeu: true,
  taoLuc: true,
  tep: { select: { id: true, tenGoc: true, kichThuoc: true } },
} as const satisfies Prisma.MinhChungSelect;
type DongMinhChung = Prisma.MinhChungGetPayload<{ select: typeof cotMinhChung }>;

/** `include` cho sangViecHienThi và viecXet. */
export const kemMinhChung = {
  minhChung: { select: cotMinhChung, orderBy: { id: 'asc' } },
} as const satisfies Prisma.ViecDonViInclude;
export type DongViec = Prisma.ViecDonViGetPayload<{ include: typeof kemMinhChung }>;

export function sangMinhChung(m: DongMinhChung): MinhChung {
  return {
    id: m.id,
    loai: m.loai,
    soVanBan: m.soVanBan,
    ngayVanBan: m.ngayVanBan,
    trichYeu: m.trichYeu,
    tep: m.tep && { id: m.tep.id, tenGoc: m.tep.tenGoc, kichThuoc: m.tep.kichThuoc },
    taoLuc: m.taoLuc.toISOString(),
  };
}

/** Phần mà các quy tắc trong core/viec.ts cần. */
export const viecXet = (v: DongViec): ViecXet => ({
  trangThai: v.trangThai,
  deNghi: v.deNghi,
  ngayXongThucTe: v.ngayXongThucTe,
  lyDoCham: v.lyDoCham,
  ngayDuKien: v.ngayDuKien,
  yKienTraLai: v.yKienTraLai,
  minhChung: v.minhChung.map((m) => ({ loai: m.loai, coTep: m.tep !== null })),
});

/** `v` null: đơn vị chưa khai việc này. */
export function sangViecHienThi(nhiemVu: NhiemVu | NhiemVuCoKy, v: DongViec | null, homNay: Ngay): ViecHienThi {
  return {
    id: v?.id ?? null,
    nhiemVu: 'tuNgay' in nhiemVu ? boHieuLuc(nhiemVu) : nhiemVu,
    ...xetViec(nhiemVu, v && viecXet(v), homNay),
    trangThai: v?.trangThai ?? null,
    deNghi: v?.deNghi ?? null,
    ngayXongThucTe: v?.ngayXongThucTe ?? null,
    lyDoCham: v?.lyDoCham ?? null,
    ngayDuKien: v?.ngayDuKien ?? null,
    lyDoKhongPhatSinh: v?.lyDoKhongPhatSinh ?? null,
    yKienTraLai: v?.yKienTraLai ?? null,
    traLaiLuc: isoHoacNull(v?.traLaiLuc ?? null),
    guiLuc: isoHoacNull(v?.guiLuc ?? null),
    xacNhanLuc: isoHoacNull(v?.xacNhanLuc ?? null),
    daNhanBanMat: v?.daNhanBanMat ?? false,
    soMinhChung: v?.minhChung.length ?? 0,
    phienBan: v?.phienBan ?? 0,
  };
}

/** Việc không còn áp dụng thì không còn gì để quá hạn: việc chưa xong chỉ hiện "Đang làm" hoặc "Chưa làm". */
export const sangViecKhongConApDung = (nhiemVu: NhiemVu, v: DongViec, homNay: Ngay): ViecHienThi =>
  sangViecHienThi(nhiemVu, v, nhiemVu.hanNgay ?? homNay);

// ---------- Kỳ, số liệu nền, báo cáo quý ----------

export const sangHuyXacNhan = (
  x: { lyDoHuyXacNhan: string | null; huyXacNhanLuc: Date | null } | null,
): HuyXacNhan | null =>
  x?.lyDoHuyXacNhan && x.huyXacNhanLuc ? { lyDo: x.lyDoHuyXacNhan, luc: x.huyXacNhanLuc.toISOString() } : null;

export const sangChiTieu = (c: ChiTieu): ChiTieu => ({
  id: c.id,
  ma: c.ma,
  ten: c.ten,
  donViTinh: c.donViTinh,
  kieu: c.kieu,
  bieuSoRieng: c.bieuSoRieng,
  canCu: c.canCu,
  aiBao: c.aiBao,
});

/** `xemLyDo`: true khi người xem là người của Ban hoặc quản trị. */
export function sangKy(k: Prisma.KyBaoCaoGetPayload<object>, xemLyDo: boolean): KyBaoCao {
  return {
    id: k.id,
    loai: k.loai,
    nam: k.nam,
    quy: k.quy,
    ten: tenKy(k),
    tuNgay: k.tuNgay,
    denNgay: k.denNgay,
    hanNop: k.hanNop,
    trangThai: k.trangThai,
    lyDoMoLai: xemLyDo ? k.lyDoMoLai : null,
  };
}

/** Gửi lần gần nhất sau ngày hạn nộp (theo giờ Việt Nam). */
export const laNopSauHan = (guiLuc: Date | null, hanNop: Ngay): boolean => guiLuc !== null && ngayCua(guiLuc) > hanNop;

/** Tiền trong CSDL là BigInt; trần nhập nhỏ hơn 2^53 nên đổi sang number không mất chính xác. */
export const sangTien = (v: bigint | null): number | null => (v === null ? null : Number(v));

/** `include` cho sangSoLieuNenTomTat. */
export const kemDonViVaKy = {
  donVi: { select: cotDonViTomTat },
  ky: { select: { hanNop: true } },
} as const satisfies Prisma.SoLieuNenInclude;

export function sangSoLieuNenTomTat(s: Prisma.SoLieuNenGetPayload<{ include: typeof kemDonViVaKy }>): SoLieuNenTomTat {
  return {
    id: s.id,
    donVi: sangDonViTomTat(s.donVi),
    trangThai: s.trangThai,
    guiLuc: isoHoacNull(s.guiLuc),
    nopSauHan: laNopSauHan(s.guiLuc, s.ky.hanNop),
  };
}

// ---------- Bản nháp ----------

export function sangBanNhap(b: { khoa: string; duLieu: unknown; capNhatLuc: Date }): BanNhap {
  return { khoa: b.khoa, duLieu: b.duLieu as Record<string, unknown>, capNhatLuc: b.capNhatLuc.toISOString() };
}
