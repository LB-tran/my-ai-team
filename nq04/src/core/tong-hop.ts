// Bộ tính tổng hợp duy nhất của Ban (ARCHITECTURE.md mục 20.1, 20.2). Hàm thuần: ảnh chụp vào, mọi con số ra.
//
// Con số nào bấm được cũng sinh từ `khoa` của nó: tính ra danh sách đơn vị trước, con số là số dòng hoặc tổng của danh sách
// đó. Vì vậy số trên trang và danh sách mở ra từ số đó không thể lệch nhau.
import { oCuaDonVi, soDauQuySau, tinhSoTuTinh, viecThuongXuyen } from './bao-cao';
import type { SoDauQuy } from './bao-cao';
import { trungVi } from './canh-bao';
import type { NguongCanhBao } from './canh-bao';
import { boDau, chuanHoaTen } from './chuan-hoa';
import { damNhatCuaCot } from './dam-nhat';
import { O_DON, O_THU_HOI, apDungChoKy, boHieuLuc } from './danh-muc';
import type { ChiTieuCoKy, HieuLuc, NhiemVuCoKy } from './danh-muc';
import { CAC_LOAI_DON_VI, CAC_LOAI_TAI_SAN, CAC_MA_SO_TU_TINH, CAC_PHAM_VI_LOAI, CAC_TINH_TRANG_NOP, CAC_VIEC_CAN_XU_LY } from './kieu';
import type {
  BangDonVi,
  BieuSoRieng,
  ChiTieu,
  DanhSachCuaSo,
  DanhSachKhoKhan,
  DauTongHop,
  DemNhomViec,
  DemTaiSan,
  DemThuongXuyen,
  DonViTomTat,
  DongBangDonVi,
  DongTinhHinh,
  HangSoLieuHoSo,
  HoSoDonVi,
  KhoKhanDeXuat,
  KieuChiTieu,
  KyBaoCao,
  LoaiTaiSan,
  LocBangDonVi,
  MaSoTuTinh,
  MaViecCanXuLy,
  Ngay,
  NhiemVu,
  NhomNhiemVu,
  NhomRiengTongHop,
  OTuTinhTongHop,
  PhamViLoai,
  SoBam,
  SoCaNam,
  SoLieuTongHop,
  SoTuTinh,
  SoTuTinhTongHop,
  TaiSanTongHop,
  ThongKeO,
  TinhHinhKy,
  TinhTrangKhai,
  TinhTrangNop,
  TinhTrangViec,
  TongQuan,
  TrangThaiBaoCao,
  TrangThaiViec,
  ViecCanXuLy,
  ViecChungTongHop,
} from './kieu';
import { quyLienTruoc, tenKyTrongCau } from './ky';
import { TEN_LOAI_TAI_SAN, TEN_NHOM_VIEC, TEN_PHAM_VI_LOAI, TEN_SO_TU_TINH, TEN_TINH_TRANG_KHAI, tenKy } from './nhan';
import { hienSo, hienTienTrieu } from './so';
import { CAC_NHOM_DEM, nhomDem } from './viec';
import type { NhomDem } from './viec';

export const SO_DON_VI_TOI_THIEU_MUC_GIUA = 3;
export const KHOA_TOI_DA = 100;
export const CAU_CHUA_CO_SO_SANH = 'Chưa có số để so sánh';
/** Hai mảnh của câu khi hai quý tính trên số đơn vị khác nhau. */
export const CAU_CHUA_SO_SANH_DUOC = 'Chưa so sánh được';
export const CAU_CHENH_TAM_TINH = 'Chênh lệch tạm tính';
export const TEN_DONG_CONG = 'Cộng (báo cáo đã xác nhận)';

// ---------- Ảnh chụp ----------

export interface ViecAnh {
  tinhTrang: TinhTrangViec;
  /** Null: đơn vị chưa khai. */
  trangThai: TrangThaiViec | null;
  ngayXong: Ngay | null;
  lyDoCham: string | null;
}
export interface DonViAnh {
  donVi: DonViTomTat;
  tenKhongDau: string;
  bieuSoRieng: BieuSoRieng | null;
  nhapSo: boolean;
  laDonViCuaBan: boolean;
  /** Chỉ đơn vị có tài khoản mới phải khai dự án, nhà đất. */
  coTaiKhoan: boolean;
  /** Mọi việc của đơn vị, theo thứ tự danh mục, kèm phần lặp lại của việc đã ẩn. */
  nhiemVu: readonly NhiemVuCoKy[];
  /** Theo id nhiệm vụ, đủ mọi việc có thời hạn của đơn vị kể cả việc chưa khai. */
  viec: ReadonlyMap<number, ViecAnh>;
  nen: { trangThai: TrangThaiBaoCao; conPhaiThuHoi: number | null; donTon: number | null; nopSauHan: boolean } | null;
  taiSan: Readonly<Record<LoaiTaiSan, { dem: DemTaiSan; khai: TinhTrangKhai }>>;
}
export interface BaoCaoAnh {
  kyId: number;
  donViId: number;
  trangThai: TrangThaiBaoCao;
  nopSauHan: boolean;
  /** Theo mã ô. Thiếu mã: đơn vị chưa nhập ô đó. */
  so: ReadonlyMap<string, number | null>;
  /** id các việc thường xuyên đã ghi kết quả. */
  ketQua: ReadonlySet<number>;
  khoKhan: string | null;
  deXuat: string | null;
}
export interface AnhChup {
  homNay: Ngay;
  /** Đã sắp theo loại rồi tên. */
  donVi: readonly DonViAnh[];
  /** Danh mục như docDanhMuc() trả: việc đã ẩn chỉ còn phần lặp lại. */
  nhom: readonly (NhomNhiemVu & { nhiemVu: readonly NhiemVuCoKy[] })[];
  /** Kể cả ô đã ẩn. */
  chiTieu: readonly ChiTieuCoKy[];
  /** Kỳ quý đã từng mở, cũ trước mới sau. */
  ky: readonly KyBaoCao[];
  kyNen: KyBaoCao | null;
  baoCao: readonly BaoCaoAnh[];
  nguong: NguongCanhBao;
}

// ---------- Quy tắc nhỏ ----------

/** Kỳ đang mở gần nhất; không có thì kỳ đã khóa gần nhất (mục 20.8). */
export const kyMacDinh = <K extends Pick<KyBaoCao, 'trangThai'>>(cuTruocMoiSau: readonly K[]): K | null =>
  cuTruocMoiSau.filter((k) => k.trangThai === 'DANG_MO').at(-1) ?? cuTruocMoiSau.at(-1) ?? null;

const hienTheoKieu = (n: number, kieu: KieuChiTieu): string => (kieu === 'TIEN' ? hienTienTrieu(n) : hienSo(n));

/** Mức giữa có thể lẻ nửa đơn vị: "2,5". Tiền đã làm tròn tới nghìn đồng, hiện theo triệu đồng. */
export const hienMucGiua = (n: number, kieu: KieuChiTieu): string =>
  Number.isInteger(n) ? hienTheoKieu(n, kieu) : `${hienSo(Math.floor(n))},5`;

