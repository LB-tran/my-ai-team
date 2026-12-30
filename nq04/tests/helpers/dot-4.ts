// Dùng chung cho các test của đợt 4 (ARCHITECTURE.md mục 19): dự án tồn đọng và nhà, đất dôi dư.
// Không có mật khẩu, tên đơn vị thật hay tên công trình thật nào trong tệp này: mọi tên đều có chữ "Mẫu".
import type { Response } from 'supertest';
import type {
  KetQuaLuuTaiSan,
  LoaiDonVi,
  LoaiTaiSan,
  PhuongAnXuLy,
  TaiSanChiTiet,
  TaiSanChiTietBan,
  TaiSanCuaDonVi,
  TaiSanToanTinh,
  TrangTaiSan,
  XemTruocTaiSan,
} from '@/core/kieu';
import { COT_TAI_SAN, CAC_COT_TAI_SAN, TRANG_DANH_MUC } from '@/core/tai-san';
import type { KhoaCotTaiSan } from '@/core/tai-san';
import { doi, pdfMau, tuyChonPdf } from './dot-2';
import { matKhauMoi, taoDonViCoTaiKhoan, taoTaiKhoan } from './du-lieu';
import type { TaiKhoanThu } from './du-lieu';
import { taoXlsxTho, xmlTrangTinh } from './excel';
import { docZip } from './zip';
import { KIEU_XLSX, vao } from './khach';
import type { Khach, TuyChonGoi } from './khach';
import type { BoThu } from './ung-dung';

export const GOC = '/api/tai-san-cua-toi';
export const KHONG_CO_MUC = 'Không tìm thấy mục này.';

/** Sáu hành động nhật ký của đợt 4, chép tay từ ARCHITECTURE.md mục 19.3.11 (không lấy từ mã). */
export const MA_DOT_4 = ['tai_san.gop', 'tai_san.huy_gop', 'tai_san.giu_rieng', 'tai_san.bo_giu_rieng', 'tai_san.nhap_excel', 'tai_san.xuat_excel'] as const;

export type DonViThu = TaiKhoanThu & { tenDonVi: string; donViId: number; k: Khach };

export interface DanCu4 {
  quanTri: TaiKhoanThu & { k: Khach };
  thamDinh: TaiKhoanThu & { k: Khach };
  lanhDao: TaiKhoanThu & { k: Khach };
  /** Ba xã mẫu. */
  xaA: DonViThu;
  xaB: DonViThu;
  xaC: DonViThu;
  /** Hai đơn vị cấp tỉnh mẫu (chọn địa bàn trong danh sách xã). */
  soS: DonViThu;
  soT: DonViThu;
}

export async function taoDonViThu(
  bo: BoThu,
  ten: string,
  tenDangNhap: string,
  loai: LoaiDonVi = 'XA_PHUONG',
  laMau = false,
): Promise<DonViThu> {
  const tk = await taoDonViCoTaiKhoan(bo.db, ten, tenDangNhap, { loai, laMau });
  return { ...tk, donViId: tk.donViId!, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau) };
}

/** Bốn quyền, ba xã mẫu, hai sở mẫu; mọi tài khoản đã đăng nhập. Không có dữ liệu mẫu (laMau = false) trừ khi `laMau`. */
export async function dungDanCu4(bo: BoThu, laMau = false): Promise<DanCu4> {
  const mk = matKhauMoi();
  const qt = await bo.dv.taiKhoan.taoQuanTriBanDau(mk);
  const td = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_thamdinh_mau', quyen: 'THAM_DINH', hoTen: 'Cán bộ Phòng 2 (mẫu)', laMau });
  const ld = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_lanhdao_mau', quyen: 'LANH_DAO', hoTen: 'Lãnh đạo Ban (mẫu)', laMau });
  return {
    quanTri: { id: qt.id, tenDangNhap: 'quantri', matKhau: mk, quyen: 'QUAN_TRI', donViId: null, k: await vao(bo.app, 'quantri', mk) },
    thamDinh: { ...td, k: await vao(bo.app, td.tenDangNhap, td.matKhau) },
    lanhDao: { ...ld, k: await vao(bo.app, ld.tenDangNhap, ld.matKhau) },
    xaA: await taoDonViThu(bo, 'Xã Mẫu A', 'dux_maua', 'XA_PHUONG', laMau),
    xaB: await taoDonViThu(bo, 'Xã Mẫu B', 'dux_maub', 'XA_PHUONG', laMau),
    xaC: await taoDonViThu(bo, 'Xã Mẫu C', 'dux_mauc', 'XA_PHUONG', laMau),
    soS: await taoDonViThu(bo, 'Sở Mẫu S', 'so_maus', 'SO_NGANH', laMau),
    soT: await taoDonViThu(bo, 'Sở Mẫu T', 'so_maut', 'SO_NGANH', laMau),
  };
}

