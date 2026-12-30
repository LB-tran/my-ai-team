// Dữ liệu mẫu cho bản dùng thử (ARCHITECTURE.md mục 6.8, 11, 17.3.13, 18.3.7, 18.10, 18.15, 19.9).
import { Readable } from 'node:stream';
import { z } from 'zod';
import { sinhVaBam, taoDonViKemTaiKhoan } from '@/auth/account-service';
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { thuHoiPhien } from '@/auth/session';
import { khoaNhapTaiSan } from '@/core/ban-nhap';
import { MAU_TEN_DANG_NHAP, chuanHoaTen } from '@/core/chuan-hoa';
import { AppError, conflict, fieldError, invalidState, isAppError, validationError } from '@/core/errors';
import { CAC_LOAI_TAI_SAN, CAC_PHUONG_AN } from '@/core/kieu';
import type { Ngay, NhiemVu, TaiSanChiTiet, TinhTrangDuLieuMau, TrangThaiHeThong, ViecChiTiet } from '@/core/kieu';
import { congNgay, homNay, laNgay, ngayCua } from '@/core/ngay';
import { tenKy } from '@/core/nhan';
import { kiemTraDanhSach } from '@/core/nhap-danh-sach';
import { docTienTrieu } from '@/core/so';
import { GIO, NGAY, dauNgayVN, gioThat } from '@/core/thoi-gian';
import { daQuaHan } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { napDuLieuGocDot3 } from '@/models/du-lieu-goc';
import { ghiNhatKy } from './audit-service';
import type { BaoCaoService } from './bao-cao-service';
import type { DanhMucService } from './danh-muc-service';
import type { DongHoService } from './dong-ho-service';
import { giaoDich } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { chuyenKy } from './ky-service';
import { chupHeThong } from './nhap-danh-sach-service';
import type { SoLieuNenService } from './so-lieu-nen-service';
import type { TaiSanService } from './tai-san-service';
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

const luc = z.iso.datetime({ offset: true }).transform((s) => new Date(s));
const chuTuDo = z.string().nullable().default(null);
const baoCaoMau = z.strictObject({
  ghiChu: z.string().optional(),
  ngayGiaLap: z.string().refine(laNgay),
  ky: z.array(
    z.strictObject({
      nam: z.int(),
      quy: z.int(),
      trangThai: z.enum(['CHUA_MO', 'DANG_MO', 'DA_KHOA']),
      hanNop: z.string().refine(laNgay),
    }),
  ),
  baoCao: z.array(
    z
      .strictObject({
        donVi: z.string(),
        nam: z.int(),
        quy: z.int(),
        trangThai: z.enum(['NHAP', 'DA_GUI', 'TRA_LAI', 'DA_XAC_NHAN']),
        soLieu: z.record(z.string(), z.number().nullable()),
        lyDoTrong: z.record(z.string(), z.string()),
        ketQuaViec: z.record(z.string(), z.string()),
        soBaoCao: chuTuDo,
        ngayKy: chuTuDo,
        khoKhan: chuTuDo,
        deXuat: chuTuDo,
        nguoiLap: z.strictObject({ hoTen: z.string(), sdt: z.string() }).nullable().default(null),
        tep: z.enum(['tep-minh-hoa.pdf', 'tep-minh-hoa-2.pdf']).nullable().default(null),
        guiLuc: luc.optional(),
        xacNhanLuc: luc.optional(),
        xacNhanBoi: z.string().optional(),
        traLaiLuc: luc.optional(),
        traLaiBoi: z.string().optional(),
        yKienTraLai: z.string().optional(),
      })
      // Thiếu giờ của một bước thì không biết đặt đồng hồ vào đâu.
      .refine((b) => b.trangThai === 'NHAP' || b.guiLuc !== undefined)
      .refine((b) => b.trangThai !== 'DA_XAC_NHAN' || b.xacNhanLuc !== undefined)
      .refine((b) => b.trangThai !== 'TRA_LAI' || b.traLaiLuc !== undefined),
  ),
});
type BaoCaoMau = z.infer<typeof baoCaoMau>['baoCao'][number];

const ngayMau = z.string().refine(laNgay);
const taiSanMau = z.strictObject({
  ghiChu: z.string().optional(),
  ngayGiaLap: ngayMau,
  muc: z.array(
    z.strictObject({
      donVi: z.string(),
      loai: z.enum(CAC_LOAI_TAI_SAN),
      ten: z.string(),
      /** Tên các xã, phường mẫu. */
      diaBan: z.array(z.string()),
      hienTrang: z.string(),
      phuongAn: z.enum(CAC_PHUONG_AN),
      phuongAnKhac: z.string().nullable(),
      hanXuLy: ngayMau.nullable(),
      ngayXuLyXong: ngayMau.nullable(),
      minhChung: z.array(
        z.discriminatedUnion('loai', [
          z.strictObject({ loai: z.literal('VAN_BAN'), soVanBan: z.string(), ngayVanBan: ngayMau, trichYeu: z.string().nullable() }),
          z.strictObject({ loai: z.literal('TEP'), tep: z.literal('tep-minh-hoa.pdf') }),
          z.strictObject({ loai: z.literal('VAN_BAN_MAT') }),
        ]),
      ),
      daBo: z.strictObject({ lyDo: z.string() }).nullable(),
    }),
  ),
  khongCo: z.array(z.strictObject({ donVi: z.string(), loai: z.enum(CAC_LOAI_TAI_SAN) })),
});
type TaiSanMau = z.infer<typeof taiSanMau>['muc'][number];

