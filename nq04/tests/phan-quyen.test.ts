// Phân quyền (ARCHITECTURE.md mục 4, 9.5; đặc tả 3.1, 12, 13):
// MỌI endpoint mục 7.3 × bốn quyền × người chưa đăng nhập; đơn vị A không đọc được đơn vị B; không tin dữ liệu từ ngoài.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CAC_QUYEN_HAN, quyenHanCua, trangDauCua } from '@/core/permissions';
import { giaoDich } from '@/services/giao-dich';
import { BANG, CAC_VAI_TRO, khachMoi, khachMoiCoMatKhau, lietKeRoute, mucTieuMoi } from './helpers/bang-endpoint';
import type { NguCanhBang } from './helpers/bang-endpoint';
import { dungDanCu, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { Khach, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

let bo: BoThu;
let danCu: DanCu;
let nc: NguCanhBang;

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  nc = { bo, danCu, quanTri: await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau) };
});
afterAll(() => bo.dong());

describe('Bảng endpoint khớp với route đã đăng ký', () => {
  it('mọi route /api của ứng dụng đều có trong bảng kỳ vọng, và ngược lại', () => {
    expect(lietKeRoute(bo.app)).toEqual(BANG.map((d) => d.ten).sort());
  });

  it('bảng có đủ 23 endpoint của mục 7.3', () => {
    expect(BANG).toHaveLength(23);
  });
});

describe('Ma trận quyền: mọi endpoint × bốn quyền × chưa đăng nhập', () => {
  for (const dong of BANG) {
    describe(dong.ten, () => {
      CAC_VAI_TRO.forEach((vaiTro, i) => {
        const kyVong = dong.kyVong[i]!;
        it(`${vaiTro} → ${kyVong}`, async () => {
          const k = await khachMoiCoMatKhau(bo, vaiTro);
          const res = await dong.goi(k, nc, vaiTro === 'QUAN_TRI');
          expect(res.status, JSON.stringify(res.body)).toBe(kyVong);
          if (kyVong === 401) expect(maLoi(res)).toBe('UNAUTHENTICATED');
          if (kyVong === 403) expect(maLoi(res)).toBe('FORBIDDEN');
          if (kyVong === 404) expect(maLoi(res)).toBe('NOT_FOUND');
        });
      });
    });
  }
});

describe('Lời từ chối không để lại hậu quả', () => {
  it('đơn vị, thẩm định, lãnh đạo gọi khóa / đặt lại / cấp lại: tài khoản đích không đổi gì', async () => {
    const dich = await mucTieuMoi(bo);
    const truoc = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: dich.id } });
    for (const vaiTro of ['DON_VI', 'THAM_DINH', 'LANH_DAO'] as const) {
      const { k } = await khachMoi(bo, vaiTro);
      for (const duoi of ['khoa', 'mo-khoa', 'dat-lai-mat-khau']) {
        const res = await k.post(`/api/quan-tri/tai-khoan/${dich.id}/${duoi}`);
        expect(res.status).toBe(403);
        expect(JSON.stringify(res.body)).not.toContain('matKhauTam');
      }
      expect((await k.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dich.id] })).status).toBe(403);
    }
    const sau = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: dich.id } });
    expect(sau).toEqual(truoc);
    // Mật khẩu cũ của tài khoản đích vẫn dùng được.
    expect((await new Khach(bo.app).dangNhap(dich.tenDangNhap, dich.matKhau)).status).toBe(200);
  });

  it('người không có quyền gọi tải phiếu giao: phiếu của quản trị vẫn còn nguyên', async () => {
    const dich = await mucTieuMoi(bo);
    const cap = await nc.quanTri.post('/api/quan-tri/tai-khoan/cap-lai-hang-loat', { ids: [dich.id] });
    const token = (cap.body as { data: { phieu: { token: string } } }).data.phieu.token;
    for (const vaiTro of ['CHUA_DANG_NHAP', 'DON_VI', 'THAM_DINH', 'LANH_DAO'] as const) {
      const { k } = await khachMoi(bo, vaiTro);
      const res = await k.post(`/api/quan-tri/phieu-giao/${token}/tai`);
      expect(res.status).toBe(vaiTro === 'CHUA_DANG_NHAP' ? 401 : 403);
    }
    const tai = await nc.quanTri.post(`/api/quan-tri/phieu-giao/${token}/tai`, undefined, { nhiPhan: true });
    expect(tai.status).toBe(200);
  });

  it('người không có quyền tải tệp Excel lên: không tạo lô nào', async () => {
    const truoc = await bo.db.loNhap.count();
    const { tepMotDonVi } = await import('./helpers/bang-endpoint');
    for (const vaiTro of ['CHUA_DANG_NHAP', 'DON_VI', 'THAM_DINH', 'LANH_DAO'] as const) {
      const { k } = await khachMoi(bo, vaiTro);
      await k.taiTepLen(await tepMotDonVi());
    }
    expect(await bo.db.loNhap.count()).toBe(truoc);
  });
});

