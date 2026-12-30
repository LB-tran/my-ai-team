// Dự án, công trình tồn đọng và nhà, đất dôi dư (ARCHITECTURE.md mục 19.3, 19.5).
//
// Thứ tự kiểm của mọi lệnh ghi: quyền → phạm vi (404) → phienBan (409) → trạng thái (409) → nội dung (400, 422).
// Không hàm nào ở đây xóa một mục: khai nhầm thì bỏ, trùng thì gộp. Lịch sử chỉ thêm.
// Đường của đơn vị chỉ đọc mục của chính đơn vị; hai chỗ duy nhất chạm tới mục khác là mã cuối cùng đã cấp và mã của
// mục đã nhận gộp.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { khoaNhapTaiSan } from '@/core/ban-nhap';
import { boDau, chuanHoaTen } from '@/core/chuan-hoa';
import { conflict, fieldError, forbidden, invalidState, kiemTraKhongDat, notFound } from '@/core/errors';
import { CAC_LOAI_TAI_SAN } from '@/core/kieu';
import type {
  CapCoTheTrung,
  DemToanTinh,
  DiaBan,
  DonViTomTat,
  HanhDongTaiSan,
  KetQuaLuuTaiSan,
  KhaiTaiSan,
  KhoiTaiSan,
  LichSuTaiSan,
  LoaiDonVi,
  LoaiTaiSan,
  Ngay,
  NhacTrung,
  NhomTaiSan,
  TaiSanChiTiet,
  TaiSanChiTietBan,
  TaiSanCuaDonVi,
  TaiSanToanTinh,
  TaiSanTomTat,
  TinhTrangTaiSan,
  TrangCoTheTrung,
  TrangTaiSan,
} from '@/core/kieu';
import { homNay } from '@/core/ngay';
import { TEN_HANH_DONG_TAI_SAN, TEN_LOAI_DON_VI } from '@/core/nhan';
import { coMotTrongCacQuyen } from '@/core/permissions';
import {
  CAU_XOA_MINH_CHUNG_CUOI,
  CAU_XONG_THIEU_MINH_CHUNG,
  NGAN_SACH_MOT_MUC,
  SO_DIA_BAN_TOI_DA,
  cauNhacTrung,
  demTaiSan,
  doCapCoTheTrung,
  khoaCap,
  kiemBieuTaiSan,
  kiemDiaBan,
  kiemLyDo,
  loiThemMinhChungTaiSan,
  loiVuotSoMuc,
  maTaiSan,
  quaHanXuLy,
  soCuaMa,
  tenSoSanh,
  thieuMinhChungKhiXong,
  tinhTrangKhai,
  tinhTrangTaiSan,
} from '@/core/tai-san';
import type { MucSoTen, NoiDungTaiSan, VaoTaiSan } from '@/core/tai-san';
import { bayGio } from '@/core/thoi-gian';
import { kiemVanBan } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { catTrang, soChuoi, theoThuTu } from '@/models/repositories/phan-trang';
import { ghiNhatKy } from './audit-service';
import { DA_DOI_NOI_KHAC, giaoDich, laLoiTrungKhoa } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { cotDonViTomTat, cotMinhChung, isoHoacNull, sangDonViTomTat, sangMinhChung, tenHienThi } from './mappers';
import type { TepGuiLen, TepService } from './tep-service';
import { doiHoiDonVi, doiHoiMauChiTrenMau, giaTriDat } from './viec-service';
import type { VaoMinhChung } from './viec-service';

const KHONG_CO_MUC = 'Không tìm thấy mục này.';
const CAU_HET_DIA_BAN = 'Mục phải còn ít nhất một xã, phường của chính mục. Địa bàn thêm khi gộp không tính.';
const SO_LAN_THU_MA = 5;

// ---------- Vào ----------

/** Thân yêu cầu lưu một mục. Đơn vị xã, phường không cần gửi `diaBanIds`. */
export type VaoLuuTaiSan = VaoTaiSan & { diaBanIds?: number[] | null };
export type VaoTaoTaiSan = VaoLuuTaiSan & { loai: LoaiTaiSan };
export type VaoSuaTaiSan = VaoLuuTaiSan & { phienBan: number };

export interface LocTaiSan {
  loai?: LoaiTaiSan;
  tinhTrang?: TinhTrangTaiSan;
  quaHan?: boolean;
  diaBanId?: number;
  donViId?: number;
  loaiDonVi?: LoaiDonVi;
  /** Tìm trong tên hoặc mã, không phân biệt dấu. */
  tuKhoa?: string;
  /** Mặc định `dang-tinh`. */
  trangThaiMuc?: 'dang-tinh' | 'da-bo' | 'da-gop';
}
export type LocTrangTaiSan = LocTaiSan & { xemTheo: 'dia-ban' | 'don-vi'; page: number; pageSize: number };

// ---------- Đọc và đổi dạng ----------

/** Mọi cột của bản tóm tắt trừ địa bàn. */
const cotGon = {
  id: true,
  ma: true,
  loai: true,
  ten: true,
  phuongAn: true,
  hanXuLy: true,
  ngayXuLyXong: true,
  tinhTrang: true,
  boLuc: true,
  gopVaoId: true,
  phienBan: true,
  donVi: { select: cotDonViTomTat },
  gopVao: { select: { ma: true, donViId: true } },
  _count: { select: { minhChung: true } },
} as const satisfies Prisma.MucTaiSanSelect;
type DongGon = Prisma.MucTaiSanGetPayload<{ select: typeof cotGon }>;
const cotTomTat = { ...cotGon, diaBan: { select: { diaBan: { select: { id: true, ten: true } } } } } as const satisfies Prisma.MucTaiSanSelect;
type DongTomTat = Prisma.MucTaiSanGetPayload<{ select: typeof cotTomTat }>;

const cotChiTiet = {
  ...cotTomTat,
  hienTrang: true,
  phuongAnKhac: true,
  lyDoBo: true,
  gopLuc: true,
  taoLuc: true,
  capNhatLuc: true,
  diaBanThemKhiGop: true,
  minhChung: { select: cotMinhChung, orderBy: { id: 'asc' } },
  lichSu: { orderBy: { id: 'desc' } },
} as const satisfies Prisma.MucTaiSanSelect;
type DongChiTiet = Prisma.MucTaiSanGetPayload<{ select: typeof cotChiTiet }>;

/** Mục được tính: chưa bỏ, chưa bị gộp. */
export const DANG_TINH = { boLuc: null, gopVaoId: null } as const satisfies Prisma.MucTaiSanWhereInput;

const theoTen = (a: { ten: string }, b: { ten: string }): number => soChuoi(a.ten, b.ten);
const THU_TU_LOAI_DON_VI = Object.keys(TEN_LOAI_DON_VI);
/** Loại đơn vị rồi tên. Không nơi nào sắp theo số lượng. */
export const theoDonVi = (a: DonViTomTat, b: DonViTomTat): number =>
  THU_TU_LOAI_DON_VI.indexOf(a.loai) - THU_TU_LOAI_DON_VI.indexOf(b.loai) || theoTen(a, b) || a.id - b.id;
/** Sắp theo loại rồi số của mã. Mỗi mã chỉ tách số một lần. */
export function xepTheoMa<T extends { loai: LoaiTaiSan; ma: string }>(ds: readonly T[]): T[] {
  return ds
    .map((m) => ({ m, loai: CAC_LOAI_TAI_SAN.indexOf(m.loai), so: soCuaMa(m.ma) }))
    .sort((a, b) => a.loai - b.loai || a.so - b.so)
    .map((x) => x.m);
}

const sapDiaBan = (m: DongTomTat): DiaBan[] => m.diaBan.map((d) => ({ id: d.diaBan.id, ten: d.diaBan.ten })).sort(theoTen);

