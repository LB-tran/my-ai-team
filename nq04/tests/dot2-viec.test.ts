// Đợt 2: luồng việc có thời hạn của đơn vị và ba thao tác của Phòng 2
// (ARCHITECTURE.md mục 17.3.3, 17.3.4, 17.3.5, 17.3.9, 17.11 điểm 16; đặc tả mục 3.1, 8, 12, 15).
// Mọi thứ đi qua API thật (Supertest), đồng hồ máy chủ được đặt để việc còn hạn hay quá hạn là do test quyết định.
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { ViecChiTiet } from '@/core/kieu';
import {
  datNgay,
  doi,
  ganTep,
  guiHoanThanh,
  guiKhongPhatSinh,
  huyXacNhanViec,
  idNhiemVu,
  khoiTaoDanhMuc,
  layViec,
  luuViec,
  pdfMau,
  taiTep,
  themDauMat,
  themVanBan,
  traLaiViec,
  veDongHoThat,
  xacNhanViec,
  xoaMinhChung,
} from './helpers/dot-2';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CAU_DA_DOI = 'Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại.';
const CAU_THIEU_PDF =
  "Chưa có bản PDF của kế hoạch nên chưa gửi xác nhận được. Tải bản PDF lên, hoặc đánh dấu 'Gửi theo đường văn bản mật' nếu kế hoạch là văn bản mật.";
const CAU_KHONG_SUA = 'Việc đang chờ xác nhận hoặc đã được xác nhận nên không sửa được.';
const CAU_HAI_NGUOI = 'Báo cáo của chính Ban Nội chính: người nhập và người xác nhận phải là hai cán bộ khác nhau.';
const CAU_NHAN_BAN_MAT = "Văn bản gửi theo đường văn bản mật: đánh dấu 'Đã nhận bản theo đường văn bản mật' rồi mới xác nhận.";
const CAU_THIEU_MINH_CHUNG = 'Việc này chưa có minh chứng nên chưa xác nhận hoàn thành được. Trả lại để đơn vị bổ sung.';
const CAU_NGAY_SAI = 'Ngày chưa đúng. Ghi theo dạng dd/mm/yyyy, ví dụ 30/06/2026.';

/** [mã HTTP, mã lỗi, câu báo]. */
const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];
/** Các trường bị báo lỗi của một VALIDATION_ERROR. */
const truongLoi = (res: Response): string[] =>
  ((res.body as { error?: { details?: { path: string }[] } }).error?.details ?? []).map((d) => d.path).sort();
const cauTruong = (res: Response, truong: string): string | undefined =>
  ((res.body as { error?: { details?: { path: string; message: string }[] } }).error?.details ?? []).find((d) => d.path === truong)?.message;

let bo: BoThu;
let danCu: DanCu;
let td: Khach;
let ld: Khach;
let nv: Record<string, number>;
let soDonVi = 0;

/** Một đơn vị mới tinh (chưa khai gì) đã đăng nhập. */
async function donViMoi(them: { mucViecRieng?: string; loai?: 'XA_PHUONG' | 'SO_NGANH' | 'CO_QUAN_RIENG' } = {}): Promise<{ k: Khach; tk: TaiKhoanThu }> {
  const n = ++soDonVi;
  const tk = await taoDonViCoTaiKhoan(bo.db, `${them.mucViecRieng ? 'Cơ quan' : 'Xã'} Mẫu việc ${n}`, `dux_luong${n}`, them);
  return { k: await vao(bo.app, tk.tenDangNhap, tk.matKhau), tk };
}

const dongViec = (donViId: number, nhiemVuId: number) => bo.db.viecDonVi.findUnique({ where: { nhiemVuId_donViId: { nhiemVuId, donViId } } });
const tepTrenDia = (): string[] => {
  const goc = bo.env.THU_MUC_TEP;
  if (!existsSync(goc)) return [];
  return (readdirSync(goc, { recursive: true }) as string[]).filter((t) => /\.(pdf|tai)$/.test(t)).sort();
};

beforeAll(async () => {
  bo = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
  datNgay('2026-06-15');
  danCu = await dungDanCu(bo);
  await khoiTaoDanhMuc(bo);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  nv = {};
  for (const ma of ['CHUNG-01', 'CHUNG-02', 'CHUNG-03', 'CHUNG-05', 'VPTU-01', 'BNC-01', 'BNC-02', 'BCD-04', 'BTC-01']) nv[ma] = await idNhiemVu(bo.db, ma);
});
beforeEach(() => datNgay('2026-06-15'));
afterEach(() => veDongHoThat());
afterAll(async () => {
  veDongHoThat();
  await bo.dong();
});

describe('Lưu tình trạng (mục 17.3.3)', () => {
  it('việc còn hạn: lưu "Chưa làm" hoặc "Đang làm" không cần lý do; lần đầu tạo bản ghi phiên bản 1, mỗi lần lưu tăng 1', async () => {
    const { k, tk } = await donViMoi();
    let v = doi<ViecChiTiet>(await luuViec(k, nv['CHUNG-02']!, { trangThai: 'CHUA_LAM' }));
    expect([v.trangThai, v.tinhTrang, v.phienBan, v.duocSua, v.lyDoCham, v.ngayDuKien]).toEqual(['CHUA_LAM', 'CON_HAN', 1, true, null, null]);
    v = doi<ViecChiTiet>(await luuViec(k, nv['CHUNG-02']!, { trangThai: 'DANG_LAM', lyDoCham: '  Đang lấy ý kiến\r\ncác phòng (mẫu).  ', ngayDuKien: '2026-06-25' }));
    expect([v.trangThai, v.phienBan, v.lyDoCham, v.ngayDuKien]).toEqual(['DANG_LAM', 2, 'Đang lấy ý kiến\ncác phòng (mẫu).', '2026-06-25']);
    const d = await dongViec(tk.donViId!, nv['CHUNG-02']!);
    expect(d).toMatchObject({ trangThai: 'DANG_LAM', phienBan: 2, deNghi: null, guiLuc: null, xacNhanLuc: null });
    // Lưu tình trạng không ghi nhật ký (mục 17.3.12 chỉ ghi gửi, xác nhận, trả lại, hủy, tệp).
    expect(await bo.db.nhatKy.count({ where: { doiTuong: `viec:${d!.id}` } })).toBe(0);
  });

  it('việc đã quá hạn: bắt buộc lý do chậm (1 đến 1.000 ký tự) và ngày dự kiến (từ hôm nay trở đi)', async () => {
    const { k } = await donViMoi();
    datNgay('2026-07-01');
    const id = nv['CHUNG-02']!;
    let res = await luuViec(k, id, { trangThai: 'DANG_LAM' });
    expect(loi(res)).toEqual([400, 'VALIDATION_ERROR', 'Việc đã quá hạn: ghi lý do chậm.']);
    expect(truongLoi(res)).toEqual(['lyDoCham', 'ngayDuKien']);
    expect(cauTruong(res, 'ngayDuKien')).toBe('Việc đã quá hạn: ghi ngày dự kiến hoàn thành.');
    // Lý do chỉ có khoảng trắng coi như chưa ghi.
    res = await luuViec(k, id, { lyDoCham: ' \n\t ', ngayDuKien: '2026-07-20' });
    expect(truongLoi(res)).toEqual(['lyDoCham']);
    // Ngày dự kiến: hôm qua bị từ chối, hôm nay được.
    res = await luuViec(k, id, { lyDoCham: 'Lý do mẫu', ngayDuKien: '2026-06-30' });
    expect([res.status, cauTruong(res, 'ngayDuKien')]).toEqual([400, 'Ngày dự kiến hoàn thành phải từ hôm nay trở đi.']);
    // Ngày không có thật, ngày sai dạng.
    for (const ngay of ['2026-02-30', '2026-13-01', '30/07/2026', '2026-7-20', '2026-07-20T00:00:00Z', '0000-00-00', '2101-01-01', '1999-12-31', '']) {
      res = await luuViec(k, id, { lyDoCham: 'Lý do mẫu', ngayDuKien: ngay });
      expect([res.status, truongLoi(res), cauTruong(res, 'ngayDuKien')], ngay).toEqual([400, ['ngayDuKien'], CAU_NGAY_SAI]);
    }
    // Quá 1.000 ký tự.
    res = await luuViec(k, id, { lyDoCham: 'x'.repeat(1001), ngayDuKien: '2026-07-20' });
    // Đợt 7 (ARCHITECTURE.md mục 22.3 điểm 6, INFO-104): số trong câu báo viết có dấu chấm hàng nghìn.
    expect([res.status, cauTruong(res, 'lyDoCham')]).toEqual([400, 'Chỉ viết tối đa 1.000 ký tự.']);
    // Chưa có gì được ghi sau chín lần bị từ chối.
    expect((await layViec(k, id)).id).toBeNull();
    // Đúng 1.000 ký tự và ngày dự kiến là hôm nay: được.
    const v = doi<ViecChiTiet>(await luuViec(k, id, { lyDoCham: 'x'.repeat(1000), ngayDuKien: '2026-07-01' }));
    expect([v.tinhTrang, v.daQuaHan, v.lyDoCham?.length, v.ngayDuKien, v.nhiemVu.hanNgay]).toEqual(['QUA_HAN', true, 1000, '2026-07-01', '2026-06-30']);
    // Thời hạn gốc không bao giờ đổi (đặc tả mục 8).
    expect((await bo.db.nhiemVu.findUniqueOrThrow({ where: { id } })).hanNgay).toBe('2026-06-30');
  });

  it('điều kiện xét theo NGÀY, không theo nhãn: CHUNG-01 đang hiện "Thiếu bản kế hoạch" mà đã qua hạn cũng phải ghi lý do và ngày dự kiến', async () => {
    const { k } = await donViMoi();
    doi(await themVanBan(k, nv['CHUNG-01']!, { ngayVanBan: '2026-06-10' }), 201);
    datNgay('2026-07-05');
    expect((await layViec(k, nv['CHUNG-01']!)).tinhTrang).toBe('THIEU_BAN_KE_HOACH');
    const res = await luuViec(k, nv['CHUNG-01']!, { trangThai: 'DANG_LAM' });
    expect([res.status, truongLoi(res)]).toEqual([400, ['lyDoCham', 'ngayDuKien']]);
    const v = doi<ViecChiTiet>(await luuViec(k, nv['CHUNG-01']!, { lyDoCham: 'Đang trình ký (mẫu).', ngayDuKien: '2026-07-15' }));
    expect(v.tinhTrang).toBe('THIEU_BAN_KE_HOACH');
  });

  it('thân sai hình dạng → 400: trạng thái không phải "Chưa làm"/"Đang làm", thiếu phienBan, thừa khóa (donViId, trạng thái xác nhận...)', async () => {
    const { k, tk } = await donViMoi();
    const url = `/api/viec-cua-toi/${nv['CHUNG-02']}`;
    const dung = { phienBan: 0, trangThai: 'DANG_LAM', lyDoCham: null, ngayDuKien: null };
    const xau: Record<string, unknown>[] = [
      { ...dung, trangThai: 'HOAN_THANH' },
      { ...dung, trangThai: 'CHO_XAC_NHAN' },
      { ...dung, trangThai: 'KHONG_PHAT_SINH' },
      { ...dung, trangThai: null },
      { trangThai: 'DANG_LAM', lyDoCham: null, ngayDuKien: null },
      { ...dung, phienBan: '0' },
      { ...dung, phienBan: -1 },
      { ...dung, phienBan: 1.5 },
      { ...dung, donViId: danCu.donViA.donViId },
      { ...dung, xacNhanLuc: '2026-06-01T00:00:00Z' },
      { ...dung, deNghi: 'HOAN_THANH' },
      { ...dung, daNhanBanMat: true },
      { ...dung, ngayXongThucTe: '2026-06-01' },
      { ...dung, lyDoCham: 123 },
      { ...dung, lyDoCham: 'x'.repeat(5001) },
      { ...dung, ngayDuKien: 20260620 },
      { ...dung, __proto__: { quyen: 'QUAN_TRI' }, constructor: 1 },
    ];
    for (const than of xau) {
      const res = await k.goi('PUT', url, { body: than });
      expect([res.status, maLoi(res)], JSON.stringify(than).slice(0, 90)).toEqual([400, 'VALIDATION_ERROR']);
    }
    for (const tho of ['[]', 'null', '"chuoi"', '{"phienBan":0,"trangThai":"DANG_LAM","lyDoCham":null,"ngayDuKien":null', '']) {
      const res = await k.goi('PUT', url, { tho: { kieu: 'application/json', noiDung: tho } });
      expect(res.status, tho).toBe(400);
    }
    expect(await dongViec(tk.donViId!, nv['CHUNG-02']!)).toBeNull();
  });
});

