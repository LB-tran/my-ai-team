// Phân quyền (ARCHITECTURE.md mục 4, 9.5, 17.4, 17.7 điểm 4, 18.4, 18.8 điểm 1, 19.4, 19.8, 20.10, 20.11 điểm 1, 21.1, 21.9; đặc tả 3.1, 12, 13):
// MỌI endpoint mục 7.3, 17.5, 18.5, 19.5, 20.10 và 21.9 × bốn quyền × người chưa đăng nhập; đơn vị A không đọc được đơn vị B; không tin dữ liệu từ ngoài.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CAC_QUYEN } from '@/core/kieu';
import { CAC_QUYEN_HAN, coQuyen, quyenHanCua, trangDauCua } from '@/core/permissions';
import { giaoDich } from '@/services/giao-dich';
import { BANG, CAC_VAI_TRO, SO_ENDPOINT_DOT_1, SO_ENDPOINT_DOT_2, SO_ENDPOINT_DOT_3, SO_ENDPOINT_DOT_4, SO_ENDPOINT_DOT_5, SO_ENDPOINT_DOT_6, khachMoi, khachMoiCoMatKhau, lietKeRoute, mucTieuMoi } from './helpers/bang-endpoint';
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
    const route = lietKeRoute(bo.app);
    // Đúng MỘT tuyến được đăng ký hai lần, có chủ ý (src/api/app.ts): lưu nháp báo cáo quý. Lần đầu chỉ kiểm phiên và quyền
    // rồi đọc thân tới 500 KB; lần sau mới là bộ xử lý. Thêm tuyến trùng nào khác thì test này hỏng.
    expect(route.filter((r, i) => route.indexOf(r) !== i)).toEqual(['PUT /api/bao-cao-quy/cua-toi/:kyId']);
    // Đợt 7 (ARCHITECTURE.md mục 22.3 điểm 4): đúng MỘT tuyến ngoài /api, công khai, chỉ trả hai dòng chữ cố định cho máy
    // tìm kiếm (nội dung và header kiểm ở tests/dot7-robots.test.ts). Thêm tuyến nào khác ngoài /api thì test này hỏng.
    expect(route.filter((r) => !r.includes(' /api/'))).toEqual(['GET /robots.txt']);
    expect([...new Set(route.filter((r) => r.includes(' /api/')))]).toEqual(BANG.map((d) => d.ten).sort());
  });

  it('bảng có đủ 23 endpoint của mục 7.3, 28 của mục 17.5, 19 của mục 18.5, 26 của mục 19.5, 9 của mục 20.10 và 20 của mục 21.9, không dòng nào trùng', () => {
    expect([SO_ENDPOINT_DOT_1, SO_ENDPOINT_DOT_2, SO_ENDPOINT_DOT_3, SO_ENDPOINT_DOT_4, SO_ENDPOINT_DOT_5, SO_ENDPOINT_DOT_6]).toEqual([23, 28, 19, 26, 9, 20]);
    expect(BANG).toHaveLength(125);
    expect(new Set(BANG.map((d) => d.ten)).size).toBe(125);
    // 20 dòng đợt 6, chép tay từ bảng API mục 21.9 của kiến trúc (không sinh từ mã), theo đúng thứ tự các dòng của bảng đó.
    expect(BANG.slice(105).map((d) => d.ten)).toEqual([
      'GET /api/quan-tri/nhiem-vu',
      'POST /api/quan-tri/nhiem-vu/xem-truoc',
      'POST /api/quan-tri/chi-tieu/xem-truoc',
      'POST /api/quan-tri/nhiem-vu',
      'PUT /api/quan-tri/nhiem-vu/:id',
      'POST /api/quan-tri/nhiem-vu/:id/an',
      'POST /api/quan-tri/nhiem-vu/:id/hien',
      'GET /api/quan-tri/chi-tieu',
      'POST /api/quan-tri/chi-tieu',
      'PUT /api/quan-tri/chi-tieu/:id',
      'POST /api/quan-tri/chi-tieu/:id/an',
      'POST /api/quan-tri/chi-tieu/:id/hien',
      'GET /api/quan-tri/nguong',
      'PUT /api/quan-tri/nguong',
      'POST /api/quan-tri/nguong/mac-dinh',
      'GET /api/quan-tri/don-vi/:id',
      'POST /api/quan-tri/don-vi/:id/xem-truoc-sua',
      'PUT /api/quan-tri/don-vi/:id',
      'GET /api/quan-tri/sao-luu',
      'POST /api/quan-tri/sao-luu',
    ]);
    // 9 dòng đợt 5, chép tay từ bảng mục 20.10 của kiến trúc (không sinh từ mã).
    expect(BANG.slice(96, 105).map((d) => d.ten)).toEqual([
      'GET /api/tong-hop/tong-quan',
      'GET /api/tong-hop/so-lieu',
      'GET /api/tong-hop/bang-don-vi',
      'GET /api/tong-hop/don-vi',
      'GET /api/tong-hop/kho-khan-de-xuat',
      'GET /api/don-vi/:id/ho-so',
      'GET /api/xuat/so-lieu.xlsx',
      'GET /api/xuat/nhiem-vu.xlsx',
      'GET /api/xuat/bao-cao.docx',
    ]);
    // 26 dòng đợt 4. 25 dòng chép tay từ bảng mục 19.5 của kiến trúc (không sinh từ mã); dòng "GET .../nhap/:loId" có trong
    // mã mà bảng 19.5 không ghi (ghi chú INFO-61 trong AUDIT.md), vẫn phải nằm trong bảng này để được kiểm quyền.
    expect(BANG.slice(70, 96).map((d) => d.ten)).toEqual([
      'GET /api/dia-ban',
      'GET /api/tai-san-cua-toi',
      'POST /api/tai-san-cua-toi',
      'PUT /api/tai-san-cua-toi/khong-co',
      'GET /api/tai-san-cua-toi/tep-mau',
      'POST /api/tai-san-cua-toi/nhap/xem-truoc',
      'GET /api/tai-san-cua-toi/nhap/:loId',
      'POST /api/tai-san-cua-toi/nhap/:loId/thuc-hien',
      'DELETE /api/tai-san-cua-toi/nhap/:loId',
      'GET /api/tai-san-cua-toi/:id',
      'PUT /api/tai-san-cua-toi/:id',
      'POST /api/tai-san-cua-toi/:id/bo',
      'POST /api/tai-san-cua-toi/:id/khoi-phuc',
      'POST /api/tai-san-cua-toi/:id/minh-chung',
      'PUT /api/tai-san-cua-toi/:id/minh-chung/tep',
      'DELETE /api/tai-san-cua-toi/:id/minh-chung/:minhChungId',
      'GET /api/tai-san',
      'GET /api/tai-san/dem',
      'GET /api/tai-san/co-the-trung',
      'GET /api/tai-san/xuat-excel',
      'GET /api/tai-san/:id',
      'GET /api/don-vi/:id/tai-san',
      'POST /api/tham-dinh/tai-san/gop',
      'POST /api/tham-dinh/tai-san/giu-rieng',
      'DELETE /api/tham-dinh/tai-san/giu-rieng',
      'POST /api/tham-dinh/tai-san/:id/huy-gop',
    ]);
    // 19 dòng đợt 3, chép tay từ bảng mục 18.5 của kiến trúc (không sinh từ mã).
    expect(BANG.slice(51, 70).map((d) => d.ten)).toEqual([
      'GET /api/ky',
      'POST /api/quan-tri/ky',
      'PUT /api/quan-tri/ky/:id',
      'POST /api/quan-tri/ky/:id/mo',
      'POST /api/quan-tri/ky/:id/khoa',
      'POST /api/quan-tri/ky/:id/mo-lai',
      'GET /api/chi-tieu',
      'GET /api/bao-cao-quy/cua-toi',
      'GET /api/bao-cao-quy/cua-toi/:kyId',
      'PUT /api/bao-cao-quy/cua-toi/:kyId',
      'PUT /api/bao-cao-quy/cua-toi/:kyId/tep',
      'DELETE /api/bao-cao-quy/cua-toi/:kyId/tep',
      'POST /api/bao-cao-quy/cua-toi/:kyId/gui',
      'GET /api/don-vi/:id/bao-cao-quy',
      'GET /api/don-vi/:id/bao-cao-quy/:kyId',
      'GET /api/tham-dinh/bao-cao-quy',
      'POST /api/tham-dinh/bao-cao-quy/:id/xac-nhan',
      'POST /api/tham-dinh/bao-cao-quy/:id/tra-lai',
      'POST /api/tham-dinh/bao-cao-quy/:id/huy-xac-nhan',
    ]);
    // 28 dòng đợt 2, chép tay từ bảng mục 17.5 của kiến trúc (không sinh từ mã).
    expect(BANG.slice(23, 51).map((d) => d.ten)).toEqual([
      'GET /api/nhiem-vu',
      'GET /api/viec-cua-toi',
      'GET /api/viec-cua-toi/:nhiemVuId',
      'PUT /api/viec-cua-toi/:nhiemVuId',
      'POST /api/viec-cua-toi/:nhiemVuId/gui',
      'POST /api/viec-cua-toi/:nhiemVuId/minh-chung',
      'POST /api/viec-cua-toi/:nhiemVuId/minh-chung/tep',
      'PUT /api/minh-chung/:id/tep',
      'DELETE /api/minh-chung/:id',
      'GET /api/tep/:id',
      'GET /api/so-lieu-nen/cua-toi',
      'PUT /api/so-lieu-nen/cua-toi',
      'POST /api/so-lieu-nen/cua-toi/gui',
      'GET /api/don-vi/:id/viec',
      'GET /api/don-vi/:id/viec/:nhiemVuId',
      'GET /api/don-vi/:id/so-lieu-nen',
      'GET /api/tham-dinh/dem',
      'GET /api/tham-dinh/viec',
      'GET /api/tham-dinh/so-lieu-nen',
      'POST /api/tham-dinh/viec/:id/xac-nhan',
      'POST /api/tham-dinh/viec/:id/tra-lai',
      'POST /api/tham-dinh/viec/:id/huy-xac-nhan',
      'POST /api/tham-dinh/so-lieu-nen/:id/xac-nhan',
      'POST /api/tham-dinh/so-lieu-nen/:id/tra-lai',
      'POST /api/tham-dinh/so-lieu-nen/:id/huy-xac-nhan',
      'GET /api/ban-nhap/:khoa',
      'PUT /api/ban-nhap/:khoa',
      'DELETE /api/ban-nhap/:khoa',
    ]);
  });

  it('đợt 2: quyền của từng dòng đúng với cột "Quyền" ở mục 17.5 và ma trận mục 17.4', () => {
    const DOT_2 = BANG.slice(23, 51);
    const cot = (ten: string) => BANG.find((d) => d.ten === ten)!.kyVong.map((m) => (m < 300 ? 'được' : String(m))).join(' ');
    const theoQuyen: Record<string, string[]> = {
      // danh_muc.xem: Thẩm định, Lãnh đạo, Quản trị.
      '401 403 được được được': ['GET /api/nhiem-vu'],
      // viec.cua_minh: chỉ Đơn vị.
      '401 được 403 403 403': DOT_2
        .map((d) => d.ten)
        .filter((t) => /\/api\/(viec-cua-toi|minh-chung|so-lieu-nen\/cua-toi)/.test(t)),
      // du_lieu.xem_tat_ca: Thẩm định, Lãnh đạo. KHÔNG có Quản trị.
      '401 403 được được 403': DOT_2
        .map((d) => d.ten)
        .filter((t) => /^GET \/api\/(don-vi\/:id\/(viec|so-lieu-nen)|tham-dinh\/)/.test(t)),
      // tham_dinh.thuc_hien: chỉ Thẩm định.
      '401 403 được 403 403': DOT_2
        .map((d) => d.ten)
        .filter((t) => t.startsWith('POST /api/tham-dinh/')),
      // Tệp: đơn vị (của mình), Thẩm định, Lãnh đạo; Quản trị 404.
      '401 được được được 404': ['GET /api/tep/:id'],
      // Bản nháp: mọi tài khoản đã đăng nhập.
      '401 được được được được': ['GET /api/ban-nhap/:khoa', 'PUT /api/ban-nhap/:khoa', 'DELETE /api/ban-nhap/:khoa'],
    };
    const thuc: Record<string, string[]> = {};
    for (const d of DOT_2) (thuc[cot(d.ten)] ??= []).push(d.ten);
    expect(thuc).toEqual(theoQuyen);
    expect(Object.values(theoQuyen).flat()).toHaveLength(28);
    expect([theoQuyen['401 được 403 403 403']!.length, theoQuyen['401 403 được được 403']!.length, theoQuyen['401 403 được 403 403']!.length]).toEqual([11, 6, 6]);
  });

  it('đợt 3: quyền của từng dòng đúng với cột "Quyền" ở mục 18.5 và ma trận mục 18.4', () => {
    const DOT_3 = BANG.slice(51, 70);
    const cot = (ten: string) => BANG.find((d) => d.ten === ten)!.kyVong.map((m) => (m < 300 ? 'được' : String(m))).join(' ');
    const theoQuyen: Record<string, string[]> = {
      // ky.xem: cả bốn quyền.
      '401 được được được được': ['GET /api/ky'],
      // ky.quan_ly: chỉ Quản trị. Phòng 2 và Lãnh đạo KHÔNG mở, khóa, mở lại được kỳ.
      '401 403 403 403 được': DOT_3.map((d) => d.ten).filter((t) => t.includes('/api/quan-tri/ky')),
      // danh_muc.xem: Thẩm định, Lãnh đạo, Quản trị.
      '401 403 được được được': ['GET /api/chi-tieu'],
      // viec.cua_minh: chỉ Đơn vị.
      '401 được 403 403 403': DOT_3.map((d) => d.ten).filter((t) => t.includes('/api/bao-cao-quy/cua-toi')),
      // du_lieu.xem_tat_ca: Thẩm định, Lãnh đạo. KHÔNG có Quản trị.
      '401 403 được được 403': ['GET /api/don-vi/:id/bao-cao-quy', 'GET /api/don-vi/:id/bao-cao-quy/:kyId', 'GET /api/tham-dinh/bao-cao-quy'],
      // tham_dinh.thuc_hien: chỉ Thẩm định. Lãnh đạo chỉ xem.
      '401 403 được 403 403': DOT_3.map((d) => d.ten).filter((t) => t.startsWith('POST /api/tham-dinh/bao-cao-quy/')),
    };
    const thuc: Record<string, string[]> = {};
    for (const d of DOT_3) (thuc[cot(d.ten)] ??= []).push(d.ten);
    expect(thuc).toEqual(theoQuyen);
    expect(Object.values(theoQuyen).flat()).toHaveLength(19);
    expect([theoQuyen['401 403 403 403 được']!.length, theoQuyen['401 được 403 403 403']!.length, theoQuyen['401 403 được 403 403']!.length]).toEqual([5, 6, 3]);
  });

  it('đợt 4: quyền của từng dòng đúng với cột "Quyền" ở mục 19.5 và ma trận mục 19.4', () => {
    const DOT_4 = BANG.slice(70, 96);
    const cot = (ten: string) => BANG.find((d) => d.ten === ten)!.kyVong.map((m) => (m < 300 ? 'được' : String(m))).join(' ');
    const theoQuyen: Record<string, string[]> = {
      // tai_san.cua_minh hoặc du_lieu.xem_tat_ca: Đơn vị, Thẩm định, Lãnh đạo. KHÔNG có Quản trị.
      '401 được được được 403': ['GET /api/dia-ban'],
      // tai_san.cua_minh: chỉ Đơn vị.
      '401 được 403 403 403': DOT_4.map((d) => d.ten).filter((t) => t.includes('/api/tai-san-cua-toi')),
      // du_lieu.xem_tat_ca: Thẩm định, Lãnh đạo. Quản trị KHÔNG xem được danh mục.
      '401 403 được được 403': DOT_4.map((d) => d.ten).filter((t) => /^GET \/api\/(tai-san(\/|$)|don-vi\/:id\/tai-san$)/.test(t)),
      // tham_dinh.thuc_hien: chỉ Thẩm định. Lãnh đạo không gộp, không hủy gộp, không giữ riêng.
      '401 403 được 403 403': DOT_4.map((d) => d.ten).filter((t) => t.includes('/api/tham-dinh/tai-san/')),
    };
    const thuc: Record<string, string[]> = {};
    for (const d of DOT_4) (thuc[cot(d.ten)] ??= []).push(d.ten);
    expect(thuc).toEqual(theoQuyen);
    expect(Object.values(theoQuyen).flat()).toHaveLength(26);
    expect([theoQuyen['401 được 403 403 403']!.length, theoQuyen['401 403 được được 403']!.length, theoQuyen['401 403 được 403 403']!.length]).toEqual([15, 6, 4]);
    // Không dòng nào của đợt 4 cho Quản trị vào, không dòng ghi nào cho Lãnh đạo vào.
    expect(DOT_4.filter((d) => d.kyVong[4] < 400).map((d) => d.ten)).toEqual([]);
    expect(DOT_4.filter((d) => !d.ten.startsWith('GET ') && d.kyVong[3] < 400).map((d) => d.ten)).toEqual([]);
  });

  it('đợt 5: cả chín dòng của mục 20.10 chỉ là GET và chỉ cho người có du_lieu.xem_tat_ca (Thẩm định, Lãnh đạo); Đơn vị và Quản trị 403; chưa đăng nhập 401', () => {
    const DOT_5 = BANG.slice(96, 105);
    expect(DOT_5).toHaveLength(9);
    for (const d of DOT_5) {
      expect(d.ten.startsWith('GET '), d.ten).toBe(true);
      expect(d.kyVong, d.ten).toEqual([401, 403, 200, 200, 403]);
    }
    // Đúng là quyền du_lieu.xem_tat_ca của ma trận mục 4: chỉ hai quyền của Ban có, Đơn vị và Quản trị không có.
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'du_lieu.xem_tat_ca'))).toEqual(['THAM_DINH', 'LANH_DAO']);
  });

  it('đợt 6: cả hai mươi dòng của mục 21.9 chỉ cho Quản trị (danh_muc.sua, sao_luu.thuc_hien); Đơn vị, Thẩm định, Lãnh đạo 403; chưa đăng nhập 401', () => {
    const DOT_6 = BANG.slice(105);
    expect(DOT_6).toHaveLength(20);
    for (const d of DOT_6) {
      expect(d.ten, d.ten).toMatch(/^(GET|POST|PUT) \/api\/quan-tri\/(nhiem-vu|chi-tieu|nguong|don-vi|sao-luu)(\/|$)/);
      expect(d.kyVong.slice(0, 4), d.ten).toEqual([401, 403, 403, 403]);
      expect(d.kyVong[4], d.ten).toBeLessThan(300);
    }
    // Mục 21.7: không tải, không xóa, không phục hồi bản sao lưu qua trang web; mục 21.3, 21.4: ẩn chứ không xóa.
    expect(BANG.filter((d) => /\/api\/quan-tri\/(nhiem-vu|chi-tieu|nguong|don-vi\/:id|sao-luu)/.test(d.ten) && d.ten.startsWith('DELETE ')).map((d) => d.ten)).toEqual([]);
    expect(BANG.filter((d) => d.ten.includes('/api/quan-tri/sao-luu')).map((d) => d.ten)).toEqual(['GET /api/quan-tri/sao-luu', 'POST /api/quan-tri/sao-luu']);
    // Mục 21.1: hai quyền hạn mới chỉ Quản trị có.
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'danh_muc.sua'))).toEqual(['QUAN_TRI']);
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'sao_luu.thuc_hien'))).toEqual(['QUAN_TRI']);
  });
});

