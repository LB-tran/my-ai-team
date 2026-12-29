// Quản trị tài khoản: cấp, khóa, mở khóa, đặt lại, cấp lại hàng loạt, danh sách (ARCHITECTURE.md mục 6.7; đặc tả 3.3.5, 3.3.6).
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { TaiKhoan } from '@/core/kieu';
import { datDongHo } from '@/core/thoi-gian';
import { dungDanCu, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { docPhieu, taiPhieu } from './helpers/phieu';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const TK = '/api/quan-tri/tai-khoan';
const COT_TAI_KHOAN = ['dangNhapCuoiLuc', 'donVi', 'hoTen', 'id', 'khoaDen', 'laMau', 'phaiDoiMatKhau', 'quyen', 'taoLuc', 'tenDangNhap', 'trangThai'];

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;
let n = 0;
const moi = (): string => String(++n).padStart(3, '0');

async function donViMoi(): Promise<TaiKhoanThu & { tenDonVi: string }> {
  const s = moi();
  return taoDonViCoTaiKhoan(bo.db, `Xã Mẫu quản ${s}`, `dux_quan${s}`);
}
const nhatKyCuoi = (hanhDong: string) => bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong }, orderBy: { id: 'desc' } });
const bamCua = async (id: number): Promise<string> => (await bo.db.taiKhoan.findUniqueOrThrow({ where: { id } })).matKhauBam;

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
});
afterEach(() => datDongHo(null));
afterAll(() => bo.dong());

