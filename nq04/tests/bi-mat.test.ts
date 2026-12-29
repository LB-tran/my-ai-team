// Quét bí mật sau một lượt dùng đủ chức năng (ARCHITECTURE.md mục 9.1, 9.9, 9.11):
// mật khẩu, token không được nằm trong tệp CSDL (kể cả WAL), trong log HTTP, hay trong thân phản hồi
// ngoài đúng những chỗ hợp đồng cho phép.
import { createHash } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cheDuongDan, createLogger } from '@/api/middleware/logger';
import { dungDanCu, matKhauMoi, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { taoTepDanhSach } from './helpers/excel';
import { Khach, batGhiPhanHoi, tatGhiPhanHoi, vao } from './helpers/khach';
import type { BanGhi } from './helpers/khach';
import { docPhieu, taiPhieu } from './helpers/phieu';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

interface BiMat {
  ten: string;
  giaTri: string;
  /** Những phản hồi ĐƯỢC PHÉP chứa giá trị này (theo hợp đồng API). */
  duocPhep: (b: BanGhi) => boolean;
}

let bo: BoThu;
let danCu: DanCu;
let so: BanGhi[];
const biMat: BiMat[] = [];
const khongBaoGio = (): boolean => false;
const them = (ten: string, giaTri: string, duocPhep: (b: BanGhi) => boolean = khongBaoGio): void => {
  biMat.push({ ten, giaTri, duocPhep });
};
/** Token phiên chỉ được xuất hiện trong header Set-Cookie của phản hồi đăng nhập, đổi mật khẩu; ở đây chỉ quét THÂN. */
const nhoPhien = (ten: string, k: Khach): void => {
  them(`token phiên ${ten}`, k.token!);
  them(`CSRF ${ten}`, k.csrf!, (b) => /\/api\/auth\/(login|me|change-password)$/.test(b.url) && b.status === 200);
};

beforeAll(async () => {
  bo = await dungUngDung({ batLog: true });
  danCu = await dungDanCu(bo);
  so = batGhiPhanHoi();

  them('mật khẩu quantri', danCu.quanTri.matKhau);
  them('mật khẩu thẩm định', danCu.thamDinh.matKhau);
  them('mật khẩu lãnh đạo', danCu.lanhDao.matKhau);
  them('mật khẩu đơn vị A', danCu.donViA.matKhau);
  them('mật khẩu đơn vị B', danCu.donViB.matKhau);

  const qt = await vao(bo.app, 'quantri', danCu.quanTri.matKhau);
  nhoPhien('quantri', qt);
  const td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  nhoPhien('thẩm định', td);
  const ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  nhoPhien('lãnh đạo', ld);
  const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
  nhoPhien('đơn vị A', a);

  // Đăng nhập sai: mật khẩu sai cũng là bí mật (thường là mật khẩu thật gõ lệch một ký tự).
  const sai = `${matKhauMoi()}-sai`;
  them('mật khẩu gõ sai', sai);
  for (let i = 0; i < 6; i++) await new Khach(bo.app).dangNhap(danCu.donViB.tenDangNhap, sai);
  await new Khach(bo.app).dangNhap(sai, sai); // gõ mật khẩu vào ô tên đăng nhập
  await new Khach(bo.app).goi('POST', '/api/auth/login', { body: { tenDangNhap: 'quantri', matKhau: sai, thua: sai } });
  await new Khach(bo.app).goi('POST', `/api/auth/login?matKhau=${encodeURIComponent(sai)}`, { body: { tenDangNhap: 'quantri' } });

  // Đọc dữ liệu ở mọi quyền.
  for (const k of [qt, td, ld]) {
    await k.get('/api/don-vi?pageSize=100');
    await k.get(`/api/don-vi/${danCu.donViA.donViId}`);
    await k.get('/api/auth/me');
  }
  await a.get('/api/don-vi/cua-toi');
  await a.get(`/api/don-vi/${danCu.donViB.donViId}`);
  await a.get('/api/quan-tri/tai-khoan');

  // Đổi mật khẩu: sai mật khẩu hiện tại, mật khẩu mới chưa đạt, rồi đổi thật.
  const mkYeu = 'ngan-qua';
  await a.doiMatKhau(sai, matKhauMoi());
  await a.doiMatKhau(danCu.donViA.matKhau, mkYeu);
  const mkMoiA = matKhauMoi();
  them('mật khẩu mới của đơn vị A', mkMoiA);
  await a.doiMatKhau(danCu.donViA.matKhau, mkMoiA);
  nhoPhien('đơn vị A sau đổi mật khẩu', a);

  // Quản trị: cấp, đặt lại, cấp lại hàng loạt, nhập danh sách, tải phiếu.
  const cap = await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_bimat_mau', hoTen: 'Cán bộ mẫu', quyen: 'LANH_DAO' });
  const idCap = cap.body.data.taiKhoan.id as number;
  them('mật khẩu tạm lúc cấp', cap.body.data.matKhauTam as string, (b) => b.phuongThuc === 'POST' && b.url === '/api/quan-tri/tai-khoan' && b.status === 201);
  const datLai = await qt.post(`/api/quan-tri/tai-khoan/${idCap}/dat-lai-mat-khau`);
  them('mật khẩu tạm lúc đặt lại', datLai.body.data.matKhauTam as string, (b) => b.url === `/api/quan-tri/tai-khoan/${idCap}/dat-lai-mat-khau` && b.status === 200);

  const dich = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu bí mật', 'dux_bimat');
  them('mật khẩu cũ của tài khoản bị cấp lại', dich.matKhau);
  const capLai = await qt.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dich.id, idCap] });
  const tokenPhieu1 = capLai.body.data.phieu.token as string;
  them('token phiếu giao (cấp lại)', tokenPhieu1, (b) => b.url === '/api/quan-tri/tai-khoan/cap-lai-hang-loat' && b.status === 200);
  const tep1 = await taiPhieu(qt, tokenPhieu1);
  for (const p of docPhieu(tep1.body as Buffer)) them(`mật khẩu tạm trong phiếu của ${p.tenDangNhap}`, p.matKhauTam);
  await taiPhieu(qt, tokenPhieu1); // lần hai: 410

  const xt = await qt.taiTepLen(await taoTepDanhSach([{ ten: 'Xã Mẫu bí mật hai', tenDangNhap: 'dux_bimathai' }, { ten: 'Xã Mẫu bí mật ba' }]));
  const loId = xt.body.data.id as string;
  await qt.get(`/api/quan-tri/nhap-danh-sach/${loId}`);
  const th = await qt.post(`/api/quan-tri/nhap-danh-sach/${loId}/thuc-hien`);
  const tokenPhieu2 = th.body.data.phieu.token as string;
  them('token phiếu giao (nhập danh sách)', tokenPhieu2, (b) => b.url === `/api/quan-tri/nhap-danh-sach/${loId}/thuc-hien` && b.status === 200);
  const tep2 = await taiPhieu(qt, tokenPhieu2);
  const phieu2 = docPhieu(tep2.body as Buffer);
  for (const p of phieu2) them(`mật khẩu tạm trong phiếu của ${p.tenDangNhap}`, p.matKhauTam);

  // Tài khoản mới vào bằng mật khẩu tạm rồi đổi.
  const moi = new Khach(bo.app);
  await moi.dangNhap(phieu2[0]!.tenDangNhap, phieu2[0]!.matKhauTam);
  nhoPhien('đơn vị mới', moi);
  const mkMoi = matKhauMoi();
  them('mật khẩu mới của đơn vị mới', mkMoi);
  await moi.doiMatKhau(phieu2[0]!.matKhauTam, mkMoi);
  nhoPhien('đơn vị mới sau đổi', moi);

  await qt.get('/api/quan-tri/tai-khoan?pageSize=100');
  await qt.get('/api/quan-tri/nhat-ky?pageSize=100');
  await qt.get('/api/quan-tri/nhat-ky?pageSize=100&page=2');
  await qt.get('/api/quan-tri/du-lieu-mau');
  await qt.post(`/api/quan-tri/tai-khoan/${idCap}/khoa`);
  await qt.post(`/api/quan-tri/tai-khoan/${idCap}/mo-khoa`);
  await td.dangXuat();
  await ld.post('/api/auth/hoat-dong');
  tatGhiPhanHoi();
});
afterAll(async () => {
  tatGhiPhanHoi();
  await bo.dong();
});

