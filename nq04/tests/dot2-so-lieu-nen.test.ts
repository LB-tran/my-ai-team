// Đợt 2: số liệu nền của đơn vị (ARCHITECTURE.md mục 17.3.6, 17.3.9; đặc tả mục 4, 5, 8, 14, 15).
// Điều phải giữ: ô trống ("chưa có số liệu") khác số 0; chỉ gửi được khi đủ điều kiện; Phòng 2 không sửa hộ.
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { SoLieuNen, ViecChiTiet } from '@/core/kieu';
import {
  datNgay,
  doi,
  guiHoanThanh,
  guiKhongPhatSinh,
  guiSoLieuNen,
  idNhiemVu,
  khaiPhan2KhongCo,
  khoiTaoDanhMuc,
  laySoLieuNen,
  luuSoLieuNen,
  luuViec,
  MA_THIEU_PHAN_2,
  THIEU_DU_AN,
  THIEU_PHAN_2,
  themDauMat,
  themVanBan,
  veDongHoThat,
} from './helpers/dot-2';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu, TaiKhoanThu } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CAU_DA_DOI = 'Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại.';
const CAU_DA_GUI = 'Số liệu nền đã gửi nên không sửa được. Cần sửa thì đề nghị Phòng 2 trả lại.';
const CAU_HAI_NGUOI = 'Báo cáo của chính Ban Nội chính: người nhập và người xác nhận phải là hai cán bộ khác nhau.';
const CAU_THIEU_TIEN = 'Chưa nhập số tiền còn phải thu hồi. Không còn khoản nào thì nhập 0.';
const CAU_THIEU_DON = 'Chưa nhập số đơn còn tồn. Không còn đơn nào thì nhập 0.';
/** Việc có hạn trong năm 2026 của xã, phường, sở, ngành (đặc tả mục 6.1). */
const VIEC_2026_CHUNG = ['CHUNG-01', 'CHUNG-02', 'CHUNG-03', 'CHUNG-05'];

const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];
const thieuCua = (res: Response): { ma: string; thongBao: string }[] =>
  (res.body as { error?: { details?: { thieu?: { ma: string; thongBao: string }[] } } }).error?.details?.thieu ?? [];
const truongLoi = (res: Response): string[] =>
  ((res.body as { error?: { details?: { path: string }[] } }).error?.details ?? []).map((d) => d.path).sort();

let bo: BoThu;
let danCu: DanCu;
let td: Khach;
let ld: Khach;
let qt: Khach;
let nv: Record<string, number>;
let soDonVi = 0;

async function donViMoi(
  them: { mucViecRieng?: string; loai?: 'XA_PHUONG' | 'SO_NGANH' | 'CO_QUAN_RIENG' } = {},
): Promise<{ k: Khach; tk: TaiKhoanThu & { tenDonVi: string } }> {
  const n = ++soDonVi;
  const tk = await taoDonViCoTaiKhoan(bo.db, `${them.mucViecRieng ? 'Cơ quan' : 'Xã'} Mẫu nền ${n}`, `dux_nen${n}`, them);
  return { k: await vao(bo.app, tk.tenDangNhap, tk.matKhau), tk };
}

/** Khai "Đang làm" cho mọi việc năm 2026 của đơn vị (đủ điều kiện về việc khi chưa việc nào quá hạn). */
async function khaiHetViec(k: Khach): Promise<void> {
  for (const v of (await laySoLieuNen(k)).viecNam2026) {
    if (v.trangThai === null) doi(await luuViec(k, v.nhiemVu.id, { phienBan: 0, trangThai: 'DANG_LAM' }));
  }
}
/** Đơn vị mới đã gửi số liệu nền (đủ điều kiện). */
async function daGui(them: Parameters<typeof donViMoi>[0] = {}, so: { tien: number | null; don: number | null } = { tien: 1500, don: 3 }) {
  const { k, tk } = await donViMoi(them);
  await khaiHetViec(k);
  // Đợt 4: phần 2 (nhà, đất và dự án) phải khai xong mới gửi được; ở đây đánh dấu "Đơn vị không có" cho cả hai loại.
  await khaiPhan2KhongCo(k);
  if (so.tien !== null || so.don !== null) doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: so.tien, donTon: so.don }));
  const s = doi<SoLieuNen>(await guiSoLieuNen(k));
  return { k, tk, s };
}
const xacNhan = (k: Khach, id: number, than: Record<string, unknown>) => k.post(`/api/tham-dinh/so-lieu-nen/${id}/xac-nhan`, than);
const traLai = (k: Khach, id: number, phienBan: number, yKien = 'Số tiền chưa khớp báo cáo (mẫu).') =>
  k.post(`/api/tham-dinh/so-lieu-nen/${id}/tra-lai`, { phienBan, yKien });
const huy = (k: Khach, id: number, phienBan: number, lyDo = 'Xác nhận nhầm (mẫu).') =>
  k.post(`/api/tham-dinh/so-lieu-nen/${id}/huy-xac-nhan`, { phienBan, lyDo });
const dongNen = (donViId: number) => bo.db.soLieuNen.findUnique({ where: { donViId } });

beforeAll(async () => {
  bo = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
  datNgay('2026-06-15');
  danCu = await dungDanCu(bo);
  await khoiTaoDanhMuc(bo);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  nv = {};
  for (const ma of ['CHUNG-01', 'CHUNG-02', 'CHUNG-03', 'CHUNG-05', 'UBND-02', 'BNC-01']) nv[ma] = await idNhiemVu(bo.db, ma);
});
beforeEach(() => datNgay('2026-06-15'));
afterEach(() => veDongHoThat());
afterAll(async () => {
  veDongHoThat();
  await bo.dong();
});

