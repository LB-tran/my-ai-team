// Dùng chung cho các test của đợt 5 (ARCHITECTURE.md mục 20): chín đường dẫn tổng hợp, ba tệp xuất, đồ dựng sẵn.
// Không có mật khẩu, tên đơn vị thật hay nội dung văn bản thật nào trong tệp này. Tệp xuất được đọc lại bằng mã của test,
// không dùng mã của hệ thống.
import { randomUUID } from 'node:crypto';
import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import type { Response } from 'supertest';
import { inject } from 'vitest';
import type { NguoiThucHien } from '@/auth/context';
import type { BangDonVi, BieuSoRieng, DanhSachCuaSo, DanhSachKhoKhan, HoSoDonVi, LoaiDonVi, SoLieuTongHop, TongQuan } from '@/core/kieu';
import type { KetQuaNapMau, VaoBaoCaoMau, VaoNapMau, VaoTaiSanMau } from '@/services/du-lieu-mau-service';
import { datNenDaXacNhan, khoiTaoDot3, nguoiCua, veNgayThat } from './dot-3';
import type { KyDot3 } from './dot-3';
import { matKhauMoi, taoDonVi, taoDonViCoTaiKhoan, taoTaiKhoan } from './du-lieu';
import type { TaiKhoanThu } from './du-lieu';
import { Khach, vao } from './khach';
import { dungUngDung } from './ung-dung';
import type { BoThu } from './ung-dung';
import { docZip } from './zip';

/** Hai hành động nhật ký của đợt 5, chép tay từ ARCHITECTURE.md mục 20.6 (không lấy từ mã). */
export const MA_DOT_5 = ['tong_hop.xuat_excel', 'tong_hop.xuat_word'] as const;

/** Chín đường dẫn của mục 20.10, chép tay từ kiến trúc (không sinh từ mã). */
export const CHIN_DUONG_DAN = [
  'GET /api/tong-hop/tong-quan',
  'GET /api/tong-hop/so-lieu',
  'GET /api/tong-hop/bang-don-vi',
  'GET /api/tong-hop/don-vi',
  'GET /api/tong-hop/kho-khan-de-xuat',
  'GET /api/don-vi/:id/ho-so',
  'GET /api/xuat/so-lieu.xlsx',
  'GET /api/xuat/nhiem-vu.xlsx',
  'GET /api/xuat/bao-cao.docx',
] as const;

export const CAU_MINH_HOA = 'SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO';
export const TEN_DONG_CONG = 'Cộng (báo cáo đã xác nhận)';
export const MUOI_HAI_SO = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12'] as const;
export const SAU_SO_TU_TINH = ['THU_HOI_DAU', 'THU_HOI_CUOI', 'TY_LE_THU_HOI', 'DON_DAU', 'DON_CUOI', 'TY_LE_DON'] as const;
/** Ô tiền trong 12 số chung (đặc tả mục 5.1): giá trị trong CSDL là nghìn đồng. */
export const O_TIEN = ['S07', 'S08'] as const;

// ---------- Gọi chín đường dẫn ----------

type ThamSo = Record<string, string | number | undefined>;
export const truyVan = (o: ThamSo = {}): string => {
  const p = Object.entries(o).filter(([, v]) => v !== undefined);
  return p.length === 0 ? '' : `?${p.map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&')}`;
};

export type TepXuat = 'so-lieu.xlsx' | 'nhiem-vu.xlsx' | 'bao-cao.docx';
export const BA_TEP: TepXuat[] = ['so-lieu.xlsx', 'nhiem-vu.xlsx', 'bao-cao.docx'];
export type ChonKy = { kyId: number } | { nam: number };

export const goiTongQuan = (k: Khach, o: ThamSo = {}): Promise<Response> => k.get(`/api/tong-hop/tong-quan${truyVan(o)}`);
export const goiSoLieu = (k: Khach, o: ThamSo = {}): Promise<Response> => k.get(`/api/tong-hop/so-lieu${truyVan(o)}`);
export const goiBang = (k: Khach, o: ThamSo = {}): Promise<Response> => k.get(`/api/tong-hop/bang-don-vi${truyVan(o)}`);
export const goiKhoa = (k: Khach, khoa: string): Promise<Response> => k.get(`/api/tong-hop/don-vi${truyVan({ khoa })}`);
export const goiKhoKhan = (k: Khach, o: ThamSo = {}): Promise<Response> => k.get(`/api/tong-hop/kho-khan-de-xuat${truyVan(o)}`);
export const goiHoSo = (k: Khach, donViId: number, o: ThamSo = {}): Promise<Response> => k.get(`/api/don-vi/${donViId}/ho-so${truyVan(o)}`);
export const goiXuat = (k: Khach, tep: TepXuat, chon: ThamSo): Promise<Response> => k.get(`/api/xuat/${tep}${truyVan(chon)}`, { nhiPhan: true });