/** `donViXem`: id đơn vị đang xem mục của mình; null khi người xem là của Ban. `diaBan` đã sắp theo tên. */
function sangTomTat(m: DongGon, diaBan: DiaBan[], hn: Ngay, donViXem: number | null): TaiSanTomTat {
  return {
    id: m.id,
    ma: m.ma,
    loai: m.loai,
    ten: m.ten,
    diaBan,
    donVi: sangDonViTomTat(m.donVi),
    phuongAn: m.phuongAn,
    hanXuLy: m.hanXuLy,
    ngayXuLyXong: m.ngayXuLyXong,
    tinhTrang: m.tinhTrang,
    quaHanXuLy: quaHanXuLy(m, hn),
    soMinhChung: m._count.minhChung,
    daBo: m.boLuc !== null,
    daGop: m.gopVaoId !== null,
    gopVaoMa: m.gopVao?.ma ?? null,
    gopVaoId: donViXem === null || m.gopVao?.donViId === donViXem ? m.gopVaoId : null,
    phienBan: m.phienBan,
  };
}

/** { "<id mục gộp vào>": [id địa bàn đã thêm] } */
type DiaBanThem = Record<string, number[]>;
const docDiaBanThem = (v: unknown): DiaBanThem =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? { ...(v as DiaBanThem) } : {};
const cacDiaBanThem = (v: unknown): number[] => [...new Set(Object.values(docDiaBanThem(v)).flat())];

const CUA_PHONG_2: ReadonlySet<HanhDongTaiSan> = new Set(['GOP', 'HUY_GOP', 'GIU_RIENG', 'BO_GIU_RIENG']);

