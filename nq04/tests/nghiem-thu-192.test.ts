// Điều kiện "Đạt khi" của đợt 1: "Nhập được file 192 tài khoản".
// Tệp do test TỰ SINH với 195 dòng TÊN MẪU, cùng cấu trúc cột với tệp của Ban (không dùng, không chép tệp thật).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { XemTruoc } from '@/core/kieu';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { TIEU_DE, danhSach195, taoTepDanhSach } from './helpers/excel';
import { Khach, maLoi, vao } from './helpers/khach';
import { docPhieu, soNgatTrang, taiPhieu } from './helpers/phieu';
import type { PhieuDoc } from './helpers/phieu';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;
let tep: Buffer;
let xt: XemTruoc;
let phieu: PhieuDoc[];
let tepPhieu: Buffer;
let msXemTruoc = 0;
let msThucHien = 0;
let msTaiPhieu = 0;

const ds = danhSach195();

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  tep = await taoTepDanhSach(ds, { kemTrangKhac: true });
});
afterAll(() => bo.dong());

describe('Nghiệm thu: nhập tệp 195 dòng, 192 dòng "Có"', () => {
  it('tệp thử có đúng cơ cấu: 195 dòng, 192 "Có", 3 "Cần xác nhận"; 8 cột như tệp của Ban; kèm trang tính khác', () => {
    expect(ds).toHaveLength(195);
    expect(ds.filter((d) => d.cap === undefined).length).toBe(192);
    expect(ds.filter((d) => d.cap === 'Cần xác nhận').length).toBe(3);
    expect(TIEU_DE).toEqual(['STT', 'Tên đơn vị', 'Loại đơn vị', 'Tên đăng nhập', 'Mục việc riêng', 'Biểu số riêng', 'Cấp tài khoản', 'Ghi chú']);
    expect(ds.filter((d) => d.loai === 'Xã, phường').length).toBe(166);
    expect(ds.filter((d) => d.loai === 'Sở, ngành').length).toBe(14);
    expect(ds.filter((d) => d.loai === 'Cơ quan có việc riêng' && d.cap === undefined).length).toBe(12);
    // Chỉ tên mẫu.
    expect(ds.every((d) => /Mẫu/.test(String(d.ten)))).toBe(true);
    expect(tep.length).toBeLessThan(2 * 1024 * 1024);
  });

  it('xem trước: 192 "Sẽ tạo", 3 "Không cấp", 0 lỗi, 0 "Đã có"', async () => {
    const t0 = performance.now();
    const res = await qt.taiTepLen(tep, 'danh-sach-195-dong-mau.xlsx');
    msXemTruoc = performance.now() - t0;
    expect(res.status, JSON.stringify(res.body).slice(0, 500)).toBe(201);
    xt = res.body.data as XemTruoc;
    expect(xt.dem).toEqual({ tongDong: 195, seTao: 192, daCo: 0, khongCap: 3, loi: 0 });
    expect(xt.dong).toHaveLength(195);
    expect(xt.dong.filter((d) => d.trangThai === 'KHONG_CAP').map((d) => d.capTaiKhoan)).toEqual(['Cần xác nhận', 'Cần xác nhận', 'Cần xác nhận']);
    expect(xt.dong.every((d) => d.loi.length === 0)).toBe(true);
    // Chưa tạo gì.
    expect(await bo.db.donVi.count()).toBe(2);
  });

  it('thực hiện: tạo ĐÚNG 192 đơn vị và 192 tài khoản đơn vị; 3 dòng "Cần xác nhận" không sinh đơn vị', async () => {
    const truoc = { donVi: await bo.db.donVi.count(), taiKhoan: await bo.db.taiKhoan.count() };
    const t0 = performance.now();
    const res = await qt.post(`/api/quan-tri/nhap-danh-sach/${xt.id}/thuc-hien`);
    msThucHien = performance.now() - t0;
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body.data.daTao).toBe(192);
    expect(res.body.data.phieu.soPhieu).toBe(192);

    expect((await bo.db.donVi.count()) - truoc.donVi).toBe(192);
    expect((await bo.db.taiKhoan.count()) - truoc.taiKhoan).toBe(192);
    const moiTao = await bo.db.donVi.findMany({ where: { id: { notIn: [danCu.donViA.donViId!, danCu.donViB.donViId!] } }, include: { taiKhoan: true } });
    expect(moiTao).toHaveLength(192);
    expect(moiTao.every((d) => d.taiKhoan !== null && d.taiKhoan.quyen === 'DON_VI' && d.taiKhoan.phaiDoiMatKhau && !d.taiKhoan.biKhoa && !d.laMau && !d.taiKhoan.laMau)).toBe(true);
    expect(moiTao.filter((d) => d.loai === 'XA_PHUONG')).toHaveLength(166);
    expect(moiTao.filter((d) => d.loai === 'SO_NGANH')).toHaveLength(14);
    expect(moiTao.filter((d) => d.loai === 'CO_QUAN_RIENG')).toHaveLength(12);
    expect(moiTao.filter((d) => d.bieuSoRieng !== null).map((d) => d.bieuSoRieng).sort()).toEqual(['CONG_AN', 'TOA_AN', 'VIEN_KIEM_SAT']);
    expect(moiTao.filter((d) => d.loai === 'CO_QUAN_RIENG').every((d) => /^IV\.\d+(,IV\.\d+)*$/.test(d.mucViecRieng ?? ''))).toBe(true);
    expect(await bo.db.donVi.count({ where: { ten: { contains: 'chờ' } } })).toBe(0);
    // Tên đăng nhập đúng như trong tệp, mỗi tài khoản một bản băm khác nhau.
    const tenTrongTep = ds.filter((d) => d.cap === undefined).map((d) => String(d.tenDangNhap)).sort();
    expect(moiTao.map((d) => d.taiKhoan!.tenDangNhap).sort()).toEqual(tenTrongTep);
    expect(new Set(moiTao.map((d) => d.taiKhoan!.matKhauBam)).size).toBe(192);

    // Tải phiếu giao ngay (chỉ tải được một lần).
    const t1 = performance.now();
    const tai = await taiPhieu(qt, res.body.data.phieu.token as string);
    msTaiPhieu = performance.now() - t1;
    expect(tai.status).toBe(200);
    tepPhieu = tai.body as Buffer;
    phieu = docPhieu(tepPhieu);
  });

  it('toàn bộ việc nhập (xem trước, tạo 192 tài khoản, tải phiếu) xong dưới 60 giây', () => {
    const tong = msXemTruoc + msThucHien + msTaiPhieu;
    console.info(`[nghiệm thu 192] xem trước ${Math.round(msXemTruoc)} ms; thực hiện ${Math.round(msThucHien)} ms; tải phiếu ${Math.round(msTaiPhieu)} ms; tổng ${Math.round(tong)} ms`);
    expect(tong).toBeLessThan(60_000);
  });

  it('tệp Word phiếu giao có đúng 192 phiếu, mỗi phiếu một trang, mỗi tài khoản một mật khẩu tạm khác nhau', () => {
    expect(phieu).toHaveLength(192);
    expect(soNgatTrang(tepPhieu)).toBe(191);
    expect(new Set(phieu.map((p) => p.tenDangNhap)).size).toBe(192);
    expect(new Set(phieu.map((p) => p.matKhauTam)).size).toBe(192);
    expect(phieu.every((p) => /^[A-HJ-NP-Za-km-np-z2-9]{12}$/.test(p.matKhauTam))).toBe(true);
    const theoTen = new Map(ds.map((d) => [String(d.tenDangNhap), String(d.ten)]));
    expect(phieu.every((p) => theoTen.get(p.tenDangNhap) === p.capCho)).toBe(true);
  });

  it('mọi mật khẩu tạm trong phiếu đều đăng nhập được đúng tài khoản của nó và bị buộc đổi mật khẩu (thử 12 phiếu rải đều)', async () => {
    for (let i = 0; i < phieu.length; i += 16) {
      const p = phieu[i]!;
      const k = new Khach(bo.app);
      const res = await k.dangNhap(p.tenDangNhap, p.matKhauTam);
      expect(res.status, p.tenDangNhap).toBe(200);
      expect(res.body.data.toi).toMatchObject({ tenDangNhap: p.tenDangNhap, quyen: 'DON_VI', phaiDoiMatKhau: true, tenHienThi: p.capCho });
      expect(maLoi(await k.get('/api/don-vi/cua-toi'))).toBe('PASSWORD_CHANGE_REQUIRED');
    }
  });

  it('nhập lại đúng tệp đó: 192 dòng "Đã có", 3 "Không cấp", không tạo thêm gì', async () => {
    const truoc = { donVi: await bo.db.donVi.count(), taiKhoan: await bo.db.taiKhoan.count() };
    const res = await qt.taiTepLen(tep);
    expect(res.status).toBe(201);
    const lai = res.body.data as XemTruoc;
    expect(lai.dem).toEqual({ tongDong: 195, seTao: 0, daCo: 192, khongCap: 3, loi: 0 });
    expect(lai.dong.every((d) => d.ghiChu.length === 0)).toBe(true);
    const th = await qt.post(`/api/quan-tri/nhap-danh-sach/${lai.id}/thuc-hien`);
    expect(th.status).toBe(409);
    expect(maLoi(th)).toBe('INVALID_STATE');
    expect({ donVi: await bo.db.donVi.count(), taiKhoan: await bo.db.taiKhoan.count() }).toEqual(truoc);
  });

  it('danh sách tài khoản của quản trị thấy đủ 192 tài khoản đơn vị mới, lọc theo loại đúng số', async () => {
    const dem = async (qs: string): Promise<number> => (await qt.get(`/api/quan-tri/tai-khoan?pageSize=1&${qs}`)).body.meta.total as number;
    expect(await dem('quyen=DON_VI')).toBe(194); // 192 mới + 2 đơn vị dựng sẵn của test
    expect(await dem('quyen=DON_VI&loaiDonVi=SO_NGANH')).toBe(14);
    expect(await dem('quyen=DON_VI&loaiDonVi=CO_QUAN_RIENG')).toBe(12);
    expect(await dem('quyen=DON_VI&trangThai=CHUA_DANG_NHAP')).toBeGreaterThanOrEqual(180);
  });

  it('nhật ký ghi một dòng cho lần nhập, có số đã tạo 192, không có mật khẩu', async () => {
    const nk = await bo.db.nhatKy.findMany({ where: { hanhDong: 'nhap_danh_sach.thuc_hien' } });
    expect(nk).toHaveLength(1);
    expect(nk[0]!.chiTiet).toMatchObject({ soDaTao: 192, tenTep: 'danh-sach-195-dong-mau.xlsx' });
    const tho = JSON.stringify(await bo.db.nhatKy.findMany());
    for (const p of phieu) expect(tho.includes(p.matKhauTam)).toBe(false);
  });

  it('không mật khẩu tạm nào nằm trong tệp CSDL (kể cả WAL)', () => {
    const tho = bo.csdl.docTho();
    for (const p of phieu) expect(tho.includes(Buffer.from(p.matKhauTam, 'utf8')), p.tenDangNhap).toBe(false);
  });
});
