// Dùng chung cho các test của đợt 2 (ARCHITECTURE.md mục 17): danh mục, việc, minh chứng, tệp PDF, số liệu nền, thẩm định.
// Không có mật khẩu, tên đơn vị thật hay nội dung văn bản thật nào trong tệp này.
import type { Response } from 'supertest';
import type { SoLieuNen, ViecChiTiet } from '@/core/kieu';
import { datDongHo } from '@/core/thoi-gian';
import type { PrismaClient } from '@/models/db';
import type { Khach, TuyChonGoi } from './khach';
import type { BoThu } from './ung-dung';

export const KIEU_PDF = 'application/pdf';
export const MB = 1024 * 1024;

const dauPdf = (nhan: string): Buffer =>
  Buffer.from(`%PDF-1.4\n% tep thu cua bo test ${nhan}\n1 0 obj\n<< /Type /Catalog >>\nendobj\n`, 'latin1');
const CUOI_PDF = Buffer.from('\ntrailer\n<< /Root 1 0 R >>\nstartxref\n9\n%%EOF\n', 'latin1');

/**
 * Tệp PDF có ĐÚNG `kichThuoc` byte, hợp lệ theo ba điều kho tệp kiểm (mục 17.3.7):
 * mở đầu `%PDF-`, có `%%EOF` trong 1.024 byte cuối, dài từ 100 byte. `nhan`: chữ làm hai tệp khác mã băm.
 */
export function pdfCo(kichThuoc: number, nhan = ''): Buffer {
  const dau = dauPdf(nhan);
  const dem = kichThuoc - dau.length - CUOI_PDF.length;
  if (dem < 0) throw new Error(`pdfCo: nhỏ nhất ${dau.length + CUOI_PDF.length} byte`);
  return Buffer.concat([dau, Buffer.alloc(dem, 0x20), CUOI_PDF]);
}

/** Một tệp PDF nhỏ hợp lệ (khoảng 130 byte). */
export function pdfMau(nhan = ''): Buffer {
  return pdfCo(Math.max(130, dauPdf(nhan).length + CUOI_PDF.length), nhan);
}

/** Nạp danh mục 79 nhiệm vụ và mở kỳ số liệu nền, đúng hàm mà lệnh cài đặt và máy chủ gọi. */
export async function khoiTaoDanhMuc(bo: BoThu): Promise<void> {
  const r = await bo.dv.danhMuc.khoiTao();
  if (r.soNhiemVu !== 79 && r.soNhiemVu !== 0) throw new Error(`Danh mục nạp ${r.soNhiemVu} nhiệm vụ, chờ 79`);
}

const boNho = new WeakMap<PrismaClient, Map<string, number>>();

/** id của nhiệm vụ theo mã (ví dụ 'CHUNG-01'). */
export async function idNhiemVu(db: PrismaClient, ma: string): Promise<number> {
  let m = boNho.get(db);
  if (!m) {
    m = new Map((await db.nhiemVu.findMany({ select: { id: true, ma: true } })).map((n) => [n.ma, n.id]));
    boNho.set(db, m);
  }
  const id = m.get(ma);
  if (id === undefined) throw new Error(`Danh mục không có nhiệm vụ ${ma}`);
  return id;
}

/**
 * Đặt "hôm nay" của máy chủ là ngày `ngay` ('yyyy-mm-dd', 09:00 giờ Việt Nam); đồng hồ vẫn chạy tiếp từ đó.
 * Gọi `veDongHoThat()` trong afterEach.
 */
export function datNgay(ngay: string): void {
  const goc = Date.parse(`${ngay}T02:00:00.000Z`);
  if (Number.isNaN(goc)) throw new Error(`datNgay: ${ngay}`);
  const luc = Date.now();
  datDongHo(() => new Date(goc + (Date.now() - luc)));
}
export const veDongHoThat = (): void => datDongHo(null);

export const duLieu = <T>(res: Response): T => (res.body as { data: T }).data;