describe('Khóa lạc quan phienBan (mục 17.3.3: lệch → 409 CONFLICT)', () => {
  it('phiên bản cũ, phiên bản tương lai, phiên bản 0 khi đã có bản ghi → 409 đúng câu; không ghi gì', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-02']!;
    // Chưa có bản ghi mà gửi phiên bản khác 0.
    expect(loi(await luuViec(k, id, { phienBan: 1 }))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    doi(await luuViec(k, id, { phienBan: 0, trangThai: 'CHUA_LAM' }));
    doi(await luuViec(k, id, { phienBan: 1, trangThai: 'DANG_LAM' }));
    const truoc = await dongViec(tk.donViId!, id);
    for (const pb of [0, 1, 3, 999]) {
      expect(loi(await luuViec(k, id, { phienBan: pb, trangThai: 'CHUA_LAM' })), `lưu ${pb}`).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
      expect(loi(await guiHoanThanh(k, id, '2026-06-10', { phienBan: pb })), `gửi ${pb}`).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
      expect(loi(await guiKhongPhatSinh(k, id, 'Lý do mẫu', pb)), `gửi KPS ${pb}`).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    }
    expect(await dongViec(tk.donViId!, id)).toEqual(truoc);
    // Thêm, xóa minh chứng không cần phienBan nhưng LÀM TĂNG phienBan: thẻ khác đang giữ số cũ sẽ bị 409.
    const coVanBan = doi<ViecChiTiet>(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
    expect(coVanBan.phienBan).toBe(3);
    expect(loi(await luuViec(k, id, { phienBan: 2 }))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    const daXoa = doi<ViecChiTiet>(await xoaMinhChung(k, coVanBan.minhChung[0]!.id));
    expect(daXoa.phienBan).toBe(4);
    expect(loi(await guiHoanThanh(k, id, '2026-06-10', { phienBan: 3 }))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    doi(await guiHoanThanh(k, id, '2026-06-10', { phienBan: 4 }));
  });

  it('hai yêu cầu cùng lúc tạo bản ghi đầu tiên: đúng một được, một 409; chỉ có một bản ghi', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-02']!;
    const ket = await Promise.all([
      luuViec(k, id, { phienBan: 0, trangThai: 'CHUA_LAM' }),
      luuViec(k.banSao(), id, { phienBan: 0, trangThai: 'DANG_LAM' }),
      guiKhongPhatSinh(k.banSao(), id, 'Lý do mẫu', 0),
    ]);
    expect(ket.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    for (const r of ket.filter((x) => x.status === 409)) expect(loi(r)).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    expect(await bo.db.viecDonVi.count({ where: { donViId: tk.donViId!, nhiemVuId: id } })).toBe(1);
    expect((await dongViec(tk.donViId!, id))!.phienBan).toBe(1);
  });

  it('hai yêu cầu gửi cùng lúc với cùng phienBan: đúng một được; nhật ký chỉ có MỘT dòng gửi', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-02']!;
    const v = doi<ViecChiTiet>(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
    const ket = await Promise.all(Array.from({ length: 5 }, () => guiHoanThanh(k.banSao(), id, '2026-06-10', { phienBan: v.phienBan })));
    expect(ket.map((r) => r.status).sort()).toEqual([200, 409, 409, 409, 409]);
    const d = (await dongViec(tk.donViId!, id))!;
    expect([d.trangThai, d.phienBan]).toEqual(['CHO_XAC_NHAN', v.phienBan + 1]);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'viec.gui', doiTuong: `viec:${d.id}` } })).toBe(1);
  });

  it('Phòng 2: xác nhận và trả lại cùng lúc trên một việc: đúng một thao tác thắng; hai người cùng xác nhận: một dòng nhật ký', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-02']!;
    doi(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-06-10'));
    const ket = await Promise.all([
      xacNhanViec(td.banSao(), cho.id!, { phienBan: cho.phienBan }),
      traLaiViec(td.banSao(), cho.id!, cho.phienBan),
      xacNhanViec(td.banSao(), cho.id!, { phienBan: cho.phienBan }),
    ]);
    expect(ket.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    const d = (await dongViec(tk.donViId!, id))!;
    expect(d.phienBan).toBe(cho.phienBan + 1);
    expect(['HOAN_THANH', 'DANG_LAM']).toContain(d.trangThai);
    expect(await bo.db.nhatKy.count({ where: { doiTuong: `viec:${d.id}`, hanhDong: { in: ['viec.xac_nhan', 'viec.tra_lai'] } } })).toBe(1);
    // Phiên bản cũ ở phía Phòng 2 cũng bị từ chối đúng câu.
    expect(loi(await huyXacNhanViec(td, cho.id!, cho.phienBan))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
  });
});

describe('Gửi Phòng 2 xác nhận (mục 17.3.3)', () => {
  it('đề nghị hoàn thành: bắt buộc ngày xong thực tế có thật, không sau hôm nay; xong sau hạn thì bắt buộc lý do chậm', async () => {
    const { k } = await donViMoi();
    const id = nv['CHUNG-02']!;
    doi(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
    datNgay('2026-07-10');
    // Ngày mai, ngày không có thật.
    let res = await guiHoanThanh(k, id, '2026-07-11');
    expect([res.status, cauTruong(res, 'ngayXongThucTe')]).toEqual([400, 'Ngày xong thực tế không được sau hôm nay.']);
    for (const ngay of ['2026-06-31', '2026-02-29', '29/06/2026', '']) {
      res = await guiHoanThanh(k, id, ngay);
      expect(res.status, ngay).toBe(400);
      expect(truongLoi(res), ngay).toContain('ngayXongThucTe');
    }
    // Xong 01/07 (sau hạn 30/06) mà không có lý do.
    res = await guiHoanThanh(k, id, '2026-07-01');
    expect([res.status, truongLoi(res), cauTruong(res, 'lyDoCham')]).toEqual([400, ['lyDoCham'], 'Việc xong sau thời hạn: ghi lý do chậm.']);
    // Xong đúng ngày hạn: không cần lý do dù gửi sau hạn.
    const v = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-06-30'));
    expect([v.trangThai, v.deNghi, v.tinhTrang, v.ngayXongThucTe, v.duocSua, v.thieuMinhChung]).toEqual(['CHO_XAC_NHAN', 'HOAN_THANH', 'CHO_XAC_NHAN', '2026-06-30', false, false]);
    expect(v.guiLuc).toMatch(/^2026-07-10T/);
  });

  it('CHUNG-01 chỉ có số, ngày mà không có bản PDF: KHÔNG gửi được, đúng câu của kiến trúc; số, ngày đã nhập vẫn còn; việc vẫn "Thiếu bản kế hoạch"', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-01']!;
    // Chưa có minh chứng nào cũng không gửi được.
    expect(loi(await guiHoanThanh(k, id, '2026-06-10', { phienBan: 0 }))).toEqual([409, 'INVALID_STATE', CAU_THIEU_PDF]);
    expect(await dongViec(tk.donViId!, id)).toBeNull();
    const coSo = doi<ViecChiTiet>(await themVanBan(k, id, { soVanBan: '15/KH-MAU', ngayVanBan: '2026-06-10', trichYeu: 'Kế hoạch thực hiện (mẫu)' }), 201);
    doi(await themVanBan(k, id, { soVanBan: '16/CTr-MAU', ngayVanBan: '2026-06-11' }), 201);
    const truoc = await dongViec(tk.donViId!, id);
    for (const ngay of ['2026-06-10', '2026-06-15']) {
      expect(loi(await guiHoanThanh(k, id, ngay))).toEqual([409, 'INVALID_STATE', CAU_THIEU_PDF]);
    }
    // Qua hạn rồi cũng vẫn không gửi được, kể cả khi ghi đủ lý do chậm.
    datNgay('2026-08-01');
    expect(loi(await guiHoanThanh(k, id, '2026-07-20', { lyDoCham: 'Lý do mẫu' }))).toEqual([409, 'INVALID_STATE', CAU_THIEU_PDF]);
    datNgay('2026-06-15');
    const sau = await dongViec(tk.donViId!, id);
    expect(sau).toEqual(truoc);
    const v = await layViec(k, id);
    expect([v.tinhTrang, v.trangThai, v.deNghi, v.soMinhChung]).toEqual(['THIEU_BAN_KE_HOACH', 'DANG_LAM', null, 2]);
    expect(v.minhChung.map((m) => [m.loai, m.soVanBan, m.ngayVanBan, m.tep])).toEqual([
      ['VAN_BAN', '15/KH-MAU', '2026-06-10', null],
      ['VAN_BAN', '16/CTr-MAU', '2026-06-11', null],
    ]);
    expect(coSo.minhChung[0]!.trichYeu).toBe('Kế hoạch thực hiện (mẫu)');
    // Không vào hàng chờ của Phòng 2, không có dòng nhật ký gửi.
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'viec.gui', doiTuong: `viec:${sau!.id}` } })).toBe(0);
    // Không tính là hoàn thành ở bất kỳ đâu: Phòng 2 không xác nhận được việc chưa gửi.
    expect(loi(await xacNhanViec(td, sau!.id, { phienBan: sau!.phienBan }))).toEqual([409, 'INVALID_STATE', 'Việc này không ở trạng thái chờ xác nhận.']);
    expect(loi(await xacNhanViec(td, sau!.id, { phienBan: sau!.phienBan, daNhanBanMat: true }))).toEqual([409, 'INVALID_STATE', 'Việc này không ở trạng thái chờ xác nhận.']);
    expect((await dongViec(tk.donViId!, id))!.trangThai).toBe('DANG_LAM');
  });

  it('CHUNG-01 có bản PDF (tệp riêng, hoặc tệp gắn vào văn bản) thì gửi được; Phòng 2 xác nhận thì mới là hoàn thành', async () => {
    for (const cach of ['tep-rieng', 'gan-vao-van-ban'] as const) {
      const { k } = await donViMoi();
      const id = nv['CHUNG-01']!;
      const coSo = doi<ViecChiTiet>(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
      if (cach === 'tep-rieng') doi(await taiTep(k, id, pdfMau(cach)), 201);
      else doi(await ganTep(k, coSo.minhChung[0]!.id, pdfMau(cach)));
      expect((await layViec(k, id)).tinhTrang).toBe('CON_HAN');
      const cho = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-06-12'));
      expect([cho.tinhTrang, cho.deNghi]).toEqual(['CHO_XAC_NHAN', 'HOAN_THANH']);
      // Đang chờ: CHƯA là hoàn thành.
      expect(cho.trangThai).not.toBe('HOAN_THANH');
      const xong = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan }));
      expect([xong.tinhTrang, xong.trangThai, xong.daNhanBanMat]).toEqual(['HOAN_THANH_DUNG_HAN', 'HOAN_THANH', false]);
    }
  });

  it('việc khác (không phải CHUNG-01): không có minh chứng vẫn gửi được, kèm dấu thieuMinhChung cho Phòng 2', async () => {
    const { k } = await donViMoi();
    const v = doi<ViecChiTiet>(await guiHoanThanh(k, nv['CHUNG-02']!, '2026-06-10', { phienBan: 0 }));
    expect([v.tinhTrang, v.deNghi, v.thieuMinhChung, v.soMinhChung]).toEqual(['CHO_XAC_NHAN', 'HOAN_THANH', true, 0]);
  });

  it('đề nghị "Không phát sinh": bắt buộc lý do 1 đến 1.000 ký tự; gửi xong là chờ xác nhận, chưa phải "Không phát sinh"', async () => {
    const { k } = await donViMoi();
    const id = nv['CHUNG-05']!;
    for (const lyDo of ['', '   ', '\n\n']) {
      const res = await guiKhongPhatSinh(k, id, lyDo, 0);
      expect([res.status, cauTruong(res, 'lyDoKhongPhatSinh')], JSON.stringify(lyDo)).toEqual([400, 'Ghi lý do không phát sinh.']);
    }
    expect((await guiKhongPhatSinh(k, id, 'x'.repeat(1001), 0)).status).toBe(400);
    const v = doi<ViecChiTiet>(await guiKhongPhatSinh(k, id, 'Đơn vị không ban hành văn bản quy phạm (mẫu).', 0));
    expect([v.trangThai, v.deNghi, v.tinhTrang, v.lyDoKhongPhatSinh, v.ngayXongThucTe, v.duocSua]).toEqual([
      'CHO_XAC_NHAN', 'KHONG_PHAT_SINH', 'CHO_XAC_NHAN', 'Đơn vị không ban hành văn bản quy phạm (mẫu).', null, false,
    ]);
  });

  it('thân gửi sai hình dạng → 400: đề nghị lạ, trộn trường của hai loại đề nghị, thừa khóa', async () => {
    const { k, tk } = await donViMoi();
    const url = `/api/viec-cua-toi/${nv['CHUNG-02']}/gui`;
    const xau: Record<string, unknown>[] = [
      { phienBan: 0, deNghi: 'DA_XAC_NHAN' },
      { phienBan: 0, deNghi: 'HOAN_THANH' },
      { phienBan: 0, deNghi: 'HOAN_THANH', ngayXongThucTe: '2026-06-10', lyDoCham: null, lyDoKhongPhatSinh: 'x' },
      { phienBan: 0, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: 'x', ngayXongThucTe: '2026-06-10' },
      { phienBan: 0, deNghi: 'KHONG_PHAT_SINH' },
      { phienBan: 0, deNghi: 'HOAN_THANH', ngayXongThucTe: '2026-06-10', lyDoCham: null, trangThai: 'HOAN_THANH' },
      { phienBan: 0, deNghi: 'HOAN_THANH', ngayXongThucTe: '2026-06-10', lyDoCham: null, xacNhanBoiId: 1 },
      { deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: 'x' },
      { phienBan: 0, deNghi: ['HOAN_THANH'], ngayXongThucTe: '2026-06-10', lyDoCham: null },
    ];
    for (const than of xau) expect((await k.post(url, than)).status, JSON.stringify(than)).toBe(400);
    expect(await dongViec(tk.donViId!, nv['CHUNG-02']!)).toBeNull();
  });

  it('đã gửi (chờ xác nhận) và đã xác nhận: đơn vị chỉ xem, MỌI lệnh ghi đều 409, không có lệnh rút lại', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-02']!;
    const coTep = doi<ViecChiTiet>(await taiTep(k, id), 201);
    const coVanBan = doi<ViecChiTiet>(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
    const vanBanId = coVanBan.minhChung.find((m) => m.loai === 'VAN_BAN')!.id;
    const tepId = coTep.minhChung[0]!.id;
    let cho = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-06-10'));
    const thuHet = async (ten: string): Promise<void> => {
      const truoc = await dongViec(tk.donViId!, id);
      const pb = truoc!.phienBan;
      const soTep = tepTrenDia();
      const ds: Response[] = [
        await luuViec(k, id, { phienBan: pb }),
        await guiHoanThanh(k, id, '2026-06-10', { phienBan: pb }),
        await guiKhongPhatSinh(k, id, 'Lý do mẫu', pb),
        await themVanBan(k, id, { ngayVanBan: '2026-06-10' }),
        await themDauMat(k, id),
        await taiTep(k, id, pdfMau(ten)),
        await ganTep(k, vanBanId, pdfMau(ten)),
        await xoaMinhChung(k, vanBanId),
        await xoaMinhChung(k, tepId),
      ];
      for (const [i, res] of ds.entries()) expect(loi(res), `${ten}, lệnh ${i}`).toEqual([409, 'INVALID_STATE', CAU_KHONG_SUA]);
      expect(await dongViec(tk.donViId!, id)).toEqual(truoc);
      expect(await bo.db.minhChung.count({ where: { viecDonViId: truoc!.id } })).toBe(2);
      // Tệp bị từ chối không nằm lại trên đĩa, kể cả tệp tạm.
      expect(tepTrenDia()).toEqual(soTep);
    };
    await thuHet('chờ xác nhận');
    cho = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan }));
    await thuHet('đã hoàn thành');
    // Không có đường "rút lại": các biến thể đường dẫn đều không tồn tại.
    for (const duoi of ['rut-lai', 'huy', 'huy-gui', 'xac-nhan', 'tra-lai', 'huy-xac-nhan']) {
      expect((await k.post(`/api/viec-cua-toi/${id}/${duoi}`, { phienBan: cho.phienBan })).status, duoi).toBe(404);
    }
    expect((await k.goi('DELETE', `/api/viec-cua-toi/${id}`)).status).toBe(404);
  });
});