// Các mốc trước báo cáo quý I/2027 (mục 18.3.7). Chỉ dùng khi nạp kèm báo cáo quý; nếu không thì mọi bước là "hôm nay".
const MOC_KHAI_VIEC = new Date('2027-03-02T09:00:00+07:00');
const MOC_KHAI_TAI_SAN = new Date('2027-03-03T09:00:00+07:00');
const MOC_GUI_NEN = new Date('2027-03-05T09:00:00+07:00');
const MOC_XAC_NHAN_NEN = new Date('2027-03-10T09:00:00+07:00');

/** Dòng CauHinh ghi các kỳ do phần nạp mẫu mở, để khi xóa dữ liệu mẫu trả đúng các kỳ đó về "chưa mở". */
const KHOA_KY_DA_MO = 'du_lieu_mau.ky_da_mo';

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

export interface VaoBaoCaoMau {
  /** Nội dung `bao-cao-mau.json`; không có thì không nạp báo cáo quý và mọi bước lấy giờ hiện tại. */
  baoCao?: unknown;
  /** Nội dung `tep-minh-hoa-2.pdf`: tệp báo cáo quý II. */
  tepMinhHoa2?: Buffer;
}

export interface VaoTaiSanMau {
  /** Nội dung `tai-san-mau.json`; không có thì không nạp dự án, nhà đất. Các bước đi theo giờ giả lập như báo cáo quý. */
  taiSan?: unknown;
}

export interface KetQuaNapMau {
  soDonViDaTao: number;
  soTaiKhoanDaTao: number;
  /** Số việc và số liệu nền nạp trong lần này. */
  soViecDaNap: number;
  soSoLieuNenDaNap: number;
  soBaoCaoDaNap: number;
  /** Số dự án, nhà đất nạp trong lần này, kể cả mục đã bỏ. */
  soMucTaiSanDaNap: number;
  /** Ngày phải đặt ở NGAY_GIA_LAP để xem đúng dữ liệu vừa nạp; null khi đã đặt đúng hoặc không cần. */
  canDatNgayGiaLap: Ngay | null;
  /** Đã có từ lần nạp trước, giữ nguyên (mật khẩu cũng giữ nguyên). */
  soDaCo: number;
  /** Để script in ra màn hình một lần. Không ghi vào tệp hay log. */
  taiKhoanThu: { tenHienThi: string; tenDangNhap: string; matKhauTam: string }[];
}

interface DichVuCan {
  danhMuc: DanhMucService;
  viec: ViecService;
  soLieuNen: SoLieuNenService;
  baoCao: BaoCaoService;
  taiSan: TaiSanService;
  tep: TepService;
  dongHo: DongHoService;
}
type NguoiDonVi = NguoiThucHien & { donViId: number };
/** id các đơn vị đã có từng phần trước lần nạp này. */
type DaCoTruoc = Record<'viec' | 'soLieuNen' | 'baoCao' | 'taiSan', Set<number>>;

function docTep<T>(khuon: z.ZodType<T>, vao: unknown, truong: string, ten: string): T {
  const k = khuon.safeParse(vao);
  if (k.success) return k.data;
  const o = k.error.issues[0]?.path;
  const cho = typeof o?.[0] === 'number' ? ` ở phần tử thứ ${o[0] + 1}${o.length > 1 ? `, trường ${o.slice(1).join('.')}` : ''}` : '';
  throw fieldError(truong, `Tệp ${ten} sai cấu trúc${cho}.`);
}

const CON_MAU_CU = 'Đang có dữ liệu mẫu cũ. Vào Quản trị, mục Dữ liệu mẫu, bấm Xóa toàn bộ dữ liệu mẫu rồi nạp lại.';

/** Lỗi nghiệp vụ khi nạp một phần tử: nói rõ phần tử nào trong tệp nào. */
async function voiPhanTu<T>(tenTep: string, thuTu: number, moTa: string, viec: () => Promise<T>): Promise<T> {
  try {
    return await viec();
  } catch (e) {
    if (!isAppError(e)) throw e;
    throw new AppError('VALIDATION_ERROR', `Phần tử thứ ${thuTu + 1} của ${tenTep} (${moTa}): ${e.message}`);
  }
}

