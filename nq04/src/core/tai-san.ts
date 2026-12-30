// Dự án, công trình tồn đọng và nhà, đất dôi dư (ARCHITECTURE.md mục 19.3).
// Hàm thuần: máy chủ dùng để quyết định, trình duyệt dùng để báo ngay khi gõ.
import { boDau, chuanHoaDoanVan, chuanHoaTen, khoaTen } from './chuan-hoa';
import type { ValidationIssue } from './errors';
import { CAC_LOAI_TAI_SAN, CAC_PHUONG_AN } from './kieu';
import type {
  DemTaiSan,
  DiaBan,
  DongXemTruocTaiSan,
  LoaiDonVi,
  LoaiMinhChung,
  LoaiTaiSan,
  Ngay,
  PhuongAnXuLy,
  TinhTrangKhai,
  TinhTrangTaiSan,
  XemTruocTaiSan,
} from './kieu';
import { docNgay, hienNgay, laNgay } from './ngay';
import { TEN_LOAI_TAI_SAN, TEN_PHUONG_AN } from './nhan';
import { SO_MINH_CHUNG_TOI_DA } from './viec';
import type { KetQuaKiem } from './viec';

export const TEN_MUC_TOI_DA = 300;
export const HIEN_TRANG_TOI_DA = 1000;
export const PHUONG_AN_KHAC_TOI_DA = 300;
export const LY_DO_TOI_DA = 500;
export const SO_DIA_BAN_TOI_DA = 30;
export const SO_DONG_EXCEL_TOI_DA = 500;
/** Mỗi đơn vị, tính cả mục đã bỏ và đã bị gộp (mục 19.12 điểm 4). */
export const SO_MUC_TOI_DA = 5000;
const NHOM_TOI_DA = 500;
/** Trần số cặp trả về: hàng nghìn mục trùng tên thì số cặp tăng theo bình phương. */
const SO_CAP_TOI_DA = 20_000;
/**
 * Trần công sức tính khoảng cách sửa, theo số ô của bảng, để vài trăm tên dài cố ý đặt gần giống nhau không làm máy
 * chủ đứng. Tên thật (vài chục ký tự) dùng chưa tới một phần mười. Hết phần thì chỉ so bằng nhau và chứa trọn, như
 * nhóm quá đông.
 */
const O_MOI_NHOM = 20_000_000;
const O_TAT_CA = 100_000_000;

export const CAU_THIEU_HAN = 'Đã có phương án thì phải ghi hạn xử lý xong.';
export const CAU_THIEU_PHUONG_AN_KHAC = 'Chọn Phương án khác thì phải ghi rõ phương án.';
export const CAU_XONG_THIEU_MINH_CHUNG = 'Mục đã xử lý xong phải có ít nhất một minh chứng.';
export const CAU_XOA_MINH_CHUNG_CUOI =
  'Mục đã xử lý xong phải còn ít nhất một minh chứng. Thêm minh chứng khác trước khi xóa, hoặc bỏ ngày xử lý xong.';
/** Ghi ở nơi xem theo xã, phường (mục 19.3.6). */
export const CAU_NHIEU_XA = 'Dự án nằm trên nhiều xã hiện ở từng xã nhưng chỉ tính một lần trong tổng của tỉnh.';
export const CAU_DU_SO_MUC = 'Đơn vị đã có 5.000 mục, là mức tối đa. Báo Phòng 2 nếu cần khai thêm.';
export const GHI_CHU_NHAP_EXCEL = 'Nhập từ Excel';

export {
  TEN_HANH_DONG_TAI_SAN,
  TEN_LOAI_TAI_SAN,
  TEN_PHUONG_AN,
  TEN_TINH_TRANG_KHAI,
  TEN_TINH_TRANG_TAI_SAN,
} from './nhan';

const ketQua = <T>(loi: ValidationIssue[], giaTri: T): KetQuaKiem<T> =>
  loi.length > 0 ? { loi, giaTri: null } : { loi: [], giaTri };
const soVN = (n: number): string => n.toLocaleString('vi-VN');

