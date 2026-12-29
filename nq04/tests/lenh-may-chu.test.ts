// Các lệnh chạy trên máy chủ (ARCHITECTURE.md mục 10.2): cai-dat, dat-lai-quan-tri, du-lieu-mau.
// Chạy đúng tệp lệnh thật trong một tiến trình con, CSDL nằm trong thư mục tạm NGOÀI kho mã.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { xacMinhMatKhau } from '@/auth/password';
import { taoDb } from '@/models/db';
import type { PrismaClient } from '@/models/db';
import { matKhauMoi, taoDonVi } from './helpers/du-lieu';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX = path.join(path.dirname(createRequire(import.meta.url).resolve('tsx/package.json')), 'dist', 'cli.mjs');

interface KetQuaLenh {
  ma: number | null;
  ra: string;
  loi: string;
}

/** Chạy `tsx scripts/<lenh>.ts` như `npm run <lenh>`, gửi `vao` qua stdin (không phải bàn phím). */
function chay(lenh: string, tepCsdl: string, vao = '', thamSo: string[] = []): KetQuaLenh {
  const r = spawnSync(process.execPath, [TSX, path.join(GOC, 'scripts', `${lenh}.ts`), ...thamSo], {
    cwd: GOC,
    input: vao,
    encoding: 'utf8',
    timeout: 110_000,
    env: { ...process.env, DATABASE_URL: `file:${tepCsdl}`, NODE_ENV: 'test', LOG_LEVEL: 'silent' },
  });
  return { ma: r.status, ra: r.stdout ?? '', loi: r.stderr ?? '' };
}

let thuMuc: string;
let tep: string;
let db: PrismaClient | undefined;
const mo = async (): Promise<PrismaClient> => (db ??= await taoDb(`file:${tep}`));
const dong = async (): Promise<void> => {
  await db?.$disconnect();
  db = undefined;
};

const mkDau = matKhauMoi();
const mkSau = matKhauMoi();
let tepTrongKhoTruoc: string[];
const lietKeDuLieu = (): string[] => (existsSync(path.join(GOC, 'du-lieu')) ? readdirSync(path.join(GOC, 'du-lieu')).sort() : []);

beforeAll(() => {
  thuMuc = inject('thuMucTam');
  tep = path.join(thuMuc, 'lenh', 'may-chu.db');
  tepTrongKhoTruoc = lietKeDuLieu();
});
afterAll(dong);

describe('npm run cai-dat', () => {
  it('mật khẩu quá ngắn → dừng với mã lỗi, nói rõ lý do, KHÔNG tạo tài khoản, không in lại mật khẩu', async () => {
    const ngan = 'Ngan-123x';
    const r = chay('cai-dat', tep, `${ngan}\n`);
    expect(r.ma).toBe(1);
    expect(r.loi).toContain('Mật khẩu chưa đạt');
    expect(r.loi).toContain('tối thiểu 10 ký tự');
    expect(r.ra + r.loi).not.toContain(ngan);
    // Cấu trúc CSDL đã được tạo (thư mục chứa tệp tự được tạo), nhưng chưa có tài khoản nào.
    expect(existsSync(tep)).toBe(true);
    expect(await (await mo()).taiKhoan.count()).toBe(0);
    await dong();
  });

  it('mật khẩu trùng tên đăng nhập, mật khẩu trống, mật khẩu có ký tự điều khiển → từ chối', async () => {
    for (const mk of ['quantri', '', 'QuanTri   ', 'mat-khau\u001b[A-dai-du']) {
      const r = chay('cai-dat', tep, `${mk}\n`);
      expect(r.ma, JSON.stringify(mk)).toBe(1);
      expect(r.loi).toContain('Mật khẩu chưa đạt');
    }
    expect(await (await mo()).taiKhoan.count()).toBe(0);
    await dong();
  });

  it('mật khẩu đạt → tạo đúng một tài khoản quantri, quyền Quản trị, mật khẩu băm argon2id; không in mật khẩu', async () => {
    const r = chay('cai-dat', tep, `${mkDau}\n`);
    expect(r.loi).toBe('');
    expect(r.ma).toBe(0);
    expect(r.ra).toContain('Đã tạo tài khoản quantri.');
    expect(r.ra + r.loi).not.toContain(mkDau);
    const d = await mo();
    const ds = await d.taiKhoan.findMany();
    expect(ds).toHaveLength(1);
    expect(ds[0]).toMatchObject({ tenDangNhap: 'quantri', quyen: 'QUAN_TRI', donViId: null, biKhoa: false, laMau: false, phaiDoiMatKhau: false, soLanSai: 0 });
    expect(ds[0]!.matKhauBam).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(await xacMinhMatKhau(ds[0]!.matKhauBam, mkDau)).toBe(true);
    const nk = await d.nhatKy.findMany();
    expect(nk).toHaveLength(1);
    expect(nk[0]).toMatchObject({ hanhDong: 'quan_tri.khoi_tao', ip: null });
    expect(nk[0]!.chiTiet).toMatchObject({ nguon: 'may_chu' });
    expect(JSON.stringify(nk)).not.toContain(mkDau);
    await dong();
  });

  it('chạy lại → không thay đổi gì: không tạo thêm, không đổi mật khẩu, không cần gõ gì', async () => {
    const truoc = await (await mo()).taiKhoan.findFirstOrThrow();
    await dong();
    const r = chay('cai-dat', tep, `${matKhauMoi()}\n`);
    expect(r.ma).toBe(0);
    expect(r.ra).toContain('Tài khoản quantri đã có. Không thay đổi gì.');
    expect(r.ra).toContain('npm run dat-lai-quan-tri');
    const sau = await (await mo()).taiKhoan.findMany();
    expect(sau).toEqual([truoc]);
    await dong();
  });
});

