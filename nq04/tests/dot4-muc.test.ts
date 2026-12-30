// Đợt 4: mục dự án tồn đọng và nhà, đất dôi dư do đơn vị khai (ARCHITECTURE.md mục 19.3.1 đến 19.3.5, 19.12;
// đặc tả mục 7, mục 12, điều kiện đạt ở mục 15). Mọi phép thử đi qua HTTP, rồi soát lại trong CSDL.
// Điều phải giữ: đơn vị không tự chọn đơn vị, mã, tình trạng; mục xong phải có minh chứng; lịch sử chỉ thêm;
// "chưa khai" khác "không có"; không có đường xóa hẳn một mục.
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { KetQuaLuuTaiSan, SoLieuNen, TaiSanChiTiet, TaiSanCuaDonVi } from '@/core/kieu';
import { doi, khoiTaoDanhMuc, laySoLieuNen } from './helpers/dot-2';
import { datNgayNghiepVu, veNgayThat } from './helpers/dot-3';
import {
  boMuc,
  chupDot4,
  datKhongCo,
  demToanTinh,
  dongMuc,
  dungDanCu4,
  GOC,
  gop,
  khoiPhucMuc,
  KHONG_CO_MUC,
  layCuaToi,
  layMuc,
  suaMuc,
  taoDonViThu,
  taoMuc,
  taoMucOk,
  taoMucXong,
  thanCoPhuongAn,
  thanLoi,
  thanSua,
  thanTao,
  themDauMatMuc,
  themTepMuc,
  themVanBanMuc,
  xoaMinhChungMuc,
} from './helpers/dot-4';
import type { DanCu4, DonViThu } from './helpers/dot-4';
import { cauLoi, maLoi } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CAU_DA_DOI = 'Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại.';
const CAU_XONG_THIEU = 'Mục đã xử lý xong phải có ít nhất một minh chứng.';
const CAU_XOA_CUOI = 'Mục đã xử lý xong phải còn ít nhất một minh chứng. Thêm minh chứng khác trước khi xóa, hoặc bỏ ngày xử lý xong.';
const CAU_DU_5000 = 'Đơn vị đã có 5.000 mục, là mức tối đa. Báo Phòng 2 nếu cần khai thêm.';
const CAU_DIA_BAN = 'Địa bàn phải chọn trong danh sách xã, phường.';

const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];
const truongLoi = (res: Response): string[] =>
  ((res.body as { error?: { details?: { path: string }[] } }).error?.details ?? []).map((d) => d.path).sort();
const hanhDong = (m: TaiSanChiTiet): string[] => m.lichSu.map((l) => l.hanhDong);

let bo: BoThu;
let dc: DanCu4;
let stt = 0;

const xaMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Xã Mẫu M${++stt}`, `dux_m${stt}`);
const soMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Sở Mẫu M${++stt}`, `so_m${stt}`, 'SO_NGANH');
const soDong = (bang: 'mucTaiSan' | 'lichSuTaiSan' | 'minhChung'): Promise<number> =>
  bang === 'mucTaiSan' ? bo.db.mucTaiSan.count() : bang === 'lichSuTaiSan' ? bo.db.lichSuTaiSan.count() : bo.db.minhChung.count();

beforeAll(async () => {
  bo = await dungUngDung();
  dc = await dungDanCu4(bo);
  await khoiTaoDanhMuc(bo);
});
afterEach(() => veNgayThat());
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

