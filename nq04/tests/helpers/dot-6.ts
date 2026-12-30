// Dùng chung cho các test của đợt 6 (ARCHITECTURE.md mục 21): quản trị danh mục, ngưỡng, sửa đơn vị, sao lưu, phục hồi.
// Không có mật khẩu, tên đơn vị thật hay nội dung văn bản thật nào trong tệp này.
import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';
import type { Response } from 'supertest';
import { inject } from 'vitest';
import type { NguongCanhBao } from '@/core/canh-bao';
import type { BieuSoRieng, ChuKy, KieuChiTieu, LoaiDonVi } from '@/core/kieu';
import type { BieuSoLieuQuanTri, ChiTieuQuanTri, DanhMucQuanTri, DonViDeSua, NguongQuanTri, NhiemVuQuanTri } from '@/core/kieu-quan-tri';
import { data } from './dot-5';
import type { Khach } from './khach';
import type { BoThu } from './ung-dung';

/** Mười hai hành động nhật ký của đợt 6, chép tay từ dòng "Mã nhật ký thêm" của ARCHITECTURE.md mục 21.9 (không lấy từ mã). */
export const MA_DOT_6 = [
  'danh_muc.them_viec',
  'danh_muc.sua_viec',
  'danh_muc.an_viec',
  'danh_muc.hien_viec',
  'danh_muc.them_o',
  'danh_muc.sua_o',
  'danh_muc.an_o',
  'danh_muc.hien_o',
  'cau_hinh.sua',
  'don_vi.sua',
  'sao_luu.tao',
  'sao_luu.phuc_hoi',
] as const;

/** Hai mươi tuyến của mục 21.9, chép tay từ kiến trúc (không sinh từ mã). */
export const HAI_MUOI_TUYEN = [
  'GET /api/quan-tri/nhiem-vu',
  'POST /api/quan-tri/nhiem-vu/xem-truoc',
  'POST /api/quan-tri/chi-tieu/xem-truoc',
  'POST /api/quan-tri/nhiem-vu',
  'PUT /api/quan-tri/nhiem-vu/:id',
  'POST /api/quan-tri/nhiem-vu/:id/an',
  'POST /api/quan-tri/nhiem-vu/:id/hien',
  'GET /api/quan-tri/chi-tieu',
  'POST /api/quan-tri/chi-tieu',
  'PUT /api/quan-tri/chi-tieu/:id',
  'POST /api/quan-tri/chi-tieu/:id/an',
  'POST /api/quan-tri/chi-tieu/:id/hien',
  'GET /api/quan-tri/nguong',
  'PUT /api/quan-tri/nguong',
  'POST /api/quan-tri/nguong/mac-dinh',
  'GET /api/quan-tri/don-vi/:id',
  'POST /api/quan-tri/don-vi/:id/xem-truoc-sua',
  'PUT /api/quan-tri/don-vi/:id',
  'GET /api/quan-tri/sao-luu',
  'POST /api/quan-tri/sao-luu',
] as const;

/** Tám ô hệ thống của mục 21.4, chép tay từ kiến trúc. */
export const TAM_O_HE_THONG = ['S03', 'S04', 'S05', 'S07', 'S08', 'S09', 'S10', 'S11'] as const;

/** Sáu ngưỡng mặc định của mục 21.5 (và 18.2), chép tay từ kiến trúc; `tyTrong` là tỷ lệ, trang nhập theo phần trăm. */
export const NGUONG_GOC_6: NguongCanhBao = {
  cao: { boiSo: 10, tyTrong: 0.5, soDonViToiThieu: 5, giaTriToiThieu: 10 },
  tangGiam: { boiSo: 5, giaTriToiThieu: 10 },
};

// ---------- Thân lệnh ----------

export interface ThanViec {
  noiDung: string;
  tenRutGon: string | null;
  canNop: string;
  hanNgay: string | null;
  chuKy: ChuKy;
  batBuocBanPdf: boolean;
  chiDanhDauMat: boolean;
}
/** `them` nhận cả giá trị sai kiểu (test cố ý gửi thân lệnh hỏng); khi đó kết quả không còn mang kiểu `ThanViec`. */
export function thanViec(them?: Partial<ThanViec>): ThanViec;
export function thanViec(them: Record<string, unknown>): Record<string, unknown>;
export function thanViec(them: object = {}): unknown {
  return {
    noiDung: 'Nhiệm vụ mẫu thêm ở đợt 6.',
    tenRutGon: 'Việc mẫu đợt 6',
    canNop: 'Báo cáo kết quả (mẫu).',
    hanNgay: null,
    chuKy: 'MOI_QUY',
    batBuocBanPdf: false,
    chiDanhDauMat: false,
    ...them,
  };
}

