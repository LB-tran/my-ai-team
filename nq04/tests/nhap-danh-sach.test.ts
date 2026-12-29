// Nhập danh sách đơn vị từ Excel qua API: xem trước rồi mới thực hiện (ARCHITECTURE.md mục 6.5; đặc tả 3.3.2).
import { createHash } from 'node:crypto';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { DongXemTruoc, XemTruoc } from '@/core/kieu';
import { datDongHo } from '@/core/thoi-gian';
import { dungDanCu, taoDonVi, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { CO_QUAN_RIENG, SO_NGANH, TIEU_DE, TRANG_TINH, XA_PHUONG, dongThanhO, taoTepDanhSach, taoTepTuO } from './helpers/excel';
import type { DongDs } from './helpers/excel';
import { Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { docPhieu, taiPhieu } from './helpers/phieu';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const PHUT = 60_000;
const NHAP = '/api/quan-tri/nhap-danh-sach';

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;
let n = 0;
/** Hậu tố riêng cho từng test để các test không đụng tên nhau. */
const moi = (): string => String(++n).padStart(3, '0');

const tuaDongHo = (lechMs: number): void => datDongHo(() => new Date(Date.now() + lechMs));

async function dem(): Promise<{ donVi: number; taiKhoan: number; nhatKy: number }> {
  return { donVi: await bo.db.donVi.count(), taiKhoan: await bo.db.taiKhoan.count(), nhatKy: await bo.db.nhatKy.count({ where: { hanhDong: 'nhap_danh_sach.thuc_hien' } }) };
}

async function xemTruoc(dong: DongDs[], k: Khach = qt, tenTep?: string): Promise<XemTruoc> {
  const res = await k.taiTepLen(await taoTepDanhSach(dong), tenTep);
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return (res.body as { data: XemTruoc }).data;
}
const thucHien = (id: string, k: Khach = qt) => k.post(`${NHAP}/${id}/thuc-hien`);
const trangThai = (xt: XemTruoc): string[] => xt.dong.map((d) => d.trangThai);

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
});
afterEach(() => datDongHo(null));
afterAll(() => bo.dong());