describe('Đơn vị A không mở được dữ liệu của đơn vị B (điều kiện "Đạt khi" của đợt 1)', () => {
  it('A gọi thẳng hồ sơ của B → 404, giống hệt khi gọi một mã không tồn tại', async () => {
    const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    const cuaB = await a.get(`/api/don-vi/${danCu.donViB.donViId}`);
    const khongCo = await a.get('/api/don-vi/987654');
    expect(cuaB.status).toBe(404);
    expect(maLoi(cuaB)).toBe('NOT_FOUND');
    expect(cuaB.body).toEqual(khongCo.body);
    expect(JSON.stringify(cuaB.body)).not.toContain(danCu.donViB.tenDonVi);
  });

  it('A mở hồ sơ của chính mình được, và chỉ thấy đơn vị mình', async () => {
    const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    const theoId = await a.get(`/api/don-vi/${danCu.donViA.donViId}`);
    const cuaToi = await a.get('/api/don-vi/cua-toi');
    expect(theoId.status).toBe(200);
    expect(cuaToi.status).toBe(200);
    expect(theoId.body.data.ten).toBe(danCu.donViA.tenDonVi);
    expect(cuaToi.body.data.id).toBe(danCu.donViA.donViId);
    expect(cuaToi.body.data.taiKhoan.tenDangNhap).toBe(danCu.donViA.tenDangNhap);
  });

  it('A không xem được danh sách đơn vị, danh sách tài khoản, nhật ký', async () => {
    const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    for (const url of ['/api/don-vi', '/api/don-vi?tuKhoa=mau', '/api/quan-tri/tai-khoan', '/api/quan-tri/nhat-ky']) {
      const res = await a.get(url);
      expect(res.status, url).toBe(403);
      expect(JSON.stringify(res.body)).not.toContain(danCu.donViB.tenDonVi);
    }
  });

  it('các biến thể của mã đơn vị B đều không lọt', async () => {
    const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    const id = danCu.donViB.donViId!;
    const thu = [`${id}`, `0${id}`, `${id}.0`, `${id}e0`, `+${id}`, ` ${id}`, `${id}%20`, `0x${id.toString(16)}`, `${id}/`, `${id}?x=1`, `${id};`, `${id},${danCu.donViA.donViId}`];
    for (const s of thu) {
      const res = await a.get(`/api/don-vi/${s}`);
      expect([400, 404], `/api/don-vi/${s} → ${res.status}`).toContain(res.status);
      expect(JSON.stringify(res.body)).not.toContain(danCu.donViB.tenDonVi);
    }
  });

  it('thẩm định, lãnh đạo xem được hồ sơ B nhưng không thấy thông tin tài khoản; quản trị thì thấy', async () => {
    for (const tk of [danCu.thamDinh, danCu.lanhDao]) {
      const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
      const mot = await k.get(`/api/don-vi/${danCu.donViB.donViId}`);
      expect(mot.status).toBe(200);
      expect(mot.body.data.taiKhoan).toBeNull();
      const ds = await k.get('/api/don-vi?pageSize=100');
      expect(ds.status).toBe(200);
      expect((ds.body.data as { taiKhoan: unknown }[]).every((d) => d.taiKhoan === null)).toBe(true);
      expect(JSON.stringify(ds.body)).not.toContain(danCu.donViB.tenDangNhap);
    }
    const mot = await nc.quanTri.get(`/api/don-vi/${danCu.donViB.donViId}`);
    expect(mot.body.data.taiKhoan.tenDangNhap).toBe(danCu.donViB.tenDangNhap);
  });
});

