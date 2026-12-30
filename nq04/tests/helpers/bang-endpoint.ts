// Bảng MỌI endpoint của ARCHITECTURE.md mục 7.3 (đợt 1, 23 dòng), mục 17.5 (đợt 2, 28 dòng), mục 18.5 (đợt 3, 19 dòng),
// mục 19.5 (đợt 4, 26 dòng), mục 20.10 (đợt 5, 9 dòng) và mục 21.9 (đợt 6, 20 dòng) kèm kỳ vọng tường minh cho từng quyền.
// Dùng chung cho test phân quyền, test "buộc đổi mật khẩu" và test CSRF.
import type { Express } from 'express';
import type { Response } from 'supertest';
import type { NguoiThucHien } from '@/auth/context';
import type { NguongCanhBao } from '@/core/canh-bao';
import type { BaoCaoQuy, KetQuaLuuTaiSan, Quyen, SoLieuNen, TaiSanChiTiet, ViecChiTiet, XemTruocTaiSan } from '@/core/kieu';
import { doi, idNhiemVu, khaiPhan2KhongCo, khoiTaoDanhMuc, pdfMau, taiTep, themVanBan, tuyChonPdf } from './dot-2';
import { datBaoCaoKhac, datNenDaXacNhan, dienDu, ganTepBaoCao, guiBaoCao, khoiTaoDot3, nguoiCua, voiNgayNghiepVu } from './dot-3';
import type { KyDot3 } from './dot-3';
import { GOC, taiTepTaiSan, tepTaiSan, thanTao, themTepMuc, themVanBanMuc } from './dot-4';
import { matKhauMoi, taoDonViCoTaiKhoan, taoTaiKhoan } from './du-lieu';
import type { DanCu, TaiKhoanThu } from './du-lieu';
import { taoTepDanhSach } from './excel';
import { Khach, vao } from './khach';
import type { BoThu } from './ung-dung';

export type VaiTro = 'CHUA_DANG_NHAP' | Quyen;
export const CAC_VAI_TRO: VaiTro[] = ['CHUA_DANG_NHAP', 'DON_VI', 'THAM_DINH', 'LANH_DAO', 'QUAN_TRI'];

let dem = 0;
export const soMoi = (): number => ++dem;

export interface NguCanhBang {
  bo: BoThu;
  danCu: DanCu;
  /** Quản trị chính, đã đăng nhập: chủ của các tài nguyên dùng để thử người KHÁC. */
  quanTri: Khach;
}