/** Đòi mã HTTP; sai thì ném lỗi kèm thân phản hồi để dễ đọc. */
export function doi<T>(res: Response, ma = 200): T {
  if (res.status !== ma) throw new Error(`Chờ ${ma}, nhận ${res.status}: ${JSON.stringify(res.body)}`);
  return duLieu<T>(res);
}

// ---------- Đơn vị ----------

export const layViec = async (k: Khach, nhiemVuId: number): Promise<ViecChiTiet> => doi(await k.get(`/api/viec-cua-toi/${nhiemVuId}`));

export interface ThanLuu {
  phienBan?: number;
  trangThai?: 'CHUA_LAM' | 'DANG_LAM';
  lyDoCham?: string | null;
  ngayDuKien?: string | null;
}
/** PUT /api/viec-cua-toi/:id. Không truyền `phienBan` thì đọc số hiện tại trước. */
export async function luuViec(k: Khach, nhiemVuId: number, than: ThanLuu = {}): Promise<Response> {
  const phienBan = than.phienBan ?? (await layViec(k, nhiemVuId)).phienBan;
  return k.goi('PUT', `/api/viec-cua-toi/${nhiemVuId}`, {
    body: { phienBan, trangThai: than.trangThai ?? 'DANG_LAM', lyDoCham: than.lyDoCham ?? null, ngayDuKien: than.ngayDuKien ?? null },
  });
}

export async function guiHoanThanh(
  k: Khach,
  nhiemVuId: number,
  ngayXongThucTe: string,
  them: { phienBan?: number; lyDoCham?: string | null } = {},
): Promise<Response> {
  const phienBan = them.phienBan ?? (await layViec(k, nhiemVuId)).phienBan;
  return k.post(`/api/viec-cua-toi/${nhiemVuId}/gui`, { phienBan, deNghi: 'HOAN_THANH', ngayXongThucTe, lyDoCham: them.lyDoCham ?? null });
}

export async function guiKhongPhatSinh(k: Khach, nhiemVuId: number, lyDoKhongPhatSinh: string, phienBan?: number): Promise<Response> {
  const pb = phienBan ?? (await layViec(k, nhiemVuId)).phienBan;
  return k.post(`/api/viec-cua-toi/${nhiemVuId}/gui`, { phienBan: pb, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh });
}

export const themVanBan = (
  k: Khach,
  nhiemVuId: number,
  vb: { soVanBan?: string; ngayVanBan?: string; trichYeu?: string | null } = {},
): Promise<Response> =>
  k.post(`/api/viec-cua-toi/${nhiemVuId}/minh-chung`, {
    loai: 'VAN_BAN',
    soVanBan: vb.soVanBan ?? '01/KH-MAU',
    ngayVanBan: vb.ngayVanBan ?? '2026-03-02',
    trichYeu: vb.trichYeu === undefined ? 'Kế hoạch mẫu của bộ test' : vb.trichYeu,
  });

export const themDauMat = (k: Khach, nhiemVuId: number): Promise<Response> =>
  k.post(`/api/viec-cua-toi/${nhiemVuId}/minh-chung`, { loai: 'VAN_BAN_MAT' });

/** Thân thô application/pdf kèm X-Ten-Tep đã mã hóa URL, đúng cách trình duyệt gửi. */
export const tuyChonPdf = (tep: Buffer | string, tenTep = 'ke-hoach-mau.pdf', tc: TuyChonGoi = {}): TuyChonGoi => ({
  tho: { kieu: KIEU_PDF, noiDung: tep },
  ...tc,
  headers: { 'X-Ten-Tep': encodeURIComponent(tenTep), ...(tc.headers ?? {}) },
});

export const taiTep = (k: Khach, nhiemVuId: number, tep: Buffer = pdfMau(), tenTep?: string, tc: TuyChonGoi = {}): Promise<Response> =>
  k.goi('POST', `/api/viec-cua-toi/${nhiemVuId}/minh-chung/tep`, tuyChonPdf(tep, tenTep, tc));

export const ganTep = (k: Khach, minhChungId: number, tep: Buffer = pdfMau(), tenTep?: string, tc: TuyChonGoi = {}): Promise<Response> =>
  k.goi('PUT', `/api/minh-chung/${minhChungId}/tep`, tuyChonPdf(tep, tenTep, tc));

