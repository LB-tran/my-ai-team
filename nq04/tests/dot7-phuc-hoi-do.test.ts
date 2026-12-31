// Đợt 7, phát hiện D9-06 (ARCHITECTURE.md mục 21.7, 22.4, 22.10 điểm 21): lượt phục hồi bị cắt giữa chừng.
//
// Điều phải giữ:
//   1. Lệnh phục hồi đã bắt đầu thay dữ liệu thì chạy tới xong dù nhận Ctrl+C, lệnh dừng, đứt phiên: mã 0, dữ liệu là
//      của bản sao lưu. Đo đúng ở khoảng nguy hiểm nhất: tệp CSDL cũ đã đổi tên đi, tệp mới chưa vào chỗ.
//   2. Tiến trình phục hồi bị diệt hẳn ở khoảng đó (như mất điện): máy chủ và các lệnh KHÔNG được dẫn người dùng tới
//      "chạy cài đặt" (sẽ ra một hệ thống trống). Tất cả dừng với đúng câu báo phục hồi dở (hằng `CAU_PHUC_HOI_DO`),
//      không tạo tệp CSDL, không đổi tệp nào. Đổi tên tệp cũ về chỗ cũ thì hệ thống chạy lại với đúng dữ liệu trước
//      lượt phục hồi.
//   3. Chốt chặn không báo nhầm: còn tệp CSDL thì các tệp `truoc-phuc-hoi` (luôn có sau mỗi lượt phục hồi thành công)
//      không ảnh hưởng gì; thiếu tệp CSDL mà không có dấu vết của lệnh phục hồi thì vẫn là câu "Chưa có cơ sở dữ liệu".
//   4. Câu báo là hằng chữ: tên tệp trong thư mục dữ liệu (kể cả tên có ký tự điều khiển) không bao giờ được in lại.
//   5. Tệp lệnh máy chủ và package.json gọi lệnh phục hồi bằng `node --import tsx`, không qua lệnh `tsx` (lệnh đó
//      chuyển tiếp tín hiệu rồi diệt tiến trình con đang bận); việc bật lại phần mềm quyết định theo tệp dấu.
//   6. Câu báo phục hồi dở chỉ cách tự gỡ là "chạy lại lệnh phục hồi". Lời đó phải đúng: diệt hẳn tiến trình phục hồi
//      ở TỪNG lần đổi tên tệp (trước lần đầu, rồi ngay sau mỗi lần), chạy lại lệnh là xong, mã 0, dữ liệu là của bản
//      sao lưu, không sót tệp tạm, máy chủ lên được.
//   7. Tài liệu trích đúng cụm câu đó (INFO-138, lượt soát cuối của đợt 7): hướng dẫn A, C và bản hướng dẫn sao lưu, phục
//      hồi hiện trong ứng dụng có đủ bốn dòng, nguyên văn; hai câu dừng sớm của lệnh phục hồi trên máy chủ được trích kèm
//      tiền tố "LỖI: " như màn hình in.
//
// Câu báo không chép lại ở đây: mọi phép so dùng hằng `CAU_PHUC_HOI_DO` của mã, và một phép thử riêng giữ các ý bắt buộc
// (đừng cài đặt lại; đừng xóa tệp; chỗ để dữ liệu cũ; chạy lại lệnh phục hồi).
//
// Mọi tiến trình con do chính tệp này bật và chỉ tệp này dừng. CSDL, kho tệp, thư mục sao lưu đều ở thư mục tạm.
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Database from 'better-sqlite3';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, describe, expect, inject, it } from 'vitest';
import { tachKhoi, trongDong } from '@/components/huong-dan/markdown';
import { CAU_PHUC_HOI_DO, dangPhucHoiDo } from '@/models/duong-dan';
import { doi } from './helpers/dot-2';
import { datNgayNghiepVu, luuBaoCao } from './helpers/dot-3';
import { NGAY_K, dungBoK } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { GOC, TSX_NAP, bam, batMayChuCon, chayTep, congTrong, moiTruongCon, thuMucMoi } from './helpers/dot-6';

const CAU_CHUA_CO_CSDL = 'Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';
const CAU_KHONG_DUNG = 'Đang phục hồi, không dừng được. Chờ cho xong.';
/** Bốn lệnh có thể tạo hoặc mở CSDL; tất cả phải dừng trước khi đụng tới tệp. */
const BON_LENH = ['scripts/cai-dat.ts', 'scripts/db-migrate.ts', 'scripts/dat-lai-quan-tri.ts', 'scripts/du-lieu-mau.ts'];
const KHONG_PHAI_WINDOWS = process.platform !== 'win32';
/** Tên tệp CSDL mặc định và tên tệp tạm của lệnh phục hồi cho nó (ghép lúc chạy, không viết liền trong mã test). */
const TEN_CSDL = 'nq04.db';
const tenTam = (ma: string, duoi = ''): string => `${TEN_CSDL}.phuc-hoi-${ma}` + `.tam${duoi}`;

const ngu = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));
const congDangMo = (cong: number): Promise<boolean> =>
  new Promise((xong) => {
    const o = net.connect(cong, '127.0.0.1');
    o.once('connect', () => {
      o.destroy();
      xong(true);
    });
    o.once('error', () => xong(false));
  });
/** Mọi tệp cạnh tệp CSDL mang tên bắt đầu bằng tên tệp CSDL: tên → SHA-256. */
const tepQuanh = (tepCsdl: string): Record<string, string> =>
  Object.fromEntries(
    readdirSync(path.dirname(tepCsdl))
      .filter((t) => t.startsWith(path.basename(tepCsdl)))
      .sort()
      .map((t) => [t, bam(readFileSync(path.join(path.dirname(tepCsdl), t)))]),
  );