describe('thêm mục (mục 19.3.1 đến 19.3.4)', () => {
  it('xã thêm nhà, đất: 201, mã ND-, địa bàn và đơn vị phải xử lý là chính xã, lịch sử có dòng Thêm kèm người và giờ', async () => {
    const xa = await xaMoi();
    const truoc = Date.now();
    const res = await taoMuc(xa.k);
    const { muc, coTheTrung } = doi<KetQuaLuuTaiSan>(res, 201);
    expect(muc.ma).toMatch(/^ND-\d{4,}$/);
    expect(muc).toMatchObject({
      loai: 'NHA_DAT',
      ten: 'Trụ sở cũ Mẫu 01',
      hienTrang: 'Bỏ trống từ khi chuyển trụ sở (mẫu).',
      phuongAn: 'CHUA_CO',
      phuongAnKhac: null,
      hanXuLy: null,
      ngayXuLyXong: null,
      tinhTrang: 'CHUA_CO_PHUONG_AN',
      quaHanXuLy: false,
      soMinhChung: 0,
      daBo: false,
      daGop: false,
      gopVaoMa: null,
      gopVaoId: null,
      duocSua: true,
      minhChung: [],
      diaBanDoGop: [],
    });
    expect(muc.diaBan).toEqual([{ id: xa.donViId, ten: xa.tenDonVi }]);
    expect(muc.donVi.id).toBe(xa.donViId);
    expect(coTheTrung).toEqual([]);
    expect(muc.lichSu).toHaveLength(1);
    expect(muc.lichSu[0]).toMatchObject({ hanhDong: 'TAO', nguoi: xa.tenDonVi, tuTinhTrang: null, denTinhTrang: 'CHUA_CO_PHUONG_AN', ghiChu: null });
    const luc = Date.parse(muc.lichSu[0]!.luc);
    expect(luc).toBeGreaterThanOrEqual(truoc - 1000);
    expect(luc).toBeLessThanOrEqual(Date.now() + 1000);
    // CSDL: người tạo là tài khoản của xã, không phải cờ mẫu.
    const dong = await dongMuc(bo, muc.id);
    expect(dong).toMatchObject({ donViId: xa.donViId, taoBoiId: xa.id, gopVaoId: null, boLuc: null });
    expect(Boolean(dong.laMau)).toBe(false);
  });

  it('xã không chọn được địa bàn khác mình: gửi xã khác 400, không tạo gì; gửi đúng mình thì nhận', async () => {
    const xa = await xaMoi();
    const truoc = await soDong('mucTaiSan');
    for (const diaBanIds of [[dc.xaB.donViId], [xa.donViId, dc.xaB.donViId], [dc.soS.donViId], []]) {
      const res = await taoMuc(xa.k, { diaBanIds });
      expect([res.status, maLoi(res), truongLoi(res)], JSON.stringify(diaBanIds)).toEqual([400, 'VALIDATION_ERROR', ['diaBanIds']]);
    }
    expect(await soDong('mucTaiSan')).toBe(truoc);
    const m = await taoMucOk(xa.k, { diaBanIds: [xa.donViId] });
    expect(m.diaBan.map((d) => d.id)).toEqual([xa.donViId]);
    const duAn = await taoMucOk(xa.k, { loai: 'DU_AN', ten: 'Đường Mẫu 01', diaBanIds: null });
    expect(duAn.diaBan.map((d) => d.id)).toEqual([xa.donViId]);
  });

  it('sở: nhà, đất đúng một địa bàn; dự án từ 1 đến 30, không trùng; địa bàn phải là xã, phường đang có', async () => {
    const s = await soMoi();
    const [a, b, c] = [dc.xaA.donViId, dc.xaB.donViId, dc.xaC.donViId];
    const truoc = await soDong('mucTaiSan');
    const sai: [string, Record<string, unknown>][] = [
      ['nhà đất không địa bàn', { loai: 'NHA_DAT' }],
      ['nhà đất địa bàn rỗng', { loai: 'NHA_DAT', diaBanIds: [] }],
      ['nhà đất hai địa bàn', { loai: 'NHA_DAT', diaBanIds: [a, b] }],
      ['dự án không địa bàn', { loai: 'DU_AN', diaBanIds: null }],
      ['dự án địa bàn trùng', { loai: 'DU_AN', diaBanIds: [a, a] }],
      ['địa bàn là một sở', { loai: 'DU_AN', diaBanIds: [a, dc.soT.donViId] }],
      ['địa bàn là chính sở mình', { loai: 'NHA_DAT', diaBanIds: [s.donViId] }],
      ['địa bàn không tồn tại', { loai: 'NHA_DAT', diaBanIds: [987_654] }],
    ];
    for (const [ten, them] of sai) {
      const res = await taoMuc(s.k, them);
      expect([res.status, maLoi(res), truongLoi(res)], ten).toEqual([400, 'VALIDATION_ERROR', ['diaBanIds']]);
    }
    // Địa bàn là đơn vị khác loại và địa bàn không tồn tại: cùng một câu, không lộ id nào có thật.
    const laSo = await taoMuc(s.k, { loai: 'NHA_DAT', diaBanIds: [dc.soT.donViId] });
    const khongCo = await taoMuc(s.k, { loai: 'NHA_DAT', diaBanIds: [987_654] });
    expect((laSo.body as { error: { details: unknown } }).error.details).toEqual([{ path: 'diaBanIds', message: CAU_DIA_BAN }]);
    expect(thanLoi(khongCo)).toEqual(thanLoi(laSo));
    // 31 địa bàn: zod chặn trước (không có đủ 31 xã mẫu, nhưng độ dài mảng đã quá).
    const ba1 = await taoMuc(s.k, { loai: 'DU_AN', diaBanIds: Array.from({ length: 31 }, (_, i) => i + 1) });
    expect([ba1.status, maLoi(ba1)]).toEqual([400, 'VALIDATION_ERROR']);
    expect(await soDong('mucTaiSan')).toBe(truoc);

    const nd = await taoMucOk(s.k, { loai: 'NHA_DAT', diaBanIds: [b] });
    expect(nd.diaBan).toEqual([{ id: b, ten: 'Xã Mẫu B' }]);
    expect(nd.donVi.id).toBe(s.donViId);
    const da = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Đường liên xã Mẫu 01', diaBanIds: [c, a, b] });
    // Địa bàn trả về sắp theo tên, không theo thứ tự gửi.
    expect(da.diaBan.map((d) => d.ten)).toEqual(['Xã Mẫu A', 'Xã Mẫu B', 'Xã Mẫu C']);
    expect(da.ma).toMatch(/^DA-\d{4,}$/);
  });

  it('mã tăng dần theo từng loại trên toàn hệ thống, không dùng lại khi mục bị bỏ', async () => {
    const [x, y] = [await xaMoi(), await xaMoi()];
    const so = (ma: string): number => Number(ma.split('-')[1]);
    const a = await taoMucOk(x.k);
    const b = await taoMucOk(y.k, { ten: 'Nhà văn hóa cũ Mẫu 02' });
    const d1 = await taoMucOk(x.k, { loai: 'DU_AN', ten: 'Chợ Mẫu 01' });
    expect(so(b.ma)).toBe(so(a.ma) + 1);
    expect(d1.ma.startsWith('DA-')).toBe(true);
    doi(await boMuc(y.k, b.id));
    const c = await taoMucOk(y.k, { ten: 'Trạm y tế cũ Mẫu 03' });
    expect(so(c.ma)).toBe(so(b.ma) + 1);
    const d2 = await taoMucOk(y.k, { loai: 'DU_AN', ten: 'Chợ Mẫu 02' });
    expect(so(d2.ma)).toBe(so(d1.ma) + 1);
    const ma = (await bo.db.mucTaiSan.findMany({ select: { ma: true } })).map((m) => m.ma);
    expect(new Set(ma).size).toBe(ma.length);
  });

  it('bảng tình trạng 19.3.4 qua HTTP: từng tổ hợp sai bị từ chối đúng trường, tổ hợp đúng cho đúng tình trạng', async () => {
    const xa = await xaMoi();
    datNgayNghiepVu('2027-03-10');
    const truoc = await soDong('mucTaiSan');
    const sai: [string, Record<string, unknown>, string[]][] = [
      ['chưa có phương án mà có hạn', { phuongAn: 'CHUA_CO', hanXuLy: '2027-12-31' }, ['hanXuLy']],
      ['chưa có phương án mà ghi phương án khác', { phuongAn: 'CHUA_CO', phuongAnKhac: 'Cho thuê (mẫu)' }, ['phuongAnKhac']],
      ['chưa có phương án mà có ngày xong', { phuongAn: 'CHUA_CO', ngayXuLyXong: '2027-03-01' }, ['ngayXuLyXong']],
      ['có phương án mà thiếu hạn', { phuongAn: 'DIEU_CHUYEN' }, ['hanXuLy']],
      ['phương án khác mà không ghi rõ', { phuongAn: 'KHAC', hanXuLy: '2027-12-31' }, ['phuongAnKhac']],
      ['phương án khác chỉ có dấu cách', { phuongAn: 'KHAC', phuongAnKhac: '   ', hanXuLy: '2027-12-31' }, ['phuongAnKhac']],
      ['không phải phương án khác mà ghi rõ', { phuongAn: 'DIEU_CHUYEN', phuongAnKhac: 'Cho thuê (mẫu)', hanXuLy: '2027-12-31' }, ['phuongAnKhac']],
      ['hạn không phải ngày lịch', { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-02-30' }, ['hanXuLy']],
      ['hạn sai dạng', { phuongAn: 'DIEU_CHUYEN', hanXuLy: '31/12/2027' }, ['hanXuLy']],
      ['hạn trước năm 2000', { phuongAn: 'DIEU_CHUYEN', hanXuLy: '1999-12-31' }, ['hanXuLy']],
      ['hạn sau năm 2100', { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2101-01-01' }, ['hanXuLy']],
      ['ngày xong sau hôm nay', { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-12-31', ngayXuLyXong: '2027-03-11' }, ['ngayXuLyXong']],
      ['tên trống', { ten: '  ' }, ['ten']],
      ['tên null', { ten: null }, ['ten']],
      ['tên 301 ký tự', { ten: 'M'.repeat(301) }, ['ten']],
      ['hiện trạng trống', { hienTrang: '' }, ['hienTrang']],
      ['hiện trạng 1.001 ký tự', { hienTrang: 'm'.repeat(1001) }, ['hienTrang']],
      ['phương án khác 301 ký tự', { phuongAn: 'KHAC', phuongAnKhac: 'm'.repeat(301), hanXuLy: '2027-12-31' }, ['phuongAnKhac']],
    ];
    for (const [ten, them, truong] of sai) {
      const res = await taoMuc(xa.k, them);
      expect([res.status, maLoi(res), truongLoi(res)], ten).toEqual([400, 'VALIDATION_ERROR', truong]);
    }
    // Mục mới chưa thể có minh chứng nên chưa thể "đã xử lý xong": 422, đúng câu của mục 19.3.4.
    const xong = await taoMuc(xa.k, { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-12-31', ngayXuLyXong: '2027-03-10' });
    expect(loi(xong)).toEqual([422, 'KIEM_TRA_KHONG_DAT', CAU_XONG_THIEU]);
    expect(await soDong('mucTaiSan')).toBe(truoc);

    const dung: [Record<string, unknown>, string][] = [
      [{ phuongAn: 'CHUA_CO' }, 'CHUA_CO_PHUONG_AN'],
      [{ phuongAn: 'CHUYEN_CONG_NANG', hanXuLy: '2027-12-31' }, 'DA_CO_PHUONG_AN'],
      [{ phuongAn: 'DIEU_CHUYEN', hanXuLy: '2000-01-01' }, 'DA_CO_PHUONG_AN'],
      [{ phuongAn: 'DAU_GIA_THANH_LY', hanXuLy: '2100-12-31' }, 'DA_CO_PHUONG_AN'],
      [{ phuongAn: 'KHAC', phuongAnKhac: 'Cho thuê (mẫu)', hanXuLy: '2027-12-31' }, 'DA_CO_PHUONG_AN'],
      [{ ten: 'M'.repeat(300), hienTrang: 'm'.repeat(1000) }, 'CHUA_CO_PHUONG_AN'],
    ];
    for (const [them, tinhTrang] of dung) {
      const m = await taoMucOk(xa.k, { ten: `Kho cũ Mẫu ${++stt}`, ...them });
      expect(m.tinhTrang, JSON.stringify(them).slice(0, 80)).toBe(tinhTrang);
      // Tình trạng lưu trong CSDL luôn bằng tình trạng tính ra.
      expect((await dongMuc(bo, m.id)).tinhTrang).toBe(tinhTrang);
    }
  });

  it('thân có trường ngoài hợp đồng (donViId, ma, tinhTrang, gopVaoId, laMau, phienBan...) bị từ chối cả khi thêm lẫn khi sửa', async () => {
    const xa = await xaMoi();
    const m = await taoMucOk(xa.k);
    const truoc = await chupDot4(bo);
    const la: Record<string, unknown> = {
      donViId: dc.xaB.donViId,
      donVi: { id: dc.xaB.donViId },
      ma: 'ND-9999',
      id: 1,
      tinhTrang: 'DA_XU_LY_XONG',
      gopVaoId: 1,
      laMau: true,
      boLuc: '2026-01-01T00:00:00.000Z',
      lyDoBo: 'x',
      tenSoSanh: 'x',
      taoBoiId: 1,
      taoLuc: '2020-01-01T00:00:00.000Z',
      diaBanThemKhiGop: { 1: [1] },
      minhChung: [{ loai: 'VAN_BAN_MAT' }],
      lichSu: [],
      __proto__x: 1,
    };
    for (const [k, v] of Object.entries(la)) {
      const tao = await xa.k.post(GOC, { ...thanTao(), [k]: v });
      expect([tao.status, maLoi(tao)], `thêm: ${k}`).toEqual([400, 'VALIDATION_ERROR']);
      const sua = await xa.k.goi('PUT', `${GOC}/${m.id}`, { body: { ...thanSua(m, { ten: 'Tên đã đổi (mẫu)' }), [k]: v } });
      expect([sua.status, maLoi(sua)], `sửa: ${k}`).toEqual([400, 'VALIDATION_ERROR']);
    }
    // Riêng hai trường chỉ hợp lệ ở một phía: phienBan khi thêm, loai khi sửa.
    const taoCoPhienBan = await xa.k.post(GOC, { ...thanTao(), phienBan: 1 });
    expect(taoCoPhienBan.status).toBe(400);
    const suaLoai = await xa.k.goi('PUT', `${GOC}/${m.id}`, { body: { ...thanSua(m), loai: 'DU_AN' } });
    expect(suaLoai.status).toBe(400);
    expect(await chupDot4(bo)).toEqual(truoc);
  });

  it('kiểu dữ liệu lạ ở từng trường: luôn 400, không bao giờ 500, không tạo gì', async () => {
    const s = await soMoi();
    const truoc = await soDong('mucTaiSan');
    const la: [string, unknown][] = [
      ['loai', 'nha_dat'],
      ['loai', ['NHA_DAT']],
      ['loai', null],
      ['ten', 123],
      ['ten', ['a']],
      ['ten', { toString: 'x' }],
      ['ten', 'm'.repeat(601)],
      ['hienTrang', 0],
      ['hienTrang', { $ne: null }],
      ['hienTrang', 'm'.repeat(2001)],
      ['phuongAn', 'chua_co'],
      ['phuongAn', 1],
      ['phuongAn', null],
      ['phuongAnKhac', 5],
      ['hanXuLy', 20271231],
      ['hanXuLy', '2027-12-31'.repeat(4)],
      ['hanXuLy', { gte: '2000-01-01' }],
      ['ngayXuLyXong', true],
      ['diaBanIds', 'tat-ca'],
      ['diaBanIds', [1.5]],
      ['diaBanIds', ['1']],
      ['diaBanIds', [-1]],
      ['diaBanIds', [0]],
      ['diaBanIds', [2 ** 40]],
      ['diaBanIds', [[dc.xaA.donViId]]],
      ['diaBanIds', { 0: dc.xaA.donViId, length: 1 }],
      ['diaBanIds', [null]],
    ];
    for (const [k, v] of la) {
      const res = await s.k.post(GOC, { ...thanTao({ diaBanIds: [dc.xaA.donViId] }), [k]: v });
      expect([res.status, maLoi(res)], `${k} = ${JSON.stringify(v)?.slice(0, 40)}`).toEqual([400, 'VALIDATION_ERROR']);
    }
    for (const than of ['null', '[]', '"x"', '5', JSON.stringify([thanTao()]), '{}']) {
      const res = await s.k.goi('POST', GOC, { tho: { kieu: 'application/json', noiDung: than } });
      expect(res.status, than.slice(0, 40)).toBe(400);
    }
    const hong = await s.k.goi('POST', GOC, { tho: { kieu: 'application/json', noiDung: '{"loai":"NHA_DAT",' } });
    expect(hong.status).toBe(400);
    expect(await soDong('mucTaiSan')).toBe(truoc);
  });

  it('tên, hiện trạng chứa thẻ HTML, câu SQL, ký tự công thức: lưu nguyên văn là chữ, không đổi gì khác trong CSDL; riêng ký tự đảo chiều chữ thì bỏ (INFO-89)', async () => {
    const xa = await xaMoi();
    const ten = `<script>alert(1)</script> Mẫu'); DROP TABLE muc_tai_san;-- "x" =1+1`;
    const hienTrang = `<img src=x onerror=alert(1)> ' OR '1'='1' -- \u202E (mẫu)`;
    const truoc = await soDong('mucTaiSan');
    const res = await taoMuc(xa.k, { ten, hienTrang });
    const { muc } = doi<KetQuaLuuTaiSan>(res, 201);
    expect(muc.ten).toBe(ten);
    // U+202E (đảo chiều chữ) không nhìn thấy và làm chữ hiện ra khác nội dung thật: bị bỏ khi lưu. Mọi ký tự khác giữ nguyên, kể cả hai dấu cách quanh nó.
    const hienTrangLuu = `<img src=x onerror=alert(1)> ' OR '1'='1' --  (mẫu)`;
    expect(muc.hienTrang).toBe(hienTrangLuu);
    expect((await dongMuc(bo, muc.id)).hienTrang).toBe(hienTrangLuu);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(await soDong('mucTaiSan')).toBe(truoc + 1);
    expect((await dongMuc(bo, muc.id)).ten).toBe(ten);
    // Tìm bằng từ khóa có ký tự của LIKE và dấu nháy: không lỗi, không trả mục ngoài điều kiện.
    for (const tuKhoa of ["%' OR 1=1 --", '%', '_', "'", '";--']) {
      const r = await dc.thamDinh.k.get(`/api/tai-san?tuKhoa=${encodeURIComponent(tuKhoa)}&donViId=${dc.xaC.donViId}`);
      expect(r.status, tuKhoa).toBe(200);
      expect((r.body as { data: unknown[] }).data, tuKhoa).toEqual([]);
    }
  });
});

describe('sửa, tình trạng, minh chứng (mục 19.3.4)', () => {
  it('lưu không đổi gì thì không ghi lịch sử, không tăng phienBan; đổi nội dung ghi "SUA"; đổi tình trạng ghi "DOI_TINH_TRANG" có từ, đến, ngày, người', async () => {
    const xa = await xaMoi();
    const m0 = await taoMucOk(xa.k);
    const lan1 = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m0.id)).muc;
    expect([lan1.phienBan, hanhDong(lan1)]).toEqual([m0.phienBan, ['TAO']]);
    // Chỉ khác khoảng trắng thừa cũng là không đổi.
    const lan1b = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m0.id, { ten: `  ${m0.ten}  ` })).muc;
    expect([lan1b.phienBan, hanhDong(lan1b)]).toEqual([m0.phienBan, ['TAO']]);

    const lan2 = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m0.id, { hienTrang: 'Đã xuống cấp, mái dột (mẫu).' })).muc;
    expect([lan2.phienBan, hanhDong(lan2)]).toEqual([m0.phienBan + 1, ['SUA', 'TAO']]);
    expect(lan2.lichSu[0]).toMatchObject({ hanhDong: 'SUA', nguoi: xa.tenDonVi, tuTinhTrang: null, denTinhTrang: null });

    const truoc = Date.now();
    const lan3 = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m0.id, { phuongAn: 'DAU_GIA_THANH_LY', hanXuLy: '2027-06-30' })).muc;
    expect(lan3.tinhTrang).toBe('DA_CO_PHUONG_AN');
    expect(lan3.lichSu[0]).toMatchObject({
      hanhDong: 'DOI_TINH_TRANG',
      nguoi: xa.tenDonVi,
      tuTinhTrang: 'CHUA_CO_PHUONG_AN',
      denTinhTrang: 'DA_CO_PHUONG_AN',
    });
    expect(Date.parse(lan3.lichSu[0]!.luc)).toBeGreaterThanOrEqual(truoc - 1000);
    // Đổi phương án mà tình trạng giữ nguyên: chỉ là "SUA".
    const lan4 = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m0.id, { phuongAn: 'DIEU_CHUYEN' })).muc;
    expect(lan4.lichSu[0]).toMatchObject({ hanhDong: 'SUA' });
    // Trở lại chưa có phương án: ghi dòng đổi tình trạng theo chiều ngược.
    const lan5 = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m0.id, { phuongAn: 'CHUA_CO', hanXuLy: null })).muc;
    expect(lan5.lichSu[0]).toMatchObject({ hanhDong: 'DOI_TINH_TRANG', tuTinhTrang: 'DA_CO_PHUONG_AN', denTinhTrang: 'CHUA_CO_PHUONG_AN' });
    expect(hanhDong(lan5)).toEqual(['DOI_TINH_TRANG', 'SUA', 'DOI_TINH_TRANG', 'SUA', 'TAO']);
    // Lịch sử trong CSDL: mỗi dòng có giờ và tài khoản của xã.
    const dong = await bo.db.lichSuTaiSan.findMany({ where: { mucTaiSanId: m0.id } });
    expect(dong).toHaveLength(5);
    expect(dong.every((d) => d.taiKhoanId === xa.id && d.tenNguoiLuc === xa.tenDonVi && d.luc instanceof Date)).toBe(true);
  });

  it('phienBan cũ: 409, không đổi gì; hai lệnh sửa cùng phienBan chạy cùng lúc thì đúng một lệnh thành', async () => {
    const xa = await xaMoi();
    const m = await taoMucOk(xa.k);
    doi(await suaMuc(xa.k, m.id, { ten: 'Trụ sở cũ Mẫu 01 (sửa)' }));
    const cu = await xa.k.goi('PUT', `${GOC}/${m.id}`, { body: thanSua(m, { ten: 'Ghi đè bằng bản cũ (mẫu)' }) });
    expect(loi(cu)).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    for (const phienBan of [-1, 1.5, '2', null, 2 ** 40]) {
      const res = await xa.k.goi('PUT', `${GOC}/${m.id}`, { body: { ...thanSua(m), phienBan } });
      expect(res.status, String(phienBan)).toBe(400);
    }
    expect((await layMuc(xa.k, m.id)).ten).toBe('Trụ sở cũ Mẫu 01 (sửa)');

    const moi = await layMuc(xa.k, m.id);
    const hai = await Promise.all(
      ['Bản thứ nhất (mẫu)', 'Bản thứ hai (mẫu)'].map((ten) => xa.k.goi('PUT', `${GOC}/${m.id}`, { body: thanSua(moi, { ten }) })),
    );
    expect(hai.map((r) => r.status).sort()).toEqual([200, 409]);
    const sau = await layMuc(xa.k, m.id);
    expect(sau.phienBan).toBe(moi.phienBan + 1);
    expect(hanhDong(sau).filter((h) => h === 'SUA')).toHaveLength(2);
    // Bỏ, khôi phục cũng đòi phienBan đúng.
    expect(loi(await boMuc(xa.k, m.id, 'Khai nhầm (mẫu).', m.phienBan))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
  });

  it('trình tự đánh dấu xong: chưa có minh chứng thì 422; thêm minh chứng rồi lưu ngày xong; không xóa được minh chứng cuối', async () => {
    const xa = await xaMoi();
    const m = await taoMucOk(xa.k, thanCoPhuongAn() as never);
    const som = await suaMuc(xa.k, m.id, { ngayXuLyXong: '2026-06-30' });
    expect(loi(som)).toEqual([422, 'KIEM_TRA_KHONG_DAT', CAU_XONG_THIEU]);
    expect(truongLoi(som)).toEqual(['ngayXuLyXong']);
    expect((await layMuc(xa.k, m.id)).tinhTrang).toBe('DA_CO_PHUONG_AN');

    const coVb = doi<TaiSanChiTiet>(await themVanBanMuc(xa.k, m.id), 201);
    expect(coVb.minhChung).toHaveLength(1);
    expect(coVb.lichSu[0]).toMatchObject({ hanhDong: 'SUA', ghiChu: 'Thêm minh chứng', nguoi: xa.tenDonVi });
    expect(coVb.phienBan).toBe(m.phienBan + 1);

    const xong = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m.id, { ngayXuLyXong: '2026-06-30' })).muc;
    expect([xong.tinhTrang, xong.ngayXuLyXong, xong.quaHanXuLy]).toEqual(['DA_XU_LY_XONG', '2026-06-30', false]);
    expect(xong.lichSu[0]).toMatchObject({ hanhDong: 'DOI_TINH_TRANG', tuTinhTrang: 'DA_CO_PHUONG_AN', denTinhTrang: 'DA_XU_LY_XONG', nguoi: xa.tenDonVi });

    const xoaCuoi = await xoaMinhChungMuc(xa.k, m.id, xong.minhChung[0]!.id);
    expect(loi(xoaCuoi)).toEqual([409, 'INVALID_STATE', CAU_XOA_CUOI]);
    expect((await layMuc(xa.k, m.id)).minhChung).toHaveLength(1);
    // Đã xong thì không quay về "chưa có phương án" mà vẫn giữ ngày xong.
    const lui = await suaMuc(xa.k, m.id, { phuongAn: 'CHUA_CO', hanXuLy: null });
    expect(lui.status).toBe(400);

    // Thêm minh chứng thứ hai thì xóa được cái đầu; cái còn lại vẫn không xóa được.
    const hai = doi<TaiSanChiTiet>(await themDauMatMuc(xa.k, m.id), 201);
    expect(hai.minhChung.map((x) => x.loai)).toEqual(['VAN_BAN', 'VAN_BAN_MAT']);
    const con = doi<TaiSanChiTiet>(await xoaMinhChungMuc(xa.k, m.id, hai.minhChung[0]!.id));
    expect(con.minhChung.map((x) => x.loai)).toEqual(['VAN_BAN_MAT']);
    expect(con.lichSu[0]).toMatchObject({ hanhDong: 'SUA', ghiChu: 'Xóa minh chứng' });
    expect((await xoaMinhChungMuc(xa.k, m.id, con.minhChung[0]!.id)).status).toBe(409);
    // Bỏ ngày xong rồi mới xóa được minh chứng cuối.
    const moLai = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m.id, { ngayXuLyXong: null })).muc;
    expect(moLai.lichSu[0]).toMatchObject({ hanhDong: 'DOI_TINH_TRANG', tuTinhTrang: 'DA_XU_LY_XONG', denTinhTrang: 'DA_CO_PHUONG_AN' });
    expect(doi<TaiSanChiTiet>(await xoaMinhChungMuc(xa.k, m.id, con.minhChung[0]!.id)).minhChung).toEqual([]);
  });

  it('quá hạn xử lý và "ngày xong không sau hôm nay" tính theo đồng hồ của hệ thống, không theo trình duyệt', async () => {
    const xa = await xaMoi();
    datNgayNghiepVu('2027-03-10');
    const m = await taoMucOk(xa.k, { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-03-10' });
    const chua = await taoMucOk(xa.k, { ten: 'Kho cũ Mẫu chưa phương án' });
    expect(m.quaHanXuLy).toBe(false);
    doi(await themVanBanMuc(xa.k, m.id), 201);
    expect((await suaMuc(xa.k, m.id, { ngayXuLyXong: '2027-03-11' })).status).toBe(400);

    datNgayNghiepVu('2027-03-11');
    const cuaToi = await layCuaToi(xa.k);
    expect(cuaToi.homNay).toBe('2027-03-11');
    expect(cuaToi.nhaDat.muc.map((x) => [x.id, x.quaHanXuLy])).toEqual([
      [m.id, true],
      [chua.id, false],
    ]);
    expect(cuaToi.nhaDat.dem).toEqual({ tong: 2, chuaCoPhuongAn: 1, daCoPhuongAn: 1, daXuLyXong: 0, quaHan: 1 });
    // Xong rồi thì không còn quá hạn, kể cả khi ngày xong sau hạn.
    const xong = doi<KetQuaLuuTaiSan>(await suaMuc(xa.k, m.id, { ngayXuLyXong: '2027-03-11' })).muc;
    expect([xong.tinhTrang, xong.quaHanXuLy]).toEqual(['DA_XU_LY_XONG', false]);
    // Lùi đồng hồ: ngày xong đã lưu vẫn giữ, không bị coi là quá hạn.
    datNgayNghiepVu('2027-03-01');
    expect((await layMuc(xa.k, m.id)).quaHanXuLy).toBe(false);
  });

  it('minh chứng: ba loại, tối đa 10, chỉ một dấu mật; văn bản sai bị từ chối; tệp PDF nằm trong kho của đơn vị', async () => {
    const xa = await xaMoi();
    const m = await taoMucOk(xa.k, thanCoPhuongAn() as never);
    const saiVb = await themVanBanMuc(xa.k, m.id, { soVanBan: '', ngayVanBan: '2026-02-30' });
    expect(saiVb.status).toBe(400);
    const la = await xa.k.post(`${GOC}/${m.id}/minh-chung`, { loai: 'TEP', tepId: 1 });
    expect(la.status).toBe(400);
    const coTep = doi<TaiSanChiTiet>(await themTepMuc(xa.k, m.id));
    expect(coTep.minhChung.map((x) => x.loai)).toEqual(['TEP']);
    const tep = coTep.minhChung[0]!.tep!;
    expect(await bo.db.tep.findUniqueOrThrow({ where: { id: tep.id } })).toMatchObject({ donViId: xa.donViId, taiLenBoiId: xa.id });
    // Tệp không phải PDF: từ chối, không thêm minh chứng.
    const khongPdf = await themTepMuc(xa.k, m.id, Buffer.from('MZ\u0090\u0000 không phải PDF'), 'tep-la.pdf');
    expect(khongPdf.status).toBe(400);
    doi(await themDauMatMuc(xa.k, m.id), 201);
    expect(loi(await themDauMatMuc(xa.k, m.id))).toEqual([409, 'INVALID_STATE', "Mục này đã có dấu 'Gửi theo đường văn bản mật'."]);
    for (let i = 3; i <= 10; i++) doi(await themVanBanMuc(xa.k, m.id, { soVanBan: `${i}/QĐ-MAU` }), 201);
    expect(loi(await themVanBanMuc(xa.k, m.id, { soVanBan: '11/QĐ-MAU' }))).toEqual([409, 'INVALID_STATE', 'Mỗi mục chỉ ghi tối đa 10 minh chứng.']);
    expect((await themTepMuc(xa.k, m.id)).status).toBe(409);
    const sau = await layMuc(xa.k, m.id);
    expect(sau.minhChung).toHaveLength(10);
    expect(sau.soMinhChung).toBe(10);
    // Minh chứng của mục không có việc, và ngược lại: đúng một trong hai khóa.
    const dong = await bo.db.minhChung.findMany({ where: { mucTaiSanId: m.id } });
    expect(dong).toHaveLength(10);
    expect(dong.every((d) => d.viecDonViId === null)).toBe(true);
    // Xóa minh chứng là tệp: dòng tệp cũng mất, không để tệp mồ côi.
    doi(await xoaMinhChungMuc(xa.k, m.id, coTep.minhChung[0]!.id));
    expect(await bo.db.tep.count({ where: { id: tep.id } })).toBe(0);
  });
});

