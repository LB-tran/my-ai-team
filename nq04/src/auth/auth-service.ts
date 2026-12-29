// Đăng nhập, đăng xuất, đổi mật khẩu (ARCHITECTURE.md mục 6.3).
import { randomBytes } from 'node:crypto';
import { setTimeout as cho } from 'node:timers/promises';
import { chuanHoaTenDangNhap, laTenDangNhapHopLe } from '@/core/chuan-hoa';
import { accountDisabled, accountTempLocked, fieldError, invalidCredentials, unauthenticated, validationError } from '@/core/errors';
import type { AppError } from '@/core/errors';
import type { PhienThongTin } from '@/core/kieu';
import { CAU_TRUNG_MAT_KHAU_CU, kiemTraMatKhauMoi } from '@/core/mat-khau';
import { NGAY, PHUT, bayGio, gioThat } from '@/core/thoi-gian';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from '@/services/audit-service';
import { giaoDich } from '@/services/giao-dich';
import type { Db } from '@/services/giao-dich';
import { cotDonViTomTat, sangToi } from '@/services/mappers';
import type { CauHinhXacThuc, NguCanhXacThuc, NguoiThucHien } from './context';
import { bamMatKhau, canBamLai, xacMinhMatKhau } from './password';
import { donPhienHetHan, taoPhien, thuHoiPhien } from './session';

export interface KetQuaDangNhap {
  /** Chỉ để đặt cookie (datCookiePhien). KHÔNG đưa vào thân phản hồi. */
  token: string;
  phien: PhienThongTin;
}

type LyDoThatBai = 'SAI_MAT_KHAU' | 'KHONG_TON_TAI' | 'TAM_KHOA' | 'BI_KHOA';

// ---------------------------------------------------------------------------------------------
// Khóa tài khoản: GIỮ CHỖ một lượt thử bằng lệnh ghi có điều kiện TRƯỚC khi xác minh mật khẩu.
// "chưa khóa" = khoaDen null hoặc đã qua. MAX = LOGIN_MAX_FAILURES.
//   (R) giữ chỗ     : chưa khóa, soLanSai < MAX                 → soLanSai + 1
//   (H) tự phục hồi : chưa khóa, soLanSai >= MAX, đứng yên lâu  → đặt khóa như (L)
//   (L) khóa        : chưa khóa, soLanSai >= MAX                → khoaDen = giờ + T, soLanSai = 0
//                     chỉ yêu cầu giữ lượt thứ MAX gọi, sau khi xác minh SAI
//   (S) đúng        : chưa khóa, bản băm chưa đổi               → soLanSai = 0
//
// Bất biến: giữa hai lần mở khóa có tối đa MAX lần xác minh mang kết quả, vì
//   - chỉ yêu cầu qua được (R) mới xác minh, và (R) đòi soLanSai < MAX;
//   - soLanSai chỉ về 0 qua (L)/(H), đồng thời đặt khóa, hoặc qua (S), tức người gọi đã biết mật khẩu;
//   - (S) đòi "chưa khóa" nên lần đúng tới muộn không xóa được khóa vừa đặt.
// (H) lo trường hợp tiến trình chết giữa (R) và (L): tài khoản không bao giờ kẹt vĩnh viễn.
// ---------------------------------------------------------------------------------------------

/** Lượt giữ chỗ treo lâu hơn mức này coi như yêu cầu giữ nó đã chết. */
const LUOT_TREO = 2 * PHUT;
/** Hết lượt nhưng chưa khóa: các lượt đang xác minh sẽ xong trong chốc lát, chờ thay vì báo khóa oan. */
const SO_LAN_CHO = 10;
const NHIP_CHO_MS = 100;
/** Giữ lô nhập thêm một thời gian để còn xem lại được. */
const GIU_LO_NHAP = 7 * NGAY;

const chuaKhoa = (luc: Date): Prisma.TaiKhoanWhereInput => ({ OR: [{ khoaDen: null }, { khoaDen: { lte: luc } }] });

type GiuCho = { duoc: true; luot: number } | { duoc: false; khoaDen: Date | null };

const THONG_BAO_SAI_HIEN_TAI = 'Mật khẩu hiện tại chưa đúng.';