// ---------- Tình trạng ----------

export interface MucXet {
  phuongAn: PhuongAnXuLy;
  hanXuLy: Ngay | null;
  ngayXuLyXong: Ngay | null;
}

export function tinhTrangTaiSan(m: Pick<MucXet, 'phuongAn' | 'ngayXuLyXong'>): TinhTrangTaiSan {
  if (m.ngayXuLyXong) return 'DA_XU_LY_XONG';
  return m.phuongAn === 'CHUA_CO' ? 'CHUA_CO_PHUONG_AN' : 'DA_CO_PHUONG_AN';
}

/** Hết ngày hạn mới là quá hạn. */
export const quaHanXuLy = (m: { tinhTrang: TinhTrangTaiSan; hanXuLy: Ngay | null }, homNay: Ngay): boolean =>
  m.tinhTrang === 'DA_CO_PHUONG_AN' && m.hanXuLy !== null && homNay > m.hanXuLy;

// ---------- Kiểm biểu một mục ----------

/** Nội dung đơn vị nhập, trừ loại và địa bàn. */
export interface NoiDungTaiSan extends MucXet {
  ten: string;
  hienTrang: string;
  phuongAnKhac: string | null;
}
export interface VaoTaiSan {
  ten: string | null;
  hienTrang: string | null;
  phuongAn: PhuongAnXuLy;
  phuongAnKhac?: string | null;
  hanXuLy?: Ngay | null;
  ngayXuLyXong?: Ngay | null;
}

/** Một dòng chữ: bỏ ký tự vô hình dán từ web, vì mắt không thấy mà làm hai tên giống nhau thành khác nhau. */
const gonMotDong = (s: string | null | undefined): string | null =>
  chuanHoaTen((s ?? '').replace(/\p{Cf}/gu, '').replace(/\p{Cc}/gu, ' ')) || null;

/** Biểu đã chuẩn hóa, hoặc lỗi theo từng trường. Minh chứng xét riêng bằng thieuMinhChungKhiXong(). */
export function kiemBieuTaiSan(vao: VaoTaiSan, homNay: Ngay): KetQuaKiem<NoiDungTaiSan> {
  const loi: ValidationIssue[] = [];
  const them = (path: string, message: string): void => void loi.push({ path, message });

  const ten = gonMotDong(vao.ten);
  if (ten === null) them('ten', 'Ghi tên dự án hoặc cơ sở nhà, đất.');
  else if (ten.length > TEN_MUC_TOI_DA) them('ten', `Tên dài quá ${TEN_MUC_TOI_DA} ký tự.`);
  const hienTrang = chuanHoaDoanVan(vao.hienTrang ?? '') || null;
  if (hienTrang === null) them('hienTrang', 'Ghi hiện trạng, nguyên nhân.');
  else if (hienTrang.length > HIEN_TRANG_TOI_DA) them('hienTrang', `Hiện trạng dài quá ${soVN(HIEN_TRANG_TOI_DA)} ký tự.`);

  const { phuongAn } = vao;
  const phuongAnKhac = gonMotDong(vao.phuongAnKhac);
  const hanXuLy = vao.hanXuLy || null;
  const ngayXuLyXong = vao.ngayXuLyXong || null;
  if (phuongAn === 'KHAC' && phuongAnKhac === null) them('phuongAnKhac', CAU_THIEU_PHUONG_AN_KHAC);
  if (phuongAn !== 'KHAC' && phuongAnKhac !== null) them('phuongAnKhac', 'Chỉ ghi ô này khi chọn Phương án khác.');
  if (phuongAnKhac !== null && phuongAnKhac.length > PHUONG_AN_KHAC_TOI_DA) {
    them('phuongAnKhac', `Phương án khác dài quá ${PHUONG_AN_KHAC_TOI_DA} ký tự.`);
  }
  if (phuongAn === 'CHUA_CO') {
    if (hanXuLy !== null) them('hanXuLy', 'Chưa có phương án thì không ghi hạn xử lý xong.');
    if (ngayXuLyXong !== null) them('ngayXuLyXong', 'Chưa có phương án thì không ghi ngày xử lý xong.');
  } else {
    if (hanXuLy === null) them('hanXuLy', CAU_THIEU_HAN);
    else if (!laNgay(hanXuLy)) them('hanXuLy', 'Hạn xử lý xong chưa đúng. Ghi theo dạng dd/mm/yyyy.');
    if (ngayXuLyXong !== null) {
      if (!laNgay(ngayXuLyXong)) them('ngayXuLyXong', 'Ngày xử lý xong chưa đúng. Ghi theo dạng dd/mm/yyyy.');
      else if (ngayXuLyXong > homNay) them('ngayXuLyXong', `Ngày xử lý xong không được sau hôm nay (${hienNgay(homNay)}).`);
    }
  }
  return ketQua(loi, { ten: ten ?? '', hienTrang: hienTrang ?? '', phuongAn, phuongAnKhac, hanXuLy, ngayXuLyXong });
}

