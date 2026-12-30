// Đợt 4: cập nhật CSDL của đợt 3 đang có dữ liệu lên đợt 4 (ARCHITECTURE.md mục 19.2, 19.8 điểm 8, 17.11 điểm 2).
// Dựng một CSDL đúng cấu trúc đợt 3 (ba migration đầu, chạy đúng tệp SQL trong kho), chép vào đó dữ liệu do chính ứng dụng
// tạo ra (đơn vị, tài khoản, việc, minh chứng, tệp, bản nháp, số liệu nền, lô nhập, nhật ký), rồi chạy ĐÚNG lệnh cài đặt thật.
// Điều phải giữ: không dòng cũ nào đổi; cột mới nhận giá trị mặc định; năm bảng mới rỗng; ràng buộc CHECK của minh_chung
// chặn cả hai chủ đều trống lẫn cả hai chủ đều có; migration hỏng giữa chừng không để lại cấu trúc nửa vời.
import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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
    // Đợt 6 (ARCHITECTURE.md mục 21.2) thêm migration thứ năm, chỉ thêm cột. Đợt 5 không có migration.
    expect(MIGRATION.map((m) => m.replace(/^\d+_/, ''))).toEqual(['khoi_tao', 'dot_2', 'dot_3', 'dot_4', 'dot_6']);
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
      expect(await migrationConThieu(db)).toEqual([MIGRATION[3], MIGRATION[4]]);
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
    // INFO-111 (đợt 6): CSDL đợt 3 đã có danh mục nên không có dòng nạp; màn hình nói rõ ĐÃ cập nhật rồi mới tới dòng tài khoản.
    const dongRa = r.ra.split('\n');
    expect(dongRa[0]).toMatch(/^Đã sao lưu dữ liệu trước khi cập nhật: bản lúc \d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}\.$/);
    expect(dongRa.slice(1)).toEqual([
      'Đã cập nhật cơ sở dữ liệu lên bản mới.',
      'Tài khoản quantri đã có, giữ nguyên.',
      'Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri',
      '',
    ]);
    expect(r.ra).not.toContain('Không thay đổi gì');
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

