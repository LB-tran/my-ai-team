// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.2, 21.7, 21.11 điểm 6; đặc tả mục 13): nâng cấp một máy đang chạy bản đợt 5.
//
// Điều phải giữ:
//   1. Lệnh cập nhật tự sao lưu TRƯỚC khi chạy migration đợt 6; bản đó đúng là CSDL của đợt 5 (chưa có cột mới).
//   2. Không mất dòng nào, không đổi cột cũ nào; cột mới nhận mặc định; `tenKhongDau` được tính lại, `ten` giữ nguyên.
//   3. Chạy lại lần hai không đổi gì, không sao lưu thêm.
//   4. Sao lưu không được thì DỪNG, CSDL không đổi một byte.
//   5. Bản "trước khi cập nhật" không ghi gì vào CSDL cũ (không dòng nhật ký nào).
//   6. Phục hồi bản của đợt 5 trên phần mềm đợt 6: lệnh phục hồi tự cập nhật cấu trúc, không sao lưu thêm.
//
// CSDL đợt 5 dựng theo cách của tests/dot4-migration.test.ts: chạy đúng bốn tệp SQL đầu (đợt 5 không có migration riêng),
// chép dữ liệu do chính ứng dụng tạo, chỉ các cột đợt 5 có.
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { boDau } from '@/core/chuan-hoa';
import { motMinh } from '@/services/sao-luu-service';
import { doi, idNhiemVu, khaiVaGui } from './helpers/dot-2';
import { datNgayNghiepVu, luuBaoCao } from './helpers/dot-3';
import { NGAY_K, dungBoK } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { GOC, bam, batMayChuCon, chayTep, chupCsdl, congTrong, moiTruongCon, thuMucMoi } from './helpers/dot-6';
import type { KetQuaLenh } from './helpers/dot-6';

type Dong = Record<string, unknown>;
const MIGRATION = readdirSync(path.join(GOC, 'prisma', 'migrations'), { withFileTypes: true })
  .filter((t) => t.isDirectory())
  .map((t) => t.name)
  .sort();
const DOT_6 = MIGRATION[4]!;
/** Các cột migration đợt 6 thêm vào bảng cũ, kèm giá trị mặc định: chép tay từ mục 21.2 của kiến trúc. */
const COT_DOT_6: Record<string, Dong> = { nhiem_vu: { tuKyId: null, phienBan: '0n' }, chi_tieu: { phienBan: '0n' }, don_vi: { phienBan: '0n' } };
const MAU_DA_SAO_LUU = /^Đã sao lưu dữ liệu trước khi cập nhật: bản lúc \d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}\.$/;
const CAU_DUNG = 'CHƯA CẬP NHẬT CƠ SỞ DỮ LIỆU vì không sao lưu được trước khi cập nhật. Dữ liệu chưa bị đổi.';
const CAU_KHONG_GHI = 'Không đọc hoặc ghi được vào thư mục sao lưu, thư mục dữ liệu. Kiểm tra ổ đĩa đã cắm và quyền của thư mục.';
const CAU_THU_MUC_LA = 'Trong thư mục sao lưu hoặc kho tệp có thư mục là liên kết tới nơi khác, hoặc không phải thư mục. Không ghi vào đó.';
const CAU_XU_LY = 'Xử lý lý do trên rồi chạy lại cai-dat.bat. Đừng xóa thư mục du-lieu.';
const CAU_CHUA_CAP_NHAT = 'Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';
const CAU_CHUA_RO = 'CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT. Chưa xác định được dữ liệu đã đổi đến đâu.';
const CAU_LAM_LAI = 'Lần cập nhật trước bị dừng giữa chừng và chưa đổi gì trong dữ liệu. Đang làm lại.';

let nguon: BoK;
let khoTep: string;
const canDon: string[] = [];

