// Dùng chung cho các test của đợt 3 (ARCHITECTURE.md mục 18): kỳ báo cáo, báo cáo quý, tệp báo cáo, thẩm định.
// Không có mật khẩu, tên đơn vị thật hay nội dung văn bản thật nào trong tệp này.
import type { Response } from 'supertest';
import type { NguoiThucHien } from '@/auth/context';
import type { BaoCaoQuy, KyBaoCao } from '@/core/kieu';
import { datLechDongHo } from '@/core/thoi-gian';
import { napDuLieuGocDot3 } from '@/models/du-lieu-goc';
import { doi, khoiTaoDanhMuc, pdfMau, tuyChonPdf } from './dot-2';
import type { TaiKhoanThu } from './du-lieu';
import type { Khach, TuyChonGoi } from './khach';
import type { BoThu } from './ung-dung';

export interface KyDot3 {
  /** id kỳ số liệu nền. */
  nen: number;
  /** id bốn kỳ quý năm 2027 theo số quý 1..4. */
  quy: Record<1 | 2 | 3 | 4, number>;
}

/** Nạp danh mục 79 việc, 20 chỉ tiêu, bốn kỳ quý 2027 (chưa mở), sáu ngưỡng: đúng hàm lệnh cài đặt và máy chủ gọi. */
export async function khoiTaoDot3(bo: BoThu): Promise<KyDot3> {
  await khoiTaoDanhMuc(bo);
  await napDuLieuGocDot3(bo.db);
  const ds = await bo.db.kyBaoCao.findMany();
  const nen = ds.find((k) => k.loai === 'SO_LIEU_NEN');
  const q = (n: number): number => {
    const k = ds.find((x) => x.loai === 'QUY' && x.nam === 2027 && x.quy === n);
    if (!k) throw new Error(`Không có kỳ quý ${n}/2027`);
    return k.id;
  };
  if (!nen) throw new Error('Không có kỳ số liệu nền');
  return { nen: nen.id, quy: { 1: q(1), 2: q(2), 3: q(3), 4: q(4) } };
}

/**
 * Đặt "hôm nay" của NGHIỆP VỤ là `ngay` (09:00 giờ Việt Nam), đúng cơ chế của ngày giả lập: chỉ giờ nghiệp vụ lệch đi,
 * phiên đăng nhập vẫn theo giờ thật nên không phải đăng nhập lại khi nhảy qua nhiều quý. Gọi `veNgayThat()` trong afterEach.
 */
export function datNgayNghiepVu(ngay: string): void {
  const moc = Date.parse(`${ngay}T02:00:00.000Z`);
  if (Number.isNaN(moc)) throw new Error(`datNgayNghiepVu: ${ngay}`);
  datLechDongHo(moc - Date.now());
}
export const veNgayThat = (): void => datLechDongHo(0);

/** Làm `lam` với "hôm nay" của nghiệp vụ là `ngay`, xong trả đồng hồ về giờ thật (kể cả khi lỗi). */
export async function voiNgayNghiepVu<T>(ngay: string, lam: () => Promise<T>): Promise<T> {
  datNgayNghiepVu(ngay);
  try {
    return await lam();
  } finally {
    veNgayThat();
  }
}

export const nguoiCua = (tk: Pick<TaiKhoanThu, 'id' | 'tenDangNhap' | 'quyen' | 'donViId'>): NguoiThucHien => ({
  taiKhoanId: tk.id,
  tenDangNhap: tk.tenDangNhap,
  quyen: tk.quyen,
  donViId: tk.donViId,
  ip: null,
});

/**
 * Đặt thẳng số liệu nền của một đơn vị ở trạng thái đã xác nhận (đồ dựng sẵn của test: đường đi thật của số liệu nền
 * đã có test riêng ở đợt 2). `thuHoiNghin`, `donTon` null: đơn vị không nhập số.
 */
export async function datNenDaXacNhan(
  bo: BoThu,
  ky: KyDot3,
  donViId: number,
  so: { thuHoiNghin: number | null; donTon: number | null } = { thuHoiNghin: 0, donTon: 0 },
  trangThai: 'NHAP' | 'DA_GUI' | 'DA_XAC_NHAN' | 'TRA_LAI' = 'DA_XAC_NHAN',
): Promise<number> {
  const luc = new Date('2027-03-05T02:00:00.000Z');
  const data = {
    trangThai,
    conPhaiThuHoi: so.thuHoiNghin === null ? null : BigInt(so.thuHoiNghin),
    donTon: so.donTon,
    guiLuc: trangThai === 'NHAP' ? null : luc,
    xacNhanLuc: trangThai === 'DA_XAC_NHAN' ? luc : null,
  };
  const s = await bo.db.soLieuNen.upsert({
    where: { donViId },
    create: { donViId, kyId: ky.nen, phienBan: 1, ...data },
    update: { ...data, phienBan: { increment: 1 } },
  });
  return s.id;
}