export const xoaMinhChung = (k: Khach, minhChungId: number): Promise<Response> => k.goi('DELETE', `/api/minh-chung/${minhChungId}`);

export const laySoLieuNen = async (k: Khach): Promise<SoLieuNen> => doi(await k.get('/api/so-lieu-nen/cua-toi'));

export async function luuSoLieuNen(
  k: Khach,
  so: { conPhaiThuHoiNghin: number | null; donTon: number | null; phienBan?: number },
): Promise<Response> {
  const phienBan = so.phienBan ?? (await laySoLieuNen(k)).phienBan;
  return k.goi('PUT', '/api/so-lieu-nen/cua-toi', { body: { phienBan, conPhaiThuHoiNghin: so.conPhaiThuHoiNghin, donTon: so.donTon } });
}

export async function guiSoLieuNen(k: Khach, phienBan?: number): Promise<Response> {
  return k.post('/api/so-lieu-nen/cua-toi/gui', { phienBan: phienBan ?? (await laySoLieuNen(k)).phienBan });
}

// Đợt 4 (ARCHITECTURE.md mục 19.3.5): số liệu nền chỉ gửi được khi phần 2 đã khai cho cả hai loại.
/** Hai điều kiện của phần 2 khi đơn vị chưa khai gì, đúng thứ tự trong `thieu` (sau các điều kiện của việc và hai ô số). */
export const THIEU_NHA_DAT = { ma: 'CHUA_KHAI_NHA_DAT', thongBao: 'Chưa khai nhà, đất dôi dư: thêm mục hoặc đánh dấu Đơn vị không có.' };
export const THIEU_DU_AN = { ma: 'CHUA_KHAI_DU_AN', thongBao: 'Chưa khai dự án, công trình tồn đọng: thêm mục hoặc đánh dấu Đơn vị không có.' };
export const THIEU_PHAN_2 = [THIEU_NHA_DAT, THIEU_DU_AN];
export const MA_THIEU_PHAN_2 = THIEU_PHAN_2.map((t) => t.ma);

/** Khai phần 2 theo cách ít việc nhất: đánh dấu "Đơn vị không có" cho cả hai loại. Không đụng tới bản ghi số liệu nền. */
export async function khaiPhan2KhongCo(k: Khach, loai: readonly ('NHA_DAT' | 'DU_AN')[] = ['NHA_DAT', 'DU_AN']): Promise<void> {
  for (const l of loai) doi(await k.goi('PUT', '/api/tai-san-cua-toi/khong-co', { body: { loai: l, khongCo: true } }));
}

// ---------- Thẩm định ----------

export const xacNhanViec = (
  k: Khach,
  viecId: number,
  than: { phienBan: number; daNhanBanMat?: boolean; camKetKhacNguoiNhap?: boolean },
): Promise<Response> => k.post(`/api/tham-dinh/viec/${viecId}/xac-nhan`, than);
export const traLaiViec = (k: Khach, viecId: number, phienBan: number, yKien = 'Đề nghị bổ sung minh chứng (mẫu).'): Promise<Response> =>
  k.post(`/api/tham-dinh/viec/${viecId}/tra-lai`, { phienBan, yKien });
export const huyXacNhanViec = (k: Khach, viecId: number, phienBan: number, lyDo = 'Xác nhận nhầm (mẫu).'): Promise<Response> =>
  k.post(`/api/tham-dinh/viec/${viecId}/huy-xac-nhan`, { phienBan, lyDo });

/** Đơn vị khai một việc tới trạng thái chờ xác nhận, có một văn bản kèm tệp PDF. Trả việc sau khi gửi. */
export async function khaiVaGui(k: Khach, nhiemVuId: number, ngayXong: string, lyDoCham: string | null = null): Promise<ViecChiTiet> {
  doi(await taiTep(k, nhiemVuId), 201);
  return doi<ViecChiTiet>(await guiHoanThanh(k, nhiemVuId, ngayXong, { lyDoCham }));
}