const cacCot = (tep: string, bang: string): string[] => {
  const db = new Database(tep, { readonly: true });
  try {
    return (db.prepare(`PRAGMA table_info("${bang}")`).all() as { name: string }[]).map((d) => d.name);
  } finally {
    db.close();
  }
};
const migrationDaChay = (tep: string): string[] => {
  const db = new Database(tep, { readonly: true });
  try {
    return (db.prepare('SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name').pluck().all() as string[]);
  } finally {
    db.close();
  }
};
const sql = (tep: string, cau: string): void => {
  const db = new Database(tep);
  try {
    db.exec(cau);
  } finally {
    db.close();
  }
};
/** Mọi bảng dữ liệu (không kể bảng theo dõi migration). */
const chup = (tep: string): Record<string, Dong[]> => chupCsdl(tep, ['_prisma_migrations']) as Record<string, Dong[]>;
const dong = (manHinh: string): string[] => manHinh.split(/\r?\n/).filter((d) => d.trim() !== '');
/** Màn hình cho người quản trị: không đường dẫn, không chữ tiếng Anh của công cụ, không dấu vết ngăn xếp. */
const sachSe = (r: KetQuaLenh, ...cam: string[]): void => {
  const manHinh = r.ra + r.loi;
  for (const c of [inject('thuMucTam'), GOC, ...cam]) expect(manHinh).not.toContain(c);
  expect(manHinh).not.toMatch(/node_modules|[\\/](tmp|home|root|Users|var)[\\/]|[A-Za-z]:\\|file:|\bat \S+ \(|SQLITE_/);
};

/** CSDL đúng cấu trúc đợt 5, có dữ liệu của `nguon`. Vài `tenKhongDau` bị đặt lệch như bộ chuẩn hóa cũ để lại (INFO-94). */
function dungCsdlDot5(): string {
  const tep = path.join(thuMucMoi('dot5'), 'nq04.db');
  const khuon = new Database(inject('tepKhuon'), { readonly: true });
  const ddl = (khuon.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = '_prisma_migrations'").get() as { sql: string }).sql;
  const dongMigration = khuon.prepare('SELECT * FROM _prisma_migrations ORDER BY migration_name LIMIT 4').all() as Dong[];
  khuon.close();
  const db = new Database(tep);
  for (const m of MIGRATION.slice(0, 4)) db.exec(readFileSync(path.join(GOC, 'prisma', 'migrations', m, 'migration.sql'), 'utf8'));
  db.exec(ddl);
  for (const d of dongMigration) {
    const cot = Object.keys(d);
    db.prepare(`INSERT INTO _prisma_migrations (${cot.map((c) => `"${c}"`).join(', ')}) VALUES (${cot.map(() => '?').join(', ')})`).run(...cot.map((c) => d[c]));
  }
  db.pragma('foreign_keys = OFF');
  db.exec(`ATTACH DATABASE '${nguon.bo.csdl.tep.replace(/'/g, "''")}' AS nguon`);
  const bang = db.prepare("SELECT name FROM main.sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name <> '_prisma_migrations' ORDER BY name").pluck().all() as string[];
  for (const b of bang) {
    const cot = (db.prepare(`PRAGMA main.table_info("${b}")`).all() as { name: string }[]).map((c) => `"${c.name}"`).join(', ');
    db.exec(`INSERT INTO main."${b}" (${cot}) SELECT ${cot} FROM nguon."${b}"`);
  }
  db.exec('DETACH DATABASE nguon');
  db.pragma('foreign_keys = ON');
  expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
  db.prepare("UPDATE don_vi SET tenKhongDau = 'gia tri cu ' || id WHERE id IN (?, ?, ?)").run(nguon.dv.K1.id, nguon.dv.S1.id, nguon.dv.CA.id);
  db.pragma('journal_mode = WAL');
  db.close();
  return tep;
}
const tm = (tep: string, thuMucSaoLuu: string, them: Record<string, string> = {}): NodeJS.ProcessEnv => moiTruongCon({ tepCsdl: tep, thuMucTep: khoTep, thuMucSaoLuu }, them);
const capNhat = (tep: string, thuMucSaoLuu: string, them: Record<string, string> = {}): KetQuaLenh => chayTep('scripts/db-migrate.ts', tm(tep, thuMucSaoLuu, them));
const cacBan = (goc: string): string[] => (existsSync(path.join(goc, 'csdl')) ? readdirSync(path.join(goc, 'csdl')).filter((t) => /^nq04-\d{8}-\d{6}\.db$/.test(t)).sort() : []);
const docTin = (goc: string, ten: string): Dong => JSON.parse(readFileSync(path.join(goc, 'csdl', ten.replace(/\.db$/, '.json')), 'utf8')) as Dong;
/** Mọi dòng cũ còn nguyên từng cột cũ; cột mới nhận mặc định; riêng `don_vi.tenKhongDau` được tính lại theo `ten`. */
function doiChieu(truoc: Record<string, Dong[]>, sau: Record<string, Dong[]>, boQua: readonly string[] = []): void {
  expect(Object.keys(sau).sort()).toEqual(Object.keys(truoc).sort());
  for (const bang of Object.keys(truoc)) {
    if (boQua.includes(bang)) continue;
    const mong = truoc[bang]!.map((d) => ({
      ...d,
      ...(COT_DOT_6[bang] ?? {}),
      ...(bang === 'don_vi' ? { tenKhongDau: boDau(String(d.ten)) } : {}),
    }));
    expect(sau[bang], bang).toEqual(mong);
  }
}

beforeAll(async () => {
  khoTep = thuMucMoi('tep-nc');
  const gocNguon = thuMucMoi('sl-nc-nguon');
  canDon.push(khoTep, gocNguon);
  nguon = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: gocNguon } });
  datNgayNghiepVu(NGAY_K);
  await khaiVaGui(nguon.dv.K1.tk!.k, await idNhiemVu(nguon.bo.db, 'CHUNG-01'), '2027-07-01', 'Lý do chậm (mẫu).');
  doi(await luuBaoCao(nguon.dv.K3.tk!.k, nguon.ky.quy[2], { so: { S01: 4321 } }));
  await nguon.bo.db.$queryRawUnsafe('PRAGMA wal_checkpoint(TRUNCATE)');
}, 120_000);
afterAll(async () => {
  await nguon.bo.dong();
  for (const t of canDon) rmSync(t, { recursive: true, force: true });
});

