// Đợt 2: khởi động khi CSDL chưa cập nhật, chưa có, hoặc thuộc bản mới hơn; lệnh cài đặt chạy lại; vị trí kho tệp
// (ARCHITECTURE.md mục 17.11 điểm 2, 3, 6, 18, 20).
// Dựng một CSDL đúng như bản đợt 1 để lại (chỉ có migration đầu), rồi chạy ĐÚNG tệp máy chủ và tệp lệnh thật trong tiến trình con.
// CSDL và kho tệp nằm trong thư mục tạm ngoài kho mã. Chỉ dừng tiến trình con do chính test bật.
import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';
import { afterEach, beforeAll, describe, expect, inject, it } from 'vitest';
import { taoDb } from '@/models/db';
import type { PrismaClient } from '@/models/db';
import { migrationConThieu } from '@/models/migration';
import { taoDichVu } from '@/services/tao-dich-vu';
import { env } from '@/models/env';
import { boDau } from '@/core/chuan-hoa';
import { matKhauMoi, taoTaiKhoan } from './helpers/du-lieu';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX_CLI = path.join(path.dirname(createRequire(import.meta.url).resolve('tsx/package.json')), 'dist', 'cli.mjs');
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;
const CAU_CHUA_CAP_NHAT = 'Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';
const CAU_CHUA_CO_CSDL = 'Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';
const CAU_CSDL_MOI_HON = 'Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.';
/** Tên một migration mà kho mã này không có, xếp sau mọi migration thật. */
const MIGRATION_LA = '20991231235959_ban_sau';
const MIGRATION = readdirSync(path.join(GOC, 'prisma', 'migrations'), { withFileTypes: true })
  .filter((t) => t.isDirectory())
  .map((t) => t.name)
  .sort();
const BANG_DOT_2 = ['ban_nhap', 'ky_bao_cao', 'minh_chung', 'nhiem_vu', 'nhiem_vu_don_vi', 'nhom_nhiem_vu', 'so_lieu_nen', 'tep'];
const BANG_DOT_3 = ['bao_cao_ky', 'cau_hinh', 'chi_tieu', 'ket_qua_viec', 'so_lieu'];
const BANG_DOT_4 = ['cap_giu_rieng', 'khai_khong_co', 'lich_su_tai_san', 'muc_tai_san', 'muc_tai_san_dia_ban'];

const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
let thuMuc: string;
const dangChay: ChildProcess[] = [];

beforeAll(() => {
  thuMuc = path.join(inject('thuMucTam'), 'khoi-dong');
  mkdirSync(thuMuc, { recursive: true });
});
afterEach(() => {
  for (const con of dangChay.splice(0)) if (con.exitCode === null && con.signalCode === null) con.kill('SIGKILL');
});

function congTrong(): Promise<number> {
  return new Promise((xong, hong) => {
    const s = net.createServer();
    s.once('error', hong);
    s.listen(0, '127.0.0.1', () => {
      const cong = (s.address() as net.AddressInfo).port;
      s.close(() => xong(cong));
    });
  });
}
const congDangMo = (cong: number): Promise<boolean> =>
  new Promise((xong) => {
    const o = net.connect(cong, '127.0.0.1');
    o.once('connect', () => {
      o.destroy();
      xong(true);
    });
    o.once('error', () => xong(false));
  });

/**
 * CSDL như bản đợt 1 để lại: chạy đúng tệp SQL của migration đầu, và chép dòng theo dõi migration đó
 * (cấu trúc bảng lẫn nội dung dòng) từ CSDL khuôn do chính Prisma dựng, để lệnh cập nhật coi là đã áp dụng.
 */
function dungCsdlDot1(): string {
  const tep = path.join(thuMuc, `dot1-${randomUUID()}.db`);
  const khuon = new Database(inject('tepKhuon'), { readonly: true });
  const ddl = (khuon.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = '_prisma_migrations'").get() as { sql: string }).sql;
  const dong = khuon.prepare('SELECT * FROM _prisma_migrations WHERE migration_name = ?').get(MIGRATION[0]) as Record<string, unknown>;
  khuon.close();
  const db = new Database(tep);
  db.exec(readFileSync(path.join(GOC, 'prisma', 'migrations', MIGRATION[0]!, 'migration.sql'), 'utf8'));
  db.exec(ddl);
  const cot = Object.keys(dong);
  db.prepare(`INSERT INTO _prisma_migrations (${cot.map((c) => `"${c}"`).join(', ')}) VALUES (${cot.map(() => '?').join(', ')})`).run(...cot.map((c) => dong[c]));
  db.close();
  return tep;
}

const cacBang = (tep: string): string[] => {
  const db = new Database(tep, { readonly: true });
  const ds = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as { name: string }[]).map((d) => d.name);
  db.close();
  return ds;
};
const migrationDaChay = (tep: string): string[] => {
  const db = new Database(tep, { readonly: true });
  const ds = (db.prepare('SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name').all() as { migration_name: string }[]).map((d) => d.migration_name);
  db.close();
  return ds;
};

const moiTruong = (tep: string, them: Record<string, string> = {}): NodeJS.ProcessEnv => ({
  ...process.env,
  DATABASE_URL: `file:${tep}`,
  THU_MUC_TEP: path.join(thuMuc, `tep-${path.basename(tep, '.db')}`),
  HOST: '127.0.0.1',
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  ...them,
});

