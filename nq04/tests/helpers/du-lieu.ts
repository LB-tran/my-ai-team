// Dữ liệu dựng sẵn cho test. Mật khẩu luôn sinh ngẫu nhiên lúc chạy: không có mật khẩu nào ghi trong tệp test.
import { randomBytes } from 'node:crypto';
import { bamMatKhau } from '@/auth/password';
import { boDau } from '@/core/chuan-hoa';
import type { BieuSoRieng, LoaiDonVi, Quyen } from '@/core/kieu';
import type { PrismaClient } from '@/models/db';
import { giaoDich } from '@/services/giao-dich';
import type { BoThu } from './ung-dung';

/** Mật khẩu hợp lệ ngẫu nhiên (16 ký tự). */
export const matKhauMoi = (): string => `Mk-${randomBytes(10).toString('base64url')}`.slice(0, 16);

export interface TaiKhoanThu {
  id: number;
  tenDangNhap: string;
  matKhau: string;
  quyen: Quyen;
  donViId: number | null;
}

export async function taoDonVi(
  db: PrismaClient,
  vao: { ten: string; loai?: LoaiDonVi; mucViecRieng?: string | null; bieuSoRieng?: BieuSoRieng | null; laMau?: boolean },
): Promise<{ id: number; ten: string }> {
  return giaoDich(db, (tx) =>
    tx.donVi.create({
      data: {
        ten: vao.ten,
        tenKhongDau: boDau(vao.ten),
        loai: vao.loai ?? 'XA_PHUONG',
        mucViecRieng: vao.mucViecRieng ?? null,
        bieuSoRieng: vao.bieuSoRieng ?? null,
        laMau: vao.laMau ?? false,
      },
      select: { id: true, ten: true },
    }),
  );
}

export async function taoTaiKhoan(
  db: PrismaClient,
  vao: {
    tenDangNhap: string;
    quyen: Quyen;
    hoTen?: string | null;
    donViId?: number | null;
    phaiDoiMatKhau?: boolean;
    biKhoa?: boolean;
    laMau?: boolean;
    matKhau?: string;
  },
): Promise<TaiKhoanThu> {
  const matKhau = vao.matKhau ?? matKhauMoi();
  const matKhauBam = await bamMatKhau(matKhau);
  const t = await giaoDich(db, (tx) =>
    tx.taiKhoan.create({
      data: {
        tenDangNhap: vao.tenDangNhap,
        matKhauBam,
        quyen: vao.quyen,
        hoTen: vao.quyen === 'DON_VI' ? null : (vao.hoTen ?? `Cán bộ mẫu ${vao.tenDangNhap}`),
        donViId: vao.donViId ?? null,
        phaiDoiMatKhau: vao.phaiDoiMatKhau ?? false,
        biKhoa: vao.biKhoa ?? false,
        laMau: vao.laMau ?? false,
      },
      select: { id: true },
    }),
  );
  return { id: t.id, tenDangNhap: vao.tenDangNhap, matKhau, quyen: vao.quyen, donViId: vao.donViId ?? null };
}

export async function taoDonViCoTaiKhoan(
  db: PrismaClient,
  ten: string,
  tenDangNhap: string,
  them: { loai?: LoaiDonVi; laMau?: boolean; phaiDoiMatKhau?: boolean; mucViecRieng?: string | null; bieuSoRieng?: BieuSoRieng | null } = {},
): Promise<TaiKhoanThu & { tenDonVi: string }> {
  const dv = await taoDonVi(db, { ten, ...them });
  const tk = await taoTaiKhoan(db, {
    tenDangNhap,
    quyen: 'DON_VI',
    donViId: dv.id,
    ...(them.laMau === undefined ? {} : { laMau: them.laMau }),
    ...(them.phaiDoiMatKhau === undefined ? {} : { phaiDoiMatKhau: them.phaiDoiMatKhau }),
  });
  return { ...tk, tenDonVi: ten };
}

export interface DanCu {
  quanTri: TaiKhoanThu;
  thamDinh: TaiKhoanThu;
  lanhDao: TaiKhoanThu;
  donViA: TaiKhoanThu & { tenDonVi: string };
  donViB: TaiKhoanThu & { tenDonVi: string };
}

/**
 * Bốn quyền và hai đơn vị. `quantri` tạo bằng đúng hàm mà lệnh cài đặt gọi (taoQuanTriBanDau);
 * các tài khoản còn lại chèn thẳng vào CSDL với mật khẩu đã băm bằng hàm băm của ứng dụng.
 */
export async function dungDanCu(bo: BoThu): Promise<DanCu> {
  const mkQuanTri = matKhauMoi();
  const qt = await bo.dv.taiKhoan.taoQuanTriBanDau(mkQuanTri);
  return {
    quanTri: { id: qt.id, tenDangNhap: 'quantri', matKhau: mkQuanTri, quyen: 'QUAN_TRI', donViId: null },
    thamDinh: await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_thamdinh_mau', quyen: 'THAM_DINH', hoTen: 'Cán bộ Phòng 2 (mẫu)' }),
    lanhDao: await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_lanhdao_mau', quyen: 'LANH_DAO', hoTen: 'Lãnh đạo Ban (mẫu)' }),
    donViA: await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu A', 'dux_maua'),
    donViB: await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu B', 'dux_maub'),
  };
}
