// Sao lưu CSDL và kho tệp PDF (ARCHITECTURE.md mục 21.7). Nhận mọi đường dẫn qua tham số, không đọc biến môi trường.
//
// Bản chụp dùng API sao lưu của SQLite trên một kết nối riêng, chỉ đọc, đang giữ một giao dịch đọc: các số đếm, danh
// sách tệp và bản chụp cùng thuộc một thời điểm, máy chủ vẫn ghi bình thường và không bị chặn trong lúc chép.
// Không dùng Prisma để đọc: trước khi cập nhật phần mềm, CSDL còn ở cấu trúc cũ.
import { createHash, randomBytes } from 'node:crypto';
import { constants, realpathSync } from 'node:fs';
import type { Stats } from 'node:fs';
import { chmod, lstat, mkdir, open, readFile, readdir, rename, rm, stat, statfs } from 'node:fs/promises';
import type { FileHandle } from 'node:fs/promises';
import path from 'node:path';
import Database from 'better-sqlite3';
import { z } from 'zod';
import { doiHoiQuyen } from '@/auth/context';
import type { NguoiThucHien } from '@/auth/context';
import { AppError, invalidState, isAppError, storageFull } from '@/core/errors';
import { ngayCua } from '@/core/ngay';
import {
  CAU_CHUA_CO_CSDL,
  CAU_CHUNG_THU_MUC,
  CAU_CSDL_BAN,
  CAU_CSDL_HONG,
  CAU_DANG_SAO_LUU,
  CAU_DIA_DAY,
  CAU_KHONG_GHI_DUOC,
  CAU_MAY_CHU_DANG_TAT,
  CAU_THU_MUC_LA,
  banDungDuoc,
  banGanNhat,
  chonBanPhaiBo,
  chuanSoBan,
  gioCuaBan,
  quaHanSaoLuu,
  tenBanSaoLuu,
  tenTepThongTin,
} from '@/core/sao-luu';
import type { BanSaoLuu, LoiTep, LyDoSaoLuu, SoDemDuLieu, TepCoVanDe, ThongTinBan, TinhTrangSaoLuu } from '@/core/sao-luu';
import { GIO, PHUT, gioThat } from '@/core/thoi-gian';
import { THU_MUC_GOC } from '@/models/duong-dan';
import { ghiNhatKy } from './audit-service';
import { chaySongSong, giaoDich } from './giao-dich';
import type { Db } from './giao-dich';

export interface CauHinhSaoLuu {
  /** Đường dẫn tuyệt đối của tệp CSDL (không có "file:"). */
  tepCsdl: string;
  thuMucTep: string;
  thuMucSaoLuu: string;
  giuSoBan?: number;
}

/** Đổi `env` sang cấu hình của dịch vụ. */
export const cauHinhSaoLuuTu = (e: {
  DATABASE_URL: string;
  THU_MUC_TEP: string;
  THU_MUC_SAO_LUU: string;
  SAO_LUU_GIU_SO_BAN?: number;
}): CauHinhSaoLuu => ({
  tepCsdl: e.DATABASE_URL.replace(/^file:/, ''),
  thuMucTep: e.THU_MUC_TEP,
  thuMucSaoLuu: e.THU_MUC_SAO_LUU,
  giuSoBan: e.SAO_LUU_GIU_SO_BAN,
});

/** Khớp với logger pino của máy chủ. */
export interface NhatKyMay {
  info(o: object, cau: string): void;
  warn(o: object, cau: string): void;
  error(o: object, cau: string): void;
}

export interface KetQuaSaoLuu {
  ban: BanSaoLuu;
  tepThieu: TepCoVanDe[];
  tepKhoHong: TepCoVanDe[];
  soTepMoiChep: number;
  soBanDaBo: number;
  /** false: bản sao lưu vẫn tốt nhưng không ghi được nhật ký, hoặc lượt này không ghi nhật ký. */
  daGhiNhatKy: boolean;
}

// ---------- Tệp và thư mục (dùng chung với phuc-hoi-service.ts) ----------

const QUYEN_THU_MUC = 0o700;
const QUYEN_TEP = 0o600;
const KHOI = 256 * 1024;
const SONG_SONG = 4;
const maLoi = (e: unknown): string => String((e as { code?: unknown } | null)?.code ?? '');
const khongCo = (e: unknown): boolean => maLoi(e) === 'ENOENT' || maLoi(e) === 'ENOTDIR';

/** Không đi theo liên kết tượng trưng; null khi không có. */
export const xemTep = (p: string): Promise<Stats | null> =>
  lstat(p).catch((e: unknown) => {
    if (khongCo(e)) return null;
    throw e;
  });

/** Tạo cả các thư mục cha. Không dùng tùy chọn `recursive` của Node: nó lặp vô hạn ở vài nơi không tạo được thư mục (như /proc). */
export async function taoThuMucSau(p: string): Promise<void> {
  try {
    await mkdir(p, { mode: QUYEN_THU_MUC });
  } catch (e) {
    if (maLoi(e) === 'EEXIST') return;
    const cha = path.dirname(p);
    // Đã có sẵn: Windows báo EPERM khi tạo lại gốc ổ đĩa, ổ chỉ đọc báo EROFS.
    if ((await stat(p).catch(() => null))?.isDirectory()) return;
    if (maLoi(e) !== 'ENOENT' || cha === p) throw e;
    await taoThuMucSau(cha);
    await mkdir(p, { mode: QUYEN_THU_MUC });
  }
}