describe('Máy đang chạy bản đợt 5 có dữ liệu: cập nhật lên đợt 6', () => {
  let tep: string;
  let goc: string;
  let truoc: Record<string, Dong[]>;
  let bamTruoc: string;
  let lan1: KetQuaLenh;
  let ban: string;

  beforeAll(() => {
    tep = dungCsdlDot5();
    goc = path.join(thuMucMoi('sl-nc'), 'sao-luu');
    canDon.push(path.dirname(goc));
    sql(tep, 'PRAGMA wal_checkpoint(TRUNCATE)');
    truoc = chup(tep);
    bamTruoc = bam(readFileSync(tep));
  });

  it('CSDL dựng cho test đúng là của đợt 5: bốn migration, chưa có cột nào của đợt 6, đủ dữ liệu (đơn vị, tài khoản, báo cáo, số liệu, tệp PDF, nhật ký, phiên)', () => {
    expect(MIGRATION.map((m) => m.replace(/^\d+_/, ''))).toEqual(['khoi_tao', 'dot_2', 'dot_3', 'dot_4', 'dot_6']);
    expect(migrationDaChay(tep)).toEqual(MIGRATION.slice(0, 4));
    for (const [bang, cot] of Object.entries(COT_DOT_6)) for (const c of Object.keys(cot)) expect(cacCot(tep, bang), `${bang}.${c}`).not.toContain(c);
    for (const bang of ['don_vi', 'tai_khoan', 'nhiem_vu', 'chi_tieu', 'bao_cao_ky', 'so_lieu', 'so_lieu_nen', 'ket_qua_viec', 'minh_chung', 'tep', 'nhat_ky', 'phien_dang_nhap', 'ky_bao_cao', 'cau_hinh']) {
      expect(truoc[bang]!.length, bang).toBeGreaterThan(0);
    }
    expect(truoc.don_vi!.filter((d) => d.tenKhongDau !== boDau(String(d.ten)))).toHaveLength(3);
  });

  it('máy chủ đợt 6 không chạy trên CSDL đợt 5 và không tự cập nhật, không tự sao lưu; CSDL không đổi một byte', async () => {
    const may = await batMayChuCon(tm(tep, goc));
    try {
      expect(may.daLen).toBe(false);
      expect(may.con.exitCode).not.toBe(0);
      expect(may.ra() + may.loi()).toContain(CAU_CHUA_CAP_NHAT);
    } finally {
      await may.tat();
    }
    expect(bam(readFileSync(tep))).toBe(bamTruoc);
    expect(cacBan(goc)).toEqual([]);
    expect(existsSync(`${tep}.dang-chay`)).toBe(false);
  }, 60_000);

  it('lệnh cập nhật: thoát mã 0; in dòng "Đã sao lưu ... trước khi cập nhật" TRƯỚC dòng "Đã cập nhật"; in số tên tìm kiếm đã tính lại; không tên tệp, không đường dẫn', () => {
    lan1 = capNhat(tep, goc);
    expect(lan1.ma, lan1.ra + lan1.loi).toBe(0);
    const d = dong(lan1.ra);
    const viTri = (mau: RegExp | string): number => d.findIndex((x) => (typeof mau === 'string' ? x === mau : mau.test(x)));
    expect(viTri(MAU_DA_SAO_LUU)).toBeGreaterThanOrEqual(0);
    expect(viTri('Đã cập nhật cơ sở dữ liệu.')).toBeGreaterThan(viTri(MAU_DA_SAO_LUU));
    expect(d).toContain('Đã tính lại tên tìm kiếm của 3 đơn vị.');
    expect(lan1.ra + lan1.loi).not.toMatch(/nq04-\d{8}-\d{6}|CHÚ Ý/);
    sachSe(lan1, goc, khoTep);
  });

  it('bản sao lưu có TRƯỚC khi migration đợt 6 chạy: đúng một bản, lý do "trước khi cập nhật", bên trong là CSDL đợt 5 nguyên từng dòng (bốn migration, chưa có cột mới), mã kiểm khớp, tệp PDF đã chép', () => {
    const ds = cacBan(goc);
    expect(ds).toHaveLength(1);
    ban = ds[0]!;
    const tin = docTin(goc, ban);
    expect(tin).toMatchObject({ ten: ban, lyDo: 'truoc_cap_nhat', soTep: 1 });
    const tepBan = path.join(goc, 'csdl', ban);
    expect(bam(readFileSync(tepBan))).toBe(tin.bam);
    expect(migrationDaChay(tepBan)).toEqual(MIGRATION.slice(0, 4));
    for (const [bang, cot] of Object.entries(COT_DOT_6)) for (const c of Object.keys(cot)) expect(cacCot(tepBan, bang), `${bang}.${c}`).not.toContain(c);
    // Bản chụp không ghi gì vào CSDL cũ: mọi bảng, kể cả nhật ký và phiên, y như trước khi chạy lệnh.
    expect(chup(tepBan)).toEqual(truoc);
    const pdf = (readdirSync(path.join(goc, 'tep'), { recursive: true }) as string[]).filter((t) => t.endsWith('.pdf'));
    expect(pdf).toHaveLength(1);
    expect(bam(readFileSync(path.join(goc, 'tep', pdf[0]!)))).toBe((truoc.tep![0] as { bam: string }).bam);
  });

  it('sau cập nhật: không mất dòng nào, cột cũ nguyên từng giá trị, cột mới nhận mặc định; tenKhongDau được tính lại còn ten và capNhatLuc giữ nguyên; nhật ký không thêm dòng nào; phiên đăng nhập còn nguyên', () => {
    const sau = chup(tep);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    for (const [bang, cot] of Object.entries(COT_DOT_6)) expect(cacCot(tep, bang)).toEqual(expect.arrayContaining(Object.keys(cot)));
    doiChieu(truoc, sau);
    expect(sau.nhat_ky).toEqual(truoc.nhat_ky);
    expect(sau.phien_dang_nhap).toEqual(truoc.phien_dang_nhap);
    const lech = (sau.don_vi as { id: bigint | string; ten: string; tenKhongDau: string }[]).filter((d) => d.tenKhongDau !== boDau(d.ten));
    expect(lech).toEqual([]);
    expect(JSON.stringify(sau.don_vi)).not.toContain('gia tri cu');
  });

  it('chạy lại lần hai: "đã đúng bản, không cần cập nhật", không sao lưu thêm, không tính lại tên nào, CSDL không đổi dòng nào', () => {
    const sau1 = chupCsdl(tep);
    const r = capNhat(tep, goc);
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(dong(r.ra)).toEqual(['Cơ sở dữ liệu đã đúng bản, không cần cập nhật.']);
    expect(cacBan(goc)).toEqual([ban]);
    expect(chupCsdl(tep)).toEqual(sau1);
    sachSe(r, goc, khoTep);
  });

  it('máy chủ đợt 6 chạy được trên CSDL vừa cập nhật và tắt êm', async () => {
    const may = await batMayChuCon(tm(tep, goc));
    try {
      expect(may.daLen, may.ra() + may.loi()).toBe(true);
      const sk = await fetch(`http://127.0.0.1:${may.cong}/api/auth/me`);
      expect(sk.status).toBe(401);
    } finally {
      expect(await may.tat()).toBe(0);
    }
  }, 60_000);

  it('phục hồi bản của đợt 5 trên phần mềm đợt 6: lệnh báo trước "thuộc phần mềm cũ hơn", phục hồi xong tự cập nhật cấu trúc, không sao lưu thêm; dữ liệu là của lúc trước cập nhật', async () => {
    // Sau cập nhật có thay đổi mới (kiểu đợt 6): phải mất đi sau khi phục hồi.
    sql(tep, `UPDATE don_vi SET ten = 'Xã Mẫu Đổi Sau Cập Nhật', phienBan = 7 WHERE id = ${nguon.dv.K5.id}; PRAGMA wal_checkpoint(TRUNCATE)`);
    const cong = await congTrong();
    const r = chayTep('scripts/phuc-hoi.ts', tm(tep, goc, { PORT: String(cong) }), '1\nPHUC HOI\n');
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(r.ra).toContain('Trước khi cập nhật phần mềm');
    expect(r.ra).toContain('Bản này thuộc phần mềm cũ hơn: cấu trúc dữ liệu sẽ được cập nhật ngay sau khi phục hồi.');
    expect(r.ra).toContain('Đã cập nhật cấu trúc dữ liệu cho bản phần mềm đang cài.');
    expect(r.ra).toContain('ĐÃ PHỤC HỒI');
    expect(r.ra).toContain('Mọi người phải đăng nhập lại.');
    expect(r.ra).not.toMatch(MAU_DA_SAO_LUU);
    sachSe(r, goc, khoTep);
    expect(cacBan(goc)).toEqual([ban]);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    const sau = chup(tep);
    doiChieu(truoc, sau, ['nhat_ky', 'phien_dang_nhap']);
    expect(sau.phien_dang_nhap).toEqual([]);
    expect(sau.nhat_ky!.slice(0, -1)).toEqual(truoc.nhat_ky);
    expect(sau.nhat_ky!.at(-1)).toMatchObject({ hanhDong: 'sao_luu.phuc_hoi', doiTuong: `sao_luu:${ban}` });
    // CSDL đợt 6 ngay trước khi phục hồi còn nguyên dưới tên mới.
    const cu = readdirSync(path.dirname(tep)).filter((t) => /^nq04\.db\.truoc-phuc-hoi-\d{8}-\d{6}$/.test(t));
    expect(cu).toHaveLength(1);
    const d = new Database(path.join(path.dirname(tep), cu[0]!), { readonly: true });
    try {
      expect(d.prepare('SELECT ten, phienBan FROM don_vi WHERE id = ?').get(nguon.dv.K5.id)).toEqual({ ten: 'Xã Mẫu Đổi Sau Cập Nhật', phienBan: 7 });
    } finally {
      d.close();
    }
  }, 120_000);
});