describe('Cấp tài khoản cho cán bộ Ban', () => {
  it('201: trả tài khoản và mật khẩu tạm đúng một lần; tài khoản mới phải đổi mật khẩu ở lần đăng nhập đầu', async () => {
    const s = moi();
    const res = await qt.post(TK, { tenDangNhap: `  BNC_CanBo${s} `, hoTen: `  Cán   bộ mẫu ${s} `, quyen: 'THAM_DINH' });
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect(Object.keys(res.body.data).sort()).toEqual(['matKhauTam', 'taiKhoan']);
    const tk = res.body.data.taiKhoan as TaiKhoan;
    expect(Object.keys(tk).sort()).toEqual(COT_TAI_KHOAN);
    expect(tk).toMatchObject({ tenDangNhap: `bnc_canbo${s}`, hoTen: `Cán bộ mẫu ${s}`, quyen: 'THAM_DINH', donVi: null, trangThai: 'CHUA_DANG_NHAP', phaiDoiMatKhau: true, laMau: false });
    const mk = res.body.data.matKhauTam as string;
    expect(mk).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{12}$/);

    const k = new Khach(bo.app);
    const dn = await k.dangNhap(`bnc_canbo${s}`, mk);
    expect(dn.status).toBe(200);
    expect(dn.body.data.toi).toMatchObject({ quyen: 'THAM_DINH', phaiDoiMatKhau: true, tenHienThi: `Cán bộ mẫu ${s}` });
    expect(maLoi(await k.get('/api/don-vi'))).toBe('PASSWORD_CHANGE_REQUIRED');

    const nk = await nhatKyCuoi('tai_khoan.tao');
    expect(nk).toMatchObject({ tenDangNhap: 'quantri', doiTuong: `tai_khoan:${tk.id}`, chiTiet: { tenDangNhap: `bnc_canbo${s}`, hoTen: `Cán bộ mẫu ${s}`, quyen: 'THAM_DINH' } });
    expect(JSON.stringify(nk)).not.toContain(mk);
    // Mật khẩu tạm không lấy lại được ở đâu nữa.
    const ds = await qt.get(`${TK}?tuKhoa=bnc_canbo${s}`);
    expect(JSON.stringify(ds.body)).not.toContain(mk);
    expect(JSON.stringify(ds.body)).not.toMatch(/matKhauBam|matKhauTam|"matKhau"|argon2/i);
  });

  it('cấp được cả ba quyền của Ban; không cấp được quyền Đơn vị hay quyền lạ', async () => {
    for (const quyen of ['THAM_DINH', 'LANH_DAO', 'QUAN_TRI']) {
      const res = await qt.post(TK, { tenDangNhap: `bnc_q${moi()}`, hoTen: 'Cán bộ mẫu', quyen });
      expect(res.status, quyen).toBe(201);
      expect(res.body.data.taiKhoan.quyen).toBe(quyen);
    }
    for (const quyen of ['DON_VI', 'ADMIN', 'quan_tri', '', null, 3, ['QUAN_TRI']]) {
      const s = moi();
      const res = await qt.post(TK, { tenDangNhap: `bnc_x${s}`, hoTen: 'Cán bộ mẫu', quyen });
      expect(res.status, String(quyen)).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
      expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: `bnc_x${s}` } })).toBe(0);
    }
  });

  it('tên đăng nhập trùng (không phân biệt hoa thường), kể cả trùng tài khoản đơn vị → 409 CONFLICT', async () => {
    const dv = await donViMoi();
    for (const ten of ['quantri', 'QuanTri', dv.tenDangNhap, dv.tenDangNhap.toUpperCase(), danCu.thamDinh.tenDangNhap]) {
      const res = await qt.post(TK, { tenDangNhap: ten, hoTen: 'Cán bộ mẫu', quyen: 'LANH_DAO' });
      expect(res.status, ten).toBe(409);
      expect(maLoi(res)).toBe('CONFLICT');
      expect(cauLoi(res)).toBe('Tên đăng nhập này đã có người dùng.');
    }
    // Tài khoản quantri không bị ghi đè.
    expect((await new Khach(bo.app).dangNhap('quantri', danCu.quanTri.matKhau)).status).toBe(200);
  });

  it('tên đăng nhập sai quy tắc → 400 tại tenDangNhap; họ tên trống hoặc dài hơn 100 ký tự → 400 tại hoTen', async () => {
    for (const ten of ['ab', 'cán_bộ', 'bnc canbo', '-bnc', 'a'.repeat(51), '<b>bnc</b>', "bnc'--"]) {
      const res = await qt.post(TK, { tenDangNhap: ten, hoTen: 'Cán bộ mẫu', quyen: 'LANH_DAO' });
      expect(res.status, ten).toBe(400);
      expect(res.body.error.details[0].path).toBe('tenDangNhap');
    }
    for (const hoTen of ['', '   ', 'A'.repeat(101)]) {
      const res = await qt.post(TK, { tenDangNhap: `bnc_ht${moi()}`, hoTen, quyen: 'LANH_DAO' });
      expect(res.status, JSON.stringify(hoTen)).toBe(400);
      expect(res.body.error.details[0].path).toBe('hoTen');
    }
    expect((await qt.post(TK, { tenDangNhap: `bnc_ht${moi()}`, hoTen: 'A'.repeat(100), quyen: 'LANH_DAO' })).status).toBe(201);
  });

  it('họ tên chứa thẻ HTML được lưu nguyên văn như chữ', async () => {
    const hoTen = '<img src=x onerror=alert(1)> Cán bộ mẫu';
    const res = await qt.post(TK, { tenDangNhap: `bnc_html${moi()}`, hoTen, quyen: 'LANH_DAO' });
    expect(res.status).toBe(201);
    expect(res.body.data.taiKhoan.hoTen).toBe(hoTen);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
  });
});