describe('Ma trận quyền: mọi endpoint × bốn quyền × chưa đăng nhập', () => {
  for (const dong of BANG) {
    describe(dong.ten, () => {
      CAC_VAI_TRO.forEach((vaiTro, i) => {
        const kyVong = dong.kyVong[i]!;
        it(`${vaiTro} → ${kyVong}`, async () => {
          const k = await khachMoiCoMatKhau(bo, vaiTro);
          const res = await dong.goi(k, nc, vaiTro === 'QUAN_TRI', vaiTro);
          expect(res.status, Buffer.isBuffer(res.body) ? `tệp ${res.body.length} byte` : JSON.stringify(res.body)).toBe(kyVong);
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
  it('ma trận quyền hạn: 6 quyền của đợt 1 (mục 4), 4 của đợt 2 (mục 17.4), 2 của đợt 3 (mục 18.4), 1 của đợt 4 (mục 19.4) và 2 của đợt 6 (mục 21.1)', () => {
    expect(CAC_QUYEN_HAN).toHaveLength(15);
    expect([...CAC_QUYEN_HAN]).toEqual([
      'don_vi.xem_cua_minh',
      'don_vi.xem_tat_ca',
      'tai_khoan.quan_ly',
      'nhap_danh_sach.thuc_hien',
      'nhat_ky.xem',
      'du_lieu_mau.xoa',
      'viec.cua_minh',
      'tai_san.cua_minh',
      'du_lieu.xem_tat_ca',
      'tham_dinh.thuc_hien',
      'danh_muc.xem',
      'ky.xem',
      'ky.quan_ly',
      'danh_muc.sua',
      'sao_luu.thuc_hien',
    ]);
    expect(quyenHanCua('DON_VI')).toEqual(['don_vi.xem_cua_minh', 'viec.cua_minh', 'tai_san.cua_minh', 'ky.xem']);
    expect(quyenHanCua('THAM_DINH')).toEqual(['don_vi.xem_tat_ca', 'du_lieu.xem_tat_ca', 'tham_dinh.thuc_hien', 'danh_muc.xem', 'ky.xem']);
    expect(quyenHanCua('LANH_DAO')).toEqual(['don_vi.xem_tat_ca', 'du_lieu.xem_tat_ca', 'danh_muc.xem', 'ky.xem']);
    expect(quyenHanCua('QUAN_TRI')).toEqual([
      'don_vi.xem_tat_ca',
      'tai_khoan.quan_ly',
      'nhap_danh_sach.thuc_hien',
      'nhat_ky.xem',
      'du_lieu_mau.xoa',
      'danh_muc.xem',
      'ky.xem',
      'ky.quan_ly',
      'danh_muc.sua',
      'sao_luu.thuc_hien',
    ]);
    // Mục 21.1: hai quyền hạn thứ 14, 15 chỉ Quản trị có; ba quyền còn lại không được thêm gì ở đợt 6, và Quản trị vẫn
    // không có du_lieu.xem_tat_ca (kiểm ở dưới).
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'danh_muc.sua'))).toEqual(['QUAN_TRI']);
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'sao_luu.thuc_hien'))).toEqual(['QUAN_TRI']);
    // Mục 18.4: chỉ Quản trị quản lý kỳ; cả bốn quyền xem được danh sách kỳ.
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'ky.quan_ly'))).toEqual(['QUAN_TRI']);
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'ky.xem'))).toEqual(['DON_VI', 'THAM_DINH', 'LANH_DAO', 'QUAN_TRI']);
    // Đặc tả 3.1: chỉ Thẩm định xác nhận, trả lại; Lãnh đạo chỉ xem; Quản trị không xem số liệu, minh chứng, tệp của đơn vị.
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'tham_dinh.thuc_hien'))).toEqual(['THAM_DINH']);
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'viec.cua_minh'))).toEqual(['DON_VI']);
    // Mục 19.4: quyền thứ 13 chỉ của Đơn vị; Ban xem danh mục bằng du_lieu.xem_tat_ca nên Quản trị không xem được.
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'tai_san.cua_minh'))).toEqual(['DON_VI']);
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'du_lieu.xem_tat_ca'))).toEqual(['THAM_DINH', 'LANH_DAO']);
    expect(CAC_QUYEN.filter((q) => coQuyen(q, 'danh_muc.xem'))).toEqual(['THAM_DINH', 'LANH_DAO', 'QUAN_TRI']);
    // Quyền lạ, quyền hạn lạ: đóng mặc định.
    expect(quyenHanCua('KHAC' as never)).toEqual([]);
    expect(coQuyen('KHAC' as never, 'viec.cua_minh')).toBe(false);
    expect(coQuyen('QUAN_TRI', 'khong.co' as never)).toBe(false);
    // Tên trùng thuộc tính sẵn có của Object ('__proto__', 'constructor'...): từ đợt 3 coQuyen tra bảng bằng Object.hasOwn
    // nên trả false, KHÔNG ném lỗi nữa (ghi chú mức Thông tin của đợt 1 đã được sửa). Giữ chặt cả hai điều: không ném, không true.
    for (const la of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf', '', 'don_vi', 'QUAN_TRI ']) {
      for (const qh of CAC_QUYEN_HAN) expect(coQuyen(la as never, qh), `${la} / ${qh}`).toBe(false);
      expect(quyenHanCua(la as never), la).toEqual([]);
      expect(trangDauCua(la as never), la).toBe('/');
    }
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

  it('chưa đăng nhập: endpoint duy nhất trả dữ liệu là trạng thái hệ thống, và chỉ có đúng hai trường (cờ dữ liệu mẫu, ngày giả lập)', async () => {
    const res = await new Khach(bo.app).get('/api/he-thong/trang-thai');
    expect(res.status).toBe(200);
    // Đợt 3 (mục 18.3.7) thêm `ngayGiaLap`: null khi chạy theo ngày thật. Không có số đếm, tên, phiên bản hay gì khác.
    expect(res.body).toEqual({ data: { coDuLieuMau: false, ngayGiaLap: null } });
  });
});
