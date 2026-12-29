// Dữ liệu mẫu cho bản dùng thử (ARCHITECTURE.md mục 6.8, 11).
import { z } from 'zod';
import { sinhVaBam, taoDonViKemTaiKhoan } from '@/auth/account-service';
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { thuHoiPhien } from '@/auth/session';
import { MAU_TEN_DANG_NHAP, chuanHoaTen } from '@/core/chuan-hoa';
import { conflict, fieldError, invalidState, validationError } from '@/core/errors';
import type { TinhTrangDuLieuMau } from '@/core/kieu';
import { kiemTraDanhSach } from '@/core/nhap-danh-sach';
import { bayGio } from '@/core/thoi-gian';
import { ghiNhatKy } from './audit-service';
import { giaoDich } from './giao-dich';
import type { Db } from './giao-dich';
import { chupHeThong } from './nhap-danh-sach-service';

export const CUM_XAC_NHAN_XOA = 'XOA DU LIEU MAU';

const donViMau = z.array(
  z.strictObject({
    ten: z.string(),
    loai: z.string(),
    mucViecRieng: z.string().nullable(),
    bieuSoRieng: z.string().nullable(),
    tenDangNhap: z.string(),
    inMatKhau: z.boolean(),
  }),
);
const taiKhoanBanMau = z.array(
  z.strictObject({
    tenDangNhap: z.string().regex(MAU_TEN_DANG_NHAP),
    hoTen: z.string().transform(chuanHoaTen).pipe(z.string().min(1).max(100)),
    quyen: z.enum(['THAM_DINH', 'LANH_DAO']),
  }),
);

export interface KetQuaNapMau {
  soDonViDaTao: number;
  soTaiKhoanDaTao: number;
  /** Đã có từ lần nạp trước, giữ nguyên (mật khẩu cũng giữ nguyên). */
  soDaCo: number;
  /** Để script in ra màn hình một lần. Không ghi vào tệp hay log. */
  taiKhoanThu: { tenHienThi: string; tenDangNhap: string; matKhauTam: string }[];
}