/** Tạo nếu chưa có, quyền chỉ cho chủ (Windows bỏ qua); thư mục có sẵn thì không đổi quyền. Thư mục là liên kết tới nơi khác thì từ chối. */
export async function taoThuMucRieng(p: string): Promise<void> {
  await mkdir(p, { mode: QUYEN_THU_MUC }).catch((e: unknown) => {
    if (maLoi(e) !== 'EEXIST') throw e;
  });
  const t = await xemTep(p);
  if (!t?.isDirectory()) throw invalidState(CAU_THU_MUC_LA);
}

/** Đổi tên; trên Windows phần mềm diệt vi-rút hay giữ tệp vừa ghi trong chốc lát nên thử lại vài lần. */
export async function doiTen(tu: string, toi: string): Promise<void> {
  for (let lan = 1; ; lan++) {
    try {
      return await rename(tu, toi);
    } catch (e) {
      if (process.platform !== 'win32' || lan >= 8 || !['EPERM', 'EACCES', 'EBUSY'].includes(maLoi(e))) throw e;
      await new Promise((xong) => setTimeout(xong, 100 * lan));
    }
  }
}

/** Đẩy việc đổi tên xuống đĩa. Windows không mở được thư mục: bỏ qua. */
export async function dongBoThuMuc(p: string): Promise<void> {
  const t = await open(p, 'r').catch(() => null);
  await t?.sync().catch(() => undefined);
  await t?.close().catch(() => undefined);
}

export const taoTepMoi = (p: string): Promise<FileHandle> => open(p, 'wx', QUYEN_TEP);

/** Lỗi khi đọc tệp nguồn, để phân biệt với lỗi ghi (đĩa đầy thì cả lượt phải dừng; một tệp nguồn hỏng thì không). */
class LoiDocNguon extends Error {}

/** Băm một tệp đang mở và (nếu có `dich`) chép sang tệp khác trong cùng một lần đọc. */
export async function bamVaChep(nguon: FileHandle, dich: FileHandle | null, huy?: AbortSignal): Promise<{ bam: string; kichThuoc: number }> {
  const bam = createHash('sha256');
  const dem = Buffer.allocUnsafe(KHOI);
  let kichThuoc = 0;
  for (;;) {
    huy?.throwIfAborted();
    const { bytesRead } = await nguon.read(dem, 0, KHOI, kichThuoc).catch((e: unknown) => {
      throw new LoiDocNguon(maLoi(e));
    });
    if (bytesRead === 0) return { bam: bam.digest('hex'), kichThuoc };
    bam.update(dem.subarray(0, bytesRead));
    for (let da = 0; dich && da < bytesRead; ) {
      const { bytesWritten } = await dich.write(dem, da, bytesRead - da, kichThuoc + da);
      if (bytesWritten === 0) throw Object.assign(new Error('Không ghi thêm được.'), { code: 'ENOSPC' });
      da += bytesWritten;
    }
    kichThuoc += bytesRead;
  }
}