export function taoDuLieuMauService(db: Db, { danhMuc, viec, soLieuNen, baoCao, taiSan, tep, dongHo }: DichVuCan) {
  async function tinhTrang(): Promise<TinhTrangDuLieuMau> {
    const [soDonVi, soTaiKhoan] = await Promise.all([
      db.donVi.count({ where: { laMau: true } }),
      db.taiKhoan.count({ where: { laMau: true } }),
    ]);
    return { coDuLieuMau: soDonVi + soTaiKhoan > 0, soDonVi, soTaiKhoan };
  }

  const coDuLieuMau = async (): Promise<boolean> => (await tinhTrang()).coDuLieuMau;

  /**
   * Cho `GET /api/he-thong/trang-thai`. Đồng thời chỉnh ngày giả lập: lệnh nạp dữ liệu mẫu chạy ở tiến trình khác, máy
   * chủ đang bật chỉ biết khi đọc CSDL.
   */
  async function trangThai(): Promise<TrangThaiHeThong> {
    const co = await coDuLieuMau();
    dongHo.dongBo(co);
    return { coDuLieuMau: co, ngayGiaLap: dongHo.ngayGiaLap() };
  }

  // ---------- Đơn vị và tài khoản ----------

  async function napTaiKhoan(
    vao: VaoNapMau,
    tuyChon: { vanNap?: boolean },
  ): Promise<Pick<KetQuaNapMau, 'soDonViDaTao' | 'soTaiKhoanDaTao' | 'soDaCo' | 'taiKhoanThu'> & { tenDangNhapMoi: string[] }> {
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

      const luc = gioThat();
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

  /** Tài khoản mẫu dưới dạng người thao tác: đơn vị theo tên, và các cán bộ Thẩm định. */
  async function docNguoiMau(): Promise<{
    theoDonVi: Map<string, NguoiDonVi>;
    thamDinh: NguoiThucHien | null;
    theoTen: Map<string, NguoiThucHien>;
  }> {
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
      theoTen: new Map(ds.filter((t) => t.quyen === 'THAM_DINH').map((t) => [t.tenDangNhap, nguoi(t)])),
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
    /** Ngày xem dữ liệu: ngày dự kiến hoàn thành tính từ đây. */
    ngayXem: Ngay,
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
          ngayDuKien: ht.daQuaHan && v.ngayDuKienSauNgay !== null ? congNgay(ngayXem, v.ngayDuKienSauNgay) : null,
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
    toiMoc: (luc: Date) => void,
  ): Promise<void> {
    if (!donVi) throw invalidState('Không có đơn vị mẫu này.');
    toiMoc(MOC_GUI_NEN);
    // Đi qua đúng bộ đọc số của người dùng, khỏi nhân số thập phân.
    const tien = docTienTrieu(s.conPhaiThuHoiTrieu === null ? '' : String(s.conPhaiThuHoiTrieu).replace('.', ','));
    if (!tien.ok) throw invalidState(tien.thongBao);
    let ht = await soLieuNen.luu({ phienBan: 0, conPhaiThuHoiNghin: tien.giaTri, donTon: s.donTon }, donVi);
    if (s.buoc === 'NHAP') return;
    ht = await soLieuNen.gui({ phienBan: ht.phienBan }, donVi);
    toiMoc(MOC_XAC_NHAN_NEN);
    if (s.buoc === 'XAC_NHAN') {
      await soLieuNen.xacNhan(ht.id!, { phienBan: ht.phienBan, camKetKhacNguoiNhap: true }, doiHoiThamDinh(thamDinh));
    } else if (s.buoc === 'TRA_LAI') {
      await soLieuNen.traLai(ht.id!, { phienBan: ht.phienBan, yKien: s.yKienTraLai ?? '' }, doiHoiThamDinh(thamDinh));
    }
  }

  /** Một phần tử của bao-cao-mau.json, mỗi bước ở đúng giờ ghi trong tệp. */
  async function napMotBaoCao(
    b: BaoCaoMau,
    kyId: number,
    donVi: NguoiDonVi | undefined,
    thamDinh: ReadonlyMap<string, NguoiThucHien>,
    tepBaoCao: Readonly<Record<string, Buffer | undefined>>,
    ngayGiaLap: Ngay,
  ): Promise<void> {
    if (!donVi) throw invalidState('Không có đơn vị mẫu này.');
    const nguoiCuaBan = (ten: string | undefined): NguoiThucHien => {
      const t = ten === undefined ? undefined : thamDinh.get(ten);
      if (!t) throw invalidState(`Không có tài khoản mẫu quyền Thẩm định ${ten ?? ''}.`);
      return t;
    };
    // Nhập trước khi gửi một giờ; bản nháp thì nhập vào sáng ngày giả lập.
    dongHo.toiMoc(b.guiLuc ? new Date(b.guiLuc.getTime() - GIO) : new Date(dauNgayVN(ngayGiaLap)!.getTime() + 8 * GIO));
    let ht = await baoCao.cuaToi(kyId, donVi);
    const viecTheoMa = new Map(ht.ketQuaViec.map((k) => [k.nhiemVu.ma, k.nhiemVu.id]));
    ht = await baoCao.luu(
      kyId,
      {
        phienBan: ht.phienBan,
        soLieu: Object.entries(b.soLieu).map(([ma, giaTri]) => ({
          ma,
          giaTri,
          chuaCoSoLieu: giaTri === null,
          lyDoTrong: b.lyDoTrong[ma] ?? null,
        })),
        ketQuaViec: Object.entries(b.ketQuaViec).map(([ma, noiDung]) => {
          const nhiemVuId = viecTheoMa.get(ma);
          if (nhiemVuId === undefined) throw invalidState(`Đơn vị này không có việc thường xuyên mang mã ${ma}.`);
          return { nhiemVuId, noiDung };
        }),
        soBaoCao: b.soBaoCao,
        ngayKy: b.ngayKy,
        khoKhan: b.khoKhan,
        deXuat: b.deXuat,
        nguoiLapHoTen: b.nguoiLap?.hoTen ?? null,
        nguoiLapSdt: b.nguoiLap?.sdt ?? null,
      },
      donVi,
    );
    if (b.tep !== null) {
      const noiDung = tepBaoCao[b.tep];
      if (!noiDung) throw invalidState(`Thiếu tệp minh họa ${b.tep}.`);
      ht = await baoCao.ganTep(kyId, { luong: Readable.from([noiDung]), tenTep: b.tep, phienBan: ht.phienBan }, donVi);
    }
    if (b.trangThai === 'NHAP') return;
    dongHo.toiMoc(b.guiLuc!);
    ht = await baoCao.gui(kyId, { phienBan: ht.phienBan }, donVi).catch((e: unknown) => {
      // Nói rõ còn vướng gì, không chỉ "chưa đủ điều kiện gửi".
      const loi = isAppError(e) && e.code === 'KIEM_TRA_KHONG_DAT' ? (e.details as { loi: { thongBao: string }[] }).loi : [];
      throw loi.length > 0 ? invalidState(`${(e as Error).message} ${loi.map((l) => l.thongBao).join(' ')}`) : e;
    });
    if (b.trangThai === 'DA_XAC_NHAN') {
      dongHo.toiMoc(b.xacNhanLuc!);
      await baoCao.xacNhan(ht.id!, { phienBan: ht.phienBan, camKetKhacNguoiNhap: true }, nguoiCuaBan(b.xacNhanBoi));
    } else if (b.trangThai === 'TRA_LAI') {
      dongHo.toiMoc(b.traLaiLuc!);
      await baoCao.traLai(ht.id!, { phienBan: ht.phienBan, yKien: b.yKienTraLai ?? '' }, nguoiCuaBan(b.traLaiBoi));
    }
  }

  // ---------- Dự án, nhà đất ----------

  /** Ở mốc khai: mọi mục vào danh mục khi chưa xử lý xong, để số liệu nền gửi sau đó có đủ phần 2. */
  async function taoMucMau(m: TaiSanMau, donVi: NguoiDonVi | undefined, xaTheoTen: ReadonlyMap<string, number>): Promise<TaiSanChiTiet> {
    if (!donVi) throw invalidState('Không có đơn vị mẫu này.');
    const diaBanIds = m.diaBan.map((ten) => {
      const id = xaTheoTen.get(chuanHoaTen(ten));
      if (id === undefined) throw invalidState(`Không có xã, phường mẫu tên ${ten}.`);
      return id;
    });
    const { loai, ten, hienTrang, phuongAn, phuongAnKhac, hanXuLy } = m;
    return (await taiSan.tao({ loai, ten, hienTrang, phuongAn, phuongAnKhac, hanXuLy, diaBanIds }, donVi)).muc;
  }

  /** Các bước sau khi khai: minh chứng, ngày xử lý xong, bỏ. Đồng hồ đã ở mốc của mục. */
  async function hoanTatMucMau(m: TaiSanMau, id: number, donVi: NguoiDonVi, tepMinhHoa: Buffer | undefined): Promise<void> {
    let ht = await taiSan.motCuaToi(id, donVi);
    for (const c of m.minhChung) {
      if (c.loai === 'TEP') {
        if (!tepMinhHoa) throw invalidState('Thiếu tệp minh họa tep-minh-hoa.pdf.');
        ht = await taiSan.themTep(id, { luong: Readable.from([tepMinhHoa]), tenTep: 'tep-minh-hoa.pdf' }, donVi);
      } else ht = await taiSan.themMinhChung(id, c, donVi);
    }
    if (m.ngayXuLyXong !== null) {
      ht = (await taiSan.sua(id, { ...ht, ngayXuLyXong: m.ngayXuLyXong }, donVi)).muc;
    }
    if (m.daBo) await taiSan.bo(id, { phienBan: ht.phienBan, lyDo: m.daBo.lyDo }, donVi);
  }

  /** Bước cuối của mục xảy ra vào ngày xử lý xong hoặc ngày của văn bản mới nhất; null khi mục chỉ có bước khai. */
  function mocHoanTat(m: TaiSanMau): Date | null {
    if (m.minhChung.length === 0 && m.ngayXuLyXong === null && m.daBo === null) return null;
    const cacNgay = [m.ngayXuLyXong, ...m.minhChung.map((c) => (c.loai === 'VAN_BAN' ? c.ngayVanBan : null))];
    const gio = cacNgay.map((n) => (n === null ? 0 : dauNgayVN(n)!.getTime() + 9 * GIO));
    return new Date(Math.max(MOC_KHAI_TAI_SAN.getTime() + GIO, ...gio));
  }

  // ---------- Kỳ do phần nạp mẫu mở ----------

  async function docKyDaMo(tx: Tx): Promise<number[]> {
    const d = await tx.cauHinh.findUnique({ where: { khoa: KHOA_KY_DA_MO } });
    return Array.isArray(d?.giaTri) ? d.giaTri.filter((x): x is number => typeof x === 'number') : [];
  }

  /** Mở kỳ và ghi dấu trong cùng một giao dịch. Kỳ đã mở hoặc đã khóa từ trước thì để nguyên, trả false. */
  async function moKyMau(kyId: number): Promise<boolean> {
    return giaoDich(db, async (tx) => {
      const k = await tx.kyBaoCao.findUniqueOrThrow({ where: { id: kyId } });
      if (k.trangThai !== 'CHUA_MO') return false;
      await chuyenKy(tx, kyId, 'mo', null);
      const giaTri = [...new Set([...(await docKyDaMo(tx)), kyId])];
      await tx.cauHinh.upsert({ where: { khoa: KHOA_KY_DA_MO }, create: { khoa: KHOA_KY_DA_MO, giaTri }, update: { giaTri } });
      return true;
    });
  }

  /**
   * Trả các kỳ do phần nạp mẫu mở về "chưa mở", chạy sau khi đã xóa báo cáo mẫu. Kỳ còn báo cáo của đơn vị thật thì
   * giữ nguyên trạng thái. Kỳ do quản trị tự mở không có trong dấu nên không bị đụng tới.
   */
  async function traKyVe(tx: Tx, chi?: readonly number[]): Promise<number> {
    const daMo = await docKyDaMo(tx);
    const tra = chi ? daMo.filter((id) => chi.includes(id)) : daMo;
    if (tra.length === 0) return 0;
    const { count } = await tx.kyBaoCao.updateMany({
      where: { id: { in: tra }, baoCaoKy: { none: {} } },
      data: { trangThai: 'CHUA_MO', lyDoMoLai: null },
    });
    const con = daMo.filter((id) => !tra.includes(id));
    if (con.length > 0) await tx.cauHinh.update({ where: { khoa: KHOA_KY_DA_MO }, data: { giaTri: con } });
    else await tx.cauHinh.deleteMany({ where: { khoa: KHOA_KY_DA_MO } });
    return count;
  }

  // ---------- Xóa ----------

  /**
   * Xóa phần các đơn vị đã khai: việc kèm minh chứng, số liệu nền, báo cáo quý, dự án và nhà đất, và dòng `Tep` của phần đó.
   * Trả mã lưu các tệp phải xóa trên đĩa sau giao dịch.
   */
  async function xoaPhanKhai(
    tx: Tx,
    donViIds: number[],
    phan: { viec?: boolean; soLieuNen?: boolean; baoCao?: boolean; taiSan?: boolean },
  ): Promise<string[]> {
    const donViId = { in: donViIds };
    const xoaTep = async (where: Prisma.TepWhereInput, goBo: () => Promise<unknown>): Promise<string[]> => {
      const tep = await tx.tep.findMany({ where: { donViId, ...where }, select: { id: true, maLuu: true } });
      await goBo();
      await tx.tep.deleteMany({ where: { id: { in: tep.map((t) => t.id) } } });
      return tep.map((t) => t.maLuu);
    };
    const maLuu: string[] = [];
    if (phan.baoCao) {
      maLuu.push(
        ...(await xoaTep({ baoCaoKy: { isNot: null } }, async () => {
          await tx.soLieu.deleteMany({ where: { baoCaoKy: { donViId } } });
          await tx.ketQuaViec.deleteMany({ where: { baoCaoKy: { donViId } } });
          await tx.baoCaoKy.deleteMany({ where: { donViId } });
        })),
      );
    }
    if (phan.soLieuNen) await tx.soLieuNen.deleteMany({ where: { donViId } });
    if (phan.taiSan) {
      const muc = { donViId };
      // Tài khoản có thể còn lại (hủy một lần nạp dở), nên nháp không tự xóa theo.
      const ids = (await tx.mucTaiSan.findMany({ where: muc, select: { id: true } })).map((m) => m.id);
      await tx.banNhap.deleteMany({ where: { khoa: { in: ids.map(khoaNhapTaiSan) } } });
      maLuu.push(
        ...(await xoaTep({ minhChung: { is: { mucTaiSan: muc } } }, () => tx.minhChung.deleteMany({ where: { mucTaiSan: muc } }))),
      );
      await tx.capGiuRieng.deleteMany({ where: { OR: [{ mucNho: muc }, { mucLon: muc }] } });
      await tx.khaiKhongCo.deleteMany({ where: muc });
      await tx.mucTaiSan.updateMany({ where: { ...muc, gopVaoId: { not: null } }, data: { gopVaoId: null } });
      // Địa bàn và lịch sử tự xóa theo mục.
      await tx.mucTaiSan.deleteMany({ where: muc });
    }
    if (phan.viec) {
      // Mọi tệp còn lại không thuộc báo cáo quý hay dự án, nhà đất, kể cả dòng không gắn vào đâu.
      maLuu.push(
        ...(await xoaTep({ baoCaoKy: { is: null }, NOT: { minhChung: { is: { mucTaiSanId: { not: null } } } } }, () => tx.minhChung.deleteMany({ where: { viecDonVi: { donViId } } }))),
      );
      await tx.viecDonVi.deleteMany({ where: { donViId } });
    }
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
   * Nạp từ các tệp đã đọc trong `mocks/`. Chạy lại không tạo trùng: đơn vị đã có việc (hoặc số liệu nền, báo cáo quý) thì
   * bỏ qua phần đó của đơn vị. Đã có đơn vị thật mà không có `vanNap` → INVALID_STATE.
   * Một phần tử sai thì hủy MỌI thứ lần này đã tạo, kể cả tài khoản: mật khẩu tạm chỉ in khi nạp xong.
   * Có báo cáo quý hoặc dự án, nhà đất thì đồng hồ nghiệp vụ của CẢ tiến trình đi theo giờ trong tệp mẫu suốt lúc nạp: chỉ gọi từ lệnh trên
   * máy chủ, không gọi trong máy chủ đang phục vụ người dùng.
   */
  async function nap(vao: VaoNapMau & VaoBaoCaoMau & VaoTaiSanMau, tuyChon: { vanNap?: boolean } = {}): Promise<KetQuaNapMau> {
    const dsViec = docTep(viecMau, vao.viec ?? [], 'viec', 'viec-mau.json');
    const dsNen = docTep(soLieuNenMau, vao.soLieuNen ?? [], 'soLieuNen', 'so-lieu-nen-mau.json');
    const quy = vao.baoCao === undefined ? null : docTep(baoCaoMau, vao.baoCao, 'baoCao', 'bao-cao-mau.json');
    const ts = vao.taiSan === undefined ? null : docTep(taiSanMau, vao.taiSan, 'taiSan', 'tai-san-mau.json');
    const ngayGiaLap = quy?.ngayGiaLap ?? ts?.ngayGiaLap ?? null;
    const conMauCu = await coDuLieuMau();
    const { tenDangNhapMoi, ...ketTaiKhoan } = await napTaiKhoan(vao, tuyChon);
    const ket: KetQuaNapMau = { ...ketTaiKhoan, soViecDaNap: 0, soSoLieuNenDaNap: 0, soBaoCaoDaNap: 0, soMucTaiSanDaNap: 0, canDatNgayGiaLap: null };
    if (dsViec.length + dsNen.length + (quy?.baoCao.length ?? 0) + (ts ? ts.muc.length + ts.khongCo.length : 0) === 0) return ket;

    const idDonVi = (ds: { donViId: number }[]): Set<number> => new Set(ds.map((v) => v.donViId));
    const daCo: DaCoTruoc = {
      viec: idDonVi(await db.viecDonVi.findMany({ select: { donViId: true }, distinct: ['donViId'] })),
      soLieuNen: idDonVi(await db.soLieuNen.findMany({ select: { donViId: true } })),
      baoCao: idDonVi(await db.baoCaoKy.findMany({ select: { donViId: true }, distinct: ['donViId'] })),
      taiSan: idDonVi([
        ...(await db.mucTaiSan.findMany({ select: { donViId: true }, distinct: ['donViId'] })),
        ...(await db.khaiKhongCo.findMany({ select: { donViId: true } })),
      ]),
    };
    const { theoDonVi, thamDinh, theoTen } = await docNguoiMau();
    const can = <T extends { donVi: string }>(ds: T[], boQua: Set<number>): { x: T; i: number }[] =>
      ds.map((x, i) => ({ x, i })).filter(({ x }) => !boQua.has(theoDonVi.get(x.donVi)?.donViId ?? -1));
    const [viecNap, nenNap, quyNap] = [can(dsViec, daCo.viec), can(dsNen, daCo.soLieuNen), can(quy?.baoCao ?? [], daCo.baoCao)];
    const [mucNap, khongCoNap] = [can(ts?.muc ?? [], daCo.taiSan), can(ts?.khongCo ?? [], daCo.taiSan)];
    const toiMoc = (moc: Date): void => {
      if (ngayGiaLap !== null) dongHo.toiMoc(moc);
    };
    const kyVuaMo: number[] = [];
    try {
      await danhMuc.khoiTao();
      await napDuLieuGocDot3(db);
      const ngayXem = ngayGiaLap ?? homNay();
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
      toiMoc(MOC_KHAI_VIEC);
      for (const { x, i } of viecNap) {
        await voiPhanTu('viec-mau.json', i, `${x.donVi}, ${x.maViec}`, async () => {
          const donVi = theoDonVi.get(x.donVi);
          await napMotViec(x, await timNhiemVu(donVi, x.maViec), donVi, thamDinh, vao.tepMinhHoa, ngayXem);
        });
      }
      const taoXong: { x: TaiSanMau; i: number; id: number; donVi: NguoiDonVi; moc: Date }[] = [];
      const xaTheoTen = new Map(
        (await db.donVi.findMany({ where: { laMau: true, loai: 'XA_PHUONG' }, select: { id: true, ten: true } })).map((d) => [d.ten, d.id]),
      );
      const moTaMuc = (x: TaiSanMau): string => `${x.donVi}, ${x.ten}`;
      toiMoc(MOC_KHAI_TAI_SAN);
      for (const { x, i } of mucNap) {
        await voiPhanTu('tai-san-mau.json', i, moTaMuc(x), async () => {
          const donVi = theoDonVi.get(x.donVi);
          const { id } = await taoMucMau(x, donVi, xaTheoTen);
          const moc = mocHoanTat(x);
          if (moc && ngayCua(moc) > ts!.ngayGiaLap) throw invalidState('Ngày xử lý xong hoặc ngày văn bản sau ngày giả lập của tệp.');
          if (moc) taoXong.push({ x, i, id, donVi: donVi!, moc });
        });
      }
      for (const { x, i } of khongCoNap) {
        await voiPhanTu('tai-san-mau.json, phần khongCo', i, x.donVi, async () => {
          const donVi = theoDonVi.get(x.donVi);
          if (!donVi) throw invalidState('Không có đơn vị mẫu này.');
          await taiSan.datKhongCo({ loai: x.loai, khongCo: true }, donVi);
        });
      }
      for (const { x, i } of nenNap) {
        await voiPhanTu('so-lieu-nen-mau.json', i, x.donVi, () => napMotSoLieuNen(x, theoDonVi.get(x.donVi), thamDinh, toiMoc));
      }

      for (const { x, i, id, donVi, moc } of taoXong.sort((a, b) => a.moc.getTime() - b.moc.getTime())) {
        toiMoc(moc);
        await voiPhanTu('tai-san-mau.json', i, moTaMuc(x), () => hoanTatMucMau(x, id, donVi, vao.tepMinhHoa));
      }

      const tepBaoCao = { 'tep-minh-hoa.pdf': vao.tepMinhHoa, 'tep-minh-hoa-2.pdf': vao.tepMinhHoa2 };
      const cacKy = [...(quy?.ky ?? [])].sort((a, b) => a.nam - b.nam || a.quy - b.quy);
      for (const { x, i } of quyNap) {
        if (cacKy.some((k) => k.nam === x.nam && k.quy === x.quy && k.trangThai !== 'CHUA_MO')) continue;
        throw invalidState(`Phần tử thứ ${i + 1} của bao-cao-mau.json (${x.donVi}): kỳ của báo cáo không có trong danh sách kỳ đã mở của tệp.`);
      }
      // Hết quý trước mới sang quý sau: quý sau chỉ gửi được khi quý trước đã xác nhận.
      for (const k of cacKy) {
        const cua = quyNap.filter(({ x }) => x.nam === k.nam && x.quy === k.quy);
        if (cua.length === 0) continue;
        const ky = await db.kyBaoCao.findUnique({ where: { loai_nam_quy: { loai: 'QUY', nam: k.nam, quy: k.quy } } });
        if (!ky) throw invalidState(`Chưa có kỳ ${tenKy({ ...k, loai: 'QUY', denNgay: '' })} để nạp báo cáo mẫu.`);
        // Đơn vị bắt đầu báo cáo từ hôm sau ngày cuối quý.
        dongHo.toiMoc(new Date(dauNgayVN(ky.denNgay)!.getTime() + NGAY));
        const vuaMo = await moKyMau(ky.id);
        if (vuaMo) kyVuaMo.push(ky.id);
        for (const { x, i } of cua) {
          await voiPhanTu('bao-cao-mau.json', i, `${x.donVi}, ${tenKy(ky)}`, () =>
            napMotBaoCao(x, ky.id, theoDonVi.get(x.donVi), theoTen, tepBaoCao, quy!.ngayGiaLap),
          );
        }
        // Kỳ quản trị đã mở từ trước thì không tự khóa.
        if (vuaMo && k.trangThai === 'DA_KHOA') await giaoDich(db, (tx) => chuyenKy(tx, ky.id, 'khoa', null));
      }
    } catch (e) {
      await huyLanNap([...theoDonVi.values()].map((t) => t.donViId), daCo, tenDangNhapMoi, kyVuaMo);
      // Phần mẫu cũ được giữ nguyên nên có thể không khớp phần mới; câu của quy tắc nghiệp vụ không nói ra cách gỡ.
      throw conMauCu && isAppError(e) ? new AppError(e.code, `${CON_MAU_CU} ${e.message}`, e.details) : e;
    } finally {
      dongHo.tat();
      dongHo.dongBo(await coDuLieuMau());
    }
    return {
      ...ket,
      soViecDaNap: viecNap.length,
      soSoLieuNenDaNap: nenNap.length,
      soBaoCaoDaNap: quyNap.length,
      soMucTaiSanDaNap: mucNap.length,
      canDatNgayGiaLap: dongHo.ngayGiaLap() !== ngayGiaLap ? ngayGiaLap : null,
    };
  }

  /** Đưa hệ thống về như trước lần nạp bị lỗi: chỉ xóa phần đơn vị mẫu chưa có trước đó. */
  async function huyLanNap(
    donViMauIds: number[],
    daCo: DaCoTruoc,
    tenDangNhapMoi: string[],
    kyVuaMo: number[],
  ): Promise<void> {
    dongHo.tat();
    const maLuu = await giaoDich(db, async (tx) => {
      const chuaCo = (co: Set<number>): number[] => donViMauIds.filter((id) => !co.has(id));
      const ma = await xoaPhanKhai(tx, chuaCo(daCo.baoCao), { baoCao: true });
      ma.push(...(await xoaPhanKhai(tx, chuaCo(daCo.soLieuNen), { soLieuNen: true })));
      ma.push(...(await xoaPhanKhai(tx, chuaCo(daCo.viec), { viec: true })));
      ma.push(...(await xoaPhanKhai(tx, chuaCo(daCo.taiSan), { taiSan: true })));
      await traKyVe(tx, kyVuaMo);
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

  /**
   * Mục của đơn vị thật còn dính tới dữ liệu mẫu (địa bàn là xã mẫu, gộp với mục mẫu) thì dừng: gỡ hộ là tự sửa dữ liệu
   * thật. Các lệnh hằng ngày đã chặn việc này, nên chỉ gặp khi dữ liệu được ghi bằng đường khác.
   */
  async function doiHoiKhongDinhMau(tx: Tx, donViMauIds: number[]): Promise<void> {
    const mau = { in: donViMauIds };
    const that = { notIn: donViMauIds };
    const dinh = await tx.mucTaiSan.findMany({
      where: {
        donViId: that,
        OR: [{ diaBan: { some: { diaBanId: mau } } }, { gopVao: { donViId: mau } }, { gopTu: { some: { donViId: mau } } }],
      },
      select: { ma: true },
      orderBy: { id: 'asc' },
    });
    if (dinh.length === 0) return;
    const ma = dinh.slice(0, 10).map((m) => m.ma).join(', ') + (dinh.length > 10 ? ` và ${dinh.length - 10} mục khác` : '');
    throw invalidState(
      `Chưa xóa gì. Mục ${ma} của đơn vị thật đang dùng xã, phường mẫu hoặc đã gộp với mục mẫu. Đổi địa bàn hoặc hủy gộp các mục đó rồi xóa lại.`,
    );
  }

  /** Xóa đơn vị, tài khoản mẫu và mọi thứ của chúng, kể cả tệp trên đĩa. Không đụng dữ liệu thật, danh mục, nhật ký. Kỳ do phần nạp mẫu mở thì về "chưa mở". */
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
      await doiHoiKhongDinhMau(tx, donViIds);
      const soMucTaiSan = await tx.mucTaiSan.count({ where: { donViId: { in: donViIds } } });
      const maLuu = await xoaPhanKhai(tx, donViIds, { viec: true, soLieuNen: true, baoCao: true, taiSan: true });
      await tx.loNhap.deleteMany({ where: { donViId: { in: donViIds } } });
      const soKyTraVe = await traKyVe(tx);
      const ket = await xoaTaiKhoanVaDonVi(tx, taiKhoanIds, donViIds);
      await ghiNhatKy(tx, { hanhDong: 'du_lieu_mau.xoa', nguoi, chiTiet: { ...ket, ...(soKyTraVe > 0 ? { soKyTraVe } : {}), ...(soMucTaiSan > 0 ? { soMucTaiSan } : {}) } });
      return { ket, maLuu };
    });
    // Không còn dữ liệu mẫu: ngày giả lập hết hiệu lực ngay.
    dongHo.dongBo(false);
    await tep.xoaTrenDia(maLuu);
    return ket;
  }

  return { tinhTrang, coDuLieuMau, trangThai, nap, xoa };
}
export type DuLieuMauService = ReturnType<typeof taoDuLieuMauService>;