/** Một chữ số thập phân, bỏ ",0": 11 và 2 → "5,5"; 10 và 5 → "2". */
export function hienThuong(tu: number, mau: number): string {
  const phanMuoi = Math.round((tu * 10) / mau);
  return hienSo(Math.floor(phanMuoi / 10)) + (phanMuoi % 10 === 0 ? '' : `,${phanMuoi % 10}`);
}

/**
 * Câu so với quý trước (mục 20.2.5, 20.14 điểm 4). `soDonVi`: số đơn vị đã xác nhận mà mỗi quý tính trên đó. Hai số này khác
 * nhau thì chênh lệch không phải tăng, giảm thật, nên nói điều đó trước và không ghi số lần.
 */
export function cauSoSanh(
  nay: { giaTri: number | null; tenKy: string },
  truoc: { giaTri: number | null; tenKy: string } | null,
  kieu: KieuChiTieu,
  soDonVi: { nay: number; truoc: number },
): string {
  if (nay.giaTri === null || truoc === null || truoc.giaTri === null) return CAU_CHUA_CO_SO_SANH;
  const [n, t] = [nay.giaTri, truoc.giaTri];
  const chenh = hienTheoKieu(Math.abs(n - t), kieu);
  if (soDonVi.nay !== soDonVi.truoc) {
    const tren = `${nay.tenKy} tính trên ${hienSo(soDonVi.nay)} đơn vị, ${truoc.tenKy} tính trên ${hienSo(soDonVi.truoc)} đơn vị`;
    return `${CAU_CHUA_SO_SANH_DUOC}: ${tren}. ${CAU_CHENH_TAM_TINH}: ${n === t ? 'không đổi' : `${n > t ? 'tăng' : 'giảm'} ${chenh}`}.`;
  }
  const voi = `so với ${truoc.tenKy}`;
  if (n > t) return `Tăng ${chenh} ${voi}${t > 0 && n >= 2 * t ? `, tăng gấp ${hienThuong(n, t)} lần` : ''}`;
  if (n < t) return `Giảm ${chenh} ${voi}${n > 0 && t >= 2 * n ? `, giảm ${hienThuong(t, n)} lần` : ''}`;
  return `Không đổi ${voi}`;
}

/** "còn 5 ngày", "đã quá hạn nộp 5 ngày". */
export function cauHanNop(hanNop: Ngay, homNay: Ngay): string {
  const n = Math.round((Date.parse(`${hanNop}T00:00:00Z`) - Date.parse(`${homNay}T00:00:00Z`)) / 86_400_000);
  return n >= 0 ? `còn ${n} ngày` : `đã quá hạn nộp ${-n} ngày`;
}

// ---------- Khóa của con số (20.2.9) ----------

type PhanSo = { tu: number; mau: number };
type KetQuaSo = Omit<DanhSachCuaSo, 'khoa'>;
type DongSo = KetQuaSo['dong'][number];

const NHOM_BAO_CAO = [...CAC_TINH_TRANG_NOP, 'NOP_SAU_HAN', 'TAT_CA'] as const;
type NhomBaoCao = (typeof NHOM_BAO_CAO)[number];
const NHOM_NEN = [...NHOM_BAO_CAO, 'CHUA_XAC_NHAN'] as const;
type NhomNen = (typeof NHOM_NEN)[number];
const PHAN_THUONG_XUYEN = ['DA_XAC_NHAN', 'DA_BAO_CAO', 'CON_LAI'] as const;
const CAC_TINH_TRANG_KHAI = ['CO_MUC', 'KHONG_CO', 'CHUA_KHAI'] as const;
const O_TAI_SAN = ['TONG', 'CHUA_CO_PHUONG_AN', 'DA_CO_PHUONG_AN', 'DA_XU_LY_XONG', 'QUA_HAN'] as const;
type OTaiSan = (typeof O_TAI_SAN)[number];
/** Hai số tồn của cả năm, không cộng dồn. */
const SO_TON = ['THU_HOI_CUOI', 'DON_CUOI'] as const satisfies readonly MaSoTuTinh[];
type SoTon = (typeof SO_TON)[number];
const laSoTon = (ma: string): ma is SoTon => (SO_TON as readonly string[]).includes(ma);

const TEN_NHOM_BAO_CAO: Readonly<Record<NhomNen, string>> = {
  DA_XAC_NHAN: 'Đơn vị đã được xác nhận',
  DA_GUI: 'Đơn vị đã gửi, chờ xác nhận',
  TRA_LAI: 'Đơn vị bị trả lại',
  CHUA_NOP: 'Đơn vị chưa nộp',
  NOP_SAU_HAN: 'Đơn vị nộp sau hạn',
  TAT_CA: 'Mọi đơn vị',
  CHUA_XAC_NHAN: 'Đơn vị chưa được xác nhận',
};
const TEN_VIEC_CAN_XU_LY: Readonly<Record<MaViecCanXuLy, string>> = {
  VIEC_QUA_HAN: 'Đơn vị có việc quá hạn',
  THIEU_BAN_KE_HOACH: 'Đơn vị thiếu bản kế hoạch',
  VIEC_CHO_XAC_NHAN: 'Đơn vị có việc chờ xác nhận',
  BAO_CAO_CHO_XAC_NHAN: 'Đơn vị có báo cáo quý chờ xác nhận',
  CHUA_NOP_BAO_CAO: 'Đơn vị chưa nộp báo cáo quý',
  CHUA_XAC_NHAN_SO_LIEU_NEN: 'Đơn vị chưa được xác nhận số liệu nền',
  KHO_KHAN_DE_XUAT: 'Đơn vị nêu khó khăn hoặc đề xuất',
  TAI_SAN_QUA_HAN: 'Đơn vị có mục dự án, nhà đất quá hạn xử lý',
};
const O_CUA_TAI_SAN: Readonly<Record<OTaiSan, { ten: string; so: (d: DemTaiSan) => number }>> = {
  TONG: { ten: 'Tổng số', so: (d) => d.tong },
  CHUA_CO_PHUONG_AN: { ten: 'Chưa có phương án', so: (d) => d.chuaCoPhuongAn },
  DA_CO_PHUONG_AN: { ten: 'Đã có phương án', so: (d) => d.daCoPhuongAn },
  DA_XU_LY_XONG: { ten: 'Đã xử lý xong', so: (d) => d.daXuLyXong },
  QUA_HAN: { ten: 'Quá hạn xử lý', so: (d) => d.quaHan },
};

const mau = (ds: readonly string[]): RegExp => new RegExp(`^(?:${ds.join('|')})$`);
const P_ID = /^[1-9]\d{0,8}$/;
const P_NAM = /^20\d{2}$/;
const P_MA = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,39}$/;
const P_LOAI = mau(CAC_PHAM_VI_LOAI);
const P_TU_TINH = mau(CAC_MA_SO_TU_TINH);