/** Đòi đúng mã HTTP rồi trả `data`. */
export function data<T>(res: Response, ma = 200): T {
  if (res.status !== ma) {
    const than = Buffer.isBuffer(res.body) ? (res.body as Buffer).toString('utf8').slice(0, 300) : JSON.stringify(res.body).slice(0, 600);
    throw new Error(`Chờ ${ma}, nhận ${res.status}: ${than}`);
  }
  return (res.body as { data: T }).data;
}
export const tongQuan = async (k: Khach, o: ThamSo = {}): Promise<TongQuan> => data(await goiTongQuan(k, o));
export const soLieu = async (k: Khach, o: ThamSo = {}): Promise<SoLieuTongHop> => data(await goiSoLieu(k, o));
export const bangDonVi = async (k: Khach, o: ThamSo = {}): Promise<BangDonVi> => data(await goiBang(k, o));
export const moKhoa = async (k: Khach, khoa: string): Promise<DanhSachCuaSo> => data(await goiKhoa(k, khoa));
export const khoKhan = async (k: Khach, o: ThamSo = {}): Promise<DanhSachKhoKhan> => data(await goiKhoKhan(k, o));
export const hoSo = async (k: Khach, donViId: number, o: ThamSo = {}): Promise<HoSoDonVi> => data(await goiHoSo(k, donViId, o));

/** Tải một tệp xuất, đòi 200 và trả nội dung nhị phân. */
export async function taiTepXuat(k: Khach, tep: TepXuat, chon: ChonKy): Promise<Buffer> {
  const res = await goiXuat(k, tep, chon);
  if (res.status !== 200 || !Buffer.isBuffer(res.body)) {
    throw new Error(`Xuất ${tep}: ${res.status} ${Buffer.isBuffer(res.body) ? (res.body as Buffer).toString('utf8').slice(0, 300) : JSON.stringify(res.body)}`);
  }
  return res.body as Buffer;
}

// ---------- Dò mọi con số bấm được trong một phản hồi ----------

export interface SoTimThay {
  duong: string;
  giaTri: number | null;
  tyLe: { tu: number; mau: number } | null;
  khoa: string | null;
}
/** Mọi đối tượng có trường `khoa` (SoBam, TyLeBam) ở bất kỳ độ sâu nào. */
export function timSoBam(goc: unknown, duong = ''): SoTimThay[] {
  if (goc === null || typeof goc !== 'object') return [];
  if (Array.isArray(goc)) return goc.flatMap((x, i) => timSoBam(x, `${duong}[${i}]`));
  const o = goc as Record<string, unknown>;
  const ra: SoTimThay[] = [];
  if ('khoa' in o && ('giaTri' in o || 'tyLe' in o) && !('dong' in o)) {
    ra.push({
      duong,
      giaTri: (o.giaTri as number | null | undefined) ?? null,
      tyLe: (o.tyLe as { tu: number; mau: number } | null | undefined) ?? null,
      khoa: o.khoa as string | null,
    });
  }
  for (const [k, v] of Object.entries(o)) ra.push(...timSoBam(v, duong === '' ? k : `${duong}.${k}`));
  return ra;
}

/** Tên mọi trường (ở mọi độ sâu) của một phản hồi, để dò trường thứ tự, thứ hạng. */
export function tenTruong(goc: unknown, ra = new Set<string>()): Set<string> {
  if (goc === null || typeof goc !== 'object') return ra;
  if (Array.isArray(goc)) {
    for (const x of goc) tenTruong(x, ra);
    return ra;
  }
  for (const [k, v] of Object.entries(goc as Record<string, unknown>)) {
    ra.add(k);
    tenTruong(v, ra);
  }
  return ra;
}

// ---------- Đọc tệp .xlsx, giữ kiểu của từng ô ----------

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

/** Ô số là `number`, ô chữ là `string`, ô trống là null. */
export type OTep = number | string | null;
export interface TepXlsx {
  /** Tên trang theo đúng thứ tự trong tệp. */
  tenTrang: string[];
  trang: Map<string, OTep[][]>;
  /** Có thẻ công thức ở bất kỳ trang nào. */
  coCongThuc: boolean;
  /** Kiểu ô ngoài "số" và "chuỗi dùng chung" (không được có). */
  kieuLa: string[];
  muc: string[];
  /** Nội dung XML của mọi mục, nối lại, để dò chuỗi. */
  xml: string;
}

