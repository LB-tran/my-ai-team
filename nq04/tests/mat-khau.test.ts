// Mật khẩu (ARCHITECTURE.md mục 6.2, 6.3 điểm 5 và 6, 9.1, 9.4; đặc tả 3.3.5, 12).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ARGON2_OPTIONS, bamMatKhau, canBamLai, sinhMatKhauTam, xacMinhMatKhau } from '@/auth/password';
import { MAT_KHAU_TOI_DA, MAT_KHAU_TOI_THIEU, kiemTraMatKhauMoi } from '@/core/mat-khau';
import { BANG, khachMoiCoMatKhau } from './helpers/bang-endpoint';
import type { NguCanhBang } from './helpers/bang-endpoint';
import { dungDanCu, matKhauMoi, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, setCookiePhien, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

let bo: BoThu;
let danCu: DanCu;
let nc: NguCanhBang;
let stt = 0;

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  nc = { bo, danCu, quanTri: await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau) };
});
afterAll(() => bo.dong());

const taiKhoanMoi = (them: { phaiDoiMatKhau?: boolean; tenDangNhap?: string } = {}) =>
  taoTaiKhoan(bo.db, { tenDangNhap: them.tenDangNhap ?? `bnc_mk${++stt}`, quyen: 'LANH_DAO', ...them });

describe('Chính sách mật khẩu mới (hàm thuần, trình duyệt và máy chủ dùng chung)', () => {
  it('tối thiểu 10 ký tự, tối đa 128', () => {
    expect(MAT_KHAU_TOI_THIEU).toBe(10);
    expect(MAT_KHAU_TOI_DA).toBe(128);
    expect(kiemTraMatKhauMoi('a'.repeat(9)).map((l) => l.ma)).toEqual(['QUA_NGAN']);
    expect(kiemTraMatKhauMoi('a'.repeat(10))).toEqual([]);
    expect(kiemTraMatKhauMoi('a'.repeat(128))).toEqual([]);
    expect(kiemTraMatKhauMoi('a'.repeat(129)).map((l) => l.ma)).toEqual(['QUA_DAI']);
    expect(kiemTraMatKhauMoi('').map((l) => l.ma)).toEqual(['QUA_NGAN']);
  });

  it('KHÔNG đòi chữ hoa, chữ số, ký tự đặc biệt (đặc tả chỉ yêu cầu độ dài)', () => {
    for (const mk of ['abcdefghij', '0123456789', 'ABCDEFGHIJ', 'mười chữ cái có dấu', '          ']) {
      expect(kiemTraMatKhauMoi(mk), mk).toEqual([]);
    }
  });

  it('đếm theo ký tự người dùng thấy, không theo đơn vị mã hóa', () => {
    // 9 ký tự có dấu ở dạng tách rời (NFD) dài hơn 10 đơn vị nhưng vẫn là 9 ký tự.
    const chin = 'ạ'.repeat(9).normalize('NFD');
    expect(chin.length).toBeGreaterThan(10);
    expect(kiemTraMatKhauMoi(chin).map((l) => l.ma)).toEqual(['QUA_NGAN']);
  });

  it('khác mật khẩu đang dùng, không trùng tên đăng nhập (không phân biệt hoa thường), không có ký tự điều khiển', () => {
    expect(kiemTraMatKhauMoi('matkhaucu01', { matKhauHienTai: 'matkhaucu01' }).map((l) => l.ma)).toEqual(['TRUNG_MAT_KHAU_CU']);
    expect(kiemTraMatKhauMoi('DUX_MAU_DAI01', { tenDangNhap: 'dux_mau_dai01' }).map((l) => l.ma)).toEqual(['TRUNG_TEN_DANG_NHAP']);
    expect(kiemTraMatKhauMoi('abcdefghi\u001bj').map((l) => l.ma)).toEqual(['KY_TU_DIEU_KHIEN']);
    expect(kiemTraMatKhauMoi('abcdefghi\u0000j').map((l) => l.ma)).toEqual(['KY_TU_DIEU_KHIEN']);
  });

  it('mọi câu báo lỗi bằng tiếng Việt, nói rõ sai gì', () => {
    expect(kiemTraMatKhauMoi('a'.repeat(9))[0]!.thongBao).toBe('Mật khẩu mới phải có tối thiểu 10 ký tự.');
    expect(kiemTraMatKhauMoi('a'.repeat(129))[0]!.thongBao).toBe('Mật khẩu mới không được dài quá 128 ký tự.');
  });
});