interface KetQuaMayChu {
  ma: number | null;
  ra: string;
  loi: string;
  daLen: boolean;
  cong: number;
  con: ChildProcess;
}
/** Bật máy chủ thật; chờ tới khi nó tự thoát hoặc in "Hệ thống đã chạy". */
async function batMayChu(tep: string, them: Record<string, string> = {}): Promise<KetQuaMayChu> {
  const cong = await congTrong();
  const con = spawn(process.execPath, ['--import', TSX, path.join(GOC, 'src', 'api', 'server.ts')], {
    cwd: GOC,
    env: moiTruong(tep, { PORT: String(cong), ...them }),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  dangChay.push(con);
  let ra = '';
  let loi = '';
  con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
  con.stderr!.on('data', (d: Buffer) => (loi += d.toString('utf8')));
  for (let i = 0; i < 600 && con.exitCode === null && !ra.includes('Hệ thống đã chạy'); i++) await ngu(100);
  await ngu(50);
  return { ma: con.exitCode, ra, loi, daLen: ra.includes('Hệ thống đã chạy'), cong, con };
}

type TenLenh = 'cai-dat' | 'dat-lai-quan-tri' | 'du-lieu-mau';
/** Chạy đúng tệp lệnh thật trong tiến trình con, như npm run <lệnh>. */
function chayLenh(lenh: TenLenh, tep: string, vao = '', thamSo: string[] = []): { ma: number | null; ra: string; loi: string } {
  const r = spawnSync(process.execPath, [TSX_CLI, path.join(GOC, 'scripts', `${lenh}.ts`), ...thamSo], {
    cwd: GOC,
    input: vao,
    encoding: 'utf8',
    timeout: 110_000,
    env: moiTruong(tep),
  });
  return { ma: r.status, ra: r.stdout ?? '', loi: r.stderr ?? '' };
}
const caiDat = (tep: string, vao = ''): { ma: number | null; ra: string; loi: string } => chayLenh('cai-dat', tep, vao);

async function tatMayChu(may: KetQuaMayChu): Promise<void> {
  may.con.kill('SIGTERM');
  for (let i = 0; i < 50 && may.con.exitCode === null && may.con.signalCode === null; i++) await ngu(100);
}

/** Mọi dòng của mọi bảng, kể cả bảng theo dõi migration. */
function chupHet(tep: string): string {
  const d = new Database(tep, { readonly: true });
  const ra: Record<string, unknown> = {};
  for (const bang of cacBang(tep)) ra[bang] = d.prepare(`SELECT * FROM "${bang}"`).all();
  d.close();
  return JSON.stringify(ra, (_k, v: unknown) => (typeof v === 'bigint' ? `${v}n` : v));
}

/**
 * Dấu vết của một bản phần mềm mới hơn: một dòng migration mà kho mã này không có (chép khuôn từ một dòng thật
 * để đúng kiểu từng cột) và một bảng lạ.
 */
function themMigrationLa(tep: string, kieu: 'xong' | 'do-dang' | 'hoan-tac' = 'xong'): void {
  const db = new Database(tep);
  const mau = db.prepare('SELECT * FROM _prisma_migrations WHERE finished_at IS NOT NULL ORDER BY migration_name LIMIT 1').get() as Record<string, unknown>;
  const dong: Record<string, unknown> = { ...mau, id: randomUUID(), migration_name: MIGRATION_LA };
  if (kieu === 'do-dang') dong.finished_at = null;
  if (kieu === 'hoan-tac') dong.rolled_back_at = mau.finished_at;
  const cot = Object.keys(dong);
  db.prepare(`INSERT INTO _prisma_migrations (${cot.map((c) => `"${c}"`).join(', ')}) VALUES (${cot.map(() => '?').join(', ')})`).run(...cot.map((c) => dong[c]));
  db.exec('CREATE TABLE "bang_cua_ban_sau" ("id" INTEGER PRIMARY KEY, "ghi_chu" TEXT)');
  db.prepare('INSERT INTO "bang_cua_ban_sau" ("ghi_chu") VALUES (?)').run('dữ liệu của bản sau');
  db.close();
}

/**
 * Một đơn vị có tài khoản, ghi bằng đúng các cột mà bảng don_vi của đợt 1 có. Đến hết đợt 5 chỗ này dùng bộ truy vấn của
 * bản hiện tại (tx.donVi.create); từ đợt 6 bộ truy vấn ghi cả cột phienBan (ARCHITECTURE.md mục 21.2), cột mà CSDL đợt 1
 * chưa có, nên dòng đơn vị được chèn bằng SQL thô. Mã ứng dụng không bao giờ ghi lên CSDL cũ: máy chủ từ chối chạy khi
 * còn thiếu migration (các test bên dưới kiểm đúng điều đó).
 */
async function taoDonViDot1(db: PrismaClient, ten: string, tenDangNhap: string, them: { loai?: string; mucViecRieng?: string } = {}): Promise<void> {
  await db.$executeRaw`INSERT INTO don_vi ("ten", "tenKhongDau", "loai", "mucViecRieng", "capNhatLuc") VALUES (${ten}, ${boDau(ten)}, ${them.loai ?? 'XA_PHUONG'}, ${them.mucViecRieng ?? null}, ${new Date()})`;
  const [dv] = await db.$queryRaw<{ id: number | bigint }[]>`SELECT id FROM don_vi WHERE "ten" = ${ten}`;
  await taoTaiKhoan(db, { tenDangNhap, quyen: 'DON_VI', donViId: Number(dv!.id) });
}

/** Dữ liệu đợt 1 trong CSDL đợt 1: quantri, hai đơn vị có tài khoản, các dòng nhật ký tương ứng. */
async function napDuLieuDot1(tep: string): Promise<{ matKhauQuanTri: string }> {
  const db: PrismaClient = await taoDb(`file:${tep}`);
  try {
    const dv = taoDichVu(db, env);
    const matKhauQuanTri = matKhauMoi();
    await dv.taiKhoan.taoQuanTriBanDau(matKhauQuanTri);
    await taoDonViDot1(db, 'Xã Mẫu đợt một A', 'dux_dot1a');
    await taoDonViDot1(db, 'Cơ quan Mẫu đợt một B', 'dux_dot1b', { loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.8' });
    return { matKhauQuanTri };
  } finally {
    await db.$disconnect();
  }
}
/** Ảnh chụp các bảng của đợt 1 (nguyên từng dòng). */
function anhDot1(tep: string): string {
  const db = new Database(tep, { readonly: true });
  const ra: Record<string, unknown> = {};
  for (const bang of ['don_vi', 'tai_khoan', 'nhat_ky', 'lo_nhap']) ra[bang] = db.prepare(`SELECT * FROM "${bang}" ORDER BY id`).all();
  db.close();
  return JSON.stringify(ra, (_k, v: unknown) => (typeof v === 'bigint' ? `${v}n` : v));
}

describe('CSDL dựng cho test đúng là CSDL của đợt 1', () => {
  it('có năm migration trong kho (đợt 1, đợt 2, đợt 3, đợt 4, đợt 6; đợt 5 không có); CSDL đợt 1 chỉ có migration đầu và không có bảng nào của đợt 2, đợt 3, đợt 4, không có cột nào của đợt 6', async () => {
    expect(MIGRATION).toHaveLength(5);
    expect(MIGRATION.map((m) => m.replace(/^\d+_/, ''))).toEqual(['khoi_tao', 'dot_2', 'dot_3', 'dot_4', 'dot_6']);
    const tep = dungCsdlDot1();
    expect(migrationDaChay(tep)).toEqual([MIGRATION[0]]);
    const bang = cacBang(tep);
    for (const b of [...BANG_DOT_2, ...BANG_DOT_3, ...BANG_DOT_4]) expect(bang, b).not.toContain(b);
    expect(bang).toEqual(expect.arrayContaining(['don_vi', 'tai_khoan', 'phien_dang_nhap', 'nhat_ky', 'lo_nhap']));
    const db = await taoDb(`file:${tep}`);
    try {
      expect(await migrationConThieu(db)).toEqual([MIGRATION[1], MIGRATION[2], MIGRATION[3], MIGRATION[4]]);
      // Đợt 6 chỉ thêm cột (mục 21.2): bảng don_vi của đợt 1 chưa có cột khóa lạc quan.
      expect((await db.$queryRaw<{ name: string }[]>`SELECT name FROM pragma_table_info('don_vi')`).map((c) => c.name)).not.toContain('phienBan');
    } finally {
      await db.$disconnect();
    }
  });
});

describe('Máy chủ không chạy khi CSDL chưa cập nhật (mục 17.11 điểm 2)', () => {
  it('CSDL đợt 1 có dữ liệu: in đúng câu ra stderr, thoát mã 1, KHÔNG mở cổng, KHÔNG tự cập nhật, dữ liệu còn nguyên, không tạo kho tệp', async () => {
    const tep = dungCsdlDot1();
    await napDuLieuDot1(tep);
    const truoc = anhDot1(tep);
    const bangTruoc = cacBang(tep);
    const r = await batMayChu(tep);
    expect([r.ma, r.daLen]).toEqual([1, false]);
    expect(r.loi.trim()).toBe(CAU_CHUA_CAP_NHAT);
    expect(r.ra).not.toContain('Hệ thống đã chạy');
    expect(await congDangMo(r.cong)).toBe(false);
    expect(cacBang(tep)).toEqual(bangTruoc);
    expect(migrationDaChay(tep)).toEqual([MIGRATION[0]]);
    expect(anhDot1(tep)).toBe(truoc);
    expect(existsSync(path.join(thuMuc, `tep-${path.basename(tep, '.db')}`))).toBe(false);
    // Câu báo không lộ đường dẫn CSDL, tên migration hay dấu vết lỗi.
    expect(r.loi + r.ra).not.toMatch(/prisma|migration|\.db|at .*\(.*:\d+:\d+\)|Error:/i);
  });

  it('tệp CSDL có nhưng trống (0 byte, hoặc CSDL SQLite chưa có bảng nào): cũng dừng với đúng câu đó, mã 1, không tự tạo bảng', async () => {
    const khongByte = path.join(thuMuc, `trong-${randomUUID()}.db`);
    writeFileSync(khongByte, '');
    const chuaCoBang = path.join(thuMuc, `trong-${randomUUID()}.db`);
    const d = new Database(chuaCoBang);
    d.pragma('user_version = 0');
    d.exec('VACUUM');
    d.close();
    for (const tep of [khongByte, chuaCoBang]) {
      const r = await batMayChu(tep);
      expect([r.ma, r.daLen, r.loi.trim()]).toEqual([1, false, CAU_CHUA_CAP_NHAT]);
      expect(await congDangMo(r.cong)).toBe(false);
      expect(cacBang(tep)).toEqual([]);
    }
  });
});

describe('Máy chủ không tạo CSDL rỗng khi tệp CSDL chưa có (mục 17.11 điểm 20, INFO-32.1)', () => {
  it('thư mục chứa cũng chưa có: dừng với câu "Chưa có cơ sở dữ liệu…", mã 1; KHÔNG tạo tệp, KHÔNG tạo thư mục, không mở cổng, không tạo kho tệp', async () => {
    const ngoai = path.join(thuMuc, `chua-co-${randomUUID()}`);
    const tep = path.join(ngoai, 'con', 'nq04.db');
    const r = await batMayChu(tep);
    expect([r.ma, r.daLen]).toEqual([1, false]);
    expect(r.loi.trim()).toBe(CAU_CHUA_CO_CSDL);
    expect(r.ra).toBe('');
    expect(await congDangMo(r.cong)).toBe(false);
    expect(existsSync(tep)).toBe(false);
    expect(existsSync(ngoai)).toBe(false);
    expect(existsSync(path.join(thuMuc, `tep-${path.basename(tep, '.db')}`))).toBe(false);
    // Câu báo không lộ đường dẫn, không có dấu vết lỗi.
    expect(r.loi + r.ra).not.toMatch(/prisma|migration|\.db|chua-co|at .*\(.*:\d+:\d+\)|Error:/i);
  });

  it('thư mục có sẵn, chỉ thiếu tệp: cũng dừng với đúng câu đó; không có tệp .db, -wal, -shm, -journal nào được tạo', async () => {
    const ten = `chua-co-${randomUUID()}.db`;
    const tep = path.join(thuMuc, ten);
    const r = await batMayChu(tep);
    expect([r.ma, r.daLen, r.loi.trim()]).toEqual([1, false, CAU_CHUA_CO_CSDL]);
    expect(readdirSync(thuMuc).filter((t) => t.startsWith(ten))).toEqual([]);
  });

  it('sau đó chạy cài đặt thì có CSDL và máy chủ lên được (câu báo chỉ đúng đường)', async () => {
    const tep = path.join(thuMuc, `chua-co-${randomUUID()}`, 'nq04.db');
    expect((await batMayChu(tep)).loi.trim()).toBe(CAU_CHUA_CO_CSDL);
    expect(existsSync(tep)).toBe(false);
    const cd = chayLenh('cai-dat', tep, `${matKhauMoi()}\n`);
    expect([cd.ma, cd.loi]).toEqual([0, '']);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    const may = await batMayChu(tep);
    try {
      expect([may.daLen, may.loi]).toEqual([true, '']);
    } finally {
      await tatMayChu(may);
    }
  }, 120_000);
});

describe('CSDL thuộc bản phần mềm mới hơn: cả bốn lệnh đều dừng, không ghi gì (mục 17.11 điểm 20, INFO-32.2)', () => {
  /** CSDL đã cập nhật đủ, có quantri và hai đơn vị, rồi thêm dấu vết của một bản mới hơn. */
  async function csdlBanSau(kieu: 'xong' | 'do-dang' | 'hoan-tac' = 'xong'): Promise<{ tep: string; matKhauQuanTri: string }> {
    const tep = path.join(thuMuc, `ban-sau-${randomUUID()}.db`);
    writeFileSync(tep, readFileSync(inject('tepKhuon')));
    const { matKhauQuanTri } = await napDuLieuDot1(tep);
    themMigrationLa(tep, kieu);
    return { tep, matKhauQuanTri };
  }
  const khoCua = (tep: string): string => path.join(thuMuc, `tep-${path.basename(tep, '.db')}`);

  it('CSDL khuôn của bộ test: đủ hai migration, chưa có gì lạ (để các ca dưới chỉ khác ở đúng một dòng migration)', () => {
    const tep = path.join(thuMuc, `khuon-${randomUUID()}.db`);
    writeFileSync(tep, readFileSync(inject('tepKhuon')));
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    themMigrationLa(tep);
    expect(migrationDaChay(tep)).toEqual([...MIGRATION, MIGRATION_LA]);
    expect(cacBang(tep)).toContain('bang_cua_ban_sau');
  });

  it('máy chủ: in đúng câu ra stderr, thoát mã 1, không mở cổng, không tạo kho tệp, CSDL còn nguyên từng dòng', async () => {
    const { tep } = await csdlBanSau();
    const truoc = chupHet(tep);
    const r = await batMayChu(tep);
    expect([r.ma, r.daLen]).toEqual([1, false]);
    expect(r.loi.trim()).toBe(CAU_CSDL_MOI_HON);
    expect(r.ra).toBe('');
    expect(await congDangMo(r.cong)).toBe(false);
    expect(chupHet(tep)).toBe(truoc);
    expect(existsSync(khoCua(tep))).toBe(false);
    // Không lộ tên migration, đường dẫn hay dấu vết lỗi.
    expect(r.loi + r.ra).not.toMatch(/prisma|migration|ban_sau|\.db|at .*\(.*:\d+:\d+\)|Error:/i);
  });

  it('cài đặt: dừng với đúng câu đó, mã 1; không chạy migration, không nạp danh mục, không hỏi hay đổi mật khẩu quantri', async () => {
    const { tep, matKhauQuanTri } = await csdlBanSau();
    const truoc = chupHet(tep);
    const r = chayLenh('cai-dat', tep, `${matKhauMoi()}\n`);
    expect([r.ma, r.loi.trim(), r.ra]).toEqual([1, CAU_CSDL_MOI_HON, '']);
    expect(chupHet(tep)).toBe(truoc);
    expect(r.ra + r.loi).not.toContain(matKhauQuanTri);
  }, 60_000);

  it('đặt lại quản trị: dừng với đúng câu đó, mã 1; mật khẩu quantri không đổi, không thêm dòng nhật ký', async () => {
    const { tep } = await csdlBanSau();
    const truoc = chupHet(tep);
    const mk = matKhauMoi();
    const r = chayLenh('dat-lai-quan-tri', tep, `${mk}\n`);
    expect([r.ma, r.loi.trim(), r.ra]).toEqual([1, CAU_CSDL_MOI_HON, '']);
    expect(chupHet(tep)).toBe(truoc);
    expect(r.ra + r.loi).not.toContain(mk);
  }, 60_000);

  it('nạp dữ liệu mẫu (cả khi có --van-nap): dừng với đúng câu đó, mã 1; không tạo đơn vị, tài khoản, việc, tệp nào; không in mật khẩu', async () => {
    const { tep } = await csdlBanSau();
    const truoc = chupHet(tep);
    for (const thamSo of [[], ['--van-nap']]) {
      const r = chayLenh('du-lieu-mau', tep, '', thamSo);
      expect([r.ma, r.loi.trim(), r.ra], thamSo.join(' ')).toEqual([1, CAU_CSDL_MOI_HON, '']);
      expect(chupHet(tep)).toBe(truoc);
      expect(existsSync(khoCua(tep))).toBe(false);
    }
  }, 60_000);

  it('migration lạ còn đang dở (chưa có finished_at): vẫn coi là bản mới hơn đã bắt đầu đổi cấu trúc, máy chủ và cài đặt đều dừng', async () => {
    const { tep } = await csdlBanSau('do-dang');
    const truoc = chupHet(tep);
    const may = await batMayChu(tep);
    expect([may.ma, may.daLen, may.loi.trim()]).toEqual([1, false, CAU_CSDL_MOI_HON]);
    const cd = chayLenh('cai-dat', tep);
    expect([cd.ma, cd.loi.trim(), cd.ra]).toEqual([1, CAU_CSDL_MOI_HON, '']);
    expect(chupHet(tep)).toBe(truoc);
  }, 60_000);

  it('CSDL đợt 1 (còn thiếu migration) mà lại có migration lạ: báo "bản mới hơn", KHÔNG chạy migration còn thiếu lên dữ liệu lạ', async () => {
    const tep = dungCsdlDot1();
    await napDuLieuDot1(tep);
    themMigrationLa(tep);
    const truoc = chupHet(tep);
    const bangTruoc = cacBang(tep);
    const may = await batMayChu(tep);
    expect([may.ma, may.daLen, may.loi.trim()]).toEqual([1, false, CAU_CSDL_MOI_HON]);
    const cd = chayLenh('cai-dat', tep);
    expect([cd.ma, cd.loi.trim(), cd.ra]).toEqual([1, CAU_CSDL_MOI_HON, '']);
    expect(cacBang(tep)).toEqual(bangTruoc);
    for (const b of BANG_DOT_2) expect(bangTruoc, b).not.toContain(b);
    expect(migrationDaChay(tep)).toEqual([MIGRATION[0], MIGRATION_LA]);
    expect(chupHet(tep)).toBe(truoc);
  }, 60_000);

  it('migration lạ đã được đánh dấu hoàn tác: không tính, máy chủ chạy bình thường (cùng cách đọc với migration còn thiếu)', async () => {
    const { tep } = await csdlBanSau('hoan-tac');
    const may = await batMayChu(tep);
    try {
      expect([may.daLen, may.loi]).toEqual([true, '']);
    } finally {
      await tatMayChu(may);
    }
  }, 60_000);

  it('migration đợt 2 đang dở (chưa có finished_at) hoặc đã bị đánh dấu hoàn tác: vẫn coi là chưa áp dụng, không chạy', async () => {
    for (const cach of ['do-dang', 'hoan-tac'] as const) {
      const tep = path.join(thuMuc, `${cach}-${randomUUID()}.db`);
      writeFileSync(tep, readFileSync(inject('tepKhuon')));
      const db = new Database(tep);
      db.prepare(`UPDATE _prisma_migrations SET ${cach === 'do-dang' ? 'finished_at = NULL' : "rolled_back_at = '2026-12-29 00:00:00'"} WHERE migration_name = ?`).run(MIGRATION[1]);
      db.close();
      const r = await batMayChu(tep);
      expect([r.ma, r.daLen, r.loi.trim()], cach).toEqual([1, false, CAU_CHUA_CAP_NHAT]);
    }
  });
});

describe('Lệnh cài đặt cập nhật CSDL đợt 1 lên đợt 2; chạy lại không đổi gì (mục 17.11 điểm 2, 18)', () => {
  it('thêm bảng, nạp 79 việc, mở kỳ; giữ nguyên đơn vị, tài khoản, nhật ký; không hỏi mật khẩu; rồi máy chủ chạy được và đăng nhập bằng mật khẩu cũ', async () => {
    const tep = dungCsdlDot1();
    const { matKhauQuanTri } = await napDuLieuDot1(tep);
    const truoc = JSON.parse(anhDot1(tep)) as Record<string, { id: number }[]>;
    expect([truoc.don_vi!.length, truoc.tai_khoan!.length]).toEqual([2, 3]);

    // Không đưa gì vào stdin: lệnh không được chờ hỏi mật khẩu vì quantri đã có.
    const r1 = caiDat(tep);
    expect([r1.ma, r1.loi]).toEqual([0, '']);
    expect(r1.ra).toContain('Đã nạp danh mục: 14 nhóm, 79 nhiệm vụ.');
    // INFO-111 (đợt 6): màn hình của lần cập nhật CÓ thay đổi. Dòng sao lưu trước khi cập nhật, các dòng nạp, rồi dòng nói rõ
    // cơ sở dữ liệu ĐÃ được cập nhật đứng ngay trước dòng tài khoản; không còn câu "Không thay đổi gì." đứng cuối màn hình.
    const dong1 = r1.ra.split('\n');
    expect(dong1[0]).toMatch(/^Đã sao lưu dữ liệu trước khi cập nhật: bản lúc \d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}\.$/);
    expect(dong1.slice(1)).toEqual([
      'Đã nạp danh mục: 14 nhóm, 79 nhiệm vụ.',
      'Đã nạp biểu số liệu quý: 20 chỉ tiêu, 4 kỳ quý, 6 ngưỡng cảnh báo.',
      'Đã cập nhật cơ sở dữ liệu lên bản mới.',
      'Tài khoản quantri đã có, giữ nguyên.',
      'Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri',
      '',
    ]);
    expect(r1.ra).not.toContain('Không thay đổi gì');
    expect(r1.ra).not.toContain(matKhauQuanTri);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    expect(cacBang(tep)).toEqual(expect.arrayContaining([...BANG_DOT_2, ...BANG_DOT_3, ...BANG_DOT_4]));

    const sau1 = JSON.parse(anhDot1(tep)) as Record<string, { id: number; hanhDong?: string }[]>;
    // Đơn vị, tài khoản (kể cả mật khẩu băm), lô nhập: nguyên từng dòng. Riêng bảng đơn vị được migration đợt 6 thêm
    // đúng một cột (phienBan, mặc định 0; mục 21.2): mọi cột cũ nguyên từng giá trị.
    for (const bang of ['tai_khoan', 'lo_nhap']) expect(sau1[bang], bang).toEqual(truoc[bang]);
    expect((sau1.don_vi as unknown as Record<string, unknown>[]).map(({ phienBan, ...cu }) => [phienBan, cu])).toEqual(truoc.don_vi!.map((d) => [0, d]));
    // Nhật ký: các dòng cũ còn nguyên, thêm đúng một dòng khởi tạo danh mục.
    expect(sau1.nhat_ky!.slice(0, truoc.nhat_ky!.length)).toEqual(truoc.nhat_ky);
    expect(sau1.nhat_ky!.slice(truoc.nhat_ky!.length).map((n) => n.hanhDong)).toEqual(['danh_muc.khoi_tao']);

    let db = await taoDb(`file:${tep}`);
    try {
      // Đợt 3 (mục 18.15 điểm 9): thêm bốn kỳ quý năm 2027 (chưa mở) bên cạnh kỳ số liệu nền, 20 chỉ tiêu, sáu ngưỡng.
      expect([await db.nhomNhiemVu.count(), await db.nhiemVu.count(), await db.kyBaoCao.count()]).toEqual([14, 79, 5]);
      expect((await db.kyBaoCao.findMany({ orderBy: { id: 'asc' } })).map((k) => `${k.loai}:${k.nam}:${k.quy}:${k.trangThai}`)).toEqual([
        'SO_LIEU_NEN:2026:0:DANG_MO',
        'QUY:2027:1:CHUA_MO',
        'QUY:2027:2:CHUA_MO',
        'QUY:2027:3:CHUA_MO',
        'QUY:2027:4:CHUA_MO',
      ]);
      expect([await db.chiTieu.count(), await db.cauHinh.count(), await db.baoCaoKy.count(), await db.soLieu.count()]).toEqual([20, 6, 0, 0]);
      expect([await db.viecDonVi.count(), await db.soLieuNen.count(), await db.tep.count(), await db.banNhap.count()]).toEqual([0, 0, 0, 0]);
      // Đợt 4: năm bảng mới có mặt và rỗng; lô nhập cũ của đợt 1 nhận loại mặc định DON_VI, không gắn đơn vị nào.
      expect([await db.mucTaiSan.count(), await db.mucTaiSanDiaBan.count(), await db.lichSuTaiSan.count(), await db.capGiuRieng.count(), await db.khaiKhongCo.count()]).toEqual([0, 0, 0, 0, 0]);
      expect((await db.loNhap.findMany({ select: { loai: true, donViId: true } })).every((l) => l.loai === 'DON_VI' && l.donViId === null)).toBe(true);
      expect(await migrationConThieu(db)).toEqual([]);
    } finally {
      await db.$disconnect();
    }

    // Chạy lại hai lần: không đổi một dòng nào ở bất kỳ bảng nào.
    const anh = chupHet(tep);
    for (let i = 0; i < 2; i++) {
      const r = caiDat(tep);
      expect([r.ma, r.loi]).toEqual([0, '']);
      expect(r.ra).not.toContain('Đã nạp danh mục');
      // Chạy lại: không sao lưu thêm, không nói "đã cập nhật"; đúng ba dòng.
      expect(r.ra.split('\n')).toEqual([
        'Cơ sở dữ liệu đã ở bản mới nhất.',
        'Tài khoản quantri đã có, giữ nguyên.',
        'Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri',
        '',
      ]);
      expect(chupHet(tep)).toBe(anh);
    }

    // Bây giờ máy chủ chạy được; tài khoản cũ đăng nhập bằng mật khẩu cũ; đơn vị cũ thấy việc của đợt 2.
    const may = await batMayChu(tep);
    try {
      expect([may.daLen, may.loi]).toEqual([true, '']);
      const goc = `http://127.0.0.1:${may.cong}`;
      const dn = await fetch(`${goc}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenDangNhap: 'quantri', matKhau: matKhauQuanTri }),
      });
      expect(dn.status).toBe(200);
      const cookie = dn.headers.getSetCookie()[0]!.split(';')[0]!;
      const nk = await fetch(`${goc}/api/quan-tri/nhat-ky?pageSize=100`, { headers: { Cookie: cookie } });
      expect(nk.status).toBe(200);
      const hanhDong = ((await nk.json()) as { data: { hanhDong: string }[] }).data.map((d) => d.hanhDong);
      expect(hanhDong).toEqual(expect.arrayContaining(['quan_tri.khoi_tao', 'danh_muc.khoi_tao', 'dang_nhap.thanh_cong']));
      // Khởi động máy chủ không nạp lại danh mục (đã có), không thêm dòng khởi tạo thứ hai.
      expect(hanhDong.filter((h) => h === 'danh_muc.khoi_tao')).toHaveLength(1);
    } finally {
      may.con.kill('SIGTERM');
      for (let i = 0; i < 50 && may.con.exitCode === null && may.con.signalCode === null; i++) await ngu(100);
    }
    db = await taoDb(`file:${tep}`);
    try {
      expect(await db.nhiemVu.count()).toBe(79);
    } finally {
      await db.$disconnect();
    }
  }, 180_000);

  it('máy mới hoàn toàn: cài đặt một lần là đủ cả hai migration, danh mục, kỳ và quantri', async () => {
    const tep = path.join(thuMuc, `moi-${randomUUID()}.db`);
    const mk = matKhauMoi();
    const r = caiDat(tep, `${mk}\n`);
    expect([r.ma, r.loi]).toEqual([0, '']);
    expect(r.ra).toContain('Đã nạp danh mục: 14 nhóm, 79 nhiệm vụ.');
    expect(r.ra).toContain('Đã tạo tài khoản quantri.');
    expect(r.ra + r.loi).not.toContain(mk);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    // Lệnh cài đặt không tạo kho tệp, không dọn tệp tạm (việc đó là của máy chủ lúc khởi động).
    expect(existsSync(path.join(thuMuc, `tep-${path.basename(tep, '.db')}`))).toBe(false);
  }, 120_000);
});

describe('Máy chủ khởi động trên CSDL đã cập nhật nhưng danh mục còn trống (mục 17.11 điểm 6)', () => {
  it('tự nạp danh mục 79 việc một lần, dọn tệp tạm còn sót trong kho, báo tệp mồ côi mà không xóa', async () => {
    const tep = path.join(thuMuc, `khuon-${randomUUID()}.db`);
    writeFileSync(tep, readFileSync(inject('tepKhuon')));
    const kho = path.join(thuMuc, `tep-${path.basename(tep, '.db')}`);
    mkdirSync(path.join(kho, 'tam'), { recursive: true });
    mkdirSync(path.join(kho, 'ab'), { recursive: true });
    writeFileSync(path.join(kho, 'tam', `${'c'.repeat(32)}.tai`), 'dang do');
    const moCoi = path.join(kho, 'ab', `${'ab'.repeat(16)}.pdf`);
    writeFileSync(moCoi, '%PDF-1.4 mo coi');
    const may = await batMayChu(tep, { LOG_LEVEL: 'info' });
    try {
      expect(may.daLen).toBe(true);
      expect(readdirSync(path.join(kho, 'tam'))).toEqual([]);
      expect(existsSync(moCoi)).toBe(true);
      expect(may.ra).toContain('Đã xóa tệp tạm còn sót');
      expect(may.ra).toContain('Có tệp trong kho không còn dữ liệu đi kèm');
    } finally {
      may.con.kill('SIGTERM');
      for (let i = 0; i < 50 && may.con.exitCode === null && may.con.signalCode === null; i++) await ngu(100);
    }
    const db = await taoDb(`file:${tep}`);
    try {
      // Máy chủ tự nạp cả phần gốc của đợt 3: bốn kỳ quý 2027, 20 chỉ tiêu, sáu ngưỡng.
      expect([await db.nhomNhiemVu.count(), await db.nhiemVu.count(), await db.kyBaoCao.count()]).toEqual([14, 79, 5]);
      expect([await db.chiTieu.count(), await db.cauHinh.count()]).toEqual([20, 6]);
      expect(await db.nhatKy.count({ where: { hanhDong: 'danh_muc.khoi_tao' } })).toBe(1);
    } finally {
      await db.$disconnect();
    }
  }, 120_000);

  it('THU_MUC_TEP đặt trong thư mục mã hoặc thư mục phục vụ tĩnh: máy chủ từ chối khởi động, nêu tên biến, không in giá trị (17.11 điểm 3)', async () => {
    const tep = path.join(thuMuc, `cam-${randomUUID()}.db`);
    writeFileSync(tep, readFileSync(inject('tepKhuon')));
    for (const duong of ['./dist/client/tep', 'public', './src/../prisma/tep', path.join(GOC, 'node_modules', '.tep')]) {
      const r = await batMayChu(tep, { THU_MUC_TEP: duong });
      expect([r.ma === 0, r.daLen], duong).toEqual([false, false]);
      expect(r.ma, duong).not.toBeNull();
      expect(r.loi, duong).toContain('THU_MUC_TEP');
      expect(r.loi, duong).toContain('không được nằm trong thư mục mã hoặc thư mục phục vụ tĩnh');
      expect(existsSync(path.resolve(GOC, duong)), duong).toBe(false);
    }
  }, 120_000);

  it('THU_MUC_TEP ở chỗ khác trong thư mục cài đặt (không phải du-lieu/): máy chủ cũng từ chối, câu báo chỉ cách sửa, không tạo thư mục, không in giá trị (17.11 điểm 20)', async () => {
    const tep = path.join(thuMuc, `cam2-${randomUUID()}.db`);
    writeFileSync(tep, readFileSync(inject('tepKhuon')));
    const la = `kho-la-${randomUUID().slice(0, 8)}`;
    for (const duong of [la, `tests/${la}`, `docs/${la}/tep`, `du-lieu-${la}`, `du-lieu/../${la}`]) {
      const r = await batMayChu(tep, { THU_MUC_TEP: duong });
      expect([r.ma === 0, r.daLen], duong).toEqual([false, false]);
      expect(r.ma, duong).not.toBeNull();
      expect(r.loi, duong).toContain('THU_MUC_TEP');
      expect(r.loi, duong).toContain('trong thư mục cài đặt nq04 chỉ được dùng du-lieu/');
      expect(r.loi, duong).toContain('Sửa dòng THU_MUC_TEP trong tệp .env thành ./du-lieu/tep, xóa dòng đó, hoặc trỏ ra một thư mục ngoài nq04.');
      expect(r.loi, duong).not.toContain(la);
      expect(await congDangMo(r.cong), duong).toBe(false);
      expect(existsSync(path.resolve(GOC, duong)), duong).toBe(false);
    }
  }, 120_000);

  it('THU_MUC_TEP là liên kết tượng trưng ở ngoài trỏ vào thư mục mã: máy chủ từ chối; trỏ tới một thư mục ngoài khác: máy chủ chạy', async (ctx) => {
    const tep = path.join(thuMuc, `lk-${randomUUID()}.db`);
    writeFileSync(tep, readFileSync(inject('tepKhuon')));
    const tam = path.join(thuMuc, `lk-${randomUUID()}`);
    mkdirSync(path.join(tam, 'that'), { recursive: true });
    const [vaoMa, raNgoai] = [path.join(tam, 'vao-ma'), path.join(tam, 'ra-ngoai')];
    try {
      symlinkSync(path.join(GOC, 'src'), vaoMa, 'dir');
      symlinkSync(path.join(tam, 'that'), raNgoai, 'dir');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'EPERM') return ctx.skip();
      throw e;
    }
    try {
      for (const duong of [vaoMa, path.join(vaoMa, 'kho-chua-co')]) {
        const r = await batMayChu(tep, { THU_MUC_TEP: duong });
        expect([r.ma === 0, r.daLen], duong).toEqual([false, false]);
        expect(r.ma).not.toBeNull();
        expect(r.loi).toContain('THU_MUC_TEP');
        expect(r.loi).toContain('trong thư mục cài đặt nq04 chỉ được dùng du-lieu/');
      }
      expect(existsSync(path.join(GOC, 'src', 'kho-chua-co'))).toBe(false);
      expect(existsSync(path.join(GOC, 'src', 'tam'))).toBe(false);
      const may = await batMayChu(tep, { THU_MUC_TEP: path.join(raNgoai, 'kho') });
      try {
        expect([may.daLen, may.loi]).toEqual([true, '']);
      } finally {
        await tatMayChu(may);
      }
    } finally {
      // Gỡ liên kết bằng unlink, không xóa đệ quy qua liên kết trỏ vào kho mã.
      unlinkSync(vaoMa);
      unlinkSync(raNgoai);
    }
  }, 120_000);
});