describe('bỏ mục khai nhầm, khôi phục; không có đường xóa hẳn (mục 19.3.4, 19.7 giả định 7)', () => {
  it('bỏ: bắt buộc lý do 1 đến 500 chữ; mục ra khỏi danh sách và số đếm nhưng còn nguyên trong CSDL; khôi phục được; lịch sử đủ', async () => {
    const xa = await xaMoi();
    const m = await taoMucOk(xa.k, thanCoPhuongAn() as never);
    const giu = await taoMucOk(xa.k, { ten: 'Nhà văn hóa cũ Mẫu giữ lại' });
    for (const lyDo of ['', '   ', 'm'.repeat(501), null, 5, ['x']]) {
      const res = await boMuc(xa.k, m.id, lyDo);
      expect(res.status, JSON.stringify(lyDo).slice(0, 20)).toBe(400);
    }
    const truoc = await dongMuc(bo, m.id);
    const daBo = doi<TaiSanChiTiet>(await boMuc(xa.k, m.id, '  Khai nhầm, đây là đất của hộ dân (mẫu).  '));
    expect([daBo.daBo, daBo.duocSua, daBo.lyDoBo]).toEqual([true, false, 'Khai nhầm, đây là đất của hộ dân (mẫu).']);
    expect(daBo.lichSu[0]).toMatchObject({ hanhDong: 'BO', nguoi: xa.tenDonVi, ghiChu: 'Khai nhầm, đây là đất của hộ dân (mẫu).' });
    // Chỉ bốn cột của việc bỏ và hai cột kỹ thuật được đổi; không cột nội dung nào đổi, dòng không mất.
    const sau = await dongMuc(bo, m.id);
    const khac = Object.keys(truoc).filter((k) => JSON.stringify(truoc[k]) !== JSON.stringify(sau[k])).sort();
    expect(khac).toEqual(['boBoiId', 'boLuc', 'capNhatLuc', 'lyDoBo', 'phienBan']);
    expect(sau.boBoiId).toBe(xa.id);

    const ds = await layCuaToi(xa.k);
    expect(ds.nhaDat.muc.map((x) => x.id)).toEqual([giu.id]);
    expect([ds.nhaDat.dem.tong, ds.nhaDat.soDaBo]).toEqual([1, 1]);
    const dsBo = await layCuaToi(xa.k, true);
    expect(dsBo.nhaDat.muc.map((x) => x.id)).toEqual([m.id]);
    expect(dsBo.nhaDat.dem.tong).toBe(1);
    // Mục đã bỏ: không sửa, không thêm minh chứng, không bỏ lần nữa.
    expect(loi(await suaMuc(xa.k, m.id, { ten: 'Sửa mục đã bỏ (mẫu)' }))).toEqual([409, 'INVALID_STATE', 'Mục này đã bỏ. Khôi phục mục trước khi sửa.']);
    expect((await themVanBanMuc(xa.k, m.id)).status).toBe(409);
    expect((await themTepMuc(xa.k, m.id)).status).toBe(409);
    expect(loi(await boMuc(xa.k, m.id))).toEqual([409, 'INVALID_STATE', 'Mục này đã bỏ.']);
    // Toàn tỉnh: mục đã bỏ không vào số đếm; Ban thấy qua bộ lọc "Đã bỏ".
    const cuaXa = `donViId=${xa.donViId}`;
    const dangTinh = (await dc.thamDinh.k.get(`/api/tai-san?${cuaXa}`)).body as { data: { muc: { id: number } }[] };
    expect(dangTinh.data.map((d) => d.muc.id)).toEqual([giu.id]);
    const boRoi = (await dc.thamDinh.k.get(`/api/tai-san?${cuaXa}&trangThaiMuc=da-bo`)).body as { data: { muc: { id: number } }[] };
    expect(boRoi.data.map((d) => d.muc.id)).toEqual([m.id]);

    const lai = doi<KetQuaLuuTaiSan>(await khoiPhucMuc(xa.k, m.id)).muc;
    expect([lai.daBo, lai.duocSua, lai.lyDoBo, lai.boLuc]).toEqual([false, true, null, null]);
    expect(hanhDong(lai)).toEqual(['KHOI_PHUC', 'BO', 'TAO']);
    // Lý do bỏ cũ còn trong lịch sử.
    expect(lai.lichSu[1]!.ghiChu).toBe('Khai nhầm, đây là đất của hộ dân (mẫu).');
    expect(loi(await khoiPhucMuc(xa.k, m.id))).toEqual([409, 'INVALID_STATE', 'Mục này chưa bỏ nên không có gì để khôi phục.']);
    expect((await layCuaToi(xa.k)).nhaDat.dem.tong).toBe(2);
  });

  it('không có đường nào xóa hẳn một mục, một dòng lịch sử hay sửa lịch sử: mọi phương thức lạ đều bị từ chối, CSDL nguyên vẹn', async () => {
    const xa = await xaMoi();
    const m = await taoMucXong(xa.k);
    const truoc = await chupDot4(bo);
    const lichSuId = m.lichSu[0]!.id;
    const thu: ['DELETE' | 'PATCH' | 'PUT' | 'POST', string][] = [
      ['DELETE', `${GOC}/${m.id}`],
      ['PATCH', `${GOC}/${m.id}`],
      ['DELETE', GOC],
      ['DELETE', `/api/tai-san/${m.id}`],
      ['PUT', `/api/tai-san/${m.id}`],
      ['PATCH', `/api/tai-san/${m.id}`],
      ['POST', `/api/tai-san/${m.id}`],
      ['POST', `/api/tai-san/${m.id}/xoa`],
      ['DELETE', `/api/tham-dinh/tai-san/${m.id}`],
      ['DELETE', `${GOC}/${m.id}/lich-su/${lichSuId}`],
      ['PUT', `${GOC}/${m.id}/lich-su/${lichSuId}`],
      ['DELETE', `/api/tai-san/${m.id}/lich-su/${lichSuId}`],
      ['DELETE', `/api/tai-san/${m.id}/lich-su`],
      ['DELETE', `/api/lich-su-tai-san/${lichSuId}`],
      ['DELETE', `${GOC}/${m.id}/minh-chung`],
      ['DELETE', `/api/don-vi/${xa.donViId}/tai-san`],
      ['DELETE', `${GOC}/khong-co`],
    ];
    for (const k of [xa.k, dc.thamDinh.k, dc.lanhDao.k, dc.quanTri.k]) {
      for (const [pt, url] of thu) {
        const res = await k.goi(pt, url, { body: { phienBan: m.phienBan, lyDo: 'Xóa hẳn (mẫu)' } });
        expect([403, 404, 405], `${pt} ${url}: ${res.status}`).toContain(res.status);
      }
    }
    expect(await chupDot4(bo)).toEqual(truoc);
  });
});

