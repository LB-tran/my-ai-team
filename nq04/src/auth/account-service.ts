// Quản lý tài khoản (ARCHITECTURE.md mục 6.7) và tài khoản `quantri` trên máy chủ (mục 10.2).
import {
  CAU_TEN_DANG_NHAP_KHONG_HOP_LE,
  HO_TEN_TOI_DA,
  boDau,
  chuanHoaTen,
  chuanHoaTenDangNhap,
  laTenDangNhapHopLe,
} from '@/core/chuan-hoa';
import { conflict, fieldError, invalidState, notFound, validationError } from '@/core/errors';
import type { PhieuGiao, Quyen, TaiKhoan } from '@/core/kieu';
import { kiemTraMatKhauMoi } from '@/core/mat-khau';
import type { DonViSeTao } from '@/core/nhap-danh-sach';
import { gioThat } from '@/core/thoi-gian';
import { ghiNhatKy } from '@/services/audit-service';
import { chaySongSong, giaoDich, laLoiTrungKhoa } from '@/services/giao-dich';
import type { Db, Tx } from '@/services/giao-dich';
import { cotTaiKhoan, ghiMucViecRieng, sangTaiKhoan, tenHienThi } from '@/services/mappers';
import type { NoiDungPhieu, PhieuGiaoService } from '@/services/phieu-giao-service';
import type { NguoiThucHien } from './context';
import { doiHoiQuyen } from './context';
import { bamMatKhau, sinhMatKhauTam } from './password';
import { thuHoiPhien } from './session';

export const TEN_QUAN_TRI = 'quantri';
const HO_TEN_QUAN_TRI = 'Quản trị hệ thống';
export const SO_CAP_LAI_TOI_DA = 500;
const SO_VIEC_BAM_CUNG_LUC = 4;

export type QuyenCuaBan = Exclude<Quyen, 'DON_VI'>;
const CAC_QUYEN_CUA_BAN: readonly string[] = ['THAM_DINH', 'LANH_DAO', 'QUAN_TRI'] satisfies QuyenCuaBan[];

export interface KetQuaCapMatKhau {
  taiKhoan: TaiKhoan;
  /** Bản rõ, trả đúng một lần. Không ghi vào đâu. */
  matKhauTam: string;
}

const KHONG_TIM_THAY = 'Không tìm thấy tài khoản.';
const TRUNG_TEN = 'Tên đăng nhập này đã có người dùng.';

function doiHoiMatKhauDat(matKhau: string): void {
  const loi = kiemTraMatKhauMoi(matKhau, { tenDangNhap: TEN_QUAN_TRI });
  if (loi.length > 0) throw validationError(loi.map((l) => ({ path: 'matKhau', message: l.thongBao })));
}

export interface MatKhauDaBam {
  matKhauTam: string;
  matKhauBam: string;
}

/** Sinh và băm nhiều mật khẩu tạm. Gọi NGOÀI giao dịch: băm chậm, giao dịch phải ngắn. */
export function sinhVaBam(so: number): Promise<MatKhauDaBam[]> {
  return chaySongSong(Array.from({ length: so }), SO_VIEC_BAM_CUNG_LUC, async () => {
    const matKhauTam = sinhMatKhauTam();
    return { matKhauTam, matKhauBam: await bamMatKhau(matKhauTam) };
  });
}

/** Tạo hàng loạt đơn vị kèm tài khoản, trong giao dịch của người gọi. `matKhau[i]` là của `donVi[i]`. */
export async function taoDonViKemTaiKhoan(
  tx: Tx,
  donVi: readonly DonViSeTao[],
  matKhau: readonly MatKhauDaBam[],
  tuyChon: { taoBoiId: number | null; laMau: boolean },
): Promise<void> {
  const luc = gioThat();
  const chung = { laMau: tuyChon.laMau, taoLuc: luc, capNhatLuc: luc };
  const daTao = await tx.donVi.createManyAndReturn({
    data: donVi.map((d) => ({
      ten: d.ten,
      tenKhongDau: boDau(d.ten),
      loai: d.loai,
      mucViecRieng: ghiMucViecRieng(d.mucViecRieng),
      bieuSoRieng: d.bieuSoRieng,
      ...chung,
    })),
    select: { id: true, ten: true },
  });
  // Ghép theo tên (duy nhất), không dựa vào thứ tự trả về của CSDL.
  const idTheoTen = new Map(daTao.map((d) => [d.ten, d.id]));
  await tx.taiKhoan.createMany({
    data: donVi.map((d, i) => {
      const donViId = idTheoTen.get(d.ten);
      const mk = matKhau[i];
      // Không được để lọt: thiếu donViId thì tài khoản đơn vị thành tài khoản không phạm vi.
      if (donViId === undefined || !mk) throw new Error('Danh sách đơn vị và mật khẩu không khớp nhau.');
      return {
        tenDangNhap: d.tenDangNhap,
        matKhauBam: mk.matKhauBam,
        quyen: 'DON_VI' as const,
        donViId,
        phaiDoiMatKhau: true,
        taoBoiId: tuyChon.taoBoiId,
        ...chung,
      };
    }),
  });
}

