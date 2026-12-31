// Đợt 7: tải tệp lên khi mở ra Internet (ARCHITECTURE.md mục 22.3 điểm 3 và 7, 22.10 điểm 4; INFO-31.2, INFO-31.3).
//
// Máy chủ HTTP thật trên cổng tự chọn và socket thô, để test tự quyết gửi byte nào, lúc nào:
//   1. Lượt tải đứng im 30 giây: máy chủ TRẢ LỜI câu "Đường truyền ngừng quá 30 giây..." rồi mới đóng; áp dụng cho cả
//      tuyến PDF lẫn tuyến Excel; đường truyền chậm nhưng còn chảy thì không bị ngắt. Chạy theo GIỜ THẬT (khoảng 45 giây).
//   2. Quá hạn 15 phút: trả lời câu "Tải tệp quá 15 phút chưa xong nên đã hủy..." rồi đóng (đồng hồ đo được đẩy tới).
//   3. Từ chối sớm (chưa đăng nhập, thiếu mã CSRF, không có quyền, sai kiểu tệp, khai quá 20 MB): trả lời kèm
//      Connection: close rồi đóng, không đọc hết thân; phần thân gửi tiếp không bao giờ được hiểu là một yêu cầu mới.
//   4. Sau mọi kiểu hỏng: không còn tệp tạm, không kẹt trạng thái "đang tải" (cùng tài khoản tải lại được ngay).
//   5. Tệp PDF bị xóa hoặc bị cách ly khỏi kho: người tải nhận câu rõ ràng, không lỗi 500; bản sao lưu ghi "thiếu tệp".
// Trần số lượt của cả hệ thống (TEP_TAI_CUNG_LUC) và "mỗi tài khoản một lượt" đã có ở tests/dot2-tep.test.ts.
// Mọi tệp nằm trong thư mục tạm NGOÀI kho mã.
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync, renameSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, inject, it, vi } from 'vitest';
import { KIEU_PDF, MB, datNgay, doi, idNhiemVu, khoiTaoDanhMuc, pdfCo, pdfMau, taiTep, veDongHoThat } from './helpers/dot-2';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { COOKIE, KIEU_XLSX, cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { choDen, moCong, ngu, tepChinhThuc, tepTam } from './helpers/tai-tho';
import type { MayChuThu } from './helpers/tai-tho';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;

const CAU_DUNG_GUI = 'Đường truyền ngừng quá 30 giây nên đã hủy lượt tải. Kiểm tra mạng rồi tải lại.';
const CAU_QUA_GIO = 'Tải tệp quá 15 phút chưa xong nên đã hủy. Kiểm tra mạng rồi tải lại.';
const CAU_DANG_TAI = 'Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp.';
const CAU_QUA_LON = 'Tệp vượt quá 20 MB.';
const CAU_KHONG_CON = 'Tệp không còn trong kho. Báo quản trị.';
const ENV_PHIEN = { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 };
// Máy chủ đọc bỏ thêm tối đa 2 giây rồi cắt hẳn (src/api/middleware/dong-som.ts); cho dư để máy chậm không báo sai.
const HAN_DONG_MS = 6_000;

// ---------- Socket thô ----------

interface PhanHoiTho {
  status: number;
  dau: Record<string, string>;
  than: string;
  loi: [number, string | undefined, string | undefined];
  lucMs: number;
}
interface Tho {
  o: net.Socket;
  gui(khoi: Buffer | string): Promise<void>;
  /** Phản hồi ĐẦU TIÊN trên kết nối (đủ thân theo Content-Length). */
  phanHoi: Promise<PhanHoiTho>;
  /** Lúc kết nối đóng, toàn bộ dữ liệu đã nhận và số dòng trạng thái HTTP có trong đó. */
  dong: Promise<{ lucMs: number; tatCa: string; soPhanHoi: number }>;
  daDong(): boolean;
  ngat(): void;
}
const dangMo: Tho[] = [];

/** Mở kết nối, gửi dòng yêu cầu và các tiêu đề rồi DỪNG. KHÔNG tự thêm "Connection: close": để xem máy chủ có tự đóng không. */
function moTho(cong: number, dongYeuCau: string, dau: string[]): Promise<Tho> {
  return new Promise((xong, hong) => {
    const o = net.connect(cong, '127.0.0.1');
    let nhan = Buffer.alloc(0);
    let daDong = false;
    let bao!: (p: PhanHoiTho) => void;
    const phanHoi = new Promise<PhanHoiTho>((r) => (bao = r));
    let daBao = false;
    const xet = (): void => {
      if (daBao) return;
      const chu = nhan.toString('latin1');
      const tach = chu.indexOf('\r\n\r\n');
      if (tach < 0) return;
      const dongDau = chu.slice(0, tach).split('\r\n');
      const tieuDe: Record<string, string> = {};
      for (const d of dongDau.slice(1)) tieuDe[d.slice(0, d.indexOf(':')).toLowerCase()] = d.slice(d.indexOf(':') + 1).trim();
      const dai = Number(tieuDe['content-length'] ?? 0);
      const than = nhan.subarray(tach + 4, tach + 4 + dai);
      if (than.length < dai) return;
      daBao = true;
      const chuThan = than.toString('utf8');
      let body: { error?: { code?: string; message?: string } } = {};
      try {
        body = JSON.parse(chuThan) as typeof body;
      } catch {
        // Thân không phải JSON.
      }
      const status = Number(/^HTTP\/1\.1 (\d{3})/.exec(dongDau[0]!)?.[1] ?? NaN);
      bao({ status, dau: tieuDe, than: chuThan, loi: [status, body.error?.code, body.error?.message], lucMs: Date.now() });
    };
    o.on('data', (d: Buffer) => {
      nhan = Buffer.concat([nhan, d]);
      xet();
    });
    const dong = new Promise<Awaited<Tho['dong']>>((r) =>
      o.on('close', () => {
        daDong = true;
        const tatCa = nhan.toString('latin1');
        r({ lucMs: Date.now(), tatCa, soPhanHoi: (tatCa.match(/HTTP\/1\.1 \d{3} /g) ?? []).length });
      }),
    );
    o.on('error', () => undefined);
    o.once('error', hong);
    o.once('connect', () => {
      o.write([dongYeuCau, `Host: 127.0.0.1:${cong}`, ...dau, '', ''].join('\r\n'), () => {
        const t: Tho = {
          o,
          gui: (khoi) => new Promise<void>((r) => (o.destroyed || o.writableEnded ? r() : o.write(khoi, () => r()))),
          phanHoi,
          dong,
          daDong: () => daDong,
          ngat: () => o.destroy(),
        };
        dangMo.push(t);
        xong(t);
      });
    });
  });
}
const phien = (k: Khach, coCsrf = true): string[] => [`Cookie: ${COOKIE}=${encodeURIComponent(k.token ?? '')}`, ...(coCsrf ? [`X-CSRF-Token: ${k.csrf ?? ''}`] : [])];
const pdf = (dai: number, ten = 'to-trinh-mau.pdf'): string[] => [`Content-Type: ${KIEU_PDF}`, `Content-Length: ${dai}`, `X-Ten-Tep: ${ten}`];
const trong = async <T>(p: Promise<T>, ms: number, ten: string): Promise<T> => {
  let hen!: NodeJS.Timeout;
  const het = new Promise<never>((_, hong) => (hen = setTimeout(() => hong(new Error(`Quá ${ms} ms chưa thấy: ${ten}`)), ms)));
  try {
    return await Promise.race([p, het]);
  } finally {
    clearTimeout(hen);
  }
};

// ---------- Dựng chung ----------

let bo: BoThu;
let dc: DanCu;
let may: MayChuThu;
let nv2: number;
let stt = 0;
const kho = (): string => bo.env.THU_MUC_TEP;
const urlTep = (): string => `/api/viec-cua-toi/${nv2}/minh-chung/tep`;
async function donViMoi(): Promise<{ k: Khach; tk: TaiKhoanThu }> {
  const n = ++stt;
  const tk = await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu Tải Tệp ${n}`, `dux_mautai${n}`);
  return { k: await vao(bo.app, tk.tenDangNhap, tk.matKhau), tk };
}

beforeAll(async () => {
  bo = await dungUngDung({ env: { ...ENV_PHIEN, THU_MUC_TEP: path.join(inject('thuMucTam'), `tep-dot7-${randomUUID()}`) } });
  datNgay('2026-06-15');
  dc = await dungDanCu(bo);
  await khoiTaoDanhMuc(bo);
  nv2 = await idNhiemVu(bo.db, 'CHUNG-02');
  may = await moCong(bo);
});
beforeEach(() => datNgay('2026-06-15'));
afterEach(async () => {
  for (const t of dangMo.splice(0)) t.ngat();
  veDongHoThat();
  await choDen(() => tepTam(kho()).length === 0, 'tệp tạm được dọn sau test');
});
afterAll(async () => {
  await may.dong();
  await bo.dong();
  rmSync(kho(), { recursive: true, force: true });
});

// ---------------------------------------------------------------------------------------------------------------------
// 1. Đứng im 30 giây
// ---------------------------------------------------------------------------------------------------------------------
describe('Lượt tải không nhận thêm dữ liệu trong 30 giây (giờ thật)', () => {
  it('tuyến PDF, tuyến Excel, lượt chưa gửi byte thân nào: đều được TRẢ LỜI 400 đúng câu kèm Connection: close rồi mới đóng; lượt chậm mà còn chảy thì xong bình thường; không còn tệp tạm, không kẹt "đang tải"', async () => {
    const [u1, u3, u4] = [await donViMoi(), await donViMoi(), await donViMoi()];
    const qt = await vao(bo.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
    const tep = pdfCo(3 * MB, 'dung-im');
    const truoc = { tep: await bo.db.tep.count(), nhatKy: await bo.db.nhatKy.count({ where: { hanhDong: 'tep.tai_len' } }), chinh: tepChinhThuc(kho()).length };

    // (a) PDF: gửi 1 MB trong 3 MB rồi im.
    const a = await moTho(may.cong, `POST ${urlTep()} HTTP/1.1`, [...phien(u1.k), ...pdf(tep.length)]);
    await a.gui(tep.subarray(0, MB));
    // (b) Excel danh sách đơn vị (quản trị): khai 1 MB, gửi 10 KB rồi im.
    const b = await moTho(may.cong, 'POST /api/quan-tri/nhap-danh-sach/xem-truoc HTTP/1.1', [...phien(qt), `Content-Type: ${KIEU_XLSX}`, `Content-Length: ${MB}`, 'X-Ten-Tep: danh-sach-mau.xlsx']);
    await b.gui(Buffer.alloc(10_000, 0x50));
    // (c) PDF: chỉ gửi tiêu đề, không byte thân nào.
    const c = await moTho(may.cong, `POST ${urlTep()} HTTP/1.1`, [...phien(u4.k), ...pdf(tep.length)]);
    const batDau = Date.now();
    await choDen(() => tepTam(kho()).length === 2, 'hai lượt PDF đang ghi tệp tạm');

    // Trong lúc (a) đứng im, cùng tài khoản đó không chen được lượt khác; tài khoản quản trị cũng vậy với tệp Excel.
    const chen = await taiTep(u1.k.banSao(), nv2, pdfMau('chen'));
    expect([chen.status, maLoi(chen), cauLoi(chen)]).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);
    const chenExcel = await qt.banSao().taiTepLen(Buffer.alloc(2_000, 0x50));
    expect([chenExcel.status, maLoi(chenExcel), cauLoi(chenExcel)]).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);

    // (d) Đường truyền chậm nhưng còn chảy: 100 KB đầu, rồi cứ 4 giây 2 KB trong 40 giây, rồi gửi nốt. Không được ngắt.
    const cham = pdfCo(200_000, 'cham-ma-chay');
    const d = await moTho(may.cong, `POST ${urlTep()} HTTP/1.1`, [...phien(u3.k), ...pdf(cham.length, 'cham.pdf')]);
    const guiCham = (async (): Promise<void> => {
      await d.gui(cham.subarray(0, 100_000));
      for (let i = 0; i < 10; i++) {
        await ngu(4_000);
        await d.gui(cham.subarray(100_000 + i * 2_000, 100_000 + (i + 1) * 2_000));
      }
      await d.gui(cham.subarray(120_000));
    })();

    for (const [ten, t] of [['PDF gửi dở', a], ['Excel gửi dở', b], ['PDF chưa gửi byte thân nào', c]] as const) {
      const p = await trong(t.phanHoi, 50_000, `phản hồi của lượt ${ten}`);
      expect(p.loi, ten).toEqual([400, 'FILE_INVALID', CAU_DUNG_GUI]);
      expect(p.dau.connection, ten).toBe('close');
      expect(p.dau['cache-control'], ten).toBe('no-store');
      // Không sớm hơn 30 giây (tính từ lúc gửi byte cuối), không muộn quá một nhịp kiểm.
      expect(p.lucMs - batDau, ten).toBeGreaterThanOrEqual(29_000);
      expect(p.lucMs - batDau, ten).toBeLessThan(45_000);
      const dg = await trong(t.dong, HAN_DONG_MS, `máy chủ đóng kết nối của lượt ${ten}`);
      expect(dg.soPhanHoi, ten).toBe(1);
    }
    await guiCham;
    const pd = await trong(d.phanHoi, 20_000, 'phản hồi của lượt chậm');
    expect(pd.status, pd.than).toBe(201);
    expect(pd.lucMs - batDau).toBeGreaterThan(38_000);

    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm của các lượt bị ngắt đã xóa');
    expect(await bo.db.tep.count()).toBe(truoc.tep + 1);
    expect(tepChinhThuc(kho()).length).toBe(truoc.chinh + 1);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'tep.tai_len' } })).toBe(truoc.nhatKy + 1);
    // Không kẹt "đang tải": ba tài khoản vừa bị ngắt tải lại được ngay.
    doi(await taiTep(u1.k, nv2, pdfMau('sau-dung-im-1')), 201);
    doi(await taiTep(u4.k, nv2, pdfMau('sau-dung-im-4')), 201);
    const lai = await qt.taiTepLen(Buffer.alloc(2_000, 0x50));
    expect([lai.status, cauLoi(lai)]).not.toEqual([429, CAU_DANG_TAI]);
  }, 120_000);
});

// ---------------------------------------------------------------------------------------------------------------------
// 2. Hạn 15 phút
// ---------------------------------------------------------------------------------------------------------------------
describe('Một lượt tải kéo dài quá 15 phút', () => {
  it('máy chủ TRẢ LỜI 400 đúng câu kèm Connection: close rồi mới đóng (không cắt ngang); tệp tạm bị xóa, không có dòng tệp, tài khoản tải lại được ngay', async () => {
    const { k, tk } = await donViMoi();
    const tep = pdfCo(3 * MB, 'qua-gio');
    const t = await moTho(may.cong, `POST ${urlTep()} HTTP/1.1`, [...phien(k), ...pdf(tep.length)]);
    await t.gui(tep.subarray(0, MB));
    await choDen(() => tepTam(kho()).length === 1, 'lượt tải đang ghi tệp tạm');
    // Còn trong hạn: 14 phút 50 giây sau vẫn nhận tiếp.
    const that = performance.now.bind(performance);
    const dongHo = vi.spyOn(performance, 'now');
    dongHo.mockImplementation(() => that() + 14 * 60_000 + 50_000);
    await t.gui(tep.subarray(MB, MB + 100_000));
    await ngu(400);
    expect(tepTam(kho())).toHaveLength(1);
    // Quá hạn: khối dữ liệu kế tiếp tới thì nhận câu báo.
    dongHo.mockImplementation(() => that() + 15 * 60_000 + 2_000);
    await t.gui(tep.subarray(MB + 100_000, MB + 200_000));
    const p = await trong(t.phanHoi, 10_000, 'phản hồi quá giờ');
    dongHo.mockRestore();
    expect(p.loi).toEqual([400, 'FILE_INVALID', CAU_QUA_GIO]);
    expect(p.dau.connection).toBe('close');
    expect((await trong(t.dong, HAN_DONG_MS, 'máy chủ đóng kết nối')).soPhanHoi).toBe(1);
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm bị xóa');
    expect(await bo.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
    doi(await taiTep(k, nv2, pdfMau('sau-qua-gio')), 201);
  }, 60_000);

  it('các mốc thời gian trong mã khớp nhau: hạn một lượt tải 15 phút, chốt hủy khi phía gửi treo hẳn 16 phút, máy chủ cho một yêu cầu tối đa 17 phút', () => {
    const dv = readFileSync(path.join(GOC, 'src', 'services', 'tep-service.ts'), 'utf8');
    const mc = readFileSync(path.join(GOC, 'src', 'api', 'server.ts'), 'utf8');
    const tl = readFileSync(path.join(GOC, 'src', 'api', 'middleware', 'upload.ts'), 'utf8');
    expect(dv).toContain('const THOI_GIAN_TOI_DA = 15 * PHUT;');
    expect(dv).toContain('setTimeout(() => luong.destroy(fileInvalid(QUA_GIO)), THOI_GIAN_TOI_DA + PHUT)');
    expect(dv).toContain(`const QUA_GIO = '${CAU_QUA_GIO}';`);
    expect(mc).toContain('server.requestTimeout = 17 * 60_000;');
    expect(tl).toContain('const IM_LANG_TOI_DA_MS = 30_000;');
    expect(tl).toContain(`const CAU_DUNG_GUI = '${CAU_DUNG_GUI}';`);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 3. Từ chối sớm
// ---------------------------------------------------------------------------------------------------------------------
describe('Yêu cầu có thân lớn bị từ chối TRƯỚC khi nhận hết thân', () => {
  const NAM_MB = 5 * MB;

  it('chưa đăng nhập, thiếu mã CSRF, không có quyền, sai kiểu tệp, khai quá 20 MB, tài khoản đang tải lượt khác: trả lời kèm Connection: close rồi đóng trong vài giây, không đọc hết thân, không byte nào xuống đĩa', async () => {
    const { k } = await donViMoi();
    const { k: kBan } = await donViMoi();
    const td = await vao(bo.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
    const truoc = { tep: await bo.db.tep.count(), chinh: tepChinhThuc(kho()).length };
    // Tài khoản kBan đang tải dở một tệp: lượt thứ hai của nó là một ca từ chối sớm.
    const dangDo = await moTho(may.cong, `POST ${urlTep()} HTTP/1.1`, [...phien(kBan), ...pdf(NAM_MB)]);
    await dangDo.gui(pdfCo(NAM_MB, 'do').subarray(0, 50_000));
    await choDen(() => tepTam(kho()).length === 1, 'lượt đang dở đã ghi tệp tạm');

    const ca: { ten: string; dong: string; dau: string[]; cho: [number, string, string] }[] = [
      { ten: 'chưa đăng nhập', dong: `POST ${urlTep()} HTTP/1.1`, dau: pdf(NAM_MB), cho: [401, 'UNAUTHENTICATED', 'Chưa đăng nhập hoặc phiên làm việc đã hết.'] },
      { ten: 'thiếu mã CSRF', dong: `POST ${urlTep()} HTTP/1.1`, dau: [...phien(k, false), ...pdf(NAM_MB)], cho: [403, 'CSRF_INVALID', 'Yêu cầu không hợp lệ. Tải lại trang rồi thử lại.'] },
      { ten: 'không có quyền (Phòng 2)', dong: `POST ${urlTep()} HTTP/1.1`, dau: [...phien(td), ...pdf(NAM_MB)], cho: [403, 'FORBIDDEN', 'Tài khoản không có quyền thực hiện thao tác này.'] },
      { ten: 'sai kiểu tệp', dong: `POST ${urlTep()} HTTP/1.1`, dau: [...phien(k), 'Content-Type: application/zip', `Content-Length: ${NAM_MB}`], cho: [400, 'FILE_INVALID', 'Chỉ nhận tệp PDF.'] },
      { ten: 'khai quá 20 MB', dong: `POST ${urlTep()} HTTP/1.1`, dau: [...phien(k), ...pdf(20 * MB + 1)], cho: [413, 'PAYLOAD_TOO_LARGE', CAU_QUA_LON] },
      { ten: 'tài khoản đang tải lượt khác', dong: `PUT /api/minh-chung/1/tep HTTP/1.1`, dau: [...phien(kBan), ...pdf(NAM_MB)], cho: [429, 'RATE_LIMITED', CAU_DANG_TAI] },
      { ten: 'lệnh JSON thân lớn, chưa đăng nhập', dong: 'PUT /api/bao-cao-quy/cua-toi/1 HTTP/1.1', dau: ['Content-Type: application/json', `Content-Length: ${NAM_MB}`], cho: [401, 'UNAUTHENTICATED', 'Chưa đăng nhập hoặc phiên làm việc đã hết.'] },
    ];
    for (const c of ca) {
      const t = await moTho(may.cong, c.dong, c.dau);
      const luc = Date.now();
      await t.gui(Buffer.alloc(1_000, 0x25)); // mới gửi 1.000 byte trong 5 MB đã khai
      const p = await trong(t.phanHoi, 5_000, `phản hồi ca ${c.ten}`);
      expect(p.loi, c.ten).toEqual(c.cho);
      expect(p.dau.connection, c.ten).toBe('close');
      expect(p.lucMs - luc, `${c.ten}: trả lời ngay, không chờ thân`).toBeLessThan(3_000);
      // Phần "thân" gửi tiếp có dạng một yêu cầu HTTP trọn vẹn: không được trả lời nó.
      await t.gui('GET /api/he-thong/trang-thai HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n');
      const dg = await trong(t.dong, HAN_DONG_MS, `máy chủ đóng kết nối ca ${c.ten}`);
      expect(dg.soPhanHoi, c.ten).toBe(1);
      expect(dg.tatCa, c.ten).not.toContain('coDuLieuMau');
    }
    // Lượt đang dở của kBan không bị các ca trên làm hỏng: gửi nốt thì xong.
    expect(tepTam(kho())).toHaveLength(1);
    await dangDo.gui(pdfCo(NAM_MB, 'do').subarray(50_000));
    expect((await trong(dangDo.phanHoi, 20_000, 'lượt đang dở xong')).status).toBe(201);
    expect(await bo.db.tep.count()).toBe(truoc.tep + 1);
    expect(tepChinhThuc(kho()).length).toBe(truoc.chinh + 1);
    // Không tài khoản nào bị kẹt "đang tải".
    doi(await taiTep(k, nv2, pdfMau('sau-tu-choi-som')), 201);
    doi(await taiTep(kBan, nv2, pdfMau('sau-tu-choi-som-2')), 201);
  }, 120_000);

  it('yêu cầu không có thân thì kết nối được giữ lại như thường (không gắn Connection: close bừa): hai lệnh GET nối tiếp trên một kết nối đều được trả lời', async () => {
    const t = await moTho(may.cong, 'GET /api/he-thong/trang-thai HTTP/1.1', []);
    const p = await trong(t.phanHoi, 5_000, 'phản hồi thứ nhất');
    expect(p.status).toBe(200);
    expect(p.dau.connection).not.toBe('close');
    await t.gui(`GET /api/auth/me HTTP/1.1\r\nHost: 127.0.0.1:${may.cong}\r\nConnection: close\r\n\r\n`);
    const dg = await trong(t.dong, 5_000, 'kết nối đóng sau lệnh thứ hai');
    expect(dg.soPhanHoi).toBe(2);
    expect(dg.tatCa).toContain('UNAUTHENTICATED');
  });

  it('gửi từng khối, không khai độ dài, vượt 20 MB giữa chừng: dừng ở byte thứ 20 MB + 1 với 413 kèm Connection: close, tệp tạm bị xóa, tải lại được ngay', async () => {
    const { k } = await donViMoi();
    const t = await moTho(may.cong, `POST ${urlTep()} HTTP/1.1`, [...phien(k), `Content-Type: ${KIEU_PDF}`, 'Transfer-Encoding: chunked', 'X-Ten-Tep: lon-dan.pdf']);
    const khoi = pdfCo(MB, 'tung-khoi');
    const dauKhoi = `${khoi.length.toString(16)}\r\n`;
    let daGui = 0;
    for (let i = 0; i < 24 && !t.daDong(); i++) {
      await t.gui(Buffer.concat([Buffer.from(dauKhoi), khoi, Buffer.from('\r\n')]));
      daGui += khoi.length;
      if (daGui > 20 * MB) break;
    }
    const p = await trong(t.phanHoi, 20_000, 'phản hồi 413');
    expect(p.loi).toEqual([413, 'PAYLOAD_TOO_LARGE', CAU_QUA_LON]);
    expect(p.dau.connection).toBe('close');
    expect((await trong(t.dong, HAN_DONG_MS, 'máy chủ đóng kết nối')).soPhanHoi).toBe(1);
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm bị xóa');
    doi(await taiTep(k, nv2, pdfMau('sau-413')), 201);
  }, 90_000);
});

// ---------------------------------------------------------------------------------------------------------------------
// 4. Cấu hình trần số lượt
// ---------------------------------------------------------------------------------------------------------------------
describe('TEP_TAI_CUNG_LUC: 1 đến 200, mặc định 20; ngoài khoảng thì máy chủ không khởi động', () => {
  const docEnv = (giaTri: string): { ma: number | null; ra: string; loi: string } => {
    const r = spawnSync(process.execPath, ['--import', TSX, '-e', "import('./src/models/env.ts').then((m) => console.log(String(m.env.TEP_TAI_CUNG_LUC)))"], {
      cwd: GOC,
      encoding: 'utf8',
      timeout: 60_000,
      env: { ...process.env, TEP_TAI_CUNG_LUC: giaTri },
    });
    return { ma: r.status, ra: (r.stdout ?? '').trim(), loi: r.stderr ?? '' };
  };
  it('không đặt: 20; đặt 1 và 200: nhận', () => {
    expect([docEnv('').ra, docEnv('1').ra, docEnv('200').ra]).toEqual(['20', '1', '200']);
  });
  for (const giaTri of ['0', '201', '-3', '2,5', 'nhieu']) {
    it(`đặt giá trị sai (${giaTri.length} ký tự, ca "${giaTri === 'nhieu' ? 'chữ' : giaTri}"): thoát mã 1, nêu tên biến`, () => {
      const r = docEnv(giaTri);
      expect(r.ma).toBe(1);
      expect(r.loi).toContain('- TEP_TAI_CUNG_LUC: ');
      expect(r.ra).toBe('');
    });
  }
});

// ---------------------------------------------------------------------------------------------------------------------
// 5. Tệp bị xóa hoặc cách ly khỏi kho
// ---------------------------------------------------------------------------------------------------------------------
describe('Tệp PDF bị phần mềm diệt vi-rút xóa hoặc cách ly khỏi kho (mục 22.3 điểm 7)', () => {
  it('tải về: 404 đúng câu "Tệp không còn trong kho. Báo quản trị." cho cả đơn vị lẫn Ban, không 500, không lộ đường dẫn; tệp khác vẫn tải được; bản sao lưu ghi đúng một tệp thiếu; đưa tệp về chỗ cũ thì tải lại được', async () => {
    const { k, tk } = await donViMoi();
    const td = await vao(bo.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
    const noiDung = pdfCo(40_000, 'se-bi-cach-ly');
    doi(await taiTep(k, nv2, noiDung, 'bi-cach-ly.pdf'), 201);
    doi(await taiTep(k, nv2, pdfMau('con-nguyen'), 'con-nguyen.pdf'), 201);
    const [mat, con] = await bo.db.tep.findMany({ where: { donViId: tk.donViId! }, orderBy: { id: 'asc' } });
    const noi = path.join(kho(), mat!.maLuu.slice(0, 2), `${mat!.maLuu}.pdf`);
    const cachLy = path.join(inject('thuMucTam'), `cach-ly-${randomUUID()}.bin`);
    renameSync(noi, cachLy);

    for (const [ten, ai] of [['đơn vị', k], ['Phòng 2', td]] as const) {
      const r = await ai.get(`/api/tep/${mat!.id}`);
      expect([r.status, maLoi(r), cauLoi(r)], ten).toEqual([404, 'NOT_FOUND', CAU_KHONG_CON]);
      expect(JSON.stringify(r.body), ten).not.toContain(kho());
      expect(JSON.stringify(r.body), ten).not.toContain(mat!.maLuu);
      expect(r.headers['content-disposition'], ten).toBeUndefined();
    }
    const ok = await k.get(`/api/tep/${con!.id}`, { nhiPhan: true });
    expect(ok.status).toBe(200);

    // Bản sao lưu: ghi rõ tệp thiếu (theo mã tệp), không dừng vì thiếu.
    const kq = await bo.saoLuu.chup({ lyDo: 'lenh' });
    expect(kq.tepThieu.map((x) => x.tepId)).toEqual([mat!.id]);
    expect(JSON.stringify(kq.tepThieu)).not.toContain(kho());

    renameSync(cachLy, noi);
    const lai = await k.get(`/api/tep/${mat!.id}`, { nhiPhan: true });
    expect(lai.status).toBe(200);
    expect(Buffer.compare(lai.body as Buffer, noiDung)).toBe(0);
  });
});