describe('Khóa và mở khóa', () => {
  it('khóa: 200, trạng thái BI_KHOA; mật khẩu đúng cũng không vào được (ACCOUNT_DISABLED); phiên đang mở bị thu hồi', async () => {
    const dv = await donViMoi();
    const dangMo = await vao(bo.app, dv.tenDangNhap, dv.matKhau);
    const res = await qt.post(`${TK}/${dv.id}/khoa`);
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data).sort()).toEqual(COT_TAI_KHOAN);
    expect(res.body.data.trangThai).toBe('BI_KHOA');
    expect((await dangMo.get('/api/auth/me')).status).toBe(401);
    const dn = await new Khach(bo.app).dangNhap(dv.tenDangNhap, dv.matKhau);
    expect(dn.status).toBe(401);
    expect(maLoi(dn)).toBe('ACCOUNT_DISABLED');
    const nk = await nhatKyCuoi('tai_khoan.khoa');
    expect(nk).toMatchObject({ tenDangNhap: 'quantri', doiTuong: `tai_khoan:${dv.id}`, chiTiet: { tenDangNhap: dv.tenDangNhap, soPhienThuHoi: 1 } });
  });

  it('khóa lần hai: vẫn 200, không ghi thêm nhật ký', async () => {
    const dv = await donViMoi();
    await qt.post(`${TK}/${dv.id}/khoa`);
    const truoc = await bo.db.nhatKy.count({ where: { hanhDong: 'tai_khoan.khoa' } });
    const res = await qt.post(`${TK}/${dv.id}/khoa`);
    expect(res.status).toBe(200);
    expect(res.body.data.trangThai).toBe('BI_KHOA');
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'tai_khoan.khoa' } })).toBe(truoc);
  });

  it('không tự khóa được tài khoản của mình → 409 INVALID_STATE', async () => {
    const res = await qt.post(`${TK}/${danCu.quanTri.id}/khoa`);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('INVALID_STATE');
    expect(cauLoi(res)).toBe('Không thể tự khóa tài khoản của mình.');
    expect((await qt.get('/api/auth/me')).status).toBe(200);
  });

  it('hai quản trị khóa lẫn nhau cùng lúc: không bao giờ hết quản trị đang hoạt động', async () => {
    const rieng = await dungUngDung();
    try {
      const dc = await dungDanCu(rieng);
      for (let lan = 0; lan < 8; lan++) {
        const b = await taoTaiKhoan(rieng.db, { tenDangNhap: `bnc_qtb${lan}`, quyen: 'QUAN_TRI' });
        const a = await taoTaiKhoan(rieng.db, { tenDangNhap: `bnc_qta${lan}`, quyen: 'QUAN_TRI' });
        // Chỉ để lại đúng hai quản trị đang hoạt động: a và b.
        await rieng.db.$transaction((tx) => tx.taiKhoan.updateMany({ where: { quyen: 'QUAN_TRI', id: { notIn: [a.id, b.id] } }, data: { biKhoa: true } }));
        const ka = await vao(rieng.app, a.tenDangNhap, a.matKhau);
        const kb = await vao(rieng.app, b.tenDangNhap, b.matKhau);
        const [ra, rb] = await Promise.all([ka.post(`${TK}/${b.id}/khoa`), kb.post(`${TK}/${a.id}/khoa`)]);
        const conHoatDong = await rieng.db.taiKhoan.count({ where: { quyen: 'QUAN_TRI', biKhoa: false } });
        expect(conHoatDong, `lần ${lan}: ${ra.status}/${rb.status}`).toBe(1);
        expect([ra.status, rb.status].filter((s) => s === 200)).toHaveLength(1);
        const hong = ra.status === 200 ? rb : ra;
        expect([401, 409]).toContain(hong.status);
      }
      void dc;
    } finally {
      await rieng.dong();
    }
  });

  it('quản trị đang hoạt động cuối cùng không bị khóa được (kiểm ở tầng dịch vụ, người gọi là quản trị đã bị khóa)', async () => {
    const rieng = await dungUngDung();
    try {
      const dc = await dungDanCu(rieng);
      const b = await taoTaiKhoan(rieng.db, { tenDangNhap: 'bnc_qt_hai', quyen: 'QUAN_TRI' });
      const nguoi = { taiKhoanId: b.id, tenDangNhap: b.tenDangNhap, quyen: 'QUAN_TRI' as const, donViId: null, ip: null };
      await rieng.db.$transaction((tx) => tx.taiKhoan.update({ where: { id: b.id }, data: { biKhoa: true } }));
      await expect(rieng.dv.taiKhoan.khoa(dc.quanTri.id, nguoi)).rejects.toMatchObject({ code: 'INVALID_STATE', message: 'Không thể khóa tài khoản quản trị đang hoạt động cuối cùng.' });
      expect((await rieng.db.taiKhoan.findUniqueOrThrow({ where: { id: dc.quanTri.id } })).biKhoa).toBe(false);
    } finally {
      await rieng.dong();
    }
  });

  it('mở khóa: bỏ khóa của quản trị và cả tạm khóa do nhập sai; mật khẩu cũ dùng lại được', async () => {
    const dv = await donViMoi();
    for (let i = 0; i < 5; i++) await new Khach(bo.app).dangNhap(dv.tenDangNhap, `${dv.matKhau}-sai`);
    expect(maLoi(await new Khach(bo.app).dangNhap(dv.tenDangNhap, dv.matKhau))).toBe('ACCOUNT_TEMP_LOCKED');
    const ds = await qt.get(`${TK}?trangThai=TAM_KHOA&tuKhoa=${dv.tenDangNhap}`);
    expect(ds.body.data).toHaveLength(1);
    expect(ds.body.data[0].khoaDen).not.toBeNull();
    await qt.post(`${TK}/${dv.id}/khoa`);

    const res = await qt.post(`${TK}/${dv.id}/mo-khoa`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ trangThai: 'CHUA_DANG_NHAP', khoaDen: null });
    const sau = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: dv.id } });
    expect(sau).toMatchObject({ biKhoa: false, khoaDen: null, soLanSai: 0 });
    expect((await new Khach(bo.app).dangNhap(dv.tenDangNhap, dv.matKhau)).status).toBe(200);
    const nk = await nhatKyCuoi('tai_khoan.mo_khoa');
    expect(nk).toMatchObject({ doiTuong: `tai_khoan:${dv.id}`, chiTiet: { tenDangNhap: dv.tenDangNhap, trangThaiTruoc: 'BI_KHOA' } });
  });

  it('mã số không tồn tại → 404; mã số sai dạng → 400', async () => {
    for (const hanhDong of ['khoa', 'mo-khoa', 'dat-lai-mat-khau']) {
      const res = await qt.post(`${TK}/999999/${hanhDong}`);
      expect(res.status, hanhDong).toBe(404);
      expect(maLoi(res)).toBe('NOT_FOUND');
      for (const id of ['0', '-1', 'abc', '1.5', '1e3', '9999999999', '1%20OR%201=1']) {
        expect((await qt.post(`${TK}/${id}/${hanhDong}`)).status, `${hanhDong} ${id}`).toBe(400);
      }
    }
  });
});