/** Mẫu từng phần của mỗi kiểu khóa, sau phần đầu. */
const MAU_KHOA = {
  /** Tình hình báo cáo quý; tình hình số liệu nền. */
  bc: [P_ID, mau(NHOM_BAO_CAO), P_LOAI],
  nen: [mau(NHOM_NEN), P_LOAI],
  /** Đơn vị phải nhập số đã được xác nhận báo cáo. */
  xn: [P_ID, P_LOAI],
  /** Tổng một ô số; số đơn vị có số; số đơn vị chưa có số liệu. */
  so: [P_ID, P_MA, P_LOAI],
  soco: [P_ID, P_MA, P_LOAI],
  sochua: [P_ID, P_MA, P_LOAI],
  /** Số tự tính; số đơn vị tính được; số đơn vị chưa tính được. */
  tt: [P_ID, P_TU_TINH, P_LOAI],
  ttco: [P_ID, P_TU_TINH, P_LOAI],
  ttchua: [P_ID, P_TU_TINH, P_LOAI],
  /** Cả năm: một ô số, hoặc một trong hai số tồn. */
  nam: [P_NAM, P_MA, P_LOAI],
  /** Đơn vị có một việc; tình trạng một việc có thời hạn; một việc lặp lại trong kỳ. */
  coviec: [P_MA],
  viec: [P_MA, mau(CAC_NHOM_DEM)],
  kq: [P_ID, P_MA, mau(PHAN_THUONG_XUYEN)],
  /** Một nhóm việc giao riêng. */
  nhom: [P_MA, mau([...CAC_NHOM_DEM, 'DON_VI'])],
  /** Việc cần xử lý trước, phần không theo kỳ đang xem. */
  xl: [mau(CAC_VIEC_CAN_XU_LY)],
  /** Nêu khó khăn hoặc đề xuất. */
  kk: [P_ID, P_LOAI],
  /** Mục dự án, nhà đất; tình trạng khai. */
  ts: [mau(CAC_LOAI_TAI_SAN), mau(O_TAI_SAN)],
  khai: [mau(CAC_LOAI_TAI_SAN), mau(CAC_TINH_TRANG_KHAI)],
  /** Đơn vị không phải nhập số chung; `mienky` khi số ô của kỳ khác với kỳ mặc định. */
  mien: [P_LOAI],
  mienky: [P_ID, P_LOAI],
} as const satisfies Record<string, readonly RegExp[]>;
type KieuKhoa = keyof typeof MAU_KHOA;

/** Tách khóa theo mẫu chặt; null khi sai mẫu. */
export function tachKhoa(khoa: unknown): { kieu: KieuKhoa; phan: string[] } | null {
  if (typeof khoa !== 'string' || khoa.length > KHOA_TOI_DA) return null;
  const [kieu, ...phan] = khoa.split(':');
  if (kieu === undefined || !Object.hasOwn(MAU_KHOA, kieu)) return null;
  const m: readonly RegExp[] = MAU_KHOA[kieu as KieuKhoa];
  return phan.length === m.length && m.every((r, i) => r.test(phan[i]!)) ? { kieu: kieu as KieuKhoa, phan } : null;
}

// ---------- Bộ tính ----------