describe('Trang số liệu nền khi chưa nhập gì (mục 17.3.6)', () => {
  it('kỳ số liệu nền 2026: đến ngày 31/12/2026, hạn nộp 15/03/2027, đang mở', async () => {
    const { k } = await donViMoi();
    const s = await laySoLieuNen(k);
    expect(s.ky).toMatchObject({ loai: 'SO_LIEU_NEN', nam: 2026, denNgay: '2026-12-31', hanNop: '2027-03-15', trangThai: 'DANG_MO' });
    expect(await bo.db.kyBaoCao.count()).toBe(1);
  });

  it('xã mới: hai ô số là null (KHÔNG phải 0), chưa có bản ghi, phiên bản 0, sửa được; danh sách thiếu nêu đủ năm điều (ba của đợt 2, hai của phần 2)', async () => {
    const { k, tk } = await donViMoi();
    const s = await laySoLieuNen(k);
    expect([s.id, s.trangThai, s.phienBan, s.duocSua, s.daKhoa, s.nhapSo, s.laDonViCuaBan]).toEqual([null, null, 0, true, false, true, false]);
    expect([s.conPhaiThuHoiNghin, s.donTon]).toEqual([null, null]);
    expect(s.conPhaiThuHoiNghin).not.toBe(0);
    expect([s.nopSauHan, s.guiLuc, s.xacNhanLuc, s.yKienTraLai]).toEqual([false, null, null, null]);
    expect(s.viecNam2026.map((v) => v.nhiemVu.ma)).toEqual(VIEC_2026_CHUNG);
    expect(s.viecNam2026.every((v) => v.trangThai === null && v.tinhTrang === 'CHUA_CO_SO_LIEU')).toBe(true);
    expect(s.thieu).toEqual([
      { ma: 'VIEC_CHUA_KHAI', thongBao: 'Còn 4 việc năm 2026 chưa khai tình trạng: CHUNG-01, CHUNG-02, CHUNG-03, CHUNG-05.' },
      { ma: 'THIEU_SO_TIEN', thongBao: CAU_THIEU_TIEN },
      { ma: 'THIEU_DON_TON', thongBao: CAU_THIEU_DON },
      ...THIEU_PHAN_2,
    ]);
    expect(s.phan2).toEqual({ nhaDat: { tinhTrangKhai: 'CHUA_KHAI', soMuc: 0 }, duAn: { tinhTrangKhai: 'CHUA_KHAI', soMuc: 0 } });
    // Mở trang không tạo bản ghi.
    expect(await dongNen(tk.donViId!)).toBeNull();
  });
});

describe('Lưu hai số: ô trống khác số 0 (đặc tả mục 5.1, 14)', () => {
  it('lưu 0 thì đọc lại là 0; lưu null thì đọc lại là null; hai trạng thái không bao giờ lẫn nhau, kể cả trong CSDL', async () => {
    const { k, tk } = await donViMoi();
    let s = doi<SoLieuNen>(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: null, phienBan: 0 }));
    expect([s.conPhaiThuHoiNghin, s.donTon, s.trangThai, s.phienBan]).toEqual([0, null, 'NHAP', 1]);
    expect(s.thieu.map((t) => t.ma)).toEqual(['VIEC_CHUA_KHAI', 'THIEU_DON_TON', ...MA_THIEU_PHAN_2]);
    let d = (await dongNen(tk.donViId!))!;
    expect([d.conPhaiThuHoi, d.donTon]).toEqual([0n, null]);
    s = doi<SoLieuNen>(await luuSoLieuNen(k, { conPhaiThuHoiNghin: null, donTon: 0 }));
    expect([s.conPhaiThuHoiNghin, s.donTon, s.phienBan]).toEqual([null, 0, 2]);
    expect(s.thieu.map((t) => t.ma)).toEqual(['VIEC_CHUA_KHAI', 'THIEU_SO_TIEN', ...MA_THIEU_PHAN_2]);
    d = (await dongNen(tk.donViId!))!;
    expect([d.conPhaiThuHoi, d.donTon]).toEqual([null, 0]);
    // Xóa trắng lại cả hai ô: về "chưa có số liệu".
    s = doi<SoLieuNen>(await luuSoLieuNen(k, { conPhaiThuHoiNghin: null, donTon: null }));
    expect([s.conPhaiThuHoiNghin, s.donTon]).toEqual([null, null]);
    // JSON trả về ghi rõ null, không bỏ khóa, không ghi 0.
    const tho = (await k.get('/api/so-lieu-nen/cua-toi')).text;
    expect(tho).toContain('"conPhaiThuHoiNghin":null');
    expect(tho).toContain('"donTon":null');
  });

  it('tiền tính bằng NGHÌN đồng, số nguyên: 1.234,5 triệu = 1.234.500 nghìn; biên trên 999.999.999.999 giữ đúng từng đơn vị', async () => {
    const { k, tk } = await donViMoi();
    let s = doi<SoLieuNen>(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 1_234_500, donTon: 9_999_999, phienBan: 0 }));
    expect([s.conPhaiThuHoiNghin, s.donTon]).toEqual([1_234_500, 9_999_999]);
    s = doi<SoLieuNen>(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 999_999_999_999, donTon: 0 }));
    expect(s.conPhaiThuHoiNghin).toBe(999_999_999_999);
    expect((await dongNen(tk.donViId!))!.conPhaiThuHoi).toBe(999_999_999_999n);
    s = doi<SoLieuNen>(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 1, donTon: 1 }));
    expect([s.conPhaiThuHoiNghin, s.donTon]).toEqual([1, 1]);
  });

  it('số ngoài khoảng, số lẻ, số âm → 400 đúng trường, đúng câu; không ghi gì', async () => {
    const { k, tk } = await donViMoi();
    const CAU_TIEN = 'Số tiền phải từ 0 đến 999.999.999,999 triệu đồng.';
    const CAU_DON = 'Số đơn còn tồn phải là số nguyên từ 0 đến 9.999.999.';
    for (const tien of [-1, -0.5, 0.5, 1234.5, 1_000_000_000_000, 2 ** 53, 1e21]) {
      const res = await luuSoLieuNen(k, { conPhaiThuHoiNghin: tien, donTon: 0, phienBan: 0 });
      expect([res.status, truongLoi(res), cauLoi(res)], String(tien)).toEqual([400, ['conPhaiThuHoiNghin'], CAU_TIEN]);
    }
    for (const don of [-1, 0.5, 10_000_000, 2 ** 31, 1e21]) {
      const res = await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: don, phienBan: 0 });
      expect([res.status, truongLoi(res), cauLoi(res)], String(don)).toEqual([400, ['donTon'], CAU_DON]);
    }
    // Không phải số: chuỗi (kể cả chuỗi số), boolean, mảng, đối tượng; NaN và Infinity không tồn tại trong JSON.
    const url = '/api/so-lieu-nen/cua-toi';
    for (const xau of ['1500', '', '1.234,5', true, [1], { $gt: 0 }]) {
      expect((await k.goi('PUT', url, { body: { phienBan: 0, conPhaiThuHoiNghin: xau, donTon: 0 } })).status, JSON.stringify(xau)).toBe(400);
      expect((await k.goi('PUT', url, { body: { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: xau } })).status, JSON.stringify(xau)).toBe(400);
    }
    for (const tho of ['{"phienBan":0,"conPhaiThuHoiNghin":NaN,"donTon":0}', '{"phienBan":0,"conPhaiThuHoiNghin":Infinity,"donTon":0}', '{"phienBan":0,"conPhaiThuHoiNghin":1e999,"donTon":0}']) {
      expect((await k.goi('PUT', url, { tho: { kieu: 'application/json', noiDung: tho } })).status, tho).toBe(400);
    }
    // Thiếu khóa, thừa khóa.
    for (const than of [
      { phienBan: 0, conPhaiThuHoiNghin: 0 },
      { phienBan: 0, donTon: 0 },
      { conPhaiThuHoiNghin: 0, donTon: 0 },
      { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0, trangThai: 'DA_XAC_NHAN' },
      { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0, donViId: danCu.donViA.donViId },
      { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0, kyId: 99 },
      { phienBan: 0, conPhaiThuHoiNghin: 0, donTon: 0, xacNhanLuc: '2026-01-01T00:00:00Z' },
    ]) {
      expect((await k.goi('PUT', url, { body: than })).status, JSON.stringify(than)).toBe(400);
    }
    expect(await dongNen(tk.donViId!)).toBeNull();
  });

  it('khóa lạc quan: phiên bản lệch → 409 đúng câu; hai lần lưu đầu tiên cùng lúc → đúng một bản ghi', async () => {
    const { k, tk } = await donViMoi();
    expect(loi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: 0, phienBan: 3 }))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    const ket = await Promise.all([
      luuSoLieuNen(k, { conPhaiThuHoiNghin: 100, donTon: 1, phienBan: 0 }),
      luuSoLieuNen(k.banSao(), { conPhaiThuHoiNghin: 200, donTon: 2, phienBan: 0 }),
      luuSoLieuNen(k.banSao(), { conPhaiThuHoiNghin: 300, donTon: 3, phienBan: 0 }),
    ]);
    expect(ket.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect(await bo.db.soLieuNen.count({ where: { donViId: tk.donViId! } })).toBe(1);
    const thang = doi<SoLieuNen>(ket.find((r) => r.status === 200)!);
    const d = (await dongNen(tk.donViId!))!;
    expect([Number(d.conPhaiThuHoi), d.donTon, d.phienBan]).toEqual([thang.conPhaiThuHoiNghin, thang.donTon, 1]);
    for (const pb of [0, 2, 99]) {
      expect(loi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: 0, phienBan: pb }))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
      expect(loi(await guiSoLieuNen(k, pb))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    }
    expect((await dongNen(tk.donViId!))!.phienBan).toBe(1);
  });
});