export function taoAuthService(db: Db, cauHinh: CauHinhXacThuc) {
  const TOI_DA = cauHinh.LOGIN_MAX_FAILURES;

  // Bản băm giả: tên đăng nhập không tồn tại vẫn tốn một lần xác minh, thời gian phản hồi không khác.
  let bamGia: Promise<string> | null = null;
  const layBamGia = (): Promise<string> => {
    bamGia ??= bamMatKhau(randomBytes(24).toString('base64url')).catch((e: unknown) => {
      bamGia = null;
      throw e;
    });
    return bamGia;
  };

  const mocMoKhoa = (luc: Date): Date => new Date(luc.getTime() + cauHinh.LOGIN_LOCK_MINUTES * PHUT);

  const loiTamKhoa = (khoaDen: Date | null): AppError => {
    const luc = gioThat();
    const con = (khoaDen ?? mocMoKhoa(luc)).getTime() - luc.getTime();
    return accountTempLocked(Math.max(1, Math.ceil(con / PHUT)), TOI_DA);
  };

  /** (R), không được thì (H). */
  const thuGiuCho = (id: number): Promise<GiuCho> =>
    giaoDich(db, async (tx) => {
      const luc = gioThat();
      const r = await tx.taiKhoan.updateMany({
        where: { id, soLanSai: { lt: TOI_DA }, ...chuaKhoa(luc) },
        data: { soLanSai: { increment: 1 }, capNhatLuc: luc },
      });
      if (r.count === 0) {
        await tx.taiKhoan.updateMany({
          where: { id, soLanSai: { gte: TOI_DA }, capNhatLuc: { lt: new Date(luc.getTime() - LUOT_TREO) }, ...chuaKhoa(luc) },
          data: { soLanSai: 0, khoaDen: mocMoKhoa(luc), capNhatLuc: luc },
        });
      }
      // Đọc trong cùng giao dịch nên soLanSai chính là số thứ tự của lượt vừa giữ.
      const t = await tx.taiKhoan.findUnique({ where: { id }, select: { soLanSai: true, khoaDen: true } });
      if (r.count === 1 && t) return { duoc: true, luot: t.soLanSai };
      return { duoc: false, khoaDen: t?.khoaDen && t.khoaDen > luc ? t.khoaDen : null };
    });

  async function giuCho(id: number): Promise<GiuCho> {
    for (let i = 0; ; i++) {
      const g = await thuGiuCho(id);
      if (g.duoc || g.khoaDen || i >= SO_LAN_CHO) return g;
      await cho(NHIP_CHO_MS);
    }
  }

  /** Mốc hết tạm khóa đang có hiệu lực, hoặc null. */
  async function dangTamKhoa(id: number): Promise<Date | null> {
    const t = await db.taiKhoan.findUnique({ where: { id }, select: { khoaDen: true } });
    return t?.khoaDen && t.khoaDen > gioThat() ? t.khoaDen : null;
  }

  /** Phiên hết hạn và lô nhập đã hết hạn quá 7 ngày. Không đụng nhật ký. */
  const donDep = (): Promise<void> =>
    giaoDich(db, async (tx) => {
      await donPhienHetHan(tx, cauHinh);
      await tx.loNhap.deleteMany({ where: { hetHanLuc: { lt: new Date(gioThat().getTime() - GIU_LO_NHAP) } } });
    });

  // ---------- Đăng nhập ----------

  async function dangNhap(vao: { tenDangNhap: string; matKhau: string }, ip: string | null | undefined): Promise<KetQuaDangNhap> {
    const tenDangNhap = chuanHoaTenDangNhap(vao.tenDangNhap);
    const hopLe = laTenDangNhapHopLe(tenDangNhap);

    /** Ghi nhật ký, kèm (L) trong cùng giao dịch khi đây là lần sai chạm ngưỡng. Trả mốc khóa nếu vừa khóa. */
    const ghiThatBai = (lyDo: LyDoThatBai, id: number | null, chamNguong = false): Promise<Date | null> =>
      giaoDich(db, async (tx) => {
        const luc = gioThat();
        const khoaDen = mocMoKhoa(luc);
        let vuaKhoa = false;
        if (id !== null && chamNguong) {
          const r = await tx.taiKhoan.updateMany({
            where: { id, soLanSai: { gte: TOI_DA }, ...chuaKhoa(luc) },
            data: { soLanSai: 0, khoaDen, capNhatLuc: luc },
          });
          vuaKhoa = r.count === 1;
        }
        await ghiNhatKy(tx, {
          hanhDong: 'dang_nhap.that_bai',
          nguoi: null,
          // Không có tài khoản mang tên này thì để trống: chuỗi đó có thể là mật khẩu gõ nhầm ô.
          tenDangNhap: id === null ? null : tenDangNhap,
          ip: ip ?? null,
          doiTuong: id === null ? null : `tai_khoan:${id}`,
          chiTiet: { lyDo, ...(vuaKhoa ? { kichHoatTamKhoa: true } : {}) },
        });
        return vuaKhoa ? khoaDen : null;
      });

    const t = hopLe
      ? await db.taiKhoan.findUnique({ where: { tenDangNhap }, include: { donVi: { select: cotDonViTomTat } } })
      : null;
    if (!t) {
      await xacMinhMatKhau(await layBamGia(), vao.matKhau);
      await ghiThatBai('KHONG_TON_TAI', null);
      throw invalidCredentials();
    }

    const giu = await giuCho(t.id);
    if (!giu.duoc) {
      // Đang tạm khóa: không xác minh, nên phản hồi không hé lộ mật khẩu đúng hay sai.
      await ghiThatBai('TAM_KHOA', t.id);
      throw loiTamKhoa(giu.khoaDen);
    }

    if (!(await xacMinhMatKhau(t.matKhauBam, vao.matKhau))) {
      const khoaDen = await ghiThatBai('SAI_MAT_KHAU', t.id, giu.luot >= TOI_DA);
      throw khoaDen ? loiTamKhoa(khoaDen) : invalidCredentials();
    }

    const bamMoi = canBamLai(t.matKhauBam) ? await bamMatKhau(vao.matKhau) : null;
    const ket = await giaoDich(db, async (tx) => {
      const luc = gioThat();
      // (S). Kèm bản băm cũ: quản trị vừa đặt lại mật khẩu thì mật khẩu cũ không mở được phiên nữa.
      const dung = { id: t.id, matKhauBam: t.matKhauBam, ...chuaKhoa(luc) } satisfies Prisma.TaiKhoanWhereInput;
      const r = await tx.taiKhoan.updateMany({ where: dung, data: { soLanSai: 0, khoaDen: null, capNhatLuc: luc } });
      if (r.count === 0) return null;
      const ghi = await tx.taiKhoan.updateMany({
        where: { id: t.id, biKhoa: false },
        // Chỉ để hiện cho người xem nên theo giờ nghiệp vụ; mọi mốc khác ở đây là thời hạn bảo mật.
        data: { dangNhapCuoiLuc: bayGio(), capNhatLuc: luc, ...(bamMoi ? { matKhauBam: bamMoi } : {}) },
      });
      if (ghi.count === 0) return 'BI_KHOA' as const;
      const phien = await taoPhien(tx, t.id, cauHinh);
      const nguoi: NguoiThucHien = {
        taiKhoanId: t.id,
        tenDangNhap: t.tenDangNhap,
        quyen: t.quyen,
        donViId: t.donViId,
        ip: ip ?? null,
      };
      await ghiNhatKy(tx, { hanhDong: 'dang_nhap.thanh_cong', nguoi, doiTuong: `tai_khoan:${t.id}` });
      return phien;
    });

    if (ket === 'BI_KHOA') {
      await ghiThatBai('BI_KHOA', t.id);
      throw accountDisabled();
    }
    if (ket === null) {
      const khoaDen = await dangTamKhoa(t.id);
      await ghiThatBai(khoaDen ? 'TAM_KHOA' : 'SAI_MAT_KHAU', t.id);
      throw khoaDen ? loiTamKhoa(khoaDen) : invalidCredentials();
    }
    return {
      token: ket.token,
      phien: { toi: sangToi(t, cauHinh.SESSION_IDLE_MINUTES), csrfToken: ket.csrfToken },
    };
  }

  // ---------- Đăng xuất ----------

  async function dangXuat(auth: NguCanhXacThuc): Promise<void> {
    await giaoDich(db, async (tx) => {
      await tx.phienDangNhap.deleteMany({ where: { id: auth.phienId } });
      await ghiNhatKy(tx, { hanhDong: 'dang_xuat', nguoi: auth.nguoi, doiTuong: `tai_khoan:${auth.nguoi.taiKhoanId}` });
    });
  }

  // ---------- Đổi mật khẩu ----------

  /**
   * Thứ tự: giữ chỗ → xác minh mật khẩu hiện tại → (đúng) xóa bộ đếm → kiểm mật khẩu mới → ghi.
   * Nhờ vậy lỗi ở `matKhauMoi` chỉ tới tay người đã giữ được chỗ, và gõ mật khẩu mới chưa đạt nhiều lần
   * không tự khóa mình. Mọi lỗi là 400 theo trường, không phải 401, để trình duyệt không đẩy về đăng nhập.
   */
  async function doiMatKhau(
    auth: NguCanhXacThuc,
    vao: { matKhauHienTai: string; matKhauMoi: string },
  ): Promise<KetQuaDangNhap> {
    const id = auth.nguoi.taiKhoanId;
    const loiHienTai = (khoaDen: Date | null, tamKhoa: boolean): AppError =>
      fieldError('matKhauHienTai', tamKhoa ? loiTamKhoa(khoaDen).message : THONG_BAO_SAI_HIEN_TAI);

    const t = await db.taiKhoan.findUnique({ where: { id }, include: { donVi: { select: cotDonViTomTat } } });
    if (!t || t.biKhoa) throw unauthenticated();

    const giu = await giuCho(id);
    if (!giu.duoc) throw loiHienTai(giu.khoaDen, true);

    if (!(await xacMinhMatKhau(t.matKhauBam, vao.matKhauHienTai))) {
      const khoaDen = await giaoDich(db, async (tx) => {
        const luc = gioThat();
        const den = mocMoKhoa(luc);
        let daKhoa = false;
        if (giu.luot >= TOI_DA) {
          const r = await tx.taiKhoan.updateMany({
            where: { id, soLanSai: { gte: TOI_DA }, ...chuaKhoa(luc) },
            data: { soLanSai: 0, khoaDen: den, capNhatLuc: luc },
          });
          daKhoa = r.count === 1;
          // Người đang giữ phiên không biết mật khẩu: có thể là máy bỏ ngỏ, đuổi ra hết.
          if (daKhoa) await thuHoiPhien(tx, id);
        }
        await ghiNhatKy(tx, {
          hanhDong: 'mat_khau.doi_that_bai',
          nguoi: auth.nguoi,
          doiTuong: `tai_khoan:${id}`,
          ...(daKhoa ? { chiTiet: { daKhoa } } : {}),
        });
        return daKhoa ? den : null;
      });
      throw loiHienTai(khoaDen, khoaDen !== null);
    }

    const conDung = (luc: Date): Prisma.TaiKhoanWhereInput => ({
      id,
      biKhoa: false,
      matKhauBam: t.matKhauBam,
      ...chuaKhoa(luc),
    });
    const loiKhongConDung = async (): Promise<AppError> => {
      const khoaDen = await dangTamKhoa(id);
      return loiHienTai(khoaDen, khoaDen !== null);
    };

    const datLai = await giaoDich(db, (tx) => {
      const luc = gioThat();
      return tx.taiKhoan.updateMany({ where: conDung(luc), data: { soLanSai: 0, khoaDen: null, capNhatLuc: luc } });
    });
    if (datLai.count === 0) throw await loiKhongConDung();

    const loi = kiemTraMatKhauMoi(vao.matKhauMoi, { tenDangNhap: t.tenDangNhap, matKhauHienTai: vao.matKhauHienTai });
    if (loi.length === 0 && (await xacMinhMatKhau(t.matKhauBam, vao.matKhauMoi))) {
      loi.push({ ma: 'TRUNG_MAT_KHAU_CU', thongBao: CAU_TRUNG_MAT_KHAU_CU });
    }
    if (loi.length > 0) throw validationError(loi.map((l) => ({ path: 'matKhauMoi', message: l.thongBao })));

    const matKhauBam = await bamMatKhau(vao.matKhauMoi);
    const phien = await giaoDich(db, async (tx) => {
      const luc = gioThat();
      const r = await tx.taiKhoan.updateMany({
        where: conDung(luc),
        data: { matKhauBam, phaiDoiMatKhau: false, doiMatKhauLuc: luc, soLanSai: 0, khoaDen: null, capNhatLuc: luc },
      });
      if (r.count === 0) return null;
      const soPhienThuHoi = await thuHoiPhien(tx, id);
      const moi = await taoPhien(tx, id, cauHinh);
      await ghiNhatKy(tx, { hanhDong: 'mat_khau.doi', nguoi: auth.nguoi, doiTuong: `tai_khoan:${id}`, chiTiet: { soPhienThuHoi } });
      return moi;
    });
    if (!phien) throw await loiKhongConDung();
    return {
      token: phien.token,
      phien: { toi: sangToi({ ...t, phaiDoiMatKhau: false }, cauHinh.SESSION_IDLE_MINUTES), csrfToken: phien.csrfToken },
    };
  }

  return {
    /** Gọi lúc khởi động: dọn dữ liệu hết hạn, và chuẩn bị để lần đăng nhập đầu tiên không chậm khác thường. */
    khoiDong: async (): Promise<void> => {
      await donDep();
      await layBamGia();
    },
    dangNhap,
    dangXuat,
    doiMatKhau,
    /** Cho `GET /api/auth/me`. */
    phienThongTin: (auth: NguCanhXacThuc): PhienThongTin => ({ toi: auth.toi, csrfToken: auth.csrfToken }),
  };
}
export type AuthService = ReturnType<typeof taoAuthService>;