export function taoBoTinh(anh: AnhChup) {
  const { donVi: tatCa, homNay } = anh;
  const kyTheoId = new Map(anh.ky.map((k) => [k.id, k]));
  const chiTieuTheoMa = new Map(anh.chiTieu.map((c) => [c.ma, c]));
  /** Ít nhất một trong các kỳ có dùng; không nêu kỳ nào thì xét danh mục đang dùng. */
  const apDung = (x: HieuLuc, cacKy: readonly KyBaoCao[]): boolean =>
    cacKy.length === 0 ? x.anTuNgay === null : cacKy.some((k) => apDungChoKy(x, k.denNgay));
  const motKy = (ky: KyBaoCao | null): KyBaoCao[] => (ky ? [ky] : []);
  const soChungCua = (cacKy: readonly KyBaoCao[]): ChiTieuCoKy[] => anh.chiTieu.filter((c) => c.bieuSoRieng === null && apDung(c, cacKy));
  /** Việc có mặt khi xem các kỳ này: việc có thời hạn thì luôn có, việc chỉ lặp lại thì theo kỳ. */
  const viecApDung = (v: NhiemVuCoKy, cacKy: readonly KyBaoCao[]): boolean => v.hanNgay !== null || apDung(v, cacKy);
  const viecTheoMa = new Map(anh.nhom.flatMap((n) => n.nhiemVu.map((v) => [v.ma, v] as const)));
  const viecCua = new Map(tatCa.map((d) => [d.donVi.id, new Set(d.nhiemVu.map((v) => v.id))]));
  const baoCao = new Map<number, Map<number, BaoCaoAnh>>();
  for (const b of anh.baoCao) {
    let theo = baoCao.get(b.kyId);
    if (!theo) baoCao.set(b.kyId, (theo = new Map<number, BaoCaoAnh>()));
    theo.set(b.donViId, b);
  }

  const baoCaoCua = (kyId: number, d: DonViAnh): BaoCaoAnh | null => baoCao.get(kyId)?.get(d.donVi.id) ?? null;
  const daXacNhan = (kyId: number, d: DonViAnh): BaoCaoAnh | null => {
    const b = baoCaoCua(kyId, d);
    return b?.trangThai === 'DA_XAC_NHAN' ? b : null;
  };
  const daGui = (b: BaoCaoAnh | null): b is BaoCaoAnh => b?.trangThai === 'DA_GUI' || b?.trangThai === 'DA_XAC_NHAN';
  const tinhTrangNop = (b: { trangThai: TrangThaiBaoCao } | null): TinhTrangNop =>
    b === null || b.trangThai === 'NHAP' ? 'CHUA_NOP' : b.trangThai;

  // Mỗi phản hồi hỏi vài trăm con số, nên chia sẵn đơn vị theo loại.
  const chia = (ds: readonly DonViAnh[]) =>
    Object.fromEntries(CAC_PHAM_VI_LOAI.map((l) => [l, l === 'TAT_CA' ? ds : ds.filter((d) => d.donVi.loai === l)])) as Record<
      PhamViLoai,
      readonly DonViAnh[]
    >;
  const moiDonVi = chia(tatCa);
  const nhapSo = chia(tatCa.filter((d) => d.nhapSo));

  /** Số của ô trong một báo cáo; undefined khi đơn vị không phải nhập ô này ở kỳ đó. */
  const soCuaO = (d: DonViAnh, ky: KyBaoCao, c: ChiTieuCoKy, b: BaoCaoAnh): number | null | undefined =>
    oCuaDonVi([c], d, ky.denNgay).length === 0 ? undefined : (b.so.get(c.ma) ?? null);

  /**
   * Sáu số tự tính của một đơn vị qua từng quý. `chiXacNhan`: số tồn chỉ chuyển qua số liệu nền và báo cáo đã xác nhận, để
   * báo cáo chưa xác nhận không bao giờ làm đổi một con số tổng hợp.
   */
  function chuoiTuTinh(d: DonViAnh, chiXacNhan: boolean): Map<number, SoTuTinh[]> {
    const ra = new Map<number, SoTuTinh[]>();
    if (!d.nhapSo) return ra;
    const dung = (t: TrangThaiBaoCao): boolean => !chiXacNhan || t === 'DA_XAC_NHAN';
    const thieu = (cau: string) => ({ giaTri: null, tamTinhVi: [], chuaTinhDuocVi: cau });
    const dauNen = (v: number | null | undefined, ten: string) => {
      if (d.nen && !dung(d.nen.trangThai)) return thieu('Số liệu nền của đơn vị chưa được xác nhận.');
      return v == null ? thieu(`Số liệu nền của đơn vị chưa có ${ten}.`) : { giaTri: v, tamTinhVi: [], chuaTinhDuocVi: null };
    };
    let dau: SoDauQuy = {
      thuHoi: dauNen(d.nen?.conPhaiThuHoi, 'số tiền còn phải thu hồi'),
      don: dauNen(d.nen?.donTon, 'số đơn còn tồn'),
    };
    for (const k of anh.ky) {
      const b = baoCaoCua(k.id, d);
      const so = b && tinhSoTuTinh(anh.chiTieu.map((c) => ({ chiTieu: c, giaTri: b.so.get(c.ma) ?? null })), dau);
      if (so) ra.set(k.id, so);
      if (so && dung(b.trangThai)) {
        dau = soDauQuySau(so, tenKyTrongCau(k));
      } else {
        const cau = b ? `Báo cáo ${tenKyTrongCau(k)} của đơn vị chưa được xác nhận.` : `Đơn vị chưa có báo cáo ${tenKyTrongCau(k)}.`;
        dau = { thuHoi: thieu(cau), don: thieu(cau) };
      }
    }
    return ra;
  }
  const nhoTuTinh = new Map<number, Map<number, SoTuTinh[]>>();
  /** Số tự tính dùng cho mọi con số tổng hợp. */
  function tuTinh(d: DonViAnh, kyId: number, ma: MaSoTuTinh): SoTuTinh | null {
    let chuoi = nhoTuTinh.get(d.donVi.id);
    if (!chuoi) nhoTuTinh.set(d.donVi.id, (chuoi = chuoiTuTinh(d, true)));
    return chuoi.get(kyId)?.find((s) => s.ma === ma) ?? null;
  }

  const kyCuaNam = (nam: number): KyBaoCao[] => anh.ky.filter((k) => k.nam === nam);
  /** Số từ đầu năm của một ô; với hai số tồn là số cuối quý gần nhất đã xác nhận. */
  function tuDauNam(d: DonViAnh, nam: number, ma: string): number | null {
    const daCo = kyCuaNam(nam).filter((k) => daXacNhan(k.id, d));
    if (laSoTon(ma)) {
      const cuoi = daCo.at(-1);
      return cuoi ? (tuTinh(d, cuoi.id, ma)?.giaTri ?? null) : null;
    }
    const c = chiTieuTheoMa.get(ma);
    if (!c) return null;
    let tong: number | null = null;
    for (const k of daCo) {
      const v = soCuaO(d, k, c, daXacNhan(k.id, d)!);
      if (v != null) tong = (tong ?? 0) + v;
    }
    return tong;
  }
  /** "quý II/2027": quý gần nhất của năm mà một trong các đơn vị đã được xác nhận báo cáo. */
  function tinhDen(nam: number, ds: readonly DonViAnh[]): string | null {
    const k = kyCuaNam(nam)
      .filter((x) => ds.some((d) => daXacNhan(x.id, d)))
      .at(-1);
    return k ? tenKyTrongCau(k) : null;
  }

  // ---------- Danh sách của một con số ----------

  type Dau = Pick<KetQuaSo, 'tieuDe' | 'ky'>;
  const dong = (d: DonViAnh, giaTri: number | null = null, tyLe: PhanSo | null = null): DongSo => ({ donVi: d.donVi, giaTri, tyLe });
  const congDong = (ds: readonly DongSo[]): number => ds.reduce((t, x) => t + x.giaTri!, 0);
  const goc = (dau: Dau, ds: DongSo[]): KetQuaSo => ({
    ...dau,
    kieu: 'DEM_DON_VI',
    kieuSo: 'DEM',
    donViTinh: 'đơn vị',
    giaTri: ds.length,
    tyLe: null,
    dong: ds,
    locMuc: null,
  });
  const dem = (dau: Dau, ds: readonly DonViAnh[]): KetQuaSo => goc(dau, ds.map((d) => dong(d)));
  /** Không đơn vị nào có số thì tổng là "chưa có số liệu", không phải 0. */
  function tong(
    dau: Dau,
    [kieuSo, donViTinh]: readonly [KieuChiTieu, string],
    cac: readonly (readonly [DonViAnh, number | null | undefined])[],
  ): KetQuaSo {
    const ds = cac.flatMap(([d, v]) => (v == null ? [] : [dong(d, v)]));
    return { ...goc(dau, ds), kieu: 'TONG', kieuSo, donViTinh, giaTri: ds.length === 0 ? null : congDong(ds) };
  }
  function tyLe(dau: Dau, cac: readonly (readonly [DonViAnh, PhanSo | null])[]): KetQuaSo {
    const ds = cac.flatMap(([d, v]) => (v ? [dong(d, null, v)] : []));
    const chung = ds.reduce((t, x) => ({ tu: t.tu + x.tyLe!.tu, mau: t.mau + x.tyLe!.mau }), { tu: 0, mau: 0 });
    return { ...goc(dau, ds), kieu: 'TY_LE', kieuSo: 'TY_LE', donViTinh: '', giaTri: null, tyLe: ds.length === 0 ? null : chung };
  }
  /** Đếm việc hoặc mục: đơn vị có 0 thì không thành dòng, và không có dòng nào thì là số 0. */
  function demNhieu(dau: Dau, kieu: 'TONG' | 'DEM_MUC', donViTinh: string, cua: (d: DonViAnh) => number): KetQuaSo {
    const ds = tatCa.flatMap((d) => {
      const n = cua(d);
      return n === 0 ? [] : [dong(d, n)];
    });
    return { ...goc(dau, ds), kieu, donViTinh, giaTri: congDong(ds) };
  }

  const tieu = (...phan: (string | null)[]): string => phan.filter((p) => p !== null).join(' · ');
  const tenLoai = (loai: PhamViLoai): string | null => (loai === 'TAT_CA' ? null : TEN_PHAM_VI_LOAI[loai]);
  const tenO = (c: ChiTieu): string => `${c.ma}. ${c.ten}`;
  const tenViec = (v: NhiemVu): string => `${v.ma}. ${v.tenRutGon ?? v.noiDung}`;
  const donViTu = (ma: MaSoTuTinh): readonly [KieuChiTieu, string] =>
    ma.startsWith('DON') || ma === 'TY_LE_DON'
      ? ['DEM', chiTieuTheoMa.get(O_DON.bot)?.donViTinh ?? 'Đơn']
      : ['TIEN', chiTieuTheoMa.get(O_THU_HOI.bot)?.donViTinh ?? 'Triệu đồng'];

  function theoTinhTrang(
    dau: Dau,
    nhom: NhomNen,
    loai: PhamViLoai,
    cua: (d: DonViAnh) => { trangThai: TrangThaiBaoCao; nopSauHan: boolean } | null,
  ): KetQuaSo {
    return dem(
      dau,
      moiDonVi[loai].filter((d) => {
        const b = cua(d);
        const t = tinhTrangNop(b);
        if (nhom === 'TAT_CA') return true;
        if (nhom === 'CHUA_XAC_NHAN') return t !== 'DA_XAC_NHAN';
        return nhom === 'NOP_SAU_HAN' ? t !== 'CHUA_NOP' && b!.nopSauHan : t === nhom;
      }),
    );
  }

  const coTinhTrang = (nhom: NhomDem) => (d: DonViAnh) => [...d.viec.values()].some((v) => nhomDem(v.tinhTrang) === nhom);
  const neuKhoKhan = (kyId: number, d: DonViAnh): BaoCaoAnh | null => {
    const b = baoCaoCua(kyId, d);
    return daGui(b) && (b.khoKhan !== null || b.deXuat !== null) ? b : null;
  };
  /** Các phần của "Việc cần xử lý trước" không theo kỳ đang xem. */
  const LOC_CAN_XU_LY: Partial<Record<MaViecCanXuLy, (d: DonViAnh) => boolean>> = {
    VIEC_QUA_HAN: coTinhTrang('QUA_HAN'),
    THIEU_BAN_KE_HOACH: coTinhTrang('THIEU_BAN_KE_HOACH'),
    VIEC_CHO_XAC_NHAN: coTinhTrang('CHO_XAC_NHAN'),
    // Kỳ đã khóa thì không xác nhận được nữa nên không phải việc cần làm, giống số đếm trên thanh mục.
    BAO_CAO_CHO_XAC_NHAN: (d) => anh.ky.some((k) => k.trangThai === 'DANG_MO' && baoCaoCua(k.id, d)?.trangThai === 'DA_GUI'),
    TAI_SAN_QUA_HAN: (d) => CAC_LOAI_TAI_SAN.some((l) => d.taiSan[l].dem.quaHan > 0),
  };

  /** Các đơn vị tạo nên con số của khóa; null khi khóa sai mẫu hoặc không ứng với số nào. */
  function moKhoa(khoa: unknown): KetQuaSo | null {
    const tach = tachKhoa(khoa);
    if (!tach) return null;
    const [a, b, c] = tach.phan as [string, string, string];
    const dauChung = (...phan: (string | null)[]): Dau => ({ tieuDe: tieu(...phan), ky: null });

    switch (tach.kieu) {
      case 'nen': {
        const nhom = a as NhomNen;
        const loai = b as PhamViLoai;
        if (!anh.kyNen) return null;
        return theoTinhTrang({ tieuDe: tieu(TEN_NHOM_BAO_CAO[nhom], tenKy(anh.kyNen), tenLoai(loai)), ky: anh.kyNen }, nhom, loai, (d) => d.nen);
      }
      case 'nam': {
        const nam = Number(a);
        const loai = c as PhamViLoai;
        const o = chiTieuTheoMa.get(b);
        if (kyCuaNam(nam).length === 0 || (!laSoTon(b) && !o)) return null;
        const ten = laSoTon(b) ? `${TEN_SO_TU_TINH[b]} gần nhất` : tenO(o!);
        return tong(
          dauChung(ten, `Từ đầu năm ${nam}`, tenLoai(loai)),
          laSoTon(b) ? donViTu(b) : [o!.kieu, o!.donViTinh],
          nhapSo[loai].map((d) => [d, tuDauNam(d, nam, b)] as const),
        );
      }
      case 'coviec':
      case 'viec': {
        const v = viecTheoMa.get(a);
        if (!v || (tach.kieu === 'viec' && v.hanNgay === null)) return null;
        const ds = tatCa.filter((d) => viecCua.get(d.donVi.id)!.has(v.id));
        if (tach.kieu === 'coviec') return dem(dauChung(tenViec(v), 'Đơn vị có việc này'), ds);
        return dem(
          dauChung(tenViec(v), TEN_NHOM_VIEC[b as NhomDem]),
          ds.filter((d) => nhomDem(d.viec.get(v.id)!.tinhTrang) === b),
        );
      }
      case 'nhom': {
        const n = anh.nhom.find((x) => x.ma === a && !x.laViecChung);
        if (!n) return null;
        const cua = (d: DonViAnh, viec: readonly NhiemVu[]) => viec.filter((v) => viecCua.get(d.donVi.id)!.has(v.id));
        if (b === 'DON_VI') return dem(dauChung('Đơn vị được giao việc riêng', n.ten), tatCa.filter((d) => cua(d, n.nhiemVu).length > 0));
        const coHan = n.nhiemVu.filter((v) => v.hanNgay !== null);
        return demNhieu(
          dauChung('Việc giao riêng', n.ten, TEN_NHOM_VIEC[b as NhomDem]),
          'TONG',
          'việc',
          (d) => cua(d, coHan).filter((v) => nhomDem(d.viec.get(v.id)!.tinhTrang) === b).length,
        );
      }
      case 'xl': {
        const loc = LOC_CAN_XU_LY[a as MaViecCanXuLy];
        return loc ? dem(dauChung(TEN_VIEC_CAN_XU_LY[a as MaViecCanXuLy]), tatCa.filter(loc)) : null;
      }
      case 'ts': {
        const loai = a as LoaiTaiSan;
        const o = b as OTaiSan;
        const { ten, so } = O_CUA_TAI_SAN[o];
        return {
          ...demNhieu(dauChung(TEN_LOAI_TAI_SAN[loai], ten), 'DEM_MUC', 'mục', (d) => so(d.taiSan[loai].dem)),
          locMuc: { loai, tinhTrang: o === 'TONG' || o === 'QUA_HAN' ? null : o, quaHan: o === 'QUA_HAN' },
        };
      }
      case 'khai': {
        const loai = a as LoaiTaiSan;
        return dem(
          dauChung(TEN_LOAI_TAI_SAN[loai], TEN_TINH_TRANG_KHAI[b as TinhTrangKhai]),
          tatCa.filter((d) => d.coTaiKhoan && d.taiSan[loai].khai === b),
        );
      }
      case 'mien':
      case 'mienky': {
        const ky = tach.kieu === 'mien' ? kyMacDinh(anh.ky) : kyTheoId.get(Number(a));
        const loai = (tach.kieu === 'mien' ? a : b) as PhamViLoai;
        if (ky === undefined) return null;
        const ten = `Đơn vị không phải nhập ${soChungCua(motKy(ky)).length} số chung`;
        return dem(dauChung(ten, tenLoai(loai)), moiDonVi[loai].filter((d) => !d.nhapSo));
      }
      default:
        return moKhoaTheoKy(tach.kieu, a, b, c);
    }
  }

  function moKhoaTheoKy(kieu: KieuKhoa, kyId: string, b: string, c: string): KetQuaSo | null {
    const ky = kyTheoId.get(Number(kyId));
    if (!ky) return null;
    const dauKy = (...phan: (string | null)[]): Dau => ({ tieuDe: tieu(...phan), ky });
    const loai = c as PhamViLoai;
    /** Các đơn vị phải nhập số đã được xác nhận báo cáo của kỳ. */
    const daChot = (l: PhamViLoai): DonViAnh[] => nhapSo[l].filter((d) => daXacNhan(ky.id, d));
    switch (kieu) {
      case 'bc':
        return theoTinhTrang(
          dauKy(TEN_NHOM_BAO_CAO[b as NhomBaoCao], `Báo cáo ${tenKyTrongCau(ky)}`, tenLoai(loai)),
          b as NhomBaoCao,
          loai,
          (d) => baoCaoCua(ky.id, d),
        );
      case 'xn':
        return dem(dauKy('Đơn vị phải nhập số, báo cáo đã xác nhận', tenKy(ky), tenLoai(b as PhamViLoai)), daChot(b as PhamViLoai));
      case 'kk':
        return dem(
          dauKy(TEN_VIEC_CAN_XU_LY.KHO_KHAN_DE_XUAT, tenKy(ky), tenLoai(b as PhamViLoai)),
          moiDonVi[b as PhamViLoai].filter((d) => neuKhoKhan(ky.id, d)),
        );
      case 'kq': {
        const v = viecTheoMa.get(b);
        if (!v || viecThuongXuyen([v], ky).length === 0) return null;
        const ds = tatCa.filter((d) => viecCua.get(d.donVi.id)!.has(v.id));
        const daBao = (d: DonViAnh): boolean => daXacNhan(ky.id, d)?.ketQua.has(v.id) ?? false;
        if (c === 'DA_XAC_NHAN') return dem(dauKy(tenViec(v), 'Báo cáo đã xác nhận', tenKy(ky)), ds.filter((d) => daXacNhan(ky.id, d)));
        if (c === 'DA_BAO_CAO') return dem(dauKy(tenViec(v), 'Đã báo cáo', tenKy(ky)), ds.filter(daBao));
        return dem(dauKy(tenViec(v), 'Chưa báo cáo, hoặc báo cáo chưa được xác nhận', tenKy(ky)), ds.filter((d) => !daBao(d)));
      }
      case 'so':
      case 'soco':
      case 'sochua': {
        const o = chiTieuTheoMa.get(b);
        if (!o || !apDungChoKy(o, ky.denNgay)) return null;
        const cac = daChot(loai).map((d) => [d, soCuaO(d, ky, o, daXacNhan(ky.id, d)!)] as const);
        if (kieu === 'so') return tong(dauKy(tenO(o), tenKy(ky), tenLoai(loai)), [o.kieu, o.donViTinh], cac);
        const co = kieu === 'soco';
        return dem(
          dauKy(tenO(o), co ? 'Đơn vị có số' : 'Đơn vị chưa có số liệu', tenKy(ky), tenLoai(loai)),
          cac.filter(([, v]) => (co ? typeof v === 'number' : v === null)).map(([d]) => d),
        );
      }
      case 'tt':
      case 'ttco':
      case 'ttchua': {
        const ma = b as MaSoTuTinh;
        const cac = daChot(loai).map((d) => [d, tuTinh(d, ky.id, ma)!] as const);
        if (kieu !== 'tt') {
          const co = kieu === 'ttco';
          return dem(
            dauKy(TEN_SO_TU_TINH[ma], co ? 'Đơn vị tính được' : 'Đơn vị chưa tính được', tenKy(ky), tenLoai(loai)),
            cac.filter(([, s]) => (s.chuaTinhDuocVi === null) === co).map(([d]) => d),
          );
        }
        const dau = dauKy(TEN_SO_TU_TINH[ma], tenKy(ky), tenLoai(loai));
        return ma === 'TY_LE_THU_HOI' || ma === 'TY_LE_DON'
          ? tyLe(dau, cac.map(([d, s]) => [d, s.tyLe] as const))
          : tong(dau, donViTu(ma), cac.map(([d, s]) => [d, s.giaTri] as const));
      }
      default:
        return null;
    }
  }

  // ---------- Con số ----------

  const TRONG: SoBam = { giaTri: null, khoa: null };
  const so = (khoa: string): SoBam => {
    const giaTri = moKhoa(khoa)?.giaTri ?? null;
    return giaTri === null ? TRONG : { giaTri, khoa };
  };

  const dau = (ky: KyBaoCao | null, ds: readonly DonViAnh[]): DauTongHop => ({
    homNay,
    cacKy: [...anh.ky].reverse(),
    ky,
    soDonViDaXacNhan: ky ? ds.filter((d) => daXacNhan(ky.id, d)).length : 0,
    tongSoDonVi: ds.length,
  });

  const tinhHinhTheo = (ky: KyBaoCao, gocKhoa: string): TinhHinhKy => ({
    ky,
    dong: CAC_PHAM_VI_LOAI.map((loai): DongTinhHinh => {
      const s = (nhom: NhomBaoCao): SoBam => so(`${gocKhoa}:${nhom}:${loai}`);
      return {
        loai,
        tong: s('TAT_CA'),
        daXacNhan: s('DA_XAC_NHAN'),
        daGui: s('DA_GUI'),
        traLai: s('TRA_LAI'),
        chuaNop: s('CHUA_NOP'),
        nopSauHan: s('NOP_SAU_HAN'),
      };
    }),
  });
  const tinhHinh = (ky: KyBaoCao): TinhHinhKy => tinhHinhTheo(ky, `bc:${ky.id}`);

  const demNhom = (gocKhoa: string): DemNhomViec[] =>
    CAC_NHOM_DEM.map((ma) => ({ ma, ten: TEN_NHOM_VIEC[ma], so: so(`${gocKhoa}:${ma}`) }));

  function demThuongXuyen(v: NhiemVuCoKy, ky: KyBaoCao | null): DemThuongXuyen | null {
    if (v.chuKy === 'KHONG' || !apDung(v, motKy(ky))) return null;
    const nhacOQuyIV = v.chuKy === 'MOI_NAM' && ky?.quy !== 4;
    const s = (phan: (typeof PHAN_THUONG_XUYEN)[number]): SoBam => (ky ? so(`kq:${ky.id}:${v.ma}:${phan}`) : TRONG);
    return { nhacOQuyIV, coViec: so(`coviec:${v.ma}`), daXacNhan: s('DA_XAC_NHAN'), daBaoCao: s('DA_BAO_CAO'), conLai: s('CON_LAI') };
  }

  /** Mọi con số của một việc trong danh mục, việc chung cũng như việc riêng. */
  const demViec = (v: NhiemVuCoKy, ky: KyBaoCao | null): ViecChungTongHop => ({
    nhiemVu: {
      id: v.id,
      ma: v.ma,
      noiDung: v.noiDung,
      tenRutGon: v.tenRutGon,
      hanNgay: v.hanNgay,
      chuKy: v.chuKy,
      thoiHanGhi: v.thoiHanGhi,
    },
    tong: so(`coviec:${v.ma}`),
    nhom: v.hanNgay === null ? null : demNhom(`viec:${v.ma}`),
    thuongXuyen: demThuongXuyen(v, ky),
  });
  const viecChung = (ky: KyBaoCao | null): ViecChungTongHop[] =>
    anh.nhom
      .filter((n) => n.laViecChung)
      .flatMap((n) => n.nhiemVu)
      .filter((v) => viecApDung(v, motKy(ky)))
      .map((v) => demViec(v, ky));

  function viecCanXuLy(ky: KyBaoCao | null): ViecCanXuLy[] {
    const khoaRieng: Partial<Record<MaViecCanXuLy, string | null>> = {
      CHUA_NOP_BAO_CAO: ky && `bc:${ky.id}:CHUA_NOP:TAT_CA`,
      CHUA_XAC_NHAN_SO_LIEU_NEN: 'nen:CHUA_XAC_NHAN:TAT_CA',
      KHO_KHAN_DE_XUAT: ky && `kk:${ky.id}:TAT_CA`,
    };
    return CAC_VIEC_CAN_XU_LY.map((ma) => {
      const khoa = khoaRieng[ma] === undefined ? `xl:${ma}` : khoaRieng[ma];
      return {
        ma,
        ten: TEN_VIEC_CAN_XU_LY[ma],
        so: khoa === null ? TRONG : so(khoa),
        ghiChu: ma === 'CHUA_NOP_BAO_CAO' && ky ? cauHanNop(ky.hanNop, homNay) : null,
      };
    });
  }

  const nhomRieng = (ky: KyBaoCao | null): NhomRiengTongHop[] =>
    anh.nhom
      .filter((n) => !n.laViecChung)
      .map((n) => {
        const viec = n.nhiemVu.filter((v) => viecApDung(v, motKy(ky)));
        const lapLai = viec.filter((v) => apDung(v, motKy(ky)));
        return {
          nhom: { ma: n.ma, muc: n.muc, ten: n.ten, ghiChu: n.ghiChu },
          soDonVi: so(`nhom:${n.ma}:DON_VI`),
          soViec: viec.length,
          coThoiHan: viec.filter((v) => v.hanNgay !== null).length,
          moiQuy: lapLai.filter((v) => v.chuKy === 'MOI_QUY').length,
          moiNam: lapLai.filter((v) => v.chuKy === 'MOI_NAM').length,
          tinhTrang: demNhom(`nhom:${n.ma}`),
        };
      });

  const taiSan = (): TaiSanTongHop[] =>
    CAC_LOAI_TAI_SAN.map((loai) => {
      const s = (o: OTaiSan): SoBam => so(`ts:${loai}:${o}`);
      const k = (t: TinhTrangKhai): SoBam => so(`khai:${loai}:${t}`);
      return {
        loai,
        tong: s('TONG'),
        chuaCoPhuongAn: s('CHUA_CO_PHUONG_AN'),
        daCoPhuongAn: s('DA_CO_PHUONG_AN'),
        daXuLyXong: s('DA_XU_LY_XONG'),
        quaHan: s('QUA_HAN'),
        khai: { coMuc: k('CO_MUC'), khongCo: k('KHONG_CO'), chuaKhai: k('CHUA_KHAI') },
      };
    });

  function tongQuan(ky: KyBaoCao | null): TongQuan {
    const viecRieng = nhomRieng(ky);
    const cong = (o: 'soViec' | 'coThoiHan' | 'moiQuy' | 'moiNam'): number => viecRieng.reduce((t, n) => t + n[o], 0);
    return {
      ...dau(ky, tatCa),
      baoCao: ky && tinhHinh(ky),
      soLieuNen: anh.kyNen && tinhHinhTheo(anh.kyNen, 'nen'),
      viecChung: viecChung(ky),
      viecCanXuLy: viecCanXuLy(ky),
      viecRieng,
      viecRiengCong: { soViec: cong('soViec'), coThoiHan: cong('coThoiHan'), moiQuy: cong('moiQuy'), moiNam: cong('moiNam') },
      taiSan: taiSan(),
    };
  }

  // ---------- Số liệu ----------

  const thongKeO = (ky: KyBaoCao, ma: string, loai: PhamViLoai): ThongKeO => ({
    loai,
    so: so(`so:${ky.id}:${ma}:${loai}`),
    coSo: so(`soco:${ky.id}:${ma}:${loai}`),
    chuaCoSo: so(`sochua:${ky.id}:${ma}:${loai}`),
  });

  /** Số đơn vị đã xác nhận mà có ít nhất một số tự tính chưa tính được; đơn vị thiếu cả hai nhóm chỉ đếm một lần. */
  const soDonViChuaTinhDuoc = (ky: KyBaoCao): number =>
    nhapSo.TAT_CA.filter((d) => daXacNhan(ky.id, d) && CAC_MA_SO_TU_TINH.some((ma) => tuTinh(d, ky.id, ma)?.chuaTinhDuocVi != null)).length;

  function soTuTinh(ky: KyBaoCao): SoTuTinhTongHop[] {
    return CAC_MA_SO_TU_TINH.map((ma) => {
      const mot = (loai: PhamViLoai): OTuTinhTongHop => {
        const khoa = `tt:${ky.id}:${ma}:${loai}`;
        const phanSo = moKhoa(khoa)?.tyLe ?? null;
        return {
          loai,
          so: so(khoa),
          tyLe: { tyLe: phanSo, khoa: phanSo && khoa },
          tamTinh: nhapSo[loai].some((d) => {
            const s = daXacNhan(ky.id, d) && tuTinh(d, ky.id, ma);
            return s !== null && s.chuaTinhDuocVi === null && s.tamTinhVi.length > 0;
          }),
          daTinh: so(`ttco:${ky.id}:${ma}:${loai}`),
          chuaTinhDuoc: so(`ttchua:${ky.id}:${ma}:${loai}`),
        };
      };
      return {
        ma,
        ten: TEN_SO_TU_TINH[ma],
        kieu: ma.startsWith('TY_LE') ? 'TY_LE' : donViTu(ma)[0],
        toanTinh: mot('TAT_CA'),
        theoLoai: CAC_LOAI_DON_VI.map(mot),
      };
    });
  }

  const caNam = (nam: number, ma: string): SoCaNam => ({
    nam,
    tinhDen: tinhDen(nam, nhapSo.TAT_CA),
    toanTinh: so(`nam:${nam}:${ma}:TAT_CA`),
    theoLoai: CAC_LOAI_DON_VI.map((loai) => ({ loai, so: so(`nam:${nam}:${ma}:${loai}`) })),
    conPhaiThuHoi: so(`nam:${nam}:THU_HOI_CUOI:TAT_CA`),
    donTon: so(`nam:${nam}:DON_CUOI:TAT_CA`),
  });

  /** Null khi `ma` không phải một trong các số chung của kỳ. */
  function soLieu(ky: KyBaoCao | null, ma?: string): SoLieuTongHop | null {
    const soChung = soChungCua(motKy(ky));
    const c = ma === undefined ? soChung[0] : soChung.find((x) => x.ma === ma);
    if (!c) return null;
    const chung = { ...dau(ky, nhapSo.TAT_CA), cacChiTieu: soChung.map(boHieuLuc), chiTieu: boHieuLuc(c) };
    if (!ky) return { ...chung, noiDung: null };
    const tongCua = (k: KyBaoCao): SoBam => so(`so:${k.id}:${c.ma}:TAT_CA`);
    const soXacNhan = (k: KyBaoCao): SoBam => so(`xn:${k.id}:TAT_CA`);
    const truoc = quyLienTruoc(ky, anh.ky);
    return {
      ...chung,
      noiDung: {
        cotQuy: [1, 2, 3, 4].map((quy) => {
          const k = anh.ky.find((x) => x.nam === ky.nam && x.quy === quy);
          return {
            quy,
            ten: tenKy({ loai: 'QUY', nam: ky.nam, quy, denNgay: '' }),
            kyId: k?.id ?? null,
            so: k ? tongCua(k) : TRONG,
            soDonViDaXacNhan: k ? soXacNhan(k) : TRONG,
          };
        }),
        cauSoSanh: cauSoSanh(
          { giaTri: tongCua(ky).giaTri, tenKy: tenKyTrongCau(ky) },
          truoc && { giaTri: tongCua(truoc).giaTri, tenKy: tenKyTrongCau(truoc) },
          c.kieu,
          { nay: soXacNhan(ky).giaTri ?? 0, truoc: (truoc && soXacNhan(truoc).giaTri) ?? 0 },
        ),
        toanTinh: thongKeO(ky, c.ma, 'TAT_CA'),
        theoLoai: CAC_LOAI_DON_VI.map((loai) => thongKeO(ky, c.ma, loai)),
        soTuTinh: soTuTinh(ky),
        caNam: caNam(ky.nam, c.ma),
      },
    };
  }

  // ---------- Bảng từng đơn vị (20.3) ----------

  function bangDonVi(ky: KyBaoCao | null, loc: { loai?: PhamViLoai; loc?: LocBangDonVi; tim?: string } = {}): BangDonVi {
    const loai = loc.loai ?? 'TAT_CA';
    const ds = nhapSo[loai];
    const soChung = soChungCua(motKy(ky));
    // Tên của con số này có số ô: chỉ kỳ có số ô khác kỳ mặc định mới cần khóa riêng.
    const mien = ky && soChung.length !== soChungCua(motKy(kyMacDinh(anh.ky))).length ? `mienky:${ky.id}` : 'mien';
    const chung = { ...dau(ky, ds), loai, cot: soChung.map(boHieuLuc), khongNhapSo: so(`${mien}:${loai}`) };
    if (!ky) return { ...chung, dong: [], cong: soChung.map(() => TRONG) };
    // Đậm nhạt so trong cùng loại đơn vị nên tính riêng từng loại, và trước khi lọc.
    const moiDong = CAC_LOAI_DON_VI.flatMap((l) => {
      const cua = ds.filter((d) => d.donVi.loai === l);
      const giaTri = cua.map((d) => {
        const b = baoCaoCua(ky.id, d);
        return soChung.map((c) => (daGui(b) ? (soCuaO(d, ky, c, b) ?? null) : null));
      });
      const muc = soChung.map((c, i) =>
        damNhatCuaCot(
          giaTri.map((g) => g[i]!),
          c.kieu,
          anh.nguong.cao,
        ),
      );
      return cua.map((d, j): [DonViAnh, DongBangDonVi] => {
        const b = baoCaoCua(ky.id, d);
        const tinhTrang = tinhTrangNop(b);
        return [
          d,
          {
            donVi: d.donVi,
            tinhTrang,
            nopSauHan: tinhTrang !== 'CHUA_NOP' && b!.nopSauHan,
            o: soChung.map((_, i) => ({ giaTri: giaTri[j]![i]!, ...muc[i]![j]! })),
          },
        ];
      });
    });
    const tu = loc.tim ? boDau(chuanHoaTen(loc.tim)) : '';
    const khop = (x: DongBangDonVi): boolean => {
      if (loc.loc === 'CAO_BAT_THUONG') return x.o.some((o) => o.caoBatThuong);
      if (loc.loc === 'CHUA_NOP') return x.tinhTrang === 'CHUA_NOP';
      const coBaoCao = x.tinhTrang === 'DA_GUI' || x.tinhTrang === 'DA_XAC_NHAN';
      return loc.loc !== 'CHUA_CO_SO_LIEU' || (coBaoCao && x.o.some((o) => o.giaTri === null));
    };
    return {
      ...chung,
      dong: moiDong.filter(([d, x]) => d.tenKhongDau.includes(tu) && khop(x)).map(([, x]) => x),
      cong: soChung.map((c) => so(`so:${ky.id}:${c.ma}:${loai}`)),
    };
  }

  // ---------- Khó khăn, đề xuất (20.5) ----------

  function khoKhan(ky: KyBaoCao | null, loai: PhamViLoai = 'TAT_CA'): DanhSachKhoKhan {
    const ds = moiDonVi[loai];
    return {
      ...dau(ky, ds),
      loai,
      dong: ds.flatMap((d): KhoKhanDeXuat[] => {
        const b = ky && neuKhoKhan(ky.id, d);
        return b ? [{ donVi: d.donVi, tinhTrang: b.trangThai as KhoKhanDeXuat['tinhTrang'], khoKhan: b.khoKhan, deXuat: b.deXuat }] : [];
      }),
    };
  }

  // ---------- Hồ sơ đơn vị (20.4) ----------

  /** Mức giữa của các đơn vị cùng loại có số từ đầu năm ở ô này. CHỈ cho người của Ban. */
  function mucGiua(d: DonViAnh, nam: number, ma: string, kieu: KieuChiTieu): number | null {
    const ds = nhapSo[d.donVi.loai].flatMap((x) => tuDauNam(x, nam, ma) ?? []);
    if (ds.length < SO_DON_VI_TOI_THIEU_MUC_GIUA) return null;
    const giua = trungVi(ds);
    return kieu === 'TIEN' ? Math.round(giua) : giua;
  }

  function soLieuHoSo(d: DonViAnh, nam: number): HoSoDonVi['soLieu'] {
    if (!d.nhapSo) return null;
    const cacKy = kyCuaNam(nam);
    // Cùng cách nối số với trang báo cáo của chính đơn vị, để hai nơi hiện một số.
    const chuoi = chuoiTuTinh(d, false);
    const o = anh.chiTieu.filter((c) => cacKy.some((k) => oCuaDonVi([c], d, k.denNgay).length > 0));
    const hang = o.map(
      (c): HangSoLieuHoSo => ({
        chiTieu: boHieuLuc(c),
        cac: cacKy.map((k) => {
          const b = baoCaoCua(k.id, d);
          return b && (soCuaO(d, k, c, b) ?? null);
        }),
        tuDauNam: tuDauNam(d, nam, c.ma),
        mucGiua: mucGiua(d, nam, c.ma, c.kieu),
      }),
    );
    return {
      tinhDen: tinhDen(nam, [d]),
      chung: hang.filter((h) => h.chiTieu.bieuSoRieng === null),
      rieng: hang.filter((h) => h.chiTieu.bieuSoRieng !== null),
      tuTinh: CAC_MA_SO_TU_TINH.map((ma) => ({
        ma,
        ten: TEN_SO_TU_TINH[ma],
        kieu: ma.startsWith('TY_LE') ? 'TY_LE' : donViTu(ma)[0],
        cac: cacKy.map((k) => chuoi.get(k.id)?.find((s) => s.ma === ma) ?? null),
        tuDauNam: laSoTon(ma) ? tuDauNam(d, nam, ma) : null,
        mucGiua: laSoTon(ma) ? mucGiua(d, nam, ma, donViTu(ma)[0]) : null,
      })),
    };
  }

  return {
    anh,
    kyTheoId: (id: number): KyBaoCao | null => kyTheoId.get(id) ?? null,
    kyCuaNam,
    soChungCua,
    apDung,
    viecApDung,
    donViNhapSo: nhapSo.TAT_CA,
    dau: (ky: KyBaoCao | null, chiNhapSo: boolean): DauTongHop => dau(ky, chiNhapSo ? nhapSo.TAT_CA : tatCa),
    moKhoa,
    so,
    tongQuan,
    tinhHinh,
    viecChung,
    demViec,
    nhomRieng,
    taiSan,
    soLieu,
    soTuTinh,
    soDonViChuaTinhDuoc,
    bangDonVi,
    khoKhan,
    soLieuHoSo,
    tuDauNam,
    tuTinh,
    tinhDen: (nam: number): string | null => tinhDen(nam, nhapSo.TAT_CA),
    baoCaoCua,
    daXacNhan,
    tinhTrangNop,
  };
}
export type BoTinh = ReturnType<typeof taoBoTinh>;