describe('Minh chứng (mục 17.3.4)', () => {
  it('thêm minh chứng đầu tiên khi chưa khai → tạo bản ghi "Đang làm"; mỗi lần thêm, xóa tăng phienBan', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-03']!;
    let v = doi<ViecChiTiet>(await themVanBan(k, id, { soVanBan: '  20 /  QĐ-MAU ', ngayVanBan: '2026-06-15', trichYeu: '  Quy chế chi tiêu\n\n\n(mẫu)  ' }), 201);
    expect([v.trangThai, v.phienBan, v.soMinhChung, v.tinhTrang]).toEqual(['DANG_LAM', 1, 1, 'CON_HAN']);
    // Số văn bản là một dòng, gộp khoảng trắng; trích yếu được chuẩn hóa.
    expect([v.minhChung[0]!.soVanBan, v.minhChung[0]!.loai, v.minhChung[0]!.tep]).toEqual(['20 / QĐ-MAU', 'VAN_BAN', null]);
    expect(v.minhChung[0]!.trichYeu).toMatch(/^Quy chế chi tiêu\n+\(mẫu\)$/);
    v = doi<ViecChiTiet>(await themDauMat(k, id), 201);
    expect([v.phienBan, v.soMinhChung]).toEqual([2, 2]);
    v = doi<ViecChiTiet>(await taiTep(k, id), 201);
    expect([v.phienBan, v.soMinhChung, v.minhChung.map((m) => m.loai)]).toEqual([3, 3, ['VAN_BAN', 'VAN_BAN_MAT', 'TEP']]);
    v = doi<ViecChiTiet>(await xoaMinhChung(k, v.minhChung[1]!.id));
    expect([v.phienBan, v.soMinhChung]).toEqual([4, 2]);
    // Trạng thái đơn vị đã chọn không bị minh chứng đổi lại.
    doi(await luuViec(k, id, { trangThai: 'CHUA_LAM' }));
    v = doi<ViecChiTiet>(await themDauMat(k, id), 201);
    expect([v.trangThai, v.phienBan]).toEqual(['CHUA_LAM', 6]);
    expect((await dongViec(tk.donViId!, id))!.phienBan).toBe(6);
  });

  it('văn bản: số văn bản 1 đến 50 ký tự; ngày văn bản có thật, không sau hôm nay; trích yếu tối đa 300; trích yếu để trống được', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-03']!;
    const thu = async (vb: { soVanBan?: string; ngayVanBan?: string; trichYeu?: string | null }) => themVanBan(k, id, vb);
    let res = await thu({ soVanBan: '   ' });
    expect([res.status, cauTruong(res, 'soVanBan')]).toEqual([400, 'Ghi số văn bản.']);
    res = await thu({ soVanBan: 'x'.repeat(51) });
    expect([res.status, cauTruong(res, 'soVanBan')]).toEqual([400, 'Chỉ viết tối đa 50 ký tự.']);
    res = await thu({ ngayVanBan: '2026-06-16' });
    expect([res.status, cauTruong(res, 'ngayVanBan')]).toEqual([400, 'Ngày văn bản không được sau hôm nay.']);
    for (const ngay of ['2026-02-30', '2026-04-31', '16/06/2026', '2026-6-1', '']) {
      res = await thu({ ngayVanBan: ngay });
      expect([res.status, cauTruong(res, 'ngayVanBan')], ngay).toEqual([400, CAU_NGAY_SAI]);
    }
    res = await thu({ trichYeu: 'x'.repeat(301) });
    expect([res.status, cauTruong(res, 'trichYeu')]).toEqual([400, 'Chỉ viết tối đa 300 ký tự.']);
    // Sai nhiều trường: báo đủ từng trường.
    res = await thu({ soVanBan: '', ngayVanBan: '2027-01-01', trichYeu: 'x'.repeat(400) });
    expect(truongLoi(res)).toEqual(['ngayVanBan', 'soVanBan', 'trichYeu']);
    expect(await dongViec(tk.donViId!, id)).toBeNull();
    // Biên: 50 ký tự, 300 ký tự, ngày hôm nay, trích yếu trống.
    let v = doi<ViecChiTiet>(await thu({ soVanBan: 'x'.repeat(50), ngayVanBan: '2026-06-15', trichYeu: 'y'.repeat(300) }), 201);
    v = doi<ViecChiTiet>(await thu({ soVanBan: '01/BC-MAU', ngayVanBan: '2026-01-01', trichYeu: null }), 201);
    v = doi<ViecChiTiet>(await thu({ soVanBan: '02/BC-MAU', ngayVanBan: '2000-01-01', trichYeu: '   ' }), 201);
    expect(v.minhChung.map((m) => m.trichYeu?.length ?? null)).toEqual([300, null, null]);
    // Thân sai hình dạng.
    for (const than of [
      { loai: 'TEP' },
      { loai: 'VAN_BAN' },
      { loai: 'VAN_BAN_MAT', soVanBan: '01' },
      { loai: 'VAN_BAN_MAT', trichYeu: 'nội dung' },
      { loai: 'VAN_BAN', soVanBan: '01', ngayVanBan: '2026-06-01', trichYeu: null, tepId: 1 },
      { loai: 'VAN_BAN', soVanBan: '01', ngayVanBan: '2026-06-01', trichYeu: null, viecDonViId: 1 },
      {},
    ]) {
      expect((await k.post(`/api/viec-cua-toi/${id}/minh-chung`, than)).status, JSON.stringify(than)).toBe(400);
    }
  });

  it('tối đa 10 minh chứng cho một việc; cái thứ 11 (văn bản, dấu mật hay tệp) bị từ chối và tệp không nằm lại trên đĩa', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-03']!;
    for (let i = 0; i < 9; i++) doi(await themVanBan(k, id, { soVanBan: `${i + 1}/BC-MAU`, ngayVanBan: '2026-06-10' }), 201);
    doi(await taiTep(k, id, pdfMau('thu-10')), 201);
    const soTep = tepTrenDia();
    const CAU = 'Mỗi việc chỉ ghi tối đa 10 minh chứng.';
    expect(loi(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }))).toEqual([409, 'INVALID_STATE', CAU]);
    expect(loi(await themDauMat(k, id))).toEqual([409, 'INVALID_STATE', CAU]);
    expect(loi(await taiTep(k, id, pdfMau('thu-11')))).toEqual([409, 'INVALID_STATE', CAU]);
    const d = (await dongViec(tk.donViId!, id))!;
    expect(await bo.db.minhChung.count({ where: { viecDonViId: d.id } })).toBe(10);
    expect(tepTrenDia()).toEqual(soTep);
    // Xóa một cái thì thêm lại được.
    const v = await layViec(k, id);
    doi(await xoaMinhChung(k, v.minhChung[0]!.id));
    doi(await themDauMat(k, id), 201);
    // Mỗi việc tối đa MỘT dấu gửi theo đường văn bản mật.
    doi(await xoaMinhChung(k, (await layViec(k, id)).minhChung[0]!.id));
    expect(loi(await themDauMat(k, id))).toEqual([409, 'INVALID_STATE', "Việc này đã có dấu 'Gửi theo đường văn bản mật'."]);
  });

  it('dấu "gửi theo đường văn bản mật" KHÔNG có ô số, ngày, trích yếu, tệp (đặc tả mục 12); không gắn được tệp vào dấu mật hay vào minh chứng đã có tệp', async () => {
    const { k } = await donViMoi();
    const id = nv['CHUNG-03']!;
    let v = doi<ViecChiTiet>(await themDauMat(k, id), 201);
    const mat = v.minhChung[0]!;
    expect({ ...mat, id: 0, taoLuc: '' }).toEqual({ id: 0, loai: 'VAN_BAN_MAT', soVanBan: null, ngayVanBan: null, trichYeu: null, tep: null, taoLuc: '' });
    const dong = await bo.db.minhChung.findUniqueOrThrow({ where: { id: mat.id } });
    expect([dong.soVanBan, dong.ngayVanBan, dong.trichYeu, dong.tepId]).toEqual([null, null, null, null]);
    const soTep = tepTrenDia();
    expect(loi(await ganTep(k, mat.id))).toEqual([409, 'INVALID_STATE', 'Chỉ gắn được tệp vào minh chứng là văn bản có số, ngày.']);
    v = doi<ViecChiTiet>(await taiTep(k, id), 201);
    const tep = v.minhChung.find((m) => m.loai === 'TEP')!;
    expect(loi(await ganTep(k, tep.id))).toEqual([409, 'INVALID_STATE', 'Chỉ gắn được tệp vào minh chứng là văn bản có số, ngày.']);
    v = doi<ViecChiTiet>(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
    const vb = v.minhChung.find((m) => m.loai === 'VAN_BAN')!;
    v = doi<ViecChiTiet>(await ganTep(k, vb.id, pdfMau('gan-1'), 'bao-cao.pdf'));
    expect(v.minhChung.find((m) => m.id === vb.id)!.tep).toMatchObject({ tenGoc: 'bao-cao.pdf' });
    expect(loi(await ganTep(k, vb.id, pdfMau('gan-2')))).toEqual([409, 'INVALID_STATE', 'Minh chứng này đã có tệp. Xóa minh chứng rồi thêm lại nếu cần thay tệp.']);
    expect(tepTrenDia()).toHaveLength(soTep.length + 2);
    // Mã minh chứng không có → 404.
    expect(loi(await ganTep(k, 999_999))).toEqual([404, 'NOT_FOUND', 'Không tìm thấy minh chứng này.']);
    expect(loi(await xoaMinhChung(k, 999_999))).toEqual([404, 'NOT_FOUND', 'Không tìm thấy minh chứng này.']);
  });

  it('xóa minh chứng có tệp: dòng minh chứng, dòng tệp và tệp trên đĩa đều mất; tệp của minh chứng khác còn nguyên', async () => {
    const { k } = await donViMoi();
    const id = nv['CHUNG-03']!;
    const truoc = tepTrenDia();
    let v = doi<ViecChiTiet>(await taiTep(k, id, pdfMau('giu')), 201);
    v = doi<ViecChiTiet>(await taiTep(k, id, pdfMau('xoa')), 201);
    const [giu, xoa] = v.minhChung;
    expect(tepTrenDia()).toHaveLength(truoc.length + 2);
    const maLuuXoa = (await bo.db.tep.findUniqueOrThrow({ where: { id: xoa!.tep!.id } })).maLuu;
    v = doi<ViecChiTiet>(await xoaMinhChung(k, xoa!.id));
    expect(v.minhChung.map((m) => m.id)).toEqual([giu!.id]);
    expect(await bo.db.tep.findUnique({ where: { id: xoa!.tep!.id } })).toBeNull();
    expect(tepTrenDia()).toHaveLength(truoc.length + 1);
    expect(existsSync(path.join(bo.env.THU_MUC_TEP, maLuuXoa.slice(0, 2), `${maLuuXoa}.pdf`))).toBe(false);
    expect((await k.get(`/api/tep/${xoa!.tep!.id}`)).status).toBe(404);
    expect((await k.get(`/api/tep/${giu!.tep!.id}`, { nhiPhan: true })).status).toBe(200);
    // Xóa lần nữa: 404, không lỗi máy chủ.
    expect((await xoaMinhChung(k, xoa!.id)).status).toBe(404);
  });
});