/**
 * Đặt thẳng báo cáo quý của MỘT ĐƠN VỊ KHÁC vào CSDL (đồ dựng sẵn cho W1: tập so cần nhiều đơn vị cùng loại đã gửi).
 * `so`: giá trị theo mã ô (ô tiền tính bằng nghìn đồng). Gọi lại thì thay trạng thái và số.
 */
export async function datBaoCaoKhac(
  bo: BoThu,
  kyId: number,
  donViId: number,
  so: Record<string, number>,
  trangThai: 'NHAP' | 'DA_GUI' | 'DA_XAC_NHAN' | 'TRA_LAI' = 'DA_GUI',
): Promise<number> {
  const luc = new Date('2027-04-03T02:00:00.000Z');
  const b = await bo.db.baoCaoKy.upsert({
    where: { donViId_kyId: { donViId, kyId } },
    create: { donViId, kyId, trangThai, phienBan: 1, guiLuc: trangThai === 'NHAP' ? null : luc },
    update: { trangThai, phienBan: { increment: 1 } },
  });
  const chiTieu = new Map((await bo.db.chiTieu.findMany()).map((c) => [c.ma, c.id]));
  await bo.db.soLieu.deleteMany({ where: { baoCaoKyId: b.id } });
  for (const [ma, giaTri] of Object.entries(so)) {
    const chiTieuId = chiTieu.get(ma);
    if (chiTieuId === undefined) throw new Error(`Không có ô ${ma}`);
    await bo.db.soLieu.create({ data: { baoCaoKyId: b.id, chiTieuId, giaTri: BigInt(giaTri) } });
  }
  return b.id;
}

/** Sửa một ngưỡng cảnh báo trong bảng cau_hinh (trang sửa ngưỡng là việc của đợt 6); `giaTri` undefined: xóa dòng. */
export async function datNguong(bo: BoThu, khoa: string, giaTri: unknown): Promise<void> {
  if (giaTri === undefined) await bo.db.cauHinh.deleteMany({ where: { khoa } });
  else await bo.db.cauHinh.upsert({ where: { khoa }, create: { khoa, giaTri: giaTri as never }, update: { giaTri: giaTri as never } });
}

export const NGUONG_GOC: Record<string, number> = {
  'nguong.cao.boi_so': 10,
  'nguong.cao.ty_trong': 0.5,
  'nguong.cao.so_don_vi_toi_thieu': 5,
  'nguong.cao.gia_tri_toi_thieu': 10,
  'nguong.tang_giam.boi_so': 5,
  'nguong.tang_giam.gia_tri_toi_thieu': 10,
};
export async function veNguongGoc(bo: BoThu): Promise<void> {
  for (const [khoa, giaTri] of Object.entries(NGUONG_GOC)) await datNguong(bo, khoa, giaTri);
}

// ---------- Quản trị: kỳ ----------

export const dsKy = async (k: Khach): Promise<KyBaoCao[]> => doi(await k.get('/api/ky'));
export const moKy = (k: Khach, id: number): Promise<Response> => k.post(`/api/quan-tri/ky/${id}/mo`);
export const khoaKy = (k: Khach, id: number): Promise<Response> => k.post(`/api/quan-tri/ky/${id}/khoa`);
export const moLaiKy = (k: Khach, id: number, lyDo: unknown = 'Mở lại để đơn vị nộp bù (mẫu).'): Promise<Response> =>
  k.post(`/api/quan-tri/ky/${id}/mo-lai`, { lyDo });

// ---------- Đơn vị: báo cáo quý ----------

export const layBaoCao = async (k: Khach, kyId: number): Promise<BaoCaoQuy> => doi(await k.get(`/api/bao-cao-quy/cua-toi/${kyId}`));

/** Một ô: số (ô tiền tính bằng NGHÌN đồng) = có số; null = để trống; { lyDo } = "Chưa có số liệu" kèm lý do. */
export type GiaTriO = number | null | { lyDo: string | null };