describe('Không tin quyền và đơn vị gửi từ trình duyệt', () => {
  it('thêm quyen, donViId vào thân đăng nhập → 400, không vào được', async () => {
    const k = new Khach(bo.app);
    const res = await k.goi('POST', '/api/auth/login', {
      body: { tenDangNhap: danCu.donViA.tenDangNhap, matKhau: danCu.donViA.matKhau, quyen: 'QUAN_TRI', donViId: danCu.donViB.donViId },
    });
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('VALIDATION_ERROR');
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('thêm donViId vào query, header, cookie: vẫn chỉ trả đơn vị của tài khoản', async () => {
    const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    const quaQuery = await a.get(`/api/don-vi/cua-toi?donViId=${danCu.donViB.donViId}`);
    expect(quaQuery.status).toBe(400);
    const quaHeader = await a.get('/api/don-vi/cua-toi', {
      headers: { 'X-Don-Vi-Id': String(danCu.donViB.donViId), 'X-Quyen': 'QUAN_TRI', 'X-User-Role': 'QUAN_TRI' },
    });
    expect(quaHeader.status).toBe(200);
    expect(quaHeader.body.data.id).toBe(danCu.donViA.donViId);
    const toi = await a.get('/api/auth/me', { headers: { 'X-Quyen': 'QUAN_TRI' } });
    expect(toi.body.data.toi.quyen).toBe('DON_VI');
  });

  it('cấp tài khoản: không nhận donViId, laMau, phaiDoiMatKhau, biKhoa, matKhau; không cấp được quyền DON_VI', async () => {
    const goc = { tenDangNhap: 'bnc_khong_duoc_tao', hoTen: 'Cán bộ mẫu', quyen: 'THAM_DINH' };
    for (const them of [{ donViId: danCu.donViB.donViId }, { laMau: true }, { phaiDoiMatKhau: false }, { biKhoa: false }, { matKhau: 'tu-dat-mat-khau-1' }, { id: 1 }]) {
      const res = await nc.quanTri.post('/api/quan-tri/tai-khoan', { ...goc, ...them });
      expect(res.status, JSON.stringify(them)).toBe(400);
      expect(maLoi(res)).toBe('VALIDATION_ERROR');
    }
    const donVi = await nc.quanTri.post('/api/quan-tri/tai-khoan', { ...goc, quyen: 'DON_VI' });
    expect(donVi.status).toBe(400);
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: goc.tenDangNhap } })).toBe(0);
  });

  it('đổi mật khẩu: không nhận quyen, phaiDoiMatKhau trong thân', async () => {
    const { k, tk } = await khachMoi(bo, 'DON_VI');
    const res = await k.post('/api/auth/change-password', { matKhauHienTai: tk!.matKhau, matKhauMoi: `${tk!.matKhau}-moi`, quyen: 'QUAN_TRI' });
    expect(res.status).toBe(400);
    expect((await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: tk!.id } })).quyen).toBe('DON_VI');
  });

  it('quyền nạp lại từ CSDL ở mỗi yêu cầu: hạ quyền có hiệu lực ngay với phiên đang mở', async () => {
    const tk = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_ha_quyen', quyen: 'QUAN_TRI' });
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    expect((await k.get('/api/quan-tri/tai-khoan')).status).toBe(200);
    await giaoDich(bo.db, (tx) => tx.taiKhoan.update({ where: { id: tk.id }, data: { quyen: 'LANH_DAO' } }));
    expect((await k.get('/api/quan-tri/tai-khoan')).status).toBe(403);
    expect((await k.get('/api/auth/me')).body.data.toi.quyen).toBe('LANH_DAO');
  });

  it('cookie phiên bị sửa, bịa, hoặc của phiên đã đăng xuất → 401', async () => {
    const k = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
    const token = k.token!;
    const sua = token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A');
    for (const cookie of [sua, 'a'.repeat(43), '', 'undefined', `${token}x`, token.slice(1)]) {
      const res = await k.get('/api/don-vi', { cookie });
      expect(res.status, cookie).toBe(401);
    }
    expect((await k.dangXuat()).status).toBe(204);
    expect((await new Khach(bo.app).get('/api/don-vi', { cookie: token })).status).toBe(401);
  });
});