export function docXlsxCoKieu(tep: Buffer): TepXlsx {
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
  const ket: TepXlsx = {
    tenTrang: [],
    trang: new Map(),
    coCongThuc: false,
    kieuLa: [],
    muc: [...zip.keys()],
    xml: [...zip.values()].map((b) => b.toString('utf8')).join('\n'),
  };
  for (const m of chu('xl/workbook.xml').matchAll(/<sheet\b[^>]*>/g)) {
    const ten = boXml(thuocTinh(m[0], 'name')!);
    const xml = chu(`xl/${dich.get(thuocTinh(m[0], 'r:id')!)!.replace(/^\/?xl\//, '')}`);
    if (/<f[\s>/]/.test(xml)) ket.coCongThuc = true;
    const dong: OTep[][] = [];
    for (const r of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>|<row\b([^>]*)\/>/g)) {
      const soDong = Number(thuocTinh(r[1] ?? r[3]!, 'r')) - 1;
      const o: OTep[] = [];
      for (const c of (r[2] ?? '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const kieu = thuocTinh(c[1]!, 't') ?? '';
        const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(c[2] ?? '')?.[1];
        let giaTri: OTep = null;
        if (kieu === 's') giaTri = chuoi[Number(v)] ?? null;
        else if (kieu === '' || kieu === 'n') giaTri = v === undefined ? null : Number(v);
        else {
          ket.kieuLa.push(`${ten}!${thuocTinh(c[1]!, 'r')}:${kieu}`);
          giaTri = kieu === 'inlineStr' ? chuTrongT(c[2] ?? '') : (v ?? null);
        }
        o[soCot(thuocTinh(c[1]!, 'r')!)] = giaTri;
      }
      dong[soDong] = Array.from(o, (x) => x ?? null);
    }
    ket.tenTrang.push(ten);
    ket.trang.set(ten, Array.from(dong, (d) => d ?? []));
  }
  return ket;
}

/** Trang theo tên; thiếu thì báo rõ các trang đang có. */
export function trangCua(tep: TepXlsx, ten: string): OTep[][] {
  const t = tep.trang.get(ten);
  if (!t) throw new Error(`Không có trang "${ten}"; đang có: ${tep.tenTrang.join(', ')}`);
  return t;
}
/** Vị trí dòng tiêu đề cột: dòng đầu tiên có ô đầu bằng `oDau`. */
export function dongTieuDe(trang: OTep[][], oDau: string): number {
  const i = trang.findIndex((d) => d[0] === oDau);
  if (i < 0) throw new Error(`Không thấy dòng tiêu đề bắt đầu bằng "${oDau}"`);
  return i;
}

// ---------- Đọc tệp .docx ----------

export type KhoiDocx = { loai: 'doan'; chu: string } | { loai: 'bang'; dong: string[][] };
export interface TepDocx {
  muc: string[];
  /** word/document.xml nguyên văn. */
  xml: string;
  /** Các đoạn và bảng theo đúng thứ tự trong văn bản. */
  khoi: KhoiDocx[];
  /** Mọi chữ của văn bản, mỗi đoạn hoặc ô một dòng. */
  chu: string;
}
const chuCuaDoan = (xml: string): string =>
  [...xml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:t(?:\s[^>]*)?\/>|<w:br\s*\/>|<w:tab\s*\/>/g)]
    .map((m) => (m[0].startsWith('<w:br') ? '\n' : m[0].startsWith('<w:tab') ? '\t' : boXml(m[1] ?? '')))
    .join('');
const cacDoan = (xml: string): string[] => [...xml.matchAll(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>|<w:p(?:\s[^>]*)?\/>/g)].map((m) => chuCuaDoan(m[0]));