describe('VPTU-01: chỉ báo tình trạng, không tải văn bản (đặc tả mục 6.12, 12; kiến trúc 17.3.4)', () => {
  let k: Khach;
  let tk: TaiKhoanThu;
  beforeAll(async () => {
    datNgay('2026-06-15');
    ({ k, tk } = await donViMoi({ mucViecRieng: 'IV.11', loai: 'CO_QUAN_RIENG' }));
  });

  it('không nhận văn bản có số, ngày; không nhận tệp PDF (tệp không nằm lại trên đĩa); chỉ nhận dấu gửi theo đường văn bản mật', async () => {
    const id = nv['VPTU-01']!;
    const CAU = "Việc này chỉ báo tình trạng, không tải văn bản. Dùng dấu 'Gửi theo đường văn bản mật'.";
    const soTep = tepTrenDia();
    expect(loi(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }))).toEqual([409, 'INVALID_STATE', CAU]);
    expect(loi(await taiTep(k, id, pdfMau('vptu')))).toEqual([409, 'INVALID_STATE', CAU]);
    expect(await dongViec(tk.donViId!, id)).toBeNull();
    expect(tepTrenDia()).toEqual(soTep);
    expect(await bo.db.tep.count({ where: { donViId: tk.donViId! } })).toBe(0);
    const v = doi<ViecChiTiet>(await themDauMat(k, id), 201);
    expect(v.minhChung.map((m) => [m.loai, m.soVanBan, m.ngayVanBan, m.trichYeu, m.tep])).toEqual([['VAN_BAN_MAT', null, null, null, null]]);
    expect([v.nhiemVu.chiDanhDauMat, v.nhiemVu.batBuocBanPdf]).toEqual([true, false]);
    // Vẫn không gắn được tệp vào dấu mật, không thêm được văn bản sau khi đã có dấu.
    expect((await ganTep(k, v.minhChung[0]!.id, pdfMau('vptu-2'))).status).toBe(409);
    expect(loi(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }))).toEqual([409, 'INVALID_STATE', CAU]);
    expect(tepTrenDia()).toEqual(soTep);
  });

  it('gửi hoàn thành được; Phòng 2 xác nhận phải đánh dấu "Đã nhận bản theo đường văn bản mật" (17.11 điểm 16)', async () => {
    const id = nv['VPTU-01']!;
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-06-14'));
    expect([cho.tinhTrang, cho.thieuMinhChung]).toEqual(['CHO_XAC_NHAN', false]);
    for (const than of [{ phienBan: cho.phienBan }, { phienBan: cho.phienBan, daNhanBanMat: false }]) {
      const res = await xacNhanViec(td, cho.id!, than);
      expect(loi(res)).toEqual([400, 'VALIDATION_ERROR', CAU_NHAN_BAN_MAT]);
      expect(truongLoi(res)).toEqual(['daNhanBanMat']);
    }
    expect((await dongViec(tk.donViId!, id))!.trangThai).toBe('CHO_XAC_NHAN');
    const xong = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan, daNhanBanMat: true }));
    expect([xong.trangThai, xong.tinhTrang, xong.daNhanBanMat]).toEqual(['HOAN_THANH', 'HOAN_THANH_DUNG_HAN', true]);
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'viec.xac_nhan', doiTuong: `viec:${cho.id}` } });
    expect(nk.chiTiet).toMatchObject({ maViec: 'VPTU-01', daNhanBanMat: true });
    // Hủy xác nhận thì xóa dấu đã nhận bản; xác nhận lại phải đánh dấu lại.
    const huy = doi<ViecChiTiet>(await huyXacNhanViec(td, cho.id!, xong.phienBan));
    expect([huy.trangThai, huy.deNghi, huy.daNhanBanMat, huy.xacNhanLuc]).toEqual(['CHO_XAC_NHAN', 'HOAN_THANH', false, null]);
    expect((await xacNhanViec(td, cho.id!, { phienBan: huy.phienBan })).status).toBe(400);
  });
});