describe('Bốn quyền đúng như đặc tả 3.1, 3.2', () => {
  it('ma trận quyền hạn của đợt 1 (mục 4 kiến trúc)', () => {
    expect([...CAC_QUYEN_HAN]).toEqual([
      'don_vi.xem_cua_minh',
      'don_vi.xem_tat_ca',
      'tai_khoan.quan_ly',
      'nhap_danh_sach.thuc_hien',
      'nhat_ky.xem',
      'du_lieu_mau.xoa',
    ]);
    expect(quyenHanCua('DON_VI')).toEqual(['don_vi.xem_cua_minh']);
    expect(quyenHanCua('THAM_DINH')).toEqual(['don_vi.xem_tat_ca']);
    expect(quyenHanCua('LANH_DAO')).toEqual(['don_vi.xem_tat_ca']);
    expect(quyenHanCua('QUAN_TRI')).toEqual(['don_vi.xem_tat_ca', 'tai_khoan.quan_ly', 'nhap_danh_sach.thuc_hien', 'nhat_ky.xem', 'du_lieu_mau.xoa']);
    // Quyền lạ: đóng mặc định.
    expect(quyenHanCua('KHAC' as never)).toEqual([]);
  });

  it('trang sau đăng nhập: đơn vị → Việc của đơn vị; thẩm định, lãnh đạo → Tổng quan; quản trị → Quản trị', async () => {
    expect(trangDauCua('DON_VI')).toBe('/viec-cua-don-vi');
    expect(trangDauCua('THAM_DINH')).toBe('/tong-quan');
    expect(trangDauCua('LANH_DAO')).toBe('/tong-quan');
    expect(trangDauCua('QUAN_TRI')).toBe('/quan-tri');
    const cap: [typeof danCu.quanTri, string][] = [
      [danCu.donViA, '/viec-cua-don-vi'],
      [danCu.thamDinh, '/tong-quan'],
      [danCu.lanhDao, '/tong-quan'],
      [danCu.quanTri, '/quan-tri'],
    ];
    for (const [tk, trang] of cap) {
      const k = new Khach(bo.app);
      const res = await k.dangNhap(tk.tenDangNhap, tk.matKhau);
      expect(res.body.data.toi.trangDau).toBe(trang);
      expect(res.body.data.toi.quyen).toBe(tk.quyen);
      expect(res.body.data.toi.quyenHan).toEqual(quyenHanCua(tk.quyen));
    }
  });

  it('chưa đăng nhập: endpoint duy nhất trả dữ liệu là trạng thái hệ thống, và chỉ có đúng một cờ', async () => {
    const res = await new Khach(bo.app).get('/api/he-thong/trang-thai');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { coDuLieuMau: false } });
  });
});
