// Đợt 2: kho tệp PDF (ARCHITECTURE.md mục 17.3.7, 17.7 điểm 3, 17.11 điểm 3; đặc tả mục 12, 13).
// Mọi tệp nằm trong thư mục tạm NGOÀI kho mã. Các ca "giữa chừng" dùng máy chủ HTTP thật trên cổng tự chọn và socket thô.
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import type { ViecChiTiet } from '@/core/kieu';
import { THU_MUC_GOC, namTrongThuMucCam, quyDoiThuMucTep } from '@/models/duong-dan';
import { lamSachTenGoc } from '@/services/tep-service';
import {
  KIEU_PDF,
  MB,
  datNgay,
  doi,
  ganTep,
  guiHoanThanh,
  idNhiemVu,
  khoiTaoDanhMuc,
  layViec,
  pdfCo,
  pdfMau,
  taiTep,
  themVanBan,
  veDongHoThat,
  xoaMinhChung,
} from './helpers/dot-2';
import { dungDanCu, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { COOKIE, cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CAU_KHONG_PHAI_PDF = 'Tệp này không phải PDF hợp lệ. Mở tệp rồi lưu hoặc in lại thành PDF, sau đó tải lên lại.';
const CAU_QUA_LON = 'Tệp vượt quá 20 MB.';
const CAU_DON_VI_DAY = 'Dung lượng tệp của đơn vị đã đầy. Xóa bớt tệp không cần hoặc báo Ban Nội chính.';
const CAU_KHO_DAY = 'Kho tệp của hệ thống đã đầy. Báo quản trị.';
const CAU_DANG_TAI = 'Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp.';
const CAU_NHIEU_LUOT = 'Hệ thống đang nhận nhiều tệp cùng lúc. Chờ ít phút rồi tải lại.';
const ENV_PHIEN = { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 };

const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];
const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
async function choDen(dieuKien: () => boolean | Promise<boolean>, ten: string, hanMs = 8000): Promise<void> {
  const het = Date.now() + hanMs;
  for (;;) {
    if (await dieuKien()) return;
    if (Date.now() > het) throw new Error(`Quá hạn chờ: ${ten}`);
    await ngu(20);
  }
}

/** Mọi tệp (không kể thư mục) dưới kho, đường dẫn tương đối dùng "/". */
function lietKe(goc: string): string[] {
  if (!existsSync(goc)) return [];
  return (readdirSync(goc, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[])
    .filter((d) => d.isFile())
    .map((d) => path.relative(goc, path.join(d.parentPath, d.name)).split(path.sep).join('/'))
    .sort();
}
const tepTam = (goc: string): string[] => lietKe(goc).filter((t) => t.startsWith('tam/'));
const sha256 = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
const khoRieng = (): string => path.join(inject('thuMucTam'), `tep-rieng-${randomUUID()}`);

// ---------- Máy chủ thật và socket thô ----------

interface MayChuThu {
  cong: number;
  dong(): Promise<void>;
}
function moCong(bo: BoThu): Promise<MayChuThu> {
  return new Promise((xong) => {
    const s = http.createServer(bo.app);
    s.listen(0, '127.0.0.1', () =>
      xong({
        cong: (s.address() as net.AddressInfo).port,
        dong: () =>
          new Promise<void>((r) => {
            s.closeAllConnections();
            s.close(() => r());
          }),
      }),
    );
  });
}

interface TaiTho {
  o: net.Socket;
  gui(khoi: Buffer | string): Promise<void>;
  ngat(): void;
  /** Phản hồi nhận được khi kết nối đóng; `status` là NaN nếu chưa có dòng trạng thái. */
  ket: Promise<{ status: number; than: string; body: { error?: { code?: string; message?: string }; data?: unknown } }>;
}
/** Mở một yêu cầu tải tệp, gửi xong phần header rồi DỪNG: test tự quyết gửi thân lúc nào, bao nhiêu. */
function moTaiTho(cong: number, k: Khach, phuongThuc: 'POST' | 'PUT', url: string, dau: Record<string, string>): Promise<TaiTho> {
  return new Promise((xong, hong) => {
    const o = net.connect(cong, '127.0.0.1');
    let nhan = Buffer.alloc(0);
    o.on('data', (d: Buffer) => (nhan = Buffer.concat([nhan, d])));
    const ket = new Promise<Awaited<TaiTho['ket']>>((r) =>
      o.on('close', () => {
        const chu = nhan.toString('utf8');
        const tach = chu.indexOf('\r\n\r\n');
        const than = tach < 0 ? '' : chu.slice(tach + 4);
        let body: Awaited<TaiTho['ket']>['body'] = {};
        try {
          body = JSON.parse(than) as typeof body;
        } catch {
          // Thân không phải JSON (kết nối bị ngắt).
        }
        r({ status: Number(/^HTTP\/1\.1 (\d{3})/.exec(chu)?.[1] ?? NaN), than, body });
      }),
    );
    o.on('error', () => undefined);
    o.once('error', hong);
    o.once('connect', () => {
      const dong = [
        `${phuongThuc} ${url} HTTP/1.1`,
        `Host: 127.0.0.1:${cong}`,
        `Cookie: ${COOKIE}=${encodeURIComponent(k.token ?? '')}`,
        `X-CSRF-Token: ${k.csrf ?? ''}`,
        `Content-Type: ${KIEU_PDF}`,
        'Connection: close',
        ...Object.entries(dau).map(([ten, v]) => `${ten}: ${v}`),
        '',
        '',
      ].join('\r\n');
      o.write(dong, () =>
        xong({
          o,
          gui: (khoi) => new Promise<void>((r) => (o.destroyed ? r() : o.write(khoi, () => r()))),
          ngat: () => o.destroy(),
          ket,
        }),
      );
    });
  });
}

let bo: BoThu;
let danCu: DanCu;
let a: Khach;
let b: Khach;
let td: Khach;
let ld: Khach;
let qt: Khach;
let nv2: number;
let nv3: number;
let soDonVi = 0;

async function donViMoi(boNao: BoThu = bo): Promise<{ k: Khach; tk: TaiKhoanThu }> {
  const n = ++soDonVi;
  const tk = await taoDonViCoTaiKhoan(boNao.db, `Xã Mẫu tệp ${n}`, `dux_tep${n}`);
  return { k: await vao(boNao.app, tk.tenDangNhap, tk.matKhau), tk };
}
const dongTep = (id: number) => bo.db.tep.findUnique({ where: { id } });
const duongDanTep = (goc: string, maLuu: string): string => path.join(goc, maLuu.slice(0, 2), `${maLuu}.pdf`);

beforeAll(async () => {
  bo = await dungUngDung({ env: ENV_PHIEN });
  datNgay('2026-06-15');
  danCu = await dungDanCu(bo);
  await khoiTaoDanhMuc(bo);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
  b = await vao(bo.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  nv2 = await idNhiemVu(bo.db, 'CHUNG-02');
  nv3 = await idNhiemVu(bo.db, 'CHUNG-03');
});
beforeEach(() => datNgay('2026-06-15'));
afterEach(() => veDongHoThat());
afterAll(async () => {
  veDongHoThat();
  await bo.dong();
});

describe('Nhận tệp PDF hợp lệ (mục 17.3.7)', () => {
  it('kho tệp của bộ test nằm NGOÀI kho mã; chưa tải gì thì chưa có thư mục', () => {
    expect(path.relative(THU_MUC_GOC, bo.env.THU_MUC_TEP).startsWith('..')).toBe(true);
    expect(bo.env.THU_MUC_TEP.startsWith(inject('thuMucTam'))).toBe(true);
    expect(lietKe(bo.env.THU_MUC_TEP)).toEqual([]);
  });

  it('tệp được lưu dưới tên ngẫu nhiên <2 ký tự>/<32 ký tự hex>.pdf, đúng từng byte; CSDL ghi kích thước, mã băm SHA-256, người tải, đơn vị', async () => {
    const { k, tk } = await donViMoi();
    const tep = pdfCo(4096, 'hop-le');
    const truoc = lietKe(bo.env.THU_MUC_TEP);
    const v = doi<ViecChiTiet>(await taiTep(k, nv2, tep, 'Kế hoạch số 15 (bản ký).pdf'), 201);
    const mc = v.minhChung[0]!;
    // Phản hồi chỉ có id, tên hiển thị, kích thước: không lộ tên lưu trên đĩa hay mã băm.
    expect(mc).toMatchObject({ loai: 'TEP', soVanBan: null, ngayVanBan: null, trichYeu: null, tep: { tenGoc: 'Kế hoạch số 15 (bản ký).pdf', kichThuoc: 4096 } });
    expect(Object.keys(mc.tep!).sort()).toEqual(['id', 'kichThuoc', 'tenGoc']);
    const d = (await dongTep(mc.tep!.id))!;
    expect(d).toMatchObject({ kichThuoc: 4096, bam: sha256(tep), tenGoc: 'Kế hoạch số 15 (bản ký).pdf', donViId: tk.donViId, taiLenBoiId: tk.id });
    expect(d.maLuu).toMatch(/^[0-9a-f]{32}$/);
    const moi = lietKe(bo.env.THU_MUC_TEP).filter((t) => !truoc.includes(t));
    expect(moi).toEqual([`${d.maLuu.slice(0, 2)}/${d.maLuu}.pdf`]);
    expect(readFileSync(duongDanTep(bo.env.THU_MUC_TEP, d.maLuu)).equals(tep)).toBe(true);
    // Tên trên đĩa không chứa gì của tên gốc: chỉ gồm chữ số hệ 16 và đuôi .pdf, nên không thể có chữ, dấu cách,
    // dấu ngoặc của tên gốc. (Không dò con số "15": chuỗi hex ngẫu nhiên có thể tình cờ chứa nó.)
    expect(moi[0]).toMatch(/^[0-9a-f]{2}\/[0-9a-f]{32}\.pdf$/);
    expect(moi[0]).not.toMatch(/k[eê]|ho[aạ]ch|s[oố]|b[aả]n|k[yý]|[\s()]/i);
    // Tên lưu cũng không suy ra được từ nội dung tệp hay từ tên gốc.
    const bamTen = (kieu: string): string => createHash(kieu).update('Kế hoạch số 15 (bản ký).pdf').digest('hex');
    for (const doan of [sha256(tep), createHash('md5').update(tep).digest('hex'), bamTen('sha256'), bamTen('md5')]) {
      expect(doan).not.toContain(d.maLuu);
      expect(d.maLuu).not.toContain(doan.slice(0, 16));
    }
    expect(tepTam(bo.env.THU_MUC_TEP)).toEqual([]);
    if (process.platform !== 'win32') expect(statSync(duongDanTep(bo.env.THU_MUC_TEP, d.maLuu)).mode & 0o777).toBe(0o600);
    // Nhật ký: một dòng tep.tai_len, không có tên tệp gốc.
    const nk = await bo.db.nhatKy.findMany({ where: { doiTuong: `tep:${d.id}` } });
    expect(nk.map((n) => [n.hanhDong, n.tenDangNhap, n.chiTiet])).toEqual([
      ['tep.tai_len', tk.tenDangNhap, { maDonVi: tk.donViId, kichThuoc: 4096, maBamTep: sha256(tep) }],
    ]);
    expect(JSON.stringify(nk)).not.toContain('Kế hoạch');
  });

  it('hai tệp giống hệt nhau vẫn là hai tệp riêng (không gộp theo mã băm); tên lưu không đoán được', async () => {
    const { k } = await donViMoi();
    const tep = pdfMau('giong-nhau');
    doi(await taiTep(k, nv2, tep), 201);
    const v = doi<ViecChiTiet>(await taiTep(k, nv2, tep), 201);
    const [t1, t2] = await Promise.all(v.minhChung.map((m) => dongTep(m.tep!.id)));
    expect(t1!.bam).toBe(t2!.bam);
    expect(t1!.maLuu).not.toBe(t2!.maLuu);
    expect(existsSync(duongDanTep(bo.env.THU_MUC_TEP, t1!.maLuu)) && existsSync(duongDanTep(bo.env.THU_MUC_TEP, t2!.maLuu))).toBe(true);
  });

  it('biên kích thước: đúng 100 byte được, 99 byte không; đúng 20 MB được, 20 MB + 1 byte → 413 đúng câu', async () => {
    const { k, tk } = await donViMoi();
    const nho = (n: number): Buffer => Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(n - 9 - 6, 0x20), Buffer.from('%%EOF\n')]);
    expect([nho(100).length, nho(99).length]).toEqual([100, 99]);
    doi(await taiTep(k, nv2, nho(100)), 201);
    expect(loi(await taiTep(k, nv2, nho(99)))).toEqual([400, 'FILE_INVALID', CAU_KHONG_PHAI_PDF]);
    const lon = pdfCo(20 * MB, 'lon');
    const v = doi<ViecChiTiet>(await taiTep(k, nv2, lon), 201);
    const d = (await dongTep(v.minhChung[1]!.tep!.id))!;
    expect([d.kichThuoc, d.bam]).toEqual([20 * MB, sha256(lon)]);
    expect(statSync(duongDanTep(bo.env.THU_MUC_TEP, d.maLuu)).size).toBe(20 * MB);
    const truoc = lietKe(bo.env.THU_MUC_TEP);
    expect(loi(await taiTep(k, nv2, pdfCo(20 * MB + 1, 'qua')))).toEqual([413, 'PAYLOAD_TOO_LARGE', CAU_QUA_LON]);
    expect(lietKe(bo.env.THU_MUC_TEP)).toEqual(truoc);
    expect(await bo.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(2);
    // Dọn tệp lớn để các test sau nhẹ.
    doi(await xoaMinhChung(k, v.minhChung[1]!.id));
    expect(existsSync(duongDanTep(bo.env.THU_MUC_TEP, d.maLuu))).toBe(false);
  });
});

describe('Từ chối tệp không phải PDF (mục 17.3.7: mở đầu %PDF-, có %%EOF trong 1.024 byte cuối)', () => {
  const dem = (n: number): Buffer => Buffer.alloc(n, 0x20);
  const DAU = Buffer.from('%PDF-1.7\n', 'latin1');
  const XAU: [string, Buffer][] = [
    ['thân rỗng', Buffer.alloc(0)],
    ['tệp .xlsx/.docx (zip)', Buffer.concat([Buffer.from('PK\u0003\u0004', 'latin1'), dem(500), Buffer.from('%%EOF\n')])],
    ['trang HTML', Buffer.from(`<!doctype html><html><script>alert(1)</script>${' '.repeat(300)}%%EOF</html>`)],
    ['ảnh GIF', Buffer.concat([Buffer.from('GIF89a'), dem(300), Buffer.from('%%EOF')])],
    ['tệp chạy (MZ)', Buffer.concat([Buffer.from('MZ'), dem(300), Buffer.from('%%EOF')])],
    ['có khoảng trắng trước %PDF-', Buffer.concat([Buffer.from(' '), DAU, dem(300), Buffer.from('%%EOF')])],
    ['có BOM trước %PDF-', Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), DAU, dem(300), Buffer.from('%%EOF')])],
    ['%pdf- viết thường', Buffer.concat([Buffer.from('%pdf-1.7\n'), dem(300), Buffer.from('%%EOF')])],
    ['%PDF đúng 4 ký tự đầu rồi khác', Buffer.concat([Buffer.from('%PDFx1.7\n'), dem(300), Buffer.from('%%EOF')])],
    ['có %PDF- nhưng THIẾU %%EOF (tệp bị cắt)', Buffer.concat([DAU, dem(5000)])],
    ['có %PDF- nhưng %EOF thiếu một dấu %', Buffer.concat([DAU, dem(300), Buffer.from('%EOF\n')])],
    ['%%EOF nằm ngoài 1.024 byte cuối', Buffer.concat([DAU, Buffer.from('%%EOF'), dem(1020)])],
    ['%%EOF chỉ ở đầu tệp dài', Buffer.concat([DAU, Buffer.from('%%EOF\n'), dem(100_000)])],
    ['%PDF- và %%EOF nhưng ngắn hơn 100 byte', Buffer.concat([DAU, dem(50), Buffer.from('%%EOF')])],
    ['chỉ có %PDF-', Buffer.from('%PDF-')],
  ];

  it.each(XAU)('%s → 400 FILE_INVALID đúng câu; không có dòng tệp, không có tệp trên đĩa, không tạo việc', async (_ten, tep) => {
    const { k, tk } = await donViMoi();
    const truoc = lietKe(bo.env.THU_MUC_TEP);
    expect(loi(await taiTep(k, nv2, tep))).toEqual([400, 'FILE_INVALID', CAU_KHONG_PHAI_PDF]);
    const coVanBan = doi<ViecChiTiet>(await themVanBan(k, nv3, { ngayVanBan: '2026-06-10' }), 201);
    expect(loi(await ganTep(k, coVanBan.minhChung[0]!.id, tep))).toEqual([400, 'FILE_INVALID', CAU_KHONG_PHAI_PDF]);
    expect(await bo.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
    expect(await bo.db.viecDonVi.count({ where: { donViId: tk.donViId!, nhiemVuId: nv2 } })).toBe(0);
    expect((await layViec(k, nv3)).minhChung[0]!.tep).toBeNull();
    expect(lietKe(bo.env.THU_MUC_TEP)).toEqual(truoc);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'tep.tai_len', tenDangNhap: tk.tenDangNhap } })).toBe(0);
  });

  it('biên của %%EOF: nằm trọn trong 1.024 byte cuối thì được, lệch ra một byte thì không', async () => {
    const { k } = await donViMoi();
    const voi = (sau: number): Buffer => Buffer.concat([DAU, dem(2000), Buffer.from('%%EOF'), dem(sau)]);
    doi(await taiTep(k, nv2, voi(1019)), 201);
    expect((await taiTep(k, nv2, voi(1020))).status).toBe(400);
    // %%EOF bị cắt đôi qua hai khối ghi vẫn nhận ra (kho tệp giữ lại 1.024 byte cuối qua các khối).
    doi(await taiTep(k, nv2, Buffer.concat([DAU, dem(70_000), Buffer.from('%%EOF\r\n')])), 201);
  });

  it('Content-Type khác application/pdf → 400 "Chỉ nhận tệp PDF." dù nội dung là PDF thật; không ghi gì', async () => {
    const { k, tk } = await donViMoi();
    const tep = pdfMau('kieu');
    const url = `/api/viec-cua-toi/${nv2}/minh-chung/tep`;
    for (const kieu of ['application/octet-stream', 'text/plain', 'application/json', 'multipart/form-data; boundary=x', 'application/x-pdf', 'application/pdfx', 'image/png', 'text/html']) {
      const res = await k.goi('POST', url, { tho: { kieu, noiDung: tep }, headers: { 'X-Ten-Tep': 'a.pdf' } });
      expect(loi(res), kieu).toEqual([400, 'FILE_INVALID', 'Chỉ nhận tệp PDF.']);
    }
    // JSON thật gửi vào tuyến nhận tệp: cũng không được đọc như lệnh.
    const res = await k.post(url, { loai: 'VAN_BAN_MAT' });
    expect(loi(res)).toEqual([400, 'FILE_INVALID', 'Chỉ nhận tệp PDF.']);
    expect(await bo.db.viecDonVi.count({ where: { donViId: tk.donViId! } })).toBe(0);
    // Viết hoa, có tham số: vẫn là application/pdf.
    doi(await k.goi('POST', url, { tho: { kieu: 'Application/PDF; charset=binary', noiDung: tep }, headers: { 'X-Ten-Tep': 'a.pdf' } }), 201);
  });

  it('tệp "đa dạng" (PDF hợp lệ có nhúng HTML, script): kho chỉ kiểm vỏ nên NHẬN, nhưng khi trả về không bao giờ chạy được trong trang', async () => {
    const { k } = await donViMoi();
    const doc = Buffer.concat([
      DAU,
      Buffer.from('<html><body><script>fetch("/api/auth/me").then(r=>r.text()).then(t=>document.title=t)</script><img src=x onerror=alert(1)></body></html>\n'),
      dem(200),
      Buffer.from('%%EOF\n'),
    ]);
    const v = doi<ViecChiTiet>(await taiTep(k, nv2, doc, 'trang.html'), 201);
    expect(v.minhChung[0]!.tep!.tenGoc).toBe('trang.html.pdf');
    const res = await k.get(`/api/tep/${v.minhChung[0]!.tep!.id}`, { nhiPhan: true });
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('application/pdf');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-disposition']).toMatch(/^attachment; /);
    expect(res.headers['content-security-policy']).toBe("sandbox; default-src 'none'");
    expect((res.body as Buffer).equals(doc)).toBe(true);
  });
});

