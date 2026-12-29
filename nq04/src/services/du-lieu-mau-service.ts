// Dữ liệu mẫu cho bản dùng thử (ARCHITECTURE.md mục 6.8, 11, 17.3.13).
import { Readable } from 'node:stream';
import { z } from 'zod';
import { sinhVaBam, taoDonViKemTaiKhoan } from '@/auth/account-service';
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { thuHoiPhien } from '@/auth/session';
import { MAU_TEN_DANG_NHAP, chuanHoaTen } from '@/core/chuan-hoa';
import { AppError, conflict, fieldError, invalidState, isAppError, validationError } from '@/core/errors';
import type { NhiemVu, TinhTrangDuLieuMau, ViecChiTiet } from '@/core/kieu';
import { congNgay, homNay } from '@/core/ngay';
import { kiemTraDanhSach } from '@/core/nhap-danh-sach';
import { docTienTrieu } from '@/core/so';
import { bayGio } from '@/core/thoi-gian';
import { daQuaHan } from '@/core/viec';
import { ghiNhatKy } from './audit-service';
import type { DanhMucService } from './danh-muc-service';
import { giaoDich } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { chupHeThong } from './nhap-danh-sach-service';
import type { SoLieuNenService } from './so-lieu-nen-service';
import type { TepService } from './tep-service';
import type { ViecService } from './viec-service';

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

const ngay = z.iso.date().nullable();
const viecMau = z.array(
  z.strictObject({
    donVi: z.string(),
    maViec: z.string(),
    buoc: z.enum(['CHUA_LAM', 'DANG_LAM', 'GUI_HOAN_THANH', 'GUI_KHONG_PHAT_SINH', 'HOAN_THANH', 'KHONG_PHAT_SINH', 'TRA_LAI']),
    ngayXongThucTe: ngay,
    lyDoCham: z.string().nullable(),
    ngayDuKienSauNgay: z.int().min(0).max(3650).nullable(),
    lyDoKhongPhatSinh: z.string().nullable(),
    yKienTraLai: z.string().nullable(),
    minhChung: z.array(
      z.discriminatedUnion('loai', [
        z.strictObject({
          loai: z.literal('VAN_BAN'),
          soVanBan: z.string(),
          ngayVanBan: z.iso.date(),
          trichYeu: z.string().nullable(),
          kemTepMinhHoa: z.boolean(),
        }),
        // Hai loại này không có trường nào được dùng; tệp mẫu có thể ghi sẵn các trường trống.
        z.object({ loai: z.literal('TEP') }),
        z.object({ loai: z.literal('VAN_BAN_MAT') }),
      ]),
    ),
  }),
);
type ViecMau = z.infer<typeof viecMau>[number];
const soLieuNenMau = z.array(
  z.strictObject({
    donVi: z.string(),
    buoc: z.enum(['NHAP', 'GUI', 'XAC_NHAN', 'TRA_LAI']),
    conPhaiThuHoiTrieu: z.number().nullable(),
    donTon: z.number().nullable(),
    yKienTraLai: z.string().nullable(),
  }),
);
type SoLieuNenMau = z.infer<typeof soLieuNenMau>[number];

export interface VaoNapMau {
  donVi: unknown;
  taiKhoanBan: unknown;
  /** Nội dung `viec-mau.json`; không có thì không nạp việc. */
  viec?: unknown;
  /** Nội dung `so-lieu-nen-mau.json`; không có thì không nạp số liệu nền. */
  soLieuNen?: unknown;
  /** Nội dung `tep-minh-hoa.pdf`; bắt buộc khi có minh chứng kèm tệp. */
  tepMinhHoa?: Buffer;
}

export interface KetQuaNapMau {
  soDonViDaTao: number;
  soTaiKhoanDaTao: number;
  /** Số việc và số liệu nền nạp trong lần này. */
  soViecDaNap: number;
  soSoLieuNenDaNap: number;
  /** Đã có từ lần nạp trước, giữ nguyên (mật khẩu cũng giữ nguyên). */
  soDaCo: number;
  /** Để script in ra màn hình một lần. Không ghi vào tệp hay log. */
  taiKhoanThu: { tenHienThi: string; tenDangNhap: string; matKhauTam: string }[];
}

