// Đợt 4: phạm vi dữ liệu, quyền và kênh phụ của danh mục dự án, nhà đất (ARCHITECTURE.md mục 19.4, 19.8 điểm 1 đến 3,
// 19.12.3; bài học D5-03 của đợt 3). Mọi phép thử đi qua HTTP rồi so từng dòng trong CSDL.
// Điều phải giữ: với một đơn vị, mục của đơn vị khác giống hệt mục không tồn tại; phản hồi cho đơn vị không đổi theo
// dữ liệu của đơn vị khác; đơn vị xem lịch sử không thấy tên cán bộ Ban, lý do hủy gộp, id hay nội dung mục của đơn vị khác.
import type { Response } from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { KetQuaLuuTaiSan, TaiSanChiTiet, XemTruocTaiSan } from '@/core/kieu';
import { doi, khoiTaoDanhMuc, pdfMau, themVanBan, idNhiemVu } from './helpers/dot-2';
import {
  boGiuRieng,
  boMuc,
  chupBang,
  chupDot4,
  datKhongCo,
  dungDanCu4,
  giuRieng,
  GOC,
  gop,
  huyGop,
  KHONG_CO_MUC,
  layCuaToi,
  layMuc,
  suaMuc,
  taiTepTaiSan,
  taoDonViThu,
  taoMucOk,
  tepTaiSan,
  thanLoi,
  thanSua,
  thanTao,
  themDauMatMuc,
  themTepMuc,
  themVanBanMuc,
  thucHienLo,
  xemMuc,
  xemTruocOk,
  xoaMinhChungMuc,
} from './helpers/dot-4';
import type { DanCu4, DonViThu } from './helpers/dot-4';
import { taoTepDanhSach } from './helpers/excel';
import { cauLoi, Khach, maLoi } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const KHONG_CO_ID = 987_654;
const KHONG_CO_LO = '00000000-0000-4000-8000-000000000000';
/** Chữ chỉ có trong dữ liệu của đơn vị khác; không được xuất hiện trong bất kỳ phản hồi nào cho đơn vị A. */
const DAU_RIENG_T = 'DAURIENGCUAT';
const LY_DO_HUY_GOP = 'Gộp nhầm, mục kia là của Sở Mẫu T (mẫu LYDOKIN).';

let bo: BoThu;
let dc: DanCu4;
let stt = 0;
const xaMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Xã Mẫu P${++stt}`, `dux_p${stt}`);
const soMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Sở Mẫu P${++stt}`, `so_p${stt}`, 'SO_NGANH');

const giua = (ds: number[]): number => [...ds].sort((a, b) => a - b)[Math.floor(ds.length / 2)]!;
async function do1(lam: () => Promise<unknown>): Promise<number> {
  const t = process.hrtime.bigint();
  await lam();
  return Number(process.hrtime.bigint() - t) / 1e6;
}

/** Mọi lệnh của đơn vị lên một mục theo id. `mc`: id minh chứng dùng cho lệnh xóa minh chứng. */
function lenhLenMuc(k: Khach, id: number, phienBan: number, mc: number): [string, () => Promise<Response>][] {
  const than = { phienBan, ten: 'Ghi đè (mẫu)', hienTrang: 'Ghi đè (mẫu).', phuongAn: 'CHUA_CO' };
  return [
    ['GET mục', () => k.get(`${GOC}/${id}`)],
    ['PUT mục', () => k.goi('PUT', `${GOC}/${id}`, { body: than })],
    ['POST bỏ', () => k.post(`${GOC}/${id}/bo`, { phienBan, lyDo: 'Bỏ hộ (mẫu).' })],
    ['POST khôi phục', () => k.post(`${GOC}/${id}/khoi-phuc`, { phienBan })],
    ['POST minh chứng văn bản', () => k.post(`${GOC}/${id}/minh-chung`, { loai: 'VAN_BAN', soVanBan: '99/QĐ-MAU', ngayVanBan: '2026-03-02', trichYeu: null })],
    ['POST minh chứng mật', () => k.post(`${GOC}/${id}/minh-chung`, { loai: 'VAN_BAN_MAT' })],
    ['PUT minh chứng tệp', () => themTepMuc(k, id, pdfMau('idor'))],
    ['DELETE minh chứng', () => k.goi('DELETE', `${GOC}/${id}/minh-chung/${mc}`)],
    ['GET nháp', () => k.get(`/api/ban-nhap/tai-san-${id}`)],
    ['PUT nháp', () => k.goi('PUT', `/api/ban-nhap/tai-san-${id}`, { body: { duLieu: { ten: 'nháp hộ (mẫu)' } } })],
    ['DELETE nháp', () => k.goi('DELETE', `/api/ban-nhap/tai-san-${id}`)],
  ];
}

beforeAll(async () => {
  bo = await dungUngDung();
  dc = await dungDanCu4(bo);
  await khoiTaoDanhMuc(bo);
});
afterAll(async () => {
  await bo.dong();
});

