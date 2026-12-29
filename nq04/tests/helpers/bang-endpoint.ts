// Bảng MỌI endpoint của ARCHITECTURE.md mục 7.3 kèm kỳ vọng tường minh cho từng quyền.
// Dùng chung cho test phân quyền và test "buộc đổi mật khẩu".
import type { Express } from 'express';
import type { Response } from 'supertest';
import type { Quyen } from '@/core/kieu';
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
   */
  goi(k: Khach, nc: NguCanhBang, tuLam: boolean): Promise<Response>;
}

const XOA = 'XOA DU LIEU MAU';

/** Thứ tự cột: [chưa đăng nhập, DON_VI, THAM_DINH, LANH_DAO, QUAN_TRI]. */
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
];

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