/** Mở để đọc một tệp thường nằm trong thư mục thường; không đi theo liên kết ở cả hai cấp. */
export async function moTepThuong(p: string): Promise<FileHandle | 'THIEU' | 'KHONG_DOC_DUOC'> {
  try {
    const cha = await xemTep(path.dirname(p));
    const t = cha && (await xemTep(p));
    if (!cha || !t) return 'THIEU';
    if (!cha.isDirectory() || !t.isFile()) return 'KHONG_DOC_DUOC';
    // Hai cờ này không có trên Windows.
    return await open(p, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  } catch (e) {
    return khongCo(e) ? 'THIEU' : 'KHONG_DOC_DUOC';
  }
}

// ---------- Kho tệp PDF ----------

export interface DongTep {
  id: number;
  maLuu: string;
  bam: string;
}

const dongTepDung = (t: DongTep): boolean => /^[0-9a-f]{32}$/.test(t.maLuu) && /^[0-9a-f]{64}$/.test(t.bam);
/** Cùng cách xếp với kho tệp (tep-service.ts), để khi cần có thể chép tay cả thư mục. Chỉ gọi khi dongTepDung(). */
export const duongDanTep = (goc: string, maLuu: string): string => path.join(goc, maLuu.slice(0, 2), `${maLuu}.pdf`);

type TinhTrangTep = 'DUNG' | LoiTep;

async function xetTep(p: string, bam: string, huy?: AbortSignal): Promise<TinhTrangTep> {
  const tep = await moTepThuong(p);
  if (typeof tep === 'string') return tep;
  try {
    return (await bamVaChep(tep, null, huy)).bam === bam ? 'DUNG' : 'SAI_BAM';
  } catch (e) {
    if (e instanceof LoiDocNguon) return 'KHONG_DOC_DUOC';
    throw e;
  } finally {
    await tep.close();
  }
}

export interface KetQuaDongBo {
  /** Tình trạng tệp ở nơi đến sau khi làm. */
  dich: TinhTrangTep;
  /** Tình trạng ở nguồn; null khi không cần xét. */
  nguon: TinhTrangTep | null;
  daChep: boolean;
  /** Tệp sai ở nơi đến đã được đổi tên để sang bên. */
  daDeSangBen: boolean;
}

/**
 * Bảo đảm nơi đến có tệp đúng mã băm. Không bao giờ xóa: tệp sai băm ở nơi đến được đổi tên (thêm `duoiSangBen`), và chỉ
 * khi đã có trong tay bản đúng. Tệp được ghi qua tên tạm nên không có lúc nào mang tên thật mà chưa đủ.
 */
export async function dongBoTep(
  dong: DongTep,
  vao: { tu: string; toi: string; thuMucTam: string; duoiSangBen: string; luonXetNguon: boolean; huy?: AbortSignal },
): Promise<KetQuaDongBo> {
  const ket: KetQuaDongBo = { dich: 'MA_SAI', nguon: null, daChep: false, daDeSangBen: false };
  if (!dongTepDung(dong)) return ket;
  const nguon = duongDanTep(vao.tu, dong.maLuu);
  const dich = duongDanTep(vao.toi, dong.maLuu);
  ket.dich = await xetTep(dich, dong.bam, vao.huy);
  if (ket.dich === 'DUNG') {
    if (vao.luonXetNguon) ket.nguon = await xetTep(nguon, dong.bam, vao.huy);
    return ket;
  }
  const tep = await moTepThuong(nguon);
  if (typeof tep === 'string') return { ...ket, nguon: tep };
  const tam = path.join(vao.thuMucTam, `${randomBytes(16).toString('hex')}.tai`);
  try {
    const ra = await taoTepMoi(tam);
    try {
      ket.nguon = (await bamVaChep(tep, ra, vao.huy)).bam === dong.bam ? 'DUNG' : 'SAI_BAM';
      if (ket.nguon === 'DUNG') await ra.sync();
    } catch (e) {
      if (!(e instanceof LoiDocNguon)) throw e;
      ket.nguon = 'KHONG_DOC_DUOC';
    } finally {
      await ra.close();
    }
    if (ket.nguon !== 'DUNG') return ket;
    await taoThuMucRieng(path.dirname(dich));
    if ((await xemTep(dich)) !== null) {
      await doiTen(dich, dich + vao.duoiSangBen);
      ket.daDeSangBen = true;
    }
    await doiTen(tam, dich);
    return { ...ket, dich: 'DUNG', daChep: true };
  } finally {
    await tep.close();
    await rm(tam, { force: true }).catch(() => undefined);
  }
}

/**
 * Chạy `viec` cho mọi tệp, vài việc cùng lúc. Một việc lỗi thì không nhận thêm việc mới, CHỜ các việc đang dở xong rồi
 * mới ném lỗi: sau khi hàm này kết thúc không còn ai ghi vào thư mục nữa.
 */
export async function choMoiTep<A>(ds: readonly A[], viec: (a: A) => Promise<void>): Promise<void> {
  let ke = 0;
  let loi: { e: unknown } | null = null;
  const tho = async (): Promise<void> => {
    while (loi === null && ke < ds.length) {
      try {
        await viec(ds[ke++] as A);
      } catch (e) {
        loi ??= { e };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(SONG_SONG, ds.length) }, tho));
  if (loi !== null) throw (loi as { e: unknown }).e;
}

export const maLuuAnToan = (t: DongTep): string | null => (/^[0-9a-f]{32}$/.test(t.maLuu) ? t.maLuu : null);

// ---------- Đọc CSDL ở mọi phiên bản cấu trúc ----------

export type CsdlTho = Database.Database;

export const moChiDoc = (p: string): CsdlTho => new Database(p, { readonly: true, fileMustExist: true, timeout: 5_000 });

const DOC_VAO_BO_NHO_TOI_DA = 512 * 1024 * 1024;

/**
 * Mở để đọc mà không để lại gì cạnh tệp CSDL. Mở thẳng một CSDL chế độ WAL, dù chỉ đọc, SQLite cũng tạo tệp -shm và -wal
 * rỗng rồi không xóa. Xóa chúng sau đó không an toàn (một tiến trình khác có thể vừa mở CSDL và đang dùng), nên khi CSDL
 * đã nằm trọn trong một tệp thì đọc bản sao trong bộ nhớ. Còn -wal hay -journal có dữ liệu, hoặc tệp quá lớn, thì mở thẳng.
 */
export async function moDocKhongDeLai(p: string): Promise<CsdlTho> {
  const [t, wal, nhatKyLui] = await Promise.all([xemTep(p), xemTep(`${p}-wal`), xemTep(`${p}-journal`)]);
  if ((wal?.size ?? 0) > 0 || (nhatKyLui?.size ?? 0) > 0 || (t?.size ?? 0) > DOC_VAO_BO_NHO_TOI_DA) return moChiDoc(p);
  const noiDung = await readFile(p);
  // Byte 18 và 19 của tệp SQLite: 2 là chế độ WAL, không mở được trong bộ nhớ; 1 là chế độ thường. Chỉ đổi trên bản sao.
  if (noiDung.length >= 100 && noiDung[18] === 2 && noiDung[19] === 2) noiDung.fill(1, 18, 20);
  return new Database(noiDung, { readonly: true });
}

/** Câu lệnh đụng tới bảng hoặc cột chưa có thì trả null; lỗi khác vẫn ném ra. */
function docNeuCo<T>(viec: () => T): T | null {
  try {
    return viec();
  } catch (e) {
    if (maLoi(e) === 'SQLITE_ERROR' && /no such (table|column)/i.test((e as Error).message)) return null;
    throw e;
  }
}

export function demDuLieu(db: CsdlTho): SoDemDuLieu {
  const dem = (sql: string): number | null => docNeuCo(() => db.prepare(sql).pluck().get() as number);
  return {
    soDonVi: dem('SELECT count(*) FROM don_vi'),
    soTaiKhoan: dem('SELECT count(*) FROM tai_khoan'),
    soBaoCao: dem('SELECT count(*) FROM bao_cao_ky'),
    soTep: dem('SELECT count(*) FROM tep'),
  };
}

export const docDongTep = (db: CsdlTho): DongTep[] =>
  docNeuCo(() => db.prepare('SELECT id, "maLuu", bam FROM tep ORDER BY id').all() as DongTep[]) ?? [];

/** Kể cả migration đang dở (đã bắt đầu đổi cấu trúc), trừ cái đã hoàn tác. */
export const docMigration = (db: CsdlTho): { ten: string; xong: boolean }[] =>
  (
    docNeuCo(
      () =>
        db
          .prepare('SELECT migration_name AS ten, finished_at IS NOT NULL AS xong FROM _prisma_migrations WHERE rolled_back_at IS NULL ORDER BY migration_name')
          .all() as { ten: string; xong: number }[],
    ) ?? []
  ).map((m) => ({ ten: m.ten, xong: m.xong === 1 }));

export const nguyenVen = (db: CsdlTho): boolean => db.pragma('integrity_check(1)', { simple: true }) === 'ok';

async function docBanPhanMem(): Promise<string> {
  try {
    const v = (JSON.parse(await readFile(path.join(THU_MUC_GOC, 'package.json'), 'utf8')) as { version?: unknown }).version;
    return typeof v === 'string' ? v : 'không rõ';
  } catch {
    return 'không rõ';
  }
}

// ---------- Lỗi ----------

const LOI_THU_MUC = new Set(['EACCES', 'EPERM', 'EROFS', 'EBUSY', 'EIO', 'ENOENT', 'ENOTDIR', 'ENODEV', 'ENXIO', 'EEXIST']);

/** Lỗi hệ thống → câu tiếng Việt, không lộ đường dẫn. `viec` đứng đầu câu cho lỗi không có câu riêng. */
export function dichLoi(e: unknown, viec: string): AppError {
  if (isAppError(e)) return e;
  const ma = maLoi(e);
  if (['ENOSPC', 'EDQUOT', 'SQLITE_FULL'].includes(ma)) return storageFull(CAU_DIA_DAY);
  if (LOI_THU_MUC.has(ma) || /^SQLITE_(CANTOPEN|READONLY|IOERR)/.test(ma)) return invalidState(CAU_KHONG_GHI_DUOC);
  if (/^SQLITE_(BUSY|LOCKED)/.test(ma)) return invalidState(CAU_CSDL_BAN);
  if (/^SQLITE_(CORRUPT|NOTADB)/.test(ma)) return invalidState(CAU_CSDL_HONG);
  return new AppError('INTERNAL_ERROR', `${viec} Báo người hỗ trợ.${ma ? ` Mã lỗi: ${ma}.` : ''}`);
}

// ---------- Thư mục sao lưu ----------

export const thuMucCsdl = (goc: string): string => path.join(goc, 'csdl');
export const thuMucTepSaoLuu = (goc: string): string => path.join(goc, 'tep');
const thuMucTam = (goc: string): string => path.join(goc, 'tam');
const MAU_TAM = /^[0-9a-f]{32}\.(tai|db|json)(-journal|-wal|-shm)?$/;

/**
 * Phân giải liên kết của phần đường dẫn đã có, giữ nguyên phần chưa có: thư mục sao lưu chưa tạo mà nằm sau một liên kết
 * vẫn nhận ra được đích thật. Cùng cách với hàm cùng tên (không xuất ra) ở src/models/duong-dan.ts; sửa thì sửa cả hai.
 */
function duongThat(p: string): string {
  const tuyetDoi = path.resolve(p);
  try {
    return realpathSync.native(tuyetDoi);
  } catch {
    const cha = path.dirname(tuyetDoi);
    return cha === tuyetDoi ? tuyetDoi : path.join(duongThat(cha), path.basename(tuyetDoi));
  }
}
const chuaNhau = (a: string, b: string): boolean => {
  const r = path.relative(a, b);
  return r !== '..' && !r.startsWith(`..${path.sep}`) && !path.isAbsolute(r);
};

/** Nếu trùng kho tệp thì "bản sao" chính là tệp gốc: hỏng một là mất cả hai. */
export function doiHoiKhongChung(cauHinh: CauHinhSaoLuu): void {
  const a = duongThat(cauHinh.thuMucSaoLuu);
  const b = duongThat(cauHinh.thuMucTep);
  if (chuaNhau(a, b) || chuaNhau(b, a)) throw invalidState(CAU_CHUNG_THU_MUC);
}

/** Thư mục đang có một lượt chạy trong tiến trình này. */
const dangGiu = new Set<string>();

/**
 * Giữ quyền làm việc một mình với thư mục sao lưu: trong tiến trình bằng dangGiu, giữa các tiến trình bằng khóa của
 * SQLite trên một tệp rỗng. Hệ điều hành tự nhả khóa khi tiến trình chết nên không bao giờ có khóa bị bỏ quên.
 * `choPhepChiDoc`: ổ chỉ đọc thì không ai ghi được vào đó, bỏ qua khóa (phục hồi từ ổ đã khóa ghi).
 */
export async function motMinh<T>(goc: string, viec: () => Promise<T>, choPhepChiDoc = false): Promise<T> {
  const khoa = duongThat(goc);
  if (dangGiu.has(khoa)) throw invalidState(CAU_DANG_SAO_LUU);
  dangGiu.add(khoa);
  let db: CsdlTho | null = null;
  try {
    const tep = path.join(goc, 'khoa-luot.db');
    try {
      // 'wx', không mở lại tệp đã có: trên Linux, đóng một lần mở khác của cùng tệp làm mất khóa đang giữ.
      await (await taoTepMoi(tep).catch((e: unknown) => {
        if (maLoi(e) === 'EEXIST') return null;
        throw e;
      }))?.close();
      db = new Database(tep, { timeout: 0 });
      db.exec('BEGIN EXCLUSIVE');
    } catch (e) {
      if (/^SQLITE_BUSY/.test(maLoi(e))) throw invalidState(CAU_DANG_SAO_LUU);
      if (!choPhepChiDoc || !(maLoi(e) === 'EROFS' || maLoi(e) === 'EACCES' || /^SQLITE_(READONLY|CANTOPEN)/.test(maLoi(e)))) throw e;
    }
    return await viec();
  } finally {
    db?.close();
    dangGiu.delete(khoa);
  }
}

const tepCoVanDe = z.object({
  tepId: z.number(),
  maLuu: z.string().nullable(),
  loi: z.enum(['THIEU', 'SAI_BAM', 'KHONG_DOC_DUOC', 'MA_SAI']),
});
const soDem = z.number().int().nonnegative().nullable();
const khuonThongTin = z.object({
  ten: z.string(),
  luc: z.iso.datetime(),
  banPhanMem: z.string().max(100),
  migration: z.array(z.string().max(300)),
  kichThuoc: z.number().int().positive(),
  bam: z.string().regex(/^[0-9a-f]{64}$/),
  soDonVi: soDem,
  soTaiKhoan: soDem,
  soBaoCao: soDem,
  soTep: soDem,
  lyDo: z.enum(['tu_dong', 'quan_tri', 'lenh', 'truoc_cap_nhat']),
  tepThieu: z.array(tepCoVanDe),
  tepKhoHong: z.array(tepCoVanDe),
});
const THONG_TIN_TOI_DA = 32 * 1024 * 1024;

/** null khi không có, hỏng, hoặc không phải của bản này. `ten` phải đã qua gioCuaBan(). */
export async function docThongTin(goc: string, ten: string): Promise<ThongTinBan | null> {
  const tep = await moTepThuong(path.join(thuMucCsdl(goc), tenTepThongTin(ten)));
  if (typeof tep === 'string') return null;
  try {
    if ((await tep.stat()).size > THONG_TIN_TOI_DA) return null;
    const kq = khuonThongTin.safeParse(JSON.parse(await tep.readFile('utf8')));
    return kq.success && kq.data.ten === ten ? kq.data : null;
  } catch {
    return null;
  } finally {
    await tep.close();
  }
}

const sangBan = (t: ThongTinBan): BanSaoLuu => ({
  ten: t.ten,
  luc: t.luc,
  kichThuoc: t.kichThuoc,
  ketQua: t.tepThieu.length > 0 ? 'THIEU_TEP' : 'DAT',
  lyDo: t.lyDo,
  banPhanMem: t.banPhanMem,
  soTepThieu: t.tepThieu.length,
  soTepKhoHong: t.tepKhoHong.length,
  soDonVi: t.soDonVi,
  soTaiKhoan: t.soTaiKhoan,
  soBaoCao: t.soBaoCao,
  soTep: t.soTep,
});

const tenCacBan = async (goc: string): Promise<string[]> =>
  (await readdir(thuMucCsdl(goc)).catch((e: unknown) => {
    if (khongCo(e)) return [];
    throw e;
  })).filter((t) => gioCuaBan(t) !== null);

/** Các bản đang có, mới nhất đứng trước. Chỉ so cỡ tệp, không băm lại (băm là việc của lúc phục hồi). */
export async function lietKeBan(goc: string): Promise<BanSaoLuu[]> {
  const cacTen = (await tenCacBan(goc)).sort().reverse();
  const ds = await chaySongSong(cacTen, 8, async (ten): Promise<BanSaoLuu | null> => {
    const [t, tt] = await Promise.all([xemTep(path.join(thuMucCsdl(goc), ten)), docThongTin(goc, ten)]);
    // Liên kết, thư mục mang tên giống bản sao lưu, hoặc bản vừa bị bỏ: không phải bản của dịch vụ.
    if (!t?.isFile()) return null;
    if (tt && tt.kichThuoc === t.size) return sangBan(tt);
    return {
      ten,
      luc: gioCuaBan(ten)!.toISOString(),
      kichThuoc: t.size,
      ketQua: 'HONG',
      lyDo: null,
      banPhanMem: null,
      soTepThieu: null,
      soTepKhoHong: null,
      soDonVi: null,
      soTaiKhoan: null,
      soBaoCao: null,
      soTep: null,
    };
  });
  return ds.filter((b) => b !== null);
}

// ---------- Dịch vụ ----------

const KHONG_THANH = 'Sao lưu không thành công.';
const GIUA_HAI_LAN_THU = 30 * PHUT;
const SO_LAN_THU_MOI_NGAY = 3;

/**
 * Một đối tượng cho mỗi tiến trình. `db` là kết nối Prisma để ghi nhật ký; không có thì không ghi nhật ký (lệnh
 * cập nhật CSDL gọi trước khi mở CSDL).
 */
export function taoSaoLuuService(cauHinh: CauHinhSaoLuu, phuThuoc: { db?: Db | null; logger?: NhatKyMay } = {}) {
  const goc = cauHinh.thuMucSaoLuu;
  const giuSoBan = chuanSoBan(cauHinh.giuSoBan);
  const { db = null, logger } = phuThuoc;
  const huy = new AbortController();
  let dangChay: { tuLuc: string; lyDo: LyDoSaoLuu } | null = null;
  let luotHienTai: Promise<unknown> = Promise.resolve();
  let loiGanNhat: TinhTrangSaoLuu['loiGanNhat'] = null;

  async function chuanBiThuMuc(): Promise<void> {
    // Thư mục gốc có thể do quản trị tạo sẵn hoặc là ổ rời: chỉ đặt quyền khi chính ta tạo ra.
    await taoThuMucSau(goc);
    for (const p of [thuMucCsdl(goc), thuMucTepSaoLuu(goc), thuMucTam(goc)]) {
      await taoThuMucRieng(p);
      // Siết lại quyền nếu ai đó đã nới. Windows và vài loại ổ rời không có quyền kiểu này: bỏ qua.
      await chmod(p, QUYEN_THU_MUC).catch(() => undefined);
    }
    doiHoiKhongChung(cauHinh);
  }

  /** Tệp tạm của lượt bị ngắt (mất điện). Chỉ gọi khi đang giữ quyền làm việc một mình. */
  async function donTam(): Promise<void> {
    for (const t of await readdir(thuMucTam(goc))) {
      if (MAU_TAM.test(t)) await rm(path.join(thuMucTam(goc), t), { force: true }).catch(() => undefined);
    }
  }

  function moNguon(): CsdlTho {
    return moChiDoc(cauHinh.tepCsdl);
  }

  /** Chụp vào tệp tạm. Tệp ra là CSDL trọn vẹn trong một tệp (không còn -wal), đã qua integrity_check và nằm trên đĩa. */
  async function chupCsdl(tam: string) {
    const nguon = moNguon();
    let ket;
    try {
      nguon.exec('BEGIN');
      // Lệnh đọc đầu tiên mới thật sự chốt thời điểm chụp.
      const dem = demDuLieu(nguon);
      ket = {
        luc: gioThat(),
        dem,
        dongTep: docDongTep(nguon),
        migration: docMigration(nguon).filter((m) => m.xong).map((m) => m.ten),
      };
      await (await taoTepMoi(tam)).close();
      await nguon.backup(tam, {
        progress: () => {
          huy.signal.throwIfAborted();
          return 500;
        },
      });
      nguon.exec('COMMIT');
    } finally {
      nguon.close();
    }
    const ban = new Database(tam, { fileMustExist: true });
    try {
      ban.pragma('journal_mode = DELETE');
      if (!nguyenVen(ban)) throw invalidState(CAU_CSDL_HONG);
    } catch (e) {
      // Ổ gần đầy: SQLite có lúc báo lỗi vào ra chung chung thay vì báo đầy.
      const o = /^SQLITE_IOERR/.test(maLoi(e)) ? await statfs(goc).catch(() => null) : null;
      throw o && o.bavail * o.bsize < 1024 * 1024 ? storageFull(CAU_DIA_DAY) : e;
    } finally {
      ban.close();
    }
    const tep = await open(tam, 'r+');
    try {
      await tep.sync();
      return { ...ket, ...(await bamVaChep(tep, null, huy.signal)) };
    } finally {
      await tep.close();
    }
  }

  async function motLuot(lyDo: LyDoSaoLuu): Promise<Omit<KetQuaSaoLuu, 'daGhiNhatKy'>> {
    if (!(await xemTep(cauHinh.tepCsdl))) throw invalidState(CAU_CHUA_CO_CSDL);
    doiHoiKhongChung(cauHinh);
    await chuanBiThuMuc();
    return motMinh(goc, async () => {
      await donTam();
      const duoiSangBen = `.hong-${tenBanSaoLuu(gioThat()).slice(5, -3)}`;
      const ketTep = new Map<number, KetQuaDongBo>();
      const chepTep = async (ds: readonly DongTep[]): Promise<void> => {
        await choMoiTep(ds, async (d) => {
          ketTep.set(
            d.id,
            await dongBoTep(d, {
              tu: cauHinh.thuMucTep,
              toi: thuMucTepSaoLuu(goc),
              thuMucTam: thuMucTam(goc),
              duoiSangBen,
              luonXetNguon: true,
              huy: huy.signal,
            }),
          );
        });
      };
      // Chép tệp TRƯỚC khi chụp CSDL: đơn vị xóa tệp trong lúc sao lưu thì bản chụp không trỏ tới tệp chưa kịp chép.
      // Tệp tải lên trong lúc đó được chép bổ sung ngay sau khi chụp.
      const truoc = moNguon();
      let dsTruoc: DongTep[];
      try {
        dsTruoc = docDongTep(truoc);
      } finally {
        truoc.close();
      }
      await chepTep(dsTruoc);

      const ma = path.join(thuMucTam(goc), randomBytes(16).toString('hex'));
      const tamDb = `${ma}.db`;
      const tamTin = `${ma}.json`;
      try {
        const chup = await chupCsdl(tamDb);
        await chepTep(chup.dongTep.filter((d) => !ketTep.has(d.id)));
        const tepThieu: TepCoVanDe[] = [];
        const tepKhoHong: TepCoVanDe[] = [];
        for (const d of chup.dongTep) {
          const k = ketTep.get(d.id)!;
          const muc = (loi: LoiTep): TepCoVanDe => ({ tepId: d.id, maLuu: maLuuAnToan(d), loi });
          // Nơi đến không có bản đúng thì nêu lý do ở nguồn: đó là chỗ cần người xem.
          if (k.dich !== 'DUNG') tepThieu.push(muc(k.nguon !== null && k.nguon !== 'DUNG' ? k.nguon : k.dich));
          else if (k.nguon !== null && k.nguon !== 'DUNG') tepKhoHong.push(muc(k.nguon));
        }

        // Tên phải đứng sau mọi bản vừa tạo, kể cả khi nhiều lượt rơi vào cùng một giây: thứ tự tên là thứ tự bỏ bản cũ.
        // Bản mang giờ ở tương lai xa (đồng hồ từng sai) thì không theo. Đang giữ khóa nên không ai chen vào.
        const ganDay = (await tenCacBan(goc)).map((t) => gioCuaBan(t)!.getTime()).filter((t) => t < chup.luc.getTime() + 10 * PHUT);
        let gioTen = new Date(Math.max(chup.luc.getTime(), ...ganDay.map((t) => t + 1000)));
        let ten = tenBanSaoLuu(gioTen);
        const coRoi = async (t: string): Promise<boolean> =>
          (await xemTep(path.join(thuMucCsdl(goc), t))) !== null || (await xemTep(path.join(thuMucCsdl(goc), tenTepThongTin(t)))) !== null;
        while (await coRoi(ten)) {
          gioTen = new Date(gioTen.getTime() + 1000);
          ten = tenBanSaoLuu(gioTen);
        }
        const tin: ThongTinBan = {
          ten,
          luc: chup.luc.toISOString(),
          banPhanMem: await docBanPhanMem(),
          migration: chup.migration,
          kichThuoc: chup.kichThuoc,
          bam: chup.bam,
          ...chup.dem,
          lyDo,
          tepThieu,
          tepKhoHong,
        };
        const t = await taoTepMoi(tamTin);
        try {
          await t.writeFile(`${JSON.stringify(tin, null, 2)}\n`);
          await t.sync();
        } finally {
          await t.close();
        }
        huy.signal.throwIfAborted();
        // Tệp .json vào chỗ trước: bản .db mang tên hợp lệ thì luôn có đủ thông tin đi kèm.
        const dichTin = path.join(thuMucCsdl(goc), tenTepThongTin(ten));
        await doiTen(tamTin, dichTin);
        try {
          await doiTen(tamDb, path.join(thuMucCsdl(goc), ten));
        } catch (e) {
          await rm(dichTin, { force: true }).catch(() => undefined);
          throw e;
        }
        await dongBoThuMuc(thuMucCsdl(goc));
        return {
          ban: sangBan(tin),
          tepThieu,
          tepKhoHong,
          soTepMoiChep: [...ketTep.values()].filter((k) => k.daChep).length,
          soBanDaBo: await boBanCu(ten),
        };
      } finally {
        for (const p of [tamDb, `${tamDb}-journal`, `${tamDb}-wal`, `${tamDb}-shm`, tamTin]) {
          await rm(p, { force: true }).catch(() => undefined);
        }
      }
    });
  }

  /** Không bỏ được bản cũ thì bản mới vẫn tốt: chỉ ghi log. */
  async function boBanCu(vuaTao: string): Promise<number> {
    let so = 0;
    try {
      for (const ten of chonBanPhaiBo(await tenCacBan(goc), giuSoBan, vuaTao)) {
        const p = path.join(thuMucCsdl(goc), ten);
        if (!(await xemTep(p))?.isFile()) continue;
        await rm(p);
        await rm(path.join(thuMucCsdl(goc), tenTepThongTin(ten)), { force: true });
        so++;
      }
    } catch (e) {
      logger?.warn({ ma: maLoi(e) }, 'Không bỏ được bản sao lưu cũ');
    }
    return so;
  }

  async function ghiLai(lyDo: LyDoSaoLuu, nguoi: NguoiThucHien | null, muc: { ten?: string; chiTiet: Record<string, unknown> }): Promise<boolean> {
    if (db === null || lyDo === 'truoc_cap_nhat') return false;
    try {
      await giaoDich(db, (tx) =>
        ghiNhatKy(tx, {
          hanhDong: 'sao_luu.tao',
          nguoi,
          doiTuong: muc.ten ? `sao_luu:${muc.ten}` : null,
          chiTiet: { lyDo, ...muc.chiTiet },
        }),
      );
      return true;
    } catch (e) {
      logger?.error({ ma: maLoi(e) }, 'Không ghi được nhật ký sao lưu');
      return false;
    }
  }

  async function chayMotLuot(lyDo: LyDoSaoLuu, nguoi: NguoiThucHien | null): Promise<KetQuaSaoLuu> {
    try {
      const ket = await motLuot(lyDo);
      loiGanNhat = null;
      const daGhiNhatKy = await ghiLai(lyDo, nguoi, {
        ten: ket.ban.ten,
        chiTiet: {
          ketQua: ket.ban.ketQua,
          gioChup: ket.ban.luc,
          kichThuoc: ket.ban.kichThuoc,
          soTepThieu: ket.tepThieu.length,
          soTepKhoHong: ket.tepKhoHong.length,
          soTepMoiChep: ket.soTepMoiChep,
          soBanDaBo: ket.soBanDaBo,
        },
      });
      return { ...ket, daGhiNhatKy };
    } catch (e) {
      // Máy chủ đang tắt: CSDL sắp đóng, không ghi gì thêm.
      if (huy.signal.aborted) throw invalidState(CAU_MAY_CHU_DANG_TAT);
      const loi = dichLoi(e, KHONG_THANH);
      if (loi.message !== CAU_DANG_SAO_LUU) {
        logger?.error({ lyDo, ma: maLoi(e) || (e instanceof Error ? e.name : '') }, `Sao lưu không thành công: ${loi.message}`);
        loiGanNhat = { luc: gioThat().toISOString(), lyDo, thongBao: loi.message };
        await ghiLai(lyDo, nguoi, { chiTiet: { ketQua: 'KHONG_THANH_CONG', lyDoLoi: loi.message } });
      }
      throw loi;
    }
  }

  /**
   * Chạy một lượt sao lưu. Lượt thứ hai cùng lúc (ở tiến trình này hay tiến trình khác) nhận INVALID_STATE (409) với
   * câu CAU_DANG_SAO_LUU. `lyDo` là 'quan_tri' thì `nguoi` bắt buộc và phải có quyền.
   */
  async function chup(vao: { lyDo: LyDoSaoLuu; nguoi?: NguoiThucHien | null }): Promise<KetQuaSaoLuu> {
    const nguoi = vao.nguoi ?? null;
    if (vao.lyDo === 'quan_tri') {
      if (nguoi === null) throw new Error('Lượt sao lưu do Quản trị bấm phải có người thực hiện.');
      doiHoiQuyen(nguoi, 'sao_luu.thuc_hien');
    }
    if (huy.signal.aborted) throw invalidState(CAU_MAY_CHU_DANG_TAT);
    if (dangChay) throw invalidState(CAU_DANG_SAO_LUU);
    dangChay = { tuLuc: gioThat().toISOString(), lyDo: vao.lyDo };
    const luot = chayMotLuot(vao.lyDo, nguoi).finally(() => {
      dangChay = null;
    });
    luotHienTai = luot.catch(() => undefined);
    return luot;
  }

  async function tinhTrang(): Promise<TinhTrangSaoLuu> {
    let docDuoc = true;
    let ds: BanSaoLuu[] = [];
    try {
      ds = await lietKeBan(goc);
    } catch (e) {
      docDuoc = false;
      logger?.warn({ ma: maLoi(e) }, 'Không đọc được thư mục sao lưu');
    }
    const luc = gioThat();
    const gan = banGanNhat(ds, luc);
    return { docDuoc, dangChay, banGanNhat: gan, quaHan: quaHanSaoLuu(gan, luc), loiGanNhat, giuSoBan, ds };
  }

  /** Dừng lượt đang chạy (nếu có), dọn tệp tạm của nó, không nhận lượt mới. Gọi trước khi đóng CSDL. */
  async function dung(): Promise<void> {
    huy.abort();
    await luotHienTai;
  }

  const coBanNgay = async (ngay: string): Promise<boolean> =>
    (await lietKeBan(goc)).some((b) => banDungDuoc(b) && ngayCua(new Date(b.luc)) === ngay);

  /**
   * Tự sao lưu mỗi ngày vào giờ `gio` (0 đến 23, giờ Việt Nam); null thì không chạy. Trả hàm dừng: dừng hẹn giờ, dừng
   * lượt đang chạy rồi mới xong, gọi được nhiều lần, kể cả khi `gio` là null. Xét lại mỗi phút thay vì hẹn một lần dài,
   * để máy ngủ rồi thức dậy hay chỉnh đồng hồ vẫn đúng. Lượt lỗi được thử lại sau 30 phút, tối đa 3 lần một ngày.
   */
  function batLich(vao: { gio: number | null; choKhoiDongMs?: number; nhipMs?: number }): () => Promise<void> {
    const { gio, choKhoiDongMs = 5 * PHUT, nhipMs = PHUT } = vao;
    if (gio === null) return dung;
    if (!Number.isInteger(gio) || gio < 0 || gio > 23) throw new Error('Giờ tự sao lưu phải là số nguyên từ 0 đến 23.');
    const daToiGio = (d: Date): boolean => new Date(d.getTime() + 7 * GIO).getUTCHours() >= gio;
    const batDau = gioThat();
    /** Bật sau giờ hẹn: hôm đó chỉ chụp bù khi chưa có bản nào. */
    const ngayBu = daToiGio(batDau) ? ngayCua(batDau) : null;
    let ngayXong = '';
    let ngayThu = '';
    let soLan = 0;
    let thuLaiTu = 0;
    let dangXet = false;

    async function xet(): Promise<void> {
      const luc = gioThat();
      const ngay = ngayCua(luc);
      if (ngay === ngayXong || !daToiGio(luc) || luc.getTime() < thuLaiTu) return;
      if (ngay !== ngayThu) {
        ngayThu = ngay;
        soLan = 0;
      }
      try {
        if (ngay === ngayBu) {
          if (luc.getTime() - batDau.getTime() < choKhoiDongMs) return;
          if (await coBanNgay(ngay)) {
            ngayXong = ngay;
            return;
          }
        }
        const ket = await chup({ lyDo: 'tu_dong' });
        ngayXong = ngay;
        logger?.info({ ten: ket.ban.ten, ketQua: ket.ban.ketQua, soTepThieu: ket.tepThieu.length }, 'Đã tự sao lưu');
      } catch (e) {
        if (huy.signal.aborted) return;
        soLan++;
        if (soLan >= SO_LAN_THU_MOI_NGAY) ngayXong = ngay;
        else thuLaiTu = luc.getTime() + GIUA_HAI_LAN_THU;
        logger?.warn({ lan: soLan }, `Lượt tự sao lưu chưa được: ${dichLoi(e, KHONG_THANH).message}`);
      }
    }

    const hen = setInterval(() => {
      if (dangXet) return;
      dangXet = true;
      void xet().finally(() => {
        dangXet = false;
      });
    }, nhipMs);
    hen.unref();
    return async () => {
      clearInterval(hen);
      await dung();
    };
  }

  return { chup, tinhTrang, batLich, dung };
}
export type SaoLuuService = ReturnType<typeof taoSaoLuuService>;