export function docDocx(tep: Buffer): TepDocx {
  const zip = docZip(tep);
  const than = zip.get('word/document.xml');
  if (!than) throw new Error('Tệp docx thiếu word/document.xml');
  const xml = than.toString('utf8');
  const khoi: KhoiDocx[] = [];
  for (const m of xml.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>|<w:p(?:\s[^>]*)?\/>/g)) {
    if (m[0].startsWith('<w:tbl>')) {
      khoi.push({
        loai: 'bang',
        dong: [...m[0].matchAll(/<w:tr(?:\s[^>]*)?>[\s\S]*?<\/w:tr>/g)].map((r) =>
          [...r[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map((c) => cacDoan(c[0]).join('\n')),
        ),
      });
    } else khoi.push({ loai: 'doan', chu: chuCuaDoan(m[0]) });
  }
  const chu = khoi.map((k) => (k.loai === 'doan' ? k.chu : k.dong.map((d) => d.join(' | ')).join('\n'))).join('\n');
  return { muc: [...zip.keys()], xml, khoi, chu };
}

/** Các bảng của văn bản nằm sau đề mục có chữ bắt đầu bằng `dauMuc` và trước đề mục kế tiếp ("1. ", "2. "...). */
export function bangSauMuc(tep: TepDocx, dauMuc: string): string[][][] {
  const dau = tep.khoi.findIndex((k) => k.loai === 'doan' && k.chu.startsWith(dauMuc));
  if (dau < 0) throw new Error(`Không thấy đề mục "${dauMuc}"`);
  const ra: string[][][] = [];
  for (const k of tep.khoi.slice(dau + 1)) {
    if (k.loai === 'doan' && /^\d\. /.test(k.chu)) break;
    if (k.loai === 'bang') ra.push(k.dong);
  }
  return ra;
}

/** Ô của tệp Word ghi "Chưa tính được": có đơn vị đã xác nhận trong phạm vi nhưng không đơn vị nào tính được (INFO-82, INFO-83). */
export const CHUA_TINH_DUOC = 'CHUA_TINH_DUOC';
export type ChuaTinhDuoc = typeof CHUA_TINH_DUOC;

/** "1.234,5" → 1234.5; "Chưa có số liệu" → null; "Chưa tính được" → CHUA_TINH_DUOC. Chữ khác thì ném lỗi, để test không lặng lẽ đọc sai. */
export function soTrongWord(chu: string): number | ChuaTinhDuoc | null {
  const s = chu.replace(/ \(tạm tính\)$/, '').trim();
  if (s === 'Chưa có số liệu') return null;
  if (chu === 'Chưa tính được') return CHUA_TINH_DUOC;
  if (!/^\d{1,3}(\.\d{3})*(,\d+)?$|^\d+(,\d+)?$/.test(s)) throw new Error(`Không phải số trong Word: "${chu}"`);
  return Number(s.replaceAll('.', '').replace(',', '.'));
}

// ---------- Đồ dựng sẵn ----------

export type TrangThaiDat = 'NHAP' | 'DA_GUI' | 'DA_XAC_NHAN' | 'TRA_LAI';

export interface BaoCaoDat {
  /** Theo mã ô. Số: có số (ô tiền tính bằng nghìn đồng). null: "chưa có số liệu". Không nêu: không có dòng nào. */
  so?: Record<string, number | null>;
  khoKhan?: string | null;
  deXuat?: string | null;
  /** Mã các việc thường xuyên đã ghi kết quả. */
  viec?: string[];
  /** Mặc định: trước hạn nộp của quý I/2027. */
  guiLuc?: Date;
}

/** Đặt thẳng một báo cáo quý vào CSDL ở trạng thái cần có (đường đi thật của báo cáo đã có test ở các tệp dot3-*). */
export async function datBaoCao(bo: BoThu, kyId: number, donViId: number, trangThai: TrangThaiDat, vao: BaoCaoDat = {}): Promise<number> {
  const luc = vao.guiLuc ?? new Date('2027-04-03T02:00:00.000Z');
  const chung = {
    trangThai,
    khoKhan: vao.khoKhan ?? null,
    deXuat: vao.deXuat ?? null,
    guiLuc: trangThai === 'NHAP' ? null : luc,
    xacNhanLuc: trangThai === 'DA_XAC_NHAN' ? luc : null,
  };
  const b = await bo.db.baoCaoKy.upsert({
    where: { donViId_kyId: { donViId, kyId } },
    create: { donViId, kyId, phienBan: 1, ...chung },
    update: { ...chung, phienBan: { increment: 1 } },
  });
  const chiTieu = new Map((await bo.db.chiTieu.findMany()).map((c) => [c.ma, c.id]));
  await bo.db.soLieu.deleteMany({ where: { baoCaoKyId: b.id } });
  for (const [ma, giaTri] of Object.entries(vao.so ?? {})) {
    const chiTieuId = chiTieu.get(ma);
    if (chiTieuId === undefined) throw new Error(`Không có ô ${ma}`);
    await bo.db.soLieu.create({
      data: { baoCaoKyId: b.id, chiTieuId, giaTri: giaTri === null ? null : BigInt(giaTri), lyDoTrong: giaTri === null ? 'Chưa tổng hợp xong (mẫu).' : null },
    });
  }
  await bo.db.ketQuaViec.deleteMany({ where: { baoCaoKyId: b.id } });
  for (const ma of vao.viec ?? []) {
    const nv = await bo.db.nhiemVu.findUniqueOrThrow({ where: { ma } });
    await bo.db.ketQuaViec.create({ data: { baoCaoKyId: b.id, nhiemVuId: nv.id, noiDung: `Kết quả mẫu của ${ma}.` } });
  }
  return b.id;
}

/** Đủ 12 số chung từ một hàm theo mã ô. */
export const muoiHaiSo = (cua: (ma: string, i: number) => number | null): Record<string, number | null> =>
  Object.fromEntries(MUOI_HAI_SO.map((ma, i) => [ma, cua(ma, i)]));

export interface DonViDot5 {
  id: number;
  ten: string;
  loai: LoaiDonVi;
  /** null: đơn vị không có tài khoản. */
  tk: (TaiKhoanThu & { k: Khach }) | null;
}
export interface BoDot5 {
  bo: BoThu;
  ky: KyDot3;
  quanTri: TaiKhoanThu & { k: Khach; nguoi: NguoiThucHien };
  thamDinh: TaiKhoanThu & { k: Khach };
  lanhDao: TaiKhoanThu & { k: Khach };
  /** Thêm một đơn vị; `tenDangNhap` null thì không có tài khoản. */
  themDonVi(
    ten: string,
    tenDangNhap: string | null,
    them?: { loai?: LoaiDonVi; mucViecRieng?: string | null; bieuSoRieng?: BieuSoRieng | null; laMau?: boolean },
  ): Promise<DonViDot5>;
  /** Đặt trạng thái của một kỳ thẳng vào CSDL. */
  datKy(kyId: number, trangThai: 'CHUA_MO' | 'DANG_MO' | 'DA_KHOA'): Promise<void>;
  dong(): Promise<void>;
}

/**
 * Ứng dụng thử với danh mục 79 việc, 20 chỉ tiêu, kỳ số liệu nền và bốn kỳ quý 2027 (chưa mở), ba tài khoản của Ban và
 * Quản trị. Kho tệp nằm trong thư mục tạm của lượt chạy. `laMau`: hai tài khoản của Ban là tài khoản mẫu.
 */
export async function dungBoDot5(them: { env?: Record<string, unknown>; laMau?: boolean } = {}): Promise<BoDot5> {
  const bo = await dungUngDung({
    env: { SESSION_IDLE_MINUTES: 1440, SESSION_ABSOLUTE_HOURS: 24, THU_MUC_TEP: path.join(inject('thuMucTam'), `tep-dot5-${randomUUID()}`), ...them.env },
  });
  const mk = matKhauMoi();
  const qt = await bo.dv.taiKhoan.taoQuanTriBanDau(mk);
  const quanTri: TaiKhoanThu = { id: qt.id, tenDangNhap: 'quantri', matKhau: mk, quyen: 'QUAN_TRI', donViId: null };
  const laMau = them.laMau ?? false;
  const td = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_thamdinh_mau', quyen: 'THAM_DINH', hoTen: 'Cán bộ Phòng 2 (mẫu)', laMau });
  const ld = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_lanhdao_mau', quyen: 'LANH_DAO', hoTen: 'Lãnh đạo Ban (mẫu)', laMau });
  const ky = await khoiTaoDot3(bo);
  return {
    bo,
    ky,
    quanTri: { ...quanTri, k: await vao(bo.app, 'quantri', mk), nguoi: nguoiCua(quanTri) },
    thamDinh: { ...td, k: await vao(bo.app, td.tenDangNhap, td.matKhau) },
    lanhDao: { ...ld, k: await vao(bo.app, ld.tenDangNhap, ld.matKhau) },
    async themDonVi(ten, tenDangNhap, t = {}) {
      const loai = t.loai ?? 'XA_PHUONG';
      if (tenDangNhap === null) {
        const d = await taoDonVi(bo.db, { ten, ...t });
        return { id: d.id, ten, loai, tk: null };
      }
      const tk = await taoDonViCoTaiKhoan(bo.db, ten, tenDangNhap, t);
      return { id: tk.donViId!, ten, loai, tk: { ...tk, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau) } };
    },
    async datKy(kyId, trangThai) {
      await bo.db.kyBaoCao.update({ where: { id: kyId }, data: { trangThai } });
    },
    async dong() {
      await bo.dong();
      rmSync(bo.env.THU_MUC_TEP, { recursive: true, force: true });
      veNgayThat();
    },
  };
}

