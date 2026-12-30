// Đợt 6 (ARCHITECTURE.md mục 21.13; AUDIT.md INFO-97): lượt test không được ghi gì vào dữ liệu của thư mục cài đặt.
//
// Chuyện đã xảy ra: lệnh cập nhật CSDL của đợt 6 tự chụp bản "trước khi cập nhật". Một test chạy lệnh đó bằng tiến trình
// con trên CSDL cũ; tiến trình con thừa hưởng môi trường CHƯA có THU_MUC_SAO_LUU nên bản sao lưu rơi vào nq04/sao-luu.
// Hai lớp chặn:
//   1. tests/setup/moi-truong.ts đặt THU_MUC_SAO_LUU về thư mục tạm cho mọi file test (và mọi tiến trình con của nó).
//   2. tests/setup/khuon-csdl.ts chụp nq04/du-lieu và nq04/sao-luu trước lượt chạy, so lại sau lượt chạy; khác là đỏ.
// File này thử cả hai lớp. Việc "bỏ biến đi thì phép canh có đỏ không" được thử tay trên một bản chép của kho mã
// (không thử ở đây vì chính nó sẽ ghi vào thư mục cài đặt).
import { mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { describe, expect, inject, it } from 'vitest';
import { env } from '@/models/env';
import { THU_MUC_CANH, cauKhoMaBiGhi, chupKhoMa, soAnhKhoMa } from './helpers/canh-kho-ma';
import { GOC, chayTep, thuMucMoi } from './helpers/dot-6';

const trong = (cha: string, con: string): boolean => {
  const r = path.relative(cha, con);
  return r !== '' && !r.startsWith('..') && !path.isAbsolute(r);
};

describe('Phép canh: chụp trước, so sau', () => {
  it('canh đúng hai thư mục dữ liệu của thư mục cài đặt', () => {
    expect([...THU_MUC_CANH]).toEqual(['du-lieu', 'sao-luu']);
  });

  it('thư mục chưa có thì ảnh rỗng; có sẵn dữ liệu từ trước mà lượt chạy không đụng thì không báo gì', () => {
    const goc = thuMucMoi('canh-1');
    expect(chupKhoMa(goc).size).toBe(0);
    expect(cauKhoMaBiGhi(soAnhKhoMa(chupKhoMa(goc), chupKhoMa(goc)))).toBeNull();
    mkdirSync(path.join(goc, 'sao-luu', 'csdl'), { recursive: true });
    mkdirSync(path.join(goc, 'du-lieu'), { recursive: true });
    writeFileSync(path.join(goc, 'sao-luu', 'csdl', 'nq04-20261230-010000.db'), 'cũ');
    writeFileSync(path.join(goc, 'du-lieu', 'nq04.db'), 'cũ');
    const truoc = chupKhoMa(goc);
    expect([...truoc.keys()].sort()).toEqual(['du-lieu/', 'du-lieu/nq04.db', 'sao-luu/', 'sao-luu/csdl/', 'sao-luu/csdl/nq04-20261230-010000.db']);
    expect(cauKhoMaBiGhi(soAnhKhoMa(truoc, chupKhoMa(goc)))).toBeNull();
  });

  it('đúng tình huống đã xảy ra: thư mục sao-luu có sẵn, lượt chạy thêm một bản và tệp .json: báo đỏ, nêu tên tương đối, không nêu đường dẫn máy', () => {
    const goc = thuMucMoi('canh-2');
    mkdirSync(path.join(goc, 'sao-luu', 'csdl'), { recursive: true });
    writeFileSync(path.join(goc, 'sao-luu', 'csdl', 'nq04-20261230-010000.json'), '{}');
    const truoc = chupKhoMa(goc);
    writeFileSync(path.join(goc, 'sao-luu', 'csdl', 'nq04-20261230-020000.json'), '{}');
    writeFileSync(path.join(goc, 'sao-luu', 'csdl', 'nq04-20261230-020000.db'), 'x');
    const kb = soAnhKhoMa(truoc, chupKhoMa(goc));
    expect(kb).toEqual({ them: ['sao-luu/csdl/nq04-20261230-020000.db', 'sao-luu/csdl/nq04-20261230-020000.json'], doi: [], mat: [] });
    const cau = cauKhoMaBiGhi(kb)!;
    expect(cau).toContain('LƯỢT TEST ĐÃ GHI VÀO DỮ LIỆU CỦA KHO MÃ');
    expect(cau).toContain('Tệp, thư mục mới (2): sao-luu/csdl/nq04-20261230-020000.db, sao-luu/csdl/nq04-20261230-020000.json');
    expect(cau).not.toContain(goc);
  });

  it('thư mục sao-luu chưa có rồi được tạo ra (kể cả rỗng), tệp bị đổi nội dung hoặc đổi giờ ghi, tệp bị xóa: đều báo', () => {
    const goc = thuMucMoi('canh-3');
    const rong = chupKhoMa(goc);
    mkdirSync(path.join(goc, 'sao-luu', 'tam'), { recursive: true });
    expect(soAnhKhoMa(rong, chupKhoMa(goc))).toEqual({ them: ['sao-luu/', 'sao-luu/tam/'], doi: [], mat: [] });

    mkdirSync(path.join(goc, 'du-lieu'));
    const tep = path.join(goc, 'du-lieu', 'nq04.db');
    writeFileSync(tep, 'abc');
    utimesSync(tep, new Date('2026-01-01T00:00:00Z'), new Date('2026-01-01T00:00:00Z'));
    const co = chupKhoMa(goc);
    writeFileSync(tep, 'abcd');
    expect(soAnhKhoMa(co, chupKhoMa(goc)).doi).toEqual(['du-lieu/nq04.db']);
    // Cùng cỡ, khác giờ ghi (ghi đè đúng số byte).
    writeFileSync(tep, 'xyz');
    utimesSync(tep, new Date('2026-01-02T00:00:00Z'), new Date('2026-01-02T00:00:00Z'));
    expect(soAnhKhoMa(co, chupKhoMa(goc)).doi).toEqual(['du-lieu/nq04.db']);
    rmSync(tep);
    expect(soAnhKhoMa(co, chupKhoMa(goc)).mat).toEqual(['du-lieu/nq04.db']);
    expect(cauKhoMaBiGhi(soAnhKhoMa(co, chupKhoMa(goc)))).toContain('Tệp, thư mục đã mất (1): du-lieu/nq04.db');
  });

  it('liên kết tượng trưng được ghi nhận là chính nó, không đi theo ra ngoài; thư mục khác của kho mã thì không canh', () => {
    const goc = thuMucMoi('canh-4');
    const ngoai = thuMucMoi('canh-4-ngoai');
    writeFileSync(path.join(ngoai, 'bi-mat.txt'), 'x');
    mkdirSync(path.join(goc, 'sao-luu'));
    mkdirSync(path.join(goc, 'src'));
    const truoc = chupKhoMa(goc);
    symlinkSync(ngoai, path.join(goc, 'sao-luu', 'lien-ket'), 'dir');
    writeFileSync(path.join(goc, 'src', 'moi.ts'), 'x');
    const sau = chupKhoMa(goc);
    expect(soAnhKhoMa(truoc, sau).them).toEqual(['sao-luu/lien-ket']);
    expect([...sau.keys()].some((k) => k.includes('bi-mat'))).toBe(false);
  });

  it('quá 12 tên thì câu báo cắt bớt và ghi tổng số', () => {
    const goc = thuMucMoi('canh-5');
    const truoc = chupKhoMa(goc);
    mkdirSync(path.join(goc, 'sao-luu'));
    for (let i = 0; i < 20; i++) writeFileSync(path.join(goc, 'sao-luu', `t${String(i).padStart(2, '0')}`), 'x');
    const cau = cauKhoMaBiGhi(soAnhKhoMa(truoc, chupKhoMa(goc)))!;
    expect(cau).toContain('Tệp, thư mục mới (21): ');
    expect(cau).toContain(', ...');
    expect(cau).not.toContain('t15');
  });
});

describe('Môi trường của mọi file test: CSDL, kho tệp, thư mục sao lưu đều nằm trong thư mục tạm của lượt chạy', () => {
  const tam = inject('thuMucTam');

  it('thư mục tạm nằm ngoài thư mục cài đặt', () => {
    expect(trong(GOC, tam)).toBe(false);
    expect(trong(tam, GOC)).toBe(false);
  });

  it('biến môi trường của tiến trình test (tiến trình con thừa hưởng đúng các biến này)', () => {
    expect(trong(tam, process.env.THU_MUC_SAO_LUU!)).toBe(true);
    expect(trong(tam, process.env.THU_MUC_TEP!)).toBe(true);
    expect(process.env.DATABASE_URL!.startsWith('file:')).toBe(true);
    expect(trong(tam, process.env.DATABASE_URL!.slice('file:'.length))).toBe(true);
    expect(process.env.SAO_LUU_TU_DONG_GIO).toBe('');
  });

  it('cấu hình mà mã ứng dụng đọc được: đúng các thư mục tạm đó, lịch tự sao lưu tắt', () => {
    expect(env.THU_MUC_SAO_LUU).toBe(path.resolve(process.env.THU_MUC_SAO_LUU!));
    expect(env.THU_MUC_TEP).toBe(path.resolve(process.env.THU_MUC_TEP!));
    expect(env.SAO_LUU_TU_DONG_GIO).toBeNull();
    for (const t of THU_MUC_CANH) {
      expect(trong(path.join(GOC, t), env.THU_MUC_SAO_LUU), t).toBe(false);
      expect(path.resolve(env.THU_MUC_SAO_LUU)).not.toBe(path.join(GOC, t));
    }
  });

  it('đúng lệnh đã gây chuyện: tiến trình con chạy lệnh cập nhật trên CSDL cũ với môi trường THỪA HƯỞNG nguyên xi: bản "trước khi cập nhật" nằm trong thư mục tạm, thư mục cài đặt không thêm, không đổi, không mất tệp nào', () => {
    // CSDL đã cài đặt (có bảng tài khoản) nhưng thiếu migration cuối: lệnh cập nhật sẽ sao lưu trước.
    const tep = path.join(thuMucMoi('canh-6'), 'cu.db');
    const khuon = new Database(inject('tepKhuon'), { readonly: true });
    const ddl = (khuon.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = '_prisma_migrations'").get() as { sql: string }).sql;
    const dong = khuon.prepare('SELECT * FROM _prisma_migrations ORDER BY migration_name').all() as Record<string, unknown>[];
    khuon.close();
    const cacMigration = readdirSync(path.join(GOC, 'prisma', 'migrations'), { withFileTypes: true }).filter((t) => t.isDirectory()).map((t) => t.name).sort();
    const db = new Database(tep);
    for (const m of cacMigration.slice(0, -1)) db.exec(readFileSync(path.join(GOC, 'prisma', 'migrations', m, 'migration.sql'), 'utf8'));
    db.exec(ddl);
    for (const d of dong.slice(0, -1)) {
      const cot = Object.keys(d);
      db.prepare(`INSERT INTO _prisma_migrations (${cot.map((c) => `"${c}"`).join(', ')}) VALUES (${cot.map(() => '?').join(', ')})`).run(...cot.map((c) => d[c]));
    }
    db.close();

    const truoc = chupKhoMa(GOC);
    const r = chayTep('scripts/db-migrate.ts', { ...process.env, DATABASE_URL: `file:${tep}` });
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(r.ra).toMatch(/^Đã sao lưu dữ liệu trước khi cập nhật: bản lúc /m);
    const ban = readdirSync(path.join(process.env.THU_MUC_SAO_LUU!, 'csdl')).filter((t) => t.endsWith('.json'));
    expect(ban).toHaveLength(1);
    expect(JSON.parse(readFileSync(path.join(process.env.THU_MUC_SAO_LUU!, 'csdl', ban[0]!), 'utf8'))).toMatchObject({ lyDo: 'truoc_cap_nhat' });
    expect(cauKhoMaBiGhi(soAnhKhoMa(truoc, chupKhoMa(GOC)))).toBeNull();
  }, 60_000);
});
