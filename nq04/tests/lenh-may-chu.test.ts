// Các lệnh chạy trên máy chủ (ARCHITECTURE.md mục 10.2): cai-dat, dat-lai-quan-tri, du-lieu-mau.
// Chạy đúng tệp lệnh thật trong một tiến trình con, CSDL nằm trong thư mục tạm NGOÀI kho mã.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { xacMinhMatKhau } from '@/auth/password';
import { taoDb } from '@/models/db';
import { env } from '@/models/env';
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
/** Mọi tệp và thư mục dưới nq04/du-lieu, kể cả lồng sâu (từ đợt 2 kho tệp PDF mặc định là du-lieu/tep/<..>/). */
const lietKeDuLieu = (): string[] =>
  existsSync(path.join(GOC, 'du-lieu')) ? (readdirSync(path.join(GOC, 'du-lieu'), { recursive: true }) as string[]).map((t) => t.split(path.sep).join('/')).sort() : [];

/** Số đếm lấy từ chính mocks/ (ARCHITECTURE.md mục 11, 17.3.13); con số theo quy định được ghi cứng ở tests/du-lieu-mau.test.ts. */
const docMau = (ten: string): unknown[] => JSON.parse(readFileSync(path.join(GOC, 'mocks', ten), 'utf8')) as unknown[];
const SO_DON_VI = docMau('don-vi-mau.json').length;
const SO_TAI_KHOAN = SO_DON_VI + docMau('tai-khoan-ban-mau.json').length;
/** Số mục dự án, nhà đất mẫu (đợt 4), đếm từ mocks/tai-san-mau.json; con số theo quy định ghi cứng ở tests/dot4-du-lieu-mau.test.ts. */
const SO_MUC_TAI_SAN = (JSON.parse(readFileSync(path.join(GOC, 'mocks', 'tai-san-mau.json'), 'utf8')) as { muc: unknown[] }).muc.length;
/** QUY ĐỊNH, ghi cứng có chủ ý: lệnh nạp in mật khẩu của đúng sáu tài khoản đơn vị và hai tài khoản của Ban. */
const TAI_KHOAN_IN_MAT_KHAU = ['canbo_mau1', 'coquan_maua', 'coquan_maud', 'coquan_maue', 'lanhdao_mau1', 'phuong_mau01', 'so_maua', 'xa_mau01'];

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
    const d = await mo();
    expect(await d.taiKhoan.count()).toBe(0);
    // Từ đợt 2 (mục 17.2, 17.11 điểm 2): lệnh cài đặt nạp danh mục nhiệm vụ và mở kỳ số liệu nền TRƯỚC khi hỏi mật khẩu,
    // nên lần chạy đầu này đã nạp xong, dù mật khẩu bị từ chối.
    expect(r.ra).toContain('Đã nạp danh mục: 14 nhóm, 79 nhiệm vụ.');
    // Từ đợt 3 (mục 18.15 điểm 9): cùng lúc đó nạp 20 chỉ tiêu, bốn kỳ quý năm 2027 (chưa mở) và sáu ngưỡng cảnh báo.
    expect([await d.nhomNhiemVu.count(), await d.nhiemVu.count(), await d.kyBaoCao.count()]).toEqual([14, 79, 5]);
    expect([await d.chiTieu.count(), await d.cauHinh.count(), await d.kyBaoCao.count({ where: { loai: 'QUY', trangThai: 'CHUA_MO' } })]).toEqual([20, 6, 4]);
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
    // INFO-111 (đợt 6): dòng nói về cơ sở dữ liệu đứng TRƯỚC dòng tài khoản. Ở đây cấu trúc đã tạo từ lần chạy đầu của tệp
    // test (lần bị từ chối mật khẩu) nên màn hình đúng hai dòng, không có dòng nào nói "giữ nguyên" hay "không thay đổi".
    expect(r.ra.split('\n')).toEqual(['Cơ sở dữ liệu đã ở bản mới nhất.', 'Đã tạo tài khoản quantri.', '']);
    expect(r.ra + r.loi).not.toContain(mkDau);
    const d = await mo();
    const ds = await d.taiKhoan.findMany();
    expect(ds).toHaveLength(1);
    expect(ds[0]).toMatchObject({ tenDangNhap: 'quantri', quyen: 'QUAN_TRI', donViId: null, biKhoa: false, laMau: false, phaiDoiMatKhau: false, soLanSai: 0 });
    expect(ds[0]!.matKhauBam).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(await xacMinhMatKhau(ds[0]!.matKhauBam, mkDau)).toBe(true);
    // Danh mục đã nạp ở lần chạy đầu của tệp test này: không nạp lại, không in lại.
    expect(r.ra).not.toContain('Đã nạp danh mục');
    expect([await d.nhomNhiemVu.count(), await d.nhiemVu.count(), await d.kyBaoCao.count()]).toEqual([14, 79, 5]);
    expect([await d.chiTieu.count(), await d.cauHinh.count()]).toEqual([20, 6]);
    // Nhật ký: đúng hai dòng. Dòng khởi tạo danh mục (đợt 2, ghi ở lần chạy đầu) rồi dòng tạo quantri.
    const nk = await d.nhatKy.findMany({ orderBy: { id: 'asc' } });
    expect(nk.map((n) => n.hanhDong)).toEqual(['danh_muc.khoi_tao', 'quan_tri.khoi_tao']);
    expect(nk[0]).toMatchObject({ hanhDong: 'danh_muc.khoi_tao', ip: null, taiKhoanId: null });
    expect(nk[0]!.chiTiet).toEqual({ nguon: 'may_chu', soNhom: 14, soNhiemVu: 79, daTaoKy: true });
    expect(nk[1]).toMatchObject({ hanhDong: 'quan_tri.khoi_tao', ip: null });
    expect(nk[1]!.chiTiet).toMatchObject({ nguon: 'may_chu' });
    expect(JSON.stringify(nk)).not.toContain(mkDau);
    await dong();
  });

  it('chạy lại → không thay đổi gì: không tạo thêm, không đổi mật khẩu, không nạp lại danh mục, không ghi thêm nhật ký, không cần gõ gì', async () => {
    const chup = async () => {
      const d = await mo();
      const ket = {
        taiKhoan: await d.taiKhoan.findMany(),
        nhatKy: await d.nhatKy.findMany({ orderBy: { id: 'asc' } }),
        nhom: await d.nhomNhiemVu.findMany({ orderBy: { id: 'asc' } }),
        nhiemVu: await d.nhiemVu.findMany({ orderBy: { id: 'asc' } }),
        ky: await d.kyBaoCao.findMany(),
      };
      await dong();
      return ket;
    };
    const truoc = await chup();
    expect(truoc.taiKhoan).toHaveLength(1);
    for (let lan = 0; lan < 2; lan++) {
      const r = chay('cai-dat', tep, `${matKhauMoi()}\n`);
      expect(r.ma).toBe(0);
      // INFO-111 (đợt 6): màn hình chạy lại là đúng ba dòng này. Câu cũ "Tài khoản quantri đã có. Không thay đổi gì." từng
      // làm người chạy tưởng việc cập nhật không được làm; nay dòng đầu nói rõ về cơ sở dữ liệu, dòng hai chỉ nói về tài khoản.
      expect(r.ra.split('\n')).toEqual([
        'Cơ sở dữ liệu đã ở bản mới nhất.',
        'Tài khoản quantri đã có, giữ nguyên.',
        'Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri',
        '',
      ]);
      expect(r.ra).not.toContain('Không thay đổi gì');
      expect(r.loi).toBe('');
      expect(r.ra).not.toContain('Đã nạp danh mục');
      expect(await chup()).toEqual(truoc);
    }
  });
});

