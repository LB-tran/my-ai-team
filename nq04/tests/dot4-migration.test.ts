// Đợt 4: cập nhật CSDL của đợt 3 đang có dữ liệu lên đợt 4 (ARCHITECTURE.md mục 19.2, 19.8 điểm 8, 17.11 điểm 2).
// Dựng một CSDL đúng cấu trúc đợt 3 (ba migration đầu, chạy đúng tệp SQL trong kho), chép vào đó dữ liệu do chính ứng dụng
// tạo ra (đơn vị, tài khoản, việc, minh chứng, tệp, bản nháp, số liệu nền, lô nhập, nhật ký), rồi chạy ĐÚNG lệnh cài đặt thật.
// Điều phải giữ: không dòng cũ nào đổi; cột mới nhận giá trị mặc định; năm bảng mới rỗng; ràng buộc CHECK của minh_chung
// chặn cả hai chủ đều trống lẫn cả hai chủ đều có; migration hỏng giữa chừng không để lại cấu trúc nửa vời.
import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';
import { afterAll, afterEach, beforeAll, describe, expect, inject, it } from 'vitest';
import type { KetQuaLuuTaiSan, TaiSanCuaDonVi, ViecChiTiet } from '@/core/kieu';
import { taoDb } from '@/models/db';
import { migrationConThieu } from '@/models/migration';
import { doi, idNhiemVu, luuSoLieuNen, pdfMau, taiTep, themVanBan } from './helpers/dot-2';
import { khoiTaoDot3 } from './helpers/dot-3';
import { GOC as GOC_TAI_SAN, datKhongCo, taoMuc, themVanBanMuc } from './helpers/dot-4';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { taoTepDanhSach } from './helpers/excel';
import { vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX_CLI = path.join(path.dirname(createRequire(import.meta.url).resolve('tsx/package.json')), 'dist', 'cli.mjs');
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;
const CAU_CHUA_CAP_NHAT = 'Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';
const MIGRATION = readdirSync(path.join(GOC, 'prisma', 'migrations'), { withFileTypes: true })
  .filter((t) => t.isDirectory())
  .map((t) => t.name)
  .sort();
const BANG_DOT_4 = ['cap_giu_rieng', 'khai_khong_co', 'lich_su_tai_san', 'muc_tai_san', 'muc_tai_san_dia_ban'];
type Dong = Record<string, unknown>;

const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
let thuMuc: string;
let nguon: BoThu;
let danCu: DanCu;
let idViec: number;
const dangChay: ChildProcess[] = [];

const cacBang = (tep: string): string[] => {
  const db = new Database(tep, { readonly: true });
  const ds = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as { name: string }[]).map((d) => d.name);
  db.close();
  return ds;
};
const cacCot = (tep: string, bang: string): string[] => {
  const db = new Database(tep, { readonly: true });
  const ds = (db.prepare(`PRAGMA table_info("${bang}")`).all() as { name: string }[]).map((d) => d.name);
  db.close();
  return ds;
};
const migrationDaChay = (tep: string): string[] => {
  const db = new Database(tep, { readonly: true });
  const ds = (db.prepare('SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name').all() as { migration_name: string }[]).map((d) => d.migration_name);
  db.close();
  return ds;
};
/** Mọi dòng của mọi bảng (trừ bảng theo dõi migration), theo rowid; số lớn và khối nhị phân đổi sang chuỗi để so. */
function chupHet(tep: string): Record<string, Dong[]> {
  const d = new Database(tep, { readonly: true });
  const ra: Record<string, Dong[]> = {};
  for (const bang of cacBang(tep)) {
    if (bang === '_prisma_migrations') continue;
    ra[bang] = (d.prepare(`SELECT * FROM "${bang}" ORDER BY rowid`).all() as Dong[]).map((x) =>
      Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'bigint' ? `${v}n` : Buffer.isBuffer(v) ? `0x${v.toString('hex')}` : v])),
    );
  }
  d.close();
  return ra;
}