describe('Phòng 2 xác nhận: bảng "Đã nhận bản theo đường văn bản mật" (mục 17.3.5 và 17.11 điểm 16)', () => {
  // [tên, mã việc, các minh chứng, có bắt buộc daNhanBanMat không]
  const BANG: [string, 'CHUNG-01' | 'CHUNG-02', ('MAT' | 'VAN_BAN' | 'TEP')[], boolean][] = [
    ['CHUNG-01: chỉ dấu mật', 'CHUNG-01', ['MAT'], true],
    ['CHUNG-01: văn bản không tệp + dấu mật', 'CHUNG-01', ['VAN_BAN', 'MAT'], true],
    ['CHUNG-01: dấu mật + tệp PDF', 'CHUNG-01', ['MAT', 'TEP'], false],
    ['CHUNG-01: văn bản + tệp PDF', 'CHUNG-01', ['VAN_BAN', 'TEP'], false],
    ['CHUNG-01: chỉ tệp PDF', 'CHUNG-01', ['TEP'], false],
    ['việc thường: chỉ dấu mật', 'CHUNG-02', ['MAT'], true],
    ['việc thường: dấu mật + văn bản', 'CHUNG-02', ['MAT', 'VAN_BAN'], false],
    ['việc thường: chỉ văn bản', 'CHUNG-02', ['VAN_BAN'], false],
    ['việc thường: chỉ tệp PDF', 'CHUNG-02', ['TEP'], false],
    ['việc thường: dấu mật + tệp PDF', 'CHUNG-02', ['MAT', 'TEP'], false],
  ];

  for (const [ten, ma, minhChung, batBuoc] of BANG) {
    it(`${ten} → ${batBuoc ? 'BẮT BUỘC đánh dấu đã nhận bản' : 'không cần đánh dấu'}`, async () => {
      const { k, tk } = await donViMoi();
      const id = nv[ma]!;
      for (const m of minhChung) {
        if (m === 'MAT') doi(await themDauMat(k, id), 201);
        else if (m === 'VAN_BAN') doi(await themVanBan(k, id, { ngayVanBan: '2026-06-10' }), 201);
        else doi(await taiTep(k, id, pdfMau(ten)), 201);
      }
      const cho = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-06-12'));
      const khongDanhDau = await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan });
      if (batBuoc) {
        expect(loi(khongDanhDau)).toEqual([400, 'VALIDATION_ERROR', CAU_NHAN_BAN_MAT]);
        expect((await dongViec(tk.donViId!, id))!.trangThai).toBe('CHO_XAC_NHAN');
        const xong = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan, daNhanBanMat: true }));
        expect([xong.trangThai, xong.daNhanBanMat]).toEqual(['HOAN_THANH', true]);
      } else {
        const xong = doi<ViecChiTiet>(khongDanhDau);
        expect([xong.trangThai, xong.daNhanBanMat]).toEqual(['HOAN_THANH', false]);
        // Gửi thừa cờ khi không cần: không được lưu thành "đã nhận bản".
        const huy = doi<ViecChiTiet>(await huyXacNhanViec(td, cho.id!, xong.phienBan));
        const lai = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: huy.phienBan, daNhanBanMat: true }));
        expect([lai.trangThai, lai.daNhanBanMat]).toEqual(['HOAN_THANH', false]);
      }
    });
  }

  it('đề nghị "Không phát sinh" kèm dấu mật: xác nhận không cần đánh dấu, và kết quả là "Không phát sinh" chứ không phải hoàn thành', async () => {
    const { k } = await donViMoi();
    doi(await themDauMat(k, nv['CHUNG-01']!), 201);
    const cho = doi<ViecChiTiet>(await guiKhongPhatSinh(k, nv['CHUNG-01']!, 'Lý do mẫu'));
    const xong = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan }));
    expect([xong.trangThai, xong.tinhTrang, xong.daNhanBanMat]).toEqual(['KHONG_PHAT_SINH', 'KHONG_PHAT_SINH', false]);
  });
});