describe('npm run dat-lai-quan-tri', () => {
  it('CSDL chưa cài đặt → báo chạy cai-dat trước, mã lỗi 1, không lộ chi tiết kỹ thuật, KHÔNG để lại tệp cơ sở dữ liệu rỗng', () => {
    // Từ đợt 3 (mục 18.14, ghi chú INFO-36 của lượt kiểm toán đợt 2): đúng một câu, và không tạo tệp. Test đủ ở tests/dot3-lenh.test.ts.
    const chuaCai = path.join(thuMuc, 'lenh', 'chua-cai.db');
    const r = chay('dat-lai-quan-tri', chuaCai, `${matKhauMoi()}\n`);
    expect(r.ma).toBe(1);
    expect(r.loi.trim()).toBe('Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi chạy lại.');
    expect(r.ra).toBe('');
    expect(r.loi).not.toMatch(/at \w+ \(|node_modules|PrismaClient/);
    expect(existsSync(chuaCai)).toBe(false);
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

  it('nạp lần đầu: in đúng 8 tài khoản thử (6 của đơn vị, 2 của Ban) kèm mật khẩu tạm một lần; mật khẩu in ra đúng là mật khẩu trong CSDL', async () => {
    const r = chay('du-lieu-mau', tep);
    expect(r.loi).toBe('');
    expect(r.ma).toBe(0);
    expect(r.ra).toContain(`Đã tạo ${SO_DON_VI} đơn vị mẫu, ${SO_TAI_KHOAN} tài khoản mẫu. Đã có sẵn: 0.`);
    // Đợt 4: lệnh đọc thêm mocks/tai-san-mau.json và in số mục dự án, nhà đất đã nạp (đếm từ chính tệp đó).
    expect(SO_MUC_TAI_SAN).toBeGreaterThan(0);
    expect(r.ra).toContain(`Đã nạp ${SO_MUC_TAI_SAN} mục dự án, nhà đất mẫu.`);
    expect(r.ra).toContain('mật khẩu chỉ hiện MỘT lần');
    const dongThu = r.ra.split('\n').map((d) => /^(\S+)\s{2,}(\S+)\s{2,}(.+)$/.exec(d)).filter((m): m is RegExpExecArray => m !== null && /_mau/.test(m[1]!));
    expect(TAI_KHOAN_IN_MAT_KHAU).toHaveLength(8);
    expect(dongThu.map((m) => m[1]).sort()).toEqual(TAI_KHOAN_IN_MAT_KHAU);
    expect(new Set(dongThu.map((m) => m[2])).size).toBe(8);
    const d = await mo();
    for (const m of dongThu) {
      const tk = await d.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: m[1]! } });
      expect(await xacMinhMatKhau(tk.matKhauBam, m[2]!), m[1]).toBe(true);
      expect(tk.phaiDoiMatKhau).toBe(true);
      expect(tk.laMau).toBe(true);
      expect([...m[2]!].length).toBeGreaterThanOrEqual(10);
    }
    expect(await d.donVi.count({ where: { laMau: true } })).toBe(SO_DON_VI);
    expect(await d.taiKhoan.count({ where: { laMau: true } })).toBe(SO_TAI_KHOAN);
    expect(await d.taiKhoan.count({ where: { laMau: false } })).toBe(1);
    // Mục dự án, nhà đất mẫu đã vào CSDL, mọi mục thuộc đơn vị mẫu và mang cờ mẫu.
    expect(await d.mucTaiSan.count()).toBe(SO_MUC_TAI_SAN);
    expect(await d.mucTaiSan.count({ where: { OR: [{ laMau: false }, { donVi: { laMau: false } }] } })).toBe(0);
    await dong();
  });

  it('nạp lại: không tạo trùng, không in lại mật khẩu nào', async () => {
    const r = chay('du-lieu-mau', tep);
    expect(r.ma).toBe(0);
    expect(r.ra).toContain(`Đã tạo 0 đơn vị mẫu, 0 tài khoản mẫu. Đã có sẵn: ${SO_TAI_KHOAN}.`);
    expect(r.ra).toContain('Không tạo tài khoản thử mới.');
    expect(r.ra).toContain('Đã nạp 0 mục dự án, nhà đất mẫu.');
    expect(await (await mo()).mucTaiSan.count()).toBe(SO_MUC_TAI_SAN);
    expect(r.ra).not.toMatch(/xa_mau01\s+\S+/);
    expect(await (await mo()).taiKhoan.count()).toBe(SO_TAI_KHOAN + 1);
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
    expect(r2.ra).toContain(`Đã tạo ${SO_DON_VI} đơn vị mẫu, ${SO_TAI_KHOAN} tài khoản mẫu.`);
  });
});