// ---------- Thân yêu cầu ----------

export interface ThanMuc {
  loai?: LoaiTaiSan;
  ten?: string | null;
  hienTrang?: string | null;
  phuongAn?: PhuongAnXuLy;
  phuongAnKhac?: string | null;
  hanXuLy?: string | null;
  ngayXuLyXong?: string | null;
  diaBanIds?: number[] | null;
}

/** Thân tạo mục hợp lệ tối thiểu (chưa có phương án); `them` ghi đè. */
export const thanTao = (them: ThanMuc = {}): Record<string, unknown> => ({
  loai: 'NHA_DAT',
  ten: 'Trụ sở cũ Mẫu 01',
  hienTrang: 'Bỏ trống từ khi chuyển trụ sở (mẫu).',
  phuongAn: 'CHUA_CO',
  ...them,
});

/** Mục đã có phương án, có hạn. */
export const thanCoPhuongAn = (them: ThanMuc = {}): Record<string, unknown> =>
  thanTao({ phuongAn: 'CHUYEN_CONG_NANG', hanXuLy: '2027-12-31', ...them });

export const taoMuc = (k: Khach, them: ThanMuc = {}): Promise<Response> => k.post(GOC, thanTao(them));

/** Tạo và đòi 201; trả mục. */
export async function taoMucOk(k: Khach, them: ThanMuc = {}): Promise<TaiSanChiTiet> {
  return doi<KetQuaLuuTaiSan>(await taoMuc(k, them), 201).muc;
}

export const layMuc = async (k: Khach, id: number): Promise<TaiSanChiTiet> => doi(await k.get(`${GOC}/${id}`));
export const layCuaToi = async (k: Khach, daBo = false): Promise<TaiSanCuaDonVi> =>
  doi(await k.get(daBo ? `${GOC}?daBo=true` : GOC));

/** Thân PUT đủ trường từ mục đang có, thay bằng `sua`. */
export function thanSua(m: TaiSanChiTiet, sua: ThanMuc & { phienBan?: number } = {}): Record<string, unknown> {
  const { loai: _bo, ...con } = sua;
  return {
    phienBan: m.phienBan,
    ten: m.ten,
    hienTrang: m.hienTrang,
    phuongAn: m.phuongAn,
    phuongAnKhac: m.phuongAnKhac,
    hanXuLy: m.hanXuLy,
    ngayXuLyXong: m.ngayXuLyXong,
    ...con,
  };
}

/** Đọc mục rồi lưu lại với phần sửa. */
export async function suaMuc(k: Khach, id: number, sua: ThanMuc & { phienBan?: number } = {}): Promise<Response> {
  return k.goi('PUT', `${GOC}/${id}`, { body: thanSua(await layMuc(k, id), sua) });
}

export const boMuc = async (k: Khach, id: number, lyDo: unknown = 'Khai nhầm (mẫu).', phienBan?: number): Promise<Response> =>
  k.post(`${GOC}/${id}/bo`, { phienBan: phienBan ?? (await layMuc(k, id)).phienBan, lyDo });
export const khoiPhucMuc = async (k: Khach, id: number, phienBan?: number): Promise<Response> =>
  k.post(`${GOC}/${id}/khoi-phuc`, { phienBan: phienBan ?? (await layMuc(k, id)).phienBan });
export const datKhongCo = (k: Khach, loai: LoaiTaiSan, khongCo = true): Promise<Response> =>
  k.goi('PUT', `${GOC}/khong-co`, { body: { loai, khongCo } });