describe('Gửi số liệu nền: chỉ khi đủ điều kiện (mục 17.3.6; đặc tả mục 15)', () => {
  it('thiếu điều kiện → 409 INVALID_STATE, details.thieu liệt kê đúng từng điều còn thiếu; trạng thái không đổi', async () => {
    const { k, tk } = await donViMoi();
    // Chưa có bản ghi nào.
    let res = await guiSoLieuNen(k, 0);
    expect([res.status, maLoi(res)]).toEqual([409, 'INVALID_STATE']);
    expect(thieuCua(res).map((t) => t.ma)).toEqual(['VIEC_CHUA_KHAI', 'THIEU_SO_TIEN', 'THIEU_DON_TON', ...MA_THIEU_PHAN_2]);
    expect(cauLoi(res)).toBe(
      `Chưa gửi được số liệu nền. Còn 4 việc năm 2026 chưa khai tình trạng: CHUNG-01, CHUNG-02, CHUNG-03, CHUNG-05. ${CAU_THIEU_TIEN} ${CAU_THIEU_DON} ${THIEU_PHAN_2.map((t) => t.thongBao).join(' ')}`,
    );
    expect(await dongNen(tk.donViId!)).toBeNull();
    // Khai dần từng việc: danh sách thiếu ngắn dần, đúng mã việc.
    doi(await luuViec(k, nv['CHUNG-01']!, { phienBan: 0, trangThai: 'CHUA_LAM' }));
    doi(await themDauMat(k, nv['CHUNG-03']!), 201);
    res = await guiSoLieuNen(k, 0);
    expect(thieuCua(res)[0]).toEqual({ ma: 'VIEC_CHUA_KHAI', thongBao: 'Còn 2 việc năm 2026 chưa khai tình trạng: CHUNG-02, CHUNG-05.' });
    doi(await guiKhongPhatSinh(k, nv['CHUNG-02']!, 'Lý do mẫu', 0));
    doi(await luuViec(k, nv['CHUNG-05']!, { phienBan: 0 }));
    // Đủ việc, có số tiền 0 nhưng ô đơn còn trống: vẫn chưa gửi được.
    doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: null, phienBan: 0 }));
    // Đợt 4: phần 2 chưa khai cũng chặn gửi; khai từng loại thì danh sách thiếu ngắn dần đúng từng điều.
    res = await guiSoLieuNen(k);
    expect([res.status, thieuCua(res)]).toEqual([409, [{ ma: 'THIEU_DON_TON', thongBao: CAU_THIEU_DON }, ...THIEU_PHAN_2]]);
    await khaiPhan2KhongCo(k, ['NHA_DAT']);
    res = await guiSoLieuNen(k);
    expect([res.status, thieuCua(res)]).toEqual([409, [{ ma: 'THIEU_DON_TON', thongBao: CAU_THIEU_DON }, THIEU_DU_AN]]);
    await khaiPhan2KhongCo(k, ['DU_AN']);
    res = await guiSoLieuNen(k);
    expect([res.status, thieuCua(res)]).toEqual([409, [{ ma: 'THIEU_DON_TON', thongBao: CAU_THIEU_DON }]]);
    doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: null, donTon: 0 }));
    res = await guiSoLieuNen(k);
    expect([res.status, thieuCua(res)]).toEqual([409, [{ ma: 'THIEU_SO_TIEN', thongBao: CAU_THIEU_TIEN }]]);
    const d = (await dongNen(tk.donViId!))!;
    expect([d.trangThai, d.guiLuc]).toEqual(['NHAP', null]);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'so_lieu_nen.gui', doiTuong: `so_lieu_nen:${d.id}` } })).toBe(0);
    // Nhập 0 cho cả hai (không còn khoản nào, không còn đơn nào): gửi được, số 0 được giữ là 0.
    doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: 0 }));
    const s = doi<SoLieuNen>(await guiSoLieuNen(k));
    expect([s.trangThai, s.conPhaiThuHoiNghin, s.donTon, s.duocSua, s.thieu, s.nopSauHan]).toEqual(['DA_GUI', 0, 0, false, [], false]);
    expect(s.guiLuc).toMatch(/^2026-06-15T/);
    expect((await dongNen(tk.donViId!))!.guiBoiId).toBe(tk.id);
  });

  it('việc đã quá hạn mà chưa ghi lý do chậm và ngày dự kiến → thiếu VIEC_THIEU_LY_DO_CHAM, nêu đúng mã việc; ghi đủ thì gửi được', async () => {
    const { k } = await donViMoi();
    await khaiHetViec(k);
    await khaiPhan2KhongCo(k);
    doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: 0, phienBan: 0 }));
    // Việc đã gửi chờ xác nhận, việc không phát sinh: không bị đòi lý do chậm dù qua hạn.
    doi(await guiKhongPhatSinh(k, nv['CHUNG-02']!, 'Lý do mẫu'));
    datNgay('2026-10-05');
    let s = await laySoLieuNen(k);
    expect(s.thieu).toEqual([
      { ma: 'VIEC_THIEU_LY_DO_CHAM', thongBao: 'Còn 2 việc đã quá hạn chưa ghi lý do chậm và ngày dự kiến hoàn thành: CHUNG-01, CHUNG-03.' },
    ]);
    expect((await guiSoLieuNen(k)).status).toBe(409);
    doi(await luuViec(k, nv['CHUNG-01']!, { lyDoCham: 'Chờ ký (mẫu).', ngayDuKien: '2026-10-20' }));
    s = await laySoLieuNen(k);
    expect(s.thieu[0]!.thongBao).toBe('Còn 1 việc đã quá hạn chưa ghi lý do chậm và ngày dự kiến hoàn thành: CHUNG-03.');
    doi(await luuViec(k, nv['CHUNG-03']!, { lyDoCham: 'Chờ họp (mẫu).', ngayDuKien: '2026-10-30' }));
    s = doi<SoLieuNen>(await guiSoLieuNen(k));
    expect(s.trangThai).toBe('DA_GUI');
    // Các việc ở phần 1 vẫn giữ nguyên tình trạng của chúng: gửi số liệu nền không tự gửi, không tự xác nhận việc nào.
    expect(s.viecNam2026.map((v) => [v.nhiemVu.ma, v.trangThai])).toEqual([
      ['CHUNG-01', 'DANG_LAM'],
      ['CHUNG-02', 'CHO_XAC_NHAN'],
      ['CHUNG-03', 'DANG_LAM'],
      ['CHUNG-05', 'DANG_LAM'],
    ]);
  });

  it('nộp sau hạn 15/03/2027: gửi đúng ngày hạn thì chưa tính, sau một ngày thì gắn nopSauHan; nhật ký ghi lại', async () => {
    const dungHan = await donViMoi();
    const sauHan = await donViMoi();
    for (const { k } of [dungHan, sauHan]) {
      await khaiHetViec(k);
      await khaiPhan2KhongCo(k);
      doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 10, donTon: 1, phienBan: 0 }));
      // Việc năm 2026 đều sẽ quá hạn vào năm 2027: gửi hết trước để không vướng điều kiện lý do chậm.
      for (const ma of VIEC_2026_CHUNG) doi(await guiKhongPhatSinh(k, nv[ma]!, 'Lý do mẫu'));
    }
    datNgay('2027-03-15');
    let s = doi<SoLieuNen>(await guiSoLieuNen(dungHan.k));
    expect([s.trangThai, s.nopSauHan]).toEqual(['DA_GUI', false]);
    datNgay('2027-03-16');
    s = doi<SoLieuNen>(await guiSoLieuNen(sauHan.k));
    expect([s.trangThai, s.nopSauHan]).toEqual(['DA_GUI', true]);
    const nk = await bo.db.nhatKy.findMany({ where: { hanhDong: 'so_lieu_nen.gui', tenDangNhap: { in: [dungHan.tk.tenDangNhap, sauHan.tk.tenDangNhap] } }, orderBy: { id: 'asc' } });
    expect(nk.map((n) => (n.chiTiet as { nopSauHan: boolean }).nopSauHan)).toEqual([false, true]);
    // Phòng 2 thấy dấu nộp sau hạn trong hàng chờ.
    const hang = (await td.get('/api/tham-dinh/so-lieu-nen?pageSize=100')).body.data as { donVi: { id: number }; nopSauHan: boolean }[];
    expect(hang.find((d) => d.donVi.id === sauHan.tk.donViId)!.nopSauHan).toBe(true);
    expect(hang.find((d) => d.donVi.id === dungHan.tk.donViId)!.nopSauHan).toBe(false);
  });

  it('đã gửi hoặc đã xác nhận: đơn vị chỉ xem; lưu và gửi lại đều 409 đúng câu; không có lệnh rút lại', async () => {
    const { k, tk, s } = await daGui();
    const thuHet = async (ten: string): Promise<void> => {
      const truoc = await dongNen(tk.donViId!);
      expect(loi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 9, donTon: 9 })), ten).toEqual([409, 'INVALID_STATE', CAU_DA_GUI]);
      expect(loi(await guiSoLieuNen(k)), ten).toEqual([409, 'INVALID_STATE', CAU_DA_GUI]);
      expect(await dongNen(tk.donViId!)).toEqual(truoc);
    };
    await thuHet('đã gửi');
    const xong = doi<SoLieuNen>(await xacNhan(td, s.id!, { phienBan: s.phienBan }));
    expect([xong.trangThai, xong.duocSua]).toEqual(['DA_XAC_NHAN', false]);
    await thuHet('đã xác nhận');
    for (const duoi of ['rut-lai', 'huy', 'xac-nhan', 'tra-lai']) expect((await k.post(`/api/so-lieu-nen/cua-toi/${duoi}`, { phienBan: xong.phienBan })).status, duoi).toBe(404);
    expect((await k.goi('DELETE', '/api/so-lieu-nen/cua-toi')).status).toBe(404);
    // Đơn vị không gọi được lệnh của Phòng 2 trên chính số liệu của mình.
    expect((await xacNhan(k, s.id!, { phienBan: xong.phienBan })).status).toBe(403);
    expect((await huy(k, s.id!, xong.phienBan)).status).toBe(403);
  });
});