// ---------- Bộ dữ liệu K: tự tạo, có báo cáo ở cả bốn trạng thái, đơn vị không nhập số, ô chưa có số liệu, mẫu số 0 ----------
//
// Ngày nghiệp vụ dùng với bộ này: 15/07/2027. Quý I/2027 đã khóa, quý II/2027 đang mở, quý III và IV chưa mở.
// Mọi số ở đây do test đặt; số kỳ vọng trong các tệp test được tính lại từ chính các bảng này bằng quy tắc của đặc tả,
// không gọi bộ tính của hệ thống.

export const NGAY_K = '2027-07-15';
export type TenK = 'K1' | 'K2' | 'K3' | 'K4' | 'K5' | 'K6' | 'K7' | 'S1' | 'S2' | 'S3' | 'UB' | 'CA' | 'BNC' | 'TC';

export const DON_VI_K: Record<TenK, { ten: string; tenDangNhap: string | null; loai: LoaiDonVi; mucViecRieng?: string; bieuSoRieng?: BieuSoRieng }> = {
  K1: { ten: 'Xã Mẫu K1', tenDangNhap: 'dux_k1', loai: 'XA_PHUONG' },
  K2: { ten: 'Xã Mẫu K2', tenDangNhap: 'dux_k2', loai: 'XA_PHUONG' },
  K3: { ten: 'Xã Mẫu K3', tenDangNhap: 'dux_k3', loai: 'XA_PHUONG' },
  K4: { ten: 'Xã Mẫu K4', tenDangNhap: 'dux_k4', loai: 'XA_PHUONG' },
  K5: { ten: 'Xã Mẫu K5', tenDangNhap: 'dux_k5', loai: 'XA_PHUONG' },
  K6: { ten: 'Xã Mẫu K6', tenDangNhap: 'dux_k6', loai: 'XA_PHUONG' },
  // Không có tài khoản: không phải khai dự án, nhà đất.
  K7: { ten: 'Xã Mẫu K7', tenDangNhap: null, loai: 'XA_PHUONG' },
  S1: { ten: 'Sở Mẫu K1', tenDangNhap: 'so_k1', loai: 'SO_NGANH' },
  S2: { ten: 'Sở Mẫu K2', tenDangNhap: 'so_k2', loai: 'SO_NGANH' },
  S3: { ten: 'Sở Mẫu K3', tenDangNhap: 'so_k3', loai: 'SO_NGANH' },
  // Nhóm IV.3 miễn việc chung: đơn vị KHÔNG nhập 12 số chung, nhưng vẫn nộp báo cáo quý.
  UB: { ten: 'Cơ quan Mẫu K UB', tenDangNhap: 'cq_kub', loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.3' },
  CA: { ten: 'Cơ quan Mẫu K CA', tenDangNhap: 'cq_kca', loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.4', bieuSoRieng: 'CONG_AN' },
  BNC: { ten: 'Cơ quan Mẫu K BNC', tenDangNhap: 'cq_kbnc', loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.7,IV.1' },
  TC: { ten: 'Cơ quan Mẫu K TC', tenDangNhap: 'cq_ktc', loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.8' },
};
/** Đơn vị phải nhập 12 số chung: mọi đơn vị trừ UB. */
export const NHAP_SO_K = (Object.keys(DON_VI_K) as TenK[]).filter((t) => t !== 'UB');

const day = (...v: (number | null)[]): Record<string, number | null> => muoiHaiSo((_, i) => v[i]!);
const deu = (n: number): Record<string, number | null> => muoiHaiSo((ma) => ((O_TIEN as readonly string[]).includes(ma) ? n * 1000 : n));

export interface BaoCaoK extends BaoCaoDat {
  trangThai: TrangThaiDat;
  so: Record<string, number | null>;
}
/** Báo cáo theo quý (1, 2) rồi theo đơn vị. Thứ tự số: S01..S12; S07, S08 là nghìn đồng. */
export const BAO_CAO_K: Record<1 | 2, Partial<Record<TenK, BaoCaoK>>> = {
  1: {
    // S01 = 500: cao bất thường trong năm xã có báo cáo đã gửi hoặc đã xác nhận.
    K1: { trangThai: 'DA_XAC_NHAN', so: day(500, 4, 6, 2, 1, 3, 12_500, 4_000, 7, 2, 5, 1), khoKhan: 'Khó khăn mẫu của K1 quý I.' },
    // S03 và S12 "chưa có số liệu".
    K2: { trangThai: 'DA_XAC_NHAN', so: day(5, 2, null, 0, 0, 1, 3_000, 3_000, 2, 1, 1, null), viec: ['CHUNG-03'] },
    // Mọi ô bằng 0: số 0 khác "chưa có số liệu"; cùng số liệu nền 0 thì hai mẫu số của tỷ lệ bằng 0.
    K3: { trangThai: 'DA_XAC_NHAN', so: deu(0) },
    // Báo cáo đã xác nhận nhưng số liệu nền chưa xác nhận: sáu số tự tính chưa tính được.
    K4: { trangThai: 'DA_XAC_NHAN', so: day(6, 1, 3, 1, 1, 2, 5_000, 1_000, 4, 0, 2, 2), deXuat: 'Đề xuất mẫu của K4 quý I.' },
    K5: { trangThai: 'DA_GUI', so: day(4, 9, 90, 9, 9, 3, 900_000, 100_000, 30, 3, 9, 9), khoKhan: 'Khó khăn mẫu của K5 (chờ xác nhận).', deXuat: 'Đề xuất mẫu của K5.' },
    K6: { trangThai: 'TRA_LAI', so: deu(77), khoKhan: 'Khó khăn mẫu của K6 (bị trả lại, không được hiện).' },
    K7: { trangThai: 'NHAP', so: deu(55), khoKhan: 'Khó khăn mẫu của K7 (nháp, không được hiện).' },
    S1: { trangThai: 'DA_XAC_NHAN', so: day(10, 3, 8, 2, 2, 0, 20_000, 5_000, 6, 1, 3, 4), deXuat: 'Đề xuất mẫu của sở K1.' },
    S2: { trangThai: 'DA_GUI', so: deu(20) },
    UB: { trangThai: 'DA_XAC_NHAN', so: {}, khoKhan: 'Khó khăn mẫu của cơ quan không nhập số.' },
    CA: { trangThai: 'DA_XAC_NHAN', so: { ...day(2, 2, 2, 1, 0, 1, 1_500, 500, 3, 1, 2, 1), CA1: 4, CA2: null } },
    BNC: { trangThai: 'DA_XAC_NHAN', so: day(1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0) },
  },
  2: {
    K1: { trangThai: 'DA_XAC_NHAN', so: day(8, 1, 2, 1, 0, 1, 2_000, 6_000, 1, 0, 3, 0) },
    K2: { trangThai: 'DA_GUI', so: deu(3), khoKhan: 'Khó khăn mẫu của K2 quý II.' },
    K3: { trangThai: 'NHAP', so: deu(9) },
    K4: { trangThai: 'TRA_LAI', so: deu(8) },
    S1: { trangThai: 'DA_XAC_NHAN', so: day(1, 1, 1, 0, 0, 2, 0, 15_000, 0, 0, 2, 1) },
    CA: { trangThai: 'DA_GUI', so: { ...deu(6), CA1: 1, CA2: 1 } },
  },
};

/** Số liệu nền: tiền là nghìn đồng. Không nêu: đơn vị chưa có bản ghi. */
export const NEN_K: Partial<Record<TenK, { trangThai: TrangThaiDat; thuHoiNghin: number | null; donTon: number | null }>> = {
  K1: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: 10_000, donTon: 5 },
  K2: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: 0, donTon: 0 },
  K3: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: 0, donTon: 0 },
  K4: { trangThai: 'DA_GUI', thuHoiNghin: 7_000, donTon: 2 },
  K5: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: 1_000, donTon: 1 },
  K6: { trangThai: 'TRA_LAI', thuHoiNghin: 500, donTon: 1 },
  // Đã xác nhận nhưng "chưa có số liệu" ở tiền còn phải thu hồi: ba số thu hồi chưa tính được, ba số đơn tính được.
  S1: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: null, donTon: 4 },
  S2: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: 2_000, donTon: 2 },
  S3: { trangThai: 'NHAP', thuHoiNghin: 1, donTon: 1 },
  CA: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: 3_000, donTon: 3 },
  BNC: { trangThai: 'DA_XAC_NHAN', thuHoiNghin: 0, donTon: 0 },
};