describe('Băm mật khẩu', () => {
  it('argon2id, bộ nhớ ≥ 19 MiB, ≥ 2 vòng, song song 1', async () => {
    expect(ARGON2_OPTIONS.memoryCost).toBeGreaterThanOrEqual(19 * 1024);
    expect(ARGON2_OPTIONS.timeCost).toBeGreaterThanOrEqual(2);
    expect(ARGON2_OPTIONS.parallelism).toBe(1);
    const mk = matKhauMoi();
    const bam = await bamMatKhau(mk);
    expect(bam).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(bam).not.toContain(mk);
    expect(await xacMinhMatKhau(bam, mk)).toBe(true);
    expect(await xacMinhMatKhau(bam, `${mk}x`)).toBe(false);
    // Mỗi lần băm một muối khác.
    expect(await bamMatKhau(mk)).not.toBe(bam);
    expect(canBamLai(bam)).toBe(false);
  });

  it('bản băm hỏng hoặc đầu vào khổng lồ: trả false, không ném lỗi', async () => {
    expect(await xacMinhMatKhau('khong-phai-ban-bam', 'abc')).toBe(false);
    expect(await xacMinhMatKhau('', 'abc')).toBe(false);
    expect(await xacMinhMatKhau(await bamMatKhau('abcdefghij'), 'a'.repeat(5000))).toBe(false);
  });

  it('cùng một mật khẩu có dấu gõ ở hai dạng Unicode (NFC, NFD) là một', async () => {
    const mk = 'mật khẩu của xã';
    const bam = await bamMatKhau(mk.normalize('NFD'));
    expect(await xacMinhMatKhau(bam, mk.normalize('NFC'))).toBe(true);
  });

  it('mọi tài khoản trong CSDL lưu bản băm argon2id, không lưu mật khẩu rõ', async () => {
    const ds = await bo.db.taiKhoan.findMany({ select: { matKhauBam: true } });
    expect(ds.length).toBeGreaterThan(0);
    for (const t of ds) expect(t.matKhauBam).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  });
});

describe('Mật khẩu tạm', () => {
  it('12 ký tự, không có ký tự dễ nhầm (0 O o 1 l I), có ít nhất một chữ và một số, không trùng nhau', () => {
    const ds = Array.from({ length: 2000 }, () => sinhMatKhauTam());
    for (const mk of ds) {
      expect(mk).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{12}$/);
      expect(mk).toMatch(/[2-9]/);
      expect(mk).toMatch(/[A-Za-z]/);
      expect(kiemTraMatKhauMoi(mk)).toEqual([]);
    }
    expect(new Set(ds).size).toBe(ds.length);
    // Mọi ký tự của bảng chữ đều xuất hiện: không có vị trí hay ký tự nào bị cố định.
    expect(new Set(ds.join('')).size).toBe(56);
  });
});

