// Đợt 2: phạm vi đơn vị (IDOR) trên việc, minh chứng, tệp, số liệu nền, bản nháp
// (ARCHITECTURE.md mục 17.7 điểm 1, 2; đặc tả mục 3.1 "Đơn vị không được xem dữ liệu đơn vị khác", mục 13).
// Cách thử: đơn vị A khai đủ loại dữ liệu có gắn CHUỖI ĐÁNH DẤU ngẫu nhiên; đơn vị B gọi mọi đường có thể nghĩ ra;
// mọi phản hồi B nhận được đều được ghi lại và quét: không được có chuỗi đánh dấu, tên hay mã nào của A.
import { randomBytes } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import type { Response } from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { SoLieuNen, ViecChiTiet, ViecCuaDonVi } from '@/core/kieu';
import {
  KIEU_PDF,
  datNgay,
  doi,
  ganTep,
  guiHoanThanh,
  idNhiemVu,
  khoiTaoDanhMuc,
  laySoLieuNen,
  layViec,
  luuSoLieuNen,
  luuViec,
  pdfMau,
  taiTep,
  themVanBan,
  veDongHoThat,
  xoaMinhChung,
} from './helpers/dot-2';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { batGhiPhanHoi, tatGhiPhanHoi, vao } from './helpers/khach';
import type { BanGhi, Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const dau = (o: string): string => `DAU-${o}-${randomBytes(6).toString('hex')}`;

let bo: BoThu;
let danCu: DanCu;
let a: Khach;
let b: Khach;
let td: Khach;
let ld: Khach;
let qt: Khach;
let nv2: number;
let nv3: number;
let nvRieng: number;
/** Dữ liệu của A mà B không được chạm tới. */
let cuaA: { viecId: number; viec3Id: number; vanBanId: number; tepMcId: number; tepId: number; nenId: number; phienBanViec: number };
const CHUOI = {
  lyDoCham: dau('lydo'),
  soVanBan: dau('so').slice(0, 40),
  trichYeu: dau('trichyeu'),
  tenTep: `${dau('tentep')}.pdf`,
  noiDungTep: dau('noidungtep'),
  banNhap: dau('bannhap'),
};
const TIEN_A = 987_654_321;
const DON_A = 7_654_321;

const dongViec = (id: number) => bo.db.viecDonVi.findUniqueOrThrow({ where: { id }, include: { minhChung: true } });
const anhChup = async (): Promise<string> =>
  JSON.stringify(
    {
      viec: await bo.db.viecDonVi.findMany({ where: { donViId: danCu.donViA.donViId! }, orderBy: { id: 'asc' } }),
      minhChung: await bo.db.minhChung.findMany({ where: { viecDonVi: { donViId: danCu.donViA.donViId! } }, orderBy: { id: 'asc' } }),
      tep: await bo.db.tep.findMany({ where: { donViId: danCu.donViA.donViId! }, orderBy: { id: 'asc' } }),
      nen: await bo.db.soLieuNen.findMany({ where: { donViId: danCu.donViA.donViId! } }),
      nhap: await bo.db.banNhap.findMany({ where: { taiKhoanId: danCu.donViA.id }, orderBy: { id: 'asc' } }),
    },
    (_k, v: unknown) => (typeof v === 'bigint' ? `${v}n` : v),
  );
const soTepTrenDia = (): number =>
  existsSync(bo.env.THU_MUC_TEP) ? (readdirSync(bo.env.THU_MUC_TEP, { recursive: true }) as string[]).filter((t) => /\.(pdf|tai)$/.test(t)).length : 0;

beforeAll(async () => {
  bo = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
  datNgay('2026-07-10');
  danCu = await dungDanCu(bo);
  await khoiTaoDanhMuc(bo);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
  b = await vao(bo.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  nv2 = await idNhiemVu(bo.db, 'CHUNG-02');
  nv3 = await idNhiemVu(bo.db, 'CHUNG-03');
  nvRieng = await idNhiemVu(bo.db, 'BTC-01');

  // A: việc CHUNG-02 đã quá hạn, có lý do chậm, một văn bản, một tệp, đã gửi chờ xác nhận.
  doi(await luuViec(a, nv2, { phienBan: 0, lyDoCham: CHUOI.lyDoCham, ngayDuKien: '2026-07-20' }));
  const coVb = doi<ViecChiTiet>(await themVanBan(a, nv2, { soVanBan: CHUOI.soVanBan, ngayVanBan: '2026-07-01', trichYeu: CHUOI.trichYeu }), 201);
  const tep = Buffer.concat([pdfMau('pham-vi').subarray(0, 9), Buffer.from(CHUOI.noiDungTep), pdfMau('pham-vi').subarray(9)]);
  const coTep = doi<ViecChiTiet>(await taiTep(a, nv2, tep, CHUOI.tenTep), 201);
  const cho = doi<ViecChiTiet>(await guiHoanThanh(a, nv2, '2026-07-09', { lyDoCham: CHUOI.lyDoCham }));
  // A: việc CHUNG-03 đang làm, có một văn bản chưa gắn tệp (để thử lệnh gắn tệp của B).
  const v3 = doi<ViecChiTiet>(await themVanBan(a, nv3, { soVanBan: '77/BC-MAU', ngayVanBan: '2026-07-01' }), 201);
  // A: số liệu nền đã lưu nháp; hai bản nháp tự lưu.
  const nen = doi<SoLieuNen>(await luuSoLieuNen(a, { conPhaiThuHoiNghin: TIEN_A, donTon: DON_A, phienBan: 0 }));
  doi(await a.goi('PUT', `/api/ban-nhap/viec:${nv3}`, { body: { duLieu: { lyDoCham: CHUOI.banNhap } } }));
  doi(await a.goi('PUT', '/api/ban-nhap/so-lieu-nen', { body: { duLieu: { ghiChu: CHUOI.banNhap } } }));
  const mcTep = coTep.minhChung.find((m) => m.loai === 'TEP')!;
  cuaA = {
    viecId: cho.id!,
    viec3Id: v3.id!,
    vanBanId: v3.minhChung[0]!.id,
    tepMcId: mcTep.id,
    tepId: mcTep.tep!.id,
    nenId: nen.id!,
    phienBanViec: cho.phienBan,
  };
  void coVb;
});
afterAll(async () => {
  tatGhiPhanHoi();
  veDongHoThat();
  await bo.dong();
});

/** Không phản hồi nào được chứa dấu vết của A. */
function quet(soGhi: BanGhi[], them: string[] = []): void {
  const cam = [...Object.values(CHUOI), danCu.donViA.tenDonVi, danCu.donViA.tenDangNhap, String(TIEN_A), String(DON_A), '77/BC-MAU', ...them];
  for (const g of soGhi) {
    for (const c of cam) {
      expect(g.than.includes(c), `${g.phuongThuc} ${g.url} → ${g.status} lộ "${c.slice(0, 12)}…"`).toBe(false);
      expect(g.header.includes(c), `${g.phuongThuc} ${g.url} lộ trong header`).toBe(false);
    }
  }
}

describe('Đơn vị B không đọc được gì của đơn vị A (mục 17.7 điểm 1, 2)', () => {
  it('mọi đường đọc: danh sách việc, chi tiết việc, số liệu nền, tệp, bản nháp, hồ sơ đơn vị, hàng chờ → chỉ dữ liệu của B hoặc 403/404', async () => {
    const idA = danCu.donViA.donViId!;
    const soGhi = batGhiPhanHoi();
    try {
      // Các đường "của tôi": luôn là của B, bất kể tham số.
      const ds = doi<ViecCuaDonVi>(await b.get('/api/viec-cua-toi'));
      expect(ds.donVi.id).toBe(danCu.donViB.donViId);
      expect(ds.coThoiHan.every((v) => v.id === null && v.trangThai === null)).toBe(true);
      const v = await layViec(b, nv2);
      expect([v.id, v.trangThai, v.lyDoCham, v.soMinhChung, v.phienBan]).toEqual([null, null, null, 0, 0]);
      const nen = await laySoLieuNen(b);
      expect([nen.id, nen.donVi.id, nen.conPhaiThuHoiNghin, nen.donTon]).toEqual([null, danCu.donViB.donViId, null, null]);
      // Tham số chỉ đơn vị khác: bị từ chối (query lạ → 400), không bao giờ đổi đơn vị.
      for (const q of [`donViId=${idA}`, `donVi=${idA}`, `id=${idA}`, `don_vi_id=${idA}`, `taiKhoanId=${danCu.donViA.id}`]) {
        for (const url of ['/api/viec-cua-toi', `/api/viec-cua-toi/${nv2}`, '/api/so-lieu-nen/cua-toi']) {
          expect((await b.get(`${url}?${q}`)).status, `${url}?${q}`).toBe(400);
        }
      }
      // Header giả mạo danh tính: không có tác dụng.
      const gia = { 'X-Don-Vi-Id': String(idA), 'X-User-Id': String(danCu.donViA.id), 'X-Forwarded-User': danCu.donViA.tenDangNhap, 'X-Original-URL': `/api/don-vi/${idA}/viec` };
      expect(doi<ViecCuaDonVi>(await b.get('/api/viec-cua-toi', { headers: gia })).donVi.id).toBe(danCu.donViB.donViId);
      // Các đường xem theo mã đơn vị: đơn vị không có quyền, kể cả với mã của chính mình.
      for (const id of [idA, danCu.donViB.donViId!]) {
        for (const duoi of ['viec', `viec/${nv2}`, 'so-lieu-nen']) expect((await b.get(`/api/don-vi/${id}/${duoi}`)).status, `${id}/${duoi}`).toBe(403);
      }
      for (const url of ['/api/tham-dinh/viec', '/api/tham-dinh/so-lieu-nen', '/api/tham-dinh/dem', '/api/nhiem-vu', '/api/don-vi', '/api/quan-tri/nhat-ky']) {
        expect((await b.get(url)).status, url).toBe(403);
      }
      // Hồ sơ đơn vị (đợt 1): đơn vị chỉ xem được hồ sơ của chính mình; mã của đơn vị khác coi như không có.
      expect((await b.get(`/api/don-vi/${idA}`)).status).toBe(404);
      expect((await b.get(`/api/don-vi/${danCu.donViB.donViId}`)).status).toBe(200);
      // Tệp của A.
      expect((await b.get(`/api/tep/${cuaA.tepId}`)).status).toBe(404);
      // Đợt 6 (ARCHITECTURE.md mục 21, dòng INFO-96): tuyến tải PDF từ chối HEAD bằng 405 trước khi tìm tệp, nên câu trả lời
      // như nhau với tệp của A, tệp không có và mã không phải số: không dùng HEAD để dò được tệp nào có thật.
      const head = await Promise.all([cuaA.tepId, cuaA.tepId + 1000, 0].map((id) => b.goi('HEAD', `/api/tep/${id}`)));
      expect(head.map((h) => [h.status, h.headers.allow, h.headers['content-disposition'], h.headers['content-length'] ?? '0'])).toEqual(
        head.map(() => [405, 'GET', undefined, head[0]!.headers['content-length'] ?? '0']),
      );
      // Bản nháp của A (cùng khóa).
      expect((await b.get(`/api/ban-nhap/viec:${nv3}`)).status).toBe(404);
      expect((await b.get('/api/ban-nhap/so-lieu-nen')).status).toBe(404);
      // Dò lần lượt mã tệp, mã việc: không cái nào của A lộ ra.
      for (let id = 1; id <= cuaA.tepId + 3; id++) expect((await b.get(`/api/tep/${id}`)).status).toBe(404);
    } finally {
      tatGhiPhanHoi();
    }
    expect(soGhi.length).toBeGreaterThan(30);
    quet(soGhi);
  });
});

describe('Đơn vị B không ghi được gì vào dữ liệu của đơn vị A', () => {
  it('xóa, gắn tệp vào minh chứng của A; gọi lệnh của Phòng 2 trên việc, số liệu nền của A; chèn donViId vào thân → A không đổi một byte', async () => {
    const idA = danCu.donViA.donViId!;
    const truoc = await anhChup();
    const tepTruoc = soTepTrenDia();
    const soGhi = batGhiPhanHoi();
    try {
      // Minh chứng của A.
      for (const id of [cuaA.vanBanId, cuaA.tepMcId]) {
        const xoa = await xoaMinhChung(b, id);
        expect([xoa.status, xoa.body.error?.message], `xóa ${id}`).toEqual([404, 'Không tìm thấy minh chứng này.']);
        const gan = await ganTep(b, id, pdfMau('ke-gian'));
        expect([gan.status, gan.body.error?.message], `gắn ${id}`).toEqual([404, 'Không tìm thấy minh chứng này.']);
      }
      // Câu trả lời giống hệt với mã không tồn tại: không dò được mã nào là có thật.
      const khongCo = await xoaMinhChung(b, 9_999_999);
      expect((await xoaMinhChung(b, cuaA.vanBanId)).body).toEqual(khongCo.body);
      // Lệnh của Phòng 2: đơn vị không có quyền.
      const lenh: [string, Record<string, unknown>][] = [
        [`/api/tham-dinh/viec/${cuaA.viecId}/xac-nhan`, { phienBan: cuaA.phienBanViec }],
        [`/api/tham-dinh/viec/${cuaA.viecId}/tra-lai`, { phienBan: cuaA.phienBanViec, yKien: 'x' }],
        [`/api/tham-dinh/viec/${cuaA.viecId}/huy-xac-nhan`, { phienBan: cuaA.phienBanViec, lyDo: 'x' }],
        [`/api/tham-dinh/so-lieu-nen/${cuaA.nenId}/xac-nhan`, { phienBan: 1 }],
        [`/api/tham-dinh/so-lieu-nen/${cuaA.nenId}/tra-lai`, { phienBan: 1, yKien: 'x' }],
        [`/api/tham-dinh/so-lieu-nen/${cuaA.nenId}/huy-xac-nhan`, { phienBan: 1, lyDo: 'x' }],
      ];
      for (const [url, than] of lenh) {
        expect((await b.post(url, than)).status, url).toBe(403);
        // Chính A cũng không tự xác nhận được việc của mình.
        expect((await a.post(url, than)).status, `A ${url}`).toBe(403);
      }
      // Thân có donViId / id của A: bị từ chối vì thừa khóa (không bị bỏ qua thầm lặng rồi ghi vào B).
      const cacThan: [Parameters<Khach['goi']>[0], string, Record<string, unknown>][] = [
        ['PUT', `/api/viec-cua-toi/${nv2}`, { phienBan: 0, trangThai: 'DANG_LAM', lyDoCham: 'x', ngayDuKien: '2026-07-20', donViId: idA }],
        ['PUT', `/api/viec-cua-toi/${nv2}`, { phienBan: cuaA.phienBanViec, trangThai: 'DANG_LAM', lyDoCham: 'x', ngayDuKien: '2026-07-20', id: cuaA.viecId }],
        ['POST', `/api/viec-cua-toi/${nv2}/gui`, { phienBan: 0, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: 'x', donViId: idA }],
        ['POST', `/api/viec-cua-toi/${nv2}/minh-chung`, { loai: 'VAN_BAN_MAT', viecDonViId: cuaA.viecId }],
        ['POST', `/api/viec-cua-toi/${nv2}/minh-chung`, { loai: 'VAN_BAN', soVanBan: '1', ngayVanBan: '2026-07-01', trichYeu: null, tepId: cuaA.tepId }],
        ['PUT', '/api/so-lieu-nen/cua-toi', { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0, donViId: idA }],
        ['PUT', '/api/so-lieu-nen/cua-toi', { phienBan: 1, conPhaiThuHoiNghin: 0, donTon: 0, id: cuaA.nenId }],
        ['POST', '/api/so-lieu-nen/cua-toi/gui', { phienBan: 0, donViId: idA }],
      ];
      for (const [pt, url, than] of cacThan) expect((await b.goi(pt, url, { body: than })).status, `${pt} ${url} ${JSON.stringify(than)}`).toBe(400);
      // Tải tệp kèm tham số chỉ đơn vị khác.
      const coThamSo = await b.goi('POST', `/api/viec-cua-toi/${nv2}/minh-chung/tep?donViId=${idA}`, {
        tho: { kieu: KIEU_PDF, noiDung: pdfMau('tham-so') },
        headers: { 'X-Ten-Tep': 'x.pdf', 'X-Don-Vi-Id': String(idA) },
      });
      expect(coThamSo.status).toBe(400);
      // Ghi đè, xóa bản nháp "của A": chỉ chạm tới bản của B (không có).
      expect((await b.goi('DELETE', `/api/ban-nhap/viec:${nv3}`)).status).toBe(204);
      expect((await b.goi('DELETE', '/api/ban-nhap/so-lieu-nen')).status).toBe(204);
    } finally {
      tatGhiPhanHoi();
    }
    expect(await anhChup()).toBe(truoc);
    expect(soTepTrenDia()).toBe(tepTruoc);
    quet(soGhi);
    // B chưa có dòng nào được tạo từ các lệnh bị từ chối.
    expect(await bo.db.viecDonVi.count({ where: { donViId: danCu.donViB.donViId! } })).toBe(0);
    expect(await bo.db.soLieuNen.count({ where: { donViId: danCu.donViB.donViId! } })).toBe(0);
    expect(await bo.db.tep.count({ where: { donViId: danCu.donViB.donViId! } })).toBe(0);
  });

  it('B khai việc cùng mã với A: hai bản ghi riêng; B làm gì trên việc của mình cũng không đổi việc của A', async () => {
    const truoc = await anhChup();
    const vB = doi<ViecChiTiet>(await themVanBan(b, nv2, { soVanBan: '01/B-MAU', ngayVanBan: '2026-07-01' }), 201);
    expect(vB.id).not.toBe(cuaA.viecId);
    expect(vB.minhChung).toHaveLength(1);
    const tepB = doi<ViecChiTiet>(await taiTep(b, nv2, pdfMau('cua-b'), 'cua-b.pdf'), 201);
    doi(await xoaMinhChung(b, tepB.minhChung[0]!.id));
    doi(await luuSoLieuNen(b, { conPhaiThuHoiNghin: 1, donTon: 1, phienBan: 0 }));
    expect(await anhChup()).toBe(truoc);
    // Mã minh chứng của B dùng được với B, và A cũng không xóa được của B.
    const mcB = (await layViec(b, nv2)).minhChung[0]!;
    expect((await xoaMinhChung(a, mcB.id)).status).toBe(404);
    expect((await a.get(`/api/tep/${mcB.tep!.id}`)).status).toBe(404);
    expect((await b.get(`/api/tep/${mcB.tep!.id}`, { nhiPhan: true })).status).toBe(200);
  });

  it('việc của nhóm riêng mà đơn vị không thuộc: không đọc, không ghi, không tải tệp, không lưu nháp được dù biết mã', async () => {
    const co = await taoDonViCoTaiKhoan(bo.db, 'Cơ quan Mẫu phạm vi', 'dux_phamvi_cq', { loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.8' });
    const cq = await vao(bo.app, co.tenDangNhap, co.matKhau);
    // Cơ quan thuộc nhóm IV.8 thì làm được BTC-01.
    doi(await luuViec(cq, nvRieng, { phienBan: 0, lyDoCham: 'Lý do mẫu', ngayDuKien: '2026-10-01' }));
    const tepTruoc = soTepTrenDia();
    const KHONG = 'Không tìm thấy việc này.';
    const thu: Response[] = [
      await b.get(`/api/viec-cua-toi/${nvRieng}`),
      await b.goi('PUT', `/api/viec-cua-toi/${nvRieng}`, { body: { phienBan: 0, trangThai: 'DANG_LAM', lyDoCham: null, ngayDuKien: null } }),
      await b.post(`/api/viec-cua-toi/${nvRieng}/gui`, { phienBan: 0, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: 'x' }),
      await b.post(`/api/viec-cua-toi/${nvRieng}/minh-chung`, { loai: 'VAN_BAN_MAT' }),
      await taiTep(b, nvRieng, pdfMau('ngoai-nhom')),
      await b.get(`/api/ban-nhap/viec:${nvRieng}`),
      await b.goi('PUT', `/api/ban-nhap/viec:${nvRieng}`, { body: { duLieu: { x: 1 } } }),
    ];
    for (const [i, res] of thu.entries()) expect([res.status, res.body.error?.message], `lệnh ${i}`).toEqual([404, KHONG]);
    expect(await bo.db.viecDonVi.count({ where: { donViId: danCu.donViB.donViId!, nhiemVuId: nvRieng } })).toBe(0);
    expect(soTepTrenDia()).toBe(tepTruoc);
  });
});

describe('Người của Ban: đúng mức được xem, không hơn (mục 17.4)', () => {
  it('Thẩm định và Lãnh đạo xem được dữ liệu của A qua đường theo mã đơn vị; Quản trị không xem được nội dung nào', async () => {
    const idA = danCu.donViA.donViId!;
    for (const k of [td, ld]) {
      const v = doi<ViecChiTiet>(await k.get(`/api/don-vi/${idA}/viec/${nv2}`));
      expect([v.id, v.lyDoCham, v.minhChung.map((m) => m.loai)]).toEqual([cuaA.viecId, CHUOI.lyDoCham, ['VAN_BAN', 'TEP']]);
      expect(doi<SoLieuNen>(await k.get(`/api/don-vi/${idA}/so-lieu-nen`)).conPhaiThuHoiNghin).toBe(TIEN_A);
      expect((await k.get(`/api/tep/${cuaA.tepId}`, { nhiPhan: true })).status).toBe(200);
      // Nhưng không có "việc của tôi", và không đọc được bản nháp của đơn vị.
      expect((await k.get('/api/viec-cua-toi')).status).toBe(403);
      expect((await k.get('/api/so-lieu-nen/cua-toi')).status).toBe(403);
      expect((await k.get(`/api/ban-nhap/viec:${nv3}`)).status).toBe(404);
    }
    const soGhi = batGhiPhanHoi();
    try {
      for (const url of [
        `/api/don-vi/${idA}/viec`,
        `/api/don-vi/${idA}/viec/${nv2}`,
        `/api/don-vi/${idA}/so-lieu-nen`,
        '/api/tham-dinh/viec',
        '/api/tham-dinh/so-lieu-nen',
        '/api/tham-dinh/dem',
        '/api/viec-cua-toi',
        `/api/viec-cua-toi/${nv2}`,
        '/api/so-lieu-nen/cua-toi',
      ]) {
        expect((await qt.get(url)).status, url).toBe(403);
      }
      expect((await qt.get(`/api/tep/${cuaA.tepId}`)).status).toBe(404);
      expect((await qt.get('/api/ban-nhap/so-lieu-nen')).status).toBe(404);
      // Nhật ký (thứ duy nhất Quản trị xem được về các thao tác này) không chứa nội dung đơn vị viết.
      const nk = await qt.get('/api/quan-tri/nhat-ky?pageSize=100');
      expect(nk.status).toBe(200);
    } finally {
      tatGhiPhanHoi();
    }
    // Quản trị thấy tên đơn vị, tên đăng nhập (việc của quản trị), nhưng không thấy nội dung, số liệu, tên tệp.
    const cam = [CHUOI.lyDoCham, CHUOI.soVanBan, CHUOI.trichYeu, CHUOI.tenTep, CHUOI.noiDungTep, CHUOI.banNhap, String(TIEN_A), String(DON_A)];
    for (const g of soGhi) for (const c of cam) expect(g.than.includes(c), `${g.url} lộ "${c.slice(0, 12)}…" cho Quản trị`).toBe(false);
  });

  it('phản hồi cho đơn vị không bao giờ có tên, tên đăng nhập, mã tài khoản của cán bộ Ban hay của đơn vị khác', async () => {
    const soGhi = batGhiPhanHoi();
    try {
      for (const url of ['/api/viec-cua-toi', `/api/viec-cua-toi/${nv2}`, `/api/viec-cua-toi/${nv3}`, '/api/so-lieu-nen/cua-toi', '/api/auth/me']) {
        expect((await a.get(url)).status, url).toBe(200);
      }
    } finally {
      tatGhiPhanHoi();
    }
    for (const g of soGhi) {
      for (const c of [danCu.thamDinh.tenDangNhap, danCu.lanhDao.tenDangNhap, 'Cán bộ Phòng 2', 'Lãnh đạo Ban (mẫu)', danCu.donViB.tenDonVi, danCu.donViB.tenDangNhap, 'matKhau', 'BoiId', 'maLuu', '"bam"']) {
        expect(g.than.includes(c), `${g.url} lộ "${c}"`).toBe(false);
      }
    }
  });
});