// Đợt 4, phần 2 (INFO-68): màn hình khi cập nhật CSDL hỏng giữa chừng, và việc tự làm lại ở lần chạy sau.
// Chạy ĐÚNG tệp lệnh thật (scripts/db-migrate.ts, là lệnh ở bước 3 của cai-dat.bat) trên CSDL đợt 3 dựng trong thư mục tạm.
describe('Cập nhật CSDL hỏng giữa chừng: màn hình tiếng Việt, không lộ đường dẫn; chỉ tự làm lại khi chắc chưa đổi gì (mục 19.12, INFO-68)', () => {
  const DOT_3 = MIGRATION[2]!;
  const DOT_4 = MIGRATION[3]!;
  const DOT_6 = MIGRATION[4]!;
  // Đợt 6 (mục 21.7, đặc tả mục 13): lệnh cập nhật tự sao lưu TRƯỚC khi chạy migration khi CSDL đã cài đặt xong, và in đúng
  // một dòng báo. Dòng này không có tên tệp, không có đường dẫn (INFO-68): chỉ giờ và ngày Việt Nam của bản vừa chụp.
  const MAU_DA_SAO_LUU = /^Đã sao lưu dữ liệu trước khi cập nhật: bản lúc \d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}\.$/;
  /** Các cột migration đợt 6 thêm vào bảng cũ, kèm giá trị mặc định: chép tay từ mục 21.2 của kiến trúc. */
  const COT_DOT_6: Record<string, Record<string, unknown>> = { nhiem_vu: { tuKyId: null, phienBan: 0 }, chi_tieu: { phienBan: 0 }, don_vi: { phienBan: 0 } };
  const CAU_CHUA_DOI = 'CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG THÀNH CÔNG. Dữ liệu chưa bị đổi.';
  const CAU_CHUA_RO = 'CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT. Chưa xác định được dữ liệu đã đổi đến đâu.';
  const CAU_LAM_LAI = 'Lần cập nhật trước bị dừng giữa chừng và chưa đổi gì trong dữ liệu. Đang làm lại.';
  const capNhat = (tep: string): { ma: number | null; manHinh: string } => {
    const r = spawnSync(process.execPath, [TSX_CLI, path.join(GOC, 'scripts', 'db-migrate.ts')], { cwd: GOC, input: '', encoding: 'utf8', timeout: 110_000, env: moiTruong(tep) });
    return { ma: r.status, manHinh: `${r.stdout ?? ''}${r.stderr ?? ''}` };
  };
  /** Màn hình cho người quản trị: không đường dẫn, không chữ tiếng Anh của công cụ, không dấu vết ngăn xếp. */
  const sachSe = (manHinh: string): void => {
    expect(manHinh).not.toContain(thuMuc);
    expect(manHinh).not.toContain(GOC);
    expect(manHinh).not.toMatch(/node_modules|[\\/](tmp|home|root|Users|var)[\\/]|[A-Za-z]:\\|file:|\.(ts|js|db)\b/);
    expect(manHinh).not.toMatch(/prisma|error|failed|sqlite|database|schema|\bat \S+ \(|migrate/i);
  };
  const dong = (manHinh: string): string[] => manHinh.split(/\r?\n/).filter((d) => d.trim() !== '');
  const cacDongMigration = (tep: string): string[] => {
    const db = new Database(tep, { readonly: true });
    const ds = (db.prepare('SELECT migration_name AS ten, finished_at IS NOT NULL AS xong, rolled_back_at IS NOT NULL AS hoanTac FROM _prisma_migrations ORDER BY started_at, ten').all() as { ten: string; xong: number; hoanTac: number }[]).map(
      (d) => `${d.ten}:${d.xong ? 'xong' : d.hoanTac ? 'hoan-tac' : 'do'}`,
    );
    db.close();
    return ds;
  };
  const themDongDo = (tep: string, ten: string): void => {
    const db = new Database(tep);
    db.prepare('INSERT INTO _prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) VALUES (?, ?, NULL, ?, NULL, NULL, ?, 0)').run(randomUUID(), 'x'.repeat(64), ten, Date.now());
    db.close();
  };
  const sql = (tep: string, cau: string): void => {
    const db = new Database(tep);
    db.exec(cau);
    db.close();
  };
  const coDot4 = (tep: string): string[] => cacBang(tep).filter((b) => BANG_DOT_4.includes(b));
  /** Mọi thứ trong tệp CSDL: cấu trúc (từng câu tạo bảng, chỉ mục), mọi dòng của mọi bảng, và bảng theo dõi migration. */
  const chupTatCa = (tep: string): unknown => {
    const db = new Database(tep, { readonly: true });
    const cauTruc = db.prepare("SELECT type, name, tbl_name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name").all();
    const theoDoi = db.prepare('SELECT * FROM _prisma_migrations ORDER BY started_at, migration_name').all();
    db.close();
    return { cauTruc, theoDoi, duLieu: chupHet(tep) };
  };

  it('hỏng trong giao dịch: câu "Dữ liệu chưa bị đổi", có dòng Mã lỗi, không gì lọt vào; chạy lại khi nguyên nhân còn thì vẫn câu đó; hết nguyên nhân thì tự làm lại và xong', () => {
    const tep = dungCsdlDot3();
    chepDuLieu(nguon.csdl.tep, tep);
    // Cột này migration đợt 4 sẽ thêm: có sẵn thì lệnh ALTER hỏng SAU năm lệnh CREATE TABLE, ngay giữa giao dịch.
    sql(tep, `ALTER TABLE "lo_nhap" ADD COLUMN "loai" TEXT NOT NULL DEFAULT 'DON_VI'`);
    const truoc = chupHet(tep);
    const l1 = capNhat(tep);
    expect(l1.ma).toBe(1);
    sachSe(l1.manHinh);
    // Dòng đầu từ đợt 6: đã sao lưu trước khi cập nhật (CSDL đợt 3 này đã cài đặt xong, có bảng tài khoản).
    expect(dong(l1.manHinh)[0]).toMatch(MAU_DA_SAO_LUU);
    expect(dong(l1.manHinh)[1]).toBe(CAU_CHUA_DOI);
    expect(dong(l1.manHinh).at(-1)).toBe(`Mã lỗi: P3018 (${DOT_4})`);
    expect(dong(l1.manHinh)).toHaveLength(7);
    expect(coDot4(tep)).toEqual([]);
    expect(chupHet(tep)).toEqual(truoc);
    expect(cacDongMigration(tep).at(-1)).toBe(`${DOT_4}:do`);

    // Chạy lại khi nguyên nhân còn nguyên: máy tự đánh dấu lần trước là đã hoàn tác, thử lại, vẫn hỏng sạch như lần đầu.
    const l2 = capNhat(tep);
    expect(l2.ma).toBe(1);
    sachSe(l2.manHinh);
    expect(dong(l2.manHinh)[0]).toMatch(MAU_DA_SAO_LUU);
    expect(dong(l2.manHinh).slice(1, 3)).toEqual([CAU_LAM_LAI, CAU_CHUA_DOI]);
    expect(coDot4(tep)).toEqual([]);
    expect(chupHet(tep)).toEqual(truoc);
    expect(cacDongMigration(tep).slice(-2)).toEqual([`${DOT_4}:hoan-tac`, `${DOT_4}:do`]);

    // Gỡ nguyên nhân: lần chạy sau tự làm lại và xong, dữ liệu cũ nguyên từng dòng.
    sql(tep, 'ALTER TABLE "lo_nhap" DROP COLUMN "loai"');
    const l3 = capNhat(tep);
    expect(l3.ma).toBe(0);
    sachSe(l3.manHinh);
    expect(dong(l3.manHinh)[0]).toMatch(MAU_DA_SAO_LUU);
    expect(dong(l3.manHinh).slice(1)).toEqual([CAU_LAM_LAI, 'Đã cập nhật cơ sở dữ liệu.']);
    expect(coDot4(tep)).toEqual(BANG_DOT_4);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    const sau = chupHet(tep);
    for (const bang of Object.keys(truoc)) {
      if (bang === 'lo_nhap' || bang === 'minh_chung') expect(sau[bang]).toHaveLength(truoc[bang]!.length);
      else if (bang in COT_DOT_6) {
        // Ba bảng được migration đợt 6 thêm cột: mọi dòng cũ nguyên từng cột cũ, cột mới đúng giá trị mặc định.
        const them = COT_DOT_6[bang]!;
        expect(sau[bang]!.map((d) => Object.fromEntries(Object.entries(d).filter(([c]) => !(c in them)))), bang).toEqual(truoc[bang]);
        for (const d of sau[bang]!) expect(Object.fromEntries(Object.keys(them).map((c) => [c, d[c]])), bang).toEqual(them);
      } else expect(sau[bang], bang).toEqual(truoc[bang]);
    }
    // Chạy thêm lần nữa: không còn gì để làm.
    const l4 = capNhat(tep);
    expect([l4.ma, dong(l4.manHinh)]).toEqual([0, ['Cơ sở dữ liệu đã đúng bản, không cần cập nhật.']]);
  }, 180_000);

  it('bị tắt ngay sau khi bắt đầu (có dòng dở, chưa bảng nào của đợt 4): tự đánh dấu đã hoàn tác rồi cập nhật xong', () => {
    const tep = dungCsdlDot3();
    chepDuLieu(nguon.csdl.tep, tep);
    themDongDo(tep, DOT_4);
    const r = capNhat(tep);
    expect(r.ma).toBe(0);
    expect(dong(r.manHinh)[0]).toMatch(MAU_DA_SAO_LUU);
    expect(dong(r.manHinh).slice(1)).toEqual([CAU_LAM_LAI, 'Đã cập nhật cơ sở dữ liệu.']);
    // Hai dòng cuối của bảng theo dõi từ đợt 6: migration đợt 4 làm lại xong, rồi migration đợt 6 chạy tiếp trong cùng lượt.
    expect(cacDongMigration(tep).slice(-3)).toEqual([`${DOT_4}:hoan-tac`, `${DOT_4}:xong`, `${DOT_6}:xong`]);
    expect(coDot4(tep)).toEqual(BANG_DOT_4);
  }, 120_000);

  it.each([
    ['một bảng của đợt 4 đang có (cấu trúc lỡ dở)', (tep: string) => { sql(tep, 'CREATE TABLE "khai_khong_co" ("x" INTEGER)'); themDongDo(tep, DOT_4); }, DOT_4],
    ['migration đợt 4 đã ghi xong vào CSDL nhưng chưa kịp ghi nhận (đủ năm bảng, dòng theo dõi còn dở)', (tep: string) => { sql(tep, readFileSync(path.join(GOC, 'prisma', 'migrations', DOT_4, 'migration.sql'), 'utf8')); themDongDo(tep, DOT_4); }, DOT_4],
    ['dòng dở là của migration không nằm trong một giao dịch (đợt 3)', (tep: string) => { sql(tep, `UPDATE _prisma_migrations SET finished_at = NULL WHERE migration_name = '${DOT_3}'`); }, DOT_3],
  ] as const)('KHÔNG tự gỡ khi %s: câu "Chưa xác định được...", cấu trúc và mọi dòng trong CSDL không đổi, chạy lại bao nhiêu lần cũng thế', (_ten, pha, tenMigration) => {
    const tep = dungCsdlDot3();
    chepDuLieu(nguon.csdl.tep, tep);
    pha(tep);
    const truoc = chupTatCa(tep);
    const dongTruoc = cacDongMigration(tep);
    for (let lan = 0; lan < 2; lan++) {
      const r = capNhat(tep);
      expect(r.ma).toBe(1);
      sachSe(r.manHinh);
      expect(dong(r.manHinh)[0]).toBe(CAU_CHUA_RO);
      expect(dong(r.manHinh).at(-1)).toBe(`Mã lỗi: lần cập nhật trước còn dở (${tenMigration})`);
      expect(r.manHinh).not.toContain(CAU_LAM_LAI);
      expect(r.manHinh).toContain('đừng chạy lại');
      expect(cacDongMigration(tep)).toEqual(dongTruoc);
      expect(chupTatCa(tep)).toEqual(truoc);
    }
  }, 180_000);

  it('CSDL của bản mới hơn (có migration mà mã này không biết): từ chối, không đụng gì', () => {
    const tep = dungCsdlDot3();
    const db = new Database(tep);
    db.prepare('INSERT INTO _prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) VALUES (?, ?, ?, ?, NULL, NULL, ?, 1)').run(randomUUID(), 'x'.repeat(64), Date.now(), '20991231000000_dot_99', Date.now());
    db.close();
    const truoc = chupTatCa(tep);
    const r = capNhat(tep);
    expect(r.ma).toBe(1);
    sachSe(r.manHinh);
    expect(dong(r.manHinh)).toEqual(['Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.']);
    expect(chupTatCa(tep)).toEqual(truoc);
  }, 120_000);

  it('tệp CSDL hỏng: câu "Chưa xác định được...", không lộ đường dẫn, không dấu vết ngăn xếp', () => {
    const tep = dungCsdlDot3();
    const noiDung = readFileSync(tep);
    noiDung.fill(0x41, 0, 4096);
    writeFileSync(tep, noiDung);
    const r = capNhat(tep);
    expect(r.ma).toBe(1);
    sachSe(r.manHinh);
    expect(dong(r.manHinh)[0]).toBe(CAU_CHUA_RO);
    expect(dong(r.manHinh).at(-1)).toMatch(/^Mã lỗi: \S/);
  }, 120_000);

  it('bản hướng dẫn cập nhật chép đúng nguyên văn ba câu của màn hình', () => {
    const huongDan = readFileSync(path.join(GOC, 'docs', 'HUONG-DAN-CAP-NHAT.md'), 'utf8');
    for (const cau of [CAU_CHUA_DOI, CAU_CHUA_RO, CAU_LAM_LAI]) expect(huongDan).toContain(cau);
    expect(huongDan).toContain('Mã lỗi');
  });

  // INFO-71: điều kiện "không bảng nào của migration đang có" chỉ có nghĩa khi migration tạo ít nhất một bảng CÒN LẠI sau khi chạy xong.
  // Migration chỉ dựng lại bảng qua bảng tạm (CREATE TABLE "new_x" ... RENAME TO "x") sẽ bị coi là "chưa để lại gì" dù đã ghi xong,
  // và lần chạy sau sẽ chạy nó thêm một lần. Ca này ghim để migration nào về sau rơi vào thế đó thì bộ test báo ngay.
  //
  // Đợt 6 (ARCHITECTURE.md mục 21.14 điểm 4): migration đợt 6 CHỈ thêm cột, không tạo bảng nào. chuaDeLaiGi() có thêm một
  // nhánh cho loại này: dấu vết là các cột được thêm. Điều kiện để hai nhánh cùng đúng, ghim ở đây:
  //  - migration có tạo bảng: ít nhất một bảng còn lại sau khi chạy (như trước; lúc đó mã chỉ xét bảng, không xét cột);
  //  - migration không tạo bảng nào: phải thêm ít nhất một cột bằng đúng dạng lệnh ALTER TABLE "bảng" ADD COLUMN "cột" ở đầu
  //    dòng (dạng mà mã nhận ra), và không lệnh nào trong cùng tệp xóa, đổi tên bảng hay cột đó (dấu vết phải còn lại).
  // Migration về sau không rơi vào một trong hai thế này thì bộ test báo ngay, trước khi nó tới máy người dùng.
  it('mọi migration nằm trong một giao dịch đều để lại dấu vết mà lệnh cập nhật nhận ra: một bảng còn lại sau khi chạy, hoặc (khi không tạo bảng nào) các cột được thêm', () => {
    const trongGiaoDich: string[] = [];
    const chiThemCot: string[] = [];
    for (const m of MIGRATION) {
      const noiDung = readFileSync(path.join(GOC, 'prisma', 'migrations', m, 'migration.sql'), 'utf8');
      const lenh = noiDung.split(/\r?\n/).map((d) => d.trim()).filter((d) => d !== '' && !d.startsWith('--'));
      if (lenh[0] !== 'BEGIN;' || lenh.at(-1) !== 'COMMIT;') continue;
      trongGiaoDich.push(m);
      // Đúng một giao dịch: một BEGIN, một COMMIT, không ROLLBACK, không SAVEPOINT.
      expect([lenh.filter((d) => d === 'BEGIN;').length, lenh.filter((d) => d === 'COMMIT;').length], m).toEqual([1, 1]);
      expect(lenh.filter((d) => /^(ROLLBACK|SAVEPOINT|RELEASE)\b/i.test(d)), m).toEqual([]);
      const tao = [...noiDung.matchAll(/^CREATE TABLE "(\w+)"/gm)].map((x) => x[1]!);
      const conLai = tao.filter((b) => !new RegExp(`^(DROP TABLE "${b}"|ALTER TABLE "${b}" RENAME TO)`, 'm').test(noiDung));
      if (tao.length > 0) {
        expect(conLai.length, `${m}: bảng còn lại sau khi chạy`).toBeGreaterThan(0);
        continue;
      }
      chiThemCot.push(m);
      const them = [...noiDung.matchAll(/^ALTER TABLE "(\w+)" ADD COLUMN "(\w+)"/gm)].map((x) => ({ bang: x[1]!, cot: x[2]! }));
      expect(them.length, `${m}: cột được thêm`).toBeGreaterThan(0);
      // Mọi lệnh đổi cấu trúc của tệp đều là lệnh thêm cột ở dạng nhận ra được: không lệnh ALTER, CREATE, DROP nào khác.
      const doiCauTruc = lenh.filter((d) => /^(ALTER|CREATE|DROP)\b/i.test(d));
      expect(doiCauTruc.length, `${m}: lệnh đổi cấu trúc`).toBe(them.length);
      for (const d of doiCauTruc) expect(d, m).toMatch(/^ALTER TABLE "\w+" ADD COLUMN "\w+" /);
      // Không lệnh sửa dữ liệu nào (mục 21.2: migration chỉ thêm cột, không đổi, không xóa dữ liệu).
      expect(lenh.filter((d) => /^(INSERT|UPDATE|DELETE|REPLACE|PRAGMA)\b/i.test(d)), m).toEqual([]);
    }
    expect(trongGiaoDich).toEqual([DOT_4, DOT_6]);
    expect(chiThemCot).toEqual([DOT_6]);
    // Đúng bốn cột của mục 21.2, ghim nguyên văn: thêm cột vào migration này là phải rà lại nhánh mới của chuaDeLaiGi().
    const sql6 = readFileSync(path.join(GOC, 'prisma', 'migrations', DOT_6, 'migration.sql'), 'utf8');
    expect(sql6.split(/\r?\n/).map((d) => d.trim()).filter((d) => d !== '' && !d.startsWith('--'))).toEqual([
      'BEGIN;',
      'ALTER TABLE "nhiem_vu" ADD COLUMN "tuKyId" INTEGER;',
      'ALTER TABLE "nhiem_vu" ADD COLUMN "phienBan" INTEGER NOT NULL DEFAULT 0;',
      'ALTER TABLE "chi_tieu" ADD COLUMN "phienBan" INTEGER NOT NULL DEFAULT 0;',
      'ALTER TABLE "don_vi" ADD COLUMN "phienBan" INTEGER NOT NULL DEFAULT 0;',
      'COMMIT;',
    ]);
    expect(Object.fromEntries(Object.entries(COT_DOT_6).map(([b, c]) => [b, Object.keys(c)]))).toEqual({ nhiem_vu: ['tuKyId', 'phienBan'], chi_tieu: ['phienBan'], don_vi: ['phienBan'] });
  });
});