describe('Quét bí mật', () => {
  it('kịch bản đủ rộng để phép quét có nghĩa', () => {
    expect(biMat.length).toBeGreaterThanOrEqual(25);
    expect(so.length).toBeGreaterThanOrEqual(45);
    expect(bo.log.length).toBeGreaterThanOrEqual(45);
    expect(biMat.every((b) => b.giaTri.length >= 10)).toBe(true);
  });

  it('thân phản hồi: mỗi bí mật chỉ xuất hiện ở đúng nơi hợp đồng cho phép (mật khẩu tạm: đúng một lần)', () => {
    for (const bm of biMat) {
      const noiLo = so.filter((b) => b.than.includes(bm.giaTri));
      const saiCho = noiLo.filter((b) => !bm.duocPhep(b));
      expect(saiCho.map((b) => `${b.phuongThuc} ${b.url} → ${b.status}`), bm.ten).toEqual([]);
    }
    const tam = biMat.filter((b) => b.ten.startsWith('mật khẩu tạm lúc'));
    expect(tam).toHaveLength(2);
    for (const bm of tam) expect(so.filter((b) => b.than.includes(bm.giaTri)), bm.ten).toHaveLength(1);
  });

  it('không phản hồi JSON nào chứa bản băm mật khẩu, mã băm token, hay tên cột nội bộ', () => {
    const json = so.filter((b) => !b.url.includes('/phieu-giao/') || b.status !== 200);
    for (const b of json) {
      expect(b.than, `${b.phuongThuc} ${b.url}`).not.toMatch(/\$argon2|matKhauBam|tokenBam|soLanSai/);
    }
  });

  it('token phiên không bao giờ nằm trong thân phản hồi; chỉ đi qua Set-Cookie của đăng nhập và đổi mật khẩu', () => {
    for (const bm of biMat.filter((b) => b.ten.startsWith('token phiên'))) {
      expect(so.filter((b) => b.than.includes(bm.giaTri)), bm.ten).toEqual([]);
      const quaHeader = so.filter((b) => b.header.includes(bm.giaTri));
      expect(quaHeader.length, bm.ten).toBeGreaterThan(0);
      expect(quaHeader.every((b) => /\/api\/auth\/(login|change-password)$/.test(b.url) && b.status === 200), bm.ten).toBe(true);
    }
  });

  it('header phản hồi không chứa mật khẩu, CSRF token, token phiếu giao', () => {
    for (const bm of biMat.filter((b) => !b.ten.startsWith('token phiên'))) {
      expect(so.filter((b) => b.header.includes(bm.giaTri)).map((b) => b.url), bm.ten).toEqual([]);
    }
  });

  it('log HTTP: không có mật khẩu, token phiên, CSRF token, token phiếu giao, bản băm', () => {
    const tho = bo.log.join('');
    for (const bm of biMat) expect(tho.includes(bm.giaTri), bm.ten).toBe(false);
    expect(tho).not.toMatch(/\$argon2/);
    expect(tho).not.toMatch(/nq04_sid=/);
    // Token phiếu giao nằm trong đường dẫn: phải bị che.
    const dongPhieu = bo.log.filter((d) => d.includes('phieu-giao'));
    expect(dongPhieu.length).toBeGreaterThanOrEqual(3);
    for (const d of dongPhieu) expect((JSON.parse(d) as { req: { url: string } }).req.url).toBe('/api/quan-tri/phieu-giao/[REDACTED]/tai');
  });

  it('log HTTP: mỗi dòng chỉ ghi phương thức, đường dẫn (bỏ query), mã trạng thái, thời gian, IP; không header, không thân', () => {
    for (const d of bo.log) {
      const o = JSON.parse(d) as { req?: Record<string, unknown>; res?: Record<string, unknown> } & Record<string, unknown>;
      if (!o.req) continue;
      expect(Object.keys(o.req).sort()).toEqual(['id', 'ip', 'method', 'url']);
      expect(Object.keys(o.res ?? {})).toEqual(['statusCode']);
      expect(String(o.req.url)).not.toContain('?');
      expect(d).not.toMatch(/"headers"|"body"|"cookie"|x-csrf-token/i);
    }
    expect(cheDuongDan('/api/quan-tri/phieu-giao/abc-DEF_123/tai?x=1')).toBe('/api/quan-tri/phieu-giao/[REDACTED]/tai');
    expect(cheDuongDan('/api/quan-tri/PHIEU-GIAO//abc/tai')).toBe('/api/quan-tri/PHIEU-GIAO//[REDACTED]/tai');
  });

  it('bộ ghi log tự che các khóa nhạy cảm nếu có ai ghi nhầm đối tượng chứa mật khẩu', () => {
    const dong: string[] = [];
    const log = createLogger('info', { write: (s: string) => void dong.push(s) });
    const mk = matKhauMoi();
    log.info({ matKhau: mk, matKhauMoi: mk, matKhauHienTai: mk, matKhauTam: mk, token: mk, csrfToken: mk, password: mk }, 'thử');
    log.info({ than: { matKhau: mk, matKhauBam: mk, token: mk, tokenBam: mk, csrfToken: mk, matKhauTam: mk } }, 'thử lồng');
    log.info({ req: { headers: { cookie: `nq04_sid=${mk}`, authorization: mk, 'x-csrf-token': mk } }, res: { headers: { 'set-cookie': [mk] } } }, 'thử header');
    expect(dong).toHaveLength(3);
    expect(dong.join('')).not.toContain(mk);
  });

  it('tệp CSDL và WAL: không có mật khẩu dạng rõ, không token phiên, không token phiếu giao', () => {
    const tho = bo.csdl.docTho();
    expect(tho.length).toBeGreaterThan(50_000);
    for (const bm of biMat.filter((b) => !b.ten.startsWith('CSRF'))) {
      expect(tho.includes(Buffer.from(bm.giaTri, 'utf8')), bm.ten).toBe(false);
      expect(tho.includes(Buffer.from(bm.giaTri, 'utf16le')), bm.ten).toBe(false);
    }
  });

  it('CSDL lưu token phiên dưới dạng SHA-256; mọi mật khẩu là argon2id', async () => {
    const phien = await bo.db.phienDangNhap.findMany();
    expect(phien.length).toBeGreaterThan(0);
    const bam = new Set(phien.map((p) => p.tokenBam));
    const conSong = biMat.filter((b) => b.ten.startsWith('token phiên')).filter((b) => bam.has(createHash('sha256').update(b.giaTri, 'utf8').digest('hex')));
    expect(conSong.length).toBeGreaterThan(0);
    for (const p of phien) expect(p.tokenBam).toMatch(/^[0-9a-f]{64}$/);
    const tk = await bo.db.taiKhoan.findMany({ select: { matKhauBam: true } });
    expect(tk.every((t) => /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/.test(t.matKhauBam))).toBe(true);
    expect(new Set(tk.map((t) => t.matKhauBam)).size).toBe(tk.length);
  });

  it('lô nhập trong CSDL không chứa mật khẩu; phiếu giao không được ghi vào bảng nào', async () => {
    const lo = JSON.stringify(await bo.db.loNhap.findMany());
    for (const bm of biMat) expect(lo.includes(bm.giaTri), bm.ten).toBe(false);
    const bang = await bo.db.$queryRaw<{ name: string }[]>`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%' ORDER BY name`;
    expect(bang.map((b) => b.name)).toEqual(['don_vi', 'lo_nhap', 'nhat_ky', 'phien_dang_nhap', 'tai_khoan']);
  });
});