describe('Phòng 2: xác nhận, trả lại, hủy xác nhận (mục 17.3.5)', () => {
  it('không xác nhận hoàn thành được khi việc không có minh chứng nào (đặc tả mục 8); phải trả lại', async () => {
    const { k, tk } = await donViMoi();
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, nv['CHUNG-02']!, '2026-06-10', { phienBan: 0 }));
    for (const than of [{ phienBan: cho.phienBan }, { phienBan: cho.phienBan, daNhanBanMat: true }, { phienBan: cho.phienBan, camKetKhacNguoiNhap: true }]) {
      expect(loi(await xacNhanViec(td, cho.id!, than))).toEqual([409, 'INVALID_STATE', CAU_THIEU_MINH_CHUNG]);
    }
    expect((await dongViec(tk.donViId!, nv['CHUNG-02']!))!.trangThai).toBe('CHO_XAC_NHAN');
    const tra = doi<ViecChiTiet>(await traLaiViec(td, cho.id!, cho.phienBan, 'Bổ sung văn bản đã ban hành (mẫu).'));
    expect([tra.trangThai, tra.deNghi, tra.biTraLai]).toEqual(['DANG_LAM', null, true]);
  });

  it('trả lại: bắt buộc ý kiến 1 đến 1.000 ký tự; việc về "Đang làm"; GIỮ ngày xong, lý do chậm, ngày dự kiến, minh chứng; đơn vị thấy ý kiến', async () => {
    const { k, tk } = await donViMoi();
    const id = nv['CHUNG-02']!;
    datNgay('2026-07-05');
    doi(await luuViec(k, id, { lyDoCham: 'Chờ họp (mẫu).', ngayDuKien: '2026-07-10' }));
    doi(await themVanBan(k, id, { soVanBan: '30/BC-MAU', ngayVanBan: '2026-07-04' }), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-07-04', { lyDoCham: 'Chờ họp, xong ngày 04/07 (mẫu).' }));
    for (const yKien of ['', '  \n ', 'x'.repeat(1001)]) {
      const res = await traLaiViec(td, cho.id!, cho.phienBan, yKien);
      expect([res.status, truongLoi(res)], yKien.slice(0, 5)).toEqual([400, ['yKien']]);
    }
    expect(cauLoi(await traLaiViec(td, cho.id!, cho.phienBan, ' '))).toBe('Ghi ý kiến để đơn vị biết cần sửa gì.');
    const tra = doi<ViecChiTiet>(await traLaiViec(td, cho.id!, cho.phienBan, '  Trích yếu chưa khớp văn bản (mẫu).  '));
    expect([tra.trangThai, tra.deNghi, tra.tinhTrang, tra.biTraLai, tra.yKienTraLai, tra.duocSua]).toEqual([
      'DANG_LAM', null, 'QUA_HAN', true, 'Trích yếu chưa khớp văn bản (mẫu).', true,
    ]);
    expect(tra.traLaiLuc).toMatch(/^2026-07-05T/);
    const cuaDonVi = await layViec(k, id);
    expect([cuaDonVi.ngayXongThucTe, cuaDonVi.lyDoCham, cuaDonVi.ngayDuKien, cuaDonVi.soMinhChung, cuaDonVi.yKienTraLai, cuaDonVi.nhomHienThi]).toEqual([
      '2026-07-04', 'Chờ họp, xong ngày 04/07 (mẫu).', '2026-07-10', 1, 'Trích yếu chưa khớp văn bản (mẫu).', 'CAN_XU_LY',
    ]);
    expect((await dongViec(tk.donViId!, id))!.traLaiBoiId).toBe(danCu.thamDinh.id);
    // Đơn vị sửa minh chứng rồi gửi lại được; gửi lại thì ý kiến trả lại được xóa.
    doi(await xoaMinhChung(k, cuaDonVi.minhChung[0]!.id));
    doi(await themVanBan(k, id, { soVanBan: '30a/BC-MAU', ngayVanBan: '2026-07-04', trichYeu: 'Trích yếu đã sửa (mẫu)' }), 201);
    const lai = doi<ViecChiTiet>(await guiHoanThanh(k, id, '2026-07-04', { lyDoCham: 'Chờ họp, xong ngày 04/07 (mẫu).' }));
    expect([lai.trangThai, lai.yKienTraLai, lai.biTraLai, lai.traLaiLuc]).toEqual(['CHO_XAC_NHAN', null, false, null]);
    // Trả lại việc không ở trạng thái chờ → 409.
    const xong = doi<ViecChiTiet>(await xacNhanViec(td, lai.id!, { phienBan: lai.phienBan }));
    expect(loi(await traLaiViec(td, lai.id!, xong.phienBan))).toEqual([409, 'INVALID_STATE', 'Việc này không ở trạng thái chờ xác nhận.']);
    expect(xong.tinhTrang).toBe('HOAN_THANH_CHAM');
  });

  it('hủy xác nhận: bắt buộc lý do; từ "Hoàn thành" hoặc "Không phát sinh" về "Chờ xác nhận", giữ đề nghị; việc chưa xác nhận thì không hủy được', async () => {
    const { k } = await donViMoi();
    doi(await themVanBan(k, nv['CHUNG-02']!, { ngayVanBan: '2026-06-10' }), 201);
    const cho1 = doi<ViecChiTiet>(await guiHoanThanh(k, nv['CHUNG-02']!, '2026-06-10'));
    const cho2 = doi<ViecChiTiet>(await guiKhongPhatSinh(k, nv['CHUNG-05']!, 'Lý do mẫu', 0));
    expect(loi(await huyXacNhanViec(td, cho1.id!, cho1.phienBan))).toEqual([409, 'INVALID_STATE', 'Việc này chưa được xác nhận nên không có gì để hủy.']);
    for (const [cho, trangThai] of [[cho1, 'HOAN_THANH'], [cho2, 'KHONG_PHAT_SINH']] as const) {
      const xong = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan }));
      expect(xong.trangThai).toBe(trangThai);
      expect(xong.xacNhanBoiTen).toBe('Cán bộ Phòng 2 (mẫu)');
      for (const lyDo of ['', '   ']) {
        const res = await huyXacNhanViec(td, cho.id!, xong.phienBan, lyDo);
        expect([res.status, truongLoi(res), cauLoi(res)]).toEqual([400, ['lyDo'], 'Ghi lý do hủy xác nhận.']);
      }
      const huy = doi<ViecChiTiet>(await huyXacNhanViec(td, cho.id!, xong.phienBan, 'Xác nhận nhầm đơn vị (mẫu).'));
      expect([huy.trangThai, huy.deNghi, huy.xacNhanLuc, huy.xacNhanBoiTen, huy.tinhTrang]).toEqual(['CHO_XAC_NHAN', cho.deNghi, null, null, 'CHO_XAC_NHAN']);
      // Sau khi hủy, đơn vị vẫn chỉ xem (đang chờ xác nhận); Phòng 2 trả lại hoặc xác nhận lại được.
      expect((await luuViec(k, cho.nhiemVu.id, { phienBan: huy.phienBan })).status).toBe(409);
      doi(await xacNhanViec(td, cho.id!, { phienBan: huy.phienBan }));
    }
  });

  it('thân của ba lệnh sai hình dạng → 400; mã việc không có → 404; không có lệnh nào cho Phòng 2 sửa nội dung đơn vị đã khai (đặc tả 3.1)', async () => {
    const { k, tk } = await donViMoi();
    doi(await themVanBan(k, nv['CHUNG-02']!, { ngayVanBan: '2026-06-10' }), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, nv['CHUNG-02']!, '2026-06-10'));
    const goc = `/api/tham-dinh/viec/${cho.id}`;
    const xau: [string, Record<string, unknown>][] = [
      ['xac-nhan', {}],
      ['xac-nhan', { phienBan: cho.phienBan, daNhanBanMat: 'true' }],
      ['xac-nhan', { phienBan: cho.phienBan, camKetKhacNguoiNhap: 1 }],
      ['xac-nhan', { phienBan: cho.phienBan, trangThai: 'HOAN_THANH' }],
      ['xac-nhan', { phienBan: cho.phienBan, ngayXongThucTe: '2026-01-01' }],
      ['xac-nhan', { phienBan: cho.phienBan, xacNhanBoiId: danCu.lanhDao.id }],
      ['tra-lai', { phienBan: cho.phienBan }],
      ['tra-lai', { phienBan: cho.phienBan, yKien: 'x', lyDo: 'y' }],
      ['tra-lai', { phienBan: cho.phienBan, yKien: ['x'] }],
      ['huy-xac-nhan', { phienBan: cho.phienBan }],
      ['huy-xac-nhan', { yKien: 'x', phienBan: cho.phienBan }],
    ];
    for (const [lenh, than] of xau) expect((await td.post(`${goc}/${lenh}`, than)).status, `${lenh} ${JSON.stringify(than)}`).toBe(400);
    for (const id of ['999999', '0', '-1', '1.5', 'abc', '1e3', ' 1', '0x1', `${cho.id} OR 1=1`]) {
      const res = await td.post(`/api/tham-dinh/viec/${encodeURIComponent(id)}/xac-nhan`, { phienBan: 1 });
      expect([400, 404], id).toContain(res.status);
    }
    // Phòng 2 không có đường nào để ghi vào việc, minh chứng của đơn vị.
    const than = { phienBan: cho.phienBan, trangThai: 'DANG_LAM', lyDoCham: 'sửa hộ', ngayDuKien: null };
    for (const [pt, url] of [
      ['PUT', `/api/don-vi/${tk.donViId}/viec/${nv['CHUNG-02']}`],
      ['POST', `/api/don-vi/${tk.donViId}/viec/${nv['CHUNG-02']}`],
      ['PATCH', `/api/don-vi/${tk.donViId}/viec/${nv['CHUNG-02']}`],
      ['DELETE', `/api/don-vi/${tk.donViId}/viec/${nv['CHUNG-02']}`],
      ['PUT', goc],
      ['PATCH', goc],
      ['DELETE', goc],
      ['POST', `${goc}/minh-chung`],
    ] as const) {
      expect((await td.goi(pt, url, { body: than })).status, `${pt} ${url}`).toBe(404);
    }
    expect((await td.goi('PUT', `/api/viec-cua-toi/${nv['CHUNG-02']}`, { body: than })).status).toBe(403);
    expect((await td.goi('DELETE', `/api/minh-chung/${cho.minhChung[0]!.id}`)).status).toBe(403);
    expect((await dongViec(tk.donViId!, nv['CHUNG-02']!))!.phienBan).toBe(cho.phienBan);
  });

  it('tên người xác nhận chỉ người của Ban thấy; đơn vị luôn nhận null; không trường nào lộ mã tài khoản', async () => {
    const { k, tk } = await donViMoi();
    doi(await themVanBan(k, nv['CHUNG-02']!, { ngayVanBan: '2026-06-10' }), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, nv['CHUNG-02']!, '2026-06-10'));
    doi(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan }));
    const cuaDonVi = await k.get(`/api/viec-cua-toi/${nv['CHUNG-02']}`);
    expect(doi<ViecChiTiet>(cuaDonVi).xacNhanBoiTen).toBeNull();
    expect(doi<ViecChiTiet>(cuaDonVi).trangThai).toBe('HOAN_THANH');
    for (const nguoi of [td, ld]) {
      const res = await nguoi.get(`/api/don-vi/${tk.donViId}/viec/${nv['CHUNG-02']}`);
      expect(doi<ViecChiTiet>(res).xacNhanBoiTen).toBe('Cán bộ Phòng 2 (mẫu)');
      expect(res.text).not.toMatch(/BoiId|taiKhoanId|matKhau|tenDangNhap/);
    }
    expect(cuaDonVi.text).not.toMatch(/BoiId|taiKhoanId|matKhau|tenDangNhap|Cán bộ Phòng 2/);
    // Danh sách việc của đơn vị cũng không lộ.
    expect((await k.get('/api/viec-cua-toi')).text).not.toMatch(/BoiId|taiKhoanId|Cán bộ Phòng 2/);
  });
});