describe('Buộc đổi mật khẩu lần đầu (mục 6.3 điểm 5)', () => {
  const DUOC_GOI = new Set([
    'GET /api/he-thong/trang-thai',
    'POST /api/auth/login',
    'GET /api/auth/me',
    'POST /api/auth/logout',
    'POST /api/auth/change-password',
    'POST /api/auth/hoat-dong',
  ]);

  for (const dong of BANG) {
    const duoc = DUOC_GOI.has(dong.ten);
    it(`${dong.ten} → ${duoc ? 'được gọi' : '403 PASSWORD_CHANGE_REQUIRED'}`, async () => {
      // Quản trị là quyền rộng nhất: nếu quản trị còn bị chặn thì quyền nào cũng bị chặn.
      const k = await khachMoiCoMatKhau(bo, 'QUAN_TRI', { phaiDoiMatKhau: true });
      const res = await dong.goi(k, nc, false);
      if (duoc) {
        expect(res.status).toBeLessThan(300);
      } else {
        expect(res.status, JSON.stringify(res.body)).toBe(403);
        expect(maLoi(res)).toBe('PASSWORD_CHANGE_REQUIRED');
      }
    });
  }

  it('đơn vị chưa đổi mật khẩu không đọc được cả hồ sơ của chính mình', async () => {
    const tk = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu chưa đổi', 'dux_chuadoi', { phaiDoiMatKhau: true });
    const k = new Khach(bo.app);
    const vaoRes = await k.dangNhap(tk.tenDangNhap, tk.matKhau);
    expect(vaoRes.status).toBe(200);
    expect(vaoRes.body.data.toi.phaiDoiMatKhau).toBe(true);
    for (const url of ['/api/don-vi/cua-toi', `/api/don-vi/${tk.donViId}`]) {
      const res = await k.get(url);
      expect(res.status).toBe(403);
      expect(maLoi(res)).toBe('PASSWORD_CHANGE_REQUIRED');
    }
  });

  it('viết hoa, thêm dấu "/" hay đoạn lạ vào đường dẫn không lách được', async () => {
    const k = await khachMoiCoMatKhau(bo, 'QUAN_TRI', { phaiDoiMatKhau: true });
    const thu = [
      '/API/QUAN-TRI/TAI-KHOAN',
      '/api/quan-tri/tai-khoan/',
      '/api/Quan-Tri/Nhat-Ky',
      '/api//quan-tri/tai-khoan',
      '/api/auth/me/../../quan-tri/tai-khoan',
      '/api/auth/me%2f..%2f..%2fquan-tri%2ftai-khoan',
      '/api/auth/me;/quan-tri/tai-khoan',
      '/api/don-vi',
      '/api/don-vi?x=/api/auth/me',
    ];
    for (const url of thu) {
      const res = await k.get(url);
      expect(res.status, url).not.toBe(200);
      expect([403, 404, 400], url).toContain(res.status);
    }
  });

  it('đổi xong thì làm việc được; mật khẩu tạm không còn dùng được', async () => {
    const tk = await taiKhoanMoi({ phaiDoiMatKhau: true });
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    expect(maLoi(await k.get('/api/don-vi'))).toBe('PASSWORD_CHANGE_REQUIRED');
    const moi = matKhauMoi();
    const doi = await k.doiMatKhau(tk.matKhau, moi);
    expect(doi.status).toBe(200);
    expect(doi.body.data.toi.phaiDoiMatKhau).toBe(false);
    expect((await k.get('/api/don-vi')).status).toBe(200);
    expect(maLoi(await new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau))).toBe('INVALID_CREDENTIALS');
    const lai = await new Khach(bo.app).dangNhap(tk.tenDangNhap, moi);
    expect(lai.status).toBe(200);
    expect(lai.body.data.toi.phaiDoiMatKhau).toBe(false);
    const t = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: tk.id } });
    expect(t.phaiDoiMatKhau).toBe(false);
    expect(t.doiMatKhauLuc).not.toBeNull();
  });

  it('không tự bỏ được cờ phải đổi mật khẩu bằng cách "đổi" sang chính mật khẩu tạm', async () => {
    const tk = await taiKhoanMoi({ phaiDoiMatKhau: true });
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const res = await k.doiMatKhau(tk.matKhau, tk.matKhau);
    expect(res.status).toBe(400);
    expect(res.body.error.details[0]).toEqual({ path: 'matKhauMoi', message: 'Mật khẩu mới phải khác mật khẩu đang dùng.' });
    expect((await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: tk.id } })).phaiDoiMatKhau).toBe(true);
  });
});

