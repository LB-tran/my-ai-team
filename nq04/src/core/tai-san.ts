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
 * Ngân sách của một lượt dò trùng, tính bằng số ô của bảng khoảng cách sửa: cả lượt chạy khoảng nửa giây. Mọi cặp được
 * duyệt đều tốn công, kể cả cặp bị bỏ qua. Danh mục thật dùng chưa tới một phần mười.
 */
const NGAN_SACH_DO_TRUNG = 80_000_000;
/** Dò cho một mục chạy mỗi lần mở trang hay lưu, nên chỉ được một phần tư: tên khó nhất cũng xa mức 1 giây. */
export const NGAN_SACH_MOT_MUC = NGAN_SACH_DO_TRUNG / 4;
const CONG_DUYET = 4;
const CONG_TIM_CHU = 30;
const CONG_DEM_CHU = 15;
const CONG_GHI_CAP = 200;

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

/** Dùng lại giữa các lần gọi: cấp mảng mới cho từng cặp tên tốn hơn chính phép tính. */
let demTruoc = new Int32Array(1024);
let demNay = new Int32Array(1024);

/** Khoảng cách sửa giữa hai chuỗi có vượt `tran` không. Chỉ tính dải quanh đường chéo, dừng sớm. */
function trongKhoangSua(a: string, b: string, tran: number): boolean {
  let n = a.length;
  let m = b.length;
  if (Math.abs(n - m) > tran) return false;
  // Phần đầu và phần đuôi giống nhau không làm đổi khoảng cách, mà tên đặt theo khuôn thì phần đó chiếm gần hết.
  let bo = 0;
  while (bo < n && bo < m && a.charCodeAt(bo) === b.charCodeAt(bo)) bo++;
  while (n > bo && m > bo && a.charCodeAt(n - 1) === b.charCodeAt(m - 1)) {
    n--;
    m--;
  }
  n -= bo;
  m -= bo;
  const xa = tran + 1;
  if (demNay.length <= m) {
    demTruoc = new Int32Array(m * 2);
    demNay = new Int32Array(m * 2);
  }
  let truoc = demTruoc;
  let nay = demNay;
  for (let j = 0; j <= m; j++) {
    truoc[j] = j < xa ? j : xa;
    nay[j] = xa;
  }
  for (let i = 1; i <= n; i++) {
    const dau = Math.max(1, i - tran);
    const cuoi = Math.min(m, i + tran);
    let trai = dau === 1 && i < xa ? i : xa;
    nay[dau - 1] = trai;
    let nhoNhat = trai;
    let cheo = truoc[dau - 1]!;
    const c = a.charCodeAt(bo + i - 1);
    for (let j = dau; j <= cuoi; j++) {
      const tren = truoc[j]!;
      let v = c === b.charCodeAt(bo + j - 1) ? cheo : cheo + 1;
      if (tren + 1 < v) v = tren + 1;
      if (trai + 1 < v) v = trai + 1;
      nay[j] = v;
      cheo = tren;
      trai = v;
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

/** Dấu của các cặp chữ liền nhau, 256 bit. Tên này chứa trọn tên kia thì phải có đủ dấu của tên kia. */
const TU_DAU = 8;
function ghiDau(s: string, dau: Uint32Array, tu: number): void {
  for (let i = 1; i < s.length; i++) {
    const h = (s.charCodeAt(i - 1) * 31 + s.charCodeAt(i)) & 255;
    dau[tu + (h >> 5)]! |= 1 << (h & 31);
  }
}

type Cap = { aId: number; bId: number };
export interface KetQuaDoTrung {
  /** `aId < bId`, sắp theo id. */
  cap: Cap[];
  /** Danh mục quá lớn nên mới dò được một phần. */
  chuaDoHet: boolean;
}
export interface TuyChonDoTrung {
  giuRieng?: ReadonlySet<string>;
  /** Chỉ tìm các cặp có ít nhất một mục trong `soDau` mục đầu, và so đủ ba quy tắc dù xã đông. */
  soDau?: number;
  /**
   * Chỉ dùng khi `soDau` là 1: duyệt theo thứ tự của `muc`, thôi ngay khi đã gặp bấy nhiêu mục trùng. Bấy nhiêu mục đầu
   * chắc chắn đúng; `cap` có thể gồm thêm mục cùng tên đứng sau.
   */
  dungKhiDu?: number;
  nganSach?: number;
}

/**
 * Các cặp cùng loại, có địa bàn chung, tên gần giống, chưa được giữ riêng. `muc` chỉ gồm mục chưa bỏ, chưa gộp.
 * Xã có trên 500 mục chỉ so tên bằng nhau và chứa trọn (mục 19.3.7). Hết ngân sách thì trả phần đã tìm.
 */
export function doCapCoTheTrung(muc: readonly MucSoTen[], tuyChon: TuyChonDoTrung = {}): KetQuaDoTrung {
  const { giuRieng = new Set<string>(), soDau, dungKhiDu = Infinity, nganSach = NGAN_SACH_DO_TRUNG } = tuyChon;
  const cap = new Map<string, Cap>();
  let con = nganSach;
  let chuaDoHet = false;

  /** false: thôi, không xét gì thêm. */
  const doMotLoai = (ds: readonly MucSoTen[], dauTien: number): boolean => {
    // Bit thứ n: có mặt ở địa bàn thứ n, địa bàn ít mục đứng trước. Mọi thứ dùng trong vòng lặp cặp nằm trong mảng
    // số liền nhau; để rời trong từng đối tượng thì chậm hơn gần mười lần.
    const soMucO = new Map<number, number>();
    for (const m of ds) for (const d of new Set(m.diaBanIds)) soMucO.set(d, (soMucO.get(d) ?? 0) + 1);
    const noiXep = [...soMucO].sort((p, q) => p[1] - q[1] || p[0] - q[0]);
    const thuTu = new Map(noiXep.map(([d], i) => [d, i]));
    const W = Math.ceil(noiXep.length / 32);
    /** Địa bàn không quá đông: cặp gặp nhau ở đó được so đủ ba quy tắc. */
    const itMuc = new Uint32Array(W);
    noiXep.forEach(([, n], i) => {
      if (soDau !== undefined || n <= NHOM_TOI_DA) itMuc[i >> 5]! |= 1 << (i & 31);
    });
    const noi = new Uint32Array(ds.length * W);
    const dau = new Uint32Array(ds.length * TU_DAU);
    const dai = new Int32Array(ds.length);
    /** Hai tên bằng nhau thì cùng số. */
    const soTen = new Int32Array(ds.length);
    const soCuaTen = new Map<string, number>();
    const chu = ds.map((m) => demChu(m.tenSoSanh));
    ds.forEach((m, i) => {
      for (const d of m.diaBanIds) {
        const n = thuTu.get(d)!;
        noi[i * W + (n >> 5)]! |= 1 << (n & 31);
      }
      ghiDau(m.tenSoSanh, dau, i * TU_DAU);
      dai[i] = m.tenSoSanh.length;
      const so = soCuaTen.get(m.tenSoSanh) ?? soCuaTen.size;
      soCuaTen.set(m.tenSoSanh, so);
      soTen[i] = so;
    });

    /** false: đã đủ số cặp tối đa. */
    const ghi = (i: number, j: number): boolean => {
      const [a, b] = [ds[i]!.id, ds[j]!.id];
      const khoa = khoaCap(a, b);
      con -= CONG_GHI_CAP;
      if (a === b || giuRieng.has(khoa)) return true;
      if (cap.size >= SO_CAP_TOI_DA) return false;
      cap.set(khoa, { aId: Math.min(a, b), bId: Math.max(a, b) });
      return true;
    };
    /** Hai tên khác nhau có gần giống không. Trừ công vào ngân sách. */
    const giong = (i: number, j: number, soDu: boolean): boolean => {
      const xuoi = dai[i]! <= dai[j]!;
      const ngan = xuoi ? i : j;
      const kia = xuoi ? j : i;
      const n = dai[ngan]!;
      const m = dai[kia]!;
      if (n < NGAN_NHAT) return false;
      if (n < m) {
        let du = true;
        for (let w = 0; du && w < TU_DAU; w++) du = (dau[ngan * TU_DAU + w]! & ~dau[kia * TU_DAU + w]!) === 0;
        if (du) {
          con -= CONG_TIM_CHU + m;
          if (ds[kia]!.tenSoSanh.includes(ds[ngan]!.tenSoSanh)) return true;
        }
      }
      if (!soDu) return false;
      const tran = Math.floor(m / 5);
      if (m - n > tran) return false;
      con -= CONG_DEM_CHU;
      if (chacChanXa(chu[i]!, chu[j]!, tran)) return false;
      con -= n * (2 * tran + 1);
      return trongKhoangSua(ds[i]!.tenSoSanh, ds[j]!.tenSoSanh, tran);
    };

    // Tên bằng nhau tìm bằng bảng băm và tìm trước, để khi hết ngân sách thì phần chắc chắn trùng đã có.
    const cungTen = Array.from({ length: soCuaTen.size }, (): number[] => []);
    soTen.forEach((so, i) => cungTen[so]!.push(i));
    for (const nhom of cungTen) {
      for (let p = 0; p < nhom.length && nhom[p]! < dauTien; p++) {
        const i = nhom[p]!;
        for (let q = p + 1; q < nhom.length; q++) {
          if ((con -= CONG_DUYET) < 0) return false;
          const j = nhom[q]!;
          let chung = false;
          for (let w = 0; !chung && w < W; w++) chung = (noi[i * W + w]! & noi[j * W + w]!) !== 0;
          if (chung && !ghi(i, j)) return false;
        }
      }
    }

    // Duyệt theo từng địa bàn hay duyệt thẳng mọi cặp, tùy cách nào ít lượt hơn: dự án nằm trên 30 xã thì cách đầu gặp
    // lại một cặp tới 30 lần.
    const luotTheoNoi = noiXep.reduce((t, [, n]) => t + (n * (n - 1)) / 2, 0);
    if (soDau !== undefined || luotTheoNoi > (ds.length * (ds.length - 1)) / 2) {
      let daGap = 0;
      for (let i = 0; i < dauTien; i++) {
        for (let j = i + 1; j < ds.length; j++) {
          if (daGap >= dungKhiDu) return true;
          if ((con -= CONG_DUYET) < 0) return false;
          if (soTen[i] === soTen[j]) {
            if (cap.has(khoaCap(ds[i]!.id, ds[j]!.id))) daGap++;
            continue;
          }
          let chung = false;
          let soDu = false;
          for (let w = 0; w < W; w++) {
            const c = noi[i * W + w]! & noi[j * W + w]!;
            if (c === 0) continue;
            chung = true;
            if ((c & itMuc[w]!) !== 0) soDu = true;
          }
          if (!chung || !giong(i, j, soDu)) continue;
          if (!ghi(i, j)) return false;
          if (cap.has(khoaCap(ds[i]!.id, ds[j]!.id))) daGap++;
        }
      }
      return true;
    }

    const nhomNoi = noiXep.map((): number[] => []);
    ds.forEach((m, i) => {
      for (const d of new Set(m.diaBanIds)) nhomNoi[thuTu.get(d)!]!.push(i);
    });
    for (let k = 0; k < nhomNoi.length; k++) {
      const nhom = nhomNoi[k]!;
      const soDu = nhom.length <= NHOM_TOI_DA;
      const tuK = k >> 5;
      const truocK = (1 << (k & 31)) - 1;
      // Nơi ít mục xét trước, và mỗi nơi chỉ được dùng nửa phần còn lại: một nơi bất thường không lấy hết phần của nơi khác.
      const chuaLai = k === nhomNoi.length - 1 ? 0 : Math.floor(con / 2);
      xet: for (let p = 0; p < nhom.length; p++) {
        const i = nhom[p]!;
        for (let q = p + 1; q < nhom.length; q++) {
          if ((con -= CONG_DUYET) < chuaLai) {
            chuaDoHet = true;
            break xet;
          }
          const j = nhom[q]!;
          if (soTen[i] === soTen[j]) continue;
          // Cặp này đã xét ở một địa bàn đứng trước.
          let daXet = (noi[i * W + tuK]! & noi[j * W + tuK]! & truocK) !== 0;
          for (let w = 0; !daXet && w < tuK; w++) daXet = (noi[i * W + w]! & noi[j * W + w]!) !== 0;
          if (!daXet && giong(i, j, soDu) && !ghi(i, j)) return false;
        }
      }
    }
    return true;
  };

  for (const loai of CAC_LOAI_TAI_SAN) {
    const coTen = (m: MucSoTen): boolean => m.loai === loai && m.tenSoSanh !== '';
    const ds = muc.filter(coTen);
    if (!doMotLoai(ds, soDau === undefined ? ds.length : muc.slice(0, soDau).filter(coTen).length)) chuaDoHet = true;
  }
  return { cap: [...cap.values()].sort((p, q) => p.aId - q.aId || p.bId - q.bId), chuaDoHet };
}

export const timCapCoTheTrung = (muc: readonly MucSoTen[], giuRieng: ReadonlySet<string> = new Set()): Cap[] =>
  doCapCoTheTrung(muc, { giuRieng }).cap;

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
export type DongThoTaiSan = { soDong: number; quaDai?: KhoaCotTaiSan[] } & Record<KhoaCotTaiSan, string | null>;

/** Trần của từng ô. Ô dài hơn thì bộ đọc bỏ chữ, ghi tên cột vào `quaDai`, dòng đó thành dòng lỗi. */
export const O_EXCEL_TOI_DA: Readonly<Record<KhoaCotTaiSan, number>> = {
  loai: TEN_MUC_TOI_DA,
  ten: TEN_MUC_TOI_DA,
  diaBan: 7000, // 30 tên, mỗi tên tới 200 ký tự
  hienTrang: HIEN_TRANG_TOI_DA,
  phuongAn: TEN_MUC_TOI_DA,
  phuongAnKhac: PHUONG_AN_KHAC_TOI_DA,
  hanXuLy: TEN_MUC_TOI_DA,
};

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
  /** Chưa so hết với các mục đã khai: "có thể trùng" có thể còn thiếu. */
  chuaDoHet: boolean;
}

/** Đọc và kiểm một dòng của tệp. */
export function kiemDongTaiSan(
  d: DongThoTaiSan,
  nguCanh: Pick<NguCanhNhap, 'donVi' | 'homNay'> & { diaBanTheoTen: ReadonlyMap<string, number> },
): { loi: DongXemTruocTaiSan['loi']; giaTri: TaiSanSeTao | null } {
  const loi: DongXemTruocTaiSan['loi'] = [];
  const ghi = (k: KhoaCotTaiSan, cau: string): void => {
    loi.push({ cot: COT_TAI_SAN[k], thongBao: `Dòng ${d.soDong}, cột ${COT_TAI_SAN[k]}: ${cau}` });
  };
  const quaDai = new Set(d.quaDai);
  for (const k of quaDai) ghi(k, `chữ dài quá ${soVN(O_EXCEL_TOI_DA[k])} ký tự.`);
  /** Ô quá dài đã mất chữ, nên lỗi khác của chính ô đó không còn nghĩa. */
  const them = (k: KhoaCotTaiSan, cau: string): void => {
    if (!quaDai.has(k)) ghi(k, cau);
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
  const { cap, chuaDoHet } = doCapCoTheTrung([...dongMoi, ...nguCanh.mucDaCo], { soDau: dongMoi.length });
  for (const { aId, bId } of cap) {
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
    chuaDoHet,
    dem: {
      tongDong: tho.length,
      seTao: seTao.length,
      loi: dong.filter((d) => d.trangThai === 'LOI').length,
      coTheTrung: dong.filter((d) => d.coTheTrung.length > 0).length,
      boQua: tho.length - canKiem.length,
    },
  };
}