export const themVanBanMuc = (k: Khach, id: number, vb: { soVanBan?: string; ngayVanBan?: string; trichYeu?: string | null } = {}): Promise<Response> =>
  k.post(`${GOC}/${id}/minh-chung`, {
    loai: 'VAN_BAN',
    soVanBan: vb.soVanBan ?? '01/QĐ-MAU',
    ngayVanBan: vb.ngayVanBan ?? '2026-03-02',
    trichYeu: vb.trichYeu === undefined ? 'Quyết định mẫu của bộ test' : vb.trichYeu,
  });
export const themDauMatMuc = (k: Khach, id: number): Promise<Response> => k.post(`${GOC}/${id}/minh-chung`, { loai: 'VAN_BAN_MAT' });
export const themTepMuc = (k: Khach, id: number, tep: Buffer = pdfMau(`ts-${id}`), tenTep = 'quyet-dinh-mau.pdf', tc: TuyChonGoi = {}): Promise<Response> =>
  k.goi('PUT', `${GOC}/${id}/minh-chung/tep`, tuyChonPdf(tep, tenTep, tc));
export const xoaMinhChungMuc = (k: Khach, id: number, minhChungId: number): Promise<Response> =>
  k.goi('DELETE', `${GOC}/${id}/minh-chung/${minhChungId}`);