interface DichVuCan {
  danhMuc: DanhMucService;
  viec: ViecService;
  soLieuNen: SoLieuNenService;
  tep: TepService;
}
type NguoiDonVi = NguoiThucHien & { donViId: number };

function docTep<T>(khuon: z.ZodType<T>, vao: unknown, truong: string, ten: string): T {
  const k = khuon.safeParse(vao);
  if (k.success) return k.data;
  const o = k.error.issues[0]?.path;
  const cho = typeof o?.[0] === 'number' ? ` ở phần tử thứ ${o[0] + 1}${o.length > 1 ? `, trường ${o.slice(1).join('.')}` : ''}` : '';
  throw fieldError(truong, `Tệp ${ten} sai cấu trúc${cho}.`);
}

/** Lỗi nghiệp vụ khi nạp một phần tử: nói rõ phần tử nào trong tệp nào. */
async function voiPhanTu<T>(tenTep: string, thuTu: number, moTa: string, viec: () => Promise<T>): Promise<T> {
  try {
    return await viec();
  } catch (e) {
    if (!isAppError(e)) throw e;
    throw new AppError('VALIDATION_ERROR', `Phần tử thứ ${thuTu + 1} của ${tenTep} (${moTa}): ${e.message}`);
  }
}

export function taoDuLieuMauService(db: Db, { danhMuc, viec, soLieuNen, tep }: DichVuCan) {
  async function tinhTrang(): Promise<TinhTrangDuLieuMau> {
    const [soDonVi, soTaiKhoan] = await Promise.all([
      db.donVi.count({ where: { laMau: true } }),
      db.taiKhoan.count({ where: { laMau: true } }),
    ]);
    return { coDuLieuMau: soDonVi + soTaiKhoan > 0, soDonVi, soTaiKhoan };
  }

  /** Cho `GET /api/he-thong/trang-thai`. */
  const coDuLieuMau = async (): Promise<boolean> => (await tinhTrang()).coDuLieuMau;

  // ---------- Đơn vị và tài khoản ----------

  async function napTaiKhoan(
    vao: VaoNapMau,
    tuyChon: { vanNap?: boolean },
  ): Promise<Omit<KetQuaNapMau, 'soViecDaNap' | 'soSoLieuNenDaNap'> & { tenDangNhapMoi: string[] }> {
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
        tenDangNhapMoi: [...seTao, ...banMoi].map((t) => t.tenDangNhap),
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

  // ---------- Việc và số liệu nền ----------

  /** Tài khoản mẫu dưới dạng người thao tác: đơn vị theo tên, và một cán bộ Thẩm định. */
  async function docNguoiMau(): Promise<{ theoDonVi: Map<string, NguoiDonVi>; thamDinh: NguoiThucHien | null }> {
    const ds = await db.taiKhoan.findMany({
      where: { laMau: true },
      select: { id: true, tenDangNhap: true, quyen: true, donViId: true, donVi: { select: { ten: true } } },
      orderBy: { id: 'asc' },
    });
    const nguoi = (t: (typeof ds)[number]): NguoiThucHien => ({
      taiKhoanId: t.id,
      tenDangNhap: t.tenDangNhap,
      quyen: t.quyen,
      donViId: t.donViId,
      ip: null,
    });
    const thamDinh = ds.find((t) => t.quyen === 'THAM_DINH');
    return {
      theoDonVi: new Map(ds.flatMap((t) => (t.donVi && t.donViId ? [[t.donVi.ten, { ...nguoi(t), donViId: t.donViId }]] : []))),
      thamDinh: thamDinh ? nguoi(thamDinh) : null,
    };
  }

  function doiHoiThamDinh(t: NguoiThucHien | null): NguoiThucHien {
    if (!t) throw invalidState('Không có tài khoản mẫu quyền Thẩm định để xác nhận.');
    return t;
  }

  /** Một phần tử của viec-mau.json, đi đúng các bước như người dùng thật. */
  async function napMotViec(
    v: ViecMau,
    nhiemVu: NhiemVu | undefined,
    donVi: NguoiDonVi | undefined,
    thamDinh: NguoiThucHien | null,
    tepMinhHoa: Buffer | undefined,
  ): Promise<void> {
    if (!donVi) throw invalidState('Không có đơn vị mẫu này.');
    if (!nhiemVu) throw invalidState('Đơn vị này không có việc có thời hạn mang mã này.');
    const id = nhiemVu.id;
    // Mỗi minh chứng một bản chép riêng trong kho tệp.
    const guiTep = () => {
      if (!tepMinhHoa) throw invalidState('Thiếu tệp minh họa tep-minh-hoa.pdf.');
      return { luong: Readable.from([tepMinhHoa]), tenTep: 'tep-minh-hoa.pdf' };
    };
    let ht: ViecChiTiet = await viec.motCuaToi(id, donVi);
    for (const m of v.minhChung) {
      if (m.loai === 'TEP') ht = await viec.themTep(id, guiTep(), donVi);
      else if (m.loai === 'VAN_BAN_MAT') ht = await viec.themMinhChung(id, { loai: m.loai }, donVi);
      else {
        const { kemTepMinhHoa, ...vanBan } = m;
        ht = await viec.themMinhChung(id, vanBan, donVi);
        if (kemTepMinhHoa) ht = await viec.ganTep(ht.minhChung.at(-1)!.id, guiTep(), donVi);
      }
    }

    // Lý do chậm và ngày dự kiến ghi sẵn trong tệp chỉ dùng khi việc đã qua hạn vào hôm nạp.
    const luu = (trangThai: 'CHUA_LAM' | 'DANG_LAM'): Promise<ViecChiTiet> =>
      viec.luuTinhTrang(
        id,
        {
          phienBan: ht.phienBan,
          trangThai,
          lyDoCham: ht.daQuaHan ? v.lyDoCham : null,
          ngayDuKien: ht.daQuaHan && v.ngayDuKienSauNgay !== null ? congNgay(homNay(), v.ngayDuKienSauNgay) : null,
        },
        donVi,
      );
    if (v.buoc === 'CHUA_LAM' || v.buoc === 'DANG_LAM') {
      await luu(v.buoc);
      return;
    }
    if (v.buoc === 'GUI_KHONG_PHAT_SINH' || v.buoc === 'KHONG_PHAT_SINH') {
      const lyDoKhongPhatSinh = v.lyDoKhongPhatSinh ?? '';
      ht = await viec.gui(id, { phienBan: ht.phienBan, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh }, donVi);
    } else {
      const ngayXongThucTe = v.ngayXongThucTe ?? '';
      const lyDoCham = daQuaHan(nhiemVu.hanNgay, ngayXongThucTe) ? v.lyDoCham : null;
      ht = await viec.gui(id, { phienBan: ht.phienBan, deNghi: 'HOAN_THANH', ngayXongThucTe, lyDoCham }, donVi);
    }
    if (v.buoc === 'HOAN_THANH' || v.buoc === 'KHONG_PHAT_SINH') {
      const vao = { phienBan: ht.phienBan, daNhanBanMat: true, camKetKhacNguoiNhap: true };
      await viec.xacNhan(ht.id!, vao, doiHoiThamDinh(thamDinh));
    } else if (v.buoc === 'TRA_LAI') {
      ht = await viec.traLai(ht.id!, { phienBan: ht.phienBan, yKien: v.yKienTraLai ?? '' }, doiHoiThamDinh(thamDinh));
      if (ht.daQuaHan && v.ngayDuKienSauNgay !== null) await luu('DANG_LAM');
    }
  }

  async function napMotSoLieuNen(
    s: SoLieuNenMau,
    donVi: NguoiDonVi | undefined,
    thamDinh: NguoiThucHien | null,
  ): Promise<void> {
    if (!donVi) throw invalidState('Không có đơn vị mẫu này.');
    // Đi qua đúng bộ đọc số của người dùng, khỏi nhân số thập phân.
    const tien = docTienTrieu(s.conPhaiThuHoiTrieu === null ? '' : String(s.conPhaiThuHoiTrieu).replace('.', ','));
    if (!tien.ok) throw invalidState(tien.thongBao);
    let ht = await soLieuNen.luu({ phienBan: 0, conPhaiThuHoiNghin: tien.giaTri, donTon: s.donTon }, donVi);
    if (s.buoc === 'NHAP') return;
    ht = await soLieuNen.gui({ phienBan: ht.phienBan }, donVi);
    if (s.buoc === 'XAC_NHAN') {
      await soLieuNen.xacNhan(ht.id!, { phienBan: ht.phienBan, camKetKhacNguoiNhap: true }, doiHoiThamDinh(thamDinh));
    } else if (s.buoc === 'TRA_LAI') {
      await soLieuNen.traLai(ht.id!, { phienBan: ht.phienBan, yKien: s.yKienTraLai ?? '' }, doiHoiThamDinh(thamDinh));
    }
  }

  /** Xóa việc, minh chứng, dòng `Tep`, số liệu nền của các đơn vị. Trả mã lưu các tệp phải xóa trên đĩa sau giao dịch. */
  async function xoaPhanKhai(tx: Tx, donViIds: number[], phan: { viec: boolean; soLieuNen: boolean }): Promise<string[]> {
    const donViId = { in: donViIds };
    if (phan.soLieuNen) await tx.soLieuNen.deleteMany({ where: { donViId } });
    if (!phan.viec) return [];
    const maLuu = (await tx.tep.findMany({ where: { donViId }, select: { maLuu: true } })).map((t) => t.maLuu);
    await tx.minhChung.deleteMany({ where: { viecDonVi: { donViId } } });
    await tx.tep.deleteMany({ where: { donViId } });
    await tx.viecDonVi.deleteMany({ where: { donViId } });
    return maLuu;
  }

  /** Phiên, bản nháp (xóa theo tài khoản), tài khoản, đơn vị. Chạy sau xoaPhanKhai(). */
  async function xoaTaiKhoanVaDonVi(tx: Tx, taiKhoanIds: number[], donViIds: number[]) {
    await thuHoiPhien(tx, taiKhoanIds);
    const taiKhoan = await tx.taiKhoan.deleteMany({ where: { id: { in: taiKhoanIds } } });
    // Đơn vị mẫu mà còn gắn tài khoản thật (không có luồng nào tạo ra) thì khóa ngoại chặn và hủy cả giao dịch.
    const donVi = await tx.donVi.deleteMany({ where: { id: { in: donViIds } } });
    return { soDonViDaXoa: donVi.count, soTaiKhoanDaXoa: taiKhoan.count };
  }

  /**
   * Nạp từ các tệp đã đọc trong `mocks/`. Chạy lại không tạo trùng: đơn vị đã có việc (hoặc số liệu nền) thì bỏ qua
   * phần đó của đơn vị. Đã có đơn vị thật mà không có `vanNap` → INVALID_STATE.
   * Một phần tử sai thì hủy MỌI thứ lần này đã tạo, kể cả tài khoản: mật khẩu tạm chỉ in khi nạp xong.
   */
  async function nap(vao: VaoNapMau, tuyChon: { vanNap?: boolean } = {}): Promise<KetQuaNapMau> {
    const dsViec = docTep(viecMau, vao.viec ?? [], 'viec', 'viec-mau.json');
    const dsNen = docTep(soLieuNenMau, vao.soLieuNen ?? [], 'soLieuNen', 'so-lieu-nen-mau.json');
    const { tenDangNhapMoi, ...ketTaiKhoan } = await napTaiKhoan(vao, tuyChon);
    if (dsViec.length + dsNen.length === 0) return { ...ketTaiKhoan, soViecDaNap: 0, soSoLieuNenDaNap: 0 };

    const daCo = {
      viec: new Set((await db.viecDonVi.findMany({ select: { donViId: true }, distinct: ['donViId'] })).map((v) => v.donViId)),
      nen: new Set((await db.soLieuNen.findMany({ select: { donViId: true } })).map((v) => v.donViId)),
    };
    const { theoDonVi, thamDinh } = await docNguoiMau();
    const can = <T extends { donVi: string }>(ds: T[], boQua: Set<number>): { x: T; i: number }[] =>
      ds.map((x, i) => ({ x, i })).filter(({ x }) => !boQua.has(theoDonVi.get(x.donVi)?.donViId ?? -1));
    const [viecNap, nenNap] = [can(dsViec, daCo.viec), can(dsNen, daCo.nen)];
    try {
      await danhMuc.khoiTao();
      const viecTheoDonVi = new Map<number, Map<string, NhiemVu>>();
      const timNhiemVu = async (donVi: NguoiDonVi | undefined, ma: string): Promise<NhiemVu | undefined> => {
        if (!donVi) return undefined;
        let co = viecTheoDonVi.get(donVi.donViId);
        if (!co) {
          co = new Map((await viec.cuaToi(donVi)).coThoiHan.map((v) => [v.nhiemVu.ma, v.nhiemVu]));
          viecTheoDonVi.set(donVi.donViId, co);
        }
        return co.get(ma);
      };
      for (const { x, i } of viecNap) {
        await voiPhanTu('viec-mau.json', i, `${x.donVi}, ${x.maViec}`, async () => {
          const donVi = theoDonVi.get(x.donVi);
          await napMotViec(x, await timNhiemVu(donVi, x.maViec), donVi, thamDinh, vao.tepMinhHoa);
        });
      }
      for (const { x, i } of nenNap) {
        await voiPhanTu('so-lieu-nen-mau.json', i, x.donVi, () => napMotSoLieuNen(x, theoDonVi.get(x.donVi), thamDinh));
      }
    } catch (e) {
      await huyLanNap(
        [...theoDonVi.values()].map((t) => t.donViId),
        daCo,
        tenDangNhapMoi,
      );
      throw e;
    }
    return { ...ketTaiKhoan, soViecDaNap: viecNap.length, soSoLieuNenDaNap: nenNap.length };
  }

  /** Đưa hệ thống về như trước lần nạp bị lỗi: chỉ xóa phần đơn vị mẫu chưa có trước đó. */
  async function huyLanNap(
    donViMauIds: number[],
    daCo: { viec: Set<number>; nen: Set<number> },
    tenDangNhapMoi: string[],
  ): Promise<void> {
    const maLuu = await giaoDich(db, async (tx) => {
      const chuaCo = (co: Set<number>): number[] => donViMauIds.filter((id) => !co.has(id));
      const ma = await xoaPhanKhai(tx, chuaCo(daCo.viec), { viec: true, soLieuNen: false });
      await xoaPhanKhai(tx, chuaCo(daCo.nen), { viec: false, soLieuNen: true });
      const moi = await tx.taiKhoan.findMany({
        where: { laMau: true, tenDangNhap: { in: tenDangNhapMoi } },
        select: { id: true, donViId: true },
      });
      const ket = await xoaTaiKhoanVaDonVi(
        tx,
        moi.map((t) => t.id),
        moi.flatMap((t) => t.donViId ?? []),
      );
      await ghiNhatKy(tx, { hanhDong: 'du_lieu_mau.xoa', nguoi: null, chiTiet: { nguon: 'may_chu', ...ket } });
      return ma;
    });
    await tep.xoaTrenDia(maLuu);
  }

  /** Xóa đơn vị, tài khoản mẫu và mọi thứ của chúng, kể cả tệp trên đĩa. Không đụng dữ liệu thật, danh mục, kỳ, nhật ký. */
  async function xoa(
    vao: { xacNhan: string },
    nguoi: NguoiThucHien,
  ): Promise<{ soDonViDaXoa: number; soTaiKhoanDaXoa: number }> {
    doiHoiQuyen(nguoi, 'du_lieu_mau.xoa');
    if (vao.xacNhan.trim().toUpperCase() !== CUM_XAC_NHAN_XOA) {
      throw fieldError('xacNhan', `Cụm từ xác nhận chưa đúng. Gõ lại đúng cụm: ${CUM_XAC_NHAN_XOA}`);
    }
    const { ket, maLuu } = await giaoDich(db, async (tx) => {
      const chon = { where: { laMau: true }, select: { id: true } } as const;
      const taiKhoanIds = (await tx.taiKhoan.findMany(chon)).map((t) => t.id);
      const donViIds = (await tx.donVi.findMany(chon)).map((d) => d.id);
      const maLuu = await xoaPhanKhai(tx, donViIds, { viec: true, soLieuNen: true });
      const ket = await xoaTaiKhoanVaDonVi(tx, taiKhoanIds, donViIds);
      await ghiNhatKy(tx, { hanhDong: 'du_lieu_mau.xoa', nguoi, chiTiet: ket });
      return { ket, maLuu };
    });
    await tep.xoaTrenDia(maLuu);
    return ket;
  }

  return { tinhTrang, coDuLieuMau, nap, xoa };
}
export type DuLieuMauService = ReturnType<typeof taoDuLieuMauService>;