export interface SuaBaoCao {
  phienBan?: number;
  so?: Record<string, GiaTriO>;
  /** Kết quả việc theo MÃ nhiệm vụ. */
  viec?: Record<string, string | null>;
  soBaoCao?: string | null;
  ngayKy?: string | null;
  khoKhan?: string | null;
  deXuat?: string | null;
  nguoiLapHoTen?: string | null;
  nguoiLapSdt?: string | null;
}

/** Thân `PUT /api/bao-cao-quy/cua-toi/:kyId` đủ mọi ô, mọi việc: nội dung đang có, thay bằng những gì `sua` nêu. */
export function thanLuu(d: BaoCaoQuy, sua: SuaBaoCao = {}): Record<string, unknown> {
  const o = (ma: string, co: { giaTri: number | null; chuaCoSoLieu: boolean; lyDoTrong: string | null }) => {
    const v = sua.so && ma in sua.so ? sua.so[ma]! : undefined;
    if (v === undefined) return { ma, ...co };
    if (v === null) return { ma, giaTri: null, chuaCoSoLieu: false, lyDoTrong: null };
    if (typeof v === 'number') return { ma, giaTri: v, chuaCoSoLieu: false, lyDoTrong: null };
    return { ma, giaTri: null, chuaCoSoLieu: true, lyDoTrong: v.lyDo };
  };
  const chon = <K extends keyof SuaBaoCao & keyof BaoCaoQuy>(khoa: K) => (khoa in sua ? sua[khoa] : d[khoa]) ?? null;
  return {
    phienBan: sua.phienBan ?? d.phienBan,
    soLieu: d.soLieu.map((s) => o(s.chiTieu.ma, { giaTri: s.giaTri, chuaCoSoLieu: s.chuaCoSoLieu, lyDoTrong: s.lyDoTrong })),
    ketQuaViec: d.ketQuaViec.map((k) => ({
      nhiemVuId: k.nhiemVu.id,
      noiDung: sua.viec && k.nhiemVu.ma in sua.viec ? sua.viec[k.nhiemVu.ma]! : k.noiDung,
    })),
    soBaoCao: chon('soBaoCao'),
    ngayKy: chon('ngayKy'),
    khoKhan: chon('khoKhan'),
    deXuat: chon('deXuat'),
    nguoiLapHoTen: chon('nguoiLapHoTen'),
    nguoiLapSdt: chon('nguoiLapSdt'),
  };
}

/** Lưu nháp: đọc nội dung đang có rồi gửi lại đủ mọi ô với phần sửa. */
export async function luuBaoCao(k: Khach, kyId: number, sua: SuaBaoCao = {}): Promise<Response> {
  return k.goi('PUT', `/api/bao-cao-quy/cua-toi/${kyId}`, { body: thanLuu(await layBaoCao(k, kyId), sua) });
}

export async function ganTepBaoCao(
  k: Khach,
  kyId: number,
  tep: Buffer | string = pdfMau(`bc-${kyId}`),
  them: { phienBan?: number | string; tenTep?: string; tc?: TuyChonGoi } = {},
): Promise<Response> {
  const phienBan = them.phienBan ?? (await layBaoCao(k, kyId)).phienBan;
  const tc = them.tc ?? {};
  return k.goi(
    'PUT',
    `/api/bao-cao-quy/cua-toi/${kyId}/tep`,
    tuyChonPdf(tep, them.tenTep ?? 'bao-cao-quy-mau.pdf', { ...tc, headers: { 'X-Phien-Ban': String(phienBan), ...(tc.headers ?? {}) } }),
  );
}

export async function xoaTepBaoCao(k: Khach, kyId: number, phienBan?: number): Promise<Response> {
  return k.goi('DELETE', `/api/bao-cao-quy/cua-toi/${kyId}/tep`, { body: { phienBan: phienBan ?? (await layBaoCao(k, kyId)).phienBan } });
}

export async function guiBaoCao(k: Khach, kyId: number, phienBan?: number): Promise<Response> {
  return k.post(`/api/bao-cao-quy/cua-toi/${kyId}/gui`, { phienBan: phienBan ?? (await layBaoCao(k, kyId)).phienBan });
}

export const NGUOI_LAP_MAU = 'Người lập (mẫu)';
/** Không phải số thuê bao: đầu 00 không thuộc mạng nào. */
export const SDT_MAU = '0000000001';

/**
 * Điền báo cáo tới mức gửi được: mọi ô số bằng 0 (hoặc theo `sua.so`), số báo cáo, ngày ký, người lập, tệp PDF.
 * `tepNhan`: chữ làm tệp khác mã băm; null: không gắn tệp.
 */