describe('npm run dat-lai-quan-tri', () => {
  it('CSDL chưa cài đặt → báo chạy cai-dat trước, mã lỗi 1, không lộ chi tiết kỹ thuật', () => {
    const r = chay('dat-lai-quan-tri', path.join(thuMuc, 'lenh', 'chua-cai.db'), `${matKhauMoi()}\n`);
    expect(r.ma).toBe(1);
    expect(r.loi).toMatch(/Cơ sở dữ liệu chưa được cài đặt\. Chạy trước: npm run cai-dat|Chưa có tài khoản quantri\. Chạy trước: npm run cai-dat/);
    expect(r.loi).not.toMatch(/at \w+ \(|node_modules|PrismaClient/);
  });

  it('mật khẩu yếu → từ chối, mật khẩu cũ vẫn dùng được', async () => {
    const r = chay('dat-lai-quan-tri', tep, 'ngan\n');
    expect(r.ma).toBe(1);
    expect(r.loi).toContain('Mật khẩu chưa đạt');
    const tk = await (await mo()).taiKhoan.findFirstOrThrow();
    expect(await xacMinhMatKhau(tk.matKhauBam, mkDau)).toBe(true);
    await dong();
  });

  it('đặt lại: mật khẩu mới dùng được, cũ thì không; mở khóa; xóa bộ đếm sai; thu hồi mọi phiên; ghi nhật ký "trên máy chủ"', async () => {
    const d = await mo();
    const tk = await d.taiKhoan.findFirstOrThrow();
    // Giả lập: quantri đang bị khóa, bị tạm khóa, có một phiên đang mở.
    await d.taiKhoan.update({ where: { id: tk.id }, data: { biKhoa: true, soLanSai: 5, khoaDen: new Date(Date.now() + 15 * 60_000) } });
    const het = new Date(Date.now() + 3_600_000);
    await d.phienDangNhap.create({ data: { id: 'phien-gia-lap-cua-test', tokenBam: 'a'.repeat(64), csrfToken: 'b'.repeat(43), taiKhoanId: tk.id, hetHanLuc: het, hoatDongCuoiLuc: new Date() } });
    await dong();

    const r = chay('dat-lai-quan-tri', tep, `${mkSau}\n`);
    expect(r.loi).toBe('');
    expect(r.ma).toBe(0);
    expect(r.ra).toContain('Đã đặt lại mật khẩu quantri.');
    expect(r.ra + r.loi).not.toContain(mkSau);

    const d2 = await mo();
    const sau = await d2.taiKhoan.findFirstOrThrow();
    expect(sau).toMatchObject({ biKhoa: false, soLanSai: 0, khoaDen: null, phaiDoiMatKhau: false });
    expect(await xacMinhMatKhau(sau.matKhauBam, mkSau)).toBe(true);
    expect(await xacMinhMatKhau(sau.matKhauBam, mkDau)).toBe(false);
    expect(await d2.phienDangNhap.count()).toBe(0);
    const nk = await d2.nhatKy.findFirstOrThrow({ where: { hanhDong: 'quan_tri.dat_lai_tu_may_chu' } });
    expect(nk.chiTiet).toEqual({ tenDangNhap: 'quantri', nguon: 'may_chu', soPhienThuHoi: 1 });
    expect(JSON.stringify(await d2.nhatKy.findMany())).not.toContain(mkSau);
    await dong();
  });
});

describe('npm run du-lieu-mau', () => {
  it('tham số lạ → từ chối, không nạp gì', async () => {
    for (const ts of [['--xoa'], ['--van-nap', '--force'], ['van-nap']]) {
      const r = chay('du-lieu-mau', tep, '', ts);
      expect(r.ma, ts.join(' ')).toBe(1);
      expect(r.loi).toContain('Tham số không hợp lệ. Chỉ nhận: --van-nap');
    }
    expect(await (await mo()).donVi.count()).toBe(0);
    await dong();
  });

  it('nạp lần đầu: in đúng 6 tài khoản thử kèm mật khẩu tạm một lần; mật khẩu in ra đúng là mật khẩu trong CSDL', async () => {
    const r = chay('du-lieu-mau', tep);
    expect(r.loi).toBe('');
    expect(r.ma).toBe(0);
    expect(r.ra).toContain('Đã tạo 20 đơn vị mẫu, 22 tài khoản mẫu. Đã có sẵn: 0.');
    expect(r.ra).toContain('mật khẩu chỉ hiện MỘT lần');
    const dong6 = r.ra.split('\n').map((d) => /^(\S+)\s{2,}(\S+)\s{2,}(.+)$/.exec(d)).filter((m): m is RegExpExecArray => m !== null && /_mau/.test(m[1]!));
    expect(dong6.map((m) => m[1]).sort()).toEqual(['canbo_mau1', 'coquan_maua', 'lanhdao_mau1', 'phuong_mau01', 'so_maua', 'xa_mau01']);
    const d = await mo();
    for (const m of dong6) {
      const tk = await d.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: m[1]! } });
      expect(await xacMinhMatKhau(tk.matKhauBam, m[2]!), m[1]).toBe(true);
      expect(tk.phaiDoiMatKhau).toBe(true);
      expect(tk.laMau).toBe(true);
      expect([...m[2]!].length).toBeGreaterThanOrEqual(10);
    }
    expect(await d.donVi.count({ where: { laMau: true } })).toBe(20);
    expect(await d.taiKhoan.count({ where: { laMau: false } })).toBe(1);
    await dong();
  });

  it('nạp lại: không tạo trùng, không in lại mật khẩu nào', async () => {
    const r = chay('du-lieu-mau', tep);
    expect(r.ma).toBe(0);
    expect(r.ra).toContain('Đã tạo 0 đơn vị mẫu, 0 tài khoản mẫu. Đã có sẵn: 22.');
    expect(r.ra).toContain('Không tạo tài khoản thử mới.');
    expect(r.ra).not.toMatch(/xa_mau01\s+\S+/);
    expect(await (await mo()).taiKhoan.count()).toBe(23);
    await dong();
  });

  it('đã có đơn vị thật → từ chối với mã lỗi 1; thêm --van-nap mới nạp', async () => {
    const tepThat = path.join(thuMuc, 'lenh', 'co-don-vi-that.db');
    expect(chay('cai-dat', tepThat, `${matKhauMoi()}\n`).ma).toBe(0);
    const d = await taoDb(`file:${tepThat}`);
    await taoDonVi(d, { ten: 'Xã Mẫu thật của test' });
    await d.$disconnect();

    const r = chay('du-lieu-mau', tepThat);
    expect(r.ma).toBe(1);
    expect(r.loi).toContain('Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử.');
    const d2 = await taoDb(`file:${tepThat}`);
    expect(await d2.donVi.count()).toBe(1);
    expect(await d2.taiKhoan.count()).toBe(1);
    await d2.$disconnect();

    const r2 = chay('du-lieu-mau', tepThat, '', ['--van-nap']);
    expect(r2.ma).toBe(0);
    expect(r2.ra).toContain('Đã tạo 20 đơn vị mẫu, 22 tài khoản mẫu.');
  });
});

describe('Các lệnh không đụng tới thư mục du-lieu/ của kho mã', () => {
  it('chạy xong, nq04/du-lieu vẫn như trước (CSDL thử nằm ở thư mục tạm)', () => {
    expect(lietKeDuLieu()).toEqual(tepTrongKhoTruoc);
    expect(existsSync(tep)).toBe(true);
    expect(tep.startsWith(GOC)).toBe(false);
  });
});