export interface BoK extends BoDot5 {
  dv: Record<TenK, DonViDot5>;
  /** id báo cáo đã đặt: "1:K1" → id. */
  idBaoCao: Map<string, number>;
  /** Đặt lại một báo cáo của bộ K với số khác (giữ nguyên trạng thái trừ khi nêu). */
  datLai(quy: 1 | 2, ten: TenK, sua: Partial<BaoCaoK>): Promise<number>;
}

/** Dựng bộ K. Người gọi tự đặt ngày nghiệp vụ `NGAY_K` (datNgayNghiepVu) trước khi gọi các đường dẫn. */
export async function dungBoK(them: Parameters<typeof dungBoDot5>[0] = {}): Promise<BoK> {
  const b = await dungBoDot5(them);
  const dv = {} as Record<TenK, DonViDot5>;
  for (const [ma, d] of Object.entries(DON_VI_K) as [TenK, (typeof DON_VI_K)[TenK]][]) {
    dv[ma] = await b.themDonVi(d.ten, d.tenDangNhap, {
      loai: d.loai,
      ...(d.mucViecRieng ? { mucViecRieng: d.mucViecRieng } : {}),
      ...(d.bieuSoRieng ? { bieuSoRieng: d.bieuSoRieng } : {}),
    });
  }
  await b.datKy(b.ky.nen, 'DANG_MO');
  await b.datKy(b.ky.quy[1], 'DA_KHOA');
  await b.datKy(b.ky.quy[2], 'DANG_MO');
  for (const [ma, n] of Object.entries(NEN_K) as [TenK, NonNullable<(typeof NEN_K)[TenK]>][]) {
    await datNenDaXacNhan(b.bo, b.ky, dv[ma].id, { thuHoiNghin: n.thuHoiNghin, donTon: n.donTon }, n.trangThai);
  }
  const idBaoCao = new Map<string, number>();
  for (const quy of [1, 2] as const) {
    for (const [ma, bc] of Object.entries(BAO_CAO_K[quy]) as [TenK, BaoCaoK][]) {
      const { trangThai, ...con } = bc;
      // Báo cáo quý II gửi sau hạn quý I nhưng trước hạn quý II (10/7/2027).
      idBaoCao.set(`${quy}:${ma}`, await datBaoCao(b.bo, b.ky.quy[quy], dv[ma].id, trangThai, { ...con, guiLuc: new Date(quy === 1 ? '2027-04-03T02:00:00.000Z' : '2027-07-05T02:00:00.000Z') }));
    }
  }
  return {
    ...b,
    dv,
    idBaoCao,
    async datLai(quy, ten, sua) {
      const goc = BAO_CAO_K[quy][ten];
      if (!goc) throw new Error(`Bộ K không có báo cáo quý ${quy} của ${ten}`);
      const { trangThai, ...con } = { ...goc, ...sua };
      return datBaoCao(b.bo, b.ky.quy[quy], dv[ten].id, trangThai, { ...con, guiLuc: new Date(quy === 1 ? '2027-04-03T02:00:00.000Z' : '2027-07-05T02:00:00.000Z') });
    },
  };
}