describe('Các lệnh không đụng tới thư mục du-lieu/ của kho mã', () => {
  it('chạy xong, nq04/du-lieu vẫn như trước (CSDL thử nằm ở thư mục tạm)', () => {
    expect(lietKeDuLieu()).toEqual(tepTrongKhoTruoc);
    expect(existsSync(tep)).toBe(true);
    expect(tep.startsWith(GOC)).toBe(false);
  });

  it('kho tệp PDF của lượt test (THU_MUC_TEP, đợt 2) nằm trong thư mục tạm ngoài kho mã, không phải nq04/du-lieu/tep; lệnh chạy ở tiến trình con nhận đúng thư mục đó', () => {
    // tests/setup/moi-truong.ts đặt biến này trước khi nạp mã; chay() chuyển nguyên process.env cho tiến trình con.
    expect(process.env.THU_MUC_TEP).toBeTruthy();
    expect(env.THU_MUC_TEP).toBe(process.env.THU_MUC_TEP);
    expect(path.isAbsolute(env.THU_MUC_TEP)).toBe(true);
    expect(env.THU_MUC_TEP.startsWith(thuMuc + path.sep)).toBe(true);
    expect(env.THU_MUC_TEP.startsWith(GOC)).toBe(false);
    expect(existsSync(path.join(GOC, 'du-lieu', 'tep'))).toBe(tepTrongKhoTruoc.includes('tep'));
  });
});