describe('Đơn vị không nhập số: nhóm UBND tỉnh (mục 17.3.1, 17.3.6)', () => {
  it('nhapSo = false; gửi số nào (kể cả 0) → 400 "Đơn vị này không phải nhập số."; gửi được khi khai đủ việc mà không cần số', async () => {
    const { k, tk } = await donViMoi({ mucViecRieng: 'IV.3', loai: 'CO_QUAN_RIENG' });
    let s = await laySoLieuNen(k);
    expect([s.nhapSo, s.conPhaiThuHoiNghin, s.donTon]).toEqual([false, null, null]);
    // Miễn việc chung: chỉ có việc của nhóm UBND có hạn trong năm 2026.
    expect(s.viecNam2026.map((v) => v.nhiemVu.ma)).toEqual(['UBND-02', 'UBND-03', 'UBND-04', 'UBND-08']);
    // Đợt 4: đơn vị không nhập số vẫn phải khai phần 2.
    expect(s.thieu.map((t) => t.ma)).toEqual(['VIEC_CHUA_KHAI', ...MA_THIEU_PHAN_2]);
    for (const [tien, don, truong] of [[0, null, 'conPhaiThuHoiNghin'], [null, 0, 'donTon'], [5, 5, 'conPhaiThuHoiNghin']] as const) {
      const res = await luuSoLieuNen(k, { conPhaiThuHoiNghin: tien, donTon: don, phienBan: 0 });
      expect([res.status, truongLoi(res), cauLoi(res)]).toEqual([400, [truong], 'Đơn vị này không phải nhập số.']);
    }
    expect(await dongNen(tk.donViId!)).toBeNull();
    await khaiHetViec(k);
    // Đủ việc mà chưa khai phần 2: chưa gửi được, và không sinh bản ghi.
    const chan = await guiSoLieuNen(k, 0);
    expect([chan.status, maLoi(chan), thieuCua(chan)]).toEqual([409, 'INVALID_STATE', THIEU_PHAN_2]);
    expect(await dongNen(tk.donViId!)).toBeNull();
    await khaiPhan2KhongCo(k);
    s = doi<SoLieuNen>(await guiSoLieuNen(k, 0));
    expect([s.trangThai, s.conPhaiThuHoiNghin, s.donTon, s.phienBan]).toEqual(['DA_GUI', null, null, 1]);
    const d = (await dongNen(tk.donViId!))!;
    expect([d.conPhaiThuHoi, d.donTon]).toEqual([null, null]);
    // Phòng 2 xác nhận được; số vẫn là null chứ không thành 0.
    const xong = doi<SoLieuNen>(await xacNhan(td, s.id!, { phienBan: s.phienBan }));
    expect([xong.trangThai, xong.conPhaiThuHoiNghin, xong.donTon]).toEqual(['DA_XAC_NHAN', null, null]);
  });

  it('đơn vị hai nhóm có UBND và một nhóm khác: cũng miễn việc chung và không nhập số (kiến trúc 17.3.1: "trừ khi có MỘT nhóm riêng mang mienViecChung")', async () => {
    const { k } = await donViMoi({ mucViecRieng: 'IV.3,IV.8', loai: 'CO_QUAN_RIENG' });
    const s = await laySoLieuNen(k);
    expect(s.nhapSo).toBe(false);
    expect(s.thieu.map((t) => t.ma)).toEqual(['VIEC_CHUA_KHAI', ...MA_THIEU_PHAN_2]);
    // Việc năm 2026 gồm việc của cả hai nhóm riêng, không có việc chung.
    expect(s.viecNam2026.map((v) => v.nhiemVu.ma)).toEqual(['UBND-02', 'UBND-03', 'UBND-04', 'UBND-08', 'BTC-01', 'BTC-02', 'BTC-03', 'BTC-04']);
    expect((await luuSoLieuNen(k, { conPhaiThuHoiNghin: 0, donTon: 0, phienBan: 0 })).status).toBe(400);
  });

  it('đơn vị hai nhóm KHÔNG có UBND: làm việc chung và phải nhập số', async () => {
    const { k } = await donViMoi({ mucViecRieng: 'IV.8,IV.9', loai: 'CO_QUAN_RIENG' });
    const s = await laySoLieuNen(k);
    expect(s.nhapSo).toBe(true);
    expect(s.thieu.map((t) => t.ma)).toEqual(['VIEC_CHUA_KHAI', 'THIEU_SO_TIEN', 'THIEU_DON_TON', ...MA_THIEU_PHAN_2]);
    expect(s.viecNam2026.map((v) => v.nhiemVu.ma)).toEqual([...VIEC_2026_CHUNG, 'BTC-01', 'BTC-02', 'BTC-03', 'BTC-04', 'UBKT-01']);
  });
});