describe('Quy tắc hai người cho đơn vị của chính Ban Nội chính (mục 17.3.9; đặc tả 3.1)', () => {
  let ban: Khach;
  let tkBan: TaiKhoanThu;
  beforeAll(async () => {
    datNgay('2026-06-15');
    ({ k: ban, tk: tkBan } = await donViMoi({ mucViecRieng: 'IV.7,IV.1', loai: 'CO_QUAN_RIENG' }));
  });

  it('đơn vị của Ban được đánh dấu laDonViCuaBan ở mọi nơi Phòng 2 nhìn thấy', async () => {
    const v = await layViec(ban, nv['BNC-01']!);
    expect(v.laDonViCuaBan).toBe(true);
    doi(await themVanBan(ban, nv['BNC-01']!, { ngayVanBan: '2026-06-10' }), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(ban, nv['BNC-01']!, '2026-06-10'));
    const hang = await td.get('/api/tham-dinh/viec?pageSize=100');
    const dong = (hang.body.data as { donVi: { id: number; laDonViCuaBan: boolean }; viec: { id: number } }[]).find((d) => d.viec.id === cho.id)!;
    expect(dong.donVi).toMatchObject({ id: tkBan.donViId, laDonViCuaBan: true });
    const khac = (hang.body.data as { donVi: { id: number; laDonViCuaBan: boolean } }[]).filter((d) => d.donVi.id !== tkBan.donViId);
    expect(khac.every((d) => d.donVi.laDonViCuaBan === false)).toBe(true);
  });

  it('xác nhận việc của đơn vị của Ban: thiếu cam kết "không phải người đã nhập" → 400 đúng câu; có cam kết thì được, nhật ký ghi camKetKhacNguoiNhap', async () => {
    const d = (await dongViec(tkBan.donViId!, nv['BNC-01']!))!;
    for (const than of [{ phienBan: d.phienBan }, { phienBan: d.phienBan, camKetKhacNguoiNhap: false }, { phienBan: d.phienBan, daNhanBanMat: true }]) {
      const res = await xacNhanViec(td, d.id, than);
      expect(loi(res)).toEqual([400, 'VALIDATION_ERROR', CAU_HAI_NGUOI]);
      expect(truongLoi(res)).toEqual(['camKetKhacNguoiNhap']);
    }
    expect((await dongViec(tkBan.donViId!, nv['BNC-01']!))!.trangThai).toBe('CHO_XAC_NHAN');
    const xong = doi<ViecChiTiet>(await xacNhanViec(td, d.id, { phienBan: d.phienBan, camKetKhacNguoiNhap: true }));
    expect([xong.trangThai, xong.laDonViCuaBan]).toEqual(['HOAN_THANH', true]);
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'viec.xac_nhan', doiTuong: `viec:${d.id}` } });
    expect(nk.chiTiet).toMatchObject({ maViec: 'BNC-01', camKetKhacNguoiNhap: true });
    expect(nk.tenDangNhap).toBe(danCu.thamDinh.tenDangNhap);
  });

  it('áp cho MỌI việc của đơn vị của Ban (việc chung, việc Ban Chỉ đạo nhập thay, việc của Ban), kể cả đề nghị "không phát sinh"; cộng dồn với dấu đã nhận bản mật', async () => {
    for (const ma of ['CHUNG-02', 'BCD-04', 'BNC-02']) {
      const cho = doi<ViecChiTiet>(await guiKhongPhatSinh(ban, nv[ma]!, 'Lý do mẫu', 0));
      expect(loi(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan })), ma).toEqual([400, 'VALIDATION_ERROR', CAU_HAI_NGUOI]);
      doi(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan, camKetKhacNguoiNhap: true }));
    }
    // CHUNG-01 của Ban, chỉ dấu mật: phải có CẢ HAI dấu.
    doi(await themDauMat(ban, nv['CHUNG-01']!), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(ban, nv['CHUNG-01']!, '2026-06-10'));
    expect(cauLoi(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan, camKetKhacNguoiNhap: true }))).toBe(CAU_NHAN_BAN_MAT);
    expect(cauLoi(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan, daNhanBanMat: true }))).toBe(CAU_HAI_NGUOI);
    const xong = doi<ViecChiTiet>(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan, daNhanBanMat: true, camKetKhacNguoiNhap: true }));
    expect([xong.trangThai, xong.daNhanBanMat]).toEqual(['HOAN_THANH', true]);
  });

  it('đơn vị KHÔNG phải của Ban: không cần cam kết, và gửi thừa cam kết thì nhật ký không ghi cờ đó', async () => {
    const { k } = await donViMoi({ mucViecRieng: 'IV.8', loai: 'CO_QUAN_RIENG' });
    doi(await themVanBan(k, nv['BTC-01']!, { ngayVanBan: '2026-06-10' }), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, nv['BTC-01']!, '2026-06-10'));
    expect(cho.laDonViCuaBan).toBe(false);
    doi(await xacNhanViec(td, cho.id!, { phienBan: cho.phienBan, camKetKhacNguoiNhap: true }));
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'viec.xac_nhan', doiTuong: `viec:${cho.id}` } });
    expect(Object.keys(nk.chiTiet as object).sort()).toEqual(['deNghi', 'maDonVi', 'maViec', 'tenDonVi']);
  });
});