describe('Đặt lại mật khẩu', () => {
  it('trả mật khẩu tạm MỚI; không bao giờ cho xem mật khẩu cũ; mật khẩu cũ hết hiệu lực; phiên cũ bị thu hồi', async () => {
    const dv = await donViMoi();
    const dangMo = await vao(bo.app, dv.tenDangNhap, dv.matKhau);
    const bamCu = await bamCua(dv.id);
    const res = await qt.post(`${TK}/${dv.id}/dat-lai-mat-khau`);
    expect(res.status).toBe(200);
    const mk = res.body.data.matKhauTam as string;
    expect(mk).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{12}$/);
    expect(mk).not.toBe(dv.matKhau);
    expect(res.text).not.toContain(dv.matKhau);
    expect(res.text).not.toContain(bamCu);
    expect(res.text).not.toMatch(/argon2/);
    expect(res.body.data.taiKhoan).toMatchObject({ id: dv.id, phaiDoiMatKhau: true });
    expect(await bamCua(dv.id)).not.toBe(bamCu);

    expect((await dangMo.get('/api/auth/me')).status).toBe(401);
    expect(maLoi(await new Khach(bo.app).dangNhap(dv.tenDangNhap, dv.matKhau))).toBe('INVALID_CREDENTIALS');
    const k = new Khach(bo.app);
    expect((await k.dangNhap(dv.tenDangNhap, mk)).body.data.toi.phaiDoiMatKhau).toBe(true);
    const nk = await nhatKyCuoi('tai_khoan.dat_lai_mat_khau');
    expect(nk).toMatchObject({ tenDangNhap: 'quantri', doiTuong: `tai_khoan:${dv.id}`, chiTiet: { tenDangNhap: dv.tenDangNhap, soPhienThuHoi: 1 } });
    expect(JSON.stringify(nk)).not.toContain(mk);
  });

  it('hai lần đặt lại cho hai mật khẩu khác nhau; mật khẩu của lần trước hết dùng được', async () => {
    const dv = await donViMoi();
    const a = (await qt.post(`${TK}/${dv.id}/dat-lai-mat-khau`)).body.data.matKhauTam as string;
    const b = (await qt.post(`${TK}/${dv.id}/dat-lai-mat-khau`)).body.data.matKhauTam as string;
    expect(a).not.toBe(b);
    expect((await new Khach(bo.app).dangNhap(dv.tenDangNhap, a)).status).toBe(401);
    expect((await new Khach(bo.app).dangNhap(dv.tenDangNhap, b)).status).toBe(200);
  });

  it('đặt lại xóa tạm khóa do nhập sai nhưng KHÔNG mở khóa của quản trị', async () => {
    const dv = await donViMoi();
    for (let i = 0; i < 5; i++) await new Khach(bo.app).dangNhap(dv.tenDangNhap, `${dv.matKhau}-sai`);
    const mk = (await qt.post(`${TK}/${dv.id}/dat-lai-mat-khau`)).body.data.matKhauTam as string;
    expect((await new Khach(bo.app).dangNhap(dv.tenDangNhap, mk)).status).toBe(200);

    const biKhoa = await donViMoi();
    await qt.post(`${TK}/${biKhoa.id}/khoa`);
    const res = await qt.post(`${TK}/${biKhoa.id}/dat-lai-mat-khau`);
    expect(res.status).toBe(200);
    expect(res.body.data.taiKhoan.trangThai).toBe('BI_KHOA');
    expect(maLoi(await new Khach(bo.app).dangNhap(biKhoa.tenDangNhap, res.body.data.matKhauTam as string))).toBe('ACCOUNT_DISABLED');
  });

  it('không đặt lại mật khẩu của chính mình ở đây → 409, mật khẩu không đổi', async () => {
    const bam = await bamCua(danCu.quanTri.id);
    const res = await qt.post(`${TK}/${danCu.quanTri.id}/dat-lai-mat-khau`);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('INVALID_STATE');
    expect(await bamCua(danCu.quanTri.id)).toBe(bam);
    expect((await qt.get('/api/auth/me')).status).toBe(200);
  });

  it('thân yêu cầu có khóa lạ (ví dụ tự đặt mật khẩu) → 400, mật khẩu không đổi', async () => {
    const dv = await donViMoi();
    const bam = await bamCua(dv.id);
    const res = await qt.post(`${TK}/${dv.id}/dat-lai-mat-khau`, { matKhauMoi: 'mat-khau-tu-chon-123' });
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('VALIDATION_ERROR');
    expect(await bamCua(dv.id)).toBe(bam);
  });
});

