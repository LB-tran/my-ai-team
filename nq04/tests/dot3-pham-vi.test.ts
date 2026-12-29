// Đợt 3: phạm vi đơn vị (IDOR), dữ liệu vào chặt, giới hạn kích thước thân với báo cáo quý
// (ARCHITECTURE.md mục 18.5, 18.8 điểm 1, 2, 3; mục 17.7; đặc tả mục 3, 12, 13).
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { BaoCaoQuy, BaoCaoQuyTomTat } from '@/core/kieu';
import { doi, idNhiemVu, pdfMau } from './helpers/dot-2';
import {
  NGUOI_LAP_MAU,
  SDT_MAU,
  datNenDaXacNhan,
  datNgayNghiepVu,
  dienDu,
  dienVaGui,
  ganTepBaoCao,
  guiBaoCao,
  huyXacNhanBaoCao,
  khoiTaoDot3,
  layBaoCao,
  luuBaoCao,
  moKy,
  thanLuu,
  traLaiBaoCao,
  veNgayThat,
  xacNhanBaoCao,
} from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

let bo: BoThu;
let danCu: DanCu;
let ky: KyDot3;
let qt: Khach;
let td: Khach;
let ld: Khach;
let a: Khach;
let b: Khach;
let soDv = 0;

const KB = 1024;
const Q1 = { ngayKy: '2027-04-02' } as const;
const tuChoi = (res: Response): [number, string | undefined] => [res.status, maLoi(res)];
async function donViMoi(them: Parameters<typeof taoDonViCoTaiKhoan>[3] = {}) {
  const n = ++soDv;
  const tk = await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu phạm vi ${n}`, `dux_pv${n}`, them);
  await datNenDaXacNhan(bo, ky, tk.donViId!);
  return { tk, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau), donViId: tk.donViId! };
}
/** Mọi thứ thuộc về báo cáo của một đơn vị, để so trước và sau một loạt lệnh bị từ chối. */
async function anh(donViId: number): Promise<string> {
  const bc = await bo.db.baoCaoKy.findMany({ where: { donViId }, orderBy: { id: 'asc' } });
  const ids = bc.map((x) => x.id);
  const so = await bo.db.soLieu.findMany({ where: { baoCaoKyId: { in: ids } }, orderBy: { id: 'asc' } });
  const kq = await bo.db.ketQuaViec.findMany({ where: { baoCaoKyId: { in: ids } }, orderBy: { id: 'asc' } });
  const tep = await bo.db.tep.findMany({ where: { donViId }, orderBy: { id: 'asc' } });
  return JSON.stringify([bc, so, kq, tep], (_k, v: unknown) => (typeof v === 'bigint' ? `${v}n` : v));
}

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  ky = await khoiTaoDot3(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
  b = await vao(bo.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau);
  await datNenDaXacNhan(bo, ky, danCu.donViA.donViId!);
  await datNenDaXacNhan(bo, ky, danCu.donViB.donViId!, { thuHoiNghin: 73_100_019, donTon: 7_319 });
  datNgayNghiepVu('2027-04-05');
  doi(await moKy(qt, ky.quy[1]));
  veNgayThat();
});
afterEach(() => veNgayThat());
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

describe('Đơn vị A không đọc, không ghi được báo cáo quý của đơn vị B (18.8 điểm 1)', () => {
  // Dấu riêng của đơn vị B: nếu một chữ nào dưới đây hiện trong phản hồi cho đơn vị A là lộ.
  const DAU_B = /7731-BC|KHOKHAN-B-5d1a|DEXUAT-B-77c2|NGUOILAP-B-3f9e|KETQUA-B-11aa|tep-cua-B-88f1|64200037|73100019|7319|Xã Mẫu B|dux_maub/;
  let cuaB: BaoCaoQuy;

  it('B gửi báo cáo có dấu riêng; A đi hết các tuyến đọc của mình: không dấu nào của B xuất hiện', async () => {
    datNgayNghiepVu('2027-04-05');
    const d = await dienDu(b, ky.quy[1], {
      ...Q1,
      soBaoCao: '7731-BC/ĐU',
      khoKhan: 'KHOKHAN-B-5d1a (mẫu)',
      deXuat: 'DEXUAT-B-77c2 (mẫu)',
      nguoiLapHoTen: 'NGUOILAP-B-3f9e (mẫu)',
      so: { S07: 64_200_037 },
      viec: { 'CHUNG-03': 'KETQUA-B-11aa (mẫu)' },
      tepNhan: null,
    });
    doi(await ganTepBaoCao(b, ky.quy[1], pdfMau('tep-cua-B'), { phienBan: d.phienBan, tenTep: 'tep-cua-B-88f1.pdf' }));
    cuaB = doi<BaoCaoQuy>(await guiBaoCao(b, ky.quy[1]));
    expect(JSON.stringify(cuaB)).toMatch(DAU_B);
    // A cũng lập báo cáo của mình để mọi tuyến có dữ liệu.
    await dienDu(a, ky.quy[1], Q1);

    // Mã trạng thái được ghi cứng: đổi quyền đọc của đơn vị thì test này phải được xem lại.
    const duoc: [string, number][] = [
      ['/api/auth/me', 200],
      ['/api/ky', 200],
      ['/api/chi-tieu', 403],
      ['/api/bao-cao-quy/cua-toi', 200],
      [`/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, 200],
      ...[ky.quy[2], ky.quy[3], ky.quy[4], ky.nen].map((id): [string, number] => [`/api/bao-cao-quy/cua-toi/${id}`, 404]),
      ['/api/so-lieu-nen/cua-toi', 200],
      ['/api/viec-cua-toi', 200],
      [`/api/ban-nhap/bao-cao:${ky.quy[1]}`, 404],
      ['/api/he-thong/trang-thai', 200],
    ];
    for (const [url, ma] of duoc) {
      const res = await a.get(url);
      expect(res.status, url).toBe(ma);
      expect(res.text, url).not.toMatch(DAU_B);
    }
    // Danh sách báo cáo của A chỉ có báo cáo của A.
    const ds = doi<BaoCaoQuyTomTat[]>(await a.get('/api/bao-cao-quy/cua-toi'));
    expect(ds.map((x) => [x.ky.id, x.trangThai])).toEqual([[ky.quy[1], 'NHAP']]);
    expect((await layBaoCao(a, ky.quy[1])).donVi.id).toBe(danCu.donViA.donViId);
  });

  it('các tuyến đọc theo mã đơn vị, hàng chờ, nhật ký, tệp: A nhận 403 hoặc 404 và phản hồi không chứa dấu nào của B', async () => {
    const idB = danCu.donViB.donViId!;
    const cam: [string, number][] = [
      [`/api/don-vi/${idB}/bao-cao-quy`, 403],
      [`/api/don-vi/${idB}/bao-cao-quy/${ky.quy[1]}`, 403],
      [`/api/don-vi/${danCu.donViA.donViId}/bao-cao-quy/${ky.quy[1]}`, 403],
      [`/api/tham-dinh/bao-cao-quy?kyId=${ky.quy[1]}`, 403],
      ['/api/tham-dinh/dem', 403],
      ['/api/quan-tri/nhat-ky', 403],
      [`/api/don-vi/${idB}/so-lieu-nen`, 403],
      [`/api/tep/${cuaB.tep!.id}`, 404],
    ];
    for (const [url, ma] of cam) {
      const res = await a.get(url);
      expect(res.status, url).toBe(ma);
      expect(res.text, url).not.toMatch(DAU_B);
    }
    // Tệp của B: với A và với Quản trị, phản hồi giống hệt "mã không có" (không lộ là tệp có tồn tại).
    const khongCo = await a.get('/api/tep/999999');
    for (const k of [a, qt]) {
      const res = await k.get(`/api/tep/${cuaB.tep!.id}`);
      expect([res.status, res.body]).toEqual([404, khongCo.body]);
      expect(res.headers['content-disposition']).toBeUndefined();
    }
    expect((await a.banSao().get(`/api/tep/${cuaB.tep!.id}`, { cookie: false })).status).toBe(401);
    // Chủ tệp, Phòng 2, Lãnh đạo tải được, đúng từng byte.
    for (const k of [b, td, ld]) {
      const res = await k.get(`/api/tep/${cuaB.tep!.id}`, { nhiPhan: true });
      expect(res.status).toBe(200);
      expect(Buffer.compare(res.body as Buffer, pdfMau('tep-cua-B'))).toBe(0);
      expect(res.headers['content-disposition']).toMatch(/^attachment;/);
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['cache-control']).toContain('no-store');
    }
    // Tài khoản quyền Đơn vị nhưng không gắn đơn vị nào (dữ liệu hỏng): không đọc được gì của ai.
    const moCoi = await taoTaiKhoan(bo.db, { tenDangNhap: 'dux_pv_mo_coi', quyen: 'DON_VI', donViId: null });
    const mc = await vao(bo.app, moCoi.tenDangNhap, moCoi.matKhau);
    for (const url of [`/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, '/api/bao-cao-quy/cua-toi', `/api/tep/${cuaB.tep!.id}`]) {
      const res = await mc.get(url);
      expect([403, 404], url).toContain(res.status);
      expect(res.text, url).not.toMatch(DAU_B);
    }
    expect((await mc.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: thanLuu(cuaB) })).status).toBeGreaterThanOrEqual(403);
  });

  it('mọi lệnh ghi A gửi nhằm vào báo cáo của B đều bị từ chối và dữ liệu của B không đổi một byte', async () => {
    datNgayNghiepVu('2027-04-05');
    const idB = danCu.donViB.donViId!;
    const truoc = await anh(idB);
    const soNhatKy = await bo.db.nhatKy.count();
    // Lệnh của Phòng 2 với mã báo cáo của B.
    expect(tuChoi(await xacNhanBaoCao(a, cuaB.id!, cuaB.phienBan))).toEqual([403, 'FORBIDDEN']);
    expect(tuChoi(await traLaiBaoCao(a, cuaB.id!, cuaB.phienBan))).toEqual([403, 'FORBIDDEN']);
    expect(tuChoi(await huyXacNhanBaoCao(a, cuaB.id!, cuaB.phienBan))).toEqual([403, 'FORBIDDEN']);
    // Tuyến "của tôi" không có tham số đơn vị: thêm donViId, id của B vào thân, vào chuỗi truy vấn đều vô hiệu.
    const cuaA = await layBaoCao(a, ky.quy[1]);
    for (const them of [{ donViId: idB }, { id: cuaB.id }, { baoCaoId: cuaB.id }, { donVi: { id: idB } }]) {
      expect((await a.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: { ...thanLuu(cuaA), ...them } })).status, JSON.stringify(them)).toBe(400);
      expect((await a.post(`/api/bao-cao-quy/cua-toi/${ky.quy[1]}/gui`, { phienBan: cuaA.phienBan, ...them })).status, JSON.stringify(them)).toBe(400);
      expect((await a.goi('DELETE', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}/tep`, { body: { phienBan: cuaA.phienBan, ...them } })).status).toBe(400);
    }
    const quaTruyVan = await a.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}?donViId=${idB}&id=${cuaB.id}`, { body: thanLuu(cuaA, { khoKhan: 'Của A (mẫu)' }) });
    expect([200, 400]).toContain(quaTruyVan.status);
    // Tệp A tải lên với phiên bản của B chỉ có thể rơi vào báo cáo của A (và bị từ chối vì sai phiên bản của A).
    const sauA = await layBaoCao(a, ky.quy[1]);
    expect((await ganTepBaoCao(a, ky.quy[1], pdfMau('tep-cua-A-gui-nham'), { phienBan: sauA.phienBan + 7 })).status).toBe(409);
    doi(await ganTepBaoCao(a, ky.quy[1], pdfMau('tep-cua-A-moi')));
    // Tuyến tệp của minh chứng không với tới tệp báo cáo của B.
    for (const [pt, url] of [
      ['PUT', `/api/minh-chung/${cuaB.tep!.id}/tep`],
      ['DELETE', `/api/minh-chung/${cuaB.tep!.id}`],
      ['DELETE', `/api/tep/${cuaB.tep!.id}`],
      ['PUT', `/api/tep/${cuaB.tep!.id}`],
    ] as const) {
      const res = await a.goi(pt, url, pt === 'PUT' ? { tho: { kieu: 'application/pdf', noiDung: pdfMau('chen') } } : {});
      expect([403, 404], `${pt} ${url}`).toContain(res.status);
    }
    expect(await anh(idB)).toBe(truoc);
    // Không lệnh bị từ chối nào để lại nhật ký; chỉ hai lần gắn tệp thành công của A (thêm, rồi thay kèm xóa tệp cũ) có dòng.
    const moi = await bo.db.nhatKy.findMany({ where: { id: { gt: 0 } }, orderBy: { id: 'asc' }, skip: soNhatKy });
    expect(moi.every((n) => n.tenDangNhap === danCu.donViA.tenDangNhap)).toBe(true);
    expect(moi.map((n) => n.hanhDong).filter((h) => !h.startsWith('tep.'))).toEqual([]);
  });

  it('bản nháp trình duyệt bao-cao:<kỳ> là của riêng từng tài khoản: B không đọc, không ghi đè, không xóa được bản của A', async () => {
    const khoa = `/api/ban-nhap/bao-cao:${ky.quy[1]}`;
    expect((await a.goi('PUT', khoa, { body: { duLieu: { khoKhan: 'NHAP-A-41c7 (mẫu)' } } })).status).toBe(200);
    // B bị trả lại thì mới sửa được, nhưng khóa bản nháp không phụ thuộc trạng thái: B đọc khóa này chỉ thấy bản của B (chưa có).
    const cuaBNhap = await b.get(khoa);
    expect(cuaBNhap.text).not.toContain('NHAP-A-41c7');
    expect((await b.goi('PUT', khoa, { body: { duLieu: { khoKhan: 'NHAP-B (mẫu)' } } })).status).toBe(200);
    expect((await b.goi('DELETE', khoa)).status).toBeLessThan(300);
    expect((await a.get(khoa)).text).toContain('NHAP-A-41c7');
    for (const k of [td, ld, qt]) expect((await k.get(khoa)).text).not.toContain('NHAP-A-41c7');
    expect((await a.goi('DELETE', khoa)).status).toBeLessThan(300);
  });

  it('Phòng 2 xem báo cáo theo đúng cặp (đơn vị, kỳ): mã đơn vị không có → 404; không trộn báo cáo của đơn vị khác', async () => {
    const cuaBXem = doi<BaoCaoQuy>(await td.get(`/api/don-vi/${danCu.donViB.donViId}/bao-cao-quy/${ky.quy[1]}`));
    expect([cuaBXem.id, cuaBXem.donVi.id, cuaBXem.soBaoCao]).toEqual([cuaB.id, danCu.donViB.donViId, '7731-BC/ĐU']);
    const cuaAXem = doi<BaoCaoQuy>(await td.get(`/api/don-vi/${danCu.donViA.donViId}/bao-cao-quy/${ky.quy[1]}`));
    expect(cuaAXem.donVi.id).toBe(danCu.donViA.donViId);
    expect(JSON.stringify(cuaAXem)).not.toMatch(/7731-BC|KHOKHAN-B-5d1a|64200037/);
    for (const url of [`/api/don-vi/999999/bao-cao-quy/${ky.quy[1]}`, '/api/don-vi/999999/bao-cao-quy', `/api/don-vi/${danCu.donViB.donViId}/bao-cao-quy/999999`]) {
      expect((await td.get(url)).status, url).toBe(404);
    }
    for (const url of [`/api/don-vi/abc/bao-cao-quy/${ky.quy[1]}`, `/api/don-vi/${danCu.donViB.donViId}/bao-cao-quy/0`, `/api/don-vi/1%20OR%201=1/bao-cao-quy`, `/api/don-vi/-1/bao-cao-quy`]) {
      expect((await td.get(url)).status, url).toBe(400);
    }
    // Đơn vị chưa lập gì ở kỳ đang mở: Phòng 2 thấy mẫu trống (id null), không phải 404, và không có số của ai.
    const moi = await donViMoi();
    const trong = doi<BaoCaoQuy>(await td.get(`/api/don-vi/${moi.donViId}/bao-cao-quy/${ky.quy[1]}`));
    expect([trong.id, trong.trangThai, trong.tep, trong.soBaoCao]).toEqual([null, null, null, null]);
    expect(trong.soLieu.every((s) => s.giaTri === null)).toBe(true);
  });
});

describe('Dữ liệu vào của lưu nháp: zod strict, không gán thừa trường, không đổi trạng thái (18.8 điểm 2)', () => {
  it('thừa trường ở bất kỳ tầng nào, sai kiểu, thiếu trường → 400; báo cáo không đổi', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const d = await dienDu(k, ky.quy[1], Q1);
    const goc = thanLuu(d) as Record<string, unknown> & { soLieu: Record<string, unknown>[]; ketQuaViec: Record<string, unknown>[] };
    const truoc = await anh(donViId);
    const doiO = (i: number, them: Record<string, unknown>) => ({ ...goc, soLieu: goc.soLieu.map((s, j) => (j === i ? { ...s, ...them } : s)) });
    const doiViec = (i: number, them: Record<string, unknown>) => ({ ...goc, ketQuaViec: goc.ketQuaViec.map((s, j) => (j === i ? { ...s, ...them } : s)) });
    const boKhoa = (khoa: string) => Object.fromEntries(Object.entries(goc).filter(([x]) => x !== khoa));
    const SAI: [string, unknown][] = [
      ['thừa trangThai', { ...goc, trangThai: 'DA_XAC_NHAN' }],
      ['thừa guiLuc', { ...goc, guiLuc: '2027-04-01T00:00:00.000Z' }],
      ['thừa xacNhanLuc', { ...goc, xacNhanLuc: '2027-04-01T00:00:00.000Z' }],
      ['thừa tepId', { ...goc, tepId: 1 }],
      ['thừa tep', { ...goc, tep: { id: 1 } }],
      ['thừa kyId', { ...goc, kyId: ky.quy[2] }],
      ['thừa soTuTinh', { ...goc, soTuTinh: [] }],
      ['thừa kiemTra', { ...goc, kiemTra: { loi: [], canhBao: [] } }],
      ['thừa trong ô', doiO(0, { quyTruoc: 5 })],
      ['thừa chiTieuId trong ô', doiO(0, { chiTieuId: 1 })],
      ['thừa trong việc', doiViec(0, { trangThai: 'HOAN_THANH' })],
      ['giaTri là chuỗi', doiO(0, { giaTri: '5' })],
      ['giaTri là true', doiO(0, { giaTri: true })],
      ['giaTri là mảng', doiO(0, { giaTri: [5] })],
      ['giaTri là đối tượng', doiO(0, { giaTri: { $gt: 0 } })],
      ['chuaCoSoLieu là chuỗi', doiO(0, { chuaCoSoLieu: 'false' })],
      ['ma là số', doiO(0, { ma: 1 })],
      ['ma quá dài', doiO(0, { ma: 'S01' + 'x'.repeat(8) })],
      ['lyDoTrong là số', doiO(0, { giaTri: null, chuaCoSoLieu: true, lyDoTrong: 5 })],
      ['nhiemVuId là chuỗi', doiViec(0, { nhiemVuId: String(goc.ketQuaViec[0]!.nhiemVuId) })],
      ['nhiemVuId 0', doiViec(0, { nhiemVuId: 0 })],
      ['nhiemVuId lẻ', doiViec(0, { nhiemVuId: 1.5 })],
      ['noiDung là số', doiViec(0, { noiDung: 1 })],
      ['soLieu không phải mảng', { ...goc, soLieu: {} }],
      ['ketQuaViec là null', { ...goc, ketQuaViec: null }],
      ['soBaoCao là số', { ...goc, soBaoCao: 31 }],
      ['ngayKy là số', { ...goc, ngayKy: 20270402 }],
      ['ngayKy không phải ngày', { ...goc, ngayKy: '2027-02-30' }],
      ['ngayKy dạng khác', { ...goc, ngayKy: '02/04/2027' }],
      ['khoKhan là mảng', { ...goc, khoKhan: ['a'] }],
      ['thiếu soLieu', boKhoa('soLieu')],
      ['thiếu ketQuaViec', boKhoa('ketQuaViec')],
      ['thiếu phienBan', boKhoa('phienBan')],
      ['thiếu khoKhan', boKhoa('khoKhan')],
      ['thiếu nguoiLapSdt', boKhoa('nguoiLapSdt')],
      ['phienBan là chuỗi', { ...goc, phienBan: String(d.phienBan) }],
      ['thân là mảng', [goc]],
      ['thân là chuỗi', 'x'],
      ['101 ô', { ...goc, soLieu: Array.from({ length: 101 }, (_, i) => ({ ma: `X${i}`, giaTri: 0, chuaCoSoLieu: false, lyDoTrong: null })) }],
      ['201 việc', { ...goc, ketQuaViec: Array.from({ length: 201 }, (_, i) => ({ nhiemVuId: i + 1, noiDung: null })) }],
      ['chữ có U+0000', { ...goc, khoKhan: 'a\u0000b' }],
      ['khó khăn 1.001 ký tự', { ...goc, khoKhan: 'k'.repeat(1001) }],
      ['đề xuất 1.001 ký tự', { ...goc, deXuat: 'k'.repeat(1001) }],
      ['kết quả việc 1.001 ký tự', doiViec(0, { noiDung: 'k'.repeat(1001) })],
      ['số báo cáo 51 ký tự', { ...goc, soBaoCao: '1-BC/' + 'A'.repeat(46) }],
      ['họ tên người lập 101 ký tự', { ...goc, nguoiLapHoTen: 'n'.repeat(101) }],
      ['số điện thoại 21 ký tự', { ...goc, nguoiLapSdt: '0'.repeat(21) }],
      ['lý do trống 501 ký tự', doiO(0, { giaTri: null, chuaCoSoLieu: true, lyDoTrong: 'l'.repeat(501) })],
      ['vừa có số vừa chọn chưa có số liệu', doiO(0, { giaTri: 5, chuaCoSoLieu: true, lyDoTrong: 'Lý do (mẫu)' })],
      ['một ô gửi hai lần', { ...goc, soLieu: [...goc.soLieu, goc.soLieu[0]] }],
      ['một việc gửi hai lần', { ...goc, ketQuaViec: [...goc.ketQuaViec, goc.ketQuaViec[0]] }],
    ];
    for (const [ten, than] of SAI) {
      const res = await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: than });
      expect([res.status, maLoi(res)], ten).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(await anh(donViId)).toBe(truoc);
    // Đúng biên thì nhận, và lưu không bao giờ đổi trạng thái.
    const dung = doi<BaoCaoQuy>(
      await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, {
        body: {
          ...doiViec(0, { noiDung: 'k'.repeat(1000) }),
          khoKhan: 'k'.repeat(1000),
          deXuat: 'đ'.repeat(1000),
          soBaoCao: '1-BC/' + 'A'.repeat(45),
          nguoiLapHoTen: 'n'.repeat(100),
          nguoiLapSdt: '0'.repeat(20),
        },
      }),
    );
    expect([dung.trangThai, dung.khoKhan?.length, dung.deXuat?.length, dung.soBaoCao?.length]).toEqual(['NHAP', 1000, 1000, 50]);
    expect(dung.phienBan).toBe(d.phienBan + 1);
  });

  it('ô và việc không thuộc biểu của đơn vị ở kỳ này → 400 nói rõ; không ghi được số vào ô của nhóm khác', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const d = await layBaoCao(k, ky.quy[1]);
    // Xã thường: 12 ô chung, 7 việc mỗi quý của mục IV.14.
    expect(d.soLieu.map((s) => s.chiTieu.ma)).toEqual(['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12']);
    expect(d.ketQuaViec.map((v) => v.nhiemVu.ma)).toEqual(['CHUNG-03', 'CHUNG-04', 'CHUNG-06', 'CHUNG-07', 'CHUNG-08', 'CHUNG-09', 'CHUNG-10']);
    const goc = thanLuu(d) as { soLieu: unknown[]; ketQuaViec: unknown[] };
    const o = (ma: string) => ({ ma, giaTri: 1, chuaCoSoLieu: false, lyDoTrong: null });
    for (const ma of ['CA1', 'KS2', 'TA3', 'S13', 's01', 'S01 ', '', '__proto__', 'constructor']) {
      const res = await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: { ...goc, soLieu: [...goc.soLieu, o(ma)] } });
      expect(tuChoi(res), `ô "${ma}"`).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(cauLoi(await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: { ...goc, soLieu: [...goc.soLieu, o('CA1')] } }))).toBeTruthy();
    const viecLa = [await idNhiemVu(bo.db, 'BNC-03'), await idNhiemVu(bo.db, 'UBND-10'), await idNhiemVu(bo.db, 'CHUNG-01'), 999_999];
    for (const nhiemVuId of viecLa) {
      const res = await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: { ...goc, ketQuaViec: [...goc.ketQuaViec, { nhiemVuId, noiDung: 'Chen (mẫu)' }] } });
      expect(tuChoi(res), `việc ${nhiemVuId}`).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(await bo.db.baoCaoKy.count({ where: { donViId } })).toBe(0);
    // Gửi thiếu ô, thiếu việc thì được (lưu nháp thay toàn bộ: ô không gửi thành trống).
    const it1 = doi<BaoCaoQuy>(await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: { ...goc, soLieu: [o('S01')], ketQuaViec: [] } }));
    expect(it1.soLieu.filter((s) => s.giaTri !== null).map((s) => s.chiTieu.ma)).toEqual(['S01']);
    expect(await bo.db.soLieu.count({ where: { baoCaoKy: { donViId } } })).toBe(1);
  });

  it('quý IV thêm việc mỗi năm, quý I đến III thì không; đơn vị của nhóm không nhập số không có ô số nào để ghi', async () => {
    const bo2 = await dungUngDung();
    try {
      const dc = await dungDanCu(bo2);
      const ky2 = await khoiTaoDot3(bo2);
      const q = await vao(bo2.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
      const tao = async (ten: string, tdn: string, muc: string) => {
        const tk = await taoDonViCoTaiKhoan(bo2.db, ten, tdn, { loai: 'CO_QUAN_RIENG', mucViecRieng: muc });
        await datNenDaXacNhan(bo2, ky2, tk.donViId!);
        return { tk, k: await vao(bo2.app, tk.tenDangNhap, tk.matKhau) };
      };
      const ubnd = await tao('Cơ quan Mẫu mục ba', 'dux_pv_ubnd', 'IV.3');
      const vptu = await tao('Cơ quan Mẫu mục mười một', 'dux_pv_vptu', 'IV.11');
      const xa = await taoDonViCoTaiKhoan(bo2.db, 'Xã Mẫu quý bốn', 'dux_pv_xa4');
      await datNenDaXacNhan(bo2, ky2, xa.donViId!);
      const kXa = await vao(bo2.app, xa.tenDangNhap, xa.matKhau);
      datNgayNghiepVu('2027-04-05');
      doi(await moKy(q, ky2.quy[1]));
      const ma = async (k: Khach, kyId: number) => (await layBaoCao(k, kyId)).ketQuaViec.map((v) => v.nhiemVu.ma);
      const q1Ubnd = await ma(ubnd.k, ky2.quy[1]);
      // Mục IV.3 được miễn việc chung: chỉ tám việc mỗi quý của mục, không có UBND-10 (mỗi năm).
      expect(q1Ubnd).toEqual(['UBND-01', 'UBND-03', 'UBND-04', 'UBND-05', 'UBND-06', 'UBND-07', 'UBND-08', 'UBND-09']);
      const q1Vptu = await ma(vptu.k, ky2.quy[1]);
      expect(q1Vptu).toContain('VPTU-02');
      expect(q1Vptu).not.toContain('VPTU-03');
      // Việc mỗi năm gửi vào quý I → 400.
      const idNam = await idNhiemVu(bo2.db, 'VPTU-03');
      const d1 = await layBaoCao(vptu.k, ky2.quy[1]);
      const g1 = thanLuu(d1) as { ketQuaViec: unknown[] };
      expect((await vptu.k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky2.quy[1]}`, { body: { ...g1, ketQuaViec: [...g1.ketQuaViec, { nhiemVuId: idNam, noiDung: 'Chen (mẫu)' }] } })).status).toBe(400);
      // Đơn vị không nhập số: không có ô, không có số tự tính; gửi kèm một ô số → 400.
      const dU = await layBaoCao(ubnd.k, ky2.quy[1]);
      expect([dU.nhapSo, dU.soLieu, dU.soTuTinh]).toEqual([false, [], []]);
      const gU = thanLuu(dU);
      expect((await ubnd.k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky2.quy[1]}`, { body: { ...gU, soLieu: [{ ma: 'S07', giaTri: 9, chuaCoSoLieu: false, lyDoTrong: null }] } })).status).toBe(400);
      expect(await bo2.db.soLieu.count()).toBe(0);

      // Quý IV (quý II, III không mở nên bị bỏ qua): thêm đúng việc mỗi năm của mục.
      datNgayNghiepVu('2028-01-05');
      doi(await moKy(q, ky2.quy[4]));
      expect(await ma(ubnd.k, ky2.quy[4])).toEqual([...q1Ubnd, 'UBND-10']);
      expect(await ma(vptu.k, ky2.quy[4])).toEqual([...q1Vptu, 'VPTU-03'].sort());
      expect(await ma(kXa, ky2.quy[4])).toEqual(await ma(kXa, ky2.quy[1]));
      // Quý IV lưu được kết quả của việc mỗi năm.
      const d4 = await layBaoCao(vptu.k, ky2.quy[4]);
      const luu = doi<BaoCaoQuy>(await vptu.k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky2.quy[4]}`, { body: thanLuu(d4, { viec: { 'VPTU-03': 'Kết quả cả năm (mẫu).' } }) }));
      expect(luu.ketQuaViec.find((v) => v.nhiemVu.ma === 'VPTU-03')!.noiDung).toBe('Kết quả cả năm (mẫu).');
    } finally {
      veNgayThat();
      await bo2.dong();
    }
  });

  it('chữ đơn vị viết được cất nguyên văn (kể cả thẻ HTML, dấu nháy, câu SQL) và trả lại nguyên văn, không chạy, không làm hỏng truy vấn', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const DOC = `<script>alert(1)</script><img src=x onerror=alert(2)> '; DROP TABLE bao_cao_ky; -- " OR ""=" \${7*7} {{7*7}} %00 ../../etc/passwd (mẫu)`;
    const d = await dienDu(k, ky.quy[1], { ...Q1, khoKhan: DOC, deXuat: DOC, viec: { 'CHUNG-03': DOC }, soBaoCao: `9-BC/<b>'"--` });
    expect([d.khoKhan, d.deXuat, d.ketQuaViec[0]!.noiDung, d.soBaoCao]).toEqual([DOC, DOC, DOC, `9-BC/<b>'"--`]);
    const g = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1]));
    const xem = await td.get(`/api/don-vi/${donViId}/bao-cao-quy/${ky.quy[1]}`);
    expect(xem.headers['content-type']).toMatch(/^application\/json/);
    expect(doi<BaoCaoQuy>(xem).khoKhan).toBe(DOC);
    // Ý kiến trả lại, từ khóa tìm kiếm cũng vậy.
    const tra = doi<BaoCaoQuy>(await traLaiBaoCao(td, g.id!, g.phienBan, DOC));
    expect(tra.yKienTraLai).toBe(DOC);
    for (const tuKhoa of [`' OR 1=1 --`, `%' OR '1'='1`, `"; DROP TABLE don_vi; --`, `\\`, `%`, `_`]) {
      const res = await td.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky.quy[1]}&trangThai=TRA_LAI&tuKhoa=${encodeURIComponent(tuKhoa)}`);
      expect(res.status, tuKhoa).toBe(200);
      // Không từ khóa nào ở trên khớp tên đơn vị mẫu nên không trả dòng nào ("%" và "_" là chữ thường, không phải ký tự đại diện).
      expect((res.body as { data: unknown[] }).data, tuKhoa).toEqual([]);
    }
    expect(await bo.db.baoCaoKy.count()).toBeGreaterThan(0);
    expect(await bo.db.donVi.count()).toBeGreaterThan(0);
    // Chữ của đơn vị không vào nhật ký.
    expect(JSON.stringify(await bo.db.nhatKy.findMany())).not.toMatch(/alert\(|DROP TABLE|etc\/passwd/);
  });
});

describe('Giới hạn kích thước thân (18.5: 500 KB cho lưu báo cáo, 100 KB cho các tuyến khác)', () => {
  /** Thân JSON đúng hình dạng của lưu nháp, nặng khoảng `kb` KB (chữ trong các mục kết quả việc). */
  const thanNang = (phienBan: number, kb: number) => {
    const moiMuc = 4 * KB;
    const ketQuaViec = Array.from({ length: Math.ceil((kb * KB) / moiMuc) }, (_, i) => ({ nhiemVuId: i + 1, noiDung: 'x'.repeat(moiMuc - 40) }));
    return { phienBan, soLieu: [], ketQuaViec, soBaoCao: null, ngayKy: null, khoKhan: null, deXuat: null, nguoiLapHoTen: null, nguoiLapSdt: null };
  };
  const kichThuoc = (o: unknown) => Buffer.byteLength(JSON.stringify(o));

  it('lưu báo cáo: thân 300 KB và 480 KB được đọc (không 413); thân hơn 500 KB → 413, không ghi gì', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const d = await layBaoCao(k, ky.quy[1]);
    for (const kb of [150, 300, 480]) {
      const than = thanNang(d.phienBan, kb);
      expect(kichThuoc(than)).toBeGreaterThan(kb * KB * 0.95);
      expect(kichThuoc(than)).toBeLessThan(500 * KB);
      // Được đọc tới nơi rồi bị từ chối vì nội dung (việc không thuộc báo cáo, chữ quá 1.000 ký tự): 400 chứ không phải 413.
      expect(tuChoi(await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: than })), `${kb} KB`).toEqual([400, 'VALIDATION_ERROR']);
    }
    for (const kb of [520, 2000]) {
      const than = thanNang(d.phienBan, kb);
      expect(kichThuoc(than)).toBeGreaterThan(500 * KB);
      expect(tuChoi(await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: than })), `${kb} KB`).toEqual([413, 'PAYLOAD_TOO_LARGE']);
    }
    expect(await bo.db.baoCaoKy.count({ where: { donViId } })).toBe(0);
  });

  it('mức 500 KB chỉ dành cho tài khoản đơn vị ở đúng tuyến lưu: người khác bị từ chối TRƯỚC khi thân được đọc; mọi tuyến khác vẫn 100 KB', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi();
    const g = await dienVaGui(k, ky.quy[1], Q1);
    const nang = thanNang(1, 300);
    const url = `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`;
    // Không phải đơn vị: 403 (không phải 400 của bộ kiểm nội dung, tức thân chưa được xét).
    for (const nguoi of [td, ld, qt]) expect(tuChoi(await nguoi.goi('PUT', url, { body: nang }))).toEqual([403, 'FORBIDDEN']);
    // Chưa đăng nhập, sai CSRF: bị chặn trước.
    expect((await k.banSao().goi('PUT', url, { body: nang, cookie: false, csrf: false })).status).toBe(401);
    expect(tuChoi(await k.goi('PUT', url, { body: nang, csrf: false }))).toEqual([403, 'CSRF_INVALID']);
    // Các tuyến khác của đợt 3 với thân 300 KB → 413.
    const dem = 'y'.repeat(300 * KB);
    const cac: [Khach, 'POST' | 'PUT' | 'DELETE', string, unknown][] = [
      [k, 'POST', `${url}/gui`, { phienBan: 1, dem }],
      [k, 'DELETE', `${url}/tep`, { phienBan: 1, dem }],
      [td, 'POST', `/api/tham-dinh/bao-cao-quy/${g.id}/xac-nhan`, { phienBan: g.phienBan, dem }],
      [td, 'POST', `/api/tham-dinh/bao-cao-quy/${g.id}/tra-lai`, { phienBan: g.phienBan, yKien: dem }],
      [td, 'POST', `/api/tham-dinh/bao-cao-quy/${g.id}/huy-xac-nhan`, { phienBan: g.phienBan, lyDo: dem }],
      [qt, 'POST', '/api/quan-tri/ky', { nam: 2028, quy: 1, hanNop: dem }],
      [qt, 'PUT', `/api/quan-tri/ky/${ky.quy[1]}`, { hanNop: dem }],
      [qt, 'POST', `/api/quan-tri/ky/${ky.quy[1]}/mo-lai`, { lyDo: dem }],
      [k, 'PUT', `/api/ban-nhap/bao-cao:${ky.quy[1]}`, { duLieu: { dem } }],
    ];
    for (const [nguoi, pt, duong, than] of cac) expect(tuChoi(await nguoi.goi(pt, duong, { body: than })), `${pt} ${duong}`).toEqual([413, 'PAYLOAD_TOO_LARGE']);
    // Đường dẫn viết khác (chữ hoa, dấu gạch chéo cuối) không mở được mức 500 KB cho tuyến nào khác.
    for (const duong of [`${url}/gui/`, `/api/BAO-CAO-QUY/CUA-TOI/${ky.quy[1]}/gui`, `${url}/../${ky.quy[1]}/gui`]) {
      const res = await k.goi('POST', duong, { body: { phienBan: 1, dem } });
      expect([404, 413], duong).toContain(res.status);
    }
    expect((await bo.db.baoCaoKy.findUniqueOrThrow({ where: { id: g.id! } })).trangThai).toBe('DA_GUI');
  });

  it('JSON hỏng, lồng rất sâu, khóa __proto__: 400 (hoặc bị bỏ qua), không bao giờ 500, không làm bẩn đối tượng trên máy chủ', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi();
    const d = await layBaoCao(k, ky.quy[1]);
    const url = `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`;
    const tho = (noiDung: string) => k.goi('PUT', url, { tho: { kieu: 'application/json', noiDung } });
    expect((await tho('{"phienBan":')).status).toBe(400);
    expect((await tho('')).status).toBe(400);
    expect((await tho('null')).status).toBe(400);
    expect((await tho('['.repeat(20_000) + ']'.repeat(20_000))).status).toBe(400);
    const sau = `{"phienBan":${d.phienBan},"soLieu":${'{"a":'.repeat(5_000)}1${'}'.repeat(5_000)}}`;
    expect((await tho(sau)).status).toBe(400);
    const ban = JSON.stringify(thanLuu(d)).replace(/^\{/, '{"__proto__":{"daBan":true},"constructor":{"prototype":{"daBan":true}},');
    expect([200, 400]).toContain((await tho(ban)).status);
    expect(({} as Record<string, unknown>).daBan).toBeUndefined();
    // Kiểu nội dung khác JSON: thân không được đọc thành đối tượng.
    for (const kieu of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x', 'application/xml']) {
      const res = await k.goi('PUT', url, { tho: { kieu, noiDung: JSON.stringify(thanLuu(d, { khoKhan: 'Qua kiểu khác (mẫu)' })) } });
      expect(res.status, kieu).toBe(400);
    }
    expect((await layBaoCao(k, ky.quy[1])).khoKhan).toBeNull();
  });
});

describe('Máy chủ tự kiểm lại lúc gửi, không tin trình duyệt (18.8 điểm 3)', () => {
  it('lệnh gửi chỉ nhận phienBan: không có cờ nào để bỏ qua kiểm tra, không gửi kèm được số; trạng thái chỉ đổi qua đúng lệnh', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    // Báo cáo còn thiếu (chưa có tệp, ô trống).
    const d = doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[1], { soBaoCao: '5-BC/ĐU', nguoiLapHoTen: NGUOI_LAP_MAU, nguoiLapSdt: SDT_MAU }));
    const url = `/api/bao-cao-quy/cua-toi/${ky.quy[1]}/gui`;
    for (const them of [{ boQuaKiemTra: true }, { force: true }, { kiemTra: { loi: [] } }, { trangThai: 'DA_GUI' }, { soLieu: [] }, { chuaGuiDuocVi: [] }]) {
      expect((await k.post(url, { phienBan: d.phienBan, ...them })).status, JSON.stringify(them)).toBe(400);
    }
    expect(tuChoi(await k.post(url, { phienBan: d.phienBan }))).toEqual([422, 'KIEM_TRA_KHONG_DAT']);
    for (const q of ['?boQua=1', '?force=true', '?trangThai=DA_GUI']) {
      const res = await k.post(url + q, { phienBan: d.phienBan });
      expect([400, 422], q).toContain(res.status);
    }
    expect((await bo.db.baoCaoKy.findFirstOrThrow({ where: { donViId } })).trangThai).toBe('NHAP');
    // Không có tuyến nào đặt thẳng trạng thái.
    for (const [pt, duong] of [
      ['PATCH', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`],
      ['POST', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`],
      ['DELETE', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`],
      ['POST', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}/xac-nhan`],
      ['POST', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}/huy-gui`],
      ['POST', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}/rut-lai`],
      ['PUT', `/api/bao-cao-quy/${d.id}`],
      ['DELETE', `/api/bao-cao-quy/${d.id}`],
    ] as const) {
      expect((await k.goi(pt, duong, { body: { phienBan: d.phienBan, trangThai: 'DA_GUI' } })).status, `${pt} ${duong}`).toBe(404);
    }
    expect((await bo.db.baoCaoKy.findFirstOrThrow({ where: { donViId } })).trangThai).toBe('NHAP');
  });
});