describe('Không sao lưu được thì DỪNG: không chạy migration, CSDL không đổi một byte, câu báo nói rõ việc cần làm', () => {
  const thu = (ten: string, dungGoc: (tep: string) => string, cauLyDo: string, sauDo?: (goc: string) => void): void => {
    it(ten, () => {
      const tep = dungCsdlDot5();
      sql(tep, 'PRAGMA wal_checkpoint(TRUNCATE)');
      const bamTruoc = bam(readFileSync(tep));
      const truoc = chupCsdl(tep);
      const goc = dungGoc(tep);
      for (let lan = 0; lan < 2; lan++) {
        const r = capNhat(tep, goc);
        expect(r.ma, r.ra + r.loi).toBe(1);
        const d = dong(r.ra + r.loi);
        expect(d[0]).toBe(CAU_DUNG);
        expect(d[1]).toBe(cauLyDo);
        expect(d[2]).toBe(CAU_XU_LY);
        expect(r.ra + r.loi).not.toContain('Đã cập nhật cơ sở dữ liệu.');
        expect(r.ra + r.loi).not.toMatch(MAU_DA_SAO_LUU);
        sachSe(r, goc, khoTep);
        expect(migrationDaChay(tep)).toEqual(MIGRATION.slice(0, 4));
        expect(chupCsdl(tep)).toEqual(truoc);
        expect(bam(readFileSync(tep))).toBe(bamTruoc);
      }
      sauDo?.(goc);
    }, 120_000);
  };

  thu(
    'thư mục sao lưu nằm dưới một TỆP (không tạo được)',
    () => {
      const chan = path.join(thuMucMoi('nc-chan'), 'la-tep');
      writeFileSync(chan, 'x');
      return path.join(chan, 'sao-luu');
    },
    CAU_KHONG_GHI,
  );
  thu('thư mục sao lưu ở nơi không ghi được (/proc)', () => `/proc/nq04-thu-${randomUUID()}`, CAU_KHONG_GHI);
  thu(
    'thư mục con csdl của thư mục sao lưu là một tệp',
    () => {
      const goc = thuMucMoi('nc-csdl-la-tep');
      writeFileSync(path.join(goc, 'csdl'), 'x');
      return goc;
    },
    CAU_THU_MUC_LA,
    (goc) => expect(readFileSync(path.join(goc, 'csdl'), 'utf8')).toBe('x'),
  );

  it('đang có một lượt sao lưu khác giữ thư mục sao lưu: dừng với câu "đang có một lượt ... khác chạy"; hết bận thì chạy lại là xong', async () => {
    const tep = dungCsdlDot5();
    sql(tep, 'PRAGMA wal_checkpoint(TRUNCATE)');
    const bamTruoc = bam(readFileSync(tep));
    const goc = thuMucMoi('nc-ban');
    canDon.push(goc);
    await motMinh(goc, () => {
      const r = capNhat(tep, goc);
      expect(r.ma, r.ra + r.loi).toBe(1);
      expect(dong(r.ra + r.loi).slice(0, 3)).toEqual([CAU_DUNG, 'Đang có một lượt sao lưu hoặc phục hồi khác chạy. Chờ xong rồi thử lại.', CAU_XU_LY]);
      expect(bam(readFileSync(tep))).toBe(bamTruoc);
      expect(cacBan(goc)).toEqual([]);
      return Promise.resolve();
    });
    const r = capNhat(tep, goc);
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(cacBan(goc)).toHaveLength(1);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
  }, 120_000);

  it('thư mục sao lưu cấu hình trùng kho tệp hoặc nằm trong thư mục mã: lệnh dừng ngay ở bước đọc cấu hình, không cập nhật, CSDL không đổi một byte', () => {
    const tep = dungCsdlDot5();
    sql(tep, 'PRAGMA wal_checkpoint(TRUNCATE)');
    const bamTruoc = bam(readFileSync(tep));
    for (const goc of [khoTep, path.join(khoTep, 'sao-luu'), path.join(GOC, 'src', 'sao-luu-thu'), GOC]) {
      const r = capNhat(tep, goc);
      expect(r.ma, goc).not.toBe(0);
      expect(r.ra + r.loi).not.toContain('Đã cập nhật cơ sở dữ liệu.');
      expect(migrationDaChay(tep)).toEqual(MIGRATION.slice(0, 4));
      expect(bam(readFileSync(tep))).toBe(bamTruoc);
    }
    expect(existsSync(path.join(GOC, 'src', 'sao-luu-thu'))).toBe(false);
    expect(existsSync(path.join(khoTep, 'sao-luu'))).toBe(false);
    expect(existsSync(path.join(khoTep, 'csdl'))).toBe(false);
  }, 120_000);
});