export function taoDuLieuMauService(db: Db) {
  async function tinhTrang(): Promise<TinhTrangDuLieuMau> {
    const [soDonVi, soTaiKhoan] = await Promise.all([
      db.donVi.count({ where: { laMau: true } }),
      db.taiKhoan.count({ where: { laMau: true } }),
    ]);
    return { coDuLieuMau: soDonVi + soTaiKhoan > 0, soDonVi, soTaiKhoan };
  }

  /** Cho `GET /api/he-thong/trang-thai`. */
  const coDuLieuMau = async (): Promise<boolean> => (await tinhTrang()).coDuLieuMau;

  /**
   * Nạp từ hai mảng đã đọc trong `mocks/`. Chạy lại không tạo trùng.
   * Đã có đơn vị thật mà không có `vanNap` → INVALID_STATE.
   */
  async function nap(
    vao: { donVi: unknown; taiKhoanBan: unknown },
    tuyChon: { vanNap?: boolean } = {},
  ): Promise<KetQuaNapMau> {
    const dv = donViMau.safeParse(vao.donVi);
    const tk = taiKhoanBanMau.safeParse(vao.taiKhoanBan);
    if (!dv.success) throw fieldError('donVi', 'Tệp đơn vị mẫu (don-vi-mau.json) sai cấu trúc.');
    if (!tk.success) throw fieldError('taiKhoanBan', 'Tệp tài khoản mẫu của Ban (tai-khoan-ban-mau.json) sai cấu trúc.');
    const tho = dv.data.map((d, i) => ({
      soDong: i + 1,
      tenDonVi: d.ten,
      loaiDonVi: d.loai,
      tenDangNhap: d.tenDangNhap,
      mucViecRieng: d.mucViecRieng,
      bieuSoRieng: d.bieuSoRieng,
      capTaiKhoan: 'Có',
    }));

    // Băm trước cho mọi tài khoản, kể cả cái sẽ bỏ qua: số lượng nhỏ, đổi lại giao dịch ngắn và không phải kiểm hai lần.
    const mkDonVi = await sinhVaBam(tho.length);
    const mkBan = await sinhVaBam(tk.data.length);

    return giaoDich(db, async (tx) => {
      if (!tuyChon.vanNap && (await tx.donVi.count({ where: { laMau: false } })) > 0) {
        throw invalidState('Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử.');
      }
      // Dùng chung bộ kiểm của phần nhập danh sách để dữ liệu mẫu không lách được quy tắc nào.
      const { dong, dem, seTao } = kiemTraDanhSach(tho, await chupHeThong(tx));
      const loi = dong.flatMap((d) => d.loi.map((l) => ({ path: `donVi.${d.soDong}`, message: `${d.tenDonVi}: ${l.thongBao}` })));
      if (loi.length > 0) throw validationError(loi, `Dữ liệu mẫu có lỗi. ${loi[0]!.message}`);

      const daCo = await tx.taiKhoan.findMany({
        where: { tenDangNhap: { in: tk.data.map((t) => t.tenDangNhap) } },
        select: { tenDangNhap: true, laMau: true },
      });
      const that = daCo.find((t) => !t.laMau);
      if (that) throw conflict(`Tên đăng nhập ${that.tenDangNhap} đang thuộc một tài khoản thật. Không nạp gì.`);
      const banMoi = tk.data
        .map((t, i) => ({ ...t, ...mkBan[i]! }))
        .filter((t) => !daCo.some((c) => c.tenDangNhap === t.tenDangNhap));

      const luc = bayGio();
      await taoDonViKemTaiKhoan(tx, seTao, mkDonVi, { taoBoiId: null, laMau: true });
      await tx.taiKhoan.createMany({
        data: banMoi.map((t) => ({
          tenDangNhap: t.tenDangNhap,
          hoTen: t.hoTen,
          quyen: t.quyen,
          matKhauBam: t.matKhauBam,
          phaiDoiMatKhau: true,
          laMau: true,
          taoLuc: luc,
          capNhatLuc: luc,
        })),
      });
      const soTaiKhoanDaTao = seTao.length + banMoi.length;
      if (soTaiKhoanDaTao > 0) {
        await ghiNhatKy(tx, {
          hanhDong: 'du_lieu_mau.nap',
          nguoi: null,
          chiTiet: { nguon: 'may_chu', soDonVi: seTao.length, soTaiKhoan: soTaiKhoanDaTao },
        });
      }

      const canIn = new Set(dv.data.filter((d) => d.inMatKhau).map((d) => d.tenDangNhap));
      return {
        soDonViDaTao: seTao.length,
        soTaiKhoanDaTao,
        soDaCo: dem.daCo + daCo.length,
        taiKhoanThu: [
          ...seTao.flatMap((d, i) =>
            canIn.has(d.tenDangNhap)
              ? [{ tenHienThi: d.ten, tenDangNhap: d.tenDangNhap, matKhauTam: mkDonVi[i]!.matKhauTam }]
              : [],
          ),
          ...banMoi.map((t) => ({ tenHienThi: t.hoTen, tenDangNhap: t.tenDangNhap, matKhauTam: t.matKhauTam })),
        ],
      };
    });
  }

  /** Xóa phiên, tài khoản mẫu, đơn vị mẫu. Không đụng dữ liệu thật, không đụng nhật ký. */
  async function xoa(
    vao: { xacNhan: string },
    nguoi: NguoiThucHien,
  ): Promise<{ soDonViDaXoa: number; soTaiKhoanDaXoa: number }> {
    doiHoiQuyen(nguoi, 'du_lieu_mau.xoa');
    if (vao.xacNhan.trim().toUpperCase() !== CUM_XAC_NHAN_XOA) {
      throw fieldError('xacNhan', `Cụm từ xác nhận chưa đúng. Gõ lại đúng cụm: ${CUM_XAC_NHAN_XOA}`);
    }
    return giaoDich(db, async (tx) => {
      const ids = (await tx.taiKhoan.findMany({ where: { laMau: true }, select: { id: true } })).map((t) => t.id);
      await thuHoiPhien(tx, ids);
      const taiKhoan = await tx.taiKhoan.deleteMany({ where: { laMau: true } });
      // Đơn vị mẫu mà còn gắn tài khoản thật (không có luồng nào tạo ra) thì khóa ngoại chặn và hủy cả giao dịch.
      const donVi = await tx.donVi.deleteMany({ where: { laMau: true } });
      const ket = { soDonViDaXoa: donVi.count, soTaiKhoanDaXoa: taiKhoan.count };
      await ghiNhatKy(tx, { hanhDong: 'du_lieu_mau.xoa', nguoi, chiTiet: ket });
      return ket;
    });
  }

  return { tinhTrang, coDuLieuMau, nap, xoa };
}
export type DuLieuMauService = ReturnType<typeof taoDuLieuMauService>;