describe('Cấp lại mật khẩu hàng loạt', () => {
  it('đổi mật khẩu mọi tài khoản đã chọn, thu hồi phiên, trả token phiếu giao (không trả mật khẩu)', async () => {
    const ds = [await donViMoi(), await donViMoi(), await donViMoi()];
    const ngoai = await donViMoi();
    const dangMo = await vao(bo.app, ds[0]!.tenDangNhap, ds[0]!.matKhau);
    const bamNgoai = await bamCua(ngoai.id);
    const res = await qt.post(`${TK}/cap-lai-hang-loat`, { ids: ds.map((d) => d.id) });
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data).sort()).toEqual(['phieu', 'soTaiKhoan']);
    expect(res.body.data.soTaiKhoan).toBe(3);
    expect(res.text).not.toMatch(/matKhau|argon2/i);
    expect((await dangMo.get('/api/auth/me')).status).toBe(401);
    for (const d of ds) {
      expect(maLoi(await new Khach(bo.app).dangNhap(d.tenDangNhap, d.matKhau))).toBe('INVALID_CREDENTIALS');
      expect((await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: d.id } })).phaiDoiMatKhau).toBe(true);
    }
    expect(await bamCua(ngoai.id)).toBe(bamNgoai);
    const phieu = docPhieu((await taiPhieu(qt, res.body.data.phieu.token as string)).body as Buffer);
    expect(phieu).toHaveLength(3);
    const nk = await nhatKyCuoi('tai_khoan.cap_lai_hang_loat');
    expect(nk.chiTiet).toMatchObject({ soTaiKhoan: 3, soPhienThuHoi: 1 });
    expect(JSON.stringify(nk)).not.toMatch(new RegExp(phieu.map((p) => p.matKhauTam).join('|')));
  });

  it('tất cả hoặc không: có một mã số không tồn tại → 400, không mật khẩu nào bị đổi', async () => {
    const ds = [await donViMoi(), await donViMoi()];
    const bam = await Promise.all(ds.map((d) => bamCua(d.id)));
    const res = await qt.post(`${TK}/cap-lai-hang-loat`, { ids: [ds[0]!.id, 987654, ds[1]!.id] });
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('VALIDATION_ERROR');
    expect(await Promise.all(ds.map((d) => bamCua(d.id)))).toEqual(bam);
    for (const d of ds) expect((await new Khach(bo.app).dangNhap(d.tenDangNhap, d.matKhau)).status).toBe(200);
  });

  it('danh sách có tài khoản của chính mình → 400, không đổi gì', async () => {
    const dv = await donViMoi();
    const bam = await bamCua(dv.id);
    const res = await qt.post(`${TK}/cap-lai-hang-loat`, { ids: [dv.id, danCu.quanTri.id] });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe('ids');
    expect(await bamCua(dv.id)).toBe(bam);
    expect((await qt.get('/api/auth/me')).status).toBe(200);
  });

  it('danh sách rỗng, trùng, hơn 500 mã, mã sai kiểu, khóa lạ → 400', async () => {
    const dv = await donViMoi();
    const bam = await bamCua(dv.id);
    const xau: unknown[] = [
      { ids: [] },
      { ids: [dv.id, dv.id] },
      { ids: Array.from({ length: 501 }, (_, i) => i + 1) },
      { ids: [String(dv.id)] },
      { ids: [dv.id, 0] },
      { ids: [dv.id, -1] },
      { ids: [dv.id, 1.5] },
      { ids: [dv.id, 1e12] },
      { ids: dv.id },
      { ids: [dv.id], tatCa: true },
      {},
      { ids: [[dv.id]] },
    ];
    for (const than of xau) {
      const res = await qt.post(`${TK}/cap-lai-hang-loat`, than);
      expect(res.status, JSON.stringify(than).slice(0, 60)).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
    expect(await bamCua(dv.id)).toBe(bam);
  });

  it('đúng 500 tài khoản trong một lần thì được (giới hạn trên)', async () => {
    // Dựng 500 tài khoản bằng một lần chèn, dùng chung một bản băm (chỉ để có dòng trong CSDL).
    const rieng = await dungUngDung();
    try {
      const dc = await dungDanCu(rieng);
      const bam = await bamCua(danCu.donViA.id);
      await rieng.db.$transaction((tx) => tx.taiKhoan.createMany({ data: Array.from({ length: 500 }, (_, i) => ({ tenDangNhap: `bnc_nhieu${i}`, matKhauBam: bam, quyen: 'LANH_DAO' as const, hoTen: `Cán bộ mẫu ${i}` })) }));
      const ids = (await rieng.db.taiKhoan.findMany({ where: { tenDangNhap: { startsWith: 'bnc_nhieu' } }, select: { id: true } })).map((t) => t.id);
      const k = await vao(rieng.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
      const t0 = performance.now();
      const res = await k.post(`${TK}/cap-lai-hang-loat`, { ids });
      expect(res.status, JSON.stringify(res.body)).toBe(200);
      expect(res.body.data.soTaiKhoan).toBe(500);
      const phieu = docPhieu((await taiPhieu(k, res.body.data.phieu.token as string)).body as Buffer);
      expect(phieu).toHaveLength(500);
      expect(new Set(phieu.map((p) => p.matKhauTam)).size).toBe(500);
      expect(performance.now() - t0).toBeLessThan(120_000);
      expect(await rieng.db.taiKhoan.count({ where: { matKhauBam: bam } })).toBe(0);
    } finally {
      await rieng.dong();
    }
  });
});