describe('Hàng chờ của Phòng 2 (mục 17.5)', () => {
  it('chỉ gồm việc đang chờ xác nhận, gửi trước đứng trước; số đếm khớp danh sách; lọc theo loại đơn vị và tên; phân trang', async () => {
    const rieng = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
    try {
      datNgay('2026-06-15');
      const dc = await dungDanCu(rieng);
      await khoiTaoDanhMuc(rieng);
      const p2 = await vao(rieng.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
      const id2 = await idNhiemVu(rieng.db, 'CHUNG-02');
      const id5 = await idNhiemVu(rieng.db, 'CHUNG-05');
      expect(doi(await p2.get('/api/tham-dinh/dem'))).toEqual({ viec: 0, soLieuNen: 0, baoCaoQuy: 0 });
      const ten = ['Xã Mẫu hàng chờ 1', 'Sở Mẫu hàng chờ 2', 'Xã Mẫu hàng chờ 3'];
      const khach: Khach[] = [];
      for (const [i, t] of ten.entries()) {
        const tk = await taoDonViCoTaiKhoan(rieng.db, t, `dux_hc${i}`, { loai: t.startsWith('Sở') ? 'SO_NGANH' : 'XA_PHUONG' });
        khach.push(await vao(rieng.app, tk.tenDangNhap, tk.matKhau));
      }
      // Gửi theo thứ tự 3, 1, 2, mỗi lần cách nhau một ngày.
      for (const [ngay, i] of [['2026-06-16', 2], ['2026-06-17', 0], ['2026-06-18', 1]] as const) {
        datNgay(ngay);
        doi(await guiKhongPhatSinh(khach[i]!, id2, 'Lý do mẫu', 0));
      }
      // Việc đang làm (chưa gửi) không vào hàng chờ.
      doi(await luuViec(khach[0]!, id5, { trangThai: 'DANG_LAM' }));
      const hang = await p2.get('/api/tham-dinh/viec');
      expect(hang.status).toBe(200);
      const dong = hang.body.data as { donVi: { ten: string }; viec: { tinhTrang: string; nhiemVu: { ma: string } } }[];
      expect(dong.map((d) => d.donVi.ten)).toEqual([ten[2], ten[0], ten[1]]);
      expect(dong.every((d) => d.viec.tinhTrang === 'CHO_XAC_NHAN' && d.viec.nhiemVu.ma === 'CHUNG-02')).toBe(true);
      expect(hang.body.meta).toMatchObject({ total: 3 });
      expect(doi(await p2.get('/api/tham-dinh/dem'))).toEqual({ viec: 3, soLieuNen: 0, baoCaoQuy: 0 });
      // Lọc.
      const so = await p2.get('/api/tham-dinh/viec?loai=SO_NGANH');
      expect((so.body.data as { donVi: { ten: string } }[]).map((d) => d.donVi.ten)).toEqual([ten[1]]);
      const tim = await p2.get(`/api/tham-dinh/viec?tuKhoa=${encodeURIComponent('hang cho 3')}`);
      expect((tim.body.data as { donVi: { ten: string } }[]).map((d) => d.donVi.ten)).toEqual([ten[2]]);
      const trang2 = await p2.get('/api/tham-dinh/viec?page=2&pageSize=2');
      expect((trang2.body.data as { donVi: { ten: string } }[]).map((d) => d.donVi.ten)).toEqual([ten[1]]);
      // Tham số lạ hoặc sai → 400, không lỗi máy chủ.
      for (const q of ['loai=KHAC', 'page=0', 'pageSize=100000', 'sapXep=ten', "tuKhoa=' OR 1=1 --&x=1", 'loai[]=XA_PHUONG']) {
        expect((await p2.get(`/api/tham-dinh/viec?${q}`)).status, q).toBe(400);
      }
      // Chuỗi tìm có ký tự đặc biệt của SQL, LIKE: coi như chữ thường, không lỗi, không trả thừa.
      for (const tu of ["' OR '1'='1", '%', '_', '\\', '"; DROP TABLE nhiem_vu_don_vi; --']) {
        const res = await p2.get(`/api/tham-dinh/viec?tuKhoa=${encodeURIComponent(tu)}`);
        expect([res.status, (res.body.data as unknown[]).length], tu).toEqual([200, 0]);
      }
      expect(await rieng.db.viecDonVi.count()).toBe(4);
      // Xác nhận một việc: ra khỏi hàng chờ.
      const dau = (hang.body.data as { viec: { id: number; phienBan: number } }[])[0]!.viec;
      doi(await xacNhanViec(p2, dau.id, { phienBan: dau.phienBan }));
      expect(doi(await p2.get('/api/tham-dinh/dem'))).toEqual({ viec: 2, soLieuNen: 0, baoCaoQuy: 0 });
      // Lãnh đạo xem được hàng chờ nhưng không thao tác được.
      const lanhDao = await vao(rieng.app, dc.lanhDao.tenDangNhap, dc.lanhDao.matKhau);
      expect((await lanhDao.get('/api/tham-dinh/viec')).body.meta.total).toBe(2);
      const con = (await lanhDao.get('/api/tham-dinh/viec')).body.data[0].viec as { id: number; phienBan: number };
      expect((await xacNhanViec(lanhDao, con.id, { phienBan: con.phienBan })).status).toBe(403);
      expect((await traLaiViec(lanhDao, con.id, con.phienBan)).status).toBe(403);
    } finally {
      await rieng.dong();
    }
  });
});