/** Màn hình không lộ đường dẫn máy, vết ngăn xếp, tên bộ máy bên dưới. */
const sachSe = (manHinh: string, ...cam: string[]): void => {
  for (const c of cam) expect(manHinh).not.toContain(c);
  expect(manHinh).not.toMatch(/[\\/](tmp|home|root|Users|var)[\\/]|node:internal|\bat \S+ \(|SQLITE_|prisma/i);
};

const dangChay: ChildProcess[] = [];
const canDon: string[] = [];
afterEach(() => {
  for (const con of dangChay.splice(0)) if (con.exitCode === null && con.signalCode === null) con.kill('SIGKILL');
});
afterAll(() => {
  for (const t of canDon) rmSync(t, { recursive: true, force: true });
});

describe('Lượt phục hồi bị ngắt đúng lúc đang thay dữ liệu (lệnh thật, tiến trình con)', () => {
  let b: BoK;
  let khoTep: string;
  let goc: string;
  let tepCsdl: string;
  let ten: string;
  let cong: number;
  let tepCham: string;
  let co: string;
  const url = (): string => `file:${tepCsdl}`;
  const moiTruong = (): NodeJS.ProcessEnv => moiTruongCon({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu: goc }, { PORT: String(cong) });
  const soDong4321 = (): number => {
    const d = new Database(tepCsdl, { readonly: true });
    try {
      return d.prepare('SELECT COUNT(*) FROM so_lieu WHERE giaTri = 4321').pluck().get() as number;
    } finally {
      d.close();
    }
  };

  interface Luot {
    con: ChildProcess;
    ra: () => string;
    xong: Promise<{ ma: number | null; tinHieu: NodeJS.Signals | null }>;
  }
  /**
   * Chạy đúng tệp lệnh phục hồi như tệp lệnh máy chủ gọi (`node --import tsx scripts/phuc-hoi.ts <bản>`), gõ sẵn cụm từ
   * xác nhận. Tệp nạp trước của test giữ tiến trình BẬN (không nhận được tín hiệu nào) trong `chamMs` ngay sau khi tệp
   * CSDL cũ đã đổi tên đi, và ghi tệp cờ để test biết đã tới đúng chỗ.
   */
  function batPhucHoi(chamMs: number, diet = ''): Luot {
    rmSync(co, { force: true });
    const con = spawn(process.execPath, ['--require', tepCham, '--import', TSX_NAP, path.join(GOC, 'scripts', 'phuc-hoi.ts'), ten], {
      cwd: GOC,
      env: { ...moiTruong(), NQ_THU_TEP_CSDL: tepCsdl, NQ_THU_CO: co, NQ_THU_CHAM_MS: String(chamMs), NQ_THU_DIET: diet },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    dangChay.push(con);
    let ra = '';
    con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
    con.stderr!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
    const xong = new Promise<{ ma: number | null; tinHieu: NodeJS.Signals | null }>((ok) => con.once('close', (ma, tinHieu) => ok({ ma, tinHieu })));
    con.stdin!.end('PHUC HOI\n');
    return { con, ra: () => ra, xong };
  }
  /** Chờ tới khi tiến trình phục hồi đứng ở giữa hai lần đổi tên (có tệp cờ). */
  async function choGiuaHaiLanDoiTen(l: Luot): Promise<void> {
    for (let i = 0; i < 1200 && !existsSync(co) && l.con.exitCode === null && l.con.signalCode === null; i++) await ngu(50);
    expect(existsSync(co), l.ra()).toBe(true);
  }

  beforeAll(async () => {
    khoTep = thuMucMoi('tep-do');
    goc = thuMucMoi('sl-do');
    const phu = thuMucMoi('phu-do');
    canDon.push(khoTep, goc, phu);
    tepCham = path.join(phu, 'cham.cjs');
    co = path.join(phu, 'da-toi-giua');
    writeFileSync(
      tepCham,
      [
        "const fs = require('fs'); const fsp = require('fs/promises'); const path = require('path');",
        'const goc = fsp.rename; let lan = 0; let dem = 0;',
        "const [luc, thu] = (process.env.NQ_THU_DIET || ':0').split(':');",
        "const diet = () => process.kill(process.pid, 'SIGKILL');",
        'fsp.rename = async function (tu, toi) {',
        '  dem++;',
        "  if (luc === 'truoc' && dem === Number(thu)) diet();",
        '  const r = await goc.call(fsp, tu, toi);',
        "  if (luc === 'sau' && dem === Number(thu)) diet();",
        '  if (Number(process.env.NQ_THU_CHAM_MS) > 0 && path.resolve(String(tu)) === path.resolve(process.env.NQ_THU_TEP_CSDL) && lan++ === 0) {',
        '    fs.writeFileSync(process.env.NQ_THU_CO, String(process.pid));',
        '    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(process.env.NQ_THU_CHAM_MS));',
        '  }',
        '  return r;',
        '};',
        "require('module').syncBuiltinESMExports();",
        '',
      ].join('\n'),
    );
    cong = await congTrong();
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: goc } });
    tepCsdl = b.bo.csdl.tep;
    datNgayNghiepVu(NGAY_K);
    ten = (await b.bo.saoLuu.chup({ lyDo: 'lenh' })).ban.ten;
    // Sau thời điểm sao lưu: một số mới. Phục hồi xong thì số này không còn.
    doi(await luuBaoCao(b.dv.K3.tk!.k, b.ky.quy[2], { so: { S01: 4321 } }));
    await b.bo.dong();
    expect(soDong4321()).toBe(1);
  });

  it.skipIf(!KHONG_PHAI_WINDOWS)(
    'INT, TERM, HUP, QUIT tới khi tiến trình đang bận giữa hai lần đổi tên: không chết, mỗi tín hiệu một câu "không dừng được", phục hồi xong, mã 0',
    async () => {
      const l = batPhucHoi(1500);
      await choGiuaHaiLanDoiTen(l);
      // Đúng khoảng nguy hiểm: tệp CSDL không còn ở chỗ cũ, tệp cũ mang tên mới, tệp của bản sao lưu còn là tệp tạm.
      expect(existsSync(tepCsdl)).toBe(false);
      const giua = Object.keys(tepQuanh(tepCsdl));
      expect(giua.filter((t) => /\.truoc-phuc-hoi-\d{8}-\d{6}/.test(t)).length).toBeGreaterThanOrEqual(1);
      expect(giua.filter((t) => /\.phuc-hoi-[0-9a-f]{16}\.tam$/.test(t))).toHaveLength(1);
      expect(dangPhucHoiDo(url())).toBe(true);

      for (const tinHieu of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGQUIT'] as const) {
        expect(l.con.kill(tinHieu), tinHieu).toBe(true);
        await ngu(80);
      }
      const kq = await l.xong;
      expect([kq.ma, kq.tinHieu], l.ra()).toEqual([0, null]);
      expect(l.ra()).toContain('ĐÃ PHỤC HỒI bản chụp lúc');
      expect(l.ra()).toContain('Mọi người phải đăng nhập lại.');
      expect(l.ra().split(CAU_KHONG_DUNG).length - 1).toBe(4);
      expect(l.ra()).not.toContain('PHỤC HỒI KHÔNG THÀNH CÔNG');
      sachSe(l.ra(), goc, khoTep, path.dirname(tepCsdl));

      // Dữ liệu là của bản sao lưu; không còn tệp tạm; tệp cũ còn nguyên dưới tên mới; chốt chặn không còn bật.
      expect(existsSync(tepCsdl)).toBe(true);
      expect(soDong4321()).toBe(0);
      const sau = Object.keys(tepQuanh(tepCsdl));
      expect(sau.filter((t) => /\.tam/.test(t))).toEqual([]);
      expect(sau.filter((t) => /\.truoc-phuc-hoi-\d{8}-\d{6}/.test(t)).length).toBeGreaterThanOrEqual(1);
      expect(dangPhucHoiDo(url())).toBe(false);
    },
    120_000,
  );

  it.skipIf(!KHONG_PHAI_WINDOWS)(
    'cửa sổ đã đóng (đầu ra không còn ai đọc) đúng lúc đang bận giữa hai lần đổi tên, kèm HUP và TERM: in không được cũng không chết, phục hồi xong, mã 0',
    async () => {
      // Đo trên máy chủ thử: TERM cho cả nhóm làm lớp bọc bị diệt và thiết bị cuối giả bị đóng; câu "không dừng được"
      // in ra chỗ đã đóng thì lỗi, không ai bắt lỗi đó thì tiến trình chết giữa hai lần đổi tên (không còn tệp CSDL).
      const d = new Database(tepCsdl);
      d.exec('CREATE TABLE IF NOT EXISTS zz_dau_dong (x INTEGER)');
      d.close();
      const l = batPhucHoi(1500);
      const thoat = new Promise<{ ma: number | null; tinHieu: NodeJS.Signals | null }>((ok) => l.con.once('exit', (ma, tinHieu) => ok({ ma, tinHieu })));
      await choGiuaHaiLanDoiTen(l);
      expect(existsSync(tepCsdl)).toBe(false);
      // Người đọc đầu ra biến mất: mọi lệnh in của tiến trình con từ đây đều lỗi.
      l.con.stdout!.destroy();
      l.con.stderr!.destroy();
      for (const tinHieu of ['SIGHUP', 'SIGTERM'] as const) {
        expect(l.con.kill(tinHieu), tinHieu).toBe(true);
        await ngu(80);
      }
      const kq = await thoat;
      expect([kq.ma, kq.tinHieu]).toEqual([0, null]);
      expect(existsSync(tepCsdl)).toBe(true);
      const d2 = new Database(tepCsdl, { readonly: true });
      try {
        expect(d2.prepare("SELECT COUNT(*) FROM sqlite_master WHERE name = 'zz_dau_dong'").pluck().get()).toBe(0);
      } finally {
        d2.close();
      }
      expect(Object.keys(tepQuanh(tepCsdl)).filter((t) => /\.tam/.test(t))).toEqual([]);
      expect(dangPhucHoiDo(url())).toBe(false);
    },
    120_000,
  );

  it.skipIf(!KHONG_PHAI_WINDOWS)(
    'tiến trình bị diệt hẳn giữa hai lần đổi tên (như mất điện): máy chủ và năm lệnh (kể cả sao lưu) dừng với đúng câu báo phục hồi dở, không ai tạo CSDL, không tệp nào đổi; đổi tên tệp cũ về thì chạy lại đúng dữ liệu cũ',
    async () => {
      // Đánh dấu dữ liệu "đang có" để nhận ra nó sau khi cứu.
      const d = new Database(tepCsdl);
      d.exec('CREATE TABLE zz_dau_thu (x INTEGER)');
      d.close();
      const truoc = Object.keys(tepQuanh(tepCsdl));

      const l = batPhucHoi(120_000);
      await choGiuaHaiLanDoiTen(l);
      expect(l.con.kill('SIGKILL')).toBe(true);
      expect((await l.xong).tinHieu).toBe('SIGKILL');

      // Trạng thái dở thật: không có tệp CSDL, có tệp cũ đã đổi tên và tệp tạm.
      expect(existsSync(tepCsdl)).toBe(false);
      const doDang = tepQuanh(tepCsdl);
      const moi = Object.keys(doDang).filter((t) => !truoc.includes(t));
      const tepCu = moi.filter((t) => /\.truoc-phuc-hoi-\d{8}-\d{6}/.test(t));
      const tepTam = moi.filter((t) => /\.phuc-hoi-[0-9a-f]{16}\.tam/.test(t));
      expect(tepCu.length).toBeGreaterThanOrEqual(1);
      expect(tepTam.length).toBeGreaterThanOrEqual(1);
      expect(dangPhucHoiDo(url())).toBe(true);

      // Máy chủ: không lên, không mở cổng, đúng câu báo phục hồi dở, không nhắc lệnh cài đặt như một việc nên làm.
      const may = await batMayChuCon(moiTruong());
      dangChay.push(may.con);
      expect([may.daLen, may.con.exitCode, may.loi().trim()]).toEqual([false, 1, CAU_PHUC_HOI_DO]);
      expect(may.ra() + may.loi()).not.toContain(CAU_CHUA_CO_CSDL);
      expect(await congDangMo(may.cong)).toBe(false);
      sachSe(may.ra() + may.loi(), goc, khoTep, path.dirname(tepCsdl), ...moi);

      // Bốn lệnh: mã 1, đúng câu báo đó, không in gì khác.
      for (const tep of BON_LENH) {
        const r = chayTep(tep, moiTruong(), '');
        expect([tep, r.ma, (r.ra + r.loi).trim()]).toEqual([tep, 1, CAU_PHUC_HOI_DO]);
        sachSe(r.ra + r.loi, goc, khoTep, path.dirname(tepCsdl), ...moi);
      }
      // Sao lưu (bước đầu của tệp cập nhật trên máy chủ): cùng câu báo đó, không tạo CSDL, không tạo bản sao lưu nào.
      const banTruoc = readdirSync(goc).sort();
      const sl = chayTep('scripts/sao-luu.ts', moiTruong(), '');
      expect([sl.ma, (sl.ra + sl.loi).trim()]).toEqual([1, CAU_PHUC_HOI_DO]);
      expect(readdirSync(goc).sort()).toEqual(banTruoc);
      sachSe(sl.ra + sl.loi, goc, khoTep, path.dirname(tepCsdl), ...moi);

      // Sau tất cả: vẫn không có tệp CSDL, mọi tệp quanh đó còn nguyên từng byte.
      expect(existsSync(tepCsdl)).toBe(false);
      expect(tepQuanh(tepCsdl)).toEqual(doDang);

      // Người hỗ trợ đổi tên tệp cũ về chỗ cũ và bỏ tệp tạm của lượt dở: hệ thống chạy lại, dữ liệu là dữ liệu trước lượt phục hồi.
      const thuMuc = path.dirname(tepCsdl);
      for (const t of tepCu) renameSync(path.join(thuMuc, t), path.join(thuMuc, t.replace(/\.truoc-phuc-hoi-\d{8}-\d{6}(-\d+)?$/, '')));
      for (const t of tepTam) rmSync(path.join(thuMuc, t));
      expect(dangPhucHoiDo(url())).toBe(false);
      const may2 = await batMayChuCon(moiTruong());
      dangChay.push(may2.con);
      try {
        expect(may2.daLen, may2.ra() + may2.loi()).toBe(true);
      } finally {
        expect(await may2.tat()).toBe(0);
      }
      const d2 = new Database(tepCsdl, { readonly: true });
      expect(d2.prepare("SELECT COUNT(*) FROM sqlite_master WHERE name = 'zz_dau_thu'").pluck().get()).toBe(1);
      d2.close();
    },
    240_000,
  );

  it.skipIf(!KHONG_PHAI_WINDOWS)(
    'lời "chạy lại lệnh phục hồi" là đúng: diệt hẳn tiến trình trước lần đổi tên đầu và ngay sau TỪNG lần đổi tên, chạy lại lệnh thì xong, mã 0, dữ liệu là của bản sao lưu, không sót tệp tạm, máy chủ lên',
    async () => {
      const coBang = (bang: string): boolean => {
        const d = new Database(tepCsdl, { readonly: true });
        try {
          return (d.prepare('SELECT COUNT(*) FROM sqlite_master WHERE name = ?').pluck().get(bang) as number) === 1;
        } finally {
          d.close();
        }
      };
      const diem: { diet: string; conCsdl: boolean; chot: boolean; tam: number }[] = [];
      for (const diet of ['truoc:1', ...Array.from({ length: 12 }, (_, i) => `sau:${i + 1}`)]) {
        // Dữ liệu "đang có" mang một bảng dấu: phục hồi xong thì bảng đó phải biến mất.
        const bang = `zz_dau_${diet.replace(':', '_')}`;
        const d = new Database(tepCsdl);
        d.exec(`CREATE TABLE ${bang} (x INTEGER)`);
        d.close();

        const l = batPhucHoi(0, diet);
        const kq = await l.xong;
        if (kq.tinHieu !== 'SIGKILL') {
          // Số lần đổi tên ít hơn điểm đang thử: lượt này chạy trọn. Hết điểm để thử.
          expect([diet, kq.ma, kq.tinHieu], l.ra()).toEqual([diet, 0, null]);
          expect(coBang(bang)).toBe(false);
          break;
        }
        const quanh = Object.keys(tepQuanh(tepCsdl));
        const conCsdl = existsSync(tepCsdl);
        diem.push({ diet, conCsdl, chot: dangPhucHoiDo(url()), tam: quanh.filter((t) => /\.phuc-hoi-[0-9a-f]{16}\.tam$/.test(t)).length });
        // Chốt chặn bật đúng khi và chỉ khi tệp CSDL không còn ở chỗ cũ.
        expect([diet, dangPhucHoiDo(url())]).toEqual([diet, !conCsdl]);

        // Chạy lại đúng lệnh phục hồi, không có gì chèn vào.
        const lai = batPhucHoi(0);
        const kqLai = await lai.xong;
        expect([diet, kqLai.ma, kqLai.tinHieu], lai.ra()).toEqual([diet, 0, null]);
        expect(lai.ra()).toContain('ĐÃ PHỤC HỒI bản chụp lúc');
        expect(lai.ra()).not.toContain('KHÔNG THÀNH CÔNG');
        sachSe(lai.ra(), goc, khoTep, path.dirname(tepCsdl));
        expect(existsSync(tepCsdl)).toBe(true);
        expect([diet, coBang(bang), coBang('zz_dau_thu'), soDong4321()]).toEqual([diet, false, false, 0]);
        expect(Object.keys(tepQuanh(tepCsdl)).filter((t) => /\.tam/.test(t))).toEqual([]);
        expect(dangPhucHoiDo(url())).toBe(false);
      }
      // Có đủ ba loại điểm: chưa thay gì (còn tệp tạm), đã đổi tên tệp cũ đi mà chưa có tệp mới (chốt bật), đã thay xong tệp CSDL.
      expect(diem.length, JSON.stringify(diem)).toBeGreaterThanOrEqual(3);
      expect(diem[0], JSON.stringify(diem)).toEqual({ diet: 'truoc:1', conCsdl: true, chot: false, tam: 1 });
      expect(diem.filter((x) => !x.conCsdl && x.chot && x.tam === 1).length, JSON.stringify(diem)).toBeGreaterThanOrEqual(1);
      expect(diem.at(-1), JSON.stringify(diem)).toMatchObject({ conCsdl: true, chot: false, tam: 0 });

      const may = await batMayChuCon(moiTruong());
      dangChay.push(may.con);
      try {
        expect(may.daLen, may.ra() + may.loi()).toBe(true);
      } finally {
        expect(await may.tat()).toBe(0);
      }
    },
    600_000,
  );
});