describe('Xem trước', () => {
  it('trả đủ bốn trạng thái dòng, số đếm, hạn 30 phút; KHÔNG tạo gì trong CSDL', async () => {
    const s = moi();
    await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu đã có ${s}`, `dux_daco${s}`);
    const truoc = await dem();
    const xt = await xemTruoc([
      { ten: `Xã Mẫu mới ${s}`, tenDangNhap: `dux_moi${s}` },
      { ten: `Xã Mẫu đã có ${s}`, tenDangNhap: `dux_daco${s}` },
      { ten: `Cơ quan Mẫu chờ ${s}`, loai: CO_QUAN_RIENG, cap: 'Cần xác nhận' },
      { ten: null, tenDangNhap: `dux_thieu${s}` },
    ]);
    expect(trangThai(xt)).toEqual(['SE_TAO', 'DA_CO', 'KHONG_CAP', 'LOI']);
    expect(xt.dem).toEqual({ tongDong: 4, seTao: 1, daCo: 1, khongCap: 1, loi: 1 });
    expect(xt.dong.map((d) => d.soDong)).toEqual([2, 3, 4, 5]);
    expect(xt.trangThai).toBe('CHO_XAC_NHAN');
    expect(new Date(xt.hetHanLuc).getTime() - new Date(xt.taoLuc).getTime()).toBe(30 * PHUT);
    expect(xt.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(xt.dong[3]!.loi).toEqual([{ ma: 'THIEU_TEN', thongBao: 'Thiếu tên đơn vị.' }]);
    expect(await dem()).toEqual(truoc);
    // Mở lại bản xem trước: đúng như lúc tải lên.
    const lai = await qt.get(`${NHAP}/${xt.id}`);
    expect(lai.status).toBe(200);
    expect(lai.body.data).toEqual(xt);
  });

  it('phản hồi xem trước chỉ có các trường của hợp đồng, không có dữ liệu thô của lô', async () => {
    const s = moi();
    const xt = await xemTruoc([{ ten: `Xã Mẫu ${s}`, tenDangNhap: `dux_hd${s}` }]);
    expect(Object.keys(xt).sort()).toEqual(['dem', 'dong', 'hetHanLuc', 'id', 'taoLuc', 'tenTep', 'trangThai']);
    expect(Object.keys(xt.dong[0]!).sort()).toEqual(
      ['bieuSoRieng', 'capTaiKhoan', 'ghiChu', 'loaiDonVi', 'loi', 'mucViecRieng', 'soDong', 'tenDangNhap', 'tenDangNhapTuTao', 'tenDonVi', 'trangThai'].sort(),
    );
  });

  it('thứ tự cột tùy ý; cột thừa bị bỏ qua; tên cột không phân biệt hoa thường', async () => {
    const s = moi();
    const tieuDe = TIEU_DE.map((t) => (t === 'Tên đơn vị' ? 'TÊN ĐƠN VỊ' : t));
    const tep = await taoTepTuO([[...dongThanhO({ ten: `Sở Mẫu ${s}`, loai: SO_NGANH, tenDangNhap: `so_dao${s}` }, 1), 'ô của cột thừa']], {
      tieuDe: [...tieuDe, 'Cột thừa'],
      xepCot: (d) => [...d].reverse(),
    });
    const res = await qt.taiTepLen(tep);
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    const d = (res.body.data as XemTruoc).dong[0]!;
    expect(d).toMatchObject({ trangThai: 'SE_TAO', tenDonVi: `Sở Mẫu ${s}`, loaiDonVi: SO_NGANH, tenDangNhap: `so_dao${s}` });
  });

  it('tệp nhiều trang tính: đọc đúng trang "Danh sách đơn vị"; không có tên đó thì lấy trang có đủ cột', async () => {
    const s = moi();
    const dong = [{ ten: `Xã Mẫu trang ${s}`, tenDangNhap: `dux_trang${s}` }];
    const coTen = await qt.taiTepLen(await taoTepDanhSach(dong, { kemTrangKhac: true }));
    expect(coTen.status).toBe(201);
    expect((coTen.body.data as XemTruoc).dem).toMatchObject({ tongDong: 1, seTao: 1 });
    const tenKhac = await qt.taiTepLen(await taoTepDanhSach(dong, { kemTrangKhac: true, trangTinh: 'Sheet lạ' }));
    expect(tenKhac.status, JSON.stringify(tenKhac.body)).toBe(201);
    expect((tenKhac.body.data as XemTruoc).dong[0]!.tenDonVi).toBe(`Xã Mẫu trang ${s}`);
    expect(TRANG_TINH).toBe('Danh sách đơn vị');
  });

  it('thiếu cột bắt buộc → 400 FILE_INVALID, câu báo nêu đúng tên cột thiếu', async () => {
    const tieuDe = TIEU_DE.filter((t) => t !== 'Cấp tài khoản' && t !== 'Loại đơn vị');
    const res = await qt.taiTepLen(await taoTepTuO([[1, 'Xã Mẫu X', 'dux_x', null, null, null]], { tieuDe }));
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('FILE_INVALID');
    expect(cauLoi(res)).toBe('Dòng đầu của trang tính thiếu cột: "Loại đơn vị", "Cấp tài khoản". Tên cột phải ghi đúng như mẫu.');
  });

  it('hai cột cùng tên → 400 FILE_INVALID (không đoán cột nào đúng)', async () => {
    const res = await qt.taiTepLen(await taoTepTuO([[1, 'Xã Mẫu X', XA_PHUONG, 'dux_x', null, null, 'Có', null, 'dux_y']], { tieuDe: [...TIEU_DE, 'Tên đăng nhập'] }));
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('FILE_INVALID');
    expect(cauLoi(res)).toMatch(/nhiều hơn một cột tên "Tên đăng nhập"/);
  });

  it('tệp chỉ có dòng tiêu đề, hoặc chỉ có các dòng trống → 400 FILE_INVALID', async () => {
    for (const dong of [[], [[1, null, null, null, null, null, null, 'chỉ có ghi chú']]]) {
      const res = await qt.taiTepLen(await taoTepTuO(dong as (string | number | null)[][]));
      expect(res.status).toBe(400);
      expect(maLoi(res)).toBe('FILE_INVALID');
      expect(cauLoi(res)).toBe('Tệp không có dòng dữ liệu nào dưới dòng tiêu đề.');
    }
  });

  it('dòng trống xen giữa bị bỏ qua nhưng số dòng báo ra vẫn là số dòng trong tệp Excel', async () => {
    const s = moi();
    const tep = await taoTepTuO([
      dongThanhO({ ten: `Xã Mẫu a${s}`, tenDangNhap: `dux_a${s}` }, 1),
      [2, null, null, null, null, null, null, null],
      dongThanhO({ ten: null, tenDangNhap: `dux_b${s}` }, 3),
    ]);
    const xt = (await qt.taiTepLen(tep)).body.data as XemTruoc;
    expect(xt.dong.map((d) => [d.soDong, d.trangThai])).toEqual([[2, 'SE_TAO'], [4, 'LOI']]);
  });

  it('hơn 2.000 dòng dữ liệu → 400 FILE_INVALID; đúng 2.000 dòng thì nhận', async () => {
    const s = moi();
    const dong = (soDong: number): DongDs[] => Array.from({ length: soDong }, (_, i) => ({ ten: `Xã Mẫu nhiều ${s} ${i}`, tenDangNhap: `dux_nh${s}_${i}`, cap: 'Không' }));
    const qua = await qt.taiTepLen(await taoTepDanhSach(dong(2001)));
    expect(qua.status).toBe(400);
    expect(maLoi(qua)).toBe('FILE_INVALID');
    expect(cauLoi(qua)).toMatch(/hơn 2\.000 dòng/);
    const vua = await qt.taiTepLen(await taoTepDanhSach(dong(2000)));
    expect(vua.status).toBe(201);
    expect((vua.body.data as XemTruoc).dem.khongCap).toBe(2000);
  });

  it('ô kiểu số, kiểu ngày ở cột chữ được đọc thành chữ, không làm hỏng yêu cầu', async () => {
    const s = moi();
    const tep = await taoTepTuO([[1, 12345, XA_PHUONG, Number(`9${s}123`), null, null, 'Có', null]]);
    const res = await qt.taiTepLen(tep);
    expect(res.status).toBe(201);
    const d = (res.body.data as XemTruoc).dong[0]!;
    expect(d.tenDonVi).toBe('12345');
    expect(d.tenDangNhap).toBe(`9${s}123`);
  });
});

describe('Tên đăng nhập tự tạo và so trùng tên đơn vị', () => {
  it('ô "Tên đăng nhập" trống: tự tạo từ tên không dấu, trùng thì thêm số; tài khoản tạo ra dùng đúng tên đó', async () => {
    const s = moi();
    await taoTaiKhoan(bo.db, { tenDangNhap: `xamautudong${s}tan`, quyen: 'LANH_DAO' });
    const xt = await xemTruoc([
      { ten: `Xã Mẫu tự động ${s} Tân` },
      { ten: `Xã Mẫu tự động ${s} Tấn` },
      { ten: `Xã Mẫu tự động ${s} Đông` },
    ]);
    expect(xt.dong.map((d) => [d.trangThai, d.tenDangNhap, d.tenDangNhapTuTao])).toEqual([
      ['SE_TAO', `xamautudong${s}tan2`, true],
      ['SE_TAO', `xamautudong${s}tan3`, true],
      ['SE_TAO', `xamautudong${s}dong`, true],
    ]);
    const res = await thucHien(xt.id);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    const tk = await bo.db.taiKhoan.findMany({ where: { tenDangNhap: { startsWith: `xamautudong${s}` }, quyen: 'DON_VI' }, select: { tenDangNhap: true, donVi: { select: { ten: true } } }, orderBy: { tenDangNhap: 'asc' } });
    expect(tk).toEqual([
      { tenDangNhap: `xamautudong${s}dong`, donVi: { ten: `Xã Mẫu tự động ${s} Đông` } },
      { tenDangNhap: `xamautudong${s}tan2`, donVi: { ten: `Xã Mẫu tự động ${s} Tân` } },
      { tenDangNhap: `xamautudong${s}tan3`, donVi: { ten: `Xã Mẫu tự động ${s} Tấn` } },
    ]);
  });

  it('"hoà" và "hòa", "uỷ" và "ủy": đơn vị đã có trong hệ thống được nhận là "Đã có", không tạo bản thứ hai', async () => {
    const s = moi();
    await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu ${s} Hoà`, `dux_hoa${s}`);
    await taoDonViCoTaiKhoan(bo.db, `Uỷ ban Mẫu ${s}`, `uyban_mau${s}`, { loai: 'SO_NGANH' });
    const truoc = await dem();
    const xt = await xemTruoc([
      { ten: `Xã Mẫu ${s} Hòa`, tenDangNhap: `dux_hoa${s}` },
      { ten: `ỦY BAN MẪU ${s}`, loai: SO_NGANH, tenDangNhap: `uyban_mau${s}` },
      { ten: `Xã  Mẫu ${s}   hòa`, tenDangNhap: null },
    ]);
    expect(trangThai(xt)).toEqual(['DA_CO', 'DA_CO', 'DA_CO']);
    const res = await thucHien(xt.id);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('INVALID_STATE');
    expect(cauLoi(res)).toBe('Danh sách không có dòng nào cần tạo tài khoản.');
    expect(await dem()).toEqual(truoc);
  });

  it('"hoà" và "hòa" cùng nằm trong một tệp → cả hai dòng lỗi TRUNG_TEN_DON_VI', async () => {
    const s = moi();
    const xt = await xemTruoc([
      { ten: `Phường Mẫu ${s} Thuỷ`, tenDangNhap: `dup_a${s}` },
      { ten: `Phường Mẫu ${s} Thủy`, tenDangNhap: `dup_b${s}` },
    ]);
    expect(trangThai(xt)).toEqual(['LOI', 'LOI']);
    expect(xt.dong.map((d) => d.loi.map((l) => l.ma))).toEqual([['TRUNG_TEN_DON_VI'], ['TRUNG_TEN_DON_VI']]);
  });

  it('đơn vị đã có nhưng tệp ghi tên đăng nhập khác → LOI TRUNG_TEN_DON_VI; tên đăng nhập đã thuộc tài khoản của Ban → LOI TRUNG_TEN_DANG_NHAP', async () => {
    const s = moi();
    await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu giữ ${s}`, `dux_giu${s}`);
    const xt = await xemTruoc([
      { ten: `Xã Mẫu giữ ${s}`, tenDangNhap: `dux_khac${s}` },
      { ten: `Xã Mẫu chiếm ${s}`, tenDangNhap: 'quantri' },
      { ten: `Xã Mẫu chiếm hai ${s}`, tenDangNhap: danCu.thamDinh.tenDangNhap.toUpperCase() },
    ]);
    expect(xt.dong.map((d) => d.loi.map((l) => l.ma))).toEqual([['TRUNG_TEN_DON_VI'], ['TRUNG_TEN_DANG_NHAP'], ['TRUNG_TEN_DANG_NHAP']]);
    // Câu báo của dòng 1 nêu tên đăng nhập đang giữ; chỉ quản trị thấy bản xem trước này.
    expect(xt.dong[0]!.loi[0]!.thongBao).toContain(`dux_giu${s}`);
  });

  it('đơn vị đã có nhưng khác loại, mục việc riêng → "Đã có" kèm ghi chú; hệ thống KHÔNG tự sửa', async () => {
    const s = moi();
    const tk = await taoDonViCoTaiKhoan(bo.db, `Cơ quan Mẫu giữ ${s}`, `coquan_giu${s}`, { loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.4', bieuSoRieng: 'CONG_AN' });
    const xt = await xemTruoc([{ ten: `Cơ quan Mẫu giữ ${s}`, loai: SO_NGANH, tenDangNhap: `coquan_giu${s}` }, { ten: `Xã Mẫu kèm ${s}`, tenDangNhap: `dux_kem${s}` }]);
    expect(trangThai(xt)).toEqual(['DA_CO', 'SE_TAO']);
    expect(xt.dong[0]!.ghiChu).toEqual(['Khác thông tin đang lưu, hệ thống không tự sửa']);
    expect((await thucHien(xt.id)).status).toBe(200);
    const sau = await bo.db.donVi.findUniqueOrThrow({ where: { id: tk.donViId! } });
    expect(sau).toMatchObject({ loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.4', bieuSoRieng: 'CONG_AN' });
  });
});

describe('Thực hiện', () => {
  it('tạo đúng đơn vị và tài khoản của các dòng "Sẽ tạo"; dòng "Không cấp" không sinh đơn vị; trả token phiếu giao', async () => {
    const s = moi();
    const truoc = await dem();
    const xt = await xemTruoc(
      [
        { ten: `Xã Mẫu th ${s}`, tenDangNhap: `dux_th${s}` },
        { ten: `Sở Mẫu th ${s}`, loai: SO_NGANH, tenDangNhap: `so_th${s}` },
        { ten: `Cơ quan Mẫu th ${s}`, loai: CO_QUAN_RIENG, tenDangNhap: `coquan_th${s}`, muc: 'IV.7 và IV.1', bieuSo: 'Viện Kiểm sát' },
        { ten: `Cơ quan Mẫu chờ th ${s}`, loai: CO_QUAN_RIENG, cap: 'Cần xác nhận' },
      ],
      qt,
      `danh-sach-${s}.xlsx`,
    );
    const res = await thucHien(xt.id);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    const kq = res.body.data as { daTao: number; phieu: { token: string; soPhieu: number; hetHanLuc: string } };
    expect(kq.daTao).toBe(3);
    expect(kq.phieu.soPhieu).toBe(3);
    expect(kq.phieu.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Object.keys(res.body.data).sort()).toEqual(['daTao', 'phieu']);
    // Không có mật khẩu nào trong phản hồi thực hiện: mật khẩu chỉ nằm trong tệp phiếu giao.
    expect(JSON.stringify(res.body)).not.toMatch(/matKhau/i);

    const sau = await dem();
    expect(sau.donVi - truoc.donVi).toBe(3);
    expect(sau.taiKhoan - truoc.taiKhoan).toBe(3);
    expect(await bo.db.donVi.count({ where: { ten: `Cơ quan Mẫu chờ th ${s}` } })).toBe(0);

    const coQuan = await bo.db.donVi.findFirstOrThrow({ where: { ten: `Cơ quan Mẫu th ${s}` }, include: { taiKhoan: true } });
    expect(coQuan).toMatchObject({ loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.7,IV.1', bieuSoRieng: 'VIEN_KIEM_SAT', laMau: false });
    expect(coQuan.taiKhoan).toMatchObject({ tenDangNhap: `coquan_th${s}`, quyen: 'DON_VI', phaiDoiMatKhau: true, biKhoa: false, laMau: false, hoTen: null, taoBoiId: danCu.quanTri.id });
    expect(coQuan.taiKhoan!.matKhauBam).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);

    const lo = await qt.get(`${NHAP}/${xt.id}`);
    expect(lo.body.data.trangThai).toBe('DA_THUC_HIEN');
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'nhap_danh_sach.thuc_hien', doiTuong: `lo_nhap:${xt.id}` } });
    expect(nk.tenDangNhap).toBe('quantri');
    const chiTiet = nk.chiTiet as { tenTep: string; maBamTep: string; soDaTao: number };
    expect(chiTiet.tenTep).toBe(`danh-sach-${s}.xlsx`);
    expect(chiTiet.soDaTao).toBe(3);
    expect(chiTiet.maBamTep).toMatch(/^[0-9a-f]{64}$/);
  });

  it('mật khẩu tạm trong phiếu giao đăng nhập được và buộc đổi mật khẩu; đơn vị mới chỉ thấy đơn vị của mình', async () => {
    const s = moi();
    const xt = await xemTruoc([{ ten: `Xã Mẫu vào ${s}`, tenDangNhap: `dux_vao${s}` }, { ten: `Xã Mẫu vào hai ${s}`, tenDangNhap: `dux_vaohai${s}` }]);
    const kq = (await thucHien(xt.id)).body.data as { phieu: { token: string } };
    const tep = await taiPhieu(qt, kq.phieu.token);
    expect(tep.status).toBe(200);
    const phieu = docPhieu(tep.body as Buffer);
    expect(phieu.map((p) => [p.capCho, p.tenDangNhap])).toEqual([[`Xã Mẫu vào ${s}`, `dux_vao${s}`], [`Xã Mẫu vào hai ${s}`, `dux_vaohai${s}`]]);
    expect(phieu[0]!.matKhauTam).not.toBe(phieu[1]!.matKhauTam);

    const k = new Khach(bo.app);
    const dn = await k.dangNhap(phieu[0]!.tenDangNhap, phieu[0]!.matKhauTam);
    expect(dn.status).toBe(200);
    expect(dn.body.data.toi).toMatchObject({ quyen: 'DON_VI', phaiDoiMatKhau: true, tenHienThi: `Xã Mẫu vào ${s}`, trangDau: '/viec-cua-don-vi' });
    expect(maLoi(await k.get('/api/don-vi/cua-toi'))).toBe('PASSWORD_CHANGE_REQUIRED');
    // Mật khẩu của phiếu này không mở được tài khoản của phiếu kia.
    expect((await new Khach(bo.app).dangNhap(phieu[1]!.tenDangNhap, phieu[0]!.matKhauTam)).status).toBe(401);
  });

  it('còn dòng lỗi → 409 INVALID_STATE, không tạo BẤT KỲ tài khoản nào (kể cả các dòng hợp lệ)', async () => {
    const s = moi();
    const truoc = await dem();
    const xt = await xemTruoc([
      { ten: `Xã Mẫu tốt ${s}`, tenDangNhap: `dux_tot${s}` },
      { ten: `Xã Mẫu hỏng ${s}`, loai: 'Loại lạ', tenDangNhap: `dux_hong${s}` },
      { ten: `Xã Mẫu tốt hai ${s}`, tenDangNhap: `dux_tothai${s}` },
    ]);
    expect(xt.dem).toMatchObject({ seTao: 2, loi: 1 });
    const res = await thucHien(xt.id);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('INVALID_STATE');
    expect(cauLoi(res)).toBe('Danh sách còn 1 dòng lỗi. Sửa trong tệp Excel rồi tải lên lại.');
    expect(await dem()).toEqual(truoc);
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: { in: [`dux_tot${s}`, `dux_tothai${s}`] } } })).toBe(0);
    // Lô vẫn chờ: người dùng xem lại được danh sách lỗi.
    expect((await qt.get(`${NHAP}/${xt.id}`)).body.data.trangThai).toBe('CHO_XAC_NHAN');
  });

  it('xem trước xong dữ liệu đổi (tên đăng nhập vừa bị cấp cho người khác) → 409 CONFLICT, không tạo gì', async () => {
    const s = moi();
    const xt = await xemTruoc([{ ten: `Xã Mẫu tranh ${s}`, tenDangNhap: `dux_tranh${s}` }, { ten: `Xã Mẫu yên ${s}`, tenDangNhap: `dux_yen${s}` }]);
    expect(trangThai(xt)).toEqual(['SE_TAO', 'SE_TAO']);
    const cap = await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: `dux_tranh${s}`, hoTen: 'Cán bộ mẫu chen vào', quyen: 'THAM_DINH' });
    expect(cap.status).toBe(201);
    const truoc = await dem();
    const res = await thucHien(xt.id);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('CONFLICT');
    expect(cauLoi(res)).toBe('Danh sách đã thay đổi so với lúc xem trước. Tải tệp lên lại.');
    expect(await dem()).toEqual(truoc);
    expect(await bo.db.donVi.count({ where: { ten: { in: [`Xã Mẫu tranh ${s}`, `Xã Mẫu yên ${s}`] } } })).toBe(0);
  });

  it('xem trước xong có đơn vị cùng tên được tạo (lô của quản trị khác chạy trước) → 409 CONFLICT', async () => {
    // Một người chỉ giữ một lô chờ (mục 6.5), nên hai lô cùng chờ phải thuộc hai quản trị khác nhau.
    const s = moi();
    const qtKhac = await taoTaiKhoan(bo.db, { tenDangNhap: `bnc_qtdoi${s}`, quyen: 'QUAN_TRI' });
    const khac = await vao(bo.app, qtKhac.tenDangNhap, qtKhac.matKhau);
    const dong = [{ ten: `Xã Mẫu đôi ${s}`, tenDangNhap: `dux_doi${s}` }];
    const a = await xemTruoc(dong);
    const b = await xemTruoc(dong, khac);
    // Lô của người này không hủy lô của người kia.
    expect((await qt.get(`${NHAP}/${a.id}`)).body.data.trangThai).toBe('CHO_XAC_NHAN');
    expect((await thucHien(a.id)).status).toBe(200);
    const res = await thucHien(b.id, khac);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('CONFLICT');
    expect(cauLoi(res)).toBe('Danh sách đã thay đổi so với lúc xem trước. Tải tệp lên lại.');
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu đôi ${s}` } })).toBe(1);
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: `dux_doi${s}` } })).toBe(1);
  });

  it('xem trước xong tên tự tạo bị chiếm → CONFLICT (không âm thầm đổi sang tên khác với bản đã xem)', async () => {
    const s = moi();
    const xt = await xemTruoc([{ ten: `Xã Mẫu tự ${s}` }]);
    expect(xt.dong[0]!.tenDangNhap).toBe(`xamautu${s}`);
    await taoTaiKhoan(bo.db, { tenDangNhap: `xamautu${s}`, quyen: 'LANH_DAO' });
    const res = await thucHien(xt.id);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('CONFLICT');
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu tự ${s}` } })).toBe(0);
  });

  it('bấm thực hiện hai lần: lần hai 409 INVALID_STATE; hai yêu cầu cùng lúc chỉ một yêu cầu tạo tài khoản', async () => {
    const s = moi();
    const xt = await xemTruoc([{ ten: `Xã Mẫu hai lần ${s}`, tenDangNhap: `dux_hailan${s}` }]);
    const [a, b] = await Promise.all([thucHien(xt.id), thucHien(xt.id, qt.banSao())]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    const hong = a.status === 409 ? a : b;
    expect(maLoi(hong)).toBe('INVALID_STATE');
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu hai lần ${s}` } })).toBe(1);
    const lan3 = await thucHien(xt.id);
    expect(lan3.status).toBe(409);
    expect(maLoi(lan3)).toBe('INVALID_STATE');
    expect(cauLoi(lan3)).toBe('Danh sách này đã được tạo tài khoản rồi.');
    expect(await bo.db.nhatKy.count({ where: { doiTuong: `lo_nhap:${xt.id}` } })).toBe(1);
  });

  it('tải lại đúng tệp sau khi đã thực hiện: mọi dòng "Đã có", không tạo thêm', async () => {
    const s = moi();
    const dong = [{ ten: `Xã Mẫu lại ${s}`, tenDangNhap: `dux_lai${s}` }, { ten: `Sở Mẫu lại ${s}`, loai: SO_NGANH }];
    const xt = await xemTruoc(dong);
    expect((await thucHien(xt.id)).status).toBe(200);
    const truoc = await dem();
    const lai = await xemTruoc(dong);
    expect(trangThai(lai)).toEqual(['DA_CO', 'DA_CO']);
    expect(lai.dem).toEqual({ tongDong: 2, seTao: 0, daCo: 2, khongCap: 0, loi: 0 });
    expect(lai.dong.every((d) => d.ghiChu.length === 0)).toBe(true);
    expect((await thucHien(lai.id)).status).toBe(409);
    expect(await dem()).toEqual(truoc);
  });
});