export const thieuMinhChungKhiXong = (ngayXuLyXong: Ngay | null, soMinhChung: number): boolean =>
  ngayXuLyXong !== null && soMinhChung === 0;

/** Lý do bỏ mục, lý do hủy gộp. */
export function kiemLyDo(s: string | null | undefined, cauThieu: string): KetQuaKiem<string> {
  const gon = chuanHoaDoanVan(s ?? '');
  const loi: ValidationIssue[] = [];
  if (gon === '') loi.push({ path: 'lyDo', message: cauThieu });
  else if (gon.length > LY_DO_TOI_DA) loi.push({ path: 'lyDo', message: `Lý do dài quá ${LY_DO_TOI_DA} ký tự.` });
  return ketQua(loi, gon);
}

/**
 * Số lượng và việc trùng của địa bàn. Đơn vị xã, phường: luôn là chính đơn vị, `ids` để trống hoặc ghi đúng đơn vị đó.
 * Id có phải xã, phường hay không do máy chủ kiểm.
 */
export function kiemDiaBan(
  loai: LoaiTaiSan,
  donVi: { id: number; loai: LoaiDonVi },
  ids: readonly number[] | null | undefined,
): KetQuaKiem<number[]> {
  const sai = (message: string): KetQuaKiem<number[]> => ({ loi: [{ path: 'diaBanIds', message }], giaTri: null });
  if (donVi.loai === 'XA_PHUONG') {
    if (ids && (ids.length !== 1 || ids[0] !== donVi.id)) return sai('Địa bàn của mục phải là chính đơn vị.');
    return ketQua([], [donVi.id]);
  }
  if (!ids || ids.length === 0) return sai('Chọn xã, phường nơi có mục này.');
  if (loai === 'NHA_DAT' && ids.length > 1) return sai('Nhà, đất chỉ thuộc một xã, phường.');
  if (ids.length > SO_DIA_BAN_TOI_DA) return sai(`Mỗi dự án ghi tối đa ${SO_DIA_BAN_TOI_DA} xã, phường.`);
  if (new Set(ids).size !== ids.length) return sai('Có xã, phường được chọn hai lần.');
  return ketQua([], [...ids]);
}

/** Câu từ chối khi không thêm được minh chứng loại này vào mục; null khi thêm được. */
export function loiThemMinhChungTaiSan(loai: LoaiMinhChung, daCo: readonly { loai: LoaiMinhChung }[]): string | null {
  if (loai === 'VAN_BAN_MAT' && daCo.some((m) => m.loai === 'VAN_BAN_MAT')) {
    return "Mục này đã có dấu 'Gửi theo đường văn bản mật'.";
  }
  if (daCo.length >= SO_MINH_CHUNG_TOI_DA) return `Mỗi mục chỉ ghi tối đa ${SO_MINH_CHUNG_TOI_DA} minh chứng.`;
  return null;
}