export function taoAccountService(db: Db, phieuGiao: PhieuGiaoService) {
  // ---------- quantri, chỉ gọi từ lệnh trên máy chủ ----------

  const daCoQuanTri = async (): Promise<boolean> =>
    (await db.taiKhoan.count({ where: { tenDangNhap: TEN_QUAN_TRI } })) > 0;

  /** Đã có `quantri` → CONFLICT, không đổi gì. */
  async function taoQuanTriBanDau(matKhau: string): Promise<TaiKhoan> {
    if (await daCoQuanTri()) throw conflict('Tài khoản quantri đã có. Không thay đổi gì.');
    doiHoiMatKhauDat(matKhau);
    const matKhauBam = await bamMatKhau(matKhau);
    try {
      return await giaoDich(db, async (tx) => {
        const luc = gioThat();
        const t = await tx.taiKhoan.create({
          data: {
            tenDangNhap: TEN_QUAN_TRI,
            matKhauBam,
            quyen: 'QUAN_TRI',
            hoTen: HO_TEN_QUAN_TRI,
            phaiDoiMatKhau: false, // người cài vừa tự gõ mật khẩu này
            taoLuc: luc,
            capNhatLuc: luc,
          },
          select: cotTaiKhoan,
        });
        await ghiNhatKy(tx, {
          hanhDong: 'quan_tri.khoi_tao',
          nguoi: null,
          doiTuong: `tai_khoan:${t.id}`,
          chiTiet: { tenDangNhap: TEN_QUAN_TRI, nguon: 'may_chu' },
        });
        return sangTaiKhoan(t);
      });
    } catch (e) {
      if (laLoiTrungKhoa(e)) throw conflict('Tài khoản quantri đã có. Không thay đổi gì.');
      throw e;
    }
  }

  /** Đặt mật khẩu do người ngồi máy chủ gõ, mở khóa, thu hồi phiên. Chưa có `quantri` → NOT_FOUND. */
  async function datLaiQuanTriTuMayChu(matKhau: string): Promise<TaiKhoan> {
    if (!(await daCoQuanTri())) throw notFound('Chưa có tài khoản quantri. Chạy lệnh cài đặt trước.');
    doiHoiMatKhauDat(matKhau);
    const matKhauBam = await bamMatKhau(matKhau);
    return giaoDich(db, async (tx) => {
      const luc = gioThat();
      const t = await tx.taiKhoan.update({
        where: { tenDangNhap: TEN_QUAN_TRI },
        data: {
          matKhauBam,
          phaiDoiMatKhau: false,
          biKhoa: false,
          soLanSai: 0,
          khoaDen: null,
          doiMatKhauLuc: luc,
          capNhatLuc: luc,
        },
        select: cotTaiKhoan,
      });
      const soPhienThuHoi = await thuHoiPhien(tx, t.id);
      await ghiNhatKy(tx, {
        hanhDong: 'quan_tri.dat_lai_tu_may_chu',
        nguoi: null,
        doiTuong: `tai_khoan:${t.id}`,
        chiTiet: { tenDangNhap: TEN_QUAN_TRI, nguon: 'may_chu', soPhienThuHoi },
      });
      return sangTaiKhoan(t);
    });
  }

  // ---------- Chức năng của quản trị ----------

  async function capTaiKhoanBan(
    vao: { tenDangNhap: string; hoTen: string; quyen: QuyenCuaBan },
    nguoi: NguoiThucHien,
  ): Promise<KetQuaCapMatKhau> {
    doiHoiQuyen(nguoi, 'tai_khoan.quan_ly');
    const tenDangNhap = chuanHoaTenDangNhap(vao.tenDangNhap);
    if (!laTenDangNhapHopLe(tenDangNhap)) throw fieldError('tenDangNhap', CAU_TEN_DANG_NHAP_KHONG_HOP_LE);
    const hoTen = chuanHoaTen(vao.hoTen);
    if (hoTen === '') throw fieldError('hoTen', 'Thiếu họ tên.');
    if ([...hoTen].length > HO_TEN_TOI_DA) throw fieldError('hoTen', `Họ tên dài hơn ${HO_TEN_TOI_DA} ký tự.`);
    // Kiểm lúc chạy, không tin kiểu: tài khoản đơn vị chỉ tạo qua nhập danh sách.
    if (!CAC_QUYEN_CUA_BAN.includes(vao.quyen)) {
      throw fieldError('quyen', 'Quyền phải là Thẩm định, Lãnh đạo hoặc Quản trị.');
    }

    const matKhauTam = sinhMatKhauTam();
    const matKhauBam = await bamMatKhau(matKhauTam);
    try {
      const taiKhoan = await giaoDich(db, async (tx) => {
        const luc = gioThat();
        const t = await tx.taiKhoan.create({
          data: {
            tenDangNhap,
            hoTen,
            quyen: vao.quyen,
            matKhauBam,
            phaiDoiMatKhau: true,
            taoBoiId: nguoi.taiKhoanId,
            taoLuc: luc,
            capNhatLuc: luc,
          },
          select: cotTaiKhoan,
        });
        await ghiNhatKy(tx, {
          hanhDong: 'tai_khoan.tao',
          nguoi,
          doiTuong: `tai_khoan:${t.id}`,
          chiTiet: { tenDangNhap, hoTen, quyen: vao.quyen },
        });
        return sangTaiKhoan(t);
      });
      return { taiKhoan, matKhauTam };
    } catch (e) {
      if (laLoiTrungKhoa(e)) throw conflict(TRUNG_TEN);
      throw e;
    }
  }

  async function khoa(id: number, nguoi: NguoiThucHien): Promise<TaiKhoan> {
    doiHoiQuyen(nguoi, 'tai_khoan.quan_ly');
    if (id === nguoi.taiKhoanId) throw invalidState('Không thể tự khóa tài khoản của mình.');
    return giaoDich(db, async (tx) => {
      const truoc = await tx.taiKhoan.findUnique({ where: { id }, select: cotTaiKhoan });
      if (!truoc) throw notFound(KHONG_TIM_THAY);
      if (truoc.biKhoa) return sangTaiKhoan(truoc);
      // Đếm trong giao dịch: hai quản trị khóa lẫn nhau cùng lúc thì người sau bị từ chối.
      if (truoc.quyen === 'QUAN_TRI') {
        const con = await tx.taiKhoan.count({ where: { quyen: 'QUAN_TRI', biKhoa: false, id: { not: id } } });
        if (con === 0) throw invalidState('Không thể khóa tài khoản quản trị đang hoạt động cuối cùng.');
      }
      const t = await tx.taiKhoan.update({ where: { id }, data: { biKhoa: true, capNhatLuc: gioThat() }, select: cotTaiKhoan });
      const soPhienThuHoi = await thuHoiPhien(tx, id);
      await ghiNhatKy(tx, {
        hanhDong: 'tai_khoan.khoa',
        nguoi,
        doiTuong: `tai_khoan:${id}`,
        chiTiet: { tenDangNhap: t.tenDangNhap, soPhienThuHoi },
      });
      return sangTaiKhoan(t);
    });
  }

  /** Bỏ khóa của quản trị và cả tạm khóa do nhập sai. */
  async function moKhoa(id: number, nguoi: NguoiThucHien): Promise<TaiKhoan> {
    doiHoiQuyen(nguoi, 'tai_khoan.quan_ly');
    return giaoDich(db, async (tx) => {
      const truoc = await tx.taiKhoan.findUnique({ where: { id }, select: cotTaiKhoan });
      if (!truoc) throw notFound(KHONG_TIM_THAY);
      const t = await tx.taiKhoan.update({
        where: { id },
        data: { biKhoa: false, khoaDen: null, soLanSai: 0, capNhatLuc: gioThat() },
        select: cotTaiKhoan,
      });
      await ghiNhatKy(tx, {
        hanhDong: 'tai_khoan.mo_khoa',
        nguoi,
        doiTuong: `tai_khoan:${id}`,
        chiTiet: { tenDangNhap: t.tenDangNhap, trangThaiTruoc: sangTaiKhoan(truoc).trangThai },
      });
      return sangTaiKhoan(t);
    });
  }

  /** Không mở `biKhoa`: đặt lại mật khẩu và mở khóa là hai quyết định khác nhau. */
  const duLieuDatLai = (matKhauBam: string) => {
    const luc = gioThat();
    return { matKhauBam, phaiDoiMatKhau: true, soLanSai: 0, khoaDen: null, doiMatKhauLuc: luc, capNhatLuc: luc };
  };

  async function datLaiMatKhau(id: number, nguoi: NguoiThucHien): Promise<KetQuaCapMatKhau> {
    doiHoiQuyen(nguoi, 'tai_khoan.quan_ly');
    if (id === nguoi.taiKhoanId) {
      throw invalidState('Không đặt lại mật khẩu của chính mình ở đây. Dùng chức năng Đổi mật khẩu.');
    }
    if ((await db.taiKhoan.count({ where: { id } })) === 0) throw notFound(KHONG_TIM_THAY);
    const matKhauTam = sinhMatKhauTam();
    const matKhauBam = await bamMatKhau(matKhauTam);
    const taiKhoan = await giaoDich(db, async (tx) => {
      // Kiểm lại: dữ liệu mẫu có thể vừa bị xóa trong lúc băm.
      if ((await tx.taiKhoan.count({ where: { id } })) === 0) throw notFound(KHONG_TIM_THAY);
      const t = await tx.taiKhoan.update({ where: { id }, data: duLieuDatLai(matKhauBam), select: cotTaiKhoan });
      const soPhienThuHoi = await thuHoiPhien(tx, id);
      await ghiNhatKy(tx, {
        hanhDong: 'tai_khoan.dat_lai_mat_khau',
        nguoi,
        doiTuong: `tai_khoan:${id}`,
        chiTiet: { tenDangNhap: t.tenDangNhap, soPhienThuHoi },
      });
      return sangTaiKhoan(t);
    });
    return { taiKhoan, matKhauTam };
  }

  /** Tất cả hoặc không: có một id sai thì không đổi mật khẩu nào. */
  async function capLaiHangLoat(
    idsVao: readonly number[],
    nguoi: NguoiThucHien,
  ): Promise<{ soTaiKhoan: number; phieu: PhieuGiao }> {
    doiHoiQuyen(nguoi, 'tai_khoan.quan_ly');
    const ids = [...new Set(idsVao)];
    if (ids.length === 0) throw fieldError('ids', 'Chưa chọn tài khoản nào.');
    if (ids.length > SO_CAP_LAI_TOI_DA) throw fieldError('ids', `Mỗi lần chỉ cấp lại tối đa ${SO_CAP_LAI_TOI_DA} tài khoản.`);
    if (ids.includes(nguoi.taiKhoanId)) {
      throw fieldError('ids', 'Danh sách chọn có tài khoản của chính bạn. Bỏ chọn tài khoản đó rồi làm lại.');
    }
    const docDanhSach = (kho: Tx) =>
      kho.taiKhoan.findMany({
        where: { id: { in: ids } },
        select: { id: true, tenDangNhap: true, hoTen: true, donVi: { select: { ten: true, tenKhongDau: true, loai: true } } },
        orderBy: [{ quyen: 'asc' }, { donVi: { loai: 'asc' } }, { donVi: { tenKhongDau: 'asc' } }, { tenDangNhap: 'asc' }],
      });
    const ds = await docDanhSach(db);
    if (ds.length !== ids.length) throw fieldError('ids', 'Có tài khoản trong danh sách chọn không còn tồn tại. Tải lại trang rồi chọn lại.');

    const cho = phieuGiao.giuCho(nguoi.taiKhoanId);
    try {
      const matKhau = await sinhVaBam(ds.length);
      await giaoDich(db, async (tx) => {
        for (const [i, t] of ds.entries()) {
          const r = await tx.taiKhoan.updateMany({ where: { id: t.id }, data: duLieuDatLai(matKhau[i]!.matKhauBam) });
          if (r.count === 0) throw conflict('Danh sách tài khoản vừa thay đổi. Tải lại trang rồi chọn lại.');
        }
        const soPhienThuHoi = await thuHoiPhien(tx, ids);
        await ghiNhatKy(tx, {
          hanhDong: 'tai_khoan.cap_lai_hang_loat',
          nguoi,
          // Nhật ký phải trả lời được "ai đã đặt lại mật khẩu của tài khoản X".
          chiTiet: { soTaiKhoan: ds.length, soPhienThuHoi, cacTaiKhoan: ghepId(ids) },
        });
      });
      const phieu: NoiDungPhieu[] = ds.map((t, i) => ({
        tenHienThi: tenHienThi(t),
        tenDangNhap: t.tenDangNhap,
        matKhauTam: matKhau[i]!.matKhauTam,
      }));
      return { soTaiKhoan: ds.length, phieu: cho.luu(phieu) };
    } finally {
      cho.bo();
    }
  }

  return { daCoQuanTri, taoQuanTriBanDau, datLaiQuanTriTuMayChu, capTaiKhoanBan, khoa, moKhoa, datLaiMatKhau, capLaiHangLoat };
}
export type AccountService = ReturnType<typeof taoAccountService>;

/** 3,4,5,9 → ["3-5", "9"]: gọn, vừa giới hạn độ dài của chi tiết nhật ký. */
function ghepId(ids: readonly number[]): string[] {
  const xep = [...ids].sort((a, b) => a - b);
  const ket: string[] = [];
  for (let i = 0; i < xep.length; ) {
    let j = i;
    while (j + 1 < xep.length && xep[j + 1] === xep[j]! + 1) j++;
    ket.push(i === j ? `${xep[i]}` : `${xep[i]}-${xep[j]}`);
    i = j + 1;
  }
  return ket;
}