describe('Lô nhập: chủ lô, hết hạn, hủy', () => {
  it('lô của quản trị khác coi như không có: xem, thực hiện, hủy đều 404; không tạo gì', async () => {
    const s = moi();
    const qtKhac = await taoTaiKhoan(bo.db, { tenDangNhap: `bnc_qtkhac${s}`, quyen: 'QUAN_TRI' });
    const khac = await vao(bo.app, qtKhac.tenDangNhap, qtKhac.matKhau);
    const xt = await xemTruoc([{ ten: `Xã Mẫu của tôi ${s}`, tenDangNhap: `dux_cuatoi${s}` }]);
    const khongCo = await khac.get(`${NHAP}/00000000-0000-4000-8000-000000000000`);
    for (const res of [await khac.get(`${NHAP}/${xt.id}`), await khac.post(`${NHAP}/${xt.id}/thuc-hien`), await khac.post(`${NHAP}/${xt.id}/huy`)]) {
      expect(res.status).toBe(404);
      expect(res.body).toEqual(khongCo.body);
    }
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu của tôi ${s}` } })).toBe(0);
    // Chủ lô vẫn dùng được: người khác không hủy hộ được.
    expect((await qt.get(`${NHAP}/${xt.id}`)).body.data.trangThai).toBe('CHO_XAC_NHAN');
    expect((await thucHien(xt.id)).status).toBe(200);
  });

  it('cùng một quản trị tải tệp mới: lô chờ cũ của chính người đó bị hủy, lô của quản trị khác giữ nguyên (INFO-08)', async () => {
    const s = moi();
    const qtKhac = await taoTaiKhoan(bo.db, { tenDangNhap: `bnc_qtgiu${s}`, quyen: 'QUAN_TRI' });
    const khac = await vao(bo.app, qtKhac.tenDangNhap, qtKhac.matKhau);
    const cuaKhac = await xemTruoc([{ ten: `Xã Mẫu người khác ${s}`, tenDangNhap: `dux_nguoikhac${s}` }], khac);
    const cu = await xemTruoc([{ ten: `Xã Mẫu lô cũ ${s}`, tenDangNhap: `dux_locu${s}` }]);
    const cu2 = await xemTruoc([{ ten: `Xã Mẫu lô cũ hai ${s}`, tenDangNhap: `dux_locuhai${s}` }]);
    const moiNhat = await xemTruoc([{ ten: `Xã Mẫu lô mới ${s}`, tenDangNhap: `dux_lomoi${s}` }]);

    // Không còn quá một lô chờ cho mỗi người.
    expect(await bo.db.loNhap.count({ where: { taoBoiId: danCu.quanTri.id, trangThai: 'CHO_XAC_NHAN' } })).toBe(1);
    for (const lo of [cu, cu2]) {
      expect((await qt.get(`${NHAP}/${lo.id}`)).body.data.trangThai).toBe('DA_HUY');
      const truoc = await dem();
      const res = await thucHien(lo.id);
      expect(res.status).toBe(409);
      expect(maLoi(res)).toBe('INVALID_STATE');
      expect(cauLoi(res)).toBe('Lần nhập danh sách này đã bị hủy. Tải tệp lên lại.');
      expect(await dem()).toEqual(truoc);
    }
    expect(await bo.db.donVi.count({ where: { ten: { in: [`Xã Mẫu lô cũ ${s}`, `Xã Mẫu lô cũ hai ${s}`] } } })).toBe(0);

    // Lô mới nhất và lô của người khác vẫn dùng được.
    expect((await khac.get(`${NHAP}/${cuaKhac.id}`)).body.data.trangThai).toBe('CHO_XAC_NHAN');
    expect((await thucHien(moiNhat.id)).status).toBe(200);
    expect((await thucHien(cuaKhac.id, khac)).status).toBe(200);
    expect(await bo.db.donVi.count({ where: { ten: { in: [`Xã Mẫu lô mới ${s}`, `Xã Mẫu người khác ${s}`] } } })).toBe(2);
  });

  it('tệp bị từ chối (không đọc được) KHÔNG hủy lô đang chờ của người đó', async () => {
    const s = moi();
    const cho = await xemTruoc([{ ten: `Xã Mẫu còn chờ ${s}`, tenDangNhap: `dux_concho${s}` }]);
    const hong = await qt.taiTepLen(Buffer.from('không phải tệp excel'), 'hong.xlsx');
    expect(hong.status).toBe(400);
    expect((await qt.get(`${NHAP}/${cho.id}`)).body.data.trangThai).toBe('CHO_XAC_NHAN');
    expect((await thucHien(cho.id)).status).toBe(200);
  });

  it('lúc khởi động: lô đã hết hạn quá 7 ngày bị dọn (mọi trạng thái), lô mới hơn giữ nguyên, nhật ký không bị đụng (INFO-08)', async () => {
    const s = moi();
    const NGAY = 24 * 60 * 60_000;
    const cho = await xemTruoc([{ ten: `Xã Mẫu dọn lô ${s}`, tenDangNhap: `dux_donlo${s}` }]);
    const mau = await bo.db.loNhap.findUniqueOrThrow({ where: { id: cho.id } });
    const taoLoCu = async (ma: string, cachNgay: number, trangThai: string): Promise<string> => {
      const id = `lo-cu-${ma}-${s}`;
      await bo.db.loNhap.create({
        data: {
          id,
          taoBoiId: mau.taoBoiId,
          taoLuc: new Date(Date.now() - cachNgay * NGAY - 30 * 60_000),
          hetHanLuc: new Date(Date.now() - cachNgay * NGAY),
          tenTep: 'cu.xlsx',
          bamTep: mau.bamTep,
          duLieu: mau.duLieu as object,
          trangThai,
        },
      });
      return id;
    };
    const qua7 = [await taoLoCu('a', 8, 'CHO_XAC_NHAN'), await taoLoCu('b', 30, 'DA_HUY'), await taoLoCu('c', 400, 'DA_THUC_HIEN')];
    const chua7 = [await taoLoCu('d', 6, 'DA_HUY'), await taoLoCu('e', 1, 'DA_THUC_HIEN')];
    const nhatKyTruoc = await bo.db.nhatKy.count();

    await bo.dv.xacThuc.khoiDong();

    expect(await bo.db.loNhap.count({ where: { id: { in: qua7 } } })).toBe(0);
    expect(await bo.db.loNhap.count({ where: { id: { in: chua7 } } })).toBe(2);
    // Lô đang chờ còn hạn vẫn dùng được sau khi dọn.
    expect((await qt.get(`${NHAP}/${cho.id}`)).body.data.trangThai).toBe('CHO_XAC_NHAN');
    expect(await bo.db.nhatKy.count()).toBe(nhatKyTruoc);
    await bo.db.loNhap.deleteMany({ where: { id: { in: chua7 } } });
    expect((await thucHien(cho.id)).status).toBe(200);
  });

  it('mã lô lạ, mã lô có ký tự đặc biệt → 404 hoặc 400, không lỗi 500', async () => {
    for (const id of ['khong-co', "1' OR '1'='1", '..%2F..%2Fetc', '%00', 'a'.repeat(64)]) {
      const res = await qt.get(`${NHAP}/${id}`);
      expect([400, 404], id).toContain(res.status);
    }
    expect((await qt.get(`${NHAP}/${'a'.repeat(65)}`)).status).toBe(400);
  });

  it('quá 30 phút: lô hết hạn, thực hiện bị từ chối, không tạo gì', async () => {
    const s = moi();
    const xt = await xemTruoc([{ ten: `Xã Mẫu hạn ${s}`, tenDangNhap: `dux_han${s}` }]);
    // Giữ phiên sống qua mốc 30 phút bằng một thao tác ở phút 20.
    tuaDongHo(20 * PHUT);
    expect((await qt.post('/api/auth/hoat-dong')).status).toBe(204);
    tuaDongHo(29 * PHUT + 55_000);
    expect((await qt.get(`${NHAP}/${xt.id}`)).body.data.trangThai).toBe('CHO_XAC_NHAN');
    tuaDongHo(30 * PHUT + 1_000);
    expect((await qt.get(`${NHAP}/${xt.id}`)).body.data.trangThai).toBe('HET_HAN');
    const res = await thucHien(xt.id);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('INVALID_STATE');
    expect(cauLoi(res)).toBe('Bản xem trước đã quá 30 phút. Tải tệp lên lại.');
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu hạn ${s}` } })).toBe(0);
    // Hủy lô đã hết hạn: không phải lỗi.
    expect((await qt.post(`${NHAP}/${xt.id}/huy`)).status).toBe(204);
  });

  it('hủy: 204; hủy lần hai vẫn 204; đã hủy thì không thực hiện được; đã thực hiện thì không hủy được', async () => {
    const s = moi();
    const xt = await xemTruoc([{ ten: `Xã Mẫu hủy ${s}`, tenDangNhap: `dux_huy${s}` }]);
    expect((await qt.post(`${NHAP}/${xt.id}/huy`)).status).toBe(204);
    expect((await qt.post(`${NHAP}/${xt.id}/huy`)).status).toBe(204);
    expect((await qt.get(`${NHAP}/${xt.id}`)).body.data.trangThai).toBe('DA_HUY');
    const res = await thucHien(xt.id);
    expect(res.status).toBe(409);
    expect(maLoi(res)).toBe('INVALID_STATE');
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu hủy ${s}` } })).toBe(0);

    const xong = await xemTruoc([{ ten: `Xã Mẫu xong ${s}`, tenDangNhap: `dux_xong${s}` }]);
    expect((await thucHien(xong.id)).status).toBe(200);
    const huy = await qt.post(`${NHAP}/${xong.id}/huy`);
    expect(huy.status).toBe(409);
    expect(maLoi(huy)).toBe('INVALID_STATE');
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu xong ${s}` } })).toBe(1);
  });

  it('quản trị bị khóa giữa chừng: lô đã xem trước không thực hiện được nữa', async () => {
    const s = moi();
    const tk = await taoTaiKhoan(bo.db, { tenDangNhap: `bnc_qtbikhoa${s}`, quyen: 'QUAN_TRI' });
    const k = await vao(bo.app, tk.tenDangNhap, tk.matKhau);
    const xt = await xemTruoc([{ ten: `Xã Mẫu khóa ${s}`, tenDangNhap: `dux_khoa${s}` }], k);
    expect((await qt.post(`/api/quan-tri/tai-khoan/${tk.id}/khoa`)).status).toBe(200);
    expect((await thucHien(xt.id, k)).status).toBe(401);
    expect(await bo.db.donVi.count({ where: { ten: `Xã Mẫu khóa ${s}` } })).toBe(0);
  });
});