describe('Phòng 2: xác nhận, trả lại, hủy xác nhận số liệu nền (mục 17.3.6)', () => {
  it('xác nhận: từ "Đã gửi" sang "Đã xác nhận"; KHÔNG tự xác nhận các việc ở phần 1; nhật ký một dòng', async () => {
    const { k, tk, s } = await daGui();
    const xong = doi<SoLieuNen>(await xacNhan(td, s.id!, { phienBan: s.phienBan }));
    expect([xong.trangThai, xong.phienBan, xong.conPhaiThuHoiNghin, xong.donTon]).toEqual(['DA_XAC_NHAN', s.phienBan + 1, 1500, 3]);
    expect(xong.xacNhanLuc).toMatch(/^2026-06-15T/);
    expect((await dongNen(tk.donViId!))!.xacNhanBoiId).toBe(danCu.thamDinh.id);
    expect(xong.viecNam2026.every((v) => v.trangThai === 'DANG_LAM')).toBe(true);
    expect(await bo.db.viecDonVi.count({ where: { donViId: tk.donViId!, trangThai: { in: ['HOAN_THANH', 'KHONG_PHAT_SINH', 'CHO_XAC_NHAN'] } } })).toBe(0);
    const nk = await bo.db.nhatKy.findMany({ where: { doiTuong: `so_lieu_nen:${s.id}` }, orderBy: { id: 'asc' } });
    expect(nk.map((n) => [n.hanhDong, n.tenDangNhap, n.chiTiet])).toEqual([
      ['so_lieu_nen.gui', tk.tenDangNhap, { maDonVi: tk.donViId, tenDonVi: tk.tenDonVi, nopSauHan: false }],
      ['so_lieu_nen.xac_nhan', danCu.thamDinh.tenDangNhap, { maDonVi: tk.donViId, tenDonVi: tk.tenDonVi }],
    ]);
    // Xác nhận lần nữa, trả lại sau khi đã xác nhận → 409.
    expect(loi(await xacNhan(td, s.id!, { phienBan: xong.phienBan }))).toEqual([409, 'INVALID_STATE', 'Số liệu nền này không ở trạng thái đã gửi.']);
    expect(loi(await traLai(td, s.id!, xong.phienBan))).toEqual([409, 'INVALID_STATE', 'Số liệu nền này không ở trạng thái đã gửi.']);
    void k;
  });

  it('trả lại: bắt buộc ý kiến; đơn vị thấy ý kiến, sửa được, số đã nhập còn nguyên; gửi lại thì ý kiến được xóa', async () => {
    const { k, tk, s } = await daGui({}, { tien: 2_000_000, don: 7 });
    for (const yKien of ['', '   ', 'x'.repeat(1001)]) {
      const res = await traLai(td, s.id!, s.phienBan, yKien);
      expect([res.status, truongLoi(res)]).toEqual([400, ['yKien']]);
    }
    expect((await dongNen(tk.donViId!))!.trangThai).toBe('DA_GUI');
    const tra = doi<SoLieuNen>(await traLai(td, s.id!, s.phienBan, '  Số đơn tồn chưa khớp (mẫu).  '));
    expect([tra.trangThai, tra.yKienTraLai, tra.conPhaiThuHoiNghin, tra.donTon]).toEqual(['TRA_LAI', 'Số đơn tồn chưa khớp (mẫu).', 2_000_000, 7]);
    expect(tra.traLaiLuc).toMatch(/^2026-06-15T/);
    let cua = await laySoLieuNen(k);
    expect([cua.trangThai, cua.duocSua, cua.yKienTraLai, cua.guiLuc !== null]).toEqual(['TRA_LAI', true, 'Số đơn tồn chưa khớp (mẫu).', true]);
    // Bị trả lại mà lưu thì vẫn là "Trả lại" cho tới khi gửi.
    cua = doi<SoLieuNen>(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 2_000_000, donTon: 9 }));
    expect([cua.trangThai, cua.donTon, cua.yKienTraLai]).toEqual(['TRA_LAI', 9, 'Số đơn tồn chưa khớp (mẫu).']);
    cua = doi<SoLieuNen>(await guiSoLieuNen(k));
    expect([cua.trangThai, cua.yKienTraLai, cua.traLaiLuc, cua.donTon]).toEqual(['DA_GUI', null, null, 9]);
    // Chưa gửi (đang nháp) thì Phòng 2 không trả lại, không xác nhận được.
    const { k: kNhap, tk: tkNhap } = await donViMoi();
    doi(await luuSoLieuNen(kNhap, { conPhaiThuHoiNghin: 1, donTon: 1, phienBan: 0 }));
    const dNhap = (await dongNen(tkNhap.donViId!))!;
    expect(loi(await xacNhan(td, dNhap.id, { phienBan: dNhap.phienBan }))).toEqual([409, 'INVALID_STATE', 'Số liệu nền này không ở trạng thái đã gửi.']);
    expect(loi(await traLai(td, dNhap.id, dNhap.phienBan))).toEqual([409, 'INVALID_STATE', 'Số liệu nền này không ở trạng thái đã gửi.']);
  });

  it('hủy xác nhận: bắt buộc lý do; về "Đã gửi"; số liệu chưa xác nhận thì không hủy được', async () => {
    const { tk, s } = await daGui();
    expect(loi(await huy(td, s.id!, s.phienBan))).toEqual([409, 'INVALID_STATE', 'Số liệu nền này chưa được xác nhận nên không có gì để hủy.']);
    const xong = doi<SoLieuNen>(await xacNhan(td, s.id!, { phienBan: s.phienBan }));
    for (const lyDo of ['', '  ']) {
      const res = await huy(td, s.id!, xong.phienBan, lyDo);
      expect([res.status, truongLoi(res), cauLoi(res)]).toEqual([400, ['lyDo'], 'Ghi lý do hủy xác nhận.']);
    }
    const lai = doi<SoLieuNen>(await huy(td, s.id!, xong.phienBan, 'Xác nhận nhầm đơn vị (mẫu).'));
    expect([lai.trangThai, lai.xacNhanLuc, lai.duocSua, lai.conPhaiThuHoiNghin]).toEqual(['DA_GUI', null, false, 1500]);
    expect((await dongNen(tk.donViId!))!.xacNhanBoiId).toBeNull();
    // Sau khi hủy: trả lại hoặc xác nhận lại được.
    doi(await traLai(td, s.id!, lai.phienBan));
  });

  it('khóa lạc quan và đồng thời ở phía Phòng 2: phiên bản cũ → 409; xác nhận và trả lại cùng lúc → đúng một thao tác thắng', async () => {
    const { tk, s } = await daGui();
    expect(loi(await xacNhan(td, s.id!, { phienBan: s.phienBan - 1 }))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    expect(loi(await traLai(td, s.id!, s.phienBan + 5))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    const ket = await Promise.all([
      xacNhan(td.banSao(), s.id!, { phienBan: s.phienBan }),
      traLai(td.banSao(), s.id!, s.phienBan),
      xacNhan(td.banSao(), s.id!, { phienBan: s.phienBan }),
    ]);
    expect(ket.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect((await dongNen(tk.donViId!))!.phienBan).toBe(s.phienBan + 1);
    expect(await bo.db.nhatKy.count({ where: { doiTuong: `so_lieu_nen:${s.id}`, hanhDong: { in: ['so_lieu_nen.xac_nhan', 'so_lieu_nen.tra_lai'] } } })).toBe(1);
  });

  it('thân sai hình dạng → 400; mã không có → 404; Phòng 2 không có lệnh nào sửa hai số của đơn vị (đặc tả 3.1)', async () => {
    const { tk, s } = await daGui();
    const goc = `/api/tham-dinh/so-lieu-nen/${s.id}`;
    const xau: [string, Record<string, unknown>][] = [
      ['xac-nhan', {}],
      ['xac-nhan', { phienBan: s.phienBan, conPhaiThuHoiNghin: 0 }],
      ['xac-nhan', { phienBan: s.phienBan, donTon: 0 }],
      ['xac-nhan', { phienBan: s.phienBan, daNhanBanMat: true }],
      ['xac-nhan', { phienBan: s.phienBan, camKetKhacNguoiNhap: 'true' }],
      ['tra-lai', { phienBan: s.phienBan }],
      ['tra-lai', { phienBan: s.phienBan, yKien: 'x', conPhaiThuHoiNghin: 0 }],
      ['huy-xac-nhan', { phienBan: s.phienBan }],
    ];
    for (const [lenh, than] of xau) expect((await td.post(`${goc}/${lenh}`, than)).status, `${lenh} ${JSON.stringify(than)}`).toBe(400);
    expect(loi(await xacNhan(td, 999_999, { phienBan: 1 }))).toEqual([404, 'NOT_FOUND', 'Không tìm thấy số liệu nền này.']);
    for (const id of ['0', '-1', 'abc', '1.5', `${s.id} OR 1=1`]) {
      expect([400, 404], id).toContain((await td.post(`/api/tham-dinh/so-lieu-nen/${encodeURIComponent(id)}/xac-nhan`, { phienBan: 1 })).status);
    }
    const than = { phienBan: s.phienBan, conPhaiThuHoiNghin: 0, donTon: 0 };
    for (const [pt, url] of [
      ['PUT', goc],
      ['PATCH', goc],
      ['DELETE', goc],
      ['PUT', `/api/don-vi/${tk.donViId}/so-lieu-nen`],
      ['POST', `/api/don-vi/${tk.donViId}/so-lieu-nen`],
      ['PATCH', `/api/don-vi/${tk.donViId}/so-lieu-nen`],
      ['DELETE', `/api/don-vi/${tk.donViId}/so-lieu-nen`],
    ] as const) {
      expect((await td.goi(pt, url, { body: than })).status, `${pt} ${url}`).toBe(404);
    }
    expect((await td.goi('PUT', '/api/so-lieu-nen/cua-toi', { body: than })).status).toBe(403);
    const d = (await dongNen(tk.donViId!))!;
    expect([Number(d.conPhaiThuHoi), d.donTon, d.trangThai]).toEqual([1500, 3, 'DA_GUI']);
  });

  it('Lãnh đạo xem được, không thao tác được; Quản trị không xem được số liệu (không có quyền du_lieu.xem_tat_ca)', async () => {
    const { tk, s } = await daGui();
    const xem = doi<SoLieuNen>(await ld.get(`/api/don-vi/${tk.donViId}/so-lieu-nen`));
    expect([xem.trangThai, xem.conPhaiThuHoiNghin, xem.donTon]).toEqual(['DA_GUI', 1500, 3]);
    expect((await xacNhan(ld, s.id!, { phienBan: s.phienBan })).status).toBe(403);
    expect((await traLai(ld, s.id!, s.phienBan)).status).toBe(403);
    expect((await huy(ld, s.id!, s.phienBan)).status).toBe(403);
    for (const url of [`/api/don-vi/${tk.donViId}/so-lieu-nen`, '/api/tham-dinh/so-lieu-nen', '/api/tham-dinh/dem']) {
      expect((await qt.get(url)).status, url).toBe(403);
    }
    expect((await xacNhan(qt, s.id!, { phienBan: s.phienBan })).status).toBe(403);
    expect((await dongNen(tk.donViId!))!.trangThai).toBe('DA_GUI');
    // Đơn vị không có trong CSDL.
    expect((await ld.get('/api/don-vi/999999/so-lieu-nen')).status).toBe(404);
  });

  it('hàng chờ số liệu nền: mặc định chỉ "Đã gửi"; lọc theo trạng thái; số đếm khớp', async () => {
    const dem0 = doi<{ viec: number; soLieuNen: number }>(await td.get('/api/tham-dinh/dem')).soLieuNen;
    const { tk: tk1, s: s1 } = await daGui();
    const { tk: tk2, s: s2 } = await daGui();
    expect(doi<{ soLieuNen: number }>(await td.get('/api/tham-dinh/dem')).soLieuNen).toBe(dem0 + 2);
    const idTrong = async (q: string): Promise<number[]> =>
      ((await td.get(`/api/tham-dinh/so-lieu-nen?pageSize=100${q}`)).body.data as { id: number }[]).map((d) => d.id);
    expect(await idTrong('')).toEqual(expect.arrayContaining([s1.id, s2.id]));
    doi(await xacNhan(td, s1.id!, { phienBan: s1.phienBan }));
    doi(await traLai(td, s2.id!, s2.phienBan));
    expect(await idTrong('')).not.toEqual(expect.arrayContaining([s1.id]));
    expect(await idTrong('')).not.toEqual(expect.arrayContaining([s2.id]));
    expect(await idTrong('&trangThai=DA_XAC_NHAN')).toContain(s1.id);
    expect(await idTrong('&trangThai=TRA_LAI')).toContain(s2.id);
    expect(doi<{ soLieuNen: number }>(await td.get('/api/tham-dinh/dem')).soLieuNen).toBe(dem0);
    for (const q of ['trangThai=KHAC', 'trangThai=da_gui', 'trangThai[]=DA_GUI', 'x=1']) expect((await td.get(`/api/tham-dinh/so-lieu-nen?${q}`)).status, q).toBe(400);
    // Dòng tóm tắt trong hàng chờ không lộ mã tài khoản, tên đăng nhập.
    expect((await td.get('/api/tham-dinh/so-lieu-nen?pageSize=100')).text).not.toMatch(/BoiId|taiKhoanId|tenDangNhap/);
    void tk1;
    void tk2;
  });
});

describe('Quy tắc hai người cho số liệu nền của chính Ban Nội chính (mục 17.3.9)', () => {
  it('đơn vị có mục IV.7: xác nhận thiếu cam kết → 400 đúng câu; có cam kết thì được và nhật ký ghi camKetKhacNguoiNhap', async () => {
    const { tk, s } = await daGui({ mucViecRieng: 'IV.7,IV.1', loai: 'CO_QUAN_RIENG' });
    expect(s.laDonViCuaBan).toBe(true);
    for (const than of [{ phienBan: s.phienBan }, { phienBan: s.phienBan, camKetKhacNguoiNhap: false }]) {
      const res = await xacNhan(td, s.id!, than);
      expect(loi(res)).toEqual([400, 'VALIDATION_ERROR', CAU_HAI_NGUOI]);
      expect(truongLoi(res)).toEqual(['camKetKhacNguoiNhap']);
    }
    expect((await dongNen(tk.donViId!))!.trangThai).toBe('DA_GUI');
    // Trả lại không cần cam kết (không phải là xác nhận).
    const xong = doi<SoLieuNen>(await xacNhan(td, s.id!, { phienBan: s.phienBan, camKetKhacNguoiNhap: true }));
    expect(xong.trangThai).toBe('DA_XAC_NHAN');
    const nk = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'so_lieu_nen.xac_nhan', doiTuong: `so_lieu_nen:${s.id}` } });
    expect(nk.chiTiet).toEqual({ maDonVi: tk.donViId, tenDonVi: tk.tenDonVi, camKetKhacNguoiNhap: true });
  });
});