describe('Chốt chặn "phục hồi dở" chỉ bật khi thiếu tệp CSDL VÀ có đúng dấu vết của lệnh phục hồi', () => {
  const GIO = '20261231-101500';
  const thuMucRieng = (): string => {
    const p = thuMucMoi('chot');
    canDon.push(p);
    return p;
  };
  const dat = (thuMuc: string, ...ten: string[]): void => {
    for (const t of ten) writeFileSync(path.join(thuMuc, t), 'x');
  };
  const moiTruong = (tepCsdl: string): NodeJS.ProcessEnv =>
    moiTruongCon({ tepCsdl, thuMucTep: path.join(path.dirname(tepCsdl), 'tep'), thuMucSaoLuu: path.join(path.dirname(tepCsdl), 'sl') });

  it('câu báo phục hồi dở giữ đủ các ý bắt buộc: đừng cài đặt lại, đừng xóa tệp, chỗ để dữ liệu cũ, chạy lại lệnh phục hồi (cả hai cách chạy); không câu nào bảo chạy cài đặt', () => {
    const dong = CAU_PHUC_HOI_DO.split('\n');
    expect(dong.length).toBeGreaterThanOrEqual(3);
    expect(dong[0]).toContain('Có một lượt phục hồi đang dở');
    for (const y of ['ĐỪNG cài đặt lại', 'đừng xóa tệp nào', 'thư mục du-lieu', 'truoc-phuc-hoi-<giờ>', 'chạy lại lệnh phục hồi', 'chọn lại bản sao lưu', 'phuc-hoi.bat', 'lenh.sh phuc-hoi', 'gửi người hỗ trợ']) {
      expect(CAU_PHUC_HOI_DO, y).toContain(y);
    }
    // Lời dặn "đừng cài đặt lại" đứng trước cách xử lý; ngoài lời dặn đó không chỗ nào nhắc lệnh cài đặt.
    expect(CAU_PHUC_HOI_DO.indexOf('ĐỪNG cài đặt lại')).toBeLessThan(CAU_PHUC_HOI_DO.indexOf('chạy lại lệnh phục hồi'));
    expect(CAU_PHUC_HOI_DO).not.toMatch(/cai-dat|cai-may-chu|npm run|Chưa có cơ sở dữ liệu/);
    expect(CAU_PHUC_HOI_DO.split(/cài đặt/i).length - 1).toBe(1);
    // Chữ thường, không ký tự điều khiển, không dòng trống, không dòng nào dài quá ba dòng màn hình 80 cột.
    // eslint-disable-next-line no-control-regex
    expect(CAU_PHUC_HOI_DO).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/);
    for (const d of dong) {
      expect(d.trim()).toBe(d);
      expect(d.length).toBeGreaterThan(0);
      expect(d.length, d).toBeLessThanOrEqual(240);
    }
  });

  it('bảng trường hợp của dangPhucHoiDo: thư mục chưa có, thư mục rỗng, tệp không liên quan → sai; tệp cũ đã đổi tên hoặc tệp tạm của lệnh phục hồi → đúng', () => {
    const g = thuMucRieng();
    const u = `file:${path.join(g, 'nq04.db')}`;
    expect(dangPhucHoiDo(`file:${path.join(g, 'chua-co', 'nq04.db')}`)).toBe(false);
    expect(dangPhucHoiDo(u)).toBe(false);
    expect(dangPhucHoiDo('file::memory:')).toBe(false);
    // Chỗ của thư mục dữ liệu lại là một tệp thường: không ném lỗi (trước đây in cả đoạn lỗi kỹ thuật kèm đường dẫn).
    writeFileSync(path.join(g, 'la-tep'), 'x');
    expect(dangPhucHoiDo(`file:${path.join(g, 'la-tep', 'nq04.db')}`)).toBe(false);
    rmSync(path.join(g, 'la-tep'));

    // Tệp không phải dấu vết của lệnh phục hồi cho đúng tệp CSDL này.
    mkdirSync(path.join(g, 'tep'));
    mkdirSync(path.join(g, `truoc-phuc-hoi-${GIO}`));
    dat(g, 'nq04.db.dang-chay', 'nq04.db-journal', `khac.db.truoc-phuc-hoi-${GIO}`, `truoc-phuc-hoi-${GIO}.txt`, 'nq04.db.truoc-phuc-hoi-', tenTam('xyz'), tenTam('0123456789abcdef', '.cu'), `x-nq04.db.truoc-phuc-hoi-${GIO}`);
    expect(dangPhucHoiDo(u)).toBe(false);

    // Từng dấu vết thật, mỗi lần một tệp.
    for (const t of [`nq04.db.truoc-phuc-hoi-${GIO}`, `nq04.db-wal.truoc-phuc-hoi-${GIO}`, `nq04.db-shm.truoc-phuc-hoi-${GIO}`, `nq04.db.truoc-phuc-hoi-${GIO}-2`, tenTam('0123456789abcdef')]) {
      dat(g, t);
      expect(dangPhucHoiDo(u), t).toBe(true);
      rmSync(path.join(g, t));
      expect(dangPhucHoiDo(u), t).toBe(false);
    }
    // Tên tệp CSDL khác mặc định cũng được nhận ra theo đúng tên của nó.
    dat(g, `so-lieu.sqlite.truoc-phuc-hoi-${GIO}`);
    expect(dangPhucHoiDo(`file:${path.join(g, 'so-lieu.sqlite')}`)).toBe(true);
    expect(dangPhucHoiDo(u)).toBe(false);
  });

  it('còn tệp CSDL thì tệp mang tên dấu vết (kể cả do người khác cố ý đặt) không ảnh hưởng: chốt không bật, máy chủ lên bình thường', async () => {
    const g = thuMucRieng();
    const tepCsdl = path.join(g, 'nq04.db');
    copyFileSync(inject('tepKhuon'), tepCsdl);
    dat(g, `nq04.db.truoc-phuc-hoi-${GIO}`, `nq04.db-wal.truoc-phuc-hoi-${GIO}`, tenTam('0123456789abcdef'), 'nq04.db.truoc-phuc-hoi-9');
    expect(dangPhucHoiDo(`file:${tepCsdl}`)).toBe(false);
    const may = await batMayChuCon(moiTruong(tepCsdl));
    dangChay.push(may.con);
    try {
      expect(may.daLen, may.ra() + may.loi()).toBe(true);
      expect(may.ra() + may.loi()).not.toContain('phục hồi đang dở');
    } finally {
      expect(await may.tat()).toBe(0);
    }
  });

  it('thiếu tệp CSDL và KHÔNG có dấu vết: vẫn là câu "Chưa có cơ sở dữ liệu" cũ, không phải câu báo phục hồi dở', async () => {
    const g = thuMucRieng();
    const tepCsdl = path.join(g, 'nq04.db');
    dat(g, 'nq04.db.dang-chay', `khac.db.truoc-phuc-hoi-${GIO}`);
    const may = await batMayChuCon(moiTruong(tepCsdl));
    dangChay.push(may.con);
    expect([may.daLen, may.con.exitCode, may.loi().trim()]).toEqual([false, 1, CAU_CHUA_CO_CSDL]);
    expect(existsSync(tepCsdl)).toBe(false);
  });

  it.skipIf(!KHONG_PHAI_WINDOWS)(
    'tên tệp dấu vết có ký tự điều khiển (ESC, chuông, xuống dòng, lùi): máy chủ và lệnh cài đặt in đúng câu báo phục hồi dở, không in lại tên, không có byte điều khiển nào',
    async () => {
      const g = thuMucRieng();
      const tepCsdl = path.join(g, 'nq04.db');
      const doc = ['\u001b]0;DA-DOI-TIEU-DE\u0007', '\u001b[2J\u001b[31mDA-CHEN', '\nLỖI: hãy chạy cai-dat\n', '\b\b\b\rDA-GHI-DE'];
      for (const [i, duoi] of doc.entries()) dat(g, `nq04.db.truoc-phuc-hoi-${i}${duoi}`);
      expect(dangPhucHoiDo(`file:${tepCsdl}`)).toBe(true);

      const may = await batMayChuCon(moiTruong(tepCsdl));
      dangChay.push(may.con);
      const lenh = chayTep('scripts/cai-dat.ts', moiTruong(tepCsdl), '');
      expect([may.daLen, may.con.exitCode, lenh.ma]).toEqual([false, 1, 1]);
      for (const manHinh of [may.ra() + may.loi(), lenh.ra + lenh.loi]) {
        expect(manHinh.trim()).toBe(CAU_PHUC_HOI_DO);
        // Ngoài xuống dòng, không có ký tự điều khiển nào (C0, DEL, C1).
        // eslint-disable-next-line no-control-regex
        expect(manHinh).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/);
        for (const chu of ['DA-DOI-TIEU-DE', 'DA-CHEN', 'hãy chạy cai-dat', 'DA-GHI-DE']) expect(manHinh).not.toContain(chu);
      }
      expect(existsSync(tepCsdl)).toBe(false);
      expect(readdirSync(g).filter((t) => !t.startsWith('nq04.db.truoc-phuc-hoi-'))).toEqual([]);
    },
    120_000,
  );
});