describe('Danh sách tài khoản', () => {
  let rieng: BoThu;
  let k: Khach;
  beforeAll(async () => {
    rieng = await dungUngDung();
    const dc = await dungDanCu(rieng);
    await taoDonViCoTaiKhoan(rieng.db, 'Sở Mẫu Đông', 'so_maudong', { loai: 'SO_NGANH' });
    await taoDonViCoTaiKhoan(rieng.db, 'Cơ quan Mẫu 100%', 'coquan_mau100', { loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.2' });
    await taoDonViCoTaiKhoan(rieng.db, 'Xã Mẫu a_b', 'dux_gachduoi');
    await taoDonViCoTaiKhoan(rieng.db, 'Xã Mẫu axb', 'dux_khonggach');
    for (let i = 1; i <= 25; i++) await taoDonVi25(rieng, i);
    k = await vao(rieng.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
  });
  afterAll(() => rieng.dong());

  async function taoDonVi25(b: BoThu, i: number): Promise<void> {
    const dv = await b.db.$transaction((tx) => tx.donVi.create({ data: { ten: `Phường Mẫu ${String(i).padStart(2, '0')}`, tenKhongDau: `phuong mau ${String(i).padStart(2, '0')}`, loai: 'XA_PHUONG' } }));
    await b.db.$transaction((tx) => tx.taiKhoan.create({ data: { tenDangNhap: `dup_mau${String(i).padStart(2, '0')}`, matKhauBam: 'x', quyen: 'DON_VI', donViId: dv.id } }));
  }
  const lay = async (qs: string) => (await k.get(`${TK}?${qs}`)).body as { data: TaiKhoan[]; meta: { page: number; pageSize: number; total: number } };

  it('mỗi dòng chỉ có các trường của hợp đồng: không bản băm, không số lần sai', async () => {
    const res = await k.get(`${TK}?pageSize=100`);
    expect(res.status).toBe(200);
    for (const t of res.body.data as TaiKhoan[]) expect(Object.keys(t).sort()).toEqual(COT_TAI_KHOAN);
    expect(res.text).not.toMatch(/matKhauBam|matKhauTam|"matKhau"|argon2|soLanSai|tokenBam|csrf/i);
    expect(res.body.meta).toEqual({ page: 1, pageSize: 100, total: 34 });
  });

  it('lọc theo quyền, loại đơn vị, trạng thái', async () => {
    expect((await lay('quyen=QUAN_TRI')).data.map((t) => t.tenDangNhap)).toEqual(['quantri']);
    expect((await lay('quyen=DON_VI')).meta.total).toBe(31);
    expect((await lay('loaiDonVi=SO_NGANH')).data.map((t) => t.tenDangNhap)).toEqual(['so_maudong']);
    expect((await lay('loaiDonVi=CO_QUAN_RIENG')).data.map((t) => t.donVi?.ten)).toEqual(['Cơ quan Mẫu 100%']);
    expect((await lay('trangThai=BINH_THUONG')).data.map((t) => t.tenDangNhap)).toEqual(['quantri']);
    expect((await lay('trangThai=BI_KHOA')).meta.total).toBe(0);
    for (const qs of ['quyen=ADMIN', 'loaiDonVi=XA', 'trangThai=KHOA', 'sapXep=id', 'quyen=DON_VI&quyen=QUAN_TRI']) {
      expect((await k.get(`${TK}?${qs}`)).status, qs).toBe(400);
    }
  });

  it('tìm theo tên không dấu, tên đăng nhập, họ tên; không phân biệt hoa thường và dấu', async () => {
    expect((await lay(`tuKhoa=${encodeURIComponent('sở mẫu đông')}`)).data.map((t) => t.tenDangNhap)).toEqual(['so_maudong']);
    expect((await lay('tuKhoa=SO%20MAU%20DONG')).data.map((t) => t.tenDangNhap)).toEqual(['so_maudong']);
    expect((await lay('tuKhoa=so_maudong')).data.map((t) => t.tenDangNhap)).toEqual(['so_maudong']);
    expect((await lay(`tuKhoa=${encodeURIComponent('Lãnh đạo Ban')}`)).data.map((t) => t.tenDangNhap)).toEqual(['bnc_lanhdao_mau']);
    expect((await lay('tuKhoa=khong-co-dau')).meta.total).toBe(0);
  });

  it('ký tự %, _, \\ trong từ khóa được so theo nghĩa đen, không phải ký tự đại diện', async () => {
    expect((await lay('tuKhoa=%25')).data.map((t) => t.donVi?.ten)).toEqual(['Cơ quan Mẫu 100%']);
    expect((await lay('tuKhoa=100%25')).meta.total).toBe(1);
    expect((await lay(`tuKhoa=${encodeURIComponent('a_b')}`)).data.map((t) => t.donVi?.ten)).toEqual(['Xã Mẫu a_b']);
    expect((await lay(`tuKhoa=${encodeURIComponent('a%b')}`)).meta.total).toBe(0);
    expect((await lay(`tuKhoa=${encodeURIComponent('\\')}`)).meta.total).toBe(0);
    expect((await lay(`tuKhoa=${encodeURIComponent("' OR '1'='1")}`)).meta.total).toBe(0);
    expect((await lay(`tuKhoa=${encodeURIComponent('%%')}`)).meta.total).toBe(0);
    // Danh sách đơn vị dùng cùng cách so.
    const dv = await k.get('/api/don-vi?tuKhoa=%25');
    expect((dv.body.data as { ten: string }[]).map((d) => d.ten)).toEqual(['Cơ quan Mẫu 100%']);
    expect((await k.get(`/api/don-vi?tuKhoa=${encodeURIComponent('a_b')}`)).body.meta.total).toBe(1);
    expect((await k.get('/api/don-vi?tuKhoa=_')).body.meta.total).toBe(1);
  });

  it('phân trang ổn định: các trang không trùng, không sót; trang quá xa trả rỗng, không lỗi', async () => {
    const tatCa = (await lay('quyen=DON_VI&pageSize=100')).data.map((t) => t.id);
    const gop: number[] = [];
    for (let page = 1; page <= 4; page++) {
      const tr = await lay(`quyen=DON_VI&pageSize=10&page=${page}`);
      expect(tr.meta).toEqual({ page, pageSize: 10, total: 31 });
      gop.push(...tr.data.map((t) => t.id));
    }
    expect(gop).toEqual(tatCa);
    for (const page of ['5', '1000', '999999999']) {
      const res = await k.get(`${TK}?page=${page}&pageSize=100`);
      expect(res.status, page).toBe(200);
      expect(res.body.data).toEqual([]);
    }
    for (const qs of ['page=0', 'page=-1', 'page=1.5', 'page=abc', 'pageSize=0', 'pageSize=101', 'pageSize=1e2', 'page=9999999999', 'page=1&page=2']) {
      const res = await k.get(`${TK}?${qs}`);
      expect(res.status, qs).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('sắp theo quyền, loại đơn vị rồi tên (số trong tên xếp theo giá trị)', async () => {
    const ds = (await lay('quyen=DON_VI&loaiDonVi=XA_PHUONG&pageSize=100')).data.map((t) => t.donVi!.ten);
    const phuong = ds.filter((t) => t.startsWith('Phường'));
    expect(phuong).toEqual(Array.from({ length: 25 }, (_, i) => `Phường Mẫu ${String(i + 1).padStart(2, '0')}`));
  });
});