describe('Tên tệp X-Ten-Tep: chỉ để hiển thị, không bao giờ thành đường dẫn (mục 17.3.7, 17.7 điểm 3)', () => {
  const BANG: [string, string][] = [
    ['../../../../etc/passwd', 'passwd.pdf'],
    ['..\\..\\Windows\\System32\\cmd.exe', 'cmd.exe.pdf'],
    ['/etc/cron.d/x.pdf', 'x.pdf'],
    ['C:\\Users\\mau\\Desktop\\bao cao.PDF', 'bao cao.pdf'],
    ['..', '...pdf'],
    ['', 'tep.pdf'],
    ['   .pdf', 'tep.pdf'],
    ['.htaccess', '.htaccess.pdf'],
    ['<script>alert(1)</script>.pdf', 'script.pdf'],
    ['"><img src=x onerror=alert(1)>.pdf', 'img src=x onerror=alert(1).pdf'],
    ['con:aux*?"<>|.pdf', 'conaux.pdf'],
    ['hoa-don\u202Efdp.exe', 'hoa-donfdp.exe.pdf'],
    ['a\u0000b\r\nSet-Cookie: x=1.pdf', 'abSet-Cookie x=1.pdf'],
    ['a\u200B\u200E\uFEFFb.pdf', 'ab.pdf'],
    ['100% xong; filename="x".pdf', '100% xong; filename=x.pdf'],
    ['Kê\u0301 hoa\u0323ch.pdf', 'Kế hoạch.pdf'],
    ['tệp.pdf.exe', 'tệp.pdf.exe.pdf'],
    [`${'d'.repeat(196)}.pdf`, `${'d'.repeat(146)}.pdf`],
  ];

  it('hàm làm sạch: bỏ đường dẫn, ký tự điều khiển, dấu đảo chiều chữ, ký tự cấm; luôn kết thúc bằng .pdf; tối đa 150 ký tự', () => {
    for (const [vao_, ra] of BANG) expect(lamSachTenGoc(vao_), JSON.stringify(vao_)).toBe(ra);
    for (const [vao_] of BANG) {
      const ten = lamSachTenGoc(vao_);
      expect(ten).not.toMatch(/[\\/\p{Cc}\p{Cf}:*?"<>|]/u);
      expect([...ten].length).toBeLessThanOrEqual(150);
      expect(ten.endsWith('.pdf')).toBe(true);
    }
  });

  it('qua API: tên lạ không đổi nơi lưu; tệp chỉ nằm ở <2 hex>/<32 hex>.pdf trong kho, không có tệp nào lọt ra ngoài kho', async () => {
    const { k, tk } = await donViMoi();
    const ngoai = path.dirname(bo.env.THU_MUC_TEP);
    const ngoaiTruoc = readdirSync(ngoai).sort();
    for (const [i, [ten, ra]] of BANG.slice(0, 9).entries()) {
      const v = doi<ViecChiTiet>(await taiTep(k, nv2, pdfMau(`ten-${i}`), ten), 201);
      expect(v.minhChung.at(-1)!.tep!.tenGoc, JSON.stringify(ten)).toBe(ra);
    }
    const cua = await bo.db.tep.findMany({ where: { donViId: tk.donViId! } });
    expect(cua).toHaveLength(9);
    for (const t of cua) expect(existsSync(duongDanTep(bo.env.THU_MUC_TEP, t.maLuu))).toBe(true);
    for (const t of lietKe(bo.env.THU_MUC_TEP)) expect(t).toMatch(/^[0-9a-f]{2}\/[0-9a-f]{32}\.pdf$/);
    expect(readdirSync(ngoai).sort()).toEqual(ngoaiTruoc);
    for (const ten of ['passwd', 'passwd.pdf', 'cmd.exe', 'x.pdf', '.htaccess']) expect(existsSync(path.join(ngoai, ten)), ten).toBe(false);
  });

  it('header sai mã hóa hoặc quá 200 ký tự → 400, không lưu gì; thiếu header thì tên là tep.pdf; header thô không mã hóa không gây lỗi máy chủ', async () => {
    const { k, tk } = await donViMoi();
    const url = `/api/viec-cua-toi/${nv2}/minh-chung/tep`;
    const gui = (ten: string | null) =>
      k.goi('POST', url, { tho: { kieu: KIEU_PDF, noiDung: pdfMau('hd') }, ...(ten === null ? {} : { headers: { 'X-Ten-Tep': ten } }) });
    for (const xau of ['%E0%A4%A', '%', '%zz.pdf', 'a%C3.pdf']) {
      expect(loi(await gui(xau)), xau).toEqual([400, 'VALIDATION_ERROR', 'Tên tệp gửi lên không đúng mã hóa.']);
    }
    expect(loi(await gui(encodeURIComponent('d'.repeat(201))))).toEqual([400, 'VALIDATION_ERROR', 'Tên tệp tối đa 200 ký tự.']);
    expect(await bo.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
    expect(tepTam(bo.env.THU_MUC_TEP)).toEqual([]);
    let v = doi<ViecChiTiet>(await gui(null), 201);
    expect(v.minhChung[0]!.tep!.tenGoc).toBe('tep.pdf');
    v = doi<ViecChiTiet>(await gui(encodeURIComponent('d'.repeat(200))), 201);
    expect([...v.minhChung[1]!.tep!.tenGoc].length).toBe(150);
    v = doi<ViecChiTiet>(await gui('ten tho; khong ma hoa.pdf'), 201);
    expect(v.minhChung[2]!.tep!.tenGoc).toBe('ten tho; khong ma hoa.pdf');
  });

  it('tải về: tên gốc chỉ nằm trong filename* đã mã hóa; tên trong dấu nháy luôn là tep-<id>.pdf nên không chèn được header', async () => {
    const { k } = await donViMoi();
    const ten = 'Báo cáo "quý I" (bản\'ký)*; filename=x.exe\r\nX-Chen: 1.pdf';
    const v = doi<ViecChiTiet>(await taiTep(k, nv2, pdfMau('cd'), ten), 201);
    const tep = v.minhChung[0]!.tep!;
    const res = await k.get(`/api/tep/${tep.id}`, { nhiPhan: true });
    const cd = res.headers['content-disposition'] as string;
    expect(cd).toBe(`attachment; filename="tep-${tep.id}.pdf"; filename*=UTF-8''${encodeURIComponent(tep.tenGoc).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`);
    // Phần sau filename*= chỉ gồm ký tự an toàn.
    expect(cd.split("filename*=UTF-8''")[1]).toMatch(/^[A-Za-z0-9\-._~%!]+$/);
    expect(res.headers['x-chen']).toBeUndefined();
  });
});

describe('Tải tệp về: header và phạm vi (mục 17.3.7, 17.7 điểm 1, 3)', () => {
  let tepA: { id: number; noiDung: Buffer };
  let mcA: number;
  beforeAll(async () => {
    datNgay('2026-06-15');
    const noiDung = pdfCo(3000, 'tai-ve');
    const v = doi<ViecChiTiet>(await taiTep(a, nv2, noiDung, 'kế hoạch A.pdf'), 201);
    tepA = { id: v.minhChung[0]!.tep!.id, noiDung };
    mcA = v.minhChung[0]!.id;
  });

  it('đơn vị chủ tệp, Phòng 2, Lãnh đạo: 200, đúng từng byte, đủ sáu header bắt buộc', async () => {
    for (const [ten, k] of [['đơn vị', a], ['thẩm định', td], ['lãnh đạo', ld]] as const) {
      const res = await k.get(`/api/tep/${tepA.id}`, { nhiPhan: true });
      expect(res.status, ten).toBe(200);
      expect((res.body as Buffer).equals(tepA.noiDung), ten).toBe(true);
      expect({
        kieu: res.headers['content-type'],
        dai: res.headers['content-length'],
        cd: res.headers['content-disposition'],
        nosniff: res.headers['x-content-type-options'],
        csp: res.headers['content-security-policy'],
        cache: res.headers['cache-control'],
      }).toEqual({
        kieu: 'application/pdf',
        dai: '3000',
        cd: `attachment; filename="tep-${tepA.id}.pdf"; filename*=UTF-8''${encodeURIComponent('kế hoạch A.pdf')}`,
        nosniff: 'nosniff',
        csp: "sandbox; default-src 'none'",
        cache: 'no-store',
      });
      expect(res.headers['set-cookie']).toBeUndefined();
    }
  });

  it('đơn vị KHÁC, Quản trị → 404 y hệt mã không tồn tại; tài khoản đơn vị không gắn đơn vị nào → 404; chưa đăng nhập → 401', async () => {
    // Tài khoản quyền Đơn vị nhưng không thuộc đơn vị nào (dữ liệu hỏng): không được coi là "cùng đơn vị" với tệp nào.
    const khongDonVi = await taoTaiKhoan(bo.db, { tenDangNhap: 'dux_khong_don_vi', quyen: 'DON_VI', donViId: null });
    const moCoi = await vao(bo.app, khongDonVi.tenDangNhap, khongDonVi.matKhau);
    expect((await moCoi.get(`/api/tep/${tepA.id}`)).status).toBe(404);
    const khongCo = await b.get('/api/tep/999999');
    expect(loi(khongCo)).toEqual([404, 'NOT_FOUND', 'Không tìm thấy tệp.']);
    for (const [ten, k] of [['đơn vị khác', b], ['quản trị', qt]] as const) {
      const res = await k.get(`/api/tep/${tepA.id}`);
      expect(res.status, ten).toBe(404);
      expect(res.body, ten).toEqual(khongCo.body);
      expect(res.headers['content-disposition'], ten).toBeUndefined();
      expect(res.headers['content-type'], ten).toMatch(/^application\/json/);
    }
    const la = await b.banSao().get(`/api/tep/${tepA.id}`, { cookie: false });
    expect(loi(la)[0]).toBe(401);
    expect((await b.get(`/api/tep/${tepA.id}`, { cookie: 'khong-phai-phien' })).status).toBe(401);
  });

  it('mã tệp lạ → 400 hoặc 404, không bao giờ 500, không bao giờ trả tệp', async () => {
    for (const id of ['0', '-1', '1.5', 'abc', '1e2', '0x10', ' 1', '1 ', `${tepA.id}%00`, `${tepA.id}.pdf`, '..%2F..%2Fetc%2Fpasswd', '%2e%2e', '99999999999999999999', `${tepA.id};1`, `${tepA.id}/../${tepA.id}`, '']) {
      const res = await a.get(`/api/tep/${id}`);
      if (id === `${tepA.id}/../${tepA.id}`) {
        // Supertest chuẩn hóa đường dẫn này thành /api/tep/<id>: vẫn là tệp của chính đơn vị.
        expect([200, 400, 404]).toContain(res.status);
        continue;
      }
      expect([400, 404], JSON.stringify(id)).toContain(res.status);
      expect(res.headers['content-type'], JSON.stringify(id)).not.toBe('application/pdf');
    }
    // Không có tuyến liệt kê tệp, không có tuyến tải theo tên lưu.
    const d = (await dongTep(tepA.id))!;
    for (const url of ['/api/tep', '/api/tep/', `/api/tep/${d.maLuu}`, `/api/tep/${d.maLuu}.pdf`, `/tep/${d.maLuu.slice(0, 2)}/${d.maLuu}.pdf`, `/du-lieu/tep/${d.maLuu.slice(0, 2)}/${d.maLuu}.pdf`, `/${d.maLuu.slice(0, 2)}/${d.maLuu}.pdf`]) {
      const res = await a.get(url);
      expect([400, 404], url).toContain(res.status);
    }
  });

  it('không có lệnh ghi nào trên /api/tep/:id; tải về không đổi dữ liệu, không ghi nhật ký', async () => {
    const nkTruoc = await bo.db.nhatKy.count();
    for (const pt of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      expect((await a.goi(pt, `/api/tep/${tepA.id}`, { body: {} })).status, pt).toBe(404);
      expect((await td.goi(pt, `/api/tep/${tepA.id}`, { body: {} })).status, pt).toBe(404);
    }
    await td.get(`/api/tep/${tepA.id}`, { nhiPhan: true });
    expect(await bo.db.nhatKy.count()).toBe(nkTruoc);
    expect(await dongTep(tepA.id)).not.toBeNull();
  });

  it('tệp mất trên đĩa (bị xóa tay): 404 "Tệp không còn trong kho. Báo quản trị.", không 500, không lộ đường dẫn', async () => {
    const { k } = await donViMoi();
    const v = doi<ViecChiTiet>(await taiTep(k, nv2, pdfMau('mat')), 201);
    const d = (await dongTep(v.minhChung[0]!.tep!.id))!;
    rmSync(duongDanTep(bo.env.THU_MUC_TEP, d.maLuu));
    const res = await k.get(`/api/tep/${d.id}`);
    expect(loi(res)).toEqual([404, 'NOT_FOUND', 'Tệp không còn trong kho. Báo quản trị.']);
    expect(res.text).not.toContain(d.maLuu);
    expect(res.text).not.toContain(bo.env.THU_MUC_TEP);
    // Đơn vị khác hỏi tệp đã mất: vẫn chỉ là "Không tìm thấy tệp." (không lộ là tệp từng có).
    expect(cauLoi(await b.get(`/api/tep/${d.id}`))).toBe('Không tìm thấy tệp.');
    // Xóa minh chứng có tệp đã mất trên đĩa vẫn chạy được.
    doi(await xoaMinhChung(k, v.minhChung[0]!.id));
    expect(await dongTep(d.id)).toBeNull();
  });

  it('đơn vị khác không gắn tệp vào, không xóa được minh chứng của đơn vị A; tệp gửi kèm không nằm lại', async () => {
    const coVanBan = doi<ViecChiTiet>(await themVanBan(a, nv3, { ngayVanBan: '2026-06-10' }), 201);
    const truoc = lietKe(bo.env.THU_MUC_TEP);
    expect(loi(await ganTep(b, coVanBan.minhChung[0]!.id, pdfMau('ke-gian')))).toEqual([404, 'NOT_FOUND', 'Không tìm thấy minh chứng này.']);
    expect(loi(await xoaMinhChung(b, mcA))).toEqual([404, 'NOT_FOUND', 'Không tìm thấy minh chứng này.']);
    expect((await ganTep(td, coVanBan.minhChung[0]!.id, pdfMau('p2'))).status).toBe(403);
    expect((await ganTep(qt, coVanBan.minhChung[0]!.id, pdfMau('qt'))).status).toBe(403);
    expect(lietKe(bo.env.THU_MUC_TEP)).toEqual(truoc);
    expect(await dongTep(tepA.id)).not.toBeNull();
    expect((await layViec(a, nv3)).minhChung[0]!.tep).toBeNull();
  });
});

describe('Lệnh tải tệp thân thô vẫn qua đủ các cổng: phiên, CSRF, quyền, đổi mật khẩu (mục 17.5, 17.7 điểm 4, 5)', () => {
  it('thiếu hoặc sai X-CSRF-Token → 403 CSRF_INVALID; chưa đăng nhập → 401; không phải đơn vị → 403; không byte nào xuống đĩa', async () => {
    const { k, tk } = await donViMoi();
    const coVanBan = doi<ViecChiTiet>(await themVanBan(k, nv3, { ngayVanBan: '2026-06-10' }), 201);
    const truoc = lietKe(bo.env.THU_MUC_TEP);
    const tep = pdfCo(200_000, 'csrf');
    const cacUrl: ['POST' | 'PUT', string][] = [
      ['POST', `/api/viec-cua-toi/${nv2}/minh-chung/tep`],
      ['PUT', `/api/minh-chung/${coVanBan.minhChung[0]!.id}/tep`],
    ];
    for (const [pt, url] of cacUrl) {
      const than = { tho: { kieu: KIEU_PDF, noiDung: tep }, headers: { 'X-Ten-Tep': 'a.pdf' } };
      for (const csrf of [false, '', 'sai', (k.csrf ?? '').slice(0, -1), b.csrf!] as const) {
        const res = await k.goi(pt, url, { ...than, csrf });
        expect([res.status, maLoi(res)], `${pt} ${JSON.stringify(csrf)}`).toEqual([403, 'CSRF_INVALID']);
      }
      // Nguồn khác (trang lạ gửi chéo): bị chặn dù token đúng.
      for (const nguon of ['https://ke-gian.example', 'null', 'http://127.0.0.1:1']) {
        const res = await k.goi(pt, url, { ...than, headers: { ...than.headers, Origin: nguon } });
        expect([res.status, maLoi(res)], `${pt} Origin ${nguon}`).toEqual([403, 'CSRF_INVALID']);
      }
      expect((await k.goi(pt, url, { ...than, cookie: false, csrf: k.csrf! })).status).toBe(401);
      for (const nguoi of [td, ld, qt]) expect((await nguoi.goi(pt, url, than)).status).toBe(403);
    }
    expect(lietKe(bo.env.THU_MUC_TEP)).toEqual(truoc);
    expect(await bo.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
  });

  it('tài khoản còn phải đổi mật khẩu: tải tệp lên và tải tệp về đều bị chặn 403 PASSWORD_CHANGE_REQUIRED', async () => {
    const tk = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu tệp phải đổi', 'dux_tep_phaidoi', { phaiDoiMatKhau: true });
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const truoc = lietKe(bo.env.THU_MUC_TEP);
    const res = await taiTep(k, nv2, pdfMau('phai-doi'));
    expect([res.status, maLoi(res)]).toEqual([403, 'PASSWORD_CHANGE_REQUIRED']);
    expect((await k.get('/api/tep/1')).status).toBe(403);
    expect(lietKe(bo.env.THU_MUC_TEP)).toEqual(truoc);
  });

  it('tài khoản bị khóa giữa chừng: phiên cũ không tải lên, không tải về được nữa', async () => {
    const { k, tk } = await donViMoi();
    const v = doi<ViecChiTiet>(await taiTep(k, nv2, pdfMau('khoa')), 201);
    await bo.db.taiKhoan.update({ where: { id: tk.id }, data: { biKhoa: true } });
    expect((await taiTep(k, nv2, pdfMau('khoa-2'))).status).toBe(401);
    expect((await k.get(`/api/tep/${v.minhChung[0]!.tep!.id}`)).status).toBe(401);
    expect(await bo.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(1);
  });
});

describe('Hạn mức dung lượng → 507 (mục 17.3.7)', () => {
  it('hạn mức mỗi đơn vị (TEP_MOI_DON_VI_MB): vượt thì 507 đúng câu, tệp không nằm lại; đơn vị khác không bị ảnh hưởng; xóa bớt thì tải lại được', async () => {
    const rieng = await dungUngDung({ env: { ...ENV_PHIEN, TEP_MOI_DON_VI_MB: 1, THU_MUC_TEP: khoRieng() } });
    try {
      await khoiTaoDanhMuc(rieng);
      const id = await idNhiemVu(rieng.db, 'CHUNG-02');
      const { k, tk } = await donViMoi(rieng);
      const { k: kKhac } = await donViMoi(rieng);
      const v1 = doi<ViecChiTiet>(await taiTep(k, id, pdfCo(600_000, 'm1')), 201);
      const truoc = lietKe(rieng.env.THU_MUC_TEP);
      // 600.000 + 600.000 > 1 MB.
      const res = await taiTep(k, id, pdfCo(600_000, 'm2'));
      expect(loi(res)).toEqual([507, 'STORAGE_FULL', CAU_DON_VI_DAY]);
      expect(lietKe(rieng.env.THU_MUC_TEP)).toEqual(truoc);
      expect(await rieng.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(1);
      // Vừa khít hạn mức: 600.000 + 448.576 = 1.048.576 byte thì được; thêm 200 byte nữa thì không.
      doi(await taiTep(k, id, pdfCo(448_576, 'm3')), 201);
      expect(loi(await taiTep(k, id, pdfCo(200, 'm4')))).toEqual([507, 'STORAGE_FULL', CAU_DON_VI_DAY]);
      // Đơn vị khác vẫn tải được.
      doi(await taiTep(kKhac, id, pdfCo(600_000, 'khac')), 201);
      // Xóa tệp đầu thì có chỗ.
      doi(await xoaMinhChung(k, v1.minhChung[0]!.id));
      doi(await taiTep(k, id, pdfCo(500_000, 'm5')), 201);
      expect(tepTam(rieng.env.THU_MUC_TEP)).toEqual([]);
    } finally {
      await rieng.dong();
      rmSync(rieng.env.THU_MUC_TEP, { recursive: true, force: true });
    }
  });

  it('hạn mức mỗi đơn vị khi KHÔNG có Content-Length (gửi từng khối): vẫn đếm byte thật và từ chối, tệp bị xóa', async () => {
    const rieng = await dungUngDung({ env: { ...ENV_PHIEN, TEP_MOI_DON_VI_MB: 1, THU_MUC_TEP: khoRieng() } });
    const may = await moCong(rieng);
    try {
      await khoiTaoDanhMuc(rieng);
      const id = await idNhiemVu(rieng.db, 'CHUNG-02');
      const { k, tk } = await donViMoi(rieng);
      const tep = pdfCo(1_200_000, 'khoi');
      const t = await moTaiTho(may.cong, k, 'POST', `/api/viec-cua-toi/${id}/minh-chung/tep`, { 'Transfer-Encoding': 'chunked', 'X-Ten-Tep': 'khoi.pdf' });
      for (let i = 0; i < tep.length; i += 100_000) {
        const khoi = tep.subarray(i, i + 100_000);
        await t.gui(Buffer.concat([Buffer.from(`${khoi.length.toString(16)}\r\n`), khoi, Buffer.from('\r\n')]));
      }
      await t.gui('0\r\n\r\n');
      const ket = await t.ket;
      expect([ket.status, ket.body.error?.code, ket.body.error?.message]).toEqual([507, 'STORAGE_FULL', CAU_DON_VI_DAY]);
      expect(lietKe(rieng.env.THU_MUC_TEP)).toEqual([]);
      expect(await rieng.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
    } finally {
      await may.dong();
      await rieng.dong();
      rmSync(rieng.env.THU_MUC_TEP, { recursive: true, force: true });
    }
  });

  it('hạn mức toàn hệ thống (TEP_TONG_GB): tổng của mọi đơn vị vượt thì 507 "Kho tệp của hệ thống đã đầy. Báo quản trị."', async () => {
    // 0,001 GB = 1.073.741 byte: đặt thẳng vào cấu hình của ứng dụng thử để không phải ghi hàng GB.
    const rieng = await dungUngDung({ env: { ...ENV_PHIEN, TEP_TONG_GB: 0.001, THU_MUC_TEP: khoRieng() } });
    try {
      await khoiTaoDanhMuc(rieng);
      const id = await idNhiemVu(rieng.db, 'CHUNG-02');
      const { k: k1 } = await donViMoi(rieng);
      const { k: k2, tk: tk2 } = await donViMoi(rieng);
      doi(await taiTep(k1, id, pdfCo(600_000, 't1')), 201);
      const truoc = lietKe(rieng.env.THU_MUC_TEP);
      expect(loi(await taiTep(k2, id, pdfCo(600_000, 't2')))).toEqual([507, 'STORAGE_FULL', CAU_KHO_DAY]);
      expect(lietKe(rieng.env.THU_MUC_TEP)).toEqual(truoc);
      expect(await rieng.db.tep.count({ where: { donViId: tk2.donViId! } })).toBe(0);
      doi(await taiTep(k2, id, pdfCo(400_000, 't3')), 201);
    } finally {
      await rieng.dong();
      rmSync(rieng.env.THU_MUC_TEP, { recursive: true, force: true });
    }
  });
});

describe('Tải lên giữa chừng và đồng thời (mục 17.3.7, 17.7 điểm 3) — máy chủ HTTP thật, socket thô', () => {
  let rieng: BoThu;
  let may: MayChuThu;
  let id2: number;
  const dangMo: TaiTho[] = [];
  const mo = async (k: Khach, url: string, dau: Record<string, string>, pt: 'POST' | 'PUT' = 'POST'): Promise<TaiTho> => {
    const t = await moTaiTho(may.cong, k, pt, url, dau);
    dangMo.push(t);
    return t;
  };
  const urlTep = (): string => `/api/viec-cua-toi/${id2}/minh-chung/tep`;
  const kho = (): string => rieng.env.THU_MUC_TEP;

  beforeAll(async () => {
    rieng = await dungUngDung({ env: { ...ENV_PHIEN, THU_MUC_TEP: khoRieng() } });
    datNgay('2026-06-15');
    await khoiTaoDanhMuc(rieng);
    id2 = await idNhiemVu(rieng.db, 'CHUNG-02');
    may = await moCong(rieng);
  });
  afterEach(async () => {
    for (const t of dangMo.splice(0)) t.ngat();
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm được dọn sau test');
  });
  afterAll(async () => {
    await may.dong();
    await rieng.dong();
    rmSync(kho(), { recursive: true, force: true });
  });

  it('ngắt kết nối giữa chừng: tệp tạm bị xóa, không có dòng tệp, không tạo việc, chỗ tải được trả lại ngay', async () => {
    const { k, tk } = await donViMoi(rieng);
    const tep = pdfCo(3 * MB, 'ngat');
    const t = await mo(k, urlTep(), { 'Content-Length': String(tep.length), 'X-Ten-Tep': 'ngat.pdf' });
    await t.gui(tep.subarray(0, MB));
    await choDen(() => tepTam(kho()).length === 1, 'tệp tạm xuất hiện');
    // Tệp tạm nằm trong <kho>/tam, tên ngẫu nhiên đuôi .tai, chưa có tệp chính thức nào.
    expect(tepTam(kho())[0]).toMatch(/^tam\/[0-9a-f]{32}\.tai$/);
    expect(lietKe(kho()).filter((x) => x.endsWith('.pdf'))).toEqual([]);
    t.ngat();
    const ket = await t.ket;
    expect(ket.status).toBeNaN();
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm bị xóa sau khi ngắt');
    expect(lietKe(kho())).toEqual([]);
    expect(await rieng.db.tep.count()).toBe(0);
    expect(await rieng.db.viecDonVi.count({ where: { donViId: tk.donViId! } })).toBe(0);
    expect(await rieng.db.nhatKy.count({ where: { hanhDong: 'tep.tai_len' } })).toBe(0);
    // Chỗ tải của tài khoản đã được trả: tải lại được ngay.
    doi(await taiTep(k, id2, pdfMau('sau-ngat')), 201);
  });

  it('gửi thiếu byte so với Content-Length rồi đóng: không được coi là tệp xong dù phần đã gửi là một PDF trọn vẹn', async () => {
    const { k, tk } = await donViMoi(rieng);
    const tep = pdfCo(50_000, 'thieu');
    const truoc = lietKe(kho());
    const t = await mo(k, urlTep(), { 'Content-Length': String(tep.length + 10_000), 'X-Ten-Tep': 'thieu.pdf' });
    await t.gui(tep);
    await choDen(() => tepTam(kho()).length === 1, 'tệp tạm xuất hiện');
    t.o.end();
    await t.ket;
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm bị xóa');
    expect(await rieng.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
    expect(lietKe(kho())).toEqual(truoc);
  });

  it('một tài khoản chỉ tải MỘT tệp một lúc: lượt thứ hai (kể cả gắn tệp vào văn bản) → 429 đúng câu; lượt đầu vẫn xong bình thường', async () => {
    const { k, tk } = await donViMoi(rieng);
    const id3 = await idNhiemVu(rieng.db, 'CHUNG-03');
    const coVanBan = doi<ViecChiTiet>(await themVanBan(k, id3, { ngayVanBan: '2026-06-10' }), 201);
    const tep = pdfCo(2 * MB, 'cham');
    const t = await mo(k, urlTep(), { 'Content-Length': String(tep.length), 'X-Ten-Tep': 'cham.pdf' });
    await t.gui(tep.subarray(0, MB));
    await choDen(() => tepTam(kho()).length === 1, 'lượt một đang ghi');
    expect(loi(await taiTep(k.banSao(), id2, pdfMau('chen')))).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);
    expect(loi(await ganTep(k.banSao(), coVanBan.minhChung[0]!.id, pdfMau('chen-2')))).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);
    // Phiên đăng nhập khác của CÙNG tài khoản cũng tính là cùng tài khoản.
    const phienKhac = await vao(rieng.app, tk.tenDangNhap, tk.matKhau);
    expect(loi(await taiTep(phienKhac, id2, pdfMau('chen-3')))).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);
    expect(tepTam(kho())).toHaveLength(1);
    await t.gui(tep.subarray(MB));
    const ket = await t.ket;
    expect(ket.status).toBe(201);
    const cua = await rieng.db.tep.findMany({ where: { donViId: tk.donViId! } });
    expect(cua.map((x) => [x.kichThuoc, x.bam])).toEqual([[2 * MB, sha256(tep)]]);
    // Xong rồi thì tải tiếp được.
    doi(await taiTep(k, id2, pdfMau('tiep')), 201);
  });

  // Đợt 7 (ARCHITECTURE.md mục 22.3 điểm 3, 22.10 điểm 4 và 8): trần của cả hệ thống nay cấu hình được (TEP_TAI_CUNG_LUC,
  // mặc định 20, trước là hằng 4). Ca "bốn tệp" dựng ứng dụng riêng với TEP_TAI_CUNG_LUC: 4; ca sau thử đúng mặc định.
  it('TEP_TAI_CUNG_LUC=4: cả hệ thống nhận tối đa BỐN tệp một lúc: tài khoản thứ năm → 429 đúng câu; một lượt ngắt thì có chỗ ngay', async () => {
    const bon = await dungUngDung({ env: { ...ENV_PHIEN, TEP_TAI_CUNG_LUC: 4, THU_MUC_TEP: khoRieng() } });
    const khoBon = bon.env.THU_MUC_TEP;
    await khoiTaoDanhMuc(bon);
    const idBon = await idNhiemVu(bon.db, 'CHUNG-02');
    const mayBon = await moCong(bon);
    const urlBon = `/api/viec-cua-toi/${idBon}/minh-chung/tep`;
    const luot: TaiTho[] = [];
    try {
      const nguoi: Khach[] = [];
      for (let i = 0; i < 5; i++) nguoi.push((await donViMoi(bon)).k);
      const tep = pdfCo(MB, 'bon');
      for (let i = 0; i < 4; i++) {
        const t = await moTaiTho(mayBon.cong, nguoi[i]!, 'POST', urlBon, { 'Content-Length': String(tep.length), 'X-Ten-Tep': `bon-${i}.pdf` });
        luot.push(t);
        await t.gui(tep.subarray(0, 300_000));
      }
      await choDen(() => tepTam(khoBon).length === 4, 'bốn lượt đang ghi');
      expect(loi(await taiTep(nguoi[4]!, idBon, pdfMau('nam')))).toEqual([429, 'RATE_LIMITED', CAU_NHIEU_LUOT]);
      luot[0]!.ngat();
      await choDen(() => tepTam(khoBon).length === 3, 'lượt bị ngắt được dọn');
      doi(await taiTep(nguoi[4]!, idBon, pdfMau('nam')), 201);
      for (const t of luot.slice(1)) await t.gui(tep.subarray(300_000));
      expect((await Promise.all(luot.slice(1).map((t) => t.ket))).map((r) => r.status)).toEqual([201, 201, 201]);
      expect(tepTam(khoBon)).toEqual([]);
    } finally {
      for (const t of luot) t.ngat();
      await mayBon.dong();
      await bon.dong();
      rmSync(khoBon, { recursive: true, force: true });
    }
  });

  it('mặc định (không đặt TEP_TAI_CUNG_LUC): cả hệ thống nhận HAI MƯƠI tệp một lúc; tài khoản thứ 21 → 429 đúng câu; một lượt xong thì có chỗ ngay; không sót tệp tạm', async () => {
    // Ứng dụng của khối này dựng từ cấu hình mặc định của mã (tests/setup/moi-truong.ts để trống biến này).
    expect(rieng.env.TEP_TAI_CUNG_LUC).toBe(20);
    const nguoi: Khach[] = [];
    for (let i = 0; i < 21; i++) nguoi.push((await donViMoi(rieng)).k);
    const tep = pdfCo(200_000, 'hai-muoi');
    const luot: TaiTho[] = [];
    for (let i = 0; i < 20; i++) {
      const t = await mo(nguoi[i]!, urlTep(), { 'Content-Length': String(tep.length), 'X-Ten-Tep': `hm-${i}.pdf` });
      await t.gui(tep.subarray(0, 50_000));
      luot.push(t);
    }
    await choDen(() => tepTam(kho()).length === 20, 'hai mươi lượt đang ghi');
    expect(loi(await taiTep(nguoi[20]!, id2, pdfMau('hai-mot')))).toEqual([429, 'RATE_LIMITED', CAU_NHIEU_LUOT]);
    // Lượt bị từ chối không để lại tệp tạm thứ 21.
    expect(tepTam(kho())).toHaveLength(20);
    await luot[0]!.gui(tep.subarray(50_000));
    expect((await luot[0]!.ket).status).toBe(201);
    doi(await taiTep(nguoi[20]!, id2, pdfMau('hai-mot')), 201);
    for (const t of luot.slice(1)) await t.gui(tep.subarray(50_000));
    expect((await Promise.all(luot.slice(1).map((t) => t.ket))).map((r) => r.status)).toEqual(Array.from({ length: 19 }, () => 201));
    expect(tepTam(kho())).toEqual([]);
  });

  it('gửi từng khối không có Content-Length quá 20 MB: bị dừng ở byte thứ 20 MB + 1 với 413, tệp tạm bị xóa, không ghi thêm', async () => {
    const { k, tk } = await donViMoi(rieng);
    const t = await mo(k, urlTep(), { 'Transfer-Encoding': 'chunked', 'X-Ten-Tep': 'vo-han.pdf' });
    const dau = pdfCo(MB, 'vo-han');
    const khoi = (b_: Buffer): Buffer => Buffer.concat([Buffer.from(`${b_.length.toString(16)}\r\n`), b_, Buffer.from('\r\n')]);
    let lonNhat = 0;
    const theoDoi = setInterval(() => {
      for (const x of tepTam(kho())) lonNhat = Math.max(lonNhat, statSync(path.join(kho(), x), { throwIfNoEntry: false })?.size ?? 0);
    }, 5);
    try {
      for (let i = 0; i < 24 && !t.o.destroyed; i++) await t.gui(khoi(dau));
      await t.gui('0\r\n\r\n');
      const ket = await t.ket;
      expect([ket.status, ket.body.error?.code, ket.body.error?.message]).toEqual([413, 'PAYLOAD_TOO_LARGE', CAU_QUA_LON]);
    } finally {
      clearInterval(theoDoi);
    }
    expect(lonNhat).toBeLessThanOrEqual(20 * MB);
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm bị xóa');
    expect(await rieng.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
  });

  it('Content-Length khai quá 20 MB: từ chối NGAY với 413, không ghi byte nào xuống đĩa', async () => {
    const { k } = await donViMoi(rieng);
    const truoc = lietKe(kho());
    const t = await mo(k, urlTep(), { 'Content-Length': String(20 * MB + 1), 'X-Ten-Tep': 'khai-lon.pdf' });
    // Chỉ gửi header và vài byte đầu: câu từ chối phải về trước khi thân được gửi hết.
    await t.gui(pdfMau('khai-lon'));
    await choDen(async () => (await Promise.race([t.ket.then(() => true), ngu(10).then(() => false)])) || t.o.destroyed, 'phản hồi 413 về sớm', 4000).catch(() => undefined);
    t.o.end();
    const ket = await t.ket;
    expect([ket.status, ket.body.error?.message]).toEqual([413, CAU_QUA_LON]);
    expect(lietKe(kho())).toEqual(truoc);
  });

  it('việc bị khóa (đang chờ xác nhận) thì tệp bị từ chối TRƯỚC khi đọc thân: không có tệp tạm', async () => {
    const { k } = await donViMoi(rieng);
    doi(await themVanBan(k, id2, { ngayVanBan: '2026-06-10' }), 201);
    doi(await guiHoanThanh(k, id2, '2026-06-10'));
    const truoc = lietKe(kho());
    const tep = pdfCo(MB, 'khoa');
    const t = await mo(k, urlTep(), { 'Content-Length': String(tep.length), 'X-Ten-Tep': 'khoa.pdf' });
    await t.gui(tep);
    const ket = await t.ket;
    expect([ket.status, ket.body.error?.code]).toEqual([409, 'INVALID_STATE']);
    expect(lietKe(kho())).toEqual(truoc);
  });

  it('hai tài khoản tải cùng lúc vào hai việc khác nhau: cả hai xong, không lẫn nội dung', async () => {
    const { k: k1, tk: tk1 } = await donViMoi(rieng);
    const { k: k2, tk: tk2 } = await donViMoi(rieng);
    const [t1, t2] = [pdfCo(700_000, 'song-1'), pdfCo(900_000, 'song-2')];
    const [r1, r2] = await Promise.all([taiTep(k1, id2, t1, 'mot.pdf'), taiTep(k2, id2, t2, 'hai.pdf')]);
    expect([r1.status, r2.status]).toEqual([201, 201]);
    for (const [tk, tep, ten] of [[tk1, t1, 'mot.pdf'], [tk2, t2, 'hai.pdf']] as const) {
      const d = await rieng.db.tep.findFirstOrThrow({ where: { donViId: tk.donViId! } });
      expect([d.tenGoc, d.bam]).toEqual([ten, sha256(tep)]);
      expect(readFileSync(duongDanTep(kho(), d.maLuu)).equals(tep)).toBe(true);
    }
  });
});

describe('Dọn kho khi khởi động (mục 17.3.7: donDep)', () => {
  it('xóa tệp tạm còn sót; tệp chính thức không có dòng dữ liệu thì CHỈ báo, không tự xóa; tệp có dòng dữ liệu không bị báo', async () => {
    const rieng = await dungUngDung({ env: { ...ENV_PHIEN, THU_MUC_TEP: khoRieng() } });
    try {
      await khoiTaoDanhMuc(rieng);
      const id = await idNhiemVu(rieng.db, 'CHUNG-02');
      // Kho chưa có thư mục: không lỗi.
      expect(await rieng.dv.tep.donDep()).toEqual({ soTepTamDaXoa: 0, tepMoCoi: [] });
      const { k } = await donViMoi(rieng);
      const v = doi<ViecChiTiet>(await taiTep(k, id, pdfMau('con-dong')), 201);
      const d = await rieng.db.tep.findUniqueOrThrow({ where: { id: v.minhChung[0]!.tep!.id } });
      const goc = rieng.env.THU_MUC_TEP;
      mkdirSync(path.join(goc, 'tam'), { recursive: true });
      writeFileSync(path.join(goc, 'tam', `${'a'.repeat(32)}.tai`), 'dang do');
      writeFileSync(path.join(goc, 'tam', `${'b'.repeat(32)}.tai`), 'dang do');
      mkdirSync(path.join(goc, 'cd'), { recursive: true });
      const moCoi = `cd/${'cd'.repeat(16)}.pdf`;
      writeFileSync(path.join(goc, moCoi), pdfMau('mo-coi'));
      const ket = await rieng.dv.tep.donDep();
      expect(ket).toEqual({ soTepTamDaXoa: 2, tepMoCoi: [moCoi] });
      expect(tepTam(goc)).toEqual([]);
      expect(existsSync(path.join(goc, moCoi))).toBe(true);
      expect(existsSync(duongDanTep(goc, d.maLuu))).toBe(true);
      // Chạy lại: không còn gì để xóa, vẫn báo tệp mồ côi.
      expect(await rieng.dv.tep.donDep()).toEqual({ soTepTamDaXoa: 0, tepMoCoi: [moCoi] });
    } finally {
      await rieng.dong();
      rmSync(rieng.env.THU_MUC_TEP, { recursive: true, force: true });
    }
  });
});

describe('THU_MUC_TEP không được nằm trong thư mục mã hay thư mục phục vụ tĩnh (mục 17.11 điểm 3)', () => {
  const CAM = ['dist', 'public', 'src', 'app', 'node_modules', 'prisma'];

  it('sáu thư mục cấm và mọi thư mục con của chúng bị nhận ra, kể cả viết vòng qua ".."', () => {
    for (const ten of CAM) {
      for (const duong of [ten, `./${ten}`, `${ten}/`, `${ten}/tep`, `${ten}/a/b/c`, `du-lieu/../${ten}/tep`, `./${ten}/../${ten}/x`, path.join(THU_MUC_GOC, ten, 'tep')]) {
        expect(namTrongThuMucCam(quyDoiThuMucTep(duong)), duong).toBe(true);
      }
    }
    // dist/client là nơi phục vụ tĩnh: tệp đặt ở đó sẽ tải được không cần đăng nhập.
    expect(namTrongThuMucCam(quyDoiThuMucTep('dist/client/tep'))).toBe(true);
  });

  it('đường dẫn mặc định, du-lieu và mọi thư mục con của nó, thư mục ngoài thư mục cài đặt (kể cả trùng tên thư mục mã): được', () => {
    for (const duong of [
      './du-lieu/tep',
      'du-lieu',
      'du-lieu/',
      'du-lieu/a/b/c',
      'du-lieu/src',
      'du-lieu/dist/client',
      'src/../du-lieu/tep',
      path.join(THU_MUC_GOC, 'du-lieu', 'kho-khac'),
      `${THU_MUC_GOC}-khac/src`,
      `${THU_MUC_GOC}-khac`,
      path.join(inject('thuMucTam'), 'src', 'tep'),
      '../ngoai/dist',
    ]) {
      expect(namTrongThuMucCam(quyDoiThuMucTep(duong)), duong).toBe(false);
    }
    // Đường dẫn tương đối tính từ thư mục gốc của hệ thống, không theo thư mục đang đứng.
    expect(quyDoiThuMucTep('./du-lieu/tep')).toBe(path.join(THU_MUC_GOC, 'du-lieu', 'tep'));
  });
});

describe('THU_MUC_TEP: trong thư mục cài đặt chỉ được nằm trong du-lieu/ (mục 17.11 điểm 20, INFO-31.1)', () => {
  const cam = (duong: string): boolean => namTrongThuMucCam(quyDoiThuMucTep(duong));

  it('mọi chỗ khác trong thư mục cài đặt đều bị từ chối: chính thư mục gốc, tests, mocks, docs, scripts, thư mục chưa có, tên gần giống', () => {
    for (const duong of [
      '.',
      './',
      THU_MUC_GOC,
      `${THU_MUC_GOC}${path.sep}`,
      'tests',
      'tests/tep',
      'mocks',
      'docs/tep',
      'scripts',
      '.git/tep',
      'kho-tep',
      'kho/tep/a',
      // Trước lượt sửa này các tên sau được nhận vì chỉ cấm đúng sáu thư mục.
      'dist-cu/tep',
      'srcx',
      'app2/tep',
      'public_html',
      'prisma-sao-luu',
      // Tên gần giống du-lieu, và đường vòng ra khỏi du-lieu.
      'du-lieu-khac',
      'du-lieux/tep',
      'du-lie',
      'du-lieu/../tep',
      'du-lieu/../du-lieu2/tep',
      'du-lieu/a/../../kho',
    ]) {
      expect(cam(duong), duong).toBe(true);
    }
  });

  /** Tạo liên kết thư mục; máy không cho tạo (Windows thiếu quyền) thì trả false để bỏ qua ca đó. */
  function taoLienKet(dich: string, lienKet: string): boolean {
    try {
      symlinkSync(dich, lienKet, 'dir');
      return true;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'EPERM') return false;
      throw e;
    }
  }

  it('liên kết tượng trưng nằm NGOÀI mà trỏ VÀO thư mục cài đặt: xét theo nơi thật, kể cả qua hai lần liên kết và phần đường dẫn chưa có', (ctx) => {
    const tam = path.join(inject('thuMucTam'), `lk-vao-${randomUUID()}`);
    mkdirSync(path.join(tam, 'that'), { recursive: true });
    const LIEN_KET: [string, string][] = [
      ['vao-src', path.join(THU_MUC_GOC, 'src')],
      ['vao-goc', THU_MUC_GOC],
      ['hai-buoc', path.join(tam, 'vao-src')],
      ['vao-tests', path.join(THU_MUC_GOC, 'tests')],
      ['ra-cho-khac', path.join(tam, 'that')],
    ];
    const daTao: string[] = [];
    // Gỡ từng liên kết bằng unlink (không bao giờ xóa đệ quy qua liên kết trỏ vào kho mã).
    const go = (): void => {
      for (const lk of daTao.splice(0)) unlinkSync(lk);
      rmSync(tam, { recursive: true, force: true });
    };
    for (const [ten, dich] of LIEN_KET) {
      if (!taoLienKet(dich, path.join(tam, ten))) {
        go();
        return ctx.skip();
      }
      daTao.push(path.join(tam, ten));
    }
    try {
      for (const duong of ['vao-src', 'vao-src/tep', 'vao-src/chua/co/gi', 'hai-buoc', 'hai-buoc/kho', 'vao-tests/kho', 'vao-goc', 'vao-goc/tests/x', 'vao-goc/dist/client', 'vao-goc/kho-moi']) {
        expect(namTrongThuMucCam(path.join(tam, duong)), duong).toBe(true);
      }
      // Trỏ vào du-lieu của thư mục cài đặt, hoặc trỏ tới một nơi khác ở ngoài: được.
      for (const duong of ['vao-goc/du-lieu', 'vao-goc/du-lieu/tep', 'ra-cho-khac', 'ra-cho-khac/kho', 'that', 'chua-co']) {
        expect(namTrongThuMucCam(path.join(tam, duong)), duong).toBe(false);
      }
    } finally {
      go();
    }
    // Gỡ liên kết không đụng tới nội dung thư mục đích.
    expect(existsSync(path.join(THU_MUC_GOC, 'src', 'core'))).toBe(true);
    expect(existsSync(path.join(THU_MUC_GOC, 'tests', 'dot2-tep.test.ts'))).toBe(true);
  });

  it('liên kết tượng trưng nằm TRONG thư mục cài đặt mà trỏ RA ngoài: vẫn bị từ chối, vì xét cả đường dẫn như đã ghi', (ctx) => {
    // Liên kết đặt trong tests/ (thư mục của bộ test), gỡ ngay sau khi kiểm; đích là thư mục tạm ngoài kho mã.
    const dich = path.join(inject('thuMucTam'), `lk-ra-${randomUUID()}`);
    mkdirSync(dich, { recursive: true });
    const lienKet = path.join(THU_MUC_GOC, 'tests', `.lk-tam-${randomUUID()}`);
    if (!taoLienKet(dich, lienKet)) return ctx.skip();
    try {
      expect(namTrongThuMucCam(dich)).toBe(false);
      expect(namTrongThuMucCam(lienKet)).toBe(true);
      expect(namTrongThuMucCam(path.join(lienKet, 'kho'))).toBe(true);
      expect(cam(path.relative(THU_MUC_GOC, lienKet))).toBe(true);
    } finally {
      unlinkSync(lienKet);
      rmSync(dich, { recursive: true, force: true });
    }
    expect(readdirSync(path.join(THU_MUC_GOC, 'tests')).filter((t) => t.startsWith('.lk-tam-'))).toEqual([]);
  });
});