describe('Tên tệp (header X-Ten-Tep)', () => {
  async function ten(header: string | null): Promise<{ status: number; tenTep?: string; ma?: string }> {
    const s = moi();
    const tep = await taoTepDanhSach([{ ten: `Xã Mẫu tên tệp ${s}`, tenDangNhap: `dux_tentep${s}`, cap: 'Không' }]);
    const res = await qt.goi('POST', `${NHAP}/xem-truoc`, {
      tho: { kieu: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', noiDung: tep },
      ...(header === null ? {} : { headers: { 'X-Ten-Tep': header } }),
    });
    return { status: res.status, tenTep: res.body?.data?.tenTep as string | undefined, ma: maLoi(res) };
  }

  it('tên tiếng Việt mã hóa URL được giữ nguyên', async () => {
    expect(await ten(encodeURIComponent('Danh sách đơn vị mẫu.xlsx'))).toMatchObject({ status: 201, tenTep: 'Danh sách đơn vị mẫu.xlsx' });
  });

  it('đường dẫn bị cắt, chỉ giữ tên tệp; ký tự điều khiển bị bỏ', async () => {
    expect((await ten(encodeURIComponent('..\\..\\Windows\\System32\\ds.xlsx'))).tenTep).toBe('ds.xlsx');
    expect((await ten(encodeURIComponent('../../etc/ds.xlsx'))).tenTep).toBe('ds.xlsx');
    expect((await ten(encodeURIComponent('ds\u0000\u202e.xlsx'))).tenTep).toBe('ds.xlsx');
  });

  it('không có header hoặc mã hóa hỏng: dùng tên mặc định, không lỗi 500', async () => {
    expect(await ten(null)).toMatchObject({ status: 201, tenTep: 'danh-sach.xlsx' });
    expect(await ten('%E0%A4%A')).toMatchObject({ status: 201, tenTep: 'danh-sach.xlsx' });
  });

  it('tên không có đuôi .xlsx → 400 FILE_INVALID', async () => {
    for (const t of ['ds.xls', 'ds.xlsx.exe', 'ds.csv', 'ds']) {
      expect(await ten(encodeURIComponent(t)), t).toMatchObject({ status: 400, ma: 'FILE_INVALID' });
    }
  });

  it('tên rất dài bị cắt còn 200 ký tự, vẫn giữ đuôi', async () => {
    const kq = await ten(encodeURIComponent(`${'a'.repeat(400)}.xlsx`));
    expect(kq.status).toBe(201);
    expect(kq.tenTep).toHaveLength(200);
    expect(kq.tenTep!.endsWith('.xlsx')).toBe(true);
  });

  it('tên tệp chứa thẻ HTML được lưu và trả lại nguyên văn như dữ liệu (giao diện phải hiện dạng chữ)', async () => {
    const kq = await ten(encodeURIComponent('<img src=x onerror=alert(1)>.xlsx'));
    expect(kq).toMatchObject({ status: 201, tenTep: '<img src=x onerror=alert(1)>.xlsx' });
  });
});

describe('Dữ liệu của lô nhập trong CSDL', () => {
  it('lưu mã băm SHA-256 của tệp, không lưu chính tệp; lô không chứa mật khẩu', async () => {
    const s = moi();
    const tep = await taoTepDanhSach([{ ten: `Xã Mẫu băm ${s}`, tenDangNhap: `dux_bam${s}` }]);
    const res = await qt.taiTepLen(tep);
    const lo = await bo.db.loNhap.findUniqueOrThrow({ where: { id: res.body.data.id as string } });
    expect(lo.bamTep).toBe(createHash('sha256').update(tep).digest('hex'));
    expect(lo.taoBoiId).toBe(danCu.quanTri.id);
    expect((await thucHien(lo.id)).status).toBe(200);
    const sau = await bo.db.loNhap.findUniqueOrThrow({ where: { id: lo.id } });
    expect(JSON.stringify(sau.duLieu)).not.toMatch(/matKhau|argon2/i);
  });

  it('một đơn vị trong CSDL chưa có tài khoản mà tệp ghi lại → lỗi, không gắn tài khoản vào đơn vị có sẵn', async () => {
    const s = moi();
    const dv = await taoDonVi(bo.db, { ten: `Xã Mẫu mồ côi ${s}` });
    const xt = await xemTruoc([{ ten: `Xã Mẫu mồ côi ${s}`, tenDangNhap: `dux_moco${s}` }]);
    expect(trangThai(xt)).toEqual(['LOI']);
    expect((xt.dong[0] as DongXemTruoc).loi[0]!.ma).toBe('TRUNG_TEN_DON_VI');
    expect((await thucHien(xt.id)).status).toBe(409);
    expect(await bo.db.taiKhoan.count({ where: { donViId: dv.id } })).toBe(0);
  });
});