export function gom<T, K>(ds: readonly T[], khoa: (x: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>();
  for (const x of ds) {
    const k = khoa(x);
    const nhom = m.get(k);
    if (nhom) nhom.push(x);
    else m.set(k, [x]);
  }
  return m;
}

const laGiuRieng = (h: HanhDongTaiSan): boolean => h === 'GIU_RIENG' || h === 'BO_GIU_RIENG';

/** Câu "Tính trên N đơn vị": mọi đơn vị có tài khoản đều phải khai (mục 19.7). */
export const PHAI_KHAI = { taiKhoan: { isNot: null } } as const satisfies Prisma.DonViWhereInput;

/**
 * Tình trạng khai của một đơn vị, dùng cho số liệu nền. `chuaKhai`: các loại còn thiếu.
 */
export async function docKhaiTaiSan(kho: Tx, donViId: number): Promise<{ phan2: KhaiTaiSan; chuaKhai: LoaiTaiSan[] }> {
  const dem = await kho.mucTaiSan.groupBy({ by: ['loai'], where: { donViId, boLuc: null }, _count: { _all: true } });
  const khongCo = new Set((await kho.khaiKhongCo.findMany({ where: { donViId } })).map((k) => k.loai));
  const mot = (loai: LoaiTaiSan) => {
    const soMuc = dem.find((d) => d.loai === loai)?._count._all ?? 0;
    return { tinhTrangKhai: tinhTrangKhai(soMuc, khongCo.has(loai)), soMuc };
  };
  const phan2: KhaiTaiSan = { nhaDat: mot('NHA_DAT'), duAn: mot('DU_AN') };
  return {
    phan2,
    chuaKhai: CAC_LOAI_TAI_SAN.filter((l) => phan2[l === 'NHA_DAT' ? 'nhaDat' : 'duAn'].tinhTrangKhai === 'CHUA_KHAI'),
  };
}

/** Xã, phường một đơn vị được chọn. Mẫu và thật không trộn: nếu không thì không xóa được dữ liệu mẫu nữa. */
export async function docDiaBanChon(kho: Tx, donVi: { laMau: boolean } | null): Promise<DiaBan[]> {
  const ds = await kho.donVi.findMany({
    where: { loai: 'XA_PHUONG', ...(donVi ? { laMau: donVi.laMau } : {}) },
    select: { id: true, ten: true },
  });
  return ds.sort(theoTen);
}

/** Người ghi lịch sử, kèm tên hiển thị lúc ghi. */
interface NguoiGhi {
  taiKhoanId: number;
  tenNguoiLuc: string;
}
export async function docNguoiGhi(tx: Tx, nguoi: NguoiThucHien): Promise<NguoiGhi> {
  const t = await tx.taiKhoan.findUniqueOrThrow({
    where: { id: nguoi.taiKhoanId },
    select: { hoTen: true, tenDangNhap: true, donVi: { select: { ten: true } } },
  });
  return { taiKhoanId: nguoi.taiKhoanId, tenNguoiLuc: tenHienThi(t) };
}

/** Câu báo khi đơn vị không thêm được `soThem` mục nữa; null khi thêm được. */
export const kiemSoMuc = async (kho: Tx, donViId: number, soThem: number): Promise<string | null> =>
  loiVuotSoMuc(await kho.mucTaiSan.count({ where: { donViId } }), soThem);

/** Nháp của mục không còn sửa được. */
const xoaNhap = (tx: Tx, id: number) => tx.banNhap.deleteMany({ where: { khoa: khoaNhapTaiSan(id) } });

export type MucMoi = NoiDungTaiSan & { loai: LoaiTaiSan; diaBanIds: number[] };

/**
 * Tạo nhiều mục của một đơn vị trong giao dịch đang mở: cấp mã, ghi địa bàn, lịch sử, bỏ dấu "Đơn vị không có".
 * Mã tăng theo thứ tự id nên mã cuối là của id lớn nhất, kể cả khi mục đó đã bị bỏ. Trả id theo thứ tự `muc`.
 */
export async function ghiMucMoi(
  tx: Tx,
  donVi: { id: number; laMau: boolean },
  muc: readonly MucMoi[],
  nguoi: NguoiGhi,
  ghiChu: string | null,
): Promise<number[]> {
  const luc = bayGio();
  const so = new Map<LoaiTaiSan, number>();
  for (const loai of new Set(muc.map((m) => m.loai))) {
    const cuoi = await tx.mucTaiSan.findFirst({ where: { loai }, orderBy: { id: 'desc' }, select: { ma: true } });
    so.set(loai, cuoi ? soCuaMa(cuoi.ma) : 0);
  }
  const dong = muc.map(({ diaBanIds: _bo, ...m }) => {
    const n = so.get(m.loai)! + 1;
    so.set(m.loai, n);
    return {
      loai: m.loai,
      ten: m.ten,
      hienTrang: m.hienTrang,
      phuongAn: m.phuongAn,
      phuongAnKhac: m.phuongAnKhac,
      hanXuLy: m.hanXuLy,
      ngayXuLyXong: m.ngayXuLyXong,
      ma: maTaiSan(m.loai, n),
      tenSoSanh: tenSoSanh(m.ten),
      tinhTrang: tinhTrangTaiSan(m),
      donViId: donVi.id,
      laMau: donVi.laMau,
      phienBan: 1,
      taoBoiId: nguoi.taiKhoanId,
      taoLuc: luc,
      capNhatLuc: luc,
    };
  });
  const tao = await tx.mucTaiSan.createManyAndReturn({ data: dong, select: { id: true, ma: true } });
  const idCua = new Map(tao.map((t) => [t.ma, t.id]));
  const ids = dong.map((d) => idCua.get(d.ma)!);
  await tx.mucTaiSanDiaBan.createMany({
    data: muc.flatMap((m, i) => m.diaBanIds.map((diaBanId) => ({ mucTaiSanId: ids[i]!, diaBanId }))),
  });
  await tx.lichSuTaiSan.createMany({
    data: dong.map((d, i) => ({ mucTaiSanId: ids[i]!, luc, ...nguoi, hanhDong: 'TAO' as const, denTinhTrang: d.tinhTrang, ghiChu })),
  });
  await tx.khaiKhongCo.deleteMany({ where: { donViId: donVi.id, loai: { in: [...so.keys()] } } });
  return ids;
}

/** Trong một tiến trình thì các giao dịch xếp hàng; lệnh chạy ở tiến trình khác vẫn có thể giành mất mã, khi đó làm lại. */
export async function giaoDichCapMa<T>(db: Db, viec: (tx: Tx) => Promise<T>): Promise<T> {
  for (let lan = 1; ; lan++) {
    try {
      return await giaoDich(db, viec);
    } catch (e) {
      if (!laLoiTrungKhoa(e)) throw e;
      if (lan >= SO_LAN_THU_MA) throw conflict('Hệ thống đang bận cấp mã. Lưu lại lần nữa.');
    }
  }
}

/**
 * Id địa bàn của từng mục. Nhiều mục thì đọc gộp cả bảng, một dòng mỗi mục: 5.000 dự án trên 30 xã mà dựng đối tượng
 * cho từng địa bàn thì mất vài giây.
 */
export async function docDiaBanCuaMuc(kho: Tx, ids: number[]): Promise<Map<number, number[]>> {
  if (ids.length > 200) {
    const ds = await kho.$queryRaw<{ id: number | bigint; ds: string }[]>`
      SELECT "mucTaiSanId" AS id, group_concat("diaBanId") AS ds FROM muc_tai_san_dia_ban GROUP BY "mucTaiSanId"`;
    return new Map(ds.map((d) => [Number(d.id), d.ds.split(',').map(Number)]));
  }
  const ds = await kho.mucTaiSanDiaBan.findMany({ where: { mucTaiSanId: { in: ids } } });
  return new Map([...gom(ds, (d) => d.mucTaiSanId)].map(([id, cua]) => [id, cua.map((d) => d.diaBanId)]));
}

/** Mọi đơn vị theo thứ tự hiện, và cách lấy địa bàn đã sắp theo tên của nhiều mục mà chỉ so tên một lượt. */
export async function docBangDonVi(kho: Tx) {
  const ds = await kho.donVi.findMany({ select: cotDonViTomTat, orderBy: { id: 'asc' } });
  const theoTenDs = [...ds].sort(theoTen);
  const hangTen = new Map(theoTenDs.map((d, i) => [d.id, i]));
  const gon = theoTenDs.map((d): DiaBan => ({ id: d.id, ten: d.ten }));
  return {
    theoThuTu: [...ds].sort(theoDonVi),
    sapDiaBan: (ids: readonly number[] = []): DiaBan[] =>
      ids
        .flatMap((id) => hangTen.get(id) ?? [])
        .sort((a, b) => a - b)
        .map((i) => gon[i]!),
  };
}

/** Mục đang tính, dạng dùng để dò trùng. */
export async function docMucSoTen(
  kho: Tx,
  where: Prisma.MucTaiSanWhereInput,
): Promise<(MucSoTen & { ma: string; ten: string })[]> {
  const ds = await kho.mucTaiSan.findMany({
    where: { ...where, ...DANG_TINH },
    select: { id: true, ma: true, ten: true, loai: true, tenSoSanh: true },
    orderBy: { id: 'asc' },
  });
  const theoMuc = await docDiaBanCuaMuc(kho, ds.map((m) => m.id));
  return ds.map((m) => ({ ...m, diaBanIds: theoMuc.get(m.id) ?? [] }));
}

async function docGiuRieng(kho: Tx, where: Prisma.CapGiuRiengWhereInput = {}): Promise<Set<string>> {
  const ds = await kho.capGiuRieng.findMany({ where, select: { mucNhoId: true, mucLonId: true } });
  return new Set(ds.map((c) => khoaCap(c.mucNhoId, c.mucLonId)));
}

/** Số mục "có thể trùng" hiện ở trang một mục của Ban, và số câu nhắc cho đơn vị khi lưu một mục. */
const SO_TRUNG_HIEN = 20;
const SO_CAU_NHAC = 5;

/**
 * Các mục trong `ds` có thể trùng với `m`, theo thứ tự của `ds`. Hết ngân sách thì chỉ có phần đã tìm được.
 * `dungKhiDu`: chỉ cần bấy nhiêu mục đầu.
 */
function trungVoi<T extends MucSoTen>(
  m: MucSoTen,
  ds: readonly T[],
  giuRieng: ReadonlySet<string>,
  dungKhiDu?: number,
): { trung: T[]; chuaDoHet: boolean } {
  const { cap, chuaDoHet } = doCapCoTheTrung([m, ...ds.filter((x) => x.id !== m.id)], {
    giuRieng,
    soDau: 1,
    nganSach: NGAN_SACH_MOT_MUC,
    ...(dungKhiDu === undefined ? {} : { dungKhiDu }),
  });
  const id = new Set(cap.flatMap((c) => [c.aId, c.bId]));
  return { trung: ds.filter((x) => x.id !== m.id && id.has(x.id)), chuaDoHet };
}

/** Mục của Ban đang xem, theo bộ lọc. Từ khóa lọc trong bộ nhớ (mục 7.1). */
export function dieuKienLoc(loc: LocTaiSan, hn: Ngay): Prisma.MucTaiSanWhereInput {
  const trangThai = loc.trangThaiMuc ?? 'dang-tinh';
  const quaHan: Prisma.MucTaiSanWhereInput = { tinhTrang: 'DA_CO_PHUONG_AN', hanXuLy: { lt: hn } };
  return {
    ...(trangThai === 'dang-tinh' ? DANG_TINH : trangThai === 'da-bo' ? { boLuc: { not: null } } : { gopVaoId: { not: null } }),
    ...(loc.loai ? { loai: loc.loai } : {}),
    ...(loc.tinhTrang ? { tinhTrang: loc.tinhTrang } : {}),
    ...(loc.donViId !== undefined ? { donViId: loc.donViId } : {}),
    ...(loc.loaiDonVi ? { donVi: { loai: loc.loaiDonVi } } : {}),
    ...(loc.diaBanId !== undefined ? { diaBan: { some: { diaBanId: loc.diaBanId } } } : {}),
    ...(loc.quaHan === undefined ? {} : loc.quaHan ? { AND: quaHan } : { NOT: quaHan }),
  };
}
export function khopTuKhoa(tuKhoa: string | undefined): (m: { ten: string; ma: string }) => boolean {
  const tu = tuKhoa ? boDau(chuanHoaTen(tuKhoa)) : '';
  return (m) => tu === '' || boDau(m.ten).includes(tu) || m.ma.toLowerCase().includes(tu);
}

// ---------- Dịch vụ ----------

export function taoTaiSanService(db: Db, tep: TepService) {
  const donViCua = (nguoi: NguoiThucHien) => doiHoiDonVi(nguoi, 'tai_san.cua_minh');

  async function docDonVi(kho: Tx, id: number): Promise<DonViTomTat> {
    const d = await kho.donVi.findUnique({ where: { id }, select: cotDonViTomTat });
    if (!d) throw notFound('Không tìm thấy đơn vị.');
    return sangDonViTomTat(d);
  }

  async function docMuc(kho: Tx, id: number, donViId?: number): Promise<DongChiTiet> {
    const m = await kho.mucTaiSan.findFirst({ where: { id, ...(donViId === undefined ? {} : { donViId }) }, select: cotChiTiet });
    if (!m) throw notFound(KHONG_CO_MUC);
    return m;
  }

  /**
   * Lịch sử cho người xem. Đơn vị không thấy tên cán bộ, lý do Phòng 2 ghi (có thể nêu đơn vị khác), quyết định giữ
   * riêng với mục của đơn vị khác, và mã của mục khác trừ mục đã nhận gộp mục này.
   */
  async function sangLichSu(kho: Tx, m: DongChiTiet, donViXem: number | null): Promise<LichSuTaiSan[]> {
    const lienQuan = [...new Set(m.lichSu.flatMap((l) => l.lienQuanId ?? []))];
    const kia = new Map(
      lienQuan.length === 0
        ? []
        : (await kho.mucTaiSan.findMany({ where: { id: { in: lienQuan } }, select: { id: true, ma: true, donViId: true } })).map((x) => [x.id, x]),
    );
    return m.lichSu.flatMap((l): LichSuTaiSan[] => {
      const k = l.lienQuanId === null ? undefined : kia.get(l.lienQuanId);
      const laCuaMinh = donViXem === null || k?.donViId === donViXem;
      if (!laCuaMinh && laGiuRieng(l.hanhDong)) return [];
      const giauNguoi = donViXem !== null && CUA_PHONG_2.has(l.hanhDong);
      return [
        {
          id: l.id,
          luc: l.luc.toISOString(),
          nguoi: giauNguoi ? 'Phòng 2' : l.tenNguoiLuc,
          hanhDong: l.hanhDong,
          hanhDongTen: TEN_HANH_DONG_TAI_SAN[l.hanhDong],
          tuTinhTrang: l.tuTinhTrang,
          denTinhTrang: l.denTinhTrang,
          lienQuanId: laCuaMinh ? (k?.id ?? null) : null,
          lienQuanMa: laCuaMinh || (k && k.id === m.gopVaoId) ? (k?.ma ?? null) : null,
          ghiChu: giauNguoi ? null : l.ghiChu,
        },
      ];
    });
  }

  async function sangChiTiet(kho: Tx, m: DongChiTiet, donViXem: number | null): Promise<TaiSanChiTiet> {
    const coMat = new Set(m.diaBan.map((d) => d.diaBan.id));
    return {
      ...sangTomTat(m, sapDiaBan(m), homNay(), donViXem),
      hienTrang: m.hienTrang,
      phuongAnKhac: m.phuongAnKhac,
      boLuc: isoHoacNull(m.boLuc),
      lyDoBo: m.lyDoBo,
      gopLuc: isoHoacNull(m.gopLuc),
      diaBanDoGop: cacDiaBanThem(m.diaBanThemKhiGop).filter((d) => coMat.has(d)),
      duocSua: donViXem !== null && m.boLuc === null && m.gopVaoId === null,
      minhChung: m.minhChung.map(sangMinhChung),
      lichSu: await sangLichSu(kho, m, donViXem),
      taoLuc: m.taoLuc.toISOString(),
      capNhatLuc: m.capNhatLuc.toISOString(),
    };
  }

  /** Câu nhắc trùng cho đơn vị: chỉ so trong mục của chính đơn vị. */
  async function nhacTrung(kho: Tx, id: number, donViId: number): Promise<Pick<KetQuaLuuTaiSan, 'coTheTrung' | 'coTheTrungConNua' | 'coTheTrungChuaDoHet'>> {
    const ds = await docMucSoTen(kho, { donViId });
    const m = ds.find((x) => x.id === id);
    if (!m) return { coTheTrung: [], coTheTrungConNua: false, coTheTrungChuaDoHet: false };
    // Lọc theo mục, không theo đơn vị: nối hai lần với bảng mục thì chậm theo bình phương số mục.
    const giuRieng = await docGiuRieng(kho, { OR: [{ mucNhoId: id }, { mucLonId: id }] });
    const { trung, chuaDoHet } = trungVoi(m, ds, giuRieng, SO_CAU_NHAC + 1);
    return {
      coTheTrung: trung.slice(0, SO_CAU_NHAC).map((x) => ({ id: x.id, ma: x.ma, ten: x.ten, thongBao: cauNhacTrung(x.ma) })),
      coTheTrungConNua: trung.length > SO_CAU_NHAC || (trung.length > 0 && chuaDoHet),
      coTheTrungChuaDoHet: chuaDoHet,
    };
  }

  const ketQuaLuu = async (tx: Tx, id: number, donViId: number): Promise<KetQuaLuuTaiSan> => ({
    muc: await sangChiTiet(tx, await docMuc(tx, id, donViId), donViId),
    ...(await nhacTrung(tx, id, donViId)),
  });

  async function khoiCuaDonVi(kho: Tx, donViId: number, donViXem: number | null, daBo: boolean): Promise<TaiSanCuaDonVi> {
    const donVi = await docDonVi(kho, donViId);
    const { phan2 } = await docKhaiTaiSan(kho, donViId);
    const hn = homNay();
    const dong = await kho.mucTaiSan.findMany({ where: { donViId }, select: cotGon });
    const diaBanCua = await docDiaBanCuaMuc(kho, dong.map((m) => m.id));
    const bang = await docBangDonVi(kho);
    const tatCa = xepTheoMa(dong).map((m) => sangTomTat(m, bang.sapDiaBan(diaBanCua.get(m.id)), hn, donViXem));
    const khoi = (loai: LoaiTaiSan): KhoiTaiSan => {
      const cua = tatCa.filter((m) => m.loai === loai);
      return {
        tinhTrangKhai: phan2[loai === 'NHA_DAT' ? 'nhaDat' : 'duAn'].tinhTrangKhai,
        dem: demTaiSan(cua, hn),
        // Mục đã bị gộp nằm cuối khối.
        muc: cua.filter((m) => m.daBo === daBo).sort((a, b) => Number(a.daGop) - Number(b.daGop)),
        soDaBo: cua.filter((m) => m.daBo).length,
      };
    };
    return { donVi, homNay: hn, nhaDat: khoi('NHA_DAT'), duAn: khoi('DU_AN') };
  }

  // ---------- Đơn vị: đọc ----------

  /** Địa bàn để chọn. Người của Ban nhận mọi xã, phường. */
  async function diaBan(nguoi: NguoiThucHien): Promise<DiaBan[]> {
    if (!coMotTrongCacQuyen(nguoi.quyen, ['tai_san.cua_minh', 'du_lieu.xem_tat_ca'])) throw forbidden();
    return docDiaBanChon(db, nguoi.donViId === null ? null : await docDonVi(db, nguoi.donViId));
  }

  /** `daBo`: danh sách chỉ gồm mục đã bỏ; các số đếm không đổi. */
  async function cuaToi(nguoi: NguoiThucHien, tuyChon: { daBo?: boolean } = {}): Promise<TaiSanCuaDonVi> {
    const { donViId } = donViCua(nguoi);
    return khoiCuaDonVi(db, donViId, donViId, tuyChon.daBo ?? false);
  }

  async function motCuaToi(id: number, nguoi: NguoiThucHien): Promise<TaiSanChiTiet> {
    const { donViId } = donViCua(nguoi);
    return sangChiTiet(db, await docMuc(db, id, donViId), donViId);
  }

  // ---------- Đơn vị: ghi ----------

  function doiHoiPhienBan(m: { phienBan: number }, phienBan: number): void {
    if (m.phienBan !== phienBan) throw conflict(DA_DOI_NOI_KHAC);
  }

  function doiHoiChuaGop(m: DongTomTat): void {
    if (m.gopVaoId !== null) throw invalidState(`Phòng 2 đã gộp mục này vào ${m.gopVao!.ma} nên chỉ xem được.`);
  }
  function doiHoiSuaDuoc(m: DongTomTat): void {
    doiHoiChuaGop(m);
    if (m.boLuc !== null) throw invalidState('Mục này đã bỏ. Khôi phục mục trước khi sửa.');
  }

  /** Ghi có điều kiện theo phienBan đã đọc. */
  async function ghi(tx: Tx, m: { id: number; phienBan: number }, data: Prisma.MucTaiSanUncheckedUpdateManyInput): Promise<void> {
    const { count } = await tx.mucTaiSan.updateMany({
      where: { id: m.id, phienBan: m.phienBan },
      data: { ...data, phienBan: { increment: 1 }, capNhatLuc: bayGio() },
    });
    if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
  }

  async function ghiLichSu(
    tx: Tx,
    nguoi: NguoiThucHien,
    dong: readonly {
      mucTaiSanId: number;
      hanhDong: HanhDongTaiSan;
      tuTinhTrang?: TinhTrangTaiSan;
      denTinhTrang?: TinhTrangTaiSan;
      lienQuanId?: number;
      ghiChu?: string;
    }[],
  ): Promise<void> {
    const ai = await docNguoiGhi(tx, nguoi);
    const luc = bayGio();
    await tx.lichSuTaiSan.createMany({ data: dong.map((d) => ({ ...d, ...ai, luc })) });
  }

  /** Địa bàn hợp lệ của mục mới hoặc mục đang sửa. */
  async function kiemDiaBanVao(tx: Tx, loai: LoaiTaiSan, donVi: DonViTomTat, ids: number[] | null | undefined): Promise<number[]> {
    const chon = giaTriDat(kiemDiaBan(loai, donVi, ids));
    const co = await tx.donVi.count({
      where: { id: { in: chon }, loai: 'XA_PHUONG', laMau: donVi.laMau },
    });
    if (co !== chon.length) throw fieldError('diaBanIds', 'Địa bàn phải chọn trong danh sách xã, phường.');
    return chon;
  }

  async function tao(vao: VaoTaoTaiSan, nguoi: NguoiThucHien): Promise<KetQuaLuuTaiSan> {
    const { donViId } = donViCua(nguoi);
    return giaoDichCapMa(db, async (tx) => {
      const donVi = await docDonVi(tx, donViId);
      const vuot = await kiemSoMuc(tx, donViId, 1);
      if (vuot) throw invalidState(vuot);
      const noiDung = giaTriDat(kiemBieuTaiSan(vao, homNay()));
      const diaBanIds = await kiemDiaBanVao(tx, vao.loai, donVi, vao.diaBanIds);
      // Mục mới chưa thể có minh chứng.
      if (thieuMinhChungKhiXong(noiDung.ngayXuLyXong, 0)) throw loiThieuMinhChung();
      const [id] = await ghiMucMoi(tx, donVi, [{ ...noiDung, loai: vao.loai, diaBanIds }], await docNguoiGhi(tx, nguoi), null);
      return ketQuaLuu(tx, id!, donViId);
    });
  }

  const loiThieuMinhChung = () =>
    kiemTraKhongDat([{ path: 'ngayXuLyXong', message: CAU_XONG_THIEU_MINH_CHUNG }], CAU_XONG_THIEU_MINH_CHUNG);

  /** Địa bàn sau khi sửa. Địa bàn có thêm do gộp được giữ cho tới khi hủy gộp, để hủy gộp trả lại đúng. */
  async function diaBanSauSua(tx: Tx, m: DongChiTiet, vao: number[] | null | undefined): Promise<number[]> {
    const dangCo = m.diaBan.map((d) => d.diaBan.id);
    const doGop = cacDiaBanThem(m.diaBanThemKhiGop);
    const conCuaMuc = (ds: number[]): number[] => {
      if (ds.every((d) => doGop.includes(d))) throw fieldError('diaBanIds', CAU_HET_DIA_BAN);
      return ds;
    };
    const giongDangCo = !vao || (vao.length === dangCo.length && dangCo.every((d) => vao.includes(d)));
    if (giongDangCo) return conCuaMuc(dangCo);
    if (m.donVi.loai === 'XA_PHUONG') {
      giaTriDat(kiemDiaBan(m.loai, m.donVi, vao));
      return dangCo.includes(m.donVi.id) ? dangCo : [m.donVi.id, ...dangCo];
    }
    if (vao.length === 0) throw fieldError('diaBanIds', doGop.length > 0 ? CAU_HET_DIA_BAN : 'Chọn xã, phường nơi có mục này.');
    const chon = conCuaMuc(await kiemDiaBanVao(tx, m.loai, m.donVi, vao));
    const thieu = m.diaBan.find((d) => doGop.includes(d.diaBan.id) && !chon.includes(d.diaBan.id));
    if (thieu) {
      throw fieldError('diaBanIds', `Không bỏ được ${thieu.diaBan.ten}: địa bàn này có thêm khi Phòng 2 gộp mục khác vào mục này.`);
    }
    return chon;
  }

  /** Lưu mà không đổi gì thì không ghi, không tăng phienBan. */
  async function sua(id: number, vao: VaoSuaTaiSan, nguoi: NguoiThucHien): Promise<KetQuaLuuTaiSan> {
    const { donViId } = donViCua(nguoi);
    return giaoDich(db, async (tx) => {
      const m = await docMuc(tx, id, donViId);
      doiHoiPhienBan(m, vao.phienBan);
      doiHoiSuaDuoc(m);
      const noiDung = giaTriDat(kiemBieuTaiSan(vao, homNay()));
      const diaBanIds = await diaBanSauSua(tx, m, vao.diaBanIds);
      if (thieuMinhChungKhiXong(noiDung.ngayXuLyXong, m.minhChung.length)) throw loiThieuMinhChung();

      const dangCo = m.diaBan.map((d) => d.diaBan.id);
      const bo = dangCo.filter((d) => !diaBanIds.includes(d));
      const them = diaBanIds.filter((d) => !dangCo.includes(d));
      const doi = (Object.keys(noiDung) as (keyof NoiDungTaiSan)[]).some((k) => noiDung[k] !== m[k]);
      if (doi || bo.length + them.length > 0) {
        const tinhTrang = tinhTrangTaiSan(noiDung);
        await ghi(tx, m, { ...noiDung, tenSoSanh: tenSoSanh(noiDung.ten), tinhTrang });
        if (bo.length > 0) await tx.mucTaiSanDiaBan.deleteMany({ where: { mucTaiSanId: id, diaBanId: { in: bo } } });
        if (them.length > 0) await tx.mucTaiSanDiaBan.createMany({ data: them.map((diaBanId) => ({ mucTaiSanId: id, diaBanId })) });
        await ghiLichSu(tx, nguoi, [
          tinhTrang === m.tinhTrang
            ? { mucTaiSanId: id, hanhDong: 'SUA' }
            : { mucTaiSanId: id, hanhDong: 'DOI_TINH_TRANG', tuTinhTrang: m.tinhTrang, denTinhTrang: tinhTrang },
        ]);
      }
      return ketQuaLuu(tx, id, donViId);
    });
  }

  async function bo(id: number, vao: { phienBan: number; lyDo: string }, nguoi: NguoiThucHien): Promise<TaiSanChiTiet> {
    const { donViId } = donViCua(nguoi);
    return giaoDich(db, async (tx) => {
      const m = await docMuc(tx, id, donViId);
      doiHoiPhienBan(m, vao.phienBan);
      doiHoiChuaGop(m);
      if (m.boLuc !== null) throw invalidState('Mục này đã bỏ.');
      if ((await tx.mucTaiSan.count({ where: { gopVaoId: id } })) > 0) {
        throw invalidState('Phòng 2 đã gộp mục khác vào mục này nên không bỏ được. Cần bỏ thì đề nghị Phòng 2 hủy gộp trước.');
      }
      const lyDoBo = giaTriDat(kiemLyDo(vao.lyDo, 'Ghi lý do bỏ mục này.'));
      await ghi(tx, m, { boLuc: bayGio(), boBoiId: nguoi.taiKhoanId, lyDoBo });
      await xoaNhap(tx, id);
      await ghiLichSu(tx, nguoi, [{ mucTaiSanId: id, hanhDong: 'BO', ghiChu: lyDoBo }]);
      return sangChiTiet(tx, await docMuc(tx, id, donViId), donViId);
    });
  }

  /** Lý do bỏ cũ vẫn còn trong lịch sử. */
  async function khoiPhuc(id: number, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<KetQuaLuuTaiSan> {
    const { donViId } = donViCua(nguoi);
    return giaoDich(db, async (tx) => {
      const m = await docMuc(tx, id, donViId);
      doiHoiPhienBan(m, vao.phienBan);
      if (m.boLuc === null) throw invalidState('Mục này chưa bỏ nên không có gì để khôi phục.');
      await ghi(tx, m, { boLuc: null, boBoiId: null, lyDoBo: null });
      await tx.khaiKhongCo.deleteMany({ where: { donViId, loai: m.loai } });
      await ghiLichSu(tx, nguoi, [{ mucTaiSanId: id, hanhDong: 'KHOI_PHUC' }]);
      return ketQuaLuu(tx, id, donViId);
    });
  }

  /** Đánh dấu hoặc bỏ dấu "Đơn vị không có". Làm lại lần nữa không phải lỗi. */
  async function datKhongCo(vao: { loai: LoaiTaiSan; khongCo: boolean }, nguoi: NguoiThucHien): Promise<TaiSanCuaDonVi> {
    const { donViId } = donViCua(nguoi);
    const { loai } = vao;
    return giaoDich(db, async (tx) => {
      if (vao.khongCo) {
        const soMuc = await tx.mucTaiSan.count({ where: { donViId, loai, boLuc: null } });
        if (soMuc > 0) {
          throw invalidState(`Đơn vị đang có ${soMuc} mục loại này. Bỏ các mục khai nhầm trước khi đánh dấu không có.`);
        }
        await tx.khaiKhongCo.upsert({
          where: { donViId_loai: { donViId, loai } },
          create: { donViId, loai, luc: bayGio(), boiId: nguoi.taiKhoanId },
          update: {},
        });
      } else await tx.khaiKhongCo.deleteMany({ where: { donViId, loai } });
      return khoiCuaDonVi(tx, donViId, donViId, false);
    });
  }

  // ---------- Minh chứng ----------

  function doiHoiThemDuoc(m: DongChiTiet, loai: VaoMinhChung['loai'] | 'TEP'): void {
    doiHoiSuaDuoc(m);
    const loi = loiThemMinhChungTaiSan(loai, m.minhChung);
    if (loi) throw invalidState(loi);
  }

  const ghiMinhChung = async (
    tx: Tx,
    m: DongChiTiet,
    nguoi: NguoiThucHien,
    data: Omit<Prisma.MinhChungUncheckedCreateInput, 'mucTaiSanId' | 'taoBoiId' | 'taoLuc'>,
  ): Promise<void> => {
    await ghi(tx, m, {});
    await tx.minhChung.create({ data: { ...data, mucTaiSanId: m.id, taoBoiId: nguoi.taiKhoanId, taoLuc: bayGio() } });
    await ghiLichSu(tx, nguoi, [{ mucTaiSanId: m.id, hanhDong: 'SUA', ghiChu: 'Thêm minh chứng' }]);
  };

  async function themMinhChung(id: number, vao: VaoMinhChung, nguoi: NguoiThucHien): Promise<TaiSanChiTiet> {
    const { donViId } = donViCua(nguoi);
    return giaoDich(db, async (tx) => {
      const m = await docMuc(tx, id, donViId);
      doiHoiThemDuoc(m, vao.loai);
      const noiDung = vao.loai === 'VAN_BAN' ? giaTriDat(kiemVanBan(vao, homNay())) : {};
      await ghiMinhChung(tx, m, nguoi, { ...noiDung, loai: vao.loai });
      return sangChiTiet(tx, await docMuc(tx, id, donViId), donViId);
    });
  }

  /** Một tệp PDF là một minh chứng. Mọi điều kiện được kiểm TRƯỚC khi đọc `vao.luong`, rồi kiểm lại lúc ghi. */
  async function themTep(id: number, vao: TepGuiLen, nguoi: NguoiThucHien): Promise<TaiSanChiTiet> {
    const nguoiDonVi = donViCua(nguoi);
    const { donViId } = nguoiDonVi;
    doiHoiThemDuoc(await docMuc(db, id, donViId), 'TEP');
    return tep.nhan(vao, nguoiDonVi, async (tx, tepId) => {
      const m = await docMuc(tx, id, donViId);
      doiHoiThemDuoc(m, 'TEP');
      await ghiMinhChung(tx, m, nguoi, { loai: 'TEP', tepId });
      return sangChiTiet(tx, await docMuc(tx, id, donViId), donViId);
    });
  }

  async function xoaMinhChung(id: number, minhChungId: number, nguoi: NguoiThucHien): Promise<TaiSanChiTiet> {
    const { donViId } = donViCua(nguoi);
    const { ket, maLuu } = await giaoDich(db, async (tx) => {
      const m = await docMuc(tx, id, donViId);
      const minhChung = m.minhChung.find((x) => x.id === minhChungId);
      if (!minhChung) throw notFound('Không tìm thấy minh chứng này.');
      doiHoiSuaDuoc(m);
      if (thieuMinhChungKhiXong(m.ngayXuLyXong, m.minhChung.length - 1)) throw invalidState(CAU_XOA_MINH_CHUNG_CUOI);
      await ghi(tx, m, {});
      await tx.minhChung.delete({ where: { id: minhChungId } });
      const maLuu = minhChung.tep === null ? [] : [await tep.xoaDong(tx, minhChung.tep.id, nguoi)];
      await ghiLichSu(tx, nguoi, [{ mucTaiSanId: id, hanhDong: 'SUA', ghiChu: 'Xóa minh chứng' }]);
      return { ket: await sangChiTiet(tx, await docMuc(tx, id, donViId), donViId), maLuu };
    });
    await tep.xoaTrenDia(maLuu);
    return ket;
  }

  // ---------- Ban: đọc ----------

  const docTheoIds = async (kho: Tx, ids: number[]): Promise<TaiSanTomTat[]> => {
    if (ids.length === 0) return [];
    const hn = homNay();
    const dong = await kho.mucTaiSan.findMany({ where: { id: { in: ids } }, select: cotTomTat });
    return theoThuTu(ids, dong).map((m) => sangTomTat(m, sapDiaBan(m), hn, null));
  };

  async function danhSach(loc: LocTrangTaiSan, nguoi: NguoiThucHien): Promise<TrangTaiSan> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const hn = homNay();
    const khop = khopTuKhoa(loc.tuKhoa);
    // Lượt đầu chỉ lấy cột để sắp và đếm; đủ nội dung chỉ đọc cho trang đang xem.
    const muc = xepTheoMa(
      (
        await db.mucTaiSan.findMany({
          where: dieuKienLoc(loc, hn),
          select: { id: true, ma: true, ten: true, loai: true, tinhTrang: true, hanXuLy: true, donViId: true },
        })
      ).filter(khop),
    );
    type Muc = (typeof muc)[number];
    const diaBanCua = loc.xemTheo === 'dia-ban' ? await docDiaBanCuaMuc(db, muc.map((m) => m.id)) : null;
    // Mục đã theo thứ tự mã, nên chỉ cần xếp các nhóm: 5.000 dự án trên 30 xã là 150.000 dòng, sắp từng dòng thì rất chậm.
    const cuaNhom = new Map<number, Muc[]>();
    let total = 0;
    for (const m of muc) {
      for (const id of diaBanCua ? (diaBanCua.get(m.id) ?? []) : [m.donViId]) {
        if (diaBanCua && loc.diaBanId !== undefined && id !== loc.diaBanId) continue;
        const ds = cuaNhom.get(id);
        if (ds) ds.push(m);
        else cuaNhom.set(id, [m]);
        total++;
      }
    }
    const trang: { nhom: DonViTomTat; m: Muc }[] = [];
    let boQua = (loc.page - 1) * loc.pageSize;
    for (const n of (await docBangDonVi(db)).theoThuTu) {
      const ds = cuaNhom.get(n.id) ?? [];
      for (const m of ds.slice(boQua, boQua + loc.pageSize - trang.length)) trang.push({ nhom: n, m });
      boQua = Math.max(0, boQua - ds.length);
      if (trang.length >= loc.pageSize) break;
    }
    const theoId = new Map((await docTheoIds(db, [...new Set(trang.map((d) => d.m.id))])).map((m) => [m.id, m]));
    // Bộ lọc đã chọn sẵn đang tính, đã bỏ hay đã gộp: số của nhóm là số dòng người xem đang thấy.
    const dem = (ds: Muc[], loai: LoaiTaiSan) =>
      demTaiSan(ds.filter((m) => m.loai === loai).map((m) => ({ ...m, daBo: false, daGop: false })), hn);
    const nhom = [...new Map(trang.map((d) => [d.nhom.id, d.nhom])).values()].map((n): NhomTaiSan => {
      const ds = cuaNhom.get(n.id)!;
      return { id: n.id, ten: n.ten, nhaDat: dem(ds, 'NHA_DAT'), duAn: dem(ds, 'DU_AN') };
    });
    return {
      data: trang.flatMap((d) => {
        const m = theoId.get(d.m.id);
        return m ? [{ nhomId: d.nhom.id, muc: m }] : [];
      }),
      nhom,
      meta: { page: loc.page, pageSize: loc.pageSize, total, soMuc: muc.length },
    };
  }

  /** Tám số của toàn tỉnh và tình hình khai. */
  async function dem(nguoi: NguoiThucHien): Promise<TaiSanToanTinh> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const hn = homNay();
    const muc = await db.mucTaiSan.findMany({
      where: { boLuc: null },
      select: { loai: true, donViId: true, tinhTrang: true, hanXuLy: true, gopVaoId: true },
    });
    const khongCo = await db.khaiKhongCo.findMany({ select: { donViId: true, loai: true } });
    const donVi = (await db.donVi.findMany({ where: PHAI_KHAI, select: cotDonViTomTat })).sort(theoDonVi);
    const mot = (loai: LoaiTaiSan): DemToanTinh => {
      const cua = muc.filter((m) => m.loai === loai);
      const coMuc = new Set(cua.map((m) => m.donViId));
      const danhDau = new Set(khongCo.filter((k) => k.loai === loai).map((k) => k.donViId));
      const theo = gom(donVi, (d) => tinhTrangKhai(coMuc.has(d.id) ? 1 : 0, danhDau.has(d.id)));
      const chuaKhai = theo.get('CHUA_KHAI') ?? [];
      return {
        dem: demTaiSan(cua.map((m) => ({ ...m, daBo: false, daGop: m.gopVaoId !== null })), hn),
        khai: { coMuc: theo.get('CO_MUC')?.length ?? 0, khongCo: theo.get('KHONG_CO')?.length ?? 0, chuaKhai: chuaKhai.length },
        donViChuaKhai: chuaKhai.map(sangDonViTomTat),
      };
    };
    return { homNay: hn, nhaDat: mot('NHA_DAT'), duAn: mot('DU_AN') };
  }

  async function coTheTrung(loc: { page: number; pageSize: number }, nguoi: NguoiThucHien): Promise<TrangCoTheTrung> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const { cap, chuaDoHet } = doCapCoTheTrung(await docMucSoTen(db, {}), { giuRieng: await docGiuRieng(db) });
    const trang = catTrang(cap, loc.page, loc.pageSize);
    const theoId = new Map((await docTheoIds(db, [...new Set(trang.flatMap((c) => [c.aId, c.bId]))])).map((m) => [m.id, m]));
    return {
      data: trang.flatMap((c) => {
        const [a, b] = [theoId.get(c.aId), theoId.get(c.bId)];
        return a && b ? [{ a, b }] : [];
      }),
      meta: { page: loc.page, pageSize: loc.pageSize, total: cap.length, chuaDoHet },
    };
  }

  async function chiTietBan(kho: Tx, id: number): Promise<TaiSanChiTietBan> {
    const m = await docMuc(kho, id);
    const gopTu = await kho.mucTaiSan.findMany({ where: { gopVaoId: id }, select: cotChiTiet, orderBy: { id: 'asc' } });
    const mucDaGop: TaiSanChiTiet[] = [];
    for (const g of gopTu) mucDaGop.push(await sangChiTiet(kho, g, null));
    const cap = await kho.capGiuRieng.findMany({ where: { OR: [{ mucNhoId: id }, { mucLonId: id }] } });
    let trung: MucSoTen[] = [];
    let chuaDoHet = false;
    if (m.boLuc === null && m.gopVaoId === null) {
      const diaBanIds = m.diaBan.map((d) => d.diaBan.id);
      const cungNoi = await docMucSoTen(kho, { loai: m.loai, diaBan: { some: { diaBanId: { in: diaBanIds } } } });
      const giuRieng = new Set(cap.map((c) => khoaCap(c.mucNhoId, c.mucLonId)));
      ({ trung, chuaDoHet } = trungVoi({ id, loai: m.loai, tenSoSanh: tenSoSanh(m.ten), diaBanIds }, cungNoi, giuRieng));
    }
    return {
      ...(await sangChiTiet(kho, m, null)),
      mucDaGop,
      coTheTrung: await docTheoIds(kho, trung.slice(0, SO_TRUNG_HIEN).map((x) => x.id)),
      coTheTrungTong: trung.length,
      coTheTrungChuaDoHet: chuaDoHet,
      giuRiengVoi: await docTheoIds(kho, cap.map((c) => (c.mucNhoId === id ? c.mucLonId : c.mucNhoId))),
    };
  }

  async function mot(id: number, nguoi: NguoiThucHien): Promise<TaiSanChiTietBan> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return chiTietBan(db, id);
  }

  /** Khối "Dự án, nhà đất" của Hồ sơ đơn vị. */
  async function cuaDonVi(donViId: number, nguoi: NguoiThucHien): Promise<TaiSanCuaDonVi> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return khoiCuaDonVi(db, donViId, null, false);
  }

  // ---------- Phòng 2 ----------

  /** Hai mục khác nhau, cùng loại, đang tính. */
  function doiHoiSoSanhDuoc(a: DongTomTat, b: DongTomTat): void {
    if (a.loai !== b.loai) throw invalidState('Hai mục khác loại nên không gộp, không giữ riêng được.');
    for (const m of [a, b]) {
      if (m.boLuc !== null) throw invalidState(`Mục ${m.ma} đã bỏ.`);
      if (m.gopVaoId !== null) throw invalidState(`Mục ${m.ma} đã gộp vào ${m.gopVao!.ma}. Hủy gộp trước.`);
    }
  }

  /**
   * Mẫu và thật không trộn: xóa dữ liệu mẫu rồi thì mục thật không được trỏ tới tài khoản hay mục đã xóa.
   * `cauTron` null: lệnh gỡ một cặp mẫu và thật đã lỡ có thì vẫn cho.
   */
  async function doiHoiKhongTronMau(tx: Tx, nguoi: NguoiThucHien, a: DongTomTat, b: DongTomTat, cauTron: string | null): Promise<void> {
    if (cauTron !== null && a.donVi.laMau !== b.donVi.laMau) throw invalidState(cauTron);
    await doiHoiMauChiTrenMau(tx, nguoi, [a.donVi, b.donVi]);
  }

  const nhatKyHaiMuc = (
    tx: Tx,
    hanhDong: 'tai_san.gop' | 'tai_san.huy_gop' | 'tai_san.giu_rieng' | 'tai_san.bo_giu_rieng',
    nguoi: NguoiThucHien,
    a: DongTomTat,
    b: DongTomTat,
  ): Promise<void> =>
    ghiNhatKy(tx, {
      hanhDong,
      nguoi,
      doiTuong: `tai_san:${a.id}`,
      chiTiet: { maMuc: a.ma, maMucKia: b.ma, maDonVi: a.donVi.id, maDonViKia: b.donVi.id },
    });

  /** Trả chi tiết mục giữ lại. Mục `gopId` không đổi trường nào ngoài ba cột gộp. */
  async function gop(
    vao: { giuId: number; gopId: number; phienBanGiu: number; phienBanGop: number },
    nguoi: NguoiThucHien,
  ): Promise<TaiSanChiTietBan> {
    doiHoiQuyen(nguoi, 'tham_dinh.thuc_hien');
    const { giuId, gopId } = vao;
    if (giuId === gopId) throw fieldError('gopId', 'Chọn hai mục khác nhau để gộp.');
    return giaoDich(db, async (tx) => {
      const [giu, gopVao] = [await docMuc(tx, giuId), await docMuc(tx, gopId)];
      doiHoiPhienBan(giu, vao.phienBanGiu);
      doiHoiPhienBan(gopVao, vao.phienBanGop);
      doiHoiSoSanhDuoc(giu, gopVao);
      await doiHoiKhongTronMau(tx, nguoi, giu, gopVao, 'Không gộp mục của dữ liệu mẫu với mục thật.');
      if ((await tx.mucTaiSan.count({ where: { gopVaoId: gopId } })) > 0) {
        throw invalidState(`Đã có mục khác gộp vào ${gopVao.ma}. Chọn giữ ${gopVao.ma}, hoặc hủy các lần gộp đó trước.`);
      }
      const dangCo = giu.diaBan.map((d) => d.diaBan.id);
      const them = gopVao.diaBan.map((d) => d.diaBan.id).filter((d) => !dangCo.includes(d));
      if (giu.loai === 'NHA_DAT' && them.length > 0) throw invalidState('Hai mục nhà, đất khác xã, phường nên không gộp được.');
      if (dangCo.length + them.length > SO_DIA_BAN_TOI_DA) {
        throw invalidState(`Gộp xong mục có ${dangCo.length + them.length} xã, phường, quá mức ${SO_DIA_BAN_TOI_DA} của một dự án.`);
      }
      const diaBanThemKhiGop = docDiaBanThem(giu.diaBanThemKhiGop);
      if (them.length > 0) {
        diaBanThemKhiGop[gopId] = them;
        await tx.mucTaiSanDiaBan.createMany({ data: them.map((diaBanId) => ({ mucTaiSanId: giuId, diaBanId })) });
      }
      await ghi(tx, giu, them.length > 0 ? { diaBanThemKhiGop } : {});
      await ghi(tx, gopVao, { gopVaoId: giuId, gopLuc: bayGio(), gopBoiId: nguoi.taiKhoanId });
      await xoaNhap(tx, gopId);
      await ghiLichSu(tx, nguoi, [
        { mucTaiSanId: giuId, hanhDong: 'GOP', lienQuanId: gopId },
        { mucTaiSanId: gopId, hanhDong: 'GOP', lienQuanId: giuId },
      ]);
      await nhatKyHaiMuc(tx, 'tai_san.gop', nguoi, giu, gopVao);
      return chiTietBan(tx, giuId);
    });
  }

  /** `id`: mục đã bị gộp. Trả chi tiết của chính mục đó sau khi hủy. */
  async function huyGop(id: number, vao: { phienBan: number; lyDo: string }, nguoi: NguoiThucHien): Promise<TaiSanChiTietBan> {
    doiHoiQuyen(nguoi, 'tham_dinh.thuc_hien');
    return giaoDich(db, async (tx) => {
      const m = await docMuc(tx, id);
      doiHoiPhienBan(m, vao.phienBan);
      if (m.gopVaoId === null) throw invalidState('Mục này chưa gộp vào mục nào.');
      const giu = await docMuc(tx, m.gopVaoId);
      await doiHoiKhongTronMau(tx, nguoi, giu, m, null);
      const lyDo = giaTriDat(kiemLyDo(vao.lyDo, 'Ghi lý do hủy gộp.'));

      const { [id]: daThem = [], ...diaBanThemKhiGop } = docDiaBanThem(giu.diaBanThemKhiGop);
      const conGop = await tx.mucTaiSan.findMany({
        where: { gopVaoId: giu.id, id: { not: id } },
        select: { id: true, diaBan: { select: { diaBanId: true } } },
        orderBy: { id: 'asc' },
      });
      const bo: number[] = [];
      for (const d of daThem) {
        // Mục gộp khác cũng nằm ở địa bàn này: giữ lại và chuyển ghi chép sang mục đó, để lần hủy sau bỏ đúng.
        const can = conGop.find((g) => g.diaBan.some((x) => x.diaBanId === d));
        if (can) (diaBanThemKhiGop[can.id] ??= []).push(d);
        else bo.push(d);
      }
      // Phòng dữ liệu đã lỡ sai: một mục không có địa bàn thì không hiện ở xã nào.
      if (giu.diaBan.every((d) => bo.includes(d.diaBan.id))) {
        throw invalidState(
          `Hủy gộp lúc này thì ${giu.ma} không còn xã, phường nào. Đề nghị đơn vị khai ${giu.ma} chọn lại địa bàn trước.`,
        );
      }
      if (bo.length > 0) await tx.mucTaiSanDiaBan.deleteMany({ where: { mucTaiSanId: giu.id, diaBanId: { in: bo } } });
      await ghi(tx, giu, daThem.length > 0 ? { diaBanThemKhiGop } : {});
      await ghi(tx, m, { gopVaoId: null, gopLuc: null, gopBoiId: null });
      await ghiLichSu(tx, nguoi, [
        { mucTaiSanId: giu.id, hanhDong: 'HUY_GOP', lienQuanId: id, ghiChu: lyDo },
        { mucTaiSanId: id, hanhDong: 'HUY_GOP', lienQuanId: giu.id, ghiChu: lyDo },
      ]);
      await nhatKyHaiMuc(tx, 'tai_san.huy_gop', nguoi, giu, m);
      return chiTietBan(tx, id);
    });
  }

  /** Không đổi mục nào, nên không tăng phienBan. Đã giữ riêng (hoặc đã bỏ) từ trước thì không ghi thêm. */
  async function datGiuRieng(vao: { aId: number; bId: number }, giuRieng: boolean, nguoi: NguoiThucHien): Promise<CapCoTheTrung> {
    doiHoiQuyen(nguoi, 'tham_dinh.thuc_hien');
    const { aId, bId } = vao;
    if (aId === bId) throw fieldError('bId', 'Chọn hai mục khác nhau.');
    return giaoDich(db, async (tx) => {
      const [a, b] = [await docMuc(tx, aId), await docMuc(tx, bId)];
      await doiHoiKhongTronMau(tx, nguoi, a, b, giuRieng ? 'Không giữ riêng mục của dữ liệu mẫu với mục thật.' : null);
      const khoa = { mucNhoId: Math.min(aId, bId), mucLonId: Math.max(aId, bId) };
      const co = (await tx.capGiuRieng.count({ where: khoa })) > 0;
      if (co !== giuRieng) {
        if (giuRieng) {
          doiHoiSoSanhDuoc(a, b);
          await tx.capGiuRieng.create({ data: { ...khoa, luc: bayGio(), boiId: nguoi.taiKhoanId } });
        } else await tx.capGiuRieng.delete({ where: { mucNhoId_mucLonId: khoa } });
        const hanhDong = giuRieng ? 'GIU_RIENG' : 'BO_GIU_RIENG';
        await ghiLichSu(tx, nguoi, [
          { mucTaiSanId: aId, hanhDong, lienQuanId: bId },
          { mucTaiSanId: bId, hanhDong, lienQuanId: aId },
        ]);
        await nhatKyHaiMuc(tx, giuRieng ? 'tai_san.giu_rieng' : 'tai_san.bo_giu_rieng', nguoi, a, b);
      }
      const hn = homNay();
      return { a: sangTomTat(a, sapDiaBan(a), hn, null), b: sangTomTat(b, sapDiaBan(b), hn, null) };
    });
  }
  const giuRieng = (vao: { aId: number; bId: number }, nguoi: NguoiThucHien) => datGiuRieng(vao, true, nguoi);
  const boGiuRieng = (vao: { aId: number; bId: number }, nguoi: NguoiThucHien) => datGiuRieng(vao, false, nguoi);

  return {
    diaBan,
    cuaToi,
    motCuaToi,
    tao,
    sua,
    bo,
    khoiPhuc,
    datKhongCo,
    themMinhChung,
    themTep,
    xoaMinhChung,
    danhSach,
    dem,
    coTheTrung,
    mot,
    cuaDonVi,
    gop,
    huyGop,
    giuRieng,
    boGiuRieng,
  };
}
export type TaiSanService = ReturnType<typeof taoTaiSanService>;