/** Câu từ chối khi thêm `soThem` mục thì vượt trần của đơn vị; null khi thêm được. `soDangCo` gồm cả mục đã bỏ, đã gộp. */
export function loiVuotSoMuc(soDangCo: number, soThem: number): string | null {
  const con = SO_MUC_TOI_DA - soDangCo;
  if (soThem <= con) return null;
  if (con <= 0) return CAU_DU_SO_MUC;
  return `Đơn vị đã có ${soVN(soDangCo)} mục, tối đa ${soVN(SO_MUC_TOI_DA)} mục. Chỉ thêm được ${soVN(con)} mục nữa mà tệp có ${soVN(soThem)} mục. Bớt dòng trong tệp rồi tải lên lại.`;
}

// ---------- Mã ----------

const DAU_MA: Readonly<Record<LoaiTaiSan, string>> = { NHA_DAT: 'ND', DU_AN: 'DA' };
export const maTaiSan = (loai: LoaiTaiSan, so: number): string => `${DAU_MA[loai]}-${String(so).padStart(4, '0')}`;
/** Số thứ tự trong mã; 0 khi không phải mã. */
export const soCuaMa = (ma: string): number => Number(/^(?:ND|DA)-(\d+)$/.exec(ma)?.[1] ?? 0);

// ---------- Đếm và tình trạng khai ----------

/** Mỗi phần tử là một mục, nên mục nằm trên nhiều xã vẫn đếm một lần. Bỏ qua mục đã bỏ, đã gộp. */
export function demTaiSan(
  muc: Iterable<{ tinhTrang: TinhTrangTaiSan; hanXuLy: Ngay | null; daBo: boolean; daGop: boolean }>,
  homNay: Ngay,
): DemTaiSan {
  const d: DemTaiSan = { tong: 0, chuaCoPhuongAn: 0, daCoPhuongAn: 0, daXuLyXong: 0, quaHan: 0 };
  for (const m of muc) {
    if (m.daBo || m.daGop) continue;
    d.tong++;
    if (m.tinhTrang === 'CHUA_CO_PHUONG_AN') d.chuaCoPhuongAn++;
    else if (m.tinhTrang === 'DA_XU_LY_XONG') d.daXuLyXong++;
    else d.daCoPhuongAn++;
    if (quaHanXuLy(m, homNay)) d.quaHan++;
  }
  return d;
}

/** `soMuc`: số mục chưa bỏ, kể cả mục đã bị gộp. */
export const tinhTrangKhai = (soMuc: number, coDauKhongCo: boolean): TinhTrangKhai =>
  soMuc > 0 ? 'CO_MUC' : coDauKhongCo ? 'KHONG_CO' : 'CHUA_KHAI';

// ---------- Có thể trùng ----------

export const tenSoSanh = (ten: string): string =>
  boDau(ten)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const NGAN_NHAT = 8;

/** Khoảng cách sửa giữa hai chuỗi có vượt `tran` không. Chỉ tính dải quanh đường chéo, dừng sớm. */
function trongKhoangSua(a: string, b: string, tran: number): boolean {
  const [n, m] = [a.length, b.length];
  if (Math.abs(n - m) > tran) return false;
  const xa = tran + 1;
  let truoc = new Int32Array(m + 1);
  for (let j = 0; j <= m; j++) truoc[j] = Math.min(j, xa);
  let nay = new Int32Array(m + 1).fill(xa);
  for (let i = 1; i <= n; i++) {
    const dau = Math.max(1, i - tran);
    const cuoi = Math.min(m, i + tran);
    nay[dau - 1] = dau === 1 ? Math.min(i, xa) : xa;
    let nhoNhat = nay[dau - 1]!;
    const c = a.charCodeAt(i - 1);
    for (let j = dau; j <= cuoi; j++) {
      const v = Math.min(truoc[j - 1]! + (c === b.charCodeAt(j - 1) ? 0 : 1), truoc[j]! + 1, nay[j - 1]! + 1);
      nay[j] = v;
      if (v < nhoNhat) nhoNhat = v;
    }
    if (cuoi < m) nay[cuoi + 1] = xa;
    if (nhoNhat > tran) return false;
    [truoc, nay] = [nay, truoc];
  }
  return truoc[m]! <= tran;
}