export interface ThanO {
  ma: string;
  ten: string;
  donViTinh: string;
  kieu: KieuChiTieu;
  bieuSoRieng: BieuSoRieng | null;
  canCu: string;
  aiBao: string | null;
}
export function thanO(them?: Partial<ThanO>): ThanO;
export function thanO(them: Record<string, unknown>): Record<string, unknown>;
export function thanO(them: object = {}): unknown {
  return {
    ma: 'S13',
    ten: 'Số vụ việc mẫu thêm ở đợt 6',
    donViTinh: 'Vụ',
    kieu: 'DEM',
    bieuSoRieng: null,
    canCu: 'Căn cứ mẫu của đợt 6.',
    aiBao: null,
    ...them,
  };
}

export interface ThanDonVi {
  ten: string;
  loai: LoaiDonVi;
  mucViecRieng: string[];
  bieuSoRieng: BieuSoRieng | null;
}

// ---------- Gọi hai mươi tuyến ----------

const G = '/api/quan-tri';
export const dsViec = async (k: Khach): Promise<DanhMucQuanTri> => data(await k.get(`${G}/nhiem-vu`));
export const dsO = async (k: Khach): Promise<BieuSoLieuQuanTri> => data(await k.get(`${G}/chi-tieu`));
export const goiThemViec = (k: Khach, than: unknown): Promise<Response> => k.post(`${G}/nhiem-vu`, than);
export const goiSuaViec = (k: Khach, id: number, than: unknown): Promise<Response> => k.goi('PUT', `${G}/nhiem-vu/${id}`, { body: than });
export const goiAnViec = (k: Khach, id: number, phienBan: number): Promise<Response> => k.post(`${G}/nhiem-vu/${id}/an`, { phienBan });
export const goiHienViec = (k: Khach, id: number, phienBan: number): Promise<Response> => k.post(`${G}/nhiem-vu/${id}/hien`, { phienBan });
export const goiThemO = (k: Khach, than: unknown): Promise<Response> => k.post(`${G}/chi-tieu`, than);
export const goiSuaO = (k: Khach, id: number, than: unknown): Promise<Response> => k.goi('PUT', `${G}/chi-tieu/${id}`, { body: than });
export const goiAnO = (k: Khach, id: number, phienBan: number): Promise<Response> => k.post(`${G}/chi-tieu/${id}/an`, { phienBan });
export const goiHienO = (k: Khach, id: number, phienBan: number): Promise<Response> => k.post(`${G}/chi-tieu/${id}/hien`, { phienBan });
export const docNguong = async (k: Khach): Promise<NguongQuanTri> => data(await k.get(`${G}/nguong`));
export const goiSuaNguong = (k: Khach, than: unknown): Promise<Response> => k.goi('PUT', `${G}/nguong`, { body: than });
export const docDonViSua = async (k: Khach, id: number): Promise<DonViDeSua> => data(await k.get(`${G}/don-vi/${id}`));
export const goiXemTruocDonVi = (k: Khach, id: number, than: unknown): Promise<Response> => k.post(`${G}/don-vi/${id}/xem-truoc-sua`, than);
export const goiSuaDonVi = (k: Khach, id: number, than: unknown): Promise<Response> => k.goi('PUT', `${G}/don-vi/${id}`, { body: than });