describe('"Đơn vị không có" và số liệu nền phần 2 (mục 19.3.5)', () => {
  const khai = (d: TaiSanCuaDonVi): [string, string] => [d.nhaDat.tinhTrangKhai, d.duAn.tinhTrangKhai];

  it('chưa khai khác không có: đơn vị mới là CHUA_KHAI; đánh dấu thành KHONG_CO; bỏ dấu về CHUA_KHAI; làm hai lần không lỗi', async () => {
    const xa = await xaMoi();
    expect(khai(await layCuaToi(xa.k))).toEqual(['CHUA_KHAI', 'CHUA_KHAI']);
    const lan1 = doi<TaiSanCuaDonVi>(await datKhongCo(xa.k, 'NHA_DAT'));
    expect(khai(lan1)).toEqual(['KHONG_CO', 'CHUA_KHAI']);
    expect(lan1.nhaDat.dem).toEqual({ tong: 0, chuaCoPhuongAn: 0, daCoPhuongAn: 0, daXuLyXong: 0, quaHan: 0 });
    expect(khai(doi<TaiSanCuaDonVi>(await datKhongCo(xa.k, 'NHA_DAT')))).toEqual(['KHONG_CO', 'CHUA_KHAI']);
    expect(await bo.db.khaiKhongCo.count({ where: { donViId: xa.donViId } })).toBe(1);
    expect(await bo.db.khaiKhongCo.findFirstOrThrow({ where: { donViId: xa.donViId } })).toMatchObject({ loai: 'NHA_DAT', boiId: xa.id });
    expect(khai(doi<TaiSanCuaDonVi>(await datKhongCo(xa.k, 'NHA_DAT', false)))).toEqual(['CHUA_KHAI', 'CHUA_KHAI']);
    expect(khai(doi<TaiSanCuaDonVi>(await datKhongCo(xa.k, 'NHA_DAT', false)))).toEqual(['CHUA_KHAI', 'CHUA_KHAI']);
    for (const than of [{ loai: 'NHA_DAT' }, { loai: 'NHA_DAT', khongCo: 'true' }, { loai: 'KHAC', khongCo: true }, { loai: 'NHA_DAT', khongCo: true, donViId: 1 }]) {
      expect((await xa.k.goi('PUT', `${GOC}/khong-co`, { body: than })).status, JSON.stringify(than)).toBe(400);
    }
  });

  it('đang có mục thì không đánh dấu được (409 nêu số mục); thêm mục đầu tiên hoặc khôi phục mục thì dấu "không có" tự mất', async () => {
    const xa = await xaMoi();
    doi(await datKhongCo(xa.k, 'NHA_DAT'));
    doi(await datKhongCo(xa.k, 'DU_AN'));
    const m1 = await taoMucOk(xa.k);
    // Dấu của loại kia không bị đụng.
    expect(khai(await layCuaToi(xa.k))).toEqual(['CO_MUC', 'KHONG_CO']);
    expect(await bo.db.khaiKhongCo.count({ where: { donViId: xa.donViId } })).toBe(1);
    const m2 = await taoMucOk(xa.k, { ten: 'Nhà văn hóa cũ Mẫu 02' });
    expect(loi(await datKhongCo(xa.k, 'NHA_DAT'))).toEqual([
      409,
      'INVALID_STATE',
      'Đơn vị đang có 2 mục loại này. Bỏ các mục khai nhầm trước khi đánh dấu không có.',
    ]);
    doi(await boMuc(xa.k, m1.id));
    doi(await boMuc(xa.k, m2.id));
    // Bỏ hết mục thì trở về "chưa khai", KHÔNG tự thành "không có".
    expect(khai(await layCuaToi(xa.k))).toEqual(['CHUA_KHAI', 'KHONG_CO']);
    doi(await datKhongCo(xa.k, 'NHA_DAT'));
    expect(khai(await layCuaToi(xa.k))).toEqual(['KHONG_CO', 'KHONG_CO']);
    doi(await khoiPhucMuc(xa.k, m1.id));
    expect(khai(await layCuaToi(xa.k))).toEqual(['CO_MUC', 'KHONG_CO']);
    expect(await bo.db.khaiKhongCo.count({ where: { donViId: xa.donViId, loai: 'NHA_DAT' } })).toBe(0);
  });

  it('số liệu nền phần 2 theo tình trạng khai hiện tại; mục đã bị gộp vẫn tính là có mục, mục đã bỏ thì không', async () => {
    const s = await soMoi();
    const phan2 = async (): Promise<SoLieuNen['phan2']> => (await laySoLieuNen(s.k)).phan2;
    expect(await phan2()).toEqual({ nhaDat: { tinhTrangKhai: 'CHUA_KHAI', soMuc: 0 }, duAn: { tinhTrangKhai: 'CHUA_KHAI', soMuc: 0 } });
    const cuaXa = await taoMucOk(dc.xaA.k, { loai: 'DU_AN', ten: 'Đường Mẫu phần hai' });
    const cuaSo = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Đường Mẫu phần hai', diaBanIds: [dc.xaA.donViId] });
    const boDi = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Cầu Mẫu khai nhầm', diaBanIds: [dc.xaB.donViId] });
    doi(await boMuc(s.k, boDi.id));
    doi(await datKhongCo(s.k, 'NHA_DAT'));
    expect(await phan2()).toEqual({ nhaDat: { tinhTrangKhai: 'KHONG_CO', soMuc: 0 }, duAn: { tinhTrangKhai: 'CO_MUC', soMuc: 1 } });
    // Phòng 2 gộp mục của sở vào mục của xã: sở vẫn là "có mục" (mục 19.12.3), dù danh mục toàn tỉnh không đếm mục đó nữa.
    doi(await gop(dc.thamDinh.k, cuaXa.id, cuaSo.id));
    expect(await phan2()).toEqual({ nhaDat: { tinhTrangKhai: 'KHONG_CO', soMuc: 0 }, duAn: { tinhTrangKhai: 'CO_MUC', soMuc: 1 } });
    const cuaToi = await layCuaToi(s.k);
    expect([cuaToi.duAn.tinhTrangKhai, cuaToi.duAn.dem.tong]).toEqual(['CO_MUC', 0]);
    // Đang có mục (dù đã gộp) thì không đánh dấu "không có" được.
    expect((await datKhongCo(s.k, 'DU_AN')).status).toBe(409);
  });

  it('toàn tỉnh: số đơn vị có mục, không có, chưa khai tách riêng; đơn vị chưa khai được nêu tên, không bị tính là 0', async () => {
    const [co, khong, chua] = [await xaMoi(), await xaMoi(), await xaMoi()];
    await taoMucOk(co.k);
    doi(await datKhongCo(khong.k, 'NHA_DAT'));
    const d = await demToanTinh(dc.thamDinh.k);
    const chuaKhai = d.nhaDat.donViChuaKhai.map((x) => x.id);
    expect(chuaKhai).toContain(chua.donViId);
    expect(chuaKhai).not.toContain(co.donViId);
    expect(chuaKhai).not.toContain(khong.donViId);
    expect(d.nhaDat.khai.chuaKhai).toBe(chuaKhai.length);
    // Ba số cộng lại bằng số đơn vị có tài khoản (mọi đơn vị có tài khoản đều phải khai).
    const phaiKhai = await bo.db.donVi.count({ where: { taiKhoan: { isNot: null } } });
    expect(d.nhaDat.khai.coMuc + d.nhaDat.khai.khongCo + d.nhaDat.khai.chuaKhai).toBe(phaiKhai);
    expect(d.duAn.khai.coMuc + d.duAn.khai.khongCo + d.duAn.khai.chuaKhai).toBe(phaiKhai);
    // Với dự án, cả ba đơn vị trên đều chưa khai.
    const chuaDuAn = d.duAn.donViChuaKhai.map((x) => x.id);
    for (const dv of [co, khong, chua]) expect(chuaDuAn).toContain(dv.donViId);
    // Danh sách chưa khai sắp theo loại đơn vị rồi tên, không theo số lượng.
    const ten = d.nhaDat.donViChuaKhai.map((x) => `${x.loai}|${x.ten}`);
    expect(ten.filter((t) => t.startsWith('XA_PHUONG|'))).toEqual(
      [...ten.filter((t) => t.startsWith('XA_PHUONG|'))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true })),
    );
  });
});