function giongKhongTinhKhoangCach(a: string, b: string): boolean {
  if (a === '' || b === '') return false;
  if (a === b) return true;
  const [ngan, dai] = a.length <= b.length ? [a, b] : [b, a];
  return ngan.length >= NGAN_NHAT && dai.includes(ngan);
}

/** Nhận hai `tenSoSanh`. Bằng nhau, chứa trọn nhau, hoặc khác nhau không quá 20% (mục 19.3.7). */
export function tenGanGiong(a: string, b: string): boolean {
  if (giongKhongTinhKhoangCach(a, b)) return true;
  if (Math.min(a.length, b.length) < NGAN_NHAT) return false;
  return trongKhoangSua(a, b, Math.floor(Math.max(a.length, b.length) / 5));
}

export interface MucSoTen {
  id: number;
  loai: LoaiTaiSan;
  tenSoSanh: string;
  diaBanIds: readonly number[];
}
/** Khóa của một cặp, không phụ thuộc thứ tự. */
export const khoaCap = (a: number, b: number): string => (a < b ? `${a}-${b}` : `${b}-${a}`);

/** Số lần xuất hiện của từng chữ, để loại nhanh cặp chắc chắn khác xa mà không phải tính khoảng cách sửa. */
const O_CHU = 37;
function demChu(s: string): Uint16Array {
  const d = new Uint16Array(O_CHU);
  for (let i = 0; i < s.length; i++) d[s.charCodeAt(i) % O_CHU]!++;
  return d;
}
function chacChanXa(a: Uint16Array, b: Uint16Array, tran: number): boolean {
  let hon = 0;
  let kem = 0;
  for (let i = 0; i < O_CHU; i++) {
    const h = a[i]! - b[i]!;
    if (h > 0) hon += h;
    else kem -= h;
  }
  return hon > tran || kem > tran;
}

/**
 * Các cặp cùng loại, có địa bàn chung, tên gần giống, chưa được giữ riêng. `muc` chỉ gồm mục chưa bỏ, chưa gộp.
 * `canXet`: bỏ qua sớm cặp không cần xét. Kết quả có `aId < bId`, sắp theo id.
 */
export function timCapCoTheTrung(
  muc: readonly MucSoTen[],
  giuRieng: ReadonlySet<string> = new Set(),
  canXet: (aId: number, bId: number) => boolean = () => true,
): { aId: number; bId: number }[] {
  const nhom = new Map<string, { m: MucSoTen; chu: Uint16Array }[]>();
  for (const m of muc) {
    if (m.tenSoSanh === '') continue;
    const x = { m, chu: demChu(m.tenSoSanh) };
    for (const d of m.diaBanIds) {
      const khoa = `${m.loai}:${d}`;
      const ds = nhom.get(khoa);
      if (ds) ds.push(x);
      else nhom.set(khoa, [x]);
    }
  }
  const cap = new Map<string, { aId: number; bId: number }>();
  /** Cặp cùng nằm ở nhiều xã: đã so đủ ở một xã thì thôi. */
  const daSo = new Set<string>();
  let conTatCa = O_TAT_CA;
  // Nhóm nhỏ xét trước, để một nhóm đông bất thường không lấy hết phần của các xã khác.
  ngoai: for (const ds of [...nhom.values()].sort((p, q) => p.length - q.length)) {
    const soDu = ds.length <= NHOM_TOI_DA;
    let conNhom = O_MOI_NHOM;
    for (let i = 0; i < ds.length; i++) {
      for (let j = i + 1; j < ds.length; j++) {
        const [x, y] = [ds[i]!, ds[j]!];
        const [a, b] = [x.m, y.m];
        if (a.id === b.id || !canXet(a.id, b.id)) continue;
        const nhieuXa = a.diaBanIds.length > 1 && b.diaBanIds.length > 1;
        if (nhieuXa && daSo.has(khoaCap(a.id, b.id))) continue;
        let giong = giongKhongTinhKhoangCach(a.tenSoSanh, b.tenSoSanh);
        if (!giong && soDu) {
          const [ngan, dai] = [a.tenSoSanh.length, b.tenSoSanh.length].sort((p, q) => p - q) as [number, number];
          const tran = Math.floor(dai / 5);
          if (ngan >= NGAN_NHAT && dai - ngan <= tran && !chacChanXa(x.chu, y.chu, tran)) {
            const ton = ngan * (2 * tran + 1);
            if (ton <= Math.min(conNhom, conTatCa)) {
              conNhom -= ton;
              conTatCa -= ton;
              giong = trongKhoangSua(a.tenSoSanh, b.tenSoSanh, tran);
            }
          }
        }
        if (nhieuXa && (giong || soDu)) daSo.add(khoaCap(a.id, b.id));
        if (!giong) continue;
        const khoa = khoaCap(a.id, b.id);
        if (giuRieng.has(khoa)) continue;
        cap.set(khoa, { aId: Math.min(a.id, b.id), bId: Math.max(a.id, b.id) });
        if (cap.size >= SO_CAP_TOI_DA) break ngoai;
      }
    }
  }
  return [...cap.values()].sort((p, q) => p.aId - q.aId || p.bId - q.bId);
}