describe('Kỳ đã khóa hoặc chưa mở (mục 17.3.6)', () => {
  it('kỳ đã khóa: đơn vị không lưu, không gửi được; Phòng 2 không xác nhận, trả lại, hủy được; mở lại thì làm tiếp được', async () => {
    const rieng = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
    try {
      datNgay('2026-06-15');
      const dc = await dungDanCu(rieng);
      await khoiTaoDanhMuc(rieng);
      const p2 = await vao(rieng.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
      const k = await vao(rieng.app, dc.donViA.tenDangNhap, dc.donViA.matKhau);
      const kB = await vao(rieng.app, dc.donViB.tenDangNhap, dc.donViB.matKhau);
      for (const v of (await laySoLieuNen(k)).viecNam2026) doi(await luuViec(k, v.nhiemVu.id, { phienBan: 0 }));
      await khaiPhan2KhongCo(k);
      doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 5, donTon: 5, phienBan: 0 }));
      const s = doi<SoLieuNen>(await guiSoLieuNen(k));
      doi(await luuSoLieuNen(kB, { conPhaiThuHoiNghin: 1, donTon: 1, phienBan: 0 }));
      const ky = await rieng.db.kyBaoCao.findFirstOrThrow();
      await rieng.db.kyBaoCao.update({ where: { id: ky.id }, data: { trangThai: 'DA_KHOA' } });
      const xem = await laySoLieuNen(kB);
      expect([xem.daKhoa, xem.duocSua]).toEqual([true, false]);
      const CAU = 'Kỳ số liệu nền đã khóa nên không sửa được.';
      expect(loi(await luuSoLieuNen(kB, { conPhaiThuHoiNghin: 2, donTon: 2 }))).toEqual([409, 'INVALID_STATE', CAU]);
      expect(loi(await guiSoLieuNen(kB))).toEqual([409, 'INVALID_STATE', CAU]);
      const CAU_P2 = 'Kỳ số liệu nền đã khóa nên không đổi được.';
      expect(loi(await p2.post(`/api/tham-dinh/so-lieu-nen/${s.id}/xac-nhan`, { phienBan: s.phienBan }))).toEqual([409, 'INVALID_STATE', CAU_P2]);
      expect(loi(await p2.post(`/api/tham-dinh/so-lieu-nen/${s.id}/tra-lai`, { phienBan: s.phienBan, yKien: 'x' }))).toEqual([409, 'INVALID_STATE', CAU_P2]);
      expect(loi(await p2.post(`/api/tham-dinh/so-lieu-nen/${s.id}/huy-xac-nhan`, { phienBan: s.phienBan, lyDo: 'x' }))).toEqual([409, 'INVALID_STATE', CAU_P2]);
      // Kỳ chưa mở.
      await rieng.db.kyBaoCao.update({ where: { id: ky.id }, data: { trangThai: 'CHUA_MO' } });
      expect(loi(await luuSoLieuNen(kB, { conPhaiThuHoiNghin: 2, donTon: 2 }))).toEqual([409, 'INVALID_STATE', 'Kỳ số liệu nền chưa mở.']);
      await rieng.db.kyBaoCao.update({ where: { id: ky.id }, data: { trangThai: 'DANG_MO' } });
      doi(await luuSoLieuNen(kB, { conPhaiThuHoiNghin: 2, donTon: 2 }));
      doi(await p2.post(`/api/tham-dinh/so-lieu-nen/${s.id}/xac-nhan`, { phienBan: s.phienBan }));
    } finally {
      await rieng.dong();
    }
  });
});

describe('Việc hoàn thành và số liệu nền độc lập với nhau', () => {
  it('số liệu nền đã xác nhận không khóa các việc: đơn vị vẫn khai, gửi việc; việc được Phòng 2 xác nhận riêng', async () => {
    const { k, s } = await daGui();
    doi(await xacNhan(td, s.id!, { phienBan: s.phienBan }));
    doi(await themVanBan(k, nv['CHUNG-02']!, { ngayVanBan: '2026-06-10' }), 201);
    const cho = doi<ViecChiTiet>(await guiHoanThanh(k, nv['CHUNG-02']!, '2026-06-12'));
    expect(cho.trangThai).toBe('CHO_XAC_NHAN');
    const sau = await laySoLieuNen(k);
    expect([sau.trangThai, sau.viecNam2026.find((v) => v.nhiemVu.ma === 'CHUNG-02')!.trangThai]).toEqual(['DA_XAC_NHAN', 'CHO_XAC_NHAN']);
  });
});