describe('đồng thời và trần số mục (mục 19.3.3, 19.12.4)', () => {
  it('hai mươi lệnh thêm cùng lúc của bốn đơn vị: đủ 20 mục, không trùng mã, mã liền nhau', async () => {
    const dv = [await xaMoi(), await xaMoi(), await xaMoi(), await xaMoi()];
    const truoc = (await bo.db.mucTaiSan.findMany({ where: { loai: 'DU_AN' }, select: { ma: true } })).map((m) => Number(m.ma.slice(3)));
    const dau = Math.max(0, ...truoc);
    const kq = await Promise.all(
      Array.from({ length: 20 }, (_, i) => taoMuc(dv[i % 4]!.k, { loai: 'DU_AN', ten: `Cầu Mẫu đồng thời ${i}` })),
    );
    expect(kq.map((r) => r.status)).toEqual(Array.from({ length: 20 }, () => 201));
    const so = kq.map((r) => Number((r.body as { data: KetQuaLuuTaiSan }).data.muc.ma.slice(3))).sort((a, b) => a - b);
    expect(so).toEqual(Array.from({ length: 20 }, (_, i) => dau + 1 + i));
    for (const d of dv) expect((await layCuaToi(d.k)).duAn.dem.tong).toBe(5);
  });

  it('trần 5.000 mục một đơn vị, tính cả mục đã bỏ và đã gộp: mục thứ 5.001 bị 409 đúng câu; đơn vị khác không bị ảnh hưởng', async () => {
    const xa = await xaMoi();
    const dau = await taoMucOk(xa.k);
    doi(await boMuc(xa.k, dau.id));
    const luc = new Date();
    await bo.db.mucTaiSan.createMany({
      data: Array.from({ length: 4998 }, (_, i) => ({
        ma: `ND-9${String(i).padStart(6, '0')}`,
        loai: 'NHA_DAT' as const,
        ten: `Lô đất Mẫu số ${i}`,
        tenSoSanh: `lo dat mau so ${i}`,
        donViId: xa.donViId,
        hienTrang: 'Bỏ trống (mẫu).',
        phuongAn: 'CHUA_CO' as const,
        tinhTrang: 'CHUA_CO_PHUONG_AN' as const,
        phienBan: 1,
        taoBoiId: xa.id,
        taoLuc: luc,
        capNhatLuc: luc,
        // Một nửa đã bỏ: vẫn tính vào trần.
        boLuc: i % 2 === 0 ? luc : null,
        lyDoBo: i % 2 === 0 ? 'Khai nhầm (mẫu).' : null,
      })),
    });
    expect(await bo.db.mucTaiSan.count({ where: { donViId: xa.donViId } })).toBe(4999);
    const cuoi = await taoMuc(xa.k, { ten: 'Lô đất Mẫu thứ năm nghìn' });
    expect(cuoi.status).toBe(201);
    const truoc = await soDong('mucTaiSan');
    const qua = await taoMuc(xa.k, { ten: 'Lô đất Mẫu thứ năm nghìn lẻ một' });
    expect(loi(qua)).toEqual([409, 'INVALID_STATE', CAU_DU_5000]);
    // Loại khác cũng không thêm được: trần tính chung cho đơn vị.
    expect((await taoMuc(xa.k, { loai: 'DU_AN', ten: 'Đường Mẫu vượt trần' })).status).toBe(409);
    // Bỏ bớt mục không mở thêm chỗ.
    doi(await boMuc(xa.k, (cuoi.body as { data: KetQuaLuuTaiSan }).data.muc.id));
    expect(loi(await taoMuc(xa.k, { ten: 'Lô đất Mẫu sau khi bỏ' }))).toEqual([409, 'INVALID_STATE', CAU_DU_5000]);
    expect(await soDong('mucTaiSan')).toBe(truoc);
    // Đơn vị khác vẫn thêm bình thường, mã không đụng mã chèn tay.
    const khac = await xaMoi();
    expect((await taoMuc(khac.k)).status).toBe(201);
    // Danh sách của đơn vị 5.000 mục vẫn trả trong thời gian chấp nhận được.
    const t0 = Date.now();
    const ds = await layCuaToi(xa.k);
    expect(Date.now() - t0).toBeLessThan(5000);
    expect(ds.nhaDat.dem.tong + ds.nhaDat.soDaBo).toBe(5000);
  });
});

describe('đường dẫn và tham số lạ', () => {
  it('id không phải số nguyên dương: 400 hoặc 404, không bao giờ 500; id không có thật: 404 cùng một câu', async () => {
    const xa = await xaMoi();
    await taoMucOk(xa.k);
    for (const id of ['abc', '0', '-1', '1.5', '1e3', '0x10', '99999999999999999999', '%00', '1%20OR%201=1', '..%2F..%2Fetc', ' 1']) {
      for (const duong of [`${GOC}/${id}`, `/api/tai-san/${id}`, `/api/don-vi/${id}/tai-san`]) {
        const k = duong.startsWith(GOC) ? xa.k : dc.thamDinh.k;
        const res = await k.get(duong);
        expect([400, 404], `${duong}: ${res.status}`).toContain(res.status);
      }
    }
    const khong = await xa.k.get(`${GOC}/987654`);
    expect(loi(khong)).toEqual([404, 'NOT_FOUND', KHONG_CO_MUC]);
    for (const q of ['daBo=1', 'daBo=yes', 'daBo=true&daBo=false', 'sapXep=soLuong', 'donViId=1']) {
      expect((await xa.k.get(`${GOC}?${q}`)).status, q).toBe(400);
    }
  });
});