describe('Máy mới cài hoặc CSDL chưa cài đặt xong: không có gì để sao lưu thì không sao lưu', () => {
  it('chưa có tệp CSDL: lệnh cập nhật dựng CSDL mới đủ năm migration, không tạo bản sao lưu nào', () => {
    const tep = path.join(thuMucMoi('nc-moi'), 'nq04.db');
    const goc = path.join(thuMucMoi('nc-moi-sl'), 'sao-luu');
    const r = capNhat(tep, goc);
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(dong(r.ra)).toEqual(['Đã cập nhật cơ sở dữ liệu.']);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    expect(cacBan(goc)).toEqual([]);
  }, 60_000);
});

describe('Migration đợt 6 bị dừng giữa chừng (dòng theo dõi còn dở): chỉ tự làm lại khi chắc chưa cột nào được thêm', () => {
  const themDongDo = (tep: string): void => {
    const db = new Database(tep);
    db.prepare('INSERT INTO _prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) VALUES (?, ?, NULL, ?, NULL, NULL, ?, 0)').run(randomUUID(), 'x'.repeat(64), DOT_6, Date.now());
    db.close();
  };

  it('chưa cột nào của đợt 6: câu "chưa đổi gì ... Đang làm lại", có sao lưu trước, cập nhật xong, dữ liệu nguyên', () => {
    const tep = dungCsdlDot5();
    const truoc = chup(tep);
    themDongDo(tep);
    const goc = thuMucMoi('nc-do-1');
    canDon.push(goc);
    const r = capNhat(tep, goc);
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(dong(r.ra)).toContain(CAU_LAM_LAI);
    expect(dong(r.ra).some((d) => MAU_DA_SAO_LUU.test(d))).toBe(true);
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    expect(cacBan(goc)).toHaveLength(1);
    doiChieu(truoc, chup(tep));
    sachSe(r, goc);
  }, 120_000);

  it.each([
    ['đủ bốn cột đã được thêm (migration đã ghi xong, chỉ chưa kịp ghi nhận)', readFileSync(path.join(GOC, 'prisma', 'migrations', DOT_6, 'migration.sql'), 'utf8')],
    ['mới một cột được thêm (cấu trúc lỡ dở)', 'ALTER TABLE "don_vi" ADD COLUMN "phienBan" INTEGER NOT NULL DEFAULT 0'],
    ['mới cột tuKyId của bảng nhiệm vụ được thêm', 'ALTER TABLE "nhiem_vu" ADD COLUMN "tuKyId" INTEGER'],
  ])('KHÔNG tự làm lại khi %s: câu "Chưa xác định được...", không sao lưu, không đổi gì, chạy lại vẫn thế', (_ten, cau) => {
    const tep = dungCsdlDot5();
    sql(tep, cau);
    themDongDo(tep);
    sql(tep, 'PRAGMA wal_checkpoint(TRUNCATE)');
    const truoc = chupCsdl(tep);
    const bamTruoc = bam(readFileSync(tep));
    const goc = thuMucMoi('nc-do-2');
    canDon.push(goc);
    for (let lan = 0; lan < 2; lan++) {
      const r = capNhat(tep, goc);
      expect(r.ma, r.ra + r.loi).toBe(1);
      const d = dong(r.ra + r.loi);
      expect(d[0]).toBe(CAU_CHUA_RO);
      expect(d.at(-1)).toBe(`Mã lỗi: lần cập nhật trước còn dở (${DOT_6})`);
      expect(r.ra + r.loi).toContain('phuc-hoi.bat');
      expect(r.ra + r.loi).not.toContain(CAU_LAM_LAI);
      expect(chupCsdl(tep)).toEqual(truoc);
      expect(bam(readFileSync(tep))).toBe(bamTruoc);
      expect(cacBan(goc)).toEqual([]);
      sachSe(r, goc);
    }
  }, 180_000);
});