export const cauNhacTrung = (ma: string): string =>
  `Tên này gần giống mục ${ma} đơn vị đã khai. Kiểm tra để không khai hai lần.`;

// ---------- Tệp Excel (mục 19.3.9) ----------

export const TRANG_DANH_MUC = 'Danh mục';
/** Khóa và tên từng cột, đúng thứ tự trong tệp mẫu. Cả bảy cột đều phải có. */
export const COT_TAI_SAN = {
  loai: 'Loại',
  ten: 'Tên',
  diaBan: 'Địa bàn (xã, phường)',
  hienTrang: 'Hiện trạng, nguyên nhân',
  phuongAn: 'Phương án xử lý',
  phuongAnKhac: 'Phương án khác (ghi rõ)',
  hanXuLy: 'Hạn xử lý xong',
} as const;
export type KhoaCotTaiSan = keyof typeof COT_TAI_SAN;
export const CAC_COT_TAI_SAN = Object.keys(COT_TAI_SAN) as KhoaCotTaiSan[];
/** Một dòng đọc từ tệp, ô trống là null. Ô ngày của Excel đã đổi thành dd/mm/yyyy. */
export type DongThoTaiSan = { soDong: number } & Record<KhoaCotTaiSan, string | null>;

export const DAU_VI_DU = '(ví dụ, xóa dòng này)';
const KHOA_VI_DU = khoaTen(DAU_VI_DU);
export const laDongViDu = (d: Pick<DongThoTaiSan, 'ten'>): boolean => d.ten !== null && khoaTen(d.ten).includes(KHOA_VI_DU);

/** So chữ của ô chọn: không phân biệt hoa thường, dấu cách thừa, dấu cách quanh dấu phẩy. */
const khoaChu = (s: string): string => khoaTen(s).replace(/\s*,\s*/g, ', ');
const traNhan = <T extends string>(ma: readonly T[], nhan: Readonly<Record<T, string>>): ((s: string) => T | null) => {
  const bang = new Map(ma.map((m) => [khoaChu(nhan[m]), m]));
  return (s) => bang.get(khoaChu(s)) ?? null;
};
const traLoai = traNhan(CAC_LOAI_TAI_SAN, TEN_LOAI_TAI_SAN);
const traPhuongAn = traNhan(CAC_PHUONG_AN, TEN_PHUONG_AN);
const lietKe = <T extends string>(ma: readonly T[], nhan: Readonly<Record<T, string>>): string =>
  ma.map((m) => `"${nhan[m]}"`).join(', ');

/** Chữ trong tệp dùng để nêu lại trong câu báo hoặc trong bảng xem trước. */
const cat = (s: string, toiDa: number): string => (s.length > toiDa ? `${s.slice(0, toiDa)}…` : s);
const thuongChuDau = (s: string): string => s.slice(0, 1).toLowerCase() + s.slice(1);

