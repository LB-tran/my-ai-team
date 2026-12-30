// Quét bí mật sau một lượt dùng đủ chức năng (ARCHITECTURE.md mục 9.1, 9.9, 9.11):
// mật khẩu, token không được nằm trong tệp CSDL (kể cả WAL), trong log HTTP, hay trong thân phản hồi
// ngoài đúng những chỗ hợp đồng cho phép.
import { createHash } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cheDuongDan, createLogger } from '@/api/middleware/logger';
import { ganTepBaoCao, khoiTaoDot3, luuBaoCao } from './helpers/dot-3';
import { GOC as GOC_TAI_SAN, datKhongCo, giuRieng, gop, taoMucOk, themTepMuc, themVanBanMuc, thucHienLo, xemTruocOk } from './helpers/dot-4';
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

/** Tên mọi bảng của ứng dụng trong CSDL, theo thứ tự chữ cái. */
const tenBang = async (): Promise<string[]> =>
  (await bo.db.$queryRaw<{ name: string }[]>`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%' ORDER BY name`).map((b) => b.name);

/** Mọi cột của mọi bảng, dạng "bảng.cột", kèm kiểu khai trong CSDL. */
async function cotCuaMoiBang(): Promise<{ ten: string; kieu: string }[]> {
  const ket: { ten: string; kieu: string }[] = [];
  for (const bang of await tenBang()) {
    const cot = await bo.db.$queryRaw<{ name: string; type: string }[]>`SELECT name, type FROM pragma_table_info(${bang}) ORDER BY cid`;
    expect(cot.length, bang).toBeGreaterThan(0);
    for (const c of cot) ket.push({ ten: `${bang}.${c.name}`, kieu: c.type.toUpperCase() });
  }
  return ket;
}