/** CSDL đúng cấu trúc đợt 3: chạy đúng ba tệp SQL đầu, chép ba dòng theo dõi migration từ CSDL khuôn do Prisma dựng. */
function dungCsdlDot3(): string {
  const tep = path.join(thuMuc, `dot3-${randomUUID()}.db`);
  const khuon = new Database(inject('tepKhuon'), { readonly: true });
  const ddl = (khuon.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = '_prisma_migrations'").get() as { sql: string }).sql;
  const dong = khuon.prepare('SELECT * FROM _prisma_migrations ORDER BY migration_name LIMIT 3').all() as Dong[];
  khuon.close();
  const db = new Database(tep);
  for (const m of MIGRATION.slice(0, 3)) db.exec(readFileSync(path.join(GOC, 'prisma', 'migrations', m, 'migration.sql'), 'utf8'));
  db.exec(ddl);
  for (const d of dong) {
    const cot = Object.keys(d);
    db.prepare(`INSERT INTO _prisma_migrations (${cot.map((c) => `"${c}"`).join(', ')}) VALUES (${cot.map(() => '?').join(', ')})`).run(...cot.map((c) => d[c]));
  }
  db.close();
  return tep;
}

/** Chép mọi dòng của các bảng đợt 3 từ CSDL nguồn (đợt 4, chưa dùng chức năng đợt 4) sang CSDL đợt 3, chỉ các cột đợt 3 có. */
function chepDuLieu(tepNguon: string, tepDich: string): void {
  const db = new Database(tepDich);
  db.pragma('foreign_keys = OFF');
  db.exec(`ATTACH DATABASE '${tepNguon.replace(/'/g, "''")}' AS nguon`);
  // Danh mục, kỳ, chỉ tiêu, ngưỡng do migration đợt 3 không tự nạp; mọi bảng đều chép từ nguồn.
  for (const bang of cacBang(tepDich)) {
    if (bang === '_prisma_migrations') continue;
    const cot = (db.prepare(`PRAGMA main.table_info("${bang}")`).all() as { name: string }[]).map((c) => `"${c.name}"`).join(', ');
    db.exec(`DELETE FROM main."${bang}" WHERE 1 = 0; INSERT INTO main."${bang}" (${cot}) SELECT ${cot} FROM nguon."${bang}"`);
  }
  db.exec('DETACH DATABASE nguon');
  db.pragma('foreign_keys = ON');
  expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
  db.close();
}

const moiTruong = (tep: string, them: Record<string, string> = {}): NodeJS.ProcessEnv => ({
  ...process.env,
  DATABASE_URL: `file:${tep}`,
  THU_MUC_TEP: nguon.env.THU_MUC_TEP,
  HOST: '127.0.0.1',
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  ...them,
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
/** Bật máy chủ thật; chờ tới khi nó tự thoát hoặc in "Hệ thống đã chạy". */
async function batMayChu(tep: string): Promise<{ ma: number | null; ra: string; loi: string; daLen: boolean; cong: number; con: ChildProcess }> {
  const cong = await congTrong();
  const con = spawn(process.execPath, ['--import', TSX, path.join(GOC, 'src', 'api', 'server.ts')], { cwd: GOC, env: moiTruong(tep, { PORT: String(cong) }), stdio: ['ignore', 'pipe', 'pipe'] });
  dangChay.push(con);
  let ra = '';
  let loi = '';
  con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
  con.stderr!.on('data', (d: Buffer) => (loi += d.toString('utf8')));
  for (let i = 0; i < 600 && con.exitCode === null && !ra.includes('Hệ thống đã chạy'); i++) await ngu(100);
  await ngu(50);
  return { ma: con.exitCode, ra, loi, daLen: ra.includes('Hệ thống đã chạy'), cong, con };
}
function caiDat(tep: string): { ma: number | null; ra: string; loi: string } {
  const r = spawnSync(process.execPath, [TSX_CLI, path.join(GOC, 'scripts', 'cai-dat.ts')], { cwd: GOC, input: '', encoding: 'utf8', timeout: 110_000, env: moiTruong(tep) });
  return { ma: r.status, ra: r.stdout ?? '', loi: r.stderr ?? '' };
}

beforeAll(async () => {
  thuMuc = path.join(inject('thuMucTam'), 'dot4-migration');
  mkdirSync(thuMuc, { recursive: true });
  // CSDL nguồn: dữ liệu do chính ứng dụng tạo, chỉ dùng chức năng của đợt 1 đến đợt 3.
  nguon = await dungUngDung();
  danCu = await dungDanCu(nguon);
  // Danh mục 79 việc, kỳ số liệu nền, bốn kỳ quý, 20 chỉ tiêu, sáu ngưỡng: đủ như một máy đợt 3 đã cài đặt xong.
  await khoiTaoDot3(nguon);
  const qt = await vao(nguon.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  const a = await vao(nguon.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
  const b = await vao(nguon.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau);
  idViec = await idNhiemVu(nguon.db, 'CHUNG-01');
  doi(await themVanBan(a, idViec, { soVanBan: '11/KH-MAU', trichYeu: 'Kế hoạch mẫu trước khi cập nhật' }), 201);
  doi(await taiTep(a, idViec, pdfMau('truoc-cap-nhat'), 'ke-hoach-truoc-cap-nhat.pdf'), 201);
  doi(await themVanBan(b, idViec, { soVanBan: '12/KH-MAU' }), 201);
  doi(await luuSoLieuNen(a, { conPhaiThuHoiNghin: 1234, donTon: 5 }));
  expect((await a.goi('PUT', `/api/ban-nhap/viec-${idViec}`, { body: { duLieu: { ghiChu: 'đang gõ dở (mẫu)' } } })).status).toBeLessThan(500);
  // Một lô nhập danh sách đơn vị của đợt 1 còn chờ xác nhận.
  const tep = await taoTepDanhSach([{ ten: 'Xã Mẫu Lô Cũ', loai: 'Xã, phường', tenDangNhap: 'dux_locu' }]);
  expect((await qt.taiTepLen(tep)).status).toBe(201);
  expect(await nguon.db.loNhap.count()).toBe(1);
  expect(await nguon.db.minhChung.count()).toBe(3);
  await nguon.db.$queryRawUnsafe('PRAGMA wal_checkpoint(TRUNCATE)');
}, 120_000);
afterEach(() => {
  for (const con of dangChay.splice(0)) if (con.exitCode === null && con.signalCode === null) con.kill('SIGKILL');
});
afterAll(async () => {
  await nguon.dong();
});

describe('CSDL đợt 3 có dữ liệu: cập nhật lên đợt 4 giữ nguyên dữ liệu (mục 19.2, 19.8 điểm 8)', () => {
  it('CSDL dựng cho test đúng là CSDL của đợt 3: ba migration, không bảng nào của đợt 4, lo_nhap và minh_chung chưa có cột mới', async () => {
    expect(MIGRATION.map((m) => m.replace(/^\d+_/, ''))).toEqual(['khoi_tao', 'dot_2', 'dot_3', 'dot_4']);
    const tep = dungCsdlDot3();
    chepDuLieu(nguon.csdl.tep, tep);
    expect(migrationDaChay(tep)).toEqual(MIGRATION.slice(0, 3));
    expect(cacBang(tep).filter((b) => BANG_DOT_4.includes(b))).toEqual([]);
    expect(cacCot(tep, 'lo_nhap')).not.toEqual(expect.arrayContaining(['loai']));
    expect(cacCot(tep, 'minh_chung')).not.toContain('mucTaiSanId');
    const anh = chupHet(tep);
    expect([anh.don_vi!.length, anh.tai_khoan!.length, anh.minh_chung!.length, anh.tep!.length, anh.lo_nhap!.length, anh.nhiem_vu!.length]).toEqual([2, 5, 3, 1, 1, 79]);
    expect(anh.nhat_ky!.length).toBeGreaterThan(5);
    const db = await taoDb(`file:${tep}`);
    try {
      expect(await migrationConThieu(db)).toEqual([MIGRATION[3]]);
    } finally {
      await db.$disconnect();
    }
  });

  it('máy chủ đợt 4 không chạy trên CSDL đợt 3 và không tự cập nhật; lệnh cài đặt cập nhật: mọi dòng cũ nguyên từng cột, cột mới nhận mặc định, năm bảng mới rỗng; chạy lại không đổi gì', async () => {
    const tep = dungCsdlDot3();
    chepDuLieu(nguon.csdl.tep, tep);
    const truoc = chupHet(tep);

    const may = await batMayChu(tep);
    expect([may.daLen, may.ma]).toEqual([false, 1]);
    expect(may.loi).toContain(CAU_CHUA_CAP_NHAT);
    expect(chupHet(tep)).toEqual(truoc);
    expect(migrationDaChay(tep)).toEqual(MIGRATION.slice(0, 3));

    const r = caiDat(tep);
    expect([r.ma, r.loi]).toEqual([0, '']);
    expect(r.ra).toContain('Tài khoản quantri đã có. Không thay đổi gì.');
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    expect(cacBang(tep)).toEqual(expect.arrayContaining(BANG_DOT_4));
    const sau = chupHet(tep);
    // Mọi bảng của đợt 3: đủ số dòng cũ, từng dòng nguyên từng cột cũ. Nhật ký không thêm dòng nào (danh mục đã có).
    for (const bang of Object.keys(truoc)) {
      const cotCu = Object.keys(truoc[bang]![0] ?? {});
      const chiCotCu = (d: Dong): Dong => Object.fromEntries(cotCu.map((c) => [c, d[c]]));
      expect(sau[bang]!.length, bang).toBe(truoc[bang]!.length);
      expect(sau[bang]!.map(chiCotCu), bang).toEqual(truoc[bang]);
    }
    // Cột mới: lô cũ là lô danh sách đơn vị, không gắn đơn vị; minh chứng cũ vẫn chỉ thuộc việc.
    expect(sau.lo_nhap!.map((l) => [l.loai, l.donViId])).toEqual([['DON_VI', null]]);
    expect(sau.minh_chung!.every((m) => m.mucTaiSanId === null && m.viecDonViId !== null)).toBe(true);
    for (const bang of BANG_DOT_4) expect(sau[bang], bang).toEqual([]);
    // Chạy lại lệnh cài đặt hai lần: không đổi một dòng nào.
    for (let i = 0; i < 2; i++) {
      const lai = caiDat(tep);
      expect([lai.ma, lai.loi]).toEqual([0, '']);
      expect(chupHet(tep)).toEqual(sau);
    }

    // Máy chủ thật chạy được; tài khoản cũ đăng nhập bằng mật khẩu cũ.
    const len = await batMayChu(tep);
    try {
      expect([len.daLen, len.loi]).toEqual([true, '']);
      const dn = await fetch(`http://127.0.0.1:${len.cong}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenDangNhap: danCu.donViA.tenDangNhap, matKhau: danCu.donViA.matKhau }),
      });
      expect(dn.status).toBe(200);
    } finally {
      len.con.kill('SIGTERM');
      for (let i = 0; i < 50 && len.con.exitCode === null && len.con.signalCode === null; i++) await ngu(100);
    }

    // Dùng tiếp trên CSDL đã cập nhật: dữ liệu cũ đọc được (minh chứng, tệp, số liệu nền), chức năng đợt 4 chạy được.
    const db = await taoDb(`file:${tep}`);
    const bo = await dungUngDung({ csdl: { db, url: `file:${tep}`, tep, dong: () => db.$disconnect(), docTho: () => Buffer.alloc(0) } });
    try {
      const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
      const viec = doi<ViecChiTiet>(await a.get(`/api/viec-cua-toi/${idViec}`));
      expect(viec.minhChung.map((m) => [m.loai, m.soVanBan])).toEqual(expect.arrayContaining([['VAN_BAN', '11/KH-MAU']]));
      const tepCu = viec.minhChung.find((m) => m.tep)!.tep!;
      const tai = await a.get(`/api/tep/${tepCu.id}`, { nhiPhan: true });
      expect(tai.status).toBe(200);
      expect((tai.body as Buffer).equals(pdfMau('truoc-cap-nhat'))).toBe(true);
      const cuaToi = doi<TaiSanCuaDonVi>(await a.get(GOC_TAI_SAN));
      expect([cuaToi.nhaDat.tinhTrangKhai, cuaToi.duAn.tinhTrangKhai, cuaToi.nhaDat.muc.length]).toEqual(['CHUA_KHAI', 'CHUA_KHAI', 0]);
      const muc = doi<KetQuaLuuTaiSan>(await taoMuc(a, { ten: 'Trụ sở cũ Mẫu sau cập nhật' }), 201).muc;
      expect(muc.ma).toBe('ND-0001');
      doi(await themVanBanMuc(a, muc.id), 201);
      doi(await datKhongCo(a, 'DU_AN'));
      // Minh chứng của việc và của mục nằm chung bảng, không lẫn chủ.
      const mc = await db.minhChung.findMany({ orderBy: { id: 'asc' }, select: { viecDonViId: true, mucTaiSanId: true } });
      expect(mc.map((m) => [m.viecDonViId === null, m.mucTaiSanId === null])).toEqual([[false, true], [false, true], [false, true], [true, false]]);
      // Lô nhập cũ của quản trị vẫn là lô danh sách đơn vị: đơn vị không mở được qua đường nhập danh mục.
      const lo = await db.loNhap.findFirstOrThrow();
      expect((await a.get(`${GOC_TAI_SAN}/nhap/${lo.id}`)).status).toBe(404);
    } finally {
      await bo.dong();
    }
  }, 240_000);
});

describe('Ràng buộc CHECK của minh_chung: đúng một chủ (mục 19.2)', () => {
  it('trên CSDL vừa cập nhật từ đợt 3 và trên CSDL cài mới: cả hai chủ trống, cả hai chủ có, sửa cho thành hai chủ hay không chủ đều bị CSDL chặn; đúng một chủ thì được', async () => {
    const capNhat = dungCsdlDot3();
    chepDuLieu(nguon.csdl.tep, capNhat);
    expect(caiDat(capNhat).ma).toBe(0);
    // CSDL cài mới: bản chép của CSDL nguồn (dựng thẳng bằng bốn migration).
    const caiMoi = path.join(thuMuc, `moi-${randomUUID()}.db`);
    const chep = new Database(nguon.csdl.tep, { readonly: true });
    await chep.backup(caiMoi);
    chep.close();

    for (const tep of [capNhat, caiMoi]) {
      const d = new Database(tep);
      d.pragma('foreign_keys = ON');
      const cu = d.prepare('SELECT id, "viecDonViId", "taoBoiId" FROM minh_chung ORDER BY id LIMIT 1').get() as { id: number; viecDonViId: number; taoBoiId: number };
      const donVi = (d.prepare('SELECT id FROM don_vi ORDER BY id LIMIT 1').get() as { id: number }).id;
      const muc = Number(
        d
          .prepare(
            `INSERT INTO muc_tai_san ("ma","loai","ten","tenSoSanh","donViId","hienTrang","phuongAn","tinhTrang","taoBoiId","capNhatLuc")
             VALUES ('ND-9000001','NHA_DAT','Kho Mẫu CHECK','kho mau check',?,'Mẫu.','CHUA_CO','CHUA_CO_PHUONG_AN',?,CURRENT_TIMESTAMP)`,
          )
          .run(donVi, cu.taoBoiId).lastInsertRowid,
      );
      const chen = d.prepare('INSERT INTO minh_chung ("viecDonViId","mucTaiSanId","loai","taoBoiId") VALUES (?,?,?,?)');
      const dem = (): number => (d.prepare('SELECT COUNT(*) AS n FROM minh_chung').get() as { n: number }).n;
      const truoc = dem();
      expect(() => chen.run(null, null, 'VAN_BAN_MAT', cu.taoBoiId), 'cả hai trống').toThrow(/CHECK constraint failed/);
      expect(() => chen.run(cu.viecDonViId, muc, 'VAN_BAN_MAT', cu.taoBoiId), 'cả hai có').toThrow(/CHECK constraint failed/);
      expect(() => d.prepare('UPDATE minh_chung SET "mucTaiSanId" = ? WHERE id = ?').run(muc, cu.id), 'thêm chủ thứ hai').toThrow(/CHECK constraint failed/);
      expect(() => d.prepare('UPDATE minh_chung SET "viecDonViId" = NULL WHERE id = ?').run(cu.id), 'bỏ chủ duy nhất').toThrow(/CHECK constraint failed/);
      expect(dem()).toBe(truoc);
      // Đúng một chủ: được. Chủ là mục không tồn tại: khóa ngoại chặn. Xóa mục còn minh chứng: khóa ngoại chặn.
      const moi = Number(chen.run(null, muc, 'VAN_BAN_MAT', cu.taoBoiId).lastInsertRowid);
      expect(() => chen.run(null, 987_654, 'VAN_BAN_MAT', cu.taoBoiId)).toThrow(/FOREIGN KEY constraint failed/);
      expect(() => d.prepare('DELETE FROM muc_tai_san WHERE id = ?').run(muc)).toThrow(/FOREIGN KEY constraint failed/);
      // Chuyển một minh chứng từ mục sang việc trong một lệnh (vẫn đúng một chủ) thì CSDL cho; đường API không có lệnh nào làm vậy.
      d.prepare('UPDATE minh_chung SET "mucTaiSanId" = NULL, "viecDonViId" = ? WHERE id = ?').run(cu.viecDonViId, moi);
      expect(dem()).toBe(truoc + 1);
      d.close();
    }
  }, 120_000);

  it('qua Prisma (đường mà mã ứng dụng dùng): tạo minh chứng không chủ hoặc hai chủ đều bị từ chối, không dòng nào được ghi', async () => {
    const truoc = await nguon.db.minhChung.count();
    const cu = await nguon.db.minhChung.findFirstOrThrow();
    await expect(nguon.db.minhChung.create({ data: { loai: 'VAN_BAN_MAT', taoBoiId: cu.taoBoiId } })).rejects.toThrow();
    await expect(nguon.db.minhChung.update({ where: { id: cu.id }, data: { viecDonViId: null } })).rejects.toThrow();
    expect(await nguon.db.minhChung.count()).toBe(truoc);
  });
});

describe('Migration đợt 4 hỏng giữa chừng không để lại cấu trúc nửa vời (migration nằm trong một giao dịch)', () => {
  it('CSDL đợt 3 có một minh chứng không chủ (dữ liệu hỏng từ trước): lệnh cài đặt dừng với mã khác 0, không bảng mới, không cột mới, dữ liệu nguyên từng dòng', async () => {
    const tep = dungCsdlDot3();
    chepDuLieu(nguon.csdl.tep, tep);
    const d = new Database(tep);
    // Đợt 3 cho phép dòng này về mặt cấu trúc (cột viecDonViId không bắt buộc), dù mã đợt 3 không bao giờ ghi ra.
    d.prepare('INSERT INTO minh_chung ("loai","taoBoiId") VALUES (?,?)').run('VAN_BAN_MAT', 1);
    d.close();
    const truoc = chupHet(tep);
    const r = caiDat(tep);
    expect(r.ma).not.toBe(0);
    expect(`${r.ra}${r.loi}`).not.toMatch(/Mk-[A-Za-z0-9_-]{6,}|\$argon2/);
    // Không có gì của đợt 4 lọt vào: không bảng, không cột, không dòng nào đổi.
    expect(cacBang(tep).filter((b) => BANG_DOT_4.includes(b))).toEqual([]);
    expect(cacCot(tep, 'lo_nhap')).not.toContain('loai');
    expect(cacCot(tep, 'minh_chung')).not.toContain('mucTaiSanId');
    expect(chupHet(tep)).toEqual(truoc);
    expect(migrationDaChay(tep)).toEqual(MIGRATION.slice(0, 3));
    // Máy chủ đợt 4 vẫn từ chối chạy trên CSDL này (không chạy trên cấu trúc cũ).
    const may = await batMayChu(tep);
    expect([may.daLen, may.ma]).toEqual([false, 1]);
  }, 120_000);
});