/** Ô ngày → 'yyyy-mm-dd', hoặc câu lỗi. */
export function docNgayExcel(s: string): { ngay: Ngay } | { loi: string } {
  const ngay = docNgay(s);
  if (ngay) return { ngay };
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return { loi: 'ngày phải ghi theo dạng dd/mm/yyyy, ví dụ 30/06/2027.' };
  return { loi: Number(m[3]) >= 2000 && Number(m[3]) <= 2100 ? `ngày ${s.trim()} không có.` : 'năm phải từ 2000 đến 2100.' };
}

export interface NguCanhNhap {
  donVi: { id: number; ten: string; loai: LoaiDonVi };
  /** Mọi xã, phường đơn vị được chọn. */
  diaBan: readonly DiaBan[];
  /** Mục chưa bỏ, chưa gộp của CHÍNH đơn vị. */
  mucDaCo: readonly (MucSoTen & { ma: string })[];
  homNay: Ngay;
}
export interface TaiSanSeTao extends NoiDungTaiSan {
  soDong: number;
  loai: LoaiTaiSan;
  diaBanIds: number[];
}
export interface KetQuaKiemNhap {
  dong: DongXemTruocTaiSan[];
  dem: XemTruocTaiSan['dem'];
  /** Các dòng hợp lệ. Chỉ được ghi khi `dem.loi` bằng 0. */
  seTao: TaiSanSeTao[];
}

/** Đọc và kiểm một dòng của tệp. */
export function kiemDongTaiSan(
  d: DongThoTaiSan,
  nguCanh: Pick<NguCanhNhap, 'donVi' | 'homNay'> & { diaBanTheoTen: ReadonlyMap<string, number> },
): { loi: DongXemTruocTaiSan['loi']; giaTri: TaiSanSeTao | null } {
  const loi: DongXemTruocTaiSan['loi'] = [];
  const them = (k: KhoaCotTaiSan, cau: string): void => {
    loi.push({ cot: COT_TAI_SAN[k], thongBao: `Dòng ${d.soDong}, cột ${COT_TAI_SAN[k]}: ${cau}` });
  };
  const { donVi, diaBanTheoTen, homNay } = nguCanh;

  const loai = d.loai === null ? null : traLoai(d.loai);
  if (loai === null) them('loai', `ghi một trong hai loại ${lietKe(CAC_LOAI_TAI_SAN, TEN_LOAI_TAI_SAN)}.`);

  let diaBanIds: number[] | null = null;
  const tenXa = (d.diaBan ?? '').split(';').map((s) => s.trim()).filter((s) => s !== '');
  if (donVi.loai === 'XA_PHUONG') {
    if (tenXa.length > 0 && (tenXa.length > 1 || khoaTen(tenXa[0]!) !== khoaTen(donVi.ten))) {
      them('diaBan', 'để trống hoặc ghi đúng tên đơn vị mình.');
    } else diaBanIds = [donVi.id];
  } else {
    const la = tenXa.filter((t) => !diaBanTheoTen.has(khoaTen(t)));
    if (la.length > 0) {
      const them5 = la.length > 5 ? ` và ${la.length - 5} tên khác` : '';
      them('diaBan', `không có xã, phường tên ${la.slice(0, 5).map((t) => `"${cat(t, 60)}"`).join(', ')}${them5}. Chép tên từ trang "Xã, phường".`);
    } else {
      // Loại sai thì đã báo ở cột Loại; vẫn kiểm số lượng theo dự án.
      const k = kiemDiaBan(loai ?? 'DU_AN', donVi, tenXa.map((t) => diaBanTheoTen.get(khoaTen(t))!));
      if (k.giaTri === null) them('diaBan', thuongChuDau(k.loi[0]!.message));
      else diaBanIds = k.giaTri;
    }
  }

  const phuongAn = d.phuongAn === null ? null : traPhuongAn(d.phuongAn);
  if (phuongAn === null) them('phuongAn', `ghi một trong các phương án ${lietKe(CAC_PHUONG_AN, TEN_PHUONG_AN)}.`);
  const han = d.hanXuLy === null ? null : docNgayExcel(d.hanXuLy);
  const hanSai = han !== null && 'loi' in han;
  if (hanSai) them('hanXuLy', han.loi);

  const k = kiemBieuTaiSan(
    { ...d, phuongAn: phuongAn ?? 'CHUA_CO', hanXuLy: han && 'ngay' in han ? han.ngay : null },
    homNay,
  );
  for (const l of k.loi) {
    const cot = l.path as KhoaCotTaiSan;
    // Chưa đọc được phương án hoặc hạn thì các lỗi suy ra từ chúng chỉ gây rối.
    if (phuongAn === null && (cot === 'phuongAnKhac' || cot === 'hanXuLy')) continue;
    if (hanSai && cot === 'hanXuLy') continue;
    them(cot, thuongChuDau(l.message));
  }
  if (loi.length > 0 || loai === null || diaBanIds === null || k.giaTri === null) return { loi, giaTri: null };
  return { loi, giaTri: { ...k.giaTri, soDong: d.soDong, loai, diaBanIds } };
}