/** Bảng đầu tiên đứng sau đoạn văn có chữ bắt đầu bằng `dauDoan`. */
export function bangSauDoan(tep: TepDocx, dauDoan: string): string[][] {
  const dau = tep.khoi.findIndex((k) => k.loai === 'doan' && k.chu.startsWith(dauDoan));
  if (dau < 0) throw new Error(`Không thấy đoạn "${dauDoan}"`);
  const b = tep.khoi.slice(dau + 1).find((k) => k.loai === 'bang');
  if (!b || b.loai !== 'bang') throw new Error(`Sau đoạn "${dauDoan}" không có bảng nào`);
  return b.dong;
}

/** "25%" → 25; "Không phát sinh" → 'KHONG_PHAT_SINH'; "Chưa có số liệu" → null; "Chưa tính được" → CHUA_TINH_DUOC. */
export function tyLeTrongWord(chu: string): number | 'KHONG_PHAT_SINH' | ChuaTinhDuoc | null {
  const s = chu.replace(/ \(tạm tính\)$/, '').trim();
  if (s === 'Chưa có số liệu') return null;
  if (chu === 'Chưa tính được') return CHUA_TINH_DUOC;
  if (s === 'Không phát sinh') return 'KHONG_PHAT_SINH';
  const m = /^(\d+(?:,\d)?)%$/.exec(s);
  if (!m) throw new Error(`Không phải tỷ lệ trong Word: "${chu}"`);
  return Number(m[1]!.replace(',', '.'));
}
/** Phần trăm làm tròn một chữ số thập phân, như tệp Excel và Word ghi. */
export const phanTramMotLe = (tu: number, mau: number): number => Math.round((tu * 1000) / mau) / 10;