/** Tài khoản mới tinh của một quyền, đã đăng nhập. */
export async function khachMoi(bo: BoThu, vaiTro: VaiTro, them: { phaiDoiMatKhau?: boolean } = {}): Promise<{ k: Khach; tk: TaiKhoanThu | null }> {
  if (vaiTro === 'CHUA_DANG_NHAP') return { k: new Khach(bo.app), tk: null };
  const n = soMoi();
  const tk =
    vaiTro === 'DON_VI'
      ? await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu thử ${n}`, `dux_thu${n}`, them)
      : await taoTaiKhoan(bo.db, { tenDangNhap: `bnc_thu${n}`, quyen: vaiTro, ...them });
  return { k: await vao(bo.app, tk.tenDangNhap, tk.matKhau), tk };
}

/** Một tài khoản đơn vị làm đích cho khóa, mở khóa, đặt lại. */
export const mucTieuMoi = (bo: BoThu): Promise<TaiKhoanThu> => {
  const n = soMoi();
  return taoDonViCoTaiKhoan(bo.db, `Xã Mẫu đích ${n}`, `dux_dich${n}`);
};

export async function tepMotDonVi(): Promise<Buffer> {
  const n = soMoi();
  return taoTepDanhSach([{ ten: `Xã Mẫu nhập ${n}`, tenDangNhap: `dux_nhap${n}` }]);
}

/** Tải tệp lên bằng `k`, trả mã lô. */
export async function loMoi(k: Khach): Promise<string> {
  const res = await k.taiTepLen(await tepMotDonVi());
  if (res.status !== 201) throw new Error(`Không tạo được lô: ${res.status} ${JSON.stringify(res.body)}`);
  return (res.body as { data: { id: string } }).data.id;
}

/** Cấp lại hàng loạt cho một tài khoản đích bằng `k`, trả token phiếu giao. */
export async function phieuMoi(bo: BoThu, k: Khach): Promise<string> {
  const dich = await mucTieuMoi(bo);
  const res = await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dich.id] });
  if (res.status !== 200) throw new Error(`Không tạo được phiếu: ${res.status} ${JSON.stringify(res.body)}`);
  return (res.body as { data: { phieu: { token: string } } }).data.phieu.token;
}

export interface DongBang {
  /** "PHƯƠNG_THỨC đường-dẫn" đúng như route đã đăng ký. */
  ten: string;
  /** Mã HTTP kỳ vọng theo thứ tự: chưa đăng nhập, DON_VI, THAM_DINH, LANH_DAO, QUAN_TRI. */
  kyVong: [number, number, number, number, number];
  /**
   * `tuLam` = true: `k` có quyền và tự tạo tài nguyên của mình (lô, phiếu).
   * `tuLam` = false: dùng tài nguyên có thật của quản trị chính, để lời từ chối không phải do "không tìm thấy".
   * `vaiTro`: quyền của `k` nếu người gọi biết (test ma trận quyền). Các dòng đợt 2 dùng để đơn vị tự tạo việc,
   * minh chứng, tệp của CHÍNH mình; quyền khác thì gọi vào tài nguyên có thật của đơn vị mẫu A.
   */
  goi(k: Khach, nc: NguCanhBang, tuLam: boolean, vaiTro?: VaiTro): Promise<Response>;
}

// ---------- Đồ dựng sẵn của đợt 2 ----------

interface DoDot2 {
  /** id của CHUNG-01 (việc có thời hạn, mọi xã, phường đều có). */
  chung01: number;
  chung02: number;
  chung03: number;
  /** Đơn vị mẫu A đã đăng nhập: chủ của các tài nguyên dùng để thử người KHÁC. */
  kA: Khach;
  /** Tệp PDF của đơn vị mẫu A. */
  tepA: number;
  /** Minh chứng "văn bản có số, ngày" chưa có tệp của đơn vị mẫu A. */
  vanBanA: number;
  thamDinh: NguoiThucHien;
}

const doDot2 = new WeakMap<BoThu, Promise<DoDot2>>();

/** Dựng một lần cho mỗi ứng dụng thử: nạp danh mục, cho đơn vị mẫu A một tệp và một văn bản chưa có tệp. */
export function chuanBiDot2(nc: NguCanhBang): Promise<DoDot2> {
  let d = doDot2.get(nc.bo);
  if (!d) {
    d = (async () => {
      const { bo, danCu } = nc;
      await khoiTaoDanhMuc(bo);
      const [chung01, chung02, chung03] = [await idNhiemVu(bo.db, 'CHUNG-01'), await idNhiemVu(bo.db, 'CHUNG-02'), await idNhiemVu(bo.db, 'CHUNG-03')];
      const kA = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
      const coTep = doi<ViecChiTiet>(await taiTep(kA, chung01), 201);
      const coVanBan = doi<ViecChiTiet>(await themVanBan(kA, chung02), 201);
      return {
        chung01,
        chung02,
        chung03,
        kA,
        tepA: coTep.minhChung[0]!.tep!.id,
        vanBanA: coVanBan.minhChung[0]!.id,
        thamDinh: { taiKhoanId: danCu.thamDinh.id, tenDangNhap: danCu.thamDinh.tenDangNhap, quyen: 'THAM_DINH', donViId: null, ip: null },
      };
    })();
    doDot2.set(nc.bo, d);
  }
  return d;
}

/** Một đơn vị mới tinh, dưới dạng "người thực hiện" để gọi thẳng service (không tốn một lần đăng nhập). */
async function donViMoi(nc: NguCanhBang): Promise<NguoiThucHien & { donViId: number }> {
  const n = soMoi();
  const tk = await taoDonViCoTaiKhoan(nc.bo.db, `Xã Mẫu việc ${n}`, `dux_viec${n}`);
  return { taiKhoanId: tk.id, tenDangNhap: tk.tenDangNhap, quyen: 'DON_VI', donViId: tk.donViId!, ip: null };
}

const NGAY_XA = '2099-12-31';
const LY_DO_MAU = 'Lý do mẫu của bộ test.';

/** Một việc của một đơn vị mới, đang chờ xác nhận (đề nghị "không phát sinh": không cần minh chứng). */
export async function viecChoMoi(nc: NguCanhBang): Promise<{ id: number; phienBan: number }> {
  const d = await chuanBiDot2(nc);
  const v = await nc.bo.dv.viec.gui(d.chung01, { phienBan: 0, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: LY_DO_MAU }, await donViMoi(nc));
  return { id: v.id!, phienBan: v.phienBan };
}

export async function viecDaXacNhanMoi(nc: NguCanhBang): Promise<{ id: number; phienBan: number }> {
  const d = await chuanBiDot2(nc);
  const cho = await viecChoMoi(nc);
  const v = await nc.bo.dv.viec.xacNhan(cho.id, { phienBan: cho.phienBan }, d.thamDinh);
  return { id: v.id!, phienBan: v.phienBan };
}

/** Số liệu nền đã gửi của một đơn vị mới: khai đủ các việc năm 2026, nhập đủ hai số, rồi gửi, đều qua service thật. */
export async function soLieuNenDaGuiMoi(nc: NguCanhBang): Promise<{ id: number; phienBan: number }> {
  await chuanBiDot2(nc);
  const { dv } = nc.bo;
  const nguoi = await donViMoi(nc);
  for (const v of (await dv.soLieuNen.cuaToi(nguoi)).viecNam2026) {
    await dv.viec.luuTinhTrang(v.nhiemVu.id, { phienBan: 0, trangThai: 'DANG_LAM', lyDoCham: LY_DO_MAU, ngayDuKien: NGAY_XA }, nguoi);
  }
  // Đợt 4 (mục 19.3.5): phần 2 phải khai cho cả hai loại mới gửi được.
  for (const loai of ['NHA_DAT', 'DU_AN'] as const) await dv.taiSan.datKhongCo({ loai, khongCo: true }, nguoi);
  const nhap = await dv.soLieuNen.luu({ phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0 }, nguoi);
  const s = await dv.soLieuNen.gui({ phienBan: nhap.phienBan }, nguoi);
  return { id: s.id!, phienBan: s.phienBan };
}

export async function soLieuNenDaXacNhanMoi(nc: NguCanhBang): Promise<{ id: number; phienBan: number }> {
  const d = await chuanBiDot2(nc);
  const gui = await soLieuNenDaGuiMoi(nc);
  const s = await nc.bo.dv.soLieuNen.xacNhan(gui.id, { phienBan: gui.phienBan }, d.thamDinh);
  return { id: s.id!, phienBan: s.phienBan };
}

const laDonVi = (v: VaiTro | undefined): boolean => v === 'DON_VI';
const KHOA_NHAP = 'so-lieu-nen';

// ---------- Đồ dựng sẵn của đợt 3 ----------

interface DoDot3 {
  /** Kỳ quý I/2027 đang mở; quý II, III, IV/2027 chưa mở. */
  ky: KyDot3;
  /** Một kỳ quý đã khóa (để người không có quyền thử "mở lại" vào một kỳ có thật, đúng trạng thái). */
  kyDaKhoa: number;
  /**
   * Đợt 6: kỳ quý CHƯA MỞ đứng sau MỌI kỳ đã khóa của bảng, tức là kỳ duy nhất chọn được làm "kỳ bắt đầu" của ô số liệu
   * mới (ARCHITECTURE.md mục 21.4: không chọn kỳ đã khóa, cũng không chọn kỳ mà sau nó có kỳ đã khóa).
   */
  kyBatDau: number;
  quanTri: NguoiThucHien;
}

const doDot3 = new WeakMap<BoThu, Promise<DoDot3>>();
let soKy = 0;
/** Năm, quý chưa có trong danh sách kỳ (từ 2028 trở đi). */
const namQuyMoi = (): { nam: number; quy: number } => {
  const n = soKy++;
  return { nam: 2028 + Math.floor(n / 4), quy: (n % 4) + 1 };
};

/** Dựng một lần cho mỗi ứng dụng thử: 20 chỉ tiêu, bốn kỳ quý 2027, mở quý I/2027, một kỳ đã khóa. Đều qua service thật. */
export function chuanBiDot3(nc: NguCanhBang): Promise<DoDot3> {
  let d = doDot3.get(nc.bo);
  if (!d) {
    d = (async () => {
      await chuanBiDot2(nc);
      const { bo, danCu } = nc;
      const quanTri = nguoiCua(danCu.quanTri);
      const ky = await khoiTaoDot3(bo);
      await bo.dv.ky.mo(ky.quy[1], quanTri);
      // Đến hết đợt 5 kỳ đã khóa này là quý IV/2100 (năm cuối cùng tạo được). Đợt 6 lùi về quý III để còn quý IV làm kỳ
      // bắt đầu của ô mới: kỳ đã khóa mà đứng cuối thì không còn kỳ nào chọn được.
      const kyDaKhoa = (await bo.dv.ky.tao({ nam: 2100, quy: 3 }, quanTri)).id;
      await bo.dv.ky.mo(kyDaKhoa, quanTri);
      await bo.dv.ky.khoa(kyDaKhoa, quanTri);
      const kyBatDau = (await bo.dv.ky.tao({ nam: 2100, quy: 4 }, quanTri)).id;
      return { ky, kyDaKhoa, kyBatDau, quanTri };
    })();
    doDot3.set(nc.bo, d);
  }
  return d;
}

/** Một kỳ quý mới tinh ở trạng thái cần có, tạo qua service thật: mỗi lần quản trị chuyển trạng thái dùng một kỳ riêng. */
async function kyMoi(nc: NguCanhBang, trangThai: 'CHUA_MO' | 'DANG_MO' | 'DA_KHOA'): Promise<number> {
  const { quanTri } = await chuanBiDot3(nc);
  const { ky } = nc.bo.dv;
  const { id } = await ky.tao(namQuyMoi(), quanTri);
  if (trangThai !== 'CHUA_MO') await ky.mo(id, quanTri);
  if (trangThai === 'DA_KHOA') await ky.khoa(id, quanTri);
  return id;
}

/** Báo cáo quý I/2027 của một đơn vị mới, đặt thẳng ở trạng thái cần có (đường đi thật có test riêng ở các tệp dot3-*). */
async function baoCaoQuyMoi(nc: NguCanhBang, trangThai: 'DA_GUI' | 'DA_XAC_NHAN'): Promise<{ id: number; phienBan: number }> {
  const d = await chuanBiDot3(nc);
  const dv = await donViMoi(nc);
  return { id: await datBaoCaoKhac(nc.bo, d.ky.quy[1], dv.donViId, { S01: 1 }, trangThai), phienBan: 1 };
}

const THAN_BAO_CAO_RONG = {
  phienBan: 0,
  soLieu: [],
  ketQuaViec: [],
  soBaoCao: null,
  ngayKy: null,
  khoKhan: null,
  deXuat: null,
  nguoiLapHoTen: null,
  nguoiLapSdt: null,
};
const duongBaoCao = async (nc: NguCanhBang, duoi = ''): Promise<string> => `/api/bao-cao-quy/cua-toi/${(await chuanBiDot3(nc)).ky.quy[1]}${duoi}`;

const XOA = 'XOA DU LIEU MAU';

// ---------- Đồ dựng sẵn của đợt 4 ----------

interface DoDot4 {
  /** Đơn vị mẫu A đã đăng nhập: chủ của các tài nguyên dùng để thử người KHÁC. */
  kA: Khach;
  /** Mục nhà, đất của đơn vị mẫu A, có một văn bản và một tệp; không ai sửa, bỏ. */
  mucA: number;
  vanBanMucA: number;
  /** Mục đã bỏ của đơn vị mẫu A (đích của lệnh khôi phục). */
  mucDaBoA: number;
  thamDinh: NguoiThucHien;
}

const doDot4 = new WeakMap<BoThu, Promise<DoDot4>>();
let soMuc = 0;
/** Tên mục mẫu không trùng, không gần giống nhau (khác hẳn phần chữ). */
const tenMucMoi = (): string => {
  const n = ++soMuc;
  return `Cơ sở Mẫu bảng ${'abcdefghij'[n % 10]!.repeat(4)} ${n}`;
};

/** Dựng một lần cho mỗi ứng dụng thử: đơn vị mẫu A có một mục kèm văn bản và tệp, một mục đã bỏ. Đều qua HTTP thật. */
export function chuanBiDot4(nc: NguCanhBang): Promise<DoDot4> {
  let d = doDot4.get(nc.bo);
  if (!d) {
    d = (async () => {
      const { bo, danCu } = nc;
      const kA = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
      const muc = doi<KetQuaLuuTaiSan>(await kA.post(GOC, thanTao({ ten: tenMucMoi() })), 201).muc;
      const coVanBan = doi<TaiSanChiTiet>(await themVanBanMuc(kA, muc.id), 201);
      doi(await themTepMuc(kA, muc.id));
      const boDi = doi<KetQuaLuuTaiSan>(await kA.post(GOC, thanTao({ ten: tenMucMoi() })), 201).muc;
      doi(await kA.post(`${GOC}/${boDi.id}/bo`, { phienBan: boDi.phienBan, lyDo: LY_DO_MAU }));
      return {
        kA,
        mucA: muc.id,
        vanBanMucA: coVanBan.minhChung[0]!.id,
        mucDaBoA: boDi.id,
        thamDinh: { taiKhoanId: danCu.thamDinh.id, tenDangNhap: danCu.thamDinh.tenDangNhap, quyen: 'THAM_DINH', donViId: null, ip: null },
      };
    })();
    doDot4.set(nc.bo, d);
  }
  return d;
}

/** Mục mới của chính `k` (đơn vị), tạo qua HTTP. */
const mucCuaToiMoi = async (k: Khach): Promise<TaiSanChiTiet> => doi<KetQuaLuuTaiSan>(await k.post(GOC, thanTao({ ten: tenMucMoi() })), 201).muc;
const tepMotMuc = (): Buffer => tepTaiSan([{ ten: tenMucMoi() }]);
/** Lô xem trước của `k` (đơn vị), trả mã lô. */
const loTaiSanMoi = async (k: Khach): Promise<string> => doi<XemTruocTaiSan>(await taiTepTaiSan(k, tepMotMuc()), 201).id;

/** Hai mục nhà, đất mới của MỘT xã mới (cùng địa bàn nên gộp được), tạo qua service thật. */
async function haiMucMoi(nc: NguCanhBang): Promise<[{ id: number; phienBan: number }, { id: number; phienBan: number }]> {
  const nguoi = await donViMoi(nc);
  const tao = async (): Promise<{ id: number; phienBan: number }> => {
    const { muc } = await nc.bo.dv.taiSan.tao({ loai: 'NHA_DAT', ten: tenMucMoi(), hienTrang: 'Bỏ trống (mẫu).', phuongAn: 'CHUA_CO' }, nguoi);
    return { id: muc.id, phienBan: muc.phienBan };
  };
  return [await tao(), await tao()];
}

/** Một mục đã bị gộp vào mục khác (đích của lệnh hủy gộp), gộp qua service thật bằng tài khoản thẩm định mẫu. */
async function mucDaGopMoi(nc: NguCanhBang): Promise<{ id: number; phienBan: number }> {
  const d = await chuanBiDot4(nc);
  const [giu, gop] = await haiMucMoi(nc);
  await nc.bo.dv.taiSan.gop({ giuId: giu.id, gopId: gop.id, phienBanGiu: giu.phienBan, phienBanGop: gop.phienBan }, d.thamDinh);
  const sau = await nc.bo.db.mucTaiSan.findUniqueOrThrow({ where: { id: gop.id }, select: { phienBan: true } });
  return { id: gop.id, phienBan: sau.phienBan };
}

const THAN_SUA_MUC = { ten: 'Cơ sở Mẫu bảng đã sửa', hienTrang: 'Bỏ trống (mẫu).', phuongAn: 'CHUA_CO' };

/** Thứ tự cột: [chưa đăng nhập, DON_VI, THAM_DINH, LANH_DAO, QUAN_TRI]. */
// ---------- Đồ dựng sẵn của đợt 6 ----------

interface DoDot6 {
  /** Nhóm việc riêng HDND: không đơn vị nào của bộ dân cư thuộc nhóm này, nên việc thêm ở đây không đụng dòng khác của bảng. */
  nhomId: number;
  /** Một việc và một ô có thật, để lời từ chối của người không có quyền không phải do "không tìm thấy". */
  viecSan: number;
  oSan: number;
  quanTri: NguoiThucHien;
}

const doDot6 = new WeakMap<BoThu, Promise<DoDot6>>();
let soO = 0;
/** Mã ô chưa dùng, đúng mẫu ^[A-Z]{1,3}[0-9]{1,2}$ của mục 21.4: "ZAA00", "ZAA01"... */
export const maOMoi = (): string => {
  const n = soO++;
  const chu = (i: number): string => String.fromCharCode(65 + (i % 26));
  return `Z${chu(Math.floor(n / 2600))}${chu(Math.floor(n / 100))}${String(n % 100).padStart(2, '0')}`;
};

const thanViecQuanTri = (them: Record<string, unknown> = {}) => ({
  noiDung: `Việc mẫu của bảng endpoint ${soMoi()}.`,
  tenRutGon: null,
  canNop: 'Báo cáo mẫu của bộ test.',
  hanNgay: NGAY_XA,
  chuKy: 'KHONG' as const,
  batBuocBanPdf: false,
  chiDanhDauMat: false,
  ...them,
});
const thanOQuanTri = (them: Record<string, unknown> = {}) => ({
  ma: maOMoi(),
  ten: `Ô mẫu của bảng endpoint ${soMoi()}`,
  donViTinh: 'Vụ',
  kieu: 'DEM' as const,
  bieuSoRieng: null,
  canCu: 'Căn cứ mẫu của bộ test.',
  aiBao: null,
  ...them,
});

const viecQuanTriMoi = async (nc: NguCanhBang, d: Pick<DoDot6, 'nhomId' | 'quanTri'>): Promise<{ id: number; phienBan: number }> =>
  nc.bo.dv.quanTriNhiemVu.them({ ...thanViecQuanTri(), nhomId: d.nhomId }, d.quanTri);
const oQuanTriMoi = async (nc: NguCanhBang, quanTri: NguoiThucHien): Promise<{ id: number; phienBan: number }> =>
  nc.bo.dv.quanTriChiTieu.them({ ...thanOQuanTri(), tuKyId: (await chuanBiDot3(nc)).kyBatDau }, quanTri);

/** Dựng một lần cho mỗi ứng dụng thử: một việc và một ô thêm qua service thật (ARCHITECTURE.md mục 21.3, 21.4). */
export function chuanBiDot6(nc: NguCanhBang): Promise<DoDot6> {
  let d = doDot6.get(nc.bo);
  if (!d) {
    d = (async () => {
      const { quanTri } = await chuanBiDot3(nc);
      const nhomId = (await nc.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'HDND' } })).id;
      const viecSan = (await viecQuanTriMoi(nc, { nhomId, quanTri })).id;
      const oSan = (await oQuanTriMoi(nc, quanTri)).id;
      return { nhomId, viecSan, oSan, quanTri };
    })();
    doDot6.set(nc.bo, d);
  }
  return d;
}

/** Việc (hoặc ô) để gọi lệnh sửa, ẩn, hiện: Quản trị dùng một cái mới tinh ở trạng thái cần có; quyền khác dùng cái có sẵn. */
async function viecDeGhi(nc: NguCanhBang, vaiTro: VaiTro | undefined, an = false): Promise<{ id: number; phienBan: number }> {
  const d = await chuanBiDot6(nc);
  if (vaiTro !== 'QUAN_TRI') return { id: d.viecSan, phienBan: 0 };
  const v = await viecQuanTriMoi(nc, d);
  return an ? nc.bo.dv.quanTriNhiemVu.an(v.id, { phienBan: v.phienBan }, d.quanTri) : v;
}
async function oDeGhi(nc: NguCanhBang, vaiTro: VaiTro | undefined, an = false): Promise<{ id: number; phienBan: number }> {
  const d = await chuanBiDot6(nc);
  if (vaiTro !== 'QUAN_TRI') return { id: d.oSan, phienBan: 0 };
  const o = await oQuanTriMoi(nc, d.quanTri);
  return an ? nc.bo.dv.quanTriChiTieu.an(o.id, { phienBan: o.phienBan }, d.quanTri) : o;
}

const nguongDangCo = async (nc: NguCanhBang): Promise<NguongCanhBao> =>
  (await nc.bo.dv.quanTriNguong.doc((await chuanBiDot6(nc)).quanTri)).nguong;

/** Chờ lượt sao lưu đang chạy (nếu có) xong: lệnh "Sao lưu ngay" trả 202 khi lượt chụp còn chạy ở nền. */
export async function choSaoLuuXong(bo: BoThu, toiDaMs = 30_000): Promise<void> {
  const het = Date.now() + toiDaMs;
  while ((await bo.saoLuu.tinhTrang()).dangChay !== null) {
    if (Date.now() > het) throw new Error('Lượt sao lưu của bộ thử chạy quá lâu.');
    await new Promise((xong) => setTimeout(xong, 20));
  }
}

export const BANG: DongBang[] = [
  { ten: 'GET /api/he-thong/trang-thai', kyVong: [200, 200, 200, 200, 200], goi: (k) => k.get('/api/he-thong/trang-thai') },
  {
    ten: 'POST /api/auth/login',
    kyVong: [200, 200, 200, 200, 200],
    // Không cần phiên: ai cũng gọi được. Dùng một tài khoản riêng để không đụng phiên của `k`.
    goi: async (_k, nc) => {
      const tk = await taoTaiKhoan(nc.bo.db, { tenDangNhap: `bnc_vao${soMoi()}`, quyen: 'LANH_DAO' });
      return new Khach(nc.bo.app).dangNhap(tk.tenDangNhap, tk.matKhau);
    },
  },
  { ten: 'GET /api/auth/me', kyVong: [401, 200, 200, 200, 200], goi: (k) => k.get('/api/auth/me') },
  { ten: 'POST /api/auth/logout', kyVong: [401, 204, 204, 204, 204], goi: (k) => k.post('/api/auth/logout') },
  {
    ten: 'POST /api/auth/change-password',
    kyVong: [401, 200, 200, 200, 200],
    goi: async (k, nc) => {
      // Tài khoản của `k` do khachMoi tạo: đọc lại mật khẩu hiện tại từ sổ tay của test.
      const hienTai = matKhauCua.get(k) ?? 'khong-co-phien-nen-khong-can';
      void nc;
      return k.post('/api/auth/change-password', { matKhauHienTai: hienTai, matKhauMoi: matKhauMoi() });
    },
  },
  { ten: 'POST /api/auth/hoat-dong', kyVong: [401, 204, 204, 204, 204], goi: (k) => k.post('/api/auth/hoat-dong') },

  { ten: 'GET /api/don-vi', kyVong: [401, 403, 200, 200, 200], goi: (k) => k.get('/api/don-vi') },
  { ten: 'GET /api/don-vi/cua-toi', kyVong: [401, 200, 403, 403, 403], goi: (k) => k.get('/api/don-vi/cua-toi') },
  {
    // Đích là đơn vị B (không phải đơn vị của người gọi): DON_VI nhận 404, không phải 403 (mục 4).
    ten: 'GET /api/don-vi/:id',
    kyVong: [401, 404, 200, 200, 200],
    goi: (k, nc) => k.get(`/api/don-vi/${nc.danCu.donViB.donViId}`),
  },

  { ten: 'GET /api/quan-tri/tai-khoan', kyVong: [401, 403, 403, 403, 200], goi: (k) => k.get('/api/quan-tri/tai-khoan') },
  {
    ten: 'POST /api/quan-tri/tai-khoan',
    kyVong: [401, 403, 403, 403, 201],
    goi: (k) => k.post('/api/quan-tri/tai-khoan', { tenDangNhap: `bnc_cap${soMoi()}`, hoTen: 'Cán bộ mẫu được cấp', quyen: 'THAM_DINH' }),
  },
  {
    ten: 'POST /api/quan-tri/tai-khoan/cap-lai-hang-loat',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [(await mucTieuMoi(nc.bo)).id] }),
  },
  {
    ten: 'POST /api/quan-tri/tai-khoan/:id/khoa',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => k.post(`/api/quan-tri/tai-khoan/${(await mucTieuMoi(nc.bo)).id}/khoa`),
  },
  {
    ten: 'POST /api/quan-tri/tai-khoan/:id/mo-khoa',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => k.post(`/api/quan-tri/tai-khoan/${(await mucTieuMoi(nc.bo)).id}/mo-khoa`),
  },
  {
    ten: 'POST /api/quan-tri/tai-khoan/:id/dat-lai-mat-khau',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => k.post(`/api/quan-tri/tai-khoan/${(await mucTieuMoi(nc.bo)).id}/dat-lai-mat-khau`),
  },
  {
    ten: 'POST /api/quan-tri/phieu-giao/:token/tai',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, tuLam) =>
      k.post(`/api/quan-tri/phieu-giao/${await phieuMoi(nc.bo, tuLam ? k : nc.quanTri)}/tai`, undefined, { nhiPhan: tuLam }),
  },

  {
    ten: 'POST /api/quan-tri/nhap-danh-sach/xem-truoc',
    kyVong: [401, 403, 403, 403, 201],
    goi: async (k) => k.taiTepLen(await tepMotDonVi()),
  },
  {
    ten: 'GET /api/quan-tri/nhap-danh-sach/:id',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, tuLam) => k.get(`/api/quan-tri/nhap-danh-sach/${await loMoi(tuLam ? k : nc.quanTri)}`),
  },
  {
    ten: 'POST /api/quan-tri/nhap-danh-sach/:id/thuc-hien',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, tuLam) => k.post(`/api/quan-tri/nhap-danh-sach/${await loMoi(tuLam ? k : nc.quanTri)}/thuc-hien`),
  },
  {
    ten: 'POST /api/quan-tri/nhap-danh-sach/:id/huy',
    kyVong: [401, 403, 403, 403, 204],
    goi: async (k, nc, tuLam) => k.post(`/api/quan-tri/nhap-danh-sach/${await loMoi(tuLam ? k : nc.quanTri)}/huy`),
  },

  { ten: 'GET /api/quan-tri/nhat-ky', kyVong: [401, 403, 403, 403, 200], goi: (k) => k.get('/api/quan-tri/nhat-ky') },
  { ten: 'GET /api/quan-tri/du-lieu-mau', kyVong: [401, 403, 403, 403, 200], goi: (k) => k.get('/api/quan-tri/du-lieu-mau') },
  {
    ten: 'POST /api/quan-tri/du-lieu-mau/xoa',
    kyVong: [401, 403, 403, 403, 200],
    goi: (k) => k.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: XOA }),
  },

  // ---------- Đợt 2 (mục 17.5): 28 dòng ----------
  // Quản trị KHÔNG có du_lieu.xem_tat_ca (mục 17.4): không xem việc, số liệu, minh chứng, tệp của đơn vị.
  {
    ten: 'GET /api/nhiem-vu',
    kyVong: [401, 403, 200, 200, 200],
    goi: async (k, nc) => (await chuanBiDot2(nc), k.get('/api/nhiem-vu')),
  },
  {
    ten: 'GET /api/viec-cua-toi',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) => (await chuanBiDot2(nc), k.get('/api/viec-cua-toi')),
  },
  {
    ten: 'GET /api/viec-cua-toi/:nhiemVuId',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) => k.get(`/api/viec-cua-toi/${(await chuanBiDot2(nc)).chung01}`),
  },
  {
    ten: 'PUT /api/viec-cua-toi/:nhiemVuId',
    kyVong: [401, 200, 403, 403, 403],
    // Lý do và ngày dự kiến luôn kèm: đúng dù hôm chạy test việc đã quá hạn hay chưa.
    goi: async (k, nc) =>
      k.goi('PUT', `/api/viec-cua-toi/${(await chuanBiDot2(nc)).chung01}`, {
        body: { phienBan: 0, trangThai: 'DANG_LAM', lyDoCham: LY_DO_MAU, ngayDuKien: NGAY_XA },
      }),
  },
  {
    ten: 'POST /api/viec-cua-toi/:nhiemVuId/gui',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) =>
      k.post(`/api/viec-cua-toi/${(await chuanBiDot2(nc)).chung01}/gui`, { phienBan: 0, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: LY_DO_MAU }),
  },
  {
    ten: 'POST /api/viec-cua-toi/:nhiemVuId/minh-chung',
    kyVong: [401, 201, 403, 403, 403],
    goi: async (k, nc) => themVanBan(k, (await chuanBiDot2(nc)).chung01, { ngayVanBan: '2026-01-05' }),
  },
  {
    ten: 'POST /api/viec-cua-toi/:nhiemVuId/minh-chung/tep',
    kyVong: [401, 201, 403, 403, 403],
    goi: async (k, nc) => taiTep(k, (await chuanBiDot2(nc)).chung01),
  },
  {
    ten: 'PUT /api/minh-chung/:id/tep',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const d = await chuanBiDot2(nc);
      const id = laDonVi(vaiTro)
        ? doi<ViecChiTiet>(await themVanBan(k, d.chung02, { ngayVanBan: '2026-01-05' }), 201).minhChung[0]!.id
        : d.vanBanA;
      return k.goi('PUT', `/api/minh-chung/${id}/tep`, tuyChonPdf(pdfMau()));
    },
  },
  {
    ten: 'DELETE /api/minh-chung/:id',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const d = await chuanBiDot2(nc);
      const id = laDonVi(vaiTro)
        ? doi<ViecChiTiet>(await themVanBan(k, d.chung03, { ngayVanBan: '2026-01-05' }), 201).minhChung[0]!.id
        : d.vanBanA;
      return k.goi('DELETE', `/api/minh-chung/${id}`);
    },
  },
  {
    // Đơn vị tải tệp của CHÍNH mình. Thẩm định, lãnh đạo tải tệp của đơn vị mẫu A. Quản trị: 404 (mục 17.3.7).
    ten: 'GET /api/tep/:id',
    kyVong: [401, 200, 200, 200, 404],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const d = await chuanBiDot2(nc);
      const id = laDonVi(vaiTro) ? doi<ViecChiTiet>(await taiTep(k, d.chung01), 201).minhChung[0]!.tep!.id : d.tepA;
      return k.get(`/api/tep/${id}`, { nhiPhan: vaiTro !== undefined && vaiTro !== 'CHUA_DANG_NHAP' && vaiTro !== 'QUAN_TRI' });
    },
  },
  {
    ten: 'GET /api/so-lieu-nen/cua-toi',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) => (await chuanBiDot2(nc), k.get('/api/so-lieu-nen/cua-toi')),
  },
  {
    ten: 'PUT /api/so-lieu-nen/cua-toi',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) => (await chuanBiDot2(nc), k.goi('PUT', '/api/so-lieu-nen/cua-toi', { body: { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0 } })),
  },
  {
    ten: 'POST /api/so-lieu-nen/cua-toi/gui',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      await chuanBiDot2(nc);
      if (!laDonVi(vaiTro)) return k.post('/api/so-lieu-nen/cua-toi/gui', { phienBan: 0 });
      // Đơn vị: khai đủ từng việc năm 2026, khai phần 2 (mục 19.3.5) và nhập đủ hai số rồi mới gửi được (mục 17.3.6).
      for (const v of doi<SoLieuNen>(await k.get('/api/so-lieu-nen/cua-toi')).viecNam2026) {
        doi(await k.goi('PUT', `/api/viec-cua-toi/${v.nhiemVu.id}`, { body: { phienBan: 0, trangThai: 'DANG_LAM', lyDoCham: LY_DO_MAU, ngayDuKien: NGAY_XA } }));
      }
      await khaiPhan2KhongCo(k);
      const nhap = doi<SoLieuNen>(await k.goi('PUT', '/api/so-lieu-nen/cua-toi', { body: { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0 } }));
      return k.post('/api/so-lieu-nen/cua-toi/gui', { phienBan: nhap.phienBan });
    },
  },

  {
    ten: 'GET /api/don-vi/:id/viec',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => (await chuanBiDot2(nc), k.get(`/api/don-vi/${nc.danCu.donViA.donViId}/viec`)),
  },
  {
    ten: 'GET /api/don-vi/:id/viec/:nhiemVuId',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => k.get(`/api/don-vi/${nc.danCu.donViA.donViId}/viec/${(await chuanBiDot2(nc)).chung01}`),
  },
  {
    ten: 'GET /api/don-vi/:id/so-lieu-nen',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => (await chuanBiDot2(nc), k.get(`/api/don-vi/${nc.danCu.donViA.donViId}/so-lieu-nen`)),
  },
  { ten: 'GET /api/tham-dinh/dem', kyVong: [401, 403, 200, 200, 403], goi: async (k, nc) => (await chuanBiDot2(nc), k.get('/api/tham-dinh/dem')) },
  { ten: 'GET /api/tham-dinh/viec', kyVong: [401, 403, 200, 200, 403], goi: async (k, nc) => (await chuanBiDot2(nc), k.get('/api/tham-dinh/viec')) },
  {
    ten: 'GET /api/tham-dinh/so-lieu-nen',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => (await chuanBiDot2(nc), k.get('/api/tham-dinh/so-lieu-nen')),
  },

  // Sáu lệnh của Thẩm định: mỗi lần gọi một mục mới đang ở đúng trạng thái, để lời từ chối không phải do trạng thái.
  {
    ten: 'POST /api/tham-dinh/viec/:id/xac-nhan',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const v = await viecChoMoi(nc);
      return k.post(`/api/tham-dinh/viec/${v.id}/xac-nhan`, { phienBan: v.phienBan });
    },
  },
  {
    ten: 'POST /api/tham-dinh/viec/:id/tra-lai',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const v = await viecChoMoi(nc);
      return k.post(`/api/tham-dinh/viec/${v.id}/tra-lai`, { phienBan: v.phienBan, yKien: LY_DO_MAU });
    },
  },
  {
    ten: 'POST /api/tham-dinh/viec/:id/huy-xac-nhan',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const v = await viecDaXacNhanMoi(nc);
      return k.post(`/api/tham-dinh/viec/${v.id}/huy-xac-nhan`, { phienBan: v.phienBan, lyDo: LY_DO_MAU });
    },
  },
  {
    ten: 'POST /api/tham-dinh/so-lieu-nen/:id/xac-nhan',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const s = await soLieuNenDaGuiMoi(nc);
      return k.post(`/api/tham-dinh/so-lieu-nen/${s.id}/xac-nhan`, { phienBan: s.phienBan });
    },
  },
  {
    ten: 'POST /api/tham-dinh/so-lieu-nen/:id/tra-lai',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const s = await soLieuNenDaGuiMoi(nc);
      return k.post(`/api/tham-dinh/so-lieu-nen/${s.id}/tra-lai`, { phienBan: s.phienBan, yKien: LY_DO_MAU });
    },
  },
  {
    ten: 'POST /api/tham-dinh/so-lieu-nen/:id/huy-xac-nhan',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const s = await soLieuNenDaXacNhanMoi(nc);
      return k.post(`/api/tham-dinh/so-lieu-nen/${s.id}/huy-xac-nhan`, { phienBan: s.phienBan, lyDo: LY_DO_MAU });
    },
  },

  // Bản nháp: mọi tài khoản đã đăng nhập, chỉ của chính mình (mục 17.3.10).
  {
    ten: 'GET /api/ban-nhap/:khoa',
    kyVong: [401, 200, 200, 200, 200],
    goi: async (k, _nc, _tuLam, vaiTro) => {
      if (vaiTro !== undefined && vaiTro !== 'CHUA_DANG_NHAP') doi(await k.goi('PUT', `/api/ban-nhap/${KHOA_NHAP}`, { body: { duLieu: { o: 'đang nhập dở' } } }));
      return k.get(`/api/ban-nhap/${KHOA_NHAP}`);
    },
  },
  {
    ten: 'PUT /api/ban-nhap/:khoa',
    kyVong: [401, 200, 200, 200, 200],
    goi: (k) => k.goi('PUT', `/api/ban-nhap/${KHOA_NHAP}`, { body: { duLieu: { o: 'đang nhập dở' } } }),
  },
  { ten: 'DELETE /api/ban-nhap/:khoa', kyVong: [401, 204, 204, 204, 204], goi: (k) => k.goi('DELETE', `/api/ban-nhap/${KHOA_NHAP}`) },

  // ---------- Đợt 3 (mục 18.5): 19 dòng ----------
  // ky.xem: cả bốn quyền. ky.quan_ly: chỉ Quản trị. Báo cáo quý dùng lại viec.cua_minh, du_lieu.xem_tat_ca,
  // tham_dinh.thuc_hien: Quản trị KHÔNG xem, KHÔNG thẩm định báo cáo của đơn vị.
  { ten: 'GET /api/ky', kyVong: [401, 200, 200, 200, 200], goi: async (k, nc) => (await chuanBiDot3(nc), k.get('/api/ky')) },
  {
    ten: 'POST /api/quan-tri/ky',
    kyVong: [401, 403, 403, 403, 201],
    goi: async (k, nc) => (await chuanBiDot3(nc), k.post('/api/quan-tri/ky', namQuyMoi())),
  },
  {
    ten: 'PUT /api/quan-tri/ky/:id',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => k.goi('PUT', `/api/quan-tri/ky/${(await chuanBiDot3(nc)).ky.quy[4]}`, { body: { hanNop: '2028-01-20' } }),
  },
  {
    // Quản trị: mỗi lần một kỳ mới chưa mở. Quyền khác: kỳ quý III/2027 có thật, đang chưa mở.
    ten: 'POST /api/quan-tri/ky/:id/mo',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) =>
      k.post(`/api/quan-tri/ky/${vaiTro === 'QUAN_TRI' ? await kyMoi(nc, 'CHUA_MO') : (await chuanBiDot3(nc)).ky.quy[3]}/mo`),
  },
  {
    ten: 'POST /api/quan-tri/ky/:id/khoa',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) =>
      k.post(`/api/quan-tri/ky/${vaiTro === 'QUAN_TRI' ? await kyMoi(nc, 'DANG_MO') : (await chuanBiDot3(nc)).ky.quy[1]}/khoa`),
  },
  {
    ten: 'POST /api/quan-tri/ky/:id/mo-lai',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) =>
      k.post(`/api/quan-tri/ky/${vaiTro === 'QUAN_TRI' ? await kyMoi(nc, 'DA_KHOA') : (await chuanBiDot3(nc)).kyDaKhoa}/mo-lai`, { lyDo: LY_DO_MAU }),
  },
  { ten: 'GET /api/chi-tieu', kyVong: [401, 403, 200, 200, 200], goi: async (k, nc) => (await chuanBiDot3(nc), k.get('/api/chi-tieu')) },
  {
    ten: 'GET /api/bao-cao-quy/cua-toi',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) => (await chuanBiDot3(nc), k.get('/api/bao-cao-quy/cua-toi')),
  },
  { ten: 'GET /api/bao-cao-quy/cua-toi/:kyId', kyVong: [401, 200, 403, 403, 403], goi: async (k, nc) => k.get(await duongBaoCao(nc)) },
  {
    ten: 'PUT /api/bao-cao-quy/cua-toi/:kyId',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) => k.goi('PUT', await duongBaoCao(nc), { body: THAN_BAO_CAO_RONG }),
  },
  {
    ten: 'PUT /api/bao-cao-quy/cua-toi/:kyId/tep',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc) => k.goi('PUT', await duongBaoCao(nc, '/tep'), tuyChonPdf(pdfMau(), 'bao-cao-quy-mau.pdf', { headers: { 'X-Phien-Ban': '0' } })),
  },
  {
    ten: 'DELETE /api/bao-cao-quy/cua-toi/:kyId/tep',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const d = await chuanBiDot3(nc);
      // Đơn vị: gắn tệp của chính mình trước rồi mới xóa.
      const phienBan = laDonVi(vaiTro) ? doi<BaoCaoQuy>(await ganTepBaoCao(k, d.ky.quy[1], pdfMau(), { phienBan: 0 })).phienBan : 0;
      return k.goi('DELETE', await duongBaoCao(nc, '/tep'), { body: { phienBan } });
    },
  },
  {
    ten: 'POST /api/bao-cao-quy/cua-toi/:kyId/gui',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const d = await chuanBiDot3(nc);
      if (!laDonVi(vaiTro)) return k.post(await duongBaoCao(nc, '/gui'), { phienBan: 0 });
      // Đơn vị: số liệu nền đã xác nhận, điền đủ báo cáo quý I/2027 rồi gửi vào ngày 05/4/2027 của nghiệp vụ
      // (ngày ký phải nằm trong kỳ và không sau ngày gửi).
      const toi = doi<{ id: number }>(await k.get('/api/don-vi/cua-toi'));
      await datNenDaXacNhan(nc.bo, d.ky, toi.id);
      return voiNgayNghiepVu('2027-04-05', async () => guiBaoCao(k, d.ky.quy[1], (await dienDu(k, d.ky.quy[1])).phienBan));
    },
  },
  {
    ten: 'GET /api/don-vi/:id/bao-cao-quy',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => (await chuanBiDot3(nc), k.get(`/api/don-vi/${nc.danCu.donViA.donViId}/bao-cao-quy`)),
  },
  {
    ten: 'GET /api/don-vi/:id/bao-cao-quy/:kyId',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => k.get(`/api/don-vi/${nc.danCu.donViA.donViId}/bao-cao-quy/${(await chuanBiDot3(nc)).ky.quy[1]}`),
  },
  {
    ten: 'GET /api/tham-dinh/bao-cao-quy',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => k.get(`/api/tham-dinh/bao-cao-quy?kyId=${(await chuanBiDot3(nc)).ky.quy[1]}`),
  },
  // Ba lệnh của Thẩm định với báo cáo quý: mỗi lần gọi một báo cáo mới đang ở đúng trạng thái.
  {
    ten: 'POST /api/tham-dinh/bao-cao-quy/:id/xac-nhan',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const b = await baoCaoQuyMoi(nc, 'DA_GUI');
      return k.post(`/api/tham-dinh/bao-cao-quy/${b.id}/xac-nhan`, { phienBan: b.phienBan });
    },
  },
  {
    ten: 'POST /api/tham-dinh/bao-cao-quy/:id/tra-lai',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const b = await baoCaoQuyMoi(nc, 'DA_GUI');
      return k.post(`/api/tham-dinh/bao-cao-quy/${b.id}/tra-lai`, { phienBan: b.phienBan, yKien: LY_DO_MAU });
    },
  },
  {
    ten: 'POST /api/tham-dinh/bao-cao-quy/:id/huy-xac-nhan',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const b = await baoCaoQuyMoi(nc, 'DA_XAC_NHAN');
      return k.post(`/api/tham-dinh/bao-cao-quy/${b.id}/huy-xac-nhan`, { phienBan: b.phienBan, lyDo: LY_DO_MAU });
    },
  },

  // ---------- Đợt 4 (mục 19.5): 26 dòng ----------
  // tai_san.cua_minh: chỉ Đơn vị. du_lieu.xem_tat_ca: Thẩm định, Lãnh đạo; Quản trị KHÔNG xem danh mục (mục 19.4).
  // tham_dinh.thuc_hien: chỉ Thẩm định gộp, hủy gộp, giữ riêng; Lãnh đạo chỉ xem.
  // Đơn vị gọi vào mục, minh chứng, lô của CHÍNH mình; quyền khác gọi vào tài nguyên có thật của đơn vị mẫu A.
  { ten: 'GET /api/dia-ban', kyVong: [401, 200, 200, 200, 403], goi: (k) => k.get('/api/dia-ban') },
  { ten: 'GET /api/tai-san-cua-toi', kyVong: [401, 200, 403, 403, 403], goi: (k) => k.get(GOC) },
  { ten: 'POST /api/tai-san-cua-toi', kyVong: [401, 201, 403, 403, 403], goi: (k) => k.post(GOC, thanTao({ ten: tenMucMoi() })) },
  {
    ten: 'PUT /api/tai-san-cua-toi/khong-co',
    kyVong: [401, 200, 403, 403, 403],
    goi: (k) => k.goi('PUT', `${GOC}/khong-co`, { body: { loai: 'DU_AN', khongCo: true } }),
  },
  {
    ten: 'GET /api/tai-san-cua-toi/tep-mau',
    kyVong: [401, 200, 403, 403, 403],
    goi: (k, _nc, _tuLam, vaiTro) => k.get(`${GOC}/tep-mau`, { nhiPhan: laDonVi(vaiTro) }),
  },
  { ten: 'POST /api/tai-san-cua-toi/nhap/xem-truoc', kyVong: [401, 201, 403, 403, 403], goi: (k) => taiTepTaiSan(k, tepMotMuc()) },
  {
    // Dòng này không có trong bảng mục 19.5 của kiến trúc nhưng có trong mã: đọc lại lô xem trước của chính mình.
    ten: 'GET /api/tai-san-cua-toi/nhap/:loId',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => k.get(`${GOC}/nhap/${await loTaiSanMoi(laDonVi(vaiTro) ? k : (await chuanBiDot4(nc)).kA)}`),
  },
  {
    ten: 'POST /api/tai-san-cua-toi/nhap/:loId/thuc-hien',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => k.post(`${GOC}/nhap/${await loTaiSanMoi(laDonVi(vaiTro) ? k : (await chuanBiDot4(nc)).kA)}/thuc-hien`),
  },
  {
    ten: 'DELETE /api/tai-san-cua-toi/nhap/:loId',
    kyVong: [401, 204, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => k.goi('DELETE', `${GOC}/nhap/${await loTaiSanMoi(laDonVi(vaiTro) ? k : (await chuanBiDot4(nc)).kA)}`),
  },
  {
    ten: 'GET /api/tai-san-cua-toi/:id',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => k.get(`${GOC}/${laDonVi(vaiTro) ? (await mucCuaToiMoi(k)).id : (await chuanBiDot4(nc)).mucA}`),
  },
  {
    ten: 'PUT /api/tai-san-cua-toi/:id',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      if (!laDonVi(vaiTro)) return k.goi('PUT', `${GOC}/${(await chuanBiDot4(nc)).mucA}`, { body: { phienBan: 1, ...THAN_SUA_MUC } });
      const m = await mucCuaToiMoi(k);
      return k.goi('PUT', `${GOC}/${m.id}`, { body: { phienBan: m.phienBan, ...THAN_SUA_MUC, ten: tenMucMoi() } });
    },
  },
  {
    ten: 'POST /api/tai-san-cua-toi/:id/bo',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      if (!laDonVi(vaiTro)) return k.post(`${GOC}/${(await chuanBiDot4(nc)).mucA}/bo`, { phienBan: 1, lyDo: LY_DO_MAU });
      const m = await mucCuaToiMoi(k);
      return k.post(`${GOC}/${m.id}/bo`, { phienBan: m.phienBan, lyDo: LY_DO_MAU });
    },
  },
  {
    ten: 'POST /api/tai-san-cua-toi/:id/khoi-phuc',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      if (!laDonVi(vaiTro)) return k.post(`${GOC}/${(await chuanBiDot4(nc)).mucDaBoA}/khoi-phuc`, { phienBan: 2 });
      const m = await mucCuaToiMoi(k);
      const daBo = doi<TaiSanChiTiet>(await k.post(`${GOC}/${m.id}/bo`, { phienBan: m.phienBan, lyDo: LY_DO_MAU }));
      return k.post(`${GOC}/${m.id}/khoi-phuc`, { phienBan: daBo.phienBan });
    },
  },
  {
    ten: 'POST /api/tai-san-cua-toi/:id/minh-chung',
    kyVong: [401, 201, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => themVanBanMuc(k, laDonVi(vaiTro) ? (await mucCuaToiMoi(k)).id : (await chuanBiDot4(nc)).mucA),
  },
  {
    ten: 'PUT /api/tai-san-cua-toi/:id/minh-chung/tep',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => themTepMuc(k, laDonVi(vaiTro) ? (await mucCuaToiMoi(k)).id : (await chuanBiDot4(nc)).mucA),
  },
  {
    ten: 'DELETE /api/tai-san-cua-toi/:id/minh-chung/:minhChungId',
    kyVong: [401, 200, 403, 403, 403],
    goi: async (k, nc, _tuLam, vaiTro) => {
      if (!laDonVi(vaiTro)) {
        const d = await chuanBiDot4(nc);
        return k.goi('DELETE', `${GOC}/${d.mucA}/minh-chung/${d.vanBanMucA}`);
      }
      const m = await mucCuaToiMoi(k);
      const coVanBan = doi<TaiSanChiTiet>(await themVanBanMuc(k, m.id), 201);
      return k.goi('DELETE', `${GOC}/${m.id}/minh-chung/${coVanBan.minhChung[0]!.id}`);
    },
  },

  { ten: 'GET /api/tai-san', kyVong: [401, 403, 200, 200, 403], goi: async (k, nc) => (await chuanBiDot4(nc), k.get('/api/tai-san')) },
  { ten: 'GET /api/tai-san/dem', kyVong: [401, 403, 200, 200, 403], goi: async (k, nc) => (await chuanBiDot4(nc), k.get('/api/tai-san/dem')) },
  {
    ten: 'GET /api/tai-san/co-the-trung',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => (await chuanBiDot4(nc), k.get('/api/tai-san/co-the-trung')),
  },
  {
    ten: 'GET /api/tai-san/xuat-excel',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc, _tuLam, vaiTro) => (await chuanBiDot4(nc), k.get('/api/tai-san/xuat-excel', { nhiPhan: vaiTro === 'THAM_DINH' || vaiTro === 'LANH_DAO' })),
  },
  { ten: 'GET /api/tai-san/:id', kyVong: [401, 403, 200, 200, 403], goi: async (k, nc) => k.get(`/api/tai-san/${(await chuanBiDot4(nc)).mucA}`) },
  {
    ten: 'GET /api/don-vi/:id/tai-san',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => (await chuanBiDot4(nc), k.get(`/api/don-vi/${nc.danCu.donViA.donViId}/tai-san`)),
  },

  // Bốn lệnh của Thẩm định: mỗi lần gọi một cặp mục mới đang ở đúng trạng thái, để lời từ chối không phải do trạng thái.
  {
    ten: 'POST /api/tham-dinh/tai-san/gop',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const [giu, gop] = await haiMucMoi(nc);
      return k.post('/api/tham-dinh/tai-san/gop', { giuId: giu.id, gopId: gop.id, phienBanGiu: giu.phienBan, phienBanGop: gop.phienBan });
    },
  },
  {
    ten: 'POST /api/tham-dinh/tai-san/giu-rieng',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const [a, b] = await haiMucMoi(nc);
      return k.post('/api/tham-dinh/tai-san/giu-rieng', { aId: a.id, bId: b.id });
    },
  },
  {
    ten: 'DELETE /api/tham-dinh/tai-san/giu-rieng',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const d = await chuanBiDot4(nc);
      const [a, b] = await haiMucMoi(nc);
      await nc.bo.dv.taiSan.giuRieng({ aId: a.id, bId: b.id }, d.thamDinh);
      return k.goi('DELETE', '/api/tham-dinh/tai-san/giu-rieng', { body: { aId: a.id, bId: b.id } });
    },
  },
  {
    ten: 'POST /api/tham-dinh/tai-san/:id/huy-gop',
    kyVong: [401, 403, 200, 403, 403],
    goi: async (k, nc) => {
      const m = await mucDaGopMoi(nc);
      return k.post(`/api/tham-dinh/tai-san/${m.id}/huy-gop`, { phienBan: m.phienBan, lyDo: LY_DO_MAU });
    },
  },

  // ---------- Đợt 5 (mục 20.10): chín đường dẫn chỉ đọc, đều đòi du_lieu.xem_tat_ca. Quản trị KHÔNG xem được. ----------
  // Mọi dòng gọi vào tài nguyên có thật (kỳ quý I/2027 đang mở, đơn vị mẫu A, khóa của một con số luôn có), để lời từ chối
  // không phải do "không tìm thấy" hay tham số sai.
  { ten: 'GET /api/tong-hop/tong-quan', kyVong: [401, 403, 200, 200, 403], goi: async (k, nc) => (await chuanBiDot3(nc), k.get('/api/tong-hop/tong-quan')) },
  {
    ten: 'GET /api/tong-hop/so-lieu',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => k.get(`/api/tong-hop/so-lieu?chiTieu=S01&kyId=${(await chuanBiDot3(nc)).ky.quy[1]}`),
  },
  {
    ten: 'GET /api/tong-hop/bang-don-vi',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => k.get(`/api/tong-hop/bang-don-vi?kyId=${(await chuanBiDot3(nc)).ky.quy[1]}`),
  },
  {
    ten: 'GET /api/tong-hop/don-vi',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => k.get(`/api/tong-hop/don-vi?khoa=bc:${(await chuanBiDot3(nc)).ky.quy[1]}:TAT_CA:TAT_CA`),
  },
  {
    ten: 'GET /api/tong-hop/kho-khan-de-xuat',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => k.get(`/api/tong-hop/kho-khan-de-xuat?kyId=${(await chuanBiDot3(nc)).ky.quy[1]}`),
  },
  {
    ten: 'GET /api/don-vi/:id/ho-so',
    kyVong: [401, 403, 200, 200, 403],
    goi: async (k, nc) => (await chuanBiDot3(nc), k.get(`/api/don-vi/${nc.danCu.donViA.donViId}/ho-so`)),
  },
  ...(['so-lieu.xlsx', 'nhiem-vu.xlsx', 'bao-cao.docx'] as const).map(
    (tep): DongBang => ({
      ten: `GET /api/xuat/${tep}`,
      kyVong: [401, 403, 200, 200, 403],
      goi: async (k, nc, _tuLam, vaiTro) =>
        k.get(`/api/xuat/${tep}?kyId=${(await chuanBiDot3(nc)).ky.quy[1]}`, { nhiPhan: vaiTro === 'THAM_DINH' || vaiTro === 'LANH_DAO' }),
    }),
  ),

  // ---------- Đợt 6 (mục 21.9): danh_muc.sua và sao_luu.thuc_hien, chỉ Quản trị có ----------
  { ten: 'GET /api/quan-tri/nhiem-vu', kyVong: [401, 403, 403, 403, 200], goi: async (k, nc) => (await chuanBiDot6(nc), k.get('/api/quan-tri/nhiem-vu')) },
  {
    ten: 'POST /api/quan-tri/nhiem-vu/xem-truoc',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) =>
      k.post('/api/quan-tri/nhiem-vu/xem-truoc', {
        nhomId: (await chuanBiDot6(nc)).nhomId,
        hanNgay: NGAY_XA,
        chuKy: 'KHONG',
        batBuocBanPdf: false,
        chiDanhDauMat: false,
      }),
  },
  {
    ten: 'POST /api/quan-tri/chi-tieu/xem-truoc',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => (await chuanBiDot6(nc), k.post('/api/quan-tri/chi-tieu/xem-truoc', { bieuSoRieng: null, tuKyId: (await chuanBiDot3(nc)).kyBatDau })),
  },
  {
    ten: 'POST /api/quan-tri/nhiem-vu',
    kyVong: [401, 403, 403, 403, 201],
    goi: async (k, nc) => k.post('/api/quan-tri/nhiem-vu', { ...thanViecQuanTri(), nhomId: (await chuanBiDot6(nc)).nhomId }),
  },
  {
    ten: 'PUT /api/quan-tri/nhiem-vu/:id',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const v = await viecDeGhi(nc, vaiTro);
      return k.goi('PUT', `/api/quan-tri/nhiem-vu/${v.id}`, { body: { ...thanViecQuanTri({ canNop: 'Báo cáo mẫu đã sửa.' }), phienBan: v.phienBan } });
    },
  },
  {
    ten: 'POST /api/quan-tri/nhiem-vu/:id/an',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const v = await viecDeGhi(nc, vaiTro);
      return k.post(`/api/quan-tri/nhiem-vu/${v.id}/an`, { phienBan: v.phienBan });
    },
  },
  {
    ten: 'POST /api/quan-tri/nhiem-vu/:id/hien',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const v = await viecDeGhi(nc, vaiTro, true);
      return k.post(`/api/quan-tri/nhiem-vu/${v.id}/hien`, { phienBan: v.phienBan });
    },
  },
  { ten: 'GET /api/quan-tri/chi-tieu', kyVong: [401, 403, 403, 403, 200], goi: async (k, nc) => (await chuanBiDot6(nc), k.get('/api/quan-tri/chi-tieu')) },
  {
    ten: 'POST /api/quan-tri/chi-tieu',
    kyVong: [401, 403, 403, 403, 201],
    goi: async (k, nc) => (await chuanBiDot6(nc), k.post('/api/quan-tri/chi-tieu', { ...thanOQuanTri(), tuKyId: (await chuanBiDot3(nc)).kyBatDau })),
  },
  {
    ten: 'PUT /api/quan-tri/chi-tieu/:id',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const o = await oDeGhi(nc, vaiTro);
      return k.goi('PUT', `/api/quan-tri/chi-tieu/${o.id}`, { body: { ...thanOQuanTri(), phienBan: o.phienBan } });
    },
  },
  {
    ten: 'POST /api/quan-tri/chi-tieu/:id/an',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const o = await oDeGhi(nc, vaiTro);
      return k.post(`/api/quan-tri/chi-tieu/${o.id}/an`, { phienBan: o.phienBan });
    },
  },
  {
    ten: 'POST /api/quan-tri/chi-tieu/:id/hien',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc, _tuLam, vaiTro) => {
      const o = await oDeGhi(nc, vaiTro, true);
      return k.post(`/api/quan-tri/chi-tieu/${o.id}/hien`, { phienBan: o.phienBan });
    },
  },
  { ten: 'GET /api/quan-tri/nguong', kyVong: [401, 403, 403, 403, 200], goi: async (k, nc) => (await chuanBiDot6(nc), k.get('/api/quan-tri/nguong')) },
  {
    ten: 'PUT /api/quan-tri/nguong',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => {
      // Đổi thật một ngưỡng (10 thành 11 hoặc ngược lại), gửi kèm sáu giá trị đang có như trang vẫn làm.
      const dangCo = await nguongDangCo(nc);
      const giaTriToiThieu = dangCo.tangGiam.giaTriToiThieu === 10 ? 11 : 10;
      return k.goi('PUT', '/api/quan-tri/nguong', { body: { dangCo, nguong: { ...dangCo, tangGiam: { ...dangCo.tangGiam, giaTriToiThieu } } } });
    },
  },
  {
    ten: 'POST /api/quan-tri/nguong/mac-dinh',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => k.post('/api/quan-tri/nguong/mac-dinh', { dangCo: await nguongDangCo(nc) }),
  },
  {
    ten: 'GET /api/quan-tri/don-vi/:id',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => (await chuanBiDot6(nc), k.get(`/api/quan-tri/don-vi/${nc.danCu.donViA.donViId}`)),
  },
  {
    ten: 'POST /api/quan-tri/don-vi/:id/xem-truoc-sua',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => {
      const { ten, loai, mucViecRieng, bieuSoRieng } = await nc.bo.dv.quanTriDonVi.doc(nc.danCu.donViA.donViId!, (await chuanBiDot6(nc)).quanTri);
      return k.post(`/api/quan-tri/don-vi/${nc.danCu.donViA.donViId}/xem-truoc-sua`, { ten, loai, mucViecRieng, bieuSoRieng });
    },
  },
  {
    ten: 'PUT /api/quan-tri/don-vi/:id',
    kyVong: [401, 403, 403, 403, 200],
    goi: async (k, nc) => {
      // Mỗi lần gọi sửa tên một đơn vị mới tinh: không đụng đơn vị mẫu A, B của các dòng khác.
      const dich = await mucTieuMoi(nc.bo);
      const { loai, mucViecRieng, bieuSoRieng, phienBan } = await nc.bo.dv.quanTriDonVi.doc(dich.donViId!, (await chuanBiDot6(nc)).quanTri);
      return k.goi('PUT', `/api/quan-tri/don-vi/${dich.donViId}`, { body: { ten: `Xã Mẫu đã sửa ${soMoi()}`, loai, mucViecRieng, bieuSoRieng, phienBan } });
    },
  },
  { ten: 'GET /api/quan-tri/sao-luu', kyVong: [401, 403, 403, 403, 200], goi: async (k, nc) => (await chuanBiDot6(nc), k.get('/api/quan-tri/sao-luu')) },
  {
    ten: 'POST /api/quan-tri/sao-luu',
    kyVong: [401, 403, 403, 403, 202],
    goi: async (k, nc) => {
      // Mỗi lúc một lượt (lượt thứ hai cùng lúc là 409): chờ lượt trước xong rồi mới gọi; gọi xong lại chờ, để bộ thử
      // không đóng CSDL khi lượt chụp còn chạy ở nền.
      await choSaoLuuXong(nc.bo);
      const res = await k.post('/api/quan-tri/sao-luu');
      await choSaoLuuXong(nc.bo);
      return res;
    },
  },
];

/** Số dòng của bảng theo từng mục kiến trúc. */
export const SO_ENDPOINT_DOT_1 = 23;
export const SO_ENDPOINT_DOT_2 = 28;
export const SO_ENDPOINT_DOT_3 = 19;
export const SO_ENDPOINT_DOT_4 = 26;
export const SO_ENDPOINT_DOT_5 = 9;
export const SO_ENDPOINT_DOT_6 = 20;

/** Mật khẩu hiện tại của từng khách do khachMoiCoMatKhau tạo. */
const matKhauCua = new WeakMap<Khach, string>();

/** Như khachMoi nhưng ghi nhớ mật khẩu để dòng "đổi mật khẩu" của bảng dùng được. */
export async function khachMoiCoMatKhau(bo: BoThu, vaiTro: VaiTro, them: { phaiDoiMatKhau?: boolean } = {}): Promise<Khach> {
  const { k, tk } = await khachMoi(bo, vaiTro, them);
  if (tk) matKhauCua.set(k, tk.matKhau);
  return k;
}

// ---------- Liệt kê route đã đăng ký thật trong ứng dụng ----------

interface Lop {
  route?: { path: string; methods: Record<string, boolean> };
  handle?: { stack?: Lop[] };
}

/** "PHƯƠNG_THỨC /đường-dẫn" của mọi route dưới /api, đọc từ chính đối tượng Express. */
export function lietKeRoute(app: Express): string[] {
  const goc = (app as unknown as { router: { stack: Lop[] } }).router.stack;
  const ket: string[] = [];
  const them = (lop: Lop, tienTo: string): void => {
    if (!lop.route) return;
    for (const pt of Object.keys(lop.route.methods)) {
      if (pt === '_all') continue;
      ket.push(`${pt.toUpperCase()} ${tienTo}${lop.route.path}`);
    }
  };
  for (const lop of goc) {
    them(lop, '');
    // Router con chỉ được gắn dưới /api (src/api/app.ts).
    for (const con of lop.handle?.stack ?? []) them(con, '/api');
  }
  return ket.sort();
}