/** Kiểm cả tệp. Dòng ví dụ bị bỏ qua và chỉ đếm. */
export function kiemTepTaiSan(tho: readonly DongThoTaiSan[], nguCanh: NguCanhNhap): KetQuaKiemNhap {
  const canKiem = tho.filter((d) => !laDongViDu(d));
  const diaBanTheoTen = new Map(nguCanh.diaBan.map((x) => [khoaTen(x.ten), x.id]));
  const kiem = canKiem.map((d) => kiemDongTaiSan(d, { ...nguCanh, diaBanTheoTen }));
  const seTao = kiem.flatMap((k) => k.giaTri ?? []);

  // Dòng của tệp mang id âm để không lẫn với mục đã có; không so lại các mục đã có với nhau.
  const trungCua = new Map<number, string[]>();
  const ghi = (soDong: number, chu: string): void => {
    const ds = trungCua.get(soDong);
    if (ds) ds.push(chu);
    else trungCua.set(soDong, [chu]);
  };
  const maCua = new Map(nguCanh.mucDaCo.map((m) => [m.id, m.ma]));
  const dongMoi = seTao.map((s) => ({ id: -s.soDong, loai: s.loai, tenSoSanh: tenSoSanh(s.ten), diaBanIds: s.diaBanIds }));
  for (const { aId, bId } of timCapCoTheTrung([...dongMoi, ...nguCanh.mucDaCo], new Set(), (a, b) => a < 0 || b < 0)) {
    if (bId > 0) ghi(-aId, `mục ${maCua.get(bId)}`);
    else {
      ghi(-aId, `dòng ${-bId} của tệp`);
      ghi(-bId, `dòng ${-aId} của tệp`);
    }
  }
  const gonTrung = (ds: string[] = []): string[] => (ds.length > 5 ? [...ds.slice(0, 5), `${ds.length - 5} chỗ khác`] : ds);

  const catO = (s: string | null): string | null => (s === null ? null : cat(s, TEN_MUC_TOI_DA));
  const dong = canKiem.map((d, i): DongXemTruocTaiSan => {
    const { loi } = kiem[i]!;
    return {
      soDong: d.soDong,
      loai: catO(d.loai),
      ten: catO(d.ten),
      diaBan: catO(d.diaBan),
      phuongAn: catO(d.phuongAn),
      hanXuLy: catO(d.hanXuLy),
      trangThai: loi.length > 0 ? 'LOI' : 'SE_TAO',
      loi,
      coTheTrung: gonTrung(trungCua.get(d.soDong)),
    };
  });
  return {
    dong,
    seTao,
    dem: {
      tongDong: tho.length,
      seTao: seTao.length,
      loi: dong.filter((d) => d.trangThai === 'LOI').length,
      coTheTrung: dong.filter((d) => d.coTheTrung.length > 0).length,
      boQua: tho.length - canKiem.length,
    },
  };
}