// ---------- Bộ mẫu đầy đủ của mocks/ (đúng các tệp mà lệnh `npm run du-lieu-mau` nạp) ----------

const GOC_KHO = path.resolve(import.meta.dirname, '..', '..');
const docThoMau = (ten: string): Buffer => readFileSync(path.join(GOC_KHO, 'mocks', ten));
const docJsonMau = (ten: string): unknown => JSON.parse(docThoMau(ten).toString('utf8'));
type VaoMauDu = Required<VaoNapMau> & Required<VaoBaoCaoMau> & Required<VaoTaiSanMau>;
export const docMocks = (): VaoMauDu =>
  ({
    donVi: docJsonMau('don-vi-mau.json'),
    taiKhoanBan: docJsonMau('tai-khoan-ban-mau.json'),
    viec: docJsonMau('viec-mau.json'),
    soLieuNen: docJsonMau('so-lieu-nen-mau.json'),
    tepMinhHoa: docThoMau('tep-minh-hoa.pdf'),
    baoCao: docJsonMau('bao-cao-mau.json'),
    tepMinhHoa2: docThoMau('tep-minh-hoa-2.pdf'),
    taiSan: docJsonMau('tai-san-mau.json'),
  }) as VaoMauDu;

export const NGAY_MAU = '2027-07-15';
export const CUM_XOA_MAU = 'XOA DU LIEU MAU';

export interface BoMau {
  bo: BoThu;
  ket: KetQuaNapMau;
  /** Đăng nhập một tài khoản mẫu bằng mật khẩu tạm (chỉ có trong bộ nhớ), đổi mật khẩu ngay. */
  vaoMau(tenDangNhap: string): Promise<Khach>;
  /** Một Quản trị thật mới, đã đăng nhập. */
  quanTriMoi(): Promise<Khach>;
  dong(): Promise<void>;
}

/** Ứng dụng thử ở ngày giả lập 15/07/2027 với bộ mẫu đầy đủ đã nạp. */
export async function dungBoMau(): Promise<BoMau> {
  const bo = await dungUngDung({
    env: { SESSION_IDLE_MINUTES: 1440, SESSION_ABSOLUTE_HOURS: 24, NGAY_GIA_LAP: NGAY_MAU, THU_MUC_TEP: path.join(inject('thuMucTam'), `tep-mau5-${randomUUID()}`) },
  });
  const ket = await bo.dv.duLieuMau.nap(docMocks());
  return {
    bo,
    ket,
    async vaoMau(tenDangNhap) {
      const t = ket.taiKhoanThu.find((x) => x.tenDangNhap === tenDangNhap);
      if (!t) throw new Error(`Không có mật khẩu tạm của ${tenDangNhap}`);
      const k = new Khach(bo.app);
      if ((await k.dangNhap(tenDangNhap, t.matKhauTam)).status !== 200) throw new Error(`Không đăng nhập được ${tenDangNhap}`);
      if ((await k.doiMatKhau(t.matKhauTam, matKhauMoi())).status !== 200) throw new Error(`Không đổi được mật khẩu của ${tenDangNhap}`);
      return k;
    },
    async quanTriMoi() {
      const qt = await taoTaiKhoan(bo.db, { tenDangNhap: `qt_${randomUUID().slice(0, 8)}`, quyen: 'QUAN_TRI' });
      return vao(bo.app, qt.tenDangNhap, qt.matKhau);
    },
    async dong() {
      await bo.dong();
      rmSync(bo.env.THU_MUC_TEP, { recursive: true, force: true });
      veNgayThat();
    },
  };
}