describe('Đổi mật khẩu qua API', () => {
  it('mật khẩu mới dưới 10 ký tự → 400 tại matKhauMoi; đúng 10 ký tự → được', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const ngan = await k.doiMatKhau(tk.matKhau, 'b'.repeat(9));
    expect(ngan.status).toBe(400);
    expect(ngan.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Mật khẩu mới phải có tối thiểu 10 ký tự.',
      details: [{ path: 'matKhauMoi', message: 'Mật khẩu mới phải có tối thiểu 10 ký tự.' }],
    });
    expect((await k.doiMatKhau(tk.matKhau, 'b'.repeat(10))).status).toBe(200);
  });

  it('129 ký tự → 400; 128 ký tự → được và đăng nhập lại được', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    expect((await k.doiMatKhau(tk.matKhau, 'c'.repeat(129))).status).toBe(400);
    const dai = `${matKhauMoi()}${'d'.repeat(112)}`;
    expect(dai).toHaveLength(128);
    expect((await k.doiMatKhau(tk.matKhau, dai)).status).toBe(200);
    expect((await new Khach(bo.app).dangNhap(tk.tenDangNhap, dai)).status).toBe(200);
  });

  it('trùng tên đăng nhập (kể cả viết hoa) → 400', async () => {
    const tk = await taiKhoanMoi({ tenDangNhap: 'bnc_ten_dai_hon_muoi' });
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (const mk of ['bnc_ten_dai_hon_muoi', 'BNC_TEN_DAI_HON_MUOI']) {
      const res = await k.doiMatKhau(tk.matKhau, mk);
      expect(res.status).toBe(400);
      expect(cauLoi(res)).toBe('Mật khẩu mới không được trùng tên đăng nhập.');
    }
  });

  it('sai mật khẩu hiện tại → 400 tại matKhauHienTai (không phải 401), mật khẩu không đổi', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const res = await k.doiMatKhau(`${tk.matKhau}x`, matKhauMoi());
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([{ path: 'matKhauHienTai', message: 'Mật khẩu hiện tại chưa đúng.' }]);
    expect((await new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau)).status).toBe(200);
  });

  it('đổi xong: phiên cũ và mọi phiên khác của tài khoản bị thu hồi, yêu cầu hiện tại nhận phiên mới', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const mayKhac = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const tokenCu = k.token!;
    const csrfCu = k.csrf!;
    const moi = matKhauMoi();
    const res = await k.doiMatKhau(tk.matKhau, moi);
    expect(res.status).toBe(200);
    expect(setCookiePhien(res)).toMatch(/HttpOnly/i);
    expect(k.token).not.toBe(tokenCu);
    expect(k.csrf).not.toBe(csrfCu);
    expect((await k.get('/api/auth/me')).status).toBe(200);
    expect((await new Khach(bo.app).get('/api/auth/me', { cookie: tokenCu })).status).toBe(401);
    expect((await mayKhac.get('/api/auth/me')).status).toBe(401);
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoanId: tk.id } })).toBe(1);
  });

  it('phản hồi đổi mật khẩu không chứa mật khẩu hay bản băm', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const moi = matKhauMoi();
    const res = await k.doiMatKhau(tk.matKhau, moi);
    const than = JSON.stringify(res.body);
    expect(than).not.toContain(moi);
    expect(than).not.toContain(tk.matKhau);
    expect(than).not.toContain('argon2');
    expect(than).not.toContain('matKhauBam');
    expect(Object.keys(res.body.data).sort()).toEqual(['csrfToken', 'toi']);
  });

  it('mật khẩu có dấu tiếng Việt, khoảng trắng: đổi được và đăng nhập được ở cả hai dạng Unicode', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const moi = ` Trống đồng ${matKhauMoi()} `;
    expect((await k.doiMatKhau(tk.matKhau, moi)).status).toBe(200);
    expect((await new Khach(bo.app).dangNhap(tk.tenDangNhap, moi.normalize('NFD'))).status).toBe(200);
    expect((await new Khach(bo.app).dangNhap(tk.tenDangNhap, moi.normalize('NFC'))).status).toBe(200);
    // Khoảng trắng hai đầu là một phần của mật khẩu: bỏ đi thì sai.
    expect(maLoi(await new Khach(bo.app).dangNhap(tk.tenDangNhap, moi.trim()))).toBe('INVALID_CREDENTIALS');
  });

  it('thiếu trường, thừa trường, sai kiểu → 400', async () => {
    const tk = await taiKhoanMoi();
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    for (const b of [{}, { matKhauHienTai: tk.matKhau }, { matKhauMoi: matKhauMoi() }, { matKhauHienTai: tk.matKhau, matKhauMoi: 123 }, { matKhauHienTai: tk.matKhau, matKhauMoi: matKhauMoi(), tenDangNhap: 'quantri' }]) {
      const res = await k.post('/api/auth/change-password', b);
      expect(res.status, JSON.stringify(Object.keys(b))).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
  });
});

describe('Mật khẩu tạm do quản trị cấp', () => {
  it('cấp tài khoản của Ban: mật khẩu tạm đăng nhập được, buộc đổi, đổi xong làm việc được', async () => {
    const cap = await nc.quanTri.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'BNC_Moi_Cap', hoTen: '  Cán bộ   mẫu mới ', quyen: 'THAM_DINH' });
    expect(cap.status).toBe(201);
    const { taiKhoan, matKhauTam } = cap.body.data as { taiKhoan: { tenDangNhap: string; hoTen: string; phaiDoiMatKhau: boolean; trangThai: string }; matKhauTam: string };
    expect(taiKhoan.tenDangNhap).toBe('bnc_moi_cap');
    expect(taiKhoan.hoTen).toBe('Cán bộ mẫu mới');
    expect(taiKhoan.phaiDoiMatKhau).toBe(true);
    expect(taiKhoan.trangThai).toBe('CHUA_DANG_NHAP');
    expect(matKhauTam).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{12}$/);

    const k = new Khach(bo.app);
    const vaoRes = await k.dangNhap('bnc_moi_cap', matKhauTam);
    expect(vaoRes.status).toBe(200);
    expect(vaoRes.body.data.toi.phaiDoiMatKhau).toBe(true);
    expect(maLoi(await k.get('/api/don-vi'))).toBe('PASSWORD_CHANGE_REQUIRED');
    expect((await k.doiMatKhau(matKhauTam, matKhauMoi())).status).toBe(200);
    expect((await k.get('/api/don-vi')).status).toBe(200);
  });
});