/** Mục đã xử lý xong: có phương án, một văn bản, rồi ngày xong. */
export async function taoMucXong(k: Khach, them: ThanMuc = {}, ngayXong = '2026-06-30'): Promise<TaiSanChiTiet> {
  const m = await taoMucOk(k, { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2026-12-31', ...them });
  doi(await themVanBanMuc(k, m.id), 201);
  return doi<KetQuaLuuTaiSan>(await suaMuc(k, m.id, { ngayXuLyXong: ngayXong })).muc;
}

// ---------- Ban ----------

export const demToanTinh = async (k: Khach): Promise<TaiSanToanTinh> => doi(await k.get('/api/tai-san/dem'));
export const dsToanTinh = async (k: Khach, truyVan = ''): Promise<TrangTaiSan> => {
  const res = await k.get(`/api/tai-san${truyVan ? `?${truyVan}` : ''}`);
  if (res.status !== 200) throw new Error(`GET /api/tai-san?${truyVan}: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body as TrangTaiSan;
};
export const xemMuc = async (k: Khach, id: number): Promise<TaiSanChiTietBan> => doi(await k.get(`/api/tai-san/${id}`));

export async function gop(k: Khach, giuId: number, gopId: number, phienBan: { giu?: number; gop?: number } = {}): Promise<Response> {
  const doc = async (id: number): Promise<number> => (await xemMuc(k, id)).phienBan;
  return k.post('/api/tham-dinh/tai-san/gop', {
    giuId,
    gopId,
    phienBanGiu: phienBan.giu ?? (await doc(giuId)),
    phienBanGop: phienBan.gop ?? (await doc(gopId)),
  });
}
export const huyGop = async (k: Khach, id: number, lyDo: unknown = 'Gộp nhầm (mẫu).', phienBan?: number): Promise<Response> =>
  k.post(`/api/tham-dinh/tai-san/${id}/huy-gop`, { phienBan: phienBan ?? (await xemMuc(k, id)).phienBan, lyDo });
export const giuRieng = (k: Khach, aId: number, bId: number): Promise<Response> => k.post('/api/tham-dinh/tai-san/giu-rieng', { aId, bId });
export const boGiuRieng = (k: Khach, aId: number, bId: number): Promise<Response> =>
  k.goi('DELETE', '/api/tham-dinh/tai-san/giu-rieng', { body: { aId, bId } });

// ---------- Excel ----------

export const TIEU_DE_TAI_SAN: string[] = CAC_COT_TAI_SAN.map((c) => COT_TAI_SAN[c]);
export type DongTaiSan = Partial<Record<KhoaCotTaiSan, string | null>>;

const DONG_GOC: Record<KhoaCotTaiSan, string | null> = {
  loai: 'Nhà, đất dôi dư',
  ten: 'Trụ sở cũ Mẫu 01',
  diaBan: null,
  hienTrang: 'Bỏ trống (mẫu).',
  phuongAn: 'Chưa có phương án',
  phuongAnKhac: null,
  hanXuLy: null,
};
export const dongTaiSan = (d: DongTaiSan = {}): (string | null)[] => CAC_COT_TAI_SAN.map((c) => (c in d ? d[c]! : DONG_GOC[c]));

/** Tệp .xlsx tối thiểu có trang "Danh mục", mọi ô là chuỗi nội tuyến: chữ nào cũng ghi nguyên văn, kể cả chữ bắt đầu bằng =. */
export function tepTaiSan(dong: DongTaiSan[], tieuDe: string[] = TIEU_DE_TAI_SAN, tenTrang: string = TRANG_DANH_MUC): Buffer {
  return taoXlsxTho(xmlTrangTinh([tieuDe, ...dong.map(dongTaiSan)]), { tenTrang });
}

export const taiTepTaiSan = (k: Khach, tep: Buffer, tenTep = 'danh-muc-mau.xlsx', tc: TuyChonGoi = {}): Promise<Response> =>
  k.goi('POST', `${GOC}/nhap/xem-truoc`, {
    tho: { kieu: KIEU_XLSX, noiDung: tep },
    ...tc,
    headers: { 'X-Ten-Tep': encodeURIComponent(tenTep), ...(tc.headers ?? {}) },
  });
export const xemTruocOk = async (k: Khach, dong: DongTaiSan[]): Promise<XemTruocTaiSan> => doi(await taiTepTaiSan(k, tepTaiSan(dong)), 201);
export const thucHienLo = (k: Khach, loId: string): Promise<Response> => k.post(`${GOC}/nhap/${loId}/thuc-hien`);

// ---------- Đọc tệp .xlsx do hệ thống xuất (không dùng mã của hệ thống để đọc) ----------

const boXml = (v: string): string =>
  v
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, '&');
const thuocTinh = (the: string, ten: string): string | undefined => new RegExp(`\\s${ten}="([^"]*)"`).exec(the)?.[1];
const chuTrongT = (xml: string): string => [...xml.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>|<t\b[^>]*\/>/g)].map((m) => boXml(m[1] ?? '')).join('');
const soCot = (r: string): number => [...r.replace(/\d+$/, '')].reduce((n, c) => n * 26 + (c.charCodeAt(0) - 64), 0) - 1;

export interface TepXlsxDaDoc {
  /** Tên trang → các dòng, mỗi ô là chuỗi hoặc null. */
  trang: Map<string, (string | null)[][]>;
  /** Mọi giá trị thuộc tính t của các ô có nội dung ("s", "inlineStr"...; "" khi ô không ghi kiểu). */
  kieuO: Set<string>;
  /** Có thẻ công thức ở bất kỳ trang nào. */
  coCongThuc: boolean;
  /** Tên các mục trong tệp ZIP. */
  muc: string[];
  /** Nội dung XML của mọi mục, nối lại, để dò chuỗi. */
  xml: string;
}

export function docXlsx(tep: Buffer): TepXlsxDaDoc {
  const zip = docZip(tep);
  const chu = (ten: string): string => {
    const m = zip.get(ten);
    if (!m) throw new Error(`Tệp xlsx thiếu ${ten}`);
    return m.toString('utf8');
  };
  const chuoi = zip.has('xl/sharedStrings.xml')
    ? [...chu('xl/sharedStrings.xml').matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>|<si\b[^>]*\/>/g)].map((m) => chuTrongT(m[1] ?? ''))
    : [];
  const dich = new Map(
    [...chu('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b[^>]*>/g)].map((m) => [thuocTinh(m[0], 'Id')!, thuocTinh(m[0], 'Target')!]),
  );
  const ket: TepXlsxDaDoc = { trang: new Map(), kieuO: new Set(), coCongThuc: false, muc: [...zip.keys()], xml: [...zip.values()].map((b) => b.toString('utf8')).join('\n') };
  for (const m of chu('xl/workbook.xml').matchAll(/<sheet\b[^>]*>/g)) {
    const ten = boXml(thuocTinh(m[0], 'name')!);
    const xml = chu(`xl/${dich.get(thuocTinh(m[0], 'r:id')!)!.replace(/^\/?xl\//, '')}`);
    if (/<f[\s>/]/.test(xml)) ket.coCongThuc = true;
    const dong: (string | null)[][] = [];
    for (const r of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
      const soDong = Number(thuocTinh(r[1]!, 'r')) - 1;
      const o: (string | null)[] = [];
      for (const c of r[2]!.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const kieu = thuocTinh(c[1]!, 't') ?? '';
        const than = c[2] ?? '';
        const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(than)?.[1];
        const giaTri = kieu === 's' ? chuoi[Number(v)]! : kieu === 'inlineStr' ? chuTrongT(than) : v === undefined ? null : boXml(v);
        if (giaTri !== null) ket.kieuO.add(kieu);
        o[soCot(thuocTinh(c[1]!, 'r')!)] = giaTri;
      }
      dong[soDong] = Array.from(o, (x) => x ?? null);
    }
    ket.trang.set(ten, Array.from(dong, (d) => d ?? []));
  }
  return ket;
}

/** Tải tệp xuất danh mục của Ban; đòi 200; trả phản hồi và nội dung đã đọc. */
export async function xuatDanhMuc(k: Khach, truyVan = ''): Promise<{ res: Response; tep: TepXlsxDaDoc; dong: (string | null)[][] }> {
  const res = await k.get(`/api/tai-san/xuat-excel${truyVan ? `?${truyVan}` : ''}`, { nhiPhan: true });
  if (res.status !== 200) throw new Error(`xuất Excel ${truyVan}: ${res.status} ${Buffer.isBuffer(res.body) ? res.body.toString('utf8').slice(0, 300) : JSON.stringify(res.body)}`);
  const tep = docXlsx(res.body as Buffer);
  // Ô trống cuối dòng không có trong tệp: đệm null cho đủ số cột của dòng tiêu đề.
  const tho = tep.trang.get('Danh mục') ?? [];
  const soCotToiDa = Math.max(0, ...tho.map((d) => d.length));
  return { res, tep, dong: tho.map((d) => [...d, ...Array.from({ length: soCotToiDa - d.length }, () => null)]) };
}

// ---------- Chụp CSDL ----------

export const BANG_DOT_4 = ['muc_tai_san', 'muc_tai_san_dia_ban', 'lich_su_tai_san', 'cap_giu_rieng', 'khai_khong_co'] as const;

/** Mọi dòng, mọi cột của một bảng, sắp theo rowid. Dùng để so trước và sau một lệnh. */
export async function chupBang(bo: BoThu, bang: string): Promise<Record<string, unknown>[]> {
  if (!/^[a-z_]+$/.test(bang)) throw new Error(`chupBang: ${bang}`);
  const dong = await bo.db.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM "${bang}" ORDER BY rowid`);
  return dong.map((d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, typeof v === 'bigint' ? Number(v) : v instanceof Date ? v.toISOString() : v])));
}
export async function chupDot4(bo: BoThu): Promise<Record<string, Record<string, unknown>[]>> {
  const ket: Record<string, Record<string, unknown>[]> = {};
  for (const b of [...BANG_DOT_4, 'minh_chung', 'tep']) ket[b] = await chupBang(bo, b);
  return ket;
}

/** Một dòng `muc_tai_san` theo id, mọi cột. */
export async function dongMuc(bo: BoThu, id: number): Promise<Record<string, unknown>> {
  const d = (await chupBang(bo, 'muc_tai_san')).find((x) => x.id === id);
  if (!d) throw new Error(`Không có mục ${id}`);
  return d;
}

/** Thân phản hồi lỗi, bỏ mã yêu cầu (mỗi yêu cầu một mã) để so hai phản hồi. */
export function thanLoi(res: Response): unknown {
  const than = JSON.parse(JSON.stringify(res.body ?? null)) as { error?: Record<string, unknown> } | null;
  if (than?.error) for (const k of ['requestId', 'maYeuCau']) delete than.error[k];
  return than;
}