export async function dienDu(
  k: Khach,
  kyId: number,
  sua: SuaBaoCao & { tepNhan?: string | null } = {},
): Promise<BaoCaoQuy> {
  const { tepNhan, ...phan } = sua;
  const d = await layBaoCao(k, kyId);
  const so: Record<string, GiaTriO> = Object.fromEntries(d.soLieu.map((s) => [s.chiTieu.ma, 0]));
  let moi = doi<BaoCaoQuy>(
    await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${kyId}`, {
      body: thanLuu(d, {
        soBaoCao: `${kyId}1-BC/ĐU`,
        ngayKy: d.ky.denNgay,
        nguoiLapHoTen: NGUOI_LAP_MAU,
        nguoiLapSdt: SDT_MAU,
        ...phan,
        so: { ...so, ...(phan.so ?? {}) },
      }),
    }),
  );
  if (tepNhan !== null && moi.tep === null) {
    moi = doi<BaoCaoQuy>(await ganTepBaoCao(k, kyId, pdfMau(tepNhan ?? `bc-${kyId}-${d.donVi.id}`), { phienBan: moi.phienBan }));
  }
  return moi;
}

/** Điền đủ rồi gửi; trả báo cáo sau khi gửi (đòi 200). */
export async function dienVaGui(k: Khach, kyId: number, sua: Parameters<typeof dienDu>[2] = {}): Promise<BaoCaoQuy> {
  const d = await dienDu(k, kyId, sua);
  return doi<BaoCaoQuy>(await guiBaoCao(k, kyId, d.phienBan));
}

// ---------- Phòng 2 ----------

export const xemBaoCao = async (k: Khach, donViId: number, kyId: number): Promise<BaoCaoQuy> =>
  doi(await k.get(`/api/don-vi/${donViId}/bao-cao-quy/${kyId}`));

export const xacNhanBaoCao = (k: Khach, id: number, phienBan: number, camKetKhacNguoiNhap?: boolean): Promise<Response> =>
  k.post(`/api/tham-dinh/bao-cao-quy/${id}/xac-nhan`, { phienBan, ...(camKetKhacNguoiNhap === undefined ? {} : { camKetKhacNguoiNhap }) });
export const traLaiBaoCao = (k: Khach, id: number, phienBan: number, yKien: unknown = 'Đề nghị rà lại số S07 (mẫu).'): Promise<Response> =>
  k.post(`/api/tham-dinh/bao-cao-quy/${id}/tra-lai`, { phienBan, yKien });
export const huyXacNhanBaoCao = (k: Khach, id: number, phienBan: number, lyDo: unknown = 'Xác nhận nhầm (mẫu).'): Promise<Response> =>
  k.post(`/api/tham-dinh/bao-cao-quy/${id}/huy-xac-nhan`, { phienBan, lyDo });

/** Đơn vị điền đủ, gửi; Phòng 2 xác nhận. Trả báo cáo đã xác nhận (theo cách Phòng 2 nhìn). */
export async function guiVaXacNhan(
  dv: Khach,
  td: Khach,
  kyId: number,
  sua: Parameters<typeof dienDu>[2] = {},
  camKet?: boolean,
): Promise<BaoCaoQuy> {
  const g = await dienVaGui(dv, kyId, sua);
  return doi<BaoCaoQuy>(await xacNhanBaoCao(td, g.id!, g.phienBan, camKet));
}

export const maKiem = (d: { kiemTra: BaoCaoQuy['kiemTra'] }, loai: 'loi' | 'canhBao' = 'loi'): string[] =>
  d.kiemTra[loai].map((m) => `${m.ma}:${m.o ?? ''}`).sort();

/** `details` của phản hồi 422 KIEM_TRA_KHONG_DAT. */
export const chiTiet422 = (res: Response): BaoCaoQuy['kiemTra'] & { chuaGuiDuocVi: BaoCaoQuy['chuaGuiDuocVi'] } =>
  (res.body as { error: { details: BaoCaoQuy['kiemTra'] & { chuaGuiDuocVi: BaoCaoQuy['chuaGuiDuocVi'] } } }).error.details;

/** Chín hành động nhật ký của đợt 3 (ARCHITECTURE.md mục 18.3.1, 18.3.8). */
export const MA_DOT_3 = [
  'bao_cao.gui',
  'bao_cao.xac_nhan',
  'bao_cao.tra_lai',
  'bao_cao.huy_xac_nhan',
  'ky.tao',
  'ky.mo',
  'ky.khoa',
  'ky.mo_lai',
  'ky.sua_han',
] as const;