describe('Quy tắc trong tệp lệnh (ghim nguyên văn: đổi là phải đo lại trên máy chủ thử)', () => {
  const doc = (tep: string): string => readFileSync(path.join(GOC, tep), 'utf8');
  const viTri = (ma: string, doan: string): number => {
    const i = ma.indexOf(doan);
    expect(i, doan).toBeGreaterThanOrEqual(0);
    return i;
  };

  it('package.json: lệnh phuc-hoi chạy bằng "node --import tsx", không qua lệnh tsx', () => {
    const lenh = (JSON.parse(doc('package.json')) as { scripts: Record<string, string> }).scripts;
    expect(lenh['phuc-hoi']).toBe('node --import tsx scripts/phuc-hoi.ts');
  });

  it('lenh.sh phuc-hoi: gọi node thẳng; kiểm chỗ của dấu và tạo dấu trước khi tắt phần mềm; chờ lệnh phục hồi kết thúc thật rồi mới đọc dấu; bật lại theo dấu, không theo danh sách mã thoát', () => {
    const ma = doc('scripts/may-chu/lenh.sh');
    // Chỉ xét dòng lệnh: dòng chú thích (có nhắc mã 130, 143 để giải thích) không tính.
    const phan = ma
      .slice(viTri(ma, 'doc_cau_hinh'))
      .split('\n')
      .filter((d) => !d.trim().startsWith('#'))
      .join('\n');
    expect(phan).toContain(`nhu_nq04 bash -c 'trap : INT TERM QUIT; node --import tsx scripts/phuc-hoi.ts "$@"; exit $?' phuc-hoi "$BAN" || ma=$?`);
    expect(phan).not.toMatch(/npm run[^\n]*phuc-hoi|(?<!--import )\btsx scripts\/phuc-hoi/);
    const thuTu = [
      // Chỗ của dấu đã có sẵn mà không phải tệp thường (thư mục, liên kết): dừng khi chưa tắt phần mềm, chưa đổi gì.
      'if [[ -e "$DICH/$DAU" || -L "$DICH/$DAU" ]] && [[ ! -f "$DICH/$DAU" || -L "$DICH/$DAU" ]]; then',
      'nhu_nq04 touch -- "$DAU"',
      'dung_dich_vu',
      'node --import tsx scripts/phuc-hoi.ts',
      'while con_phuc_hoi; do sleep 1; done',
      'if nhu_nq04 test -f "$DAU"; then chua_thay=1; fi',
      'nhu_nq04 rm -f -- "$DAU"',
      'if ((ma == 0 || chua_thay)); then',
      'exit "$ma"',
    ].map((d) => viTri(phan, d));
    expect(thuTu).toEqual([...thuTu].sort((a, c) => a - c));
    // Hai câu dừng sớm đều nói rõ là chưa đổi gì, chưa tắt phần mềm.
    const dungSom = phan.slice(0, viTri(phan, 'dung_dich_vu'));
    expect(dungSom.split('Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ."').length - 1).toBe(2);
    expect(dungSom).not.toMatch(/systemctl|rm -/);
    // Không còn phép xét riêng từng mã thoát (130, 129, 143) để quyết định bật lại.
    expect(phan).not.toMatch(/\b(129|130|143)\b/);
    expect(phan).toContain('CAU_TEP_CU="KHÔNG chạy cài đặt. Dữ liệu cũ, nếu đã đổi tên, nằm trong $DICH/du-lieu, tên có đuôi truoc-phuc-hoi-<giờ>."');
    expect(phan).toContain('CAU_HO_TRO="Vẫn không được thì chụp màn hình này và gửi người hỗ trợ."');
    const xuLy = /^CAU_XU_LY="([^"\n]*)"$/m.exec(phan)?.[1] ?? '';
    for (const y of ['Cách xử lý: chạy lại lệnh', '$DICH/scripts/may-chu/lenh.sh phuc-hoi', 'chọn lại bản sao lưu', 'sudo systemctl start nq04']) expect(xuLy, y).toContain(y);
    expect(xuLy).not.toMatch(/cai-dat|cai-may-chu|npm run/);
    // Máy không biết lượt phục hồi có bị cắt hay không thì không được đoán (đo ở máy chủ thử: phục hồi đã xong, cổng bị
    // chương trình khác chiếm, màn hình lại bảo "có thể đã bị cắt" và khuyên phục hồi lại).
    expect(ma).not.toContain('có thể đã bị cắt');

    // Lời "chạy lại lệnh phục hồi" chỉ in ở hai chỗ: nhánh "phần mềm ĐANG TẮT" và cụm "chưa có tệp cơ sở dữ liệu".
    expect(phan.split('bao "$CAU_XU_LY" >&2').length - 1).toBe(2);
    expect(phan.split('bao "$CAU_TEP_CU" >&2').length - 1).toBe(2);
    const nhanhTat = phan.slice(viTri(phan, 'nên phần mềm ĐANG TẮT. Đừng bật.'));
    for (const d of ['bao "$CAU_TEP_CU" >&2', 'bao "$CAU_XU_LY" >&2', 'bao "$CAU_HO_TRO" >&2']) expect(nhanhTat, d).toContain(d);
    expect(nhanhTat).not.toContain('journalctl');
    // Cụm "chưa có tệp cơ sở dữ liệu": chỉ khi lệnh phục hồi KHÔNG xong (mã khác 0) và không có tệp; tính trước khi mã bị đổi.
    expect(phan).toContain('thieu_csdl=0\nif ((ma != 0)) && [[ ! -e "$DICH/du-lieu/nq04.db" ]]; then thieu_csdl=1; fi');
    expect(viTri(phan, 'thieu_csdl=1; fi')).toBeLessThan(viTri(phan, 'if ((ma == 0)); then ma=1; fi'));
    const cumThieu = phan.slice(viTri(phan, 'in_thieu_csdl() {'), viTri(phan, 'if ((ma == 0 || chua_thay)); then'));
    for (const d of ['máy chưa có tệp cơ sở dữ liệu nên phần mềm không chạy được.', 'bao "$CAU_TEP_CU" >&2', 'bao "$CAU_XU_LY" >&2', 'bao "$CAU_HO_TRO" >&2']) expect(cumThieu, d).toContain(d);
    expect(cumThieu).not.toMatch(/journalctl|systemctl start "\$TEN_DICH_VU"/);

    // Nhánh "bật lại mà không lên": phục hồi đã xong (mã 0) hoặc chưa thay gì (còn dấu). Cả hai chỉ tới nhật ký của dịch vụ,
    // dặn KHÔNG cài đặt và KHÔNG cần phục hồi lại; không in lời "chạy lại lệnh phục hồi" (đè dữ liệu đang tốt bằng bản cũ hơn).
    const batKhongLen = phan.slice(viTri(phan, 'if may systemctl start "$TEN_DICH_VU" && cho_chay; then'), viTri(phan, 'if ((ma == 0)); then ma=1; fi'));
    const khongCsdl = batKhongLen.slice(viTri(batKhongLen, 'if ((thieu_csdl)); then'));
    const [nhanhThieu, nhanhCon] = [khongCsdl.slice(0, viTri(khongCsdl, 'else')), khongCsdl.slice(viTri(khongCsdl, 'else'))];
    expect(nhanhThieu.replace(/\s+/g, ' ').trim()).toBe('if ((thieu_csdl)); then in_thieu_csdl');
    for (const d of [
      'if ((ma == 0)); then bao "Phục hồi đã xong nhưng phần mềm CHƯA chạy lại." >&2',
      'else bao "Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại." >&2; fi',
      'bao "Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50" >&2',
      'bao "KHÔNG chạy cài đặt và KHÔNG cần phục hồi lại." >&2',
      'bao "Chụp màn hình này và kết quả của lệnh xem lý do, rồi gửi người hỗ trợ." >&2',
    ]) {
      expect(nhanhCon, d).toContain(d);
    }
    expect(nhanhCon).not.toMatch(/CAU_XU_LY|CAU_TEP_CU|lenh\.sh phuc-hoi/);
    // Lệnh xem nhật ký chỉ được gợi ý ở đúng một chỗ đó, không ở nhánh nào còn thiếu tệp cơ sở dữ liệu.
    expect(phan.split('journalctl').length - 1).toBe(1);
    // Phần mềm tắt từ trước: thiếu tệp cơ sở dữ liệu thì in cụm trên, không bảo "Bật bằng" (bật cũng không lên).
    const tatTuTruoc = phan.slice(viTri(phan, 'if ((ma == 0)); then ma=1; fi'), viTri(phan, 'nên phần mềm ĐANG TẮT. Đừng bật.'));
    expect(tatTuTruoc.replace(/\s+/g, ' ')).toContain('fi elif ((thieu_csdl)); then in_thieu_csdl else bao "Phần mềm đang tắt từ trước nên vẫn để tắt. Bật bằng: sudo systemctl start nq04" fi');
  });

  it('scripts/phuc-hoi.ts: không tự tạo dấu; bỏ qua lỗi của màn hình và đặt bộ bỏ qua tín hiệu TRƯỚC khi xóa dấu; xóa dấu đúng một chỗ, ngay trước khi thay', () => {
    const ma = doc('scripts/phuc-hoi.ts');
    expect(ma).not.toMatch(/writeFileSync|writeFile\(/);
    expect(ma.split('rmSync(dauChuaThay').length - 1).toBe(1);
    const thuTu = [
      'throw new LoiLenh(`Không gõ đúng ${CUM_TU_PHUC_HOI}. ${KHONG_DOI}`);',
      "for (const luong of [process.stdin, process.stdout, process.stderr]) luong.on('error', () => {});",
      'for (const tinHieu of tinHieuNgat) process.on(tinHieu, boQua);',
      'rmSync(dauChuaThay, { force: true });',
      'daBatDauThay = true;',
      'const kq = await phucHoi.thucHien(ten);',
    ].map((d) => viTri(ma, d));
    expect(thuTu).toEqual([...thuTu].sort((a, c) => a - c));
    expect(ma).toContain("const tinHieuNgat: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK'];");
    expect(ma).toContain("if (process.platform !== 'win32') tinHieuNgat.push('SIGQUIT');");
  });

  it('chốt chặn đứng TRƯỚC phép hỏi "chưa có CSDL" ở cả bốn nơi: máy chủ, các lệnh, bước cập nhật CSDL, lệnh sao lưu', () => {
    const mayChu = doc('src/api/server.ts');
    expect(viTri(mayChu, 'if (dangPhucHoiDo(env.DATABASE_URL)) await dungLai(CAU_PHUC_HOI_DO);')).toBeLessThan(viTri(mayChu, 'if (thieuTepCsdl(env.DATABASE_URL)) await dungLai(CAU_CHUA_CO_CSDL);'));
    const chung = doc('scripts/chung.ts');
    expect(viTri(chung, 'if (dangPhucHoiDo(env.DATABASE_URL)) throw new LoiLenh(CAU_PHUC_HOI_DO);')).toBeLessThan(viTri(chung, 'if (thieuTepCsdl(env.DATABASE_URL)) throw new LoiLenh(CAU_CHUA_CO_CSDL);'));
    const capNhat = doc('scripts/cap-nhat-csdl.ts');
    const than = capNhat.slice(viTri(capNhat, 'export async function capNhatCsdl('));
    expect(viTri(than, 'if (dangPhucHoiDo(env.DATABASE_URL)) throw new LoiLenh(CAU_PHUC_HOI_DO);')).toBeLessThan(viTri(than, 'const coTepTruoc = !thieuTepCsdl(env.DATABASE_URL);'));
    expect(viTri(than, 'if (dangPhucHoiDo(env.DATABASE_URL)) throw new LoiLenh(CAU_PHUC_HOI_DO);')).toBeLessThan(viTri(than, 'await docHoacBao()'));
    // Lệnh sao lưu: dừng với đúng cụm câu đó trước khi mở CSDL hay gọi dịch vụ sao lưu.
    const saoLuu = doc('scripts/sao-luu.ts');
    const chot = viTri(saoLuu, 'if (dangPhucHoiDo(env.DATABASE_URL)) {\n  console.error(CAU_PHUC_HOI_DO);\n  process.exit(1);\n}');
    for (const sau of ['thieuTepCsdl(env.DATABASE_URL)', 'layDb()', 'taoSaoLuuService(']) expect(chot, sau).toBeLessThan(viTri(saoLuu, sau));
  });
});