/** Thêm một việc qua API, đòi 201. `nhom`: mã nhóm ("CHUNG", "HDND"...). */
export async function themViec(bo: BoThu, k: Khach, nhom: string, them: Record<string, unknown> = {}): Promise<NhiemVuQuanTri> {
  const nhomId = (await bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: nhom } })).id;
  return data(await goiThemViec(k, { ...thanViec(them), nhomId }), 201);
}
/** Thêm một ô qua API, đòi 201. */
export async function themO(k: Khach, tuKyId: number, them: Record<string, unknown> = {}): Promise<ChiTieuQuanTri> {
  return data(await goiThemO(k, { ...thanO(them), tuKyId }), 201);
}
/** Thân lệnh sửa lấy từ chính dòng đang có (như trang vẫn làm), chỉ đổi phần nêu ở `sua`. */
export const thanSuaViec = (v: NhiemVuQuanTri, sua: Record<string, unknown> = {}): Record<string, unknown> => ({
  noiDung: v.noiDung,
  tenRutGon: v.tenRutGon,
  canNop: v.canNop,
  hanNgay: v.hanNgay,
  chuKy: v.chuKy,
  batBuocBanPdf: v.batBuocBanPdf,
  chiDanhDauMat: v.chiDanhDauMat,
  phienBan: v.phienBan,
  ...sua,
});
export const thanSuaO = (o: ChiTieuQuanTri, sua: Record<string, unknown> = {}): Record<string, unknown> => ({
  ma: o.ma,
  ten: o.ten,
  donViTinh: o.donViTinh,
  kieu: o.kieu,
  bieuSoRieng: o.bieuSoRieng,
  canCu: o.canCu,
  aiBao: o.aiBao,
  phienBan: o.phienBan,
  ...sua,
});
export const thanSuaDonVi = (d: DonViDeSua, sua: Record<string, unknown> = {}): Record<string, unknown> => ({
  ten: d.ten,
  loai: d.loai,
  mucViecRieng: d.mucViecRieng,
  bieuSoRieng: d.bieuSoRieng,
  phienBan: d.phienBan,
  ...sua,
});
export const timViec = async (k: Khach, ma: string): Promise<NhiemVuQuanTri> => {
  const v = (await dsViec(k)).nhom.flatMap((n) => n.nhiemVu).find((x) => x.ma === ma);
  if (!v) throw new Error(`Danh mục quản trị không có việc ${ma}`);
  return v;
};
export const timO = async (k: Khach, ma: string): Promise<ChiTieuQuanTri> => {
  const o = (await dsO(k)).chiTieu.find((x) => x.ma === ma);
  if (!o) throw new Error(`Biểu số liệu quản trị không có ô ${ma}`);
  return o;
};

// ---------- Chụp CSDL, chụp thư mục ----------

/** Mọi bảng của CSDL (trừ bảng nêu ở `tru`), mỗi bảng là mảng dòng xếp theo rowid; BigInt, Buffer đổi sang chuỗi để so được. */
export function chupCsdl(tep: string, tru: readonly string[] = []): Record<string, unknown[]> {
  const db = new Database(tep, { readonly: true, fileMustExist: true });
  try {
    db.defaultSafeIntegers(true);
    const bang = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").pluck().all() as string[]).filter(
      (b) => !tru.includes(b),
    );
    const ra: Record<string, unknown[]> = {};
    for (const b of bang) {
      ra[b] = (db.prepare(`SELECT * FROM "${b}" ORDER BY rowid`).all() as Record<string, unknown>[]).map((d) =>
        Object.fromEntries(Object.entries(d).map(([k, v]) => [k, typeof v === 'bigint' ? `${v}n` : Buffer.isBuffer(v) ? `hex:${v.toString('hex')}` : v])),
      );
    }
    return ra;
  } finally {
    db.close();
  }
}
/** Mọi bảng của CSDL của bộ thử, đọc qua một kết nối riêng chỉ đọc (thấy cả phần còn nằm trong WAL). */
export const chupBo = (bo: BoThu, tru: readonly string[] = []): Promise<Record<string, unknown[]>> => Promise.resolve(chupCsdl(bo.csdl.tep, tru));

export const bam = (b: Buffer): string => createHash('sha256').update(b).digest('hex');

/** Mọi mục dưới `goc` (đệ quy, không đi theo liên kết): đường dẫn tương đối → "thu-muc", "lien-ket" hoặc SHA-256 của tệp. */
export function chupThuMuc(goc: string): Map<string, string> {
  const ra = new Map<string, string>();
  const di = (thuMuc: string): void => {
    for (const ten of readdirSync(thuMuc).sort()) {
      const p = path.join(thuMuc, ten);
      const td = path.relative(goc, p).split(path.sep).join('/');
      const st = lstatSync(p);
      if (st.isSymbolicLink()) ra.set(td, 'lien-ket');
      else if (st.isDirectory()) {
        ra.set(`${td}/`, 'thu-muc');
        di(p);
      } else ra.set(td, bam(readFileSync(p)));
    }
  };
  if (existsSync(goc)) di(goc);
  return ra;
}
/** Quyền (ba chữ số bát phân) của một tệp hay thư mục. */
export const quyenCua = (p: string): string => (lstatSync(p).mode & 0o777).toString(8).padStart(3, '0');