describe('phạm vi: mục của đơn vị khác giống hệt mục không tồn tại (mục 19.8 điểm 1)', () => {
  it('đọc, sửa, bỏ, khôi phục, thêm và xóa minh chứng, tải tệp, lưu nháp lên mục của đơn vị khác: 404, thân phản hồi y như id không có thật, CSDL không đổi', async () => {
    const a = await xaMoi();
    const b = await xaMoi();
    const t = await soMoi();
    const cuaA = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Đường Mẫu của A' });
    // Bốn dạng "mục của đơn vị khác".
    const cuaB = await taoMucOk(b.k, { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-12-31' });
    const coVb = doi<TaiSanChiTiet>(await themVanBanMuc(b.k, cuaB.id), 201);
    const coTep = doi<TaiSanChiTiet>(await themTepMuc(b.k, cuaB.id));
    const daBo = await taoMucOk(b.k, { ten: 'Kho cũ Mẫu đã bỏ' });
    doi(await boMuc(b.k, daBo.id));
    const trenDatA = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Đường Mẫu trên đất A', diaBanIds: [a.donViId] });
    const gopVaoA = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Đường Mẫu của A', diaBanIds: [a.donViId, b.donViId] });
    doi(await gop(dc.thamDinh.k, cuaA.id, gopVaoA.id));

    const truoc = await chupDot4(bo);
    const nhapTruoc = await chupBang(bo, 'ban_nhap');
    const mcB = coVb.minhChung[0]!.id;
    const mau = new Map<string, unknown>();
    for (const [ten, goi] of lenhLenMuc(a.k, KHONG_CO_ID, 1, mcB)) {
      const res = await goi();
      expect(res.status, `không tồn tại: ${ten}`).toBe(404);
      mau.set(ten, thanLoi(res));
    }
    const muc: [string, number, number][] = [
      ['mục của xã khác', cuaB.id, coTep.phienBan],
      ['mục đã bỏ của xã khác', daBo.id, 2],
      ['mục của sở nằm trên địa bàn mình', trenDatA.id, trenDatA.phienBan],
      ['mục của sở đã gộp vào mục của mình', gopVaoA.id, gopVaoA.phienBan + 1],
    ];
    for (const [loai, id, phienBan] of muc) {
      for (const [ten, goi] of lenhLenMuc(a.k, id, phienBan, mcB)) {
        const res = await goi();
        expect(res.status, `${loai}: ${ten}`).toBe(404);
        expect(thanLoi(res), `${loai}: ${ten}`).toEqual(mau.get(ten));
      }
    }
    expect(mau.get('GET mục')).toEqual({ error: { code: 'NOT_FOUND', message: KHONG_CO_MUC } });
    expect(await chupDot4(bo)).toEqual(truoc);
    expect(await chupBang(bo, 'ban_nhap')).toEqual(nhapTruoc);

    // Tệp minh chứng của mục thuộc đơn vị khác: 404 y như tệp không có thật; chủ tệp và Ban mở được.
    const tepB = coTep.minhChung.find((m) => m.loai === 'TEP')!.tep!.id;
    const [cuaNguoi, khongCo] = [await a.k.get(`/api/tep/${tepB}`), await a.k.get(`/api/tep/${KHONG_CO_ID}`)];
    expect([cuaNguoi.status, khongCo.status]).toEqual([404, 404]);
    expect(thanLoi(cuaNguoi)).toEqual(thanLoi(khongCo));
    expect((await t.k.get(`/api/tep/${tepB}`)).status).toBe(404);
    expect((await b.k.get(`/api/tep/${tepB}`, { nhiPhan: true })).status).toBe(200);
    expect((await dc.thamDinh.k.get(`/api/tep/${tepB}`, { nhiPhan: true })).status).toBe(200);
    expect((await dc.lanhDao.k.get(`/api/tep/${tepB}`, { nhiPhan: true })).status).toBe(200);
    // Quản trị không đọc tệp của đơn vị: 404 như tệp không có (mục 17.3.7).
    expect((await dc.quanTri.k.get(`/api/tep/${tepB}`)).status).toBe(404);
  });

  it('id minh chứng của mục khác (kể cả của chính mình) hoặc của việc: 404, không xóa gì; đường minh chứng cũ không đụng được minh chứng của mục', async () => {
    const a = await xaMoi();
    const b = await xaMoi();
    const [m1, m2] = [await taoMucOk(a.k), await taoMucOk(a.k, { ten: 'Nhà văn hóa cũ Mẫu 02' })];
    const mc1 = doi<TaiSanChiTiet>(await themVanBanMuc(a.k, m1.id), 201).minhChung[0]!.id;
    const mc2 = doi<TaiSanChiTiet>(await themVanBanMuc(a.k, m2.id), 201).minhChung[0]!.id;
    const cuaB = await taoMucOk(b.k);
    const mcB = doi<TaiSanChiTiet>(await themVanBanMuc(b.k, cuaB.id), 201).minhChung[0]!.id;
    const nv = await idNhiemVu(bo.db, 'CHUNG-01');
    const viec = doi<{ minhChung: { id: number }[] }>(await themVanBan(a.k, nv), 201);
    const mcViec = viec.minhChung[0]!.id;
    const truoc = await chupBang(bo, 'minh_chung');

    for (const [ten, mc] of [['của mục khác của mình', mc2], ['của đơn vị khác', mcB], ['của một việc', mcViec], ['không có thật', KHONG_CO_ID]] as const) {
      const res = await xoaMinhChungMuc(a.k, m1.id, mc);
      expect([res.status, cauLoi(res)], ten).toEqual([404, 'Không tìm thấy minh chứng này.']);
    }
    // Đường của đợt 2 (minh chứng của việc) gặp minh chứng của mục: 404 như không có, kể cả minh chứng của chính mình.
    for (const mc of [mc1, mcB]) {
      const xoa = await a.k.goi('DELETE', `/api/minh-chung/${mc}`);
      const gan = await a.k.goi('PUT', `/api/minh-chung/${mc}/tep`, { tho: { kieu: 'application/pdf', noiDung: pdfMau('cheo') }, headers: { 'X-Ten-Tep': 'cheo.pdf' } });
      const khong = await a.k.goi('DELETE', `/api/minh-chung/${KHONG_CO_ID}`);
      expect([xoa.status, gan.status, khong.status]).toEqual([404, 404, 404]);
      expect(thanLoi(xoa)).toEqual(thanLoi(khong));
    }
    expect(await chupBang(bo, 'minh_chung')).toEqual(truoc);
    expect(await bo.db.tep.count({ where: { donViId: a.donViId } })).toBe(0);
  });

  it('lô nhập Excel của tài khoản khác: xem, thực hiện, hủy đều 404 y như lô không có thật; lô không đổi; lô danh sách đơn vị của Quản trị cũng vậy', async () => {
    const a = await xaMoi();
    const b = await xaMoi();
    const loB = await xemTruocOk(b.k, [{ ten: 'Trạm bơm cũ Mẫu của B' }]);
    const tepDs = await taoTepDanhSach([{ ten: 'Xã Mẫu Lô Q1', loai: 'Xã, phường', tenDangNhap: 'dux_loq1' }]);
    const loQt = doi<{ id: string }>(await dc.quanTri.k.taiTepLen(tepDs), 201);
    const truoc = await chupBang(bo, 'lo_nhap');
    const soMuc = await bo.db.mucTaiSan.count();
    const lenh = (k: Khach, id: string): [string, () => Promise<Response>][] => [
      ['xem', () => k.get(`${GOC}/nhap/${id}`)],
      ['thực hiện', () => k.post(`${GOC}/nhap/${id}/thuc-hien`)],
      ['hủy', () => k.goi('DELETE', `${GOC}/nhap/${id}`)],
    ];
    const mau = new Map<string, unknown>();
    for (const [ten, goi] of lenh(a.k, KHONG_CO_LO)) {
      const res = await goi();
      expect(res.status, ten).toBe(404);
      mau.set(ten, thanLoi(res));
    }
    for (const id of [loB.id, loQt.id]) {
      for (const [ten, goi] of lenh(a.k, id)) {
        const res = await goi();
        expect(res.status, ten).toBe(404);
        expect(thanLoi(res), ten).toEqual(mau.get(ten));
      }
    }
    // Quản trị không dùng được lô danh mục của đơn vị qua đường nhập danh sách đơn vị.
    for (const [pt, duoi] of [['GET', ''], ['POST', '/thuc-hien'], ['DELETE', '']] as const) {
      const res = await dc.quanTri.k.goi(pt, `/api/quan-tri/nhap-danh-sach/${loB.id}${duoi}`);
      expect(res.status, `${pt} ${duoi}`).toBe(404);
    }
    // Mã lô lạ: 400 hoặc 404, không 500.
    for (const id of ['x'.repeat(65), '..%2F..%2Fetc%2Fpasswd', '%00', "' OR 1=1 --", loB.id.toUpperCase()]) {
      const res = await a.k.get(`${GOC}/nhap/${encodeURI(id)}`);
      expect([400, 404], id.slice(0, 20)).toContain(res.status);
    }
    expect(await chupBang(bo, 'lo_nhap')).toEqual(truoc);
    expect(await bo.db.mucTaiSan.count()).toBe(soMuc);
    // Chủ lô vẫn dùng được.
    expect(doi<{ daThem: number }>(await thucHienLo(b.k, loB.id))).toEqual({ daThem: 1 });
  });

  it('bản nháp của biểu một mục: chỉ tài khoản đơn vị; mục phải của mình, chưa bỏ, chưa bị gộp; bỏ mục hoặc gộp mục thì nháp bị xóa theo', async () => {
    const a = await xaMoi();
    const t = await soMoi();
    const cuaA = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Đường Mẫu nháp' });
    const cuaT = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Đường Mẫu nháp', diaBanIds: [a.donViId] });
    const boDi = await taoMucOk(a.k, { ten: 'Kho cũ Mẫu sẽ bỏ' });
    const nhap = (k: Khach, khoa: string) => k.goi('PUT', `/api/ban-nhap/${khoa}`, { body: { duLieu: { ten: 'đang gõ dở (mẫu)' } } });
    for (const khoa of ['tai-san-moi-NHA_DAT', 'tai-san-moi-DU_AN', `tai-san-${cuaA.id}`, `tai-san-${boDi.id}`]) doi(await nhap(a.k, khoa));
    doi(await nhap(t.k, `tai-san-${cuaT.id}`));
    for (const k of [dc.thamDinh.k, dc.lanhDao.k, dc.quanTri.k]) {
      for (const khoa of ['tai-san-moi-NHA_DAT', `tai-san-${cuaA.id}`]) {
        expect((await nhap(k, khoa)).status).toBe(403);
        expect((await k.get(`/api/ban-nhap/${khoa}`)).status).toBe(403);
        expect((await k.goi('DELETE', `/api/ban-nhap/${khoa}`)).status).toBe(403);
      }
    }
    for (const khoa of ['tai-san-moi-KHAC', 'tai-san-0', 'tai-san-01', 'tai-san--1', 'tai-san-1e3', 'tai-san-moi-nha_dat']) {
      expect((await nhap(a.k, khoa)).status, khoa).toBe(400);
    }
    const dem = (): Promise<number> => bo.db.banNhap.count({ where: { khoa: { in: [`tai-san-${boDi.id}`, `tai-san-${cuaT.id}`] } } });
    expect(await dem()).toBe(2);
    doi(await boMuc(a.k, boDi.id));
    doi(await gop(dc.thamDinh.k, cuaA.id, cuaT.id));
    expect(await dem()).toBe(0);
    // Mục đã bỏ, mục đã bị gộp: nháp không ghi lại được, câu trả lời y như mục không có.
    const khong = await nhap(a.k, `tai-san-${KHONG_CO_ID}`);
    for (const res of [await nhap(a.k, `tai-san-${boDi.id}`), await nhap(t.k, `tai-san-${cuaT.id}`), await nhap(a.k, `tai-san-${cuaT.id}`)]) {
      expect(res.status).toBe(404);
      expect(thanLoi(res)).toEqual(thanLoi(khong));
    }
    expect(await dem()).toBe(0);
    // Nháp của mục mình còn sửa được thì vẫn còn.
    expect((await a.k.get(`/api/ban-nhap/tai-san-${cuaA.id}`)).status).toBe(200);
  });
});

describe('quyền ở máy chủ (mục 19.4, 19.8 điểm 3)', () => {
  it('Quản trị không xem được danh mục; Lãnh đạo xem được nhưng không gộp, không giữ riêng; cán bộ Ban không khai hộ; đơn vị không vào màn của Ban', async () => {
    const a = await xaMoi();
    const b = await xaMoi();
    const m1 = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Cầu Mẫu quyền' });
    const m2 = await taoMucOk(b.k, { loai: 'DU_AN', ten: 'Cầu Mẫu quyền' });
    const truoc = await chupDot4(bo);
    const xemBan = ['/api/tai-san', '/api/tai-san/dem', '/api/tai-san/co-the-trung', '/api/tai-san/xuat-excel', `/api/tai-san/${m1.id}`, `/api/don-vi/${a.donViId}/tai-san`];
    for (const url of xemBan) {
      expect((await dc.quanTri.k.get(url)).status, `Quản trị ${url}`).toBe(403);
      expect((await a.k.get(url)).status, `Đơn vị ${url}`).toBe(403);
      expect((await dc.lanhDao.k.get(url, { nhiPhan: url.endsWith('xuat-excel') })).status, `Lãnh đạo ${url}`).toBe(200);
    }
    const lenhPhong2 = (k: Khach): Promise<Response>[] => [
      k.post('/api/tham-dinh/tai-san/gop', { giuId: m1.id, gopId: m2.id, phienBanGiu: m1.phienBan, phienBanGop: m2.phienBan }),
      k.post('/api/tham-dinh/tai-san/giu-rieng', { aId: m1.id, bId: m2.id }),
      k.goi('DELETE', '/api/tham-dinh/tai-san/giu-rieng', { body: { aId: m1.id, bId: m2.id } }),
      k.post(`/api/tham-dinh/tai-san/${m2.id}/huy-gop`, { phienBan: m2.phienBan, lyDo: 'Thử (mẫu).' }),
    ];
    for (const k of [dc.lanhDao.k, dc.quanTri.k, a.k, b.k]) {
      for (const res of await Promise.all(lenhPhong2(k))) expect([res.status, maLoi(res)]).toEqual([403, 'FORBIDDEN']);
    }
    // Cán bộ Ban (kể cả Phòng 2) không có đường nào sửa nội dung mục của đơn vị.
    for (const k of [dc.thamDinh.k, dc.lanhDao.k, dc.quanTri.k]) {
      for (const [ten, goi] of lenhLenMuc(k, m1.id, m1.phienBan, 1)) {
        const res = await goi();
        expect(res.status, ten).toBe(403);
      }
      expect((await k.post(GOC, thanTao())).status).toBe(403);
      expect((await datKhongCo(k, 'NHA_DAT')).status).toBe(403);
      expect((await k.get(GOC)).status).toBe(403);
      expect((await k.get(`${GOC}/tep-mau`)).status).toBe(403);
      expect((await taiTepTaiSan(k, tepTaiSan([{}]))).status).toBe(403);
    }
    // Danh sách địa bàn: đơn vị và người xem của Ban nhận được; Quản trị thì không.
    expect((await dc.quanTri.k.get('/api/dia-ban')).status).toBe(403);
    const diaBan = doi<Record<string, unknown>[]>(await a.k.get('/api/dia-ban'));
    expect(diaBan.length).toBeGreaterThan(0);
    // Chỉ id và tên, không lộ gì khác về đơn vị (tên đăng nhập, trạng thái tài khoản...).
    expect(diaBan.every((d) => Object.keys(d).sort().join() === 'id,ten')).toBe(true);
    expect(await chupDot4(bo)).toEqual(truoc);
  });

  it('chưa đăng nhập: mọi đường của đợt 4 trả 401; lệnh ghi thiếu hoặc sai mã CSRF: 403 CSRF_INVALID, không ghi gì', async () => {
    const a = await xaMoi();
    const m = await taoMucOk(a.k, { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-12-31' });
    const coVb = doi<TaiSanChiTiet>(await themVanBanMuc(a.k, m.id), 201);
    const b = await xaMoi();
    const m2 = await taoMucOk(b.k);
    const lo = await xemTruocOk(a.k, [{ ten: 'Bến xe cũ Mẫu CSRF' }]);
    const truoc = await chupDot4(bo);
    const loTruoc = await chupBang(bo, 'lo_nhap');
    const ghi = (k: Khach, tc: { csrf?: boolean | string; cookie?: boolean }): Promise<Response>[] => [
      k.goi('POST', GOC, { ...tc, body: thanTao() }),
      k.goi('PUT', `${GOC}/khong-co`, { ...tc, body: { loai: 'DU_AN', khongCo: true } }),
      k.goi('POST', `${GOC}/nhap/xem-truoc`, { ...tc, tho: { kieu: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', noiDung: tepTaiSan([{}]) } }),
      k.goi('POST', `${GOC}/nhap/${lo.id}/thuc-hien`, tc),
      k.goi('DELETE', `${GOC}/nhap/${lo.id}`, tc),
      k.goi('PUT', `${GOC}/${m.id}`, { ...tc, body: thanSua(coVb, { ten: 'Sửa không CSRF (mẫu)' }) }),
      k.goi('POST', `${GOC}/${m.id}/bo`, { ...tc, body: { phienBan: coVb.phienBan, lyDo: 'Bỏ không CSRF (mẫu).' } }),
      k.goi('POST', `${GOC}/${m.id}/khoi-phuc`, { ...tc, body: { phienBan: coVb.phienBan } }),
      k.goi('POST', `${GOC}/${m.id}/minh-chung`, { ...tc, body: { loai: 'VAN_BAN_MAT' } }),
      k.goi('PUT', `${GOC}/${m.id}/minh-chung/tep`, { ...tc, tho: { kieu: 'application/pdf', noiDung: pdfMau('csrf') }, headers: { 'X-Ten-Tep': 'csrf.pdf' } }),
      k.goi('DELETE', `${GOC}/${m.id}/minh-chung/${coVb.minhChung[0]!.id}`, tc),
    ];
    const ghiPhong2 = (k: Khach, tc: { csrf?: boolean | string; cookie?: boolean }): Promise<Response>[] => [
      k.goi('POST', '/api/tham-dinh/tai-san/gop', { ...tc, body: { giuId: m.id, gopId: m2.id, phienBanGiu: coVb.phienBan, phienBanGop: m2.phienBan } }),
      k.goi('POST', '/api/tham-dinh/tai-san/giu-rieng', { ...tc, body: { aId: m.id, bId: m2.id } }),
      k.goi('DELETE', '/api/tham-dinh/tai-san/giu-rieng', { ...tc, body: { aId: m.id, bId: m2.id } }),
      k.goi('POST', `/api/tham-dinh/tai-san/${m2.id}/huy-gop`, { ...tc, body: { phienBan: m2.phienBan, lyDo: 'Thử (mẫu).' } }),
    ];
    for (const tc of [{ csrf: false }, { csrf: 'sai-ma-csrf' }, { csrf: dc.thamDinh.k.csrf! }]) {
      for (const res of await Promise.all(ghi(a.k, tc))) expect([res.status, maLoi(res)], JSON.stringify(tc).slice(0, 30)).toEqual([403, 'CSRF_INVALID']);
    }
    for (const tc of [{ csrf: false }, { csrf: 'sai-ma-csrf' }, { csrf: a.k.csrf! }]) {
      for (const res of await Promise.all(ghiPhong2(dc.thamDinh.k, tc))) expect([res.status, maLoi(res)]).toEqual([403, 'CSRF_INVALID']);
    }
    const khach = new Khach(bo.app);
    for (const res of [...(await Promise.all(ghi(khach, {}))), ...(await Promise.all(ghiPhong2(khach, {})))]) expect(res.status).toBe(401);
    const doc = [GOC, `${GOC}/${m.id}`, `${GOC}/tep-mau`, `${GOC}/nhap/${lo.id}`, '/api/dia-ban', '/api/tai-san', '/api/tai-san/dem', '/api/tai-san/co-the-trung', '/api/tai-san/xuat-excel', `/api/tai-san/${m.id}`, `/api/don-vi/${a.donViId}/tai-san`];
    for (const url of doc) {
      expect((await khach.get(url)).status, url).toBe(401);
      // Cookie phiên của người khác mà không đúng giá trị: vẫn 401.
      expect((await khach.get(url, { cookie: 'khong-phai-phien' })).status, url).toBe(401);
    }
    expect(await chupDot4(bo)).toEqual(truoc);
    expect(await chupBang(bo, 'lo_nhap')).toEqual(loTruoc);
  });
});

describe('kênh phụ: phản hồi cho đơn vị không đổi theo dữ liệu của đơn vị khác (mục 19.8 điểm 2, bài học D5-03)', () => {
  /** Mọi thứ đơn vị đọc được về danh mục của mình, bỏ các giá trị chỉ là giờ của lần đọc. */
  async function chupCuaDonVi(k: Khach, ids: number[]): Promise<string> {
    const phan: unknown[] = [doi(await k.get(GOC)), doi(await k.get(`${GOC}?daBo=true`)), doi(await k.get('/api/so-lieu-nen/cua-toi')), doi(await k.get('/api/dia-ban'))];
    for (const id of ids) phan.push(doi(await k.get(`${GOC}/${id}`)));
    return JSON.stringify(phan);
  }

  it('mục trùng tên trên cùng địa bàn của đơn vị khác không làm đổi bất kỳ phản hồi nào cho đơn vị: thêm, sửa, xem trước Excel, danh sách, số liệu nền', async () => {
    const a = await xaMoi();
    const t = await soMoi();
    const ten = 'Trụ sở cũ Mẫu kênh phụ';
    const m1 = await taoMucOk(a.k, { ten });
    const dongExcel = [{ ten }, { ten: `${ten} mở rộng` }, { ten: 'Sân vận động cũ Mẫu' }];

    // Lượt 1: chưa có gì của đơn vị khác trên địa bàn A.
    const truoc = await chupCuaDonVi(a.k, [m1.id]);
    const sua1 = doi<KetQuaLuuTaiSan>(await suaMuc(a.k, m1.id, { hienTrang: 'Lượt một (mẫu).' }));
    const xem1 = await xemTruocOk(a.k, dongExcel);
    const giua1 = await chupCuaDonVi(a.k, [m1.id]);

    // Đơn vị khác khai mục trùng tên trên đúng địa bàn A (nhà, đất và dự án), kèm minh chứng, bỏ, đánh dấu không có.
    const cuaT: TaiSanChiTiet[] = [];
    for (let i = 0; i < 6; i++) {
      cuaT.push(await taoMucOk(t.k, { ten, hienTrang: `${DAU_RIENG_T} hiện trạng ${i}`, diaBanIds: [a.donViId] }));
    }
    cuaT.push(await taoMucOk(t.k, { loai: 'DU_AN', ten: `${ten} ${DAU_RIENG_T}`, diaBanIds: [a.donViId, dc.xaB.donViId] }));
    doi(await themVanBanMuc(t.k, cuaT[0]!.id), 201);
    doi(await boMuc(t.k, cuaT[1]!.id));
    doi(await datKhongCo(dc.xaB.k, 'NHA_DAT'));

    // Lượt 2: cùng các lệnh. Phần "có thể trùng" và mọi nội dung khác phải y như lượt 1.
    const sua2 = doi<KetQuaLuuTaiSan>(await suaMuc(a.k, m1.id, { hienTrang: 'Lượt một (mẫu).' }));
    expect(sua2.coTheTrung).toEqual(sua1.coTheTrung);
    expect(sua2.coTheTrung).toEqual([]);
    const xem2 = await xemTruocOk(a.k, dongExcel);
    expect([xem2.dem, xem2.dong, xem2.vuotSoMuc]).toEqual([xem1.dem, xem1.dong, xem1.vuotSoMuc]);
    // Trong tệp chỉ nhắc trùng với mục của chính A (m1) và giữa các dòng của tệp.
    expect(xem2.dem.coTheTrung).toBeGreaterThan(0);
    expect(JSON.stringify(xem2.dong)).toContain(m1.ma);
    for (const m of cuaT) expect(JSON.stringify(xem2)).not.toContain(m.ma);
    expect(await chupCuaDonVi(a.k, [m1.id])).toBe(giua1);
    expect(giua1).not.toBe(truoc);

    // Thêm mục trùng tên: A chỉ được nhắc về mục của chính mình, mã mới chỉ là số đếm (giả định 9 ở 19.7).
    const { muc: m2, coTheTrung } = doi<KetQuaLuuTaiSan>(await a.k.post(GOC, thanTao({ ten })), 201);
    expect(coTheTrung).toEqual([{ id: m1.id, ma: m1.ma, ten, thongBao: `Tên này gần giống mục ${m1.ma} đơn vị đã khai. Kiểm tra để không khai hai lần.` }]);
    const tatCa = await chupCuaDonVi(a.k, [m1.id, m2.id]);
    expect(tatCa).not.toContain(DAU_RIENG_T);
    expect(tatCa).not.toContain(t.tenDonVi);
    for (const m of cuaT) expect(tatCa).not.toContain(`"${m.ma}"`);
    // Ban thì thấy: các mục của T trùng với mục của A nằm trong danh sách có thể trùng.
    const cap = (await dc.thamDinh.k.get('/api/tai-san/co-the-trung?pageSize=100')).body as { data: { a: { id: number }; b: { id: number } }[] };
    const coCap = (x: number, y: number): boolean => cap.data.some((c) => (c.a.id === x && c.b.id === y) || (c.a.id === y && c.b.id === x));
    expect(coCap(m1.id, cuaT[0]!.id)).toBe(true);
    expect(coCap(m1.id, cuaT[1]!.id)).toBe(false);
  });

  it('thời gian phản hồi cho đơn vị không tăng theo số mục trùng tên của đơn vị khác trên cùng địa bàn (đo trước và sau khi chèn 3.000 mục)', async () => {
    const a = await xaMoi();
    const t = await soMoi();
    const ten = 'Trạm y tế cũ Mẫu đo giờ';
    const m = await taoMucOk(a.k, { ten });
    const tep = tepTaiSan([{ ten }, { ten: `${ten} hai` }]);
    const lenh: [string, () => Promise<unknown>][] = [
      ['sửa', async () => doi(await suaMuc(a.k, m.id, { hienTrang: `Đo giờ ${Math.random()} (mẫu).` }))],
      ['xem mục', async () => layMuc(a.k, m.id)],
      ['danh sách', async () => layCuaToi(a.k)],
      ['xem trước Excel', async () => doi(await taiTepTaiSan(a.k, tep), 201)],
      ['mục không phải của mình', async () => a.k.get(`${GOC}/${KHONG_CO_ID}`)],
    ];
    const doTatCa = async (): Promise<Record<string, number>> => {
      const ket: Record<string, number> = {};
      for (const [tenLenh, lam] of lenh) {
        const ds: number[] = [];
        for (let i = 0; i < 9; i++) ds.push(await do1(lam));
        ket[tenLenh] = giua(ds);
      }
      return ket;
    };
    await doTatCa();
    const truoc = await doTatCa();
    const luc = new Date();
    const tao = await bo.db.mucTaiSan.createManyAndReturn({
      data: Array.from({ length: 3000 }, (_, i) => ({
        ma: `ND-8${String(i).padStart(6, '0')}`,
        loai: 'NHA_DAT' as const,
        ten: i % 2 === 0 ? ten : `${ten} số ${i}`,
        tenSoSanh: i % 2 === 0 ? 'tram y te cu mau do gio' : `tram y te cu mau do gio so ${i}`,
        donViId: t.donViId,
        hienTrang: 'Bỏ trống (mẫu).',
        phuongAn: 'CHUA_CO' as const,
        tinhTrang: 'CHUA_CO_PHUONG_AN' as const,
        phienBan: 1,
        taoBoiId: t.id,
        taoLuc: luc,
        capNhatLuc: luc,
      })),
      select: { id: true },
    });
    await bo.db.mucTaiSanDiaBan.createMany({ data: tao.map((x) => ({ mucTaiSanId: x.id, diaBanId: a.donViId })) });
    const sau = await doTatCa();
    for (const [tenLenh] of lenh) {
      // Cho phép dao động của máy: gấp ba lần cộng 40 ms. Nếu mã có so với mục của đơn vị khác thì chênh hàng trăm ms.
      expect(sau[tenLenh]!, `${tenLenh}: trước ${truoc[tenLenh]!.toFixed(1)} ms, sau ${sau[tenLenh]!.toFixed(1)} ms`).toBeLessThan(truoc[tenLenh]! * 3 + 40);
    }
    // Dọn: các mục chèn tay làm nặng những phép thử sau của tệp này.
    await bo.db.mucTaiSan.deleteMany({ where: { id: { in: tao.map((x) => x.id) } } });
  });

  it('mục của đơn vị khác và mục không tồn tại: thời gian trả 404 không phân biệt được (đo xen kẽ 40 lần)', async () => {
    const a = await xaMoi();
    const b = await xaMoi();
    const cuaB = await taoMucOk(b.k, { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-12-31' });
    for (let i = 1; i <= 8; i++) doi(await themVanBanMuc(b.k, cuaB.id, { soVanBan: `${i}/QĐ-MAU` }), 201);
    const [co, khong]: [number[], number[]] = [[], []];
    for (let i = 0; i < 45; i++) {
      const [x, y] = [await do1(() => a.k.get(`${GOC}/${cuaB.id}`)), await do1(() => a.k.get(`${GOC}/${KHONG_CO_ID}`))];
      if (i >= 5) {
        co.push(x);
        khong.push(y);
      }
    }
    expect(Math.abs(giua(co) - giua(khong)), `có thật ${giua(co).toFixed(2)} ms, không có ${giua(khong).toFixed(2)} ms`).toBeLessThan(15);
  });

  it('lịch sử đơn vị xem: việc của Phòng 2 chỉ hiện "Phòng 2", không lý do hủy gộp, không id hay mã, tên, đơn vị của mục thuộc đơn vị khác; không dòng giữ riêng với mục của đơn vị khác', async () => {
    const a = await xaMoi();
    const t = await soMoi();
    const cuaA = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Hồ chứa Mẫu lịch sử' });
    const cuaA2 = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Hồ chứa Mẫu lịch sử hai' });
    const cuaT = await taoMucOk(t.k, { loai: 'DU_AN', ten: `Hồ chứa Mẫu lịch sử ${DAU_RIENG_T}`, hienTrang: `${DAU_RIENG_T} dừng thi công (mẫu).`, diaBanIds: [a.donViId, dc.xaC.donViId] });
    const td = dc.thamDinh.k;
    doi(await giuRieng(td, cuaA.id, cuaT.id));
    doi(await boGiuRieng(td, cuaA.id, cuaT.id));
    doi(await giuRieng(td, cuaA.id, cuaA2.id));
    doi(await gop(td, cuaA.id, cuaT.id));
    doi(await huyGop(td, cuaT.id, LY_DO_HUY_GOP));
    doi(await gop(td, cuaA.id, cuaT.id));

    // Phòng 2 thấy đủ: tên cán bộ, lý do, mục kia.
    const banXem = await xemMuc(td, cuaA.id);
    expect(banXem.lichSu.map((l) => l.hanhDong)).toEqual(['GOP', 'HUY_GOP', 'GOP', 'GIU_RIENG', 'BO_GIU_RIENG', 'GIU_RIENG', 'TAO']);
    expect(banXem.lichSu[0]).toMatchObject({ nguoi: 'Cán bộ Phòng 2 (mẫu)', lienQuanId: cuaT.id, lienQuanMa: cuaT.ma });
    expect(banXem.lichSu[1]).toMatchObject({ ghiChu: LY_DO_HUY_GOP });
    expect(banXem.mucDaGop.map((m) => m.id)).toEqual([cuaT.id]);

    // Đơn vị A xem mục của mình (mục nhận gộp).
    const aXem = await layMuc(a.k, cuaA.id);
    const chuA = JSON.stringify([aXem, await layCuaToi(a.k), await layMuc(a.k, cuaA2.id)]);
    for (const cam of ['Cán bộ Phòng 2', dc.thamDinh.tenDangNhap, 'LYDOKIN', 'Gộp nhầm', DAU_RIENG_T, t.tenDonVi, `"${cuaT.ma}"`, 'mucDaGop', 'giuRiengVoi']) {
      expect(chuA, cam).not.toContain(cam);
    }
    // Dòng giữ riêng với mục của T không hiện; dòng giữ riêng giữa hai mục của chính A thì hiện, kèm mã.
    expect(aXem.lichSu.map((l) => [l.hanhDong, l.nguoi, l.lienQuanId, l.lienQuanMa, l.ghiChu])).toEqual([
      ['GOP', 'Phòng 2', null, null, null],
      ['HUY_GOP', 'Phòng 2', null, null, null],
      ['GOP', 'Phòng 2', null, null, null],
      ['GIU_RIENG', 'Phòng 2', cuaA2.id, cuaA2.ma, null],
      ['TAO', a.tenDonVi, null, null, null],
    ]);
    // Địa bàn có thêm do gộp được đánh dấu để đơn vị biết vì sao không gỡ được (mục 19.12.3).
    expect(aXem.diaBanDoGop).toEqual([dc.xaC.donViId]);

    // Đơn vị T xem mục của mình (mục đã bị gộp): biết đã gộp vào mã nào, không biết của ai, không mở được mục kia.
    const tXem = await layMuc(t.k, cuaT.id);
    expect([tXem.daGop, tXem.duocSua, tXem.gopVaoMa, tXem.gopVaoId]).toEqual([true, false, cuaA.ma, null]);
    const chuT = JSON.stringify([tXem, await layCuaToi(t.k)]);
    // Tên xã A có mặt hợp lệ ở phần địa bàn (mục của T nằm trên xã A); điều không được có là A với tư cách đơn vị khai.
    for (const cam of ['Cán bộ Phòng 2', dc.thamDinh.tenDangNhap, 'LYDOKIN', 'Gộp nhầm', `"donVi":{"id":${a.donViId}`, 'Hồ chứa Mẫu lịch sử hai']) {
      expect(chuT, cam).not.toContain(cam);
    }
    expect(chuT).toContain(`"donVi":{"id":${t.donViId}`);
    expect(tXem.lichSu.map((l) => [l.hanhDong, l.nguoi, l.lienQuanId, l.lienQuanMa, l.ghiChu])).toEqual([
      ['GOP', 'Phòng 2', null, cuaA.ma, null],
      ['HUY_GOP', 'Phòng 2', null, cuaA.ma, null],
      ['GOP', 'Phòng 2', null, cuaA.ma, null],
      ['TAO', t.tenDonVi, null, null, null],
    ]);
    expect((await t.k.get(`${GOC}/${cuaA.id}`)).status).toBe(404);
    // Mục đã bị gộp: đơn vị khai chỉ xem.
    for (const res of [await suaMuc(t.k, cuaT.id, { ten: 'Sửa mục đã gộp (mẫu)' }), await boMuc(t.k, cuaT.id), await themDauMatMuc(t.k, cuaT.id)]) {
      expect([res.status, maLoi(res), cauLoi(res)]).toEqual([409, 'INVALID_STATE', `Phòng 2 đã gộp mục này vào ${cuaA.ma} nên chỉ xem được.`]);
    }
    // Hủy gộp lần nữa: mục của T không còn gắn với mục nào, lịch sử T xem không còn mã của mục kia ở bất kỳ dòng nào.
    doi(await huyGop(td, cuaT.id, LY_DO_HUY_GOP));
    const tSau = await layMuc(t.k, cuaT.id);
    expect([tSau.daGop, tSau.gopVaoMa, tSau.duocSua]).toEqual([false, null, true]);
    expect(tSau.lichSu.map((l) => [l.hanhDong, l.nguoi, l.lienQuanId, l.lienQuanMa, l.ghiChu])).toEqual([
      ['HUY_GOP', 'Phòng 2', null, null, null],
      ['GOP', 'Phòng 2', null, null, null],
      ['HUY_GOP', 'Phòng 2', null, null, null],
      ['GOP', 'Phòng 2', null, null, null],
      ['TAO', t.tenDonVi, null, null, null],
    ]);
    expect(JSON.stringify(tSau)).not.toContain(cuaA.ma);
  });

  it('câu lỗi cho đơn vị khi lệnh bị từ chối không nêu tên đơn vị khác hay nội dung mục của đơn vị khác', async () => {
    const a = await xaMoi();
    const t = await soMoi();
    const cuaA = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Kè Mẫu câu lỗi' });
    const cuaT = await taoMucOk(t.k, { loai: 'DU_AN', ten: `Kè Mẫu câu lỗi ${DAU_RIENG_T}`, diaBanIds: [a.donViId, dc.xaB.donViId] });
    doi(await gop(dc.thamDinh.k, cuaA.id, cuaT.id));
    const lenh: Response[] = [
      await boMuc(a.k, cuaA.id),
      await a.k.goi('PUT', `${GOC}/${cuaA.id}`, { body: thanSua(await layMuc(a.k, cuaA.id), { diaBanIds: [dc.xaB.donViId] }) }),
      await datKhongCo(a.k, 'DU_AN'),
      await suaMuc(t.k, cuaT.id, { ten: 'Sửa (mẫu)' }),
      await datKhongCo(t.k, 'DU_AN'),
    ];
    for (const res of lenh) {
      expect(res.status).toBeGreaterThanOrEqual(400);
      const chu = JSON.stringify(res.body);
      for (const cam of [DAU_RIENG_T, t.tenDonVi, a.tenDonVi, 'Cán bộ Phòng 2']) expect(chu).not.toContain(cam);
    }
    expect(cauLoi(lenh[0]!)).toBe('Phòng 2 đã gộp mục khác vào mục này nên không bỏ được. Cần bỏ thì đề nghị Phòng 2 hủy gộp trước.');
  });
});

describe('xem trước Excel của đơn vị khác và các biến thể của id', () => {
  it('đơn vị đổi tài khoản không làm lộ lô cũ: lô gắn với cả tài khoản lẫn đơn vị', async () => {
    const a = await xaMoi();
    const lo = doi<XemTruocTaiSan>(await taiTepTaiSan(a.k, tepTaiSan([{ ten: 'Chợ cũ Mẫu lô' }])), 201);
    // Chèn tay một lô cùng tài khoản nhưng ghi đơn vị khác (không có luồng nào tạo ra): vẫn coi như không có.
    await bo.db.$executeRawUnsafe(`UPDATE lo_nhap SET "donViId" = ${dc.xaB.donViId} WHERE id = '${lo.id}'`);
    expect((await a.k.get(`${GOC}/nhap/${lo.id}`)).status).toBe(404);
    expect((await thucHienLo(a.k, lo.id)).status).toBe(404);
    expect((await thucHienLo(dc.xaB.k, lo.id)).status).toBe(404);
    expect(await bo.db.mucTaiSan.count({ where: { ten: 'Chợ cũ Mẫu lô' } })).toBe(0);
  });
});