// Lượt soát cuối của đợt 7 (INFO-138). Tài liệu từng trích cụm câu này thiếu một dòng, viết "(giờ)" thay cho "<giờ>", và
// trích hai câu dừng sớm thiếu tiền tố. Câu báo lấy từ hằng của mã, không chép lại ở đây.
describe('Tài liệu trích đúng câu báo phục hồi dở và hai câu dừng sớm của lệnh phục hồi (INFO-138)', () => {
  const docTep = (t: string): string => readFileSync(path.join(GOC, t), 'utf8');
  const BON_DONG = CAU_PHUC_HOI_DO.split('\n');
  const HUONG_DAN_MAY_CHU = ['docs/dua-len-internet/A-may-chu-thue-mien-phi.md', 'docs/dua-len-internet/C-van-phong-tinh-uy.md'];

  it('hướng dẫn A và C: đủ bốn dòng của câu báo, nguyên văn, mỗi dòng trong một cặp dấu mã', () => {
    expect(BON_DONG).toHaveLength(4);
    for (const t of HUONG_DAN_MAY_CHU) {
      const van = docTep(t);
      for (const d of BON_DONG) expect([t, d, van.includes('`' + d + '`')]).toEqual([t, d, true]);
    }
  });

  it('bản hướng dẫn sao lưu, phục hồi (hiện trong ứng dụng): một ô bảng hiện nguyên văn cả bốn dòng, kể cả cụm <giờ> viết liền', () => {
    // Tệp hướng dẫn trong ứng dụng không được viết dấu nhọn mở kèm chữ (tests/dot6-giao-dien.test.ts), nên nguồn viết hai dấu
    // nhọn trong hai cặp dấu mã riêng. Phép thử so CHỮ HIỆN RA sau khi qua bộ hiển thị thật, không so chữ nguồn.
    const chuCua = (html: string): string =>
      html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
    const o: string[] = [];
    for (const k of tachKhoi(docTep('docs/huong-dan/sao-luu-phuc-hoi.md'))) {
      if (k.loai !== 'bang') continue;
      for (const hang of k.dong) for (const x of hang) o.push(chuCua(renderToStaticMarkup(createElement('td', null, trongDong(x)))));
    }
    expect(o.length).toBeGreaterThan(10);
    expect(o.filter((x) => BON_DONG.every((d) => x.includes(d)))).toHaveLength(1);
    expect(o.filter((x) => x.includes('truoc-phuc-hoi-<giờ>')).length).toBeGreaterThanOrEqual(2);
    expect(o.join('\n')).not.toMatch(/truoc-phuc-hoi-\(giờ\)/);
  });

  it('hai câu dừng sớm của lenh.sh phuc-hoi: A và C trích kèm tiền tố "LỖI: " như màn hình in, không còn chỗ nào trích thiếu', () => {
    // lenh.sh dùng hàm dung của cai-may-chu.sh; hàm đó in tiền tố. Thư mục cài trên máy chủ là /opt/nq04.
    expect(docTep('scripts/may-chu/cai-may-chu.sh')).toContain(`dung() { printf 'LỖI: %s\\n' "$*" >&2; exit 1; }`);
    const lenh = docTep('scripts/may-chu/lenh.sh');
    expect(lenh).toContain('source "$(dirname -- "${BASH_SOURCE[0]}")/cai-may-chu.sh"');
    const DUOI = ' nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ.';
    const HAI_CAU: [string, string][] = [
      ['dung "$DICH/$DAU đang có sẵn mà không phải tệp thường' + DUOI + '"', '/opt/nq04/du-lieu/.phuc-hoi-chua-thay đang có sẵn mà không phải tệp thường' + DUOI],
      ['dung "Không ghi được vào $DICH/du-lieu' + DUOI + '"', 'Không ghi được vào /opt/nq04/du-lieu' + DUOI],
    ];
    for (const [trongMa, trenManHinh] of HAI_CAU) {
      expect(lenh).toContain(trongMa);
      for (const t of HUONG_DAN_MAY_CHU) {
        const van = docTep(t);
        expect([t, trenManHinh, van.includes('`LỖI: ' + trenManHinh + '`')]).toEqual([t, trenManHinh, true]);
        expect([t, trenManHinh, van.includes('`' + trenManHinh + '`')]).toEqual([t, trenManHinh, false]);
      }
    }
  });
});