/** Một thư mục tạm mới tinh (đã tạo) trong thư mục tạm của lượt chạy: không bao giờ nằm trong kho mã. */
export function thuMucMoi(ten: string): string {
  const p = path.join(inject('thuMucTam'), `${ten}-${randomUUID()}`);
  mkdirSync(p, { recursive: true });
  return p;
}
/** Như trên nhưng CHƯA tạo: để thử chỗ mã phải tự tạo thư mục. */
export const duongDanMoi = (ten: string): string => path.join(inject('thuMucTam'), `${ten}-${randomUUID()}`);

// ---------- Tiến trình con: chạy đúng tệp lệnh thật ----------

export const GOC = path.resolve(import.meta.dirname, '..', '..');
export const TSX_CLI = path.join(path.dirname(createRequire(import.meta.url).resolve('tsx/package.json')), 'dist', 'cli.mjs');
/** Dùng với `node --import`: chạy tệp .ts mà không qua tiến trình trung gian của tsx (tín hiệu tới thẳng máy chủ). */
export const TSX_NAP = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;

export interface KetQuaLenh {
  ma: number | null;
  ra: string;
  loi: string;
}
/** Môi trường của một tiến trình con: CSDL, kho tệp, thư mục sao lưu đều do người gọi chỉ ra, không bao giờ là của kho mã. */
export const moiTruongCon = (v: { tepCsdl: string; thuMucTep: string; thuMucSaoLuu: string }, them: Record<string, string> = {}): NodeJS.ProcessEnv => ({
  ...process.env,
  DATABASE_URL: `file:${v.tepCsdl}`,
  THU_MUC_TEP: v.thuMucTep,
  THU_MUC_SAO_LUU: v.thuMucSaoLuu,
  SAO_LUU_TU_DONG_GIO: '',
  HOST: '127.0.0.1',
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  ...them,
});
/** Chạy `tsx <tệp>` (đường dẫn tính từ nq04/) như `npm run ...`, gửi `vao` qua stdin. */
export function chayTep(tep: string, moiTruong: NodeJS.ProcessEnv, vao = '', thamSo: string[] = []): KetQuaLenh {
  const r = spawnSync(process.execPath, [TSX_CLI, path.join(GOC, tep), ...thamSo], { cwd: GOC, input: vao, encoding: 'utf8', timeout: 110_000, env: moiTruong });
  return { ma: r.status, ra: r.stdout ?? '', loi: r.stderr ?? '' };
}
/** Một cổng đang trống trên 127.0.0.1. */
export function congTrong(): Promise<number> {
  return new Promise((xong, hong) => {
    const s = net.createServer();
    s.once('error', hong);
    s.listen(0, '127.0.0.1', () => {
      const cong = (s.address() as net.AddressInfo).port;
      s.close(() => xong(cong));
    });
  });
}
const ngu = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));
export interface MayChuCon {
  con: ChildProcess;
  cong: number;
  daLen: boolean;
  ra: () => string;
  loi: () => string;
  /** Gửi tín hiệu tắt rồi chờ tiến trình thoát; trả mã thoát. */
  tat(tinHieu?: NodeJS.Signals): Promise<number | null>;
}
/** Bật máy chủ thật (src/api/server.ts) ở một cổng trống; chờ tới khi in "Hệ thống đã chạy" hoặc tự thoát. */
export async function batMayChuCon(moiTruong: NodeJS.ProcessEnv, cong?: number): Promise<MayChuCon> {
  const c = cong ?? (await congTrong());
  const con = spawn(process.execPath, ['--import', TSX_NAP, path.join(GOC, 'src', 'api', 'server.ts')], { cwd: GOC, env: { ...moiTruong, PORT: String(c) }, stdio: ['ignore', 'pipe', 'pipe'] });
  let ra = '';
  let loi = '';
  con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
  con.stderr!.on('data', (d: Buffer) => (loi += d.toString('utf8')));
  for (let i = 0; i < 600 && con.exitCode === null && !ra.includes('Hệ thống đã chạy'); i++) await ngu(100);
  await ngu(50);
  return {
    con,
    cong: c,
    daLen: ra.includes('Hệ thống đã chạy'),
    ra: () => ra,
    loi: () => loi,
    async tat(tinHieu = 'SIGTERM') {
      if (con.exitCode !== null || con.signalCode !== null) return con.exitCode;
      const xong = new Promise<number | null>((ok) => con.once('exit', (ma) => ok(ma)));
      con.kill(tinHieu);
      const het = setTimeout(() => con.kill('SIGKILL'), 15_000);
      const ma = await xong;
      clearTimeout(het);
      return ma;
    },
  };
}