describe('Bản sao lưu "trước khi cập nhật" khi kho tệp thiếu tệp PDF', () => {
  it('vẫn sao lưu và cập nhật, in dòng CHÚ Ý nêu số tệp thiếu; tệp thông tin của bản ghi đúng số đó', () => {
    const tep = dungCsdlDot5();
    const khoThieu = thuMucMoi('tep-nc-thieu');
    const goc = thuMucMoi('nc-thieu');
    canDon.push(khoThieu, goc);
    const r = chayTep('scripts/db-migrate.ts', moiTruongCon({ tepCsdl: tep, thuMucTep: khoThieu, thuMucSaoLuu: goc }));
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(dong(r.ra)).toContain('CHÚ Ý: 1 tệp PDF không có bản sao đúng trong bản sao lưu này. Báo người hỗ trợ.');
    expect(dong(r.ra)).toContain('Đã cập nhật cơ sở dữ liệu.');
    const ds = cacBan(goc);
    expect(ds).toHaveLength(1);
    expect(docTin(goc, ds[0]!)).toMatchObject({ lyDo: 'truoc_cap_nhat', soTep: 1, tepThieu: [{ tepId: 1, loi: 'THIEU' }], tepKhoHong: [] });
    expect(migrationDaChay(tep)).toEqual(MIGRATION);
    sachSe(r, goc, khoThieu);
  }, 120_000);
});