/** Mọi chuỗi nằm trong một giá trị đọc thô từ CSDL: chuỗi, chuỗi JSON lồng bên trong, khối byte, khóa và giá trị của đối tượng. */
function moiChuoi(x: unknown, ket: string[] = [], sau = 0): string[] {
  if (x === null || x === undefined || sau > 12) return ket;
  if (typeof x === 'string') {
    ket.push(x);
    if (/^\s*[[{"]/.test(x)) {
      try {
        moiChuoi(JSON.parse(x) as unknown, ket, sau + 1);
      } catch {
        // không phải JSON: đã tính như chuỗi thường
      }
    }
  } else if (x instanceof Uint8Array) {
    moiChuoi(Buffer.from(x).toString('utf8'), ket, sau + 1);
    ket.push(Buffer.from(x).toString('utf16le'));
  } else if (x instanceof Date) ket.push(x.toISOString());
  else if (Array.isArray(x)) for (const y of x) moiChuoi(y, ket, sau + 1);
  else if (typeof x === 'object') for (const [k, v] of Object.entries(x)) moiChuoi(v, moiChuoi(k, ket, sau + 1), sau + 1);
  else ket.push(String(x));
  return ket;
}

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

  // Đợt 3: mở một kỳ quý, đơn vị A lưu nháp báo cáo có ô số, kết quả việc, khó khăn và gắn tệp; Phòng 2 mở xem.
  // Nhờ vậy năm bảng mới của đợt 3 đều có dòng khi quét từng bảng ở dưới.
  const kyDot3 = await khoiTaoDot3(bo);
  await qt.post(`/api/quan-tri/ky/${kyDot3.quy[1]}/mo`);
  await qt.get('/api/ky');
  await luuBaoCao(a, kyDot3.quy[1], { so: { S01: 1, S07: 1_500 }, viec: { 'CHUNG-03': 'Kết quả mẫu của bộ test.' }, khoKhan: 'Khó khăn mẫu của bộ test.' });
  await ganTepBaoCao(a, kyDot3.quy[1]);
  await td.get(`/api/don-vi/${danCu.donViA.donViId}/bao-cao-quy/${kyDot3.quy[1]}`);
  await td.get(`/api/tham-dinh/bao-cao-quy?kyId=${kyDot3.quy[1]}&trangThai=NHAP`);

  // Đợt 4: đơn vị A (xã) khai mục, minh chứng, nhập Excel, lưu nháp; một sở khai dự án trên hai xã; một đơn vị đánh dấu
  // "Đơn vị không có"; Phòng 2 gộp (mục giữ nhận thêm một xã, nên cột JSON diaBanThemKhiGop có giá trị) và giữ riêng một cặp;
  // Phòng 2, Lãnh đạo đọc danh mục, xuất Excel. Nhờ vậy năm bảng mới của đợt 4 đều có dòng khi quét từng bảng ở dưới.
  const so4 = await taoDonViCoTaiKhoan(bo.db, 'Sở Mẫu bí mật', 'so_bimat', { loai: 'SO_NGANH' });
  them('mật khẩu sở mẫu', so4.matKhau);
  const kSo = await vao(bo.app, so4.tenDangNhap, so4.matKhau);
  nhoPhien('sở mẫu', kSo);
  const [xaA, xaB] = [danCu.donViA.donViId!, danCu.donViB.donViId!];
  const duAnA = await taoMucOk(a, { loai: 'DU_AN', ten: 'Dự án Mẫu bí mật 01' });
  const nhaA1 = await taoMucOk(a, { ten: 'Trụ sở cũ Mẫu bí mật 01', phuongAn: 'KHAC', phuongAnKhac: 'Cho thuê (mẫu)', hanXuLy: '2027-12-31' });
  const nhaA2 = await taoMucOk(a, { ten: 'TRU SO CU MAU BI MAT 01' });
  await themVanBanMuc(a, nhaA1.id);
  await themTepMuc(a, nhaA1.id);
  const duAnSo = await taoMucOk(kSo, { loai: 'DU_AN', ten: 'Du an Mau bi mat 01', diaBanIds: [xaA, xaB] });
  await datKhongCo(moi, 'NHA_DAT');
  await a.goi('PUT', '/api/ban-nhap/tai-san-moi-NHA_DAT', { body: { duLieu: { ten: 'Mục mẫu đang gõ dở' } } });
  const lo4 = await xemTruocOk(a, [{ ten: 'Kho cũ Mẫu bí mật 02' }, { loai: 'Dự án, công trình tồn đọng', ten: 'Dự án Mẫu bí mật 03' }]);
  await a.get(`${GOC_TAI_SAN}/nhap/${lo4.id}`);
  await thucHienLo(a, lo4.id);
  await gop(td, duAnA.id, duAnSo.id);
  await giuRieng(td, nhaA1.id, nhaA2.id);
  for (const duong of ['/api/tai-san', '/api/tai-san/dem', '/api/tai-san/co-the-trung', `/api/tai-san/${duAnA.id}`, `/api/don-vi/${xaA}/tai-san`, '/api/dia-ban']) {
    await td.get(duong);
    await ld.get(duong);
  }
  await ld.get('/api/tai-san/xuat-excel', { nhiPhan: true });
  await a.get(GOC_TAI_SAN);
  await a.get(`${GOC_TAI_SAN}/${duAnA.id}`);
  await kSo.get(`${GOC_TAI_SAN}/${duAnSo.id}`);
  await a.get('/api/so-lieu-nen/cua-toi');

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
    // Danh sách bảng ghi cứng CÓ CHỦ Ý: thêm một bảng thì test này hỏng, buộc người thêm tự hỏi "bảng mới có cất bí mật không"
    // rồi mới sửa danh sách. Đợt 1: 5 bảng. Đợt 2 (ARCHITECTURE.md mục 17.2, migration dot_2): thêm 8 bảng về nhiệm vụ,
    // minh chứng, tệp, kỳ, số liệu nền, bản nháp; không bảng nào dùng để cất mật khẩu, token hay phiếu giao (hai test dưới kiểm điều đó).
    // Đợt 3 (ARCHITECTURE.md mục 18.2, migration dot_3): thêm 5 bảng: chỉ tiêu, báo cáo quý, số liệu từng ô, kết quả việc,
    // cấu hình (ngưỡng cảnh báo). Đã rà: không bảng nào có cột cất mật khẩu, token; nội dung người dùng viết chỉ là chữ của báo cáo.
    // Đợt 4 (ARCHITECTURE.md mục 19.2, migration dot_4): thêm 5 bảng: mục dự án, nhà đất; địa bàn của mục; lịch sử của mục;
    // cặp giữ riêng; dấu "Đơn vị không có". Đã rà từng cột trong migration: chữ người dùng viết chỉ có tên mục, hiện trạng,
    // phương án khác, lý do bỏ (muc_tai_san) và ghi chú, lý do hủy gộp (lich_su_tai_san.ghiChu); không cột nào cất mật khẩu, token.
    expect(await tenBang()).toEqual([
      'ban_nhap',
      'bao_cao_ky',
      'cap_giu_rieng',
      'cau_hinh',
      'chi_tieu',
      'don_vi',
      'ket_qua_viec',
      'khai_khong_co',
      'ky_bao_cao',
      'lich_su_tai_san',
      'lo_nhap',
      'minh_chung',
      'muc_tai_san',
      'muc_tai_san_dia_ban',
      'nhat_ky',
      'nhiem_vu',
      'nhiem_vu_don_vi',
      'nhom_nhiem_vu',
      'phien_dang_nhap',
      'so_lieu',
      'so_lieu_nen',
      'tai_khoan',
      'tep',
    ]);
    expect(await tenBang()).toHaveLength(23);
    // Kịch bản đã để lại dòng ở cả năm bảng mới của đợt 3 và năm bảng mới của đợt 4, nên phép quét từng bảng ở dưới không quét bảng rỗng.
    for (const bang of ['bao_cao_ky', 'cau_hinh', 'chi_tieu', 'ket_qua_viec', 'so_lieu', 'cap_giu_rieng', 'khai_khong_co', 'lich_su_tai_san', 'muc_tai_san', 'muc_tai_san_dia_ban']) {
      const [{ n }] = await bo.db.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*) AS n FROM "${bang}"`);
      expect(Number(n), bang).toBeGreaterThan(0);
    }
  });

  it('không bảng nào có cột để cất mật khẩu dạng rõ, token hay phiếu giao: cột có tên kiểu bí mật hoặc mã băm là đúng danh sách đã rà', async () => {
    const cot = await cotCuaMoiBang();
    const kieuBiMat = /mat_?khau|password|passwd|secret|token|csrf|phieu|otp|api_?key|private|bam|hash|salt|muoi/i;
    expect(cot.filter((c) => kieuBiMat.test(c.ten.split('.')[1]!)).map((c) => c.ten).sort()).toEqual([
      'lo_nhap.bamTep', // SHA-256 của tệp Excel đã tải lên
      'phien_dang_nhap.csrfToken', // token CSRF của phiên; không dùng để đăng nhập
      'phien_dang_nhap.tokenBam', // SHA-256 của token phiên, không phải token
      'tai_khoan.doiMatKhauLuc', // thời điểm
      'tai_khoan.matKhauBam', // argon2id, không phải mật khẩu
      'tai_khoan.phaiDoiMatKhau', // cờ đúng sai
      'tep.bam', // đợt 2: SHA-256 của tệp PDF
    ]);
  });

  it('cột chứa nội dung tự do dạng JSON hoặc khối byte (nơi một bí mật có thể lọt vào mà lược đồ không chặn) là đúng năm cột đã rà', async () => {
    const cot = await cotCuaMoiBang();
    // lo_nhap.duLieu: các dòng của tệp Excel chờ nhập. nhat_ky.chiTiet: đã có bộ lọc khóa nhạy cảm (tests/nhat-ky.test.ts).
    // ban_nhap.duLieu (đợt 2): bản nháp do trình duyệt gửi, máy chủ không hiểu nội dung (mục 17.3.10); phải kiểm ở lượt kiểm toán đợt 2
    // rằng biểu có ô mật khẩu không bao giờ được lưu nháp.
    // cau_hinh.giaTri (đợt 3): chỉ máy chủ ghi (dữ liệu gốc và phần nạp dữ liệu mẫu); không tuyến API nào ghi vào bảng này.
    // muc_tai_san.diaBanThemKhiGop (đợt 4): chỉ máy chủ ghi, lúc gộp và hủy gộp (mục 19.3.8); không thân yêu cầu nào mang trường này
    // (zod strict). Nội dung chỉ là mã số: { "<mã mục đã gộp vào>": [<mã xã, phường thêm khi gộp>...] }. Kiểm ngay dưới.
    // lo_nhap.duLieu từ đợt 4 còn chứa các dòng của tệp Excel danh mục do ĐƠN VỊ tải lên (trước chỉ có tệp của Quản trị).
    expect(cot.filter((c) => /JSON|BLOB/.test(c.kieu)).map((c) => c.ten).sort()).toEqual([
      'ban_nhap.duLieu',
      'cau_hinh.giaTri',
      'lo_nhap.duLieu',
      'muc_tai_san.diaBanThemKhiGop',
      'nhat_ky.chiTiet',
    ]);
    const them4 = await bo.db.$queryRawUnsafe<{ id: bigint; x: string | null }[]>('SELECT id, json("diaBanThemKhiGop") AS x FROM "muc_tai_san"');
    const coGiaTri = them4.filter((d) => d.x !== null && d.x !== 'null');
    // Đúng một mục (mục giữ của lần gộp trong kịch bản) có giá trị; các mục khác là null.
    expect(coGiaTri).toHaveLength(1);
    for (const d of coGiaTri) {
      const o = JSON.parse(d.x!) as Record<string, unknown>;
      expect(Object.keys(o).every((k) => /^[1-9]\d*$/.test(k)), d.x!).toBe(true);
      expect(Object.values(o).every((v) => Array.isArray(v) && v.length > 0 && v.every((n) => Number.isInteger(n) && n > 0)), d.x!).toBe(true);
    }
    // Các dòng lịch sử do máy chủ tự ghi (gộp, giữ riêng, tạo) không có ghi chú tự do nào ngoài chuỗi cố định "Nhập từ Excel".
    const ghiChu = await bo.db.lichSuTaiSan.findMany({ where: { ghiChu: { not: null } }, select: { hanhDong: true, ghiChu: true } });
    expect([...new Set(ghiChu.filter((g) => g.hanhDong === 'TAO').map((g) => g.ghiChu))]).toEqual(['Nhập từ Excel']);
    // Sau cả kịch bản, bảng cấu hình chỉ có sáu ngưỡng cảnh báo, giá trị đều là số.
    const cauHinh = await bo.db.cauHinh.findMany({ orderBy: { khoa: 'asc' } });
    expect(cauHinh.map((c) => [c.khoa, typeof c.giaTri, c.capNhatBoiId])).toEqual([
      ['nguong.cao.boi_so', 'number', null],
      ['nguong.cao.gia_tri_toi_thieu', 'number', null],
      ['nguong.cao.so_don_vi_toi_thieu', 'number', null],
      ['nguong.cao.ty_trong', 'number', null],
      ['nguong.tang_giam.boi_so', 'number', null],
      ['nguong.tang_giam.gia_tri_toi_thieu', 'number', null],
    ]);
    const kieu = [...new Set(cot.map((c) => c.kieu))].sort();
    expect(kieu, 'kiểu cột lạ: phải rà xem có cất được nội dung tự do không').toEqual(['BIGINT', 'BOOLEAN', 'DATETIME', 'INTEGER', 'JSONB', 'TEXT']);
  });

  it('đọc thô từng bảng (kể cả 8 bảng của đợt 2, 5 bảng của đợt 3 và 5 bảng của đợt 4): không bảng nào chứa mật khẩu dạng rõ, token phiên hay token phiếu giao; token CSRF chỉ ở bảng phiên', async () => {
    let soDong = 0;
    for (const bang of await tenBang()) {
      expect(bang).toMatch(/^[a-z_]+$/);
      // Cột JSON đọc qua json() thành chuỗi: bộ đọc thô của Prisma không trả được giá trị JSON là một số trần
      // (bảng cau_hinh của đợt 3), còn moiChuoi thì tự phân tích chuỗi JSON nên không mất gì.
      const cot = await bo.db.$queryRaw<{ name: string; type: string }[]>`SELECT name, type FROM pragma_table_info(${bang}) ORDER BY cid`;
      const chon = cot.map((c) => (/JSON/i.test(c.type) ? `json("${c.name}") AS "${c.name}"` : `"${c.name}"`)).join(', ');
      const dong = await bo.db.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT ${chon} FROM "${bang}"`);
      soDong += dong.length;
      const chu = moiChuoi(dong);
      for (const bm of biMat) {
        if (bm.ten.startsWith('CSRF') && bang === 'phien_dang_nhap') continue;
        expect(chu.some((c) => c.includes(bm.giaTri)), `${bm.ten} nằm trong bảng ${bang}`).toBe(false);
      }
    }
    expect(soDong).toBeGreaterThan(30);
    // Phép quét có nghĩa: nó tìm ra được token CSRF của một phiên còn sống ở đúng bảng phiên.
    const phien = moiChuoi(await bo.db.$queryRawUnsafe<Record<string, unknown>[]>('SELECT * FROM "phien_dang_nhap"'));
    expect(biMat.filter((b) => b.ten.startsWith('CSRF')).some((b) => phien.includes(b.giaTri))).toBe(true);
  });
});
