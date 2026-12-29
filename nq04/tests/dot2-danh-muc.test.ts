// Đợt 2: danh mục 79 nhiệm vụ và tập việc của từng loại đơn vị (ARCHITECTURE.md mục 17.2, 17.3.1; đặc tả mục 6, 15).
// Tiêu chí đạt của đợt 2: "Đủ 79 việc, đúng thời hạn; mỗi loại đơn vị chỉ thấy đúng việc của mình".
//
// Bảng THOI_HAN dưới đây do người kiểm toán CHÉP TAY từ cột "Thời hạn" của mục 6 đặc tả, không sinh từ tệp JSON của kho:
// tệp JSON sai một ngày thì test này hỏng. Nội dung nhiệm vụ không chép vào đây; thay vào đó ghim mã băm của toàn bộ
// bốn cột (mã, nhiệm vụ, thời hạn, cần nộp) đã được đối chiếu từng chữ với đặc tả ở ngoài kho.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DanhMucNhiemVu, NhiemVu, ViecCuaDonVi } from '@/core/kieu';
import { phanLoaiDonVi, viecCuaDonVi } from '@/core/viec';
import { doi, idNhiemVu, khoiTaoDanhMuc, pdfMau, taiTep, themDauMat, themVanBan } from './helpers/dot-2';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');

/** [mã nhóm, mục của CTr 27, số nhiệm vụ] theo thứ tự mục 6.1 đến 6.14 của đặc tả. */
const NHOM: [string, string, number][] = [
  ['CHUNG', 'IV.14', 10],
  ['BCD', 'IV.1', 6],
  ['HDND', 'IV.2', 3],
  ['UBND', 'IV.3', 10],
  ['CA', 'IV.4', 5],
  ['VKS', 'IV.5', 6],
  ['TA', 'IV.6', 6],
  ['BNC', 'IV.7', 7],
  ['BTC', 'IV.8', 6],
  ['UBKT', 'IV.9', 5],
  ['TGDV', 'IV.10', 6],
  ['VPTU', 'IV.11', 3],
  ['MTTQ', 'IV.12', 3],
  ['TCT', 'IV.13', 3],
];

/**
 * Cột "Thời hạn" của mục 6 đặc tả, chép tay. 'Q' = "Mỗi quý" (kể cả "Không ghi hạn, theo dõi mỗi quý"), 'N' = "Mỗi năm",
 * 'dd/mm/yyyy' = chỉ có ngày, 'dd/mm/yyyy+Q' = "ngày, sau đó mỗi quý".
 */
const THOI_HAN: Record<string, string> = {
  'CHUNG-01': '30/06/2026', 'CHUNG-02': '30/06/2026', 'CHUNG-03': '30/09/2026+Q', 'CHUNG-04': 'Q', 'CHUNG-05': '31/12/2026',
  'CHUNG-06': 'Q', 'CHUNG-07': 'Q', 'CHUNG-08': 'Q', 'CHUNG-09': 'Q', 'CHUNG-10': 'Q',
  'BCD-01': 'Q', 'BCD-02': 'Q', 'BCD-03': 'Q', 'BCD-04': '30/06/2026', 'BCD-05': 'Q', 'BCD-06': 'Q',
  'HDND-01': '31/12/2026', 'HDND-02': 'Q', 'HDND-03': 'Q',
  'UBND-01': 'Q', 'UBND-02': '31/12/2026', 'UBND-03': '30/09/2026+Q', 'UBND-04': '31/12/2026+Q', 'UBND-05': 'Q',
  'UBND-06': 'Q', 'UBND-07': 'Q', 'UBND-08': '31/12/2026+Q', 'UBND-09': 'Q', 'UBND-10': 'N',
  'CA-01': '31/12/2026', 'CA-02': 'Q', 'CA-03': 'Q', 'CA-04': 'Q', 'CA-05': 'Q',
  'VKS-01': '31/12/2027', 'VKS-02': 'Q', 'VKS-03': 'Q', 'VKS-04': 'Q', 'VKS-05': 'Q', 'VKS-06': 'Q',
  'TA-01': '31/12/2026', 'TA-02': 'Q', 'TA-03': 'Q', 'TA-04': 'Q', 'TA-05': 'Q', 'TA-06': 'Q',
  'BNC-01': '30/06/2026', 'BNC-02': '30/06/2026', 'BNC-03': 'Q', 'BNC-04': 'Q', 'BNC-05': 'Q', 'BNC-06': 'Q', 'BNC-07': 'Q',
  'BTC-01': '30/09/2026', 'BTC-02': '31/12/2026', 'BTC-03': '31/12/2026', 'BTC-04': '31/12/2026', 'BTC-05': 'Q', 'BTC-06': 'Q',
  'UBKT-01': '31/12/2026', 'UBKT-02': 'Q', 'UBKT-03': 'Q', 'UBKT-04': 'Q', 'UBKT-05': 'Q',
  'TGDV-01': '30/06/2026+Q', 'TGDV-02': '30/09/2026', 'TGDV-03': '30/06/2026', 'TGDV-04': '31/12/2026', 'TGDV-05': 'Q', 'TGDV-06': 'Q',
  'VPTU-01': '31/12/2026', 'VPTU-02': 'Q', 'VPTU-03': 'N',
  'MTTQ-01': 'Q', 'MTTQ-02': '31/12/2027', 'MTTQ-03': 'Q',
  'TCT-01': 'N', 'TCT-02': '31/12/2026', 'TCT-03': 'Q',
};

/** 'dd/mm/yyyy+Q' → hanNgay và chuKy theo quy tắc quy đổi ở mục 17.2. */
function quyDoi(t: string): { hanNgay: string | null; chuKy: 'KHONG' | 'MOI_QUY' | 'MOI_NAM' } {
  if (t === 'Q') return { hanNgay: null, chuKy: 'MOI_QUY' };
  if (t === 'N') return { hanNgay: null, chuKy: 'MOI_NAM' };
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(\+Q)?$/.exec(t);
  if (!m) throw new Error(`Bảng THOI_HAN sai: ${t}`);
  return { hanNgay: `${m[3]}-${m[2]}-${m[1]}`, chuKy: m[4] ? 'MOI_QUY' : 'KHONG' };
}

const maCua = (ds: readonly { ma: string }[]): string[] => ds.map((n) => n.ma);
const maNhom = (tienTo: string): string[] => Object.keys(THOI_HAN).filter((m) => m.startsWith(`${tienTo}-`));
const coHan = (ma: string): boolean => quyDoi(THOI_HAN[ma]!).hanNgay !== null;
const theoChuKy = (ma: string, ck: string): boolean => quyDoi(THOI_HAN[ma]!).chuKy === ck;

let bo: BoThu;
let danCu: DanCu;
let lanhDao: Khach;
let danhMuc: DanhMucNhiemVu;
let tatCa: NhiemVu[];

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  await khoiTaoDanhMuc(bo);
  lanhDao = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  danhMuc = doi<DanhMucNhiemVu>(await lanhDao.get('/api/nhiem-vu'));
  tatCa = danhMuc.nhom.flatMap((n) => n.nhiemVu);
});
afterAll(() => bo.dong());

describe('Bảng kỳ vọng của test tự nó đúng với các con số của đặc tả mục 6', () => {
  it('79 mã, 14 nhóm với số việc 10, 6, 3, 10, 5, 6, 6, 7, 6, 5, 6, 3, 3, 3; mã đánh số liền từ 01', () => {
    expect(Object.keys(THOI_HAN)).toHaveLength(79);
    expect(NHOM).toHaveLength(14);
    expect(NHOM.reduce((t, n) => t + n[2], 0)).toBe(79);
    for (const [ma, , so] of NHOM) {
      expect(maNhom(ma), ma).toEqual(Array.from({ length: so }, (_, i) => `${ma}-${String(i + 1).padStart(2, '0')}`));
    }
    expect(new Set(NHOM.map((n) => n[1])).size).toBe(14);
  });

  it('27 việc có thời hạn: 7 việc hạn 30/06/2026, 4 việc hạn 30/09/2026, 14 việc hạn 31/12/2026, 2 việc hạn 31/12/2027 (VKS-01, MTTQ-02)', () => {
    const han = Object.entries(THOI_HAN).filter(([m]) => coHan(m));
    expect(han).toHaveLength(27);
    const dem = (ngay: string) => han.filter(([, t]) => t.startsWith(ngay)).map(([m]) => m);
    expect(dem('30/06/2026')).toEqual(['CHUNG-01', 'CHUNG-02', 'BCD-04', 'BNC-01', 'BNC-02', 'TGDV-01', 'TGDV-03']);
    expect(dem('30/09/2026')).toEqual(['CHUNG-03', 'UBND-03', 'BTC-01', 'TGDV-02']);
    expect(dem('31/12/2026')).toHaveLength(14);
    expect(dem('31/12/2027')).toEqual(['VKS-01', 'MTTQ-02']);
    // 25 việc đến hạn trước hết năm 2026 (đặc tả, dòng tổng cuối mục 6).
    expect(han.filter(([, t]) => t.includes('/2026'))).toHaveLength(25);
    // 10 việc chung, 69 việc giao riêng.
    expect(maNhom('CHUNG')).toHaveLength(10);
    expect(Object.keys(THOI_HAN).filter((m) => !m.startsWith('CHUNG-'))).toHaveLength(69);
  });
});

describe('Danh mục đã nạp so với đặc tả mục 6', () => {
  it('đủ 14 nhóm đúng thứ tự, đúng mục; cờ mienViecChung chỉ ở UBND, laCuaBan chỉ ở BNC, laViecChung chỉ ở CHUNG', () => {
    expect(danhMuc.nhom.map((n) => [n.ma, n.muc, n.nhiemVu.length])).toEqual(NHOM);
    expect(maCua(danhMuc.nhom.filter((n) => n.laViecChung))).toEqual(['CHUNG']);
    expect(maCua(danhMuc.nhom.filter((n) => n.mienViecChung))).toEqual(['UBND']);
    expect(maCua(danhMuc.nhom.filter((n) => n.laCuaBan))).toEqual(['BNC']);
    // Mục 6.2 đặc tả: nhóm Ban Chỉ đạo do Ban Nội chính nhập thay.
    expect(danhMuc.nhom.filter((n) => n.ghiChu !== null).map((n) => [n.ma, n.ghiChu])).toEqual([['BCD', 'Ban Nội chính nhập thay']]);
    // Tên nhóm (dữ liệu danh mục, tiêu đề mục 6.x bỏ phần trong ngoặc): ghim mã băm đã đối chiếu với đặc tả.
    expect(createHash('sha256').update(danhMuc.nhom.map((n) => n.ten).join('\n')).digest('hex')).toBe(
      '7951860519cbadbb6929da862ec520408a9c7b8009007c0dcc0b4f0873019943',
    );
  });

  it('đủ 79 nhiệm vụ, đúng thứ tự; TỪNG việc đúng thời hạn và chu kỳ so với bảng chép tay từ đặc tả', () => {
    expect(maCua(tatCa)).toEqual(Object.keys(THOI_HAN));
    for (const v of tatCa) {
      expect({ ma: v.ma, hanNgay: v.hanNgay, chuKy: v.chuKy }, v.ma).toEqual({ ma: v.ma, ...quyDoi(THOI_HAN[v.ma]!) });
      expect(v.nhomMa, v.ma).toBe(v.ma.split('-')[0]);
    }
    expect(tatCa.filter((v) => v.hanNgay !== null)).toHaveLength(27);
    expect(danhMuc.dem).toEqual({ tong: 79, viecChung: 10, viecRieng: 69, coThoiHan: 27, moiQuy: 54, moiNam: 3 });
    expect(maCua(tatCa.filter((v) => v.chuKy === 'MOI_NAM'))).toEqual(['UBND-10', 'VPTU-03', 'TCT-01']);
    expect(maCua(tatCa.filter((v) => v.chuKy === 'MOI_QUY' && v.hanNgay !== null))).toEqual(['CHUNG-03', 'UBND-03', 'UBND-04', 'UBND-08', 'TGDV-01']);
    expect(tatCa.filter((v) => v.chuKy === 'KHONG')).toHaveLength(22);
    // Không việc nào vừa không hạn vừa không lặp lại (sẽ không hiện ở danh sách nào).
    expect(tatCa.filter((v) => v.hanNgay === null && v.chuKy === 'KHONG')).toEqual([]);
  });

  it('chữ "thời hạn" hiện cho người dùng (thoiHanGhi) nói đúng ngày của hanNgay và đúng chu kỳ', () => {
    for (const v of tatCa) {
      const q = quyDoi(THOI_HAN[v.ma]!);
      if (q.hanNgay) {
        const [nam, thang, ngay] = q.hanNgay.split('-').map(Number);
        expect(v.thoiHanGhi.startsWith(`${ngay}/${thang}/${nam}`), `${v.ma}: ${v.thoiHanGhi}`).toBe(true);
        expect(v.thoiHanGhi.endsWith(', sau đó mỗi quý'), v.ma).toBe(q.chuKy === 'MOI_QUY');
      } else {
        expect(v.thoiHanGhi, v.ma).toMatch(q.chuKy === 'MOI_NAM' ? /^Mỗi năm$/ : /^(Mỗi quý|Không ghi hạn, theo dõi mỗi quý)$/);
      }
    }
    expect(maCua(tatCa.filter((v) => v.thoiHanGhi.startsWith('Không ghi hạn')))).toEqual(['UBND-01']);
  });

  it('batBuocBanPdf chỉ CHUNG-01; chiDanhDauMat chỉ VPTU-01; tên rút gọn chỉ có ở 10 việc chung', () => {
    expect(maCua(tatCa.filter((v) => v.batBuocBanPdf))).toEqual(['CHUNG-01']);
    expect(maCua(tatCa.filter((v) => v.chiDanhDauMat))).toEqual(['VPTU-01']);
    expect(maCua(tatCa.filter((v) => v.tenRutGon !== null))).toEqual(maNhom('CHUNG'));
    expect(tatCa.filter((v) => v.laViecChung).length).toBe(10);
  });

  it('nội dung bốn cột (mã, nhiệm vụ, thời hạn, cần nộp) của 79 việc khớp TỪNG CHỮ với đặc tả, trừ đúng một chỗ đã ghi ở kiến trúc 17.11', () => {
    const bam = (ds: NhiemVu[]) =>
      createHash('sha256')
        .update(ds.map((v) => [v.ma, v.noiDung, v.thoiHanGhi, v.canNop].join('|')).join('\n'))
        .digest('hex');
    // Mã băm của tệp trong kho, đo ngày kiểm toán.
    expect(bam(tatCa)).toBe('4f1bf8280c2e73f2aac54488268912b6015394bfcb8833744e56fb9daa5e2e8a');
    // Chỗ khác duy nhất: ô "Cần nộp" của CHUNG-02, đặc tả ghi "(mục 7)" là số mục của tệp đặc tả; hệ thống ghi rõ tên mục.
    const chung02 = tatCa.find((v) => v.ma === 'CHUNG-02')!;
    expect(chung02.canNop).toBe('Danh mục từng mục (dự án tồn đọng và nhà, đất dôi dư)');
    // Trả ô đó về nguyên văn đặc tả thì mã băm bằng đúng mã băm tính trên bảng mục 6 của đặc tả (đo ở ngoài kho).
    const nhuDacTa = tatCa.map((v) => (v.ma === 'CHUNG-02' ? { ...v, canNop: 'Danh mục từng mục (mục 7)' } : v));
    expect(bam(nhuDacTa)).toBe('a0eb7113e249f12c8d5b25ebc653f35b9d0840389fd59866cf6339f5b210fa7b');
  });

  it('không nội dung nhiệm vụ nào có thẻ HTML hay ký tự điều khiển; VPTU-01 chỉ báo tình trạng', () => {
    for (const v of tatCa) {
      for (const chu of [v.noiDung, v.canNop, v.thoiHanGhi, v.tenRutGon ?? '']) {
        expect(/[<>\u0000-\u001f\u007f]/.test(chu), `${v.ma}: ${chu}`).toBe(false);
      }
    }
    expect(tatCa.find((v) => v.ma === 'VPTU-01')!.canNop).toBe('Chỉ báo tình trạng, không tải văn bản');
  });

  it('tệp dữ liệu gốc chỉ có một khóa "nhom" và khớp với danh mục API trả về (không trường thừa, không việc ẩn)', () => {
    const goc = JSON.parse(readFileSync(path.join(GOC, 'prisma/du-lieu-goc/danh-muc-nhiem-vu.json'), 'utf8')) as {
      nhom: { ma: string; nhiemVu: Record<string, unknown>[] }[];
    };
    expect(Object.keys(goc)).toEqual(['nhom']);
    expect(goc.nhom.flatMap((n) => n.nhiemVu.map((v) => v.ma))).toEqual(maCua(tatCa));
    for (const v of goc.nhom.flatMap((n) => n.nhiemVu)) {
      expect(Object.keys(v).sort(), String(v.ma)).toEqual(
        ['batBuocBanPdf', 'canNop', 'chiDanhDauMat', 'chuKy', 'hanNgay', 'ma', 'noiDung', 'tenRutGon', 'thoiHanGhi'].sort(),
      );
    }
  });
});

describe('Khởi tạo danh mục (mục 17.2)', () => {
  it('kỳ số liệu nền: năm 2026, đến 31/12/2026, hạn nộp 15/03/2027, đang mở; đúng một kỳ', async () => {
    const ky = await bo.db.kyBaoCao.findMany();
    expect(ky).toHaveLength(1);
    expect(ky[0]).toMatchObject({ loai: 'SO_LIEU_NEN', nam: 2026, quy: 0, tuNgay: null, denNgay: '2026-12-31', hanNop: '2027-03-15', trangThai: 'DANG_MO' });
  });

  it('gọi lại: không nạp thêm, không ghi thêm nhật ký; danh mục quản trị đã sửa trong CSDL KHÔNG bị ghi đè', async () => {
    const rieng = await dungUngDung();
    try {
      expect(await rieng.dv.danhMuc.khoiTao()).toEqual({ soNhom: 14, soNhiemVu: 79, daTaoKy: true });
      const id = await idNhiemVu(rieng.db, 'CHUNG-05');
      await rieng.db.nhiemVu.update({ where: { id }, data: { hanNgay: '2027-01-31', thoiHanGhi: '31/1/2027' } });
      for (let i = 0; i < 3; i++) expect(await rieng.dv.danhMuc.khoiTao()).toEqual({ soNhom: 0, soNhiemVu: 0, daTaoKy: false });
      // Dựng lại dịch vụ như khi máy chủ khởi động lại: vẫn không ghi đè.
      expect(await rieng.khoiDongLai().dv.danhMuc.khoiTao()).toEqual({ soNhom: 0, soNhiemVu: 0, daTaoKy: false });
      expect((await rieng.db.nhiemVu.findUniqueOrThrow({ where: { id } })).hanNgay).toBe('2027-01-31');
      expect([await rieng.db.nhomNhiemVu.count(), await rieng.db.nhiemVu.count(), await rieng.db.kyBaoCao.count()]).toEqual([14, 79, 1]);
      expect(await rieng.db.nhatKy.count({ where: { hanhDong: 'danh_muc.khoi_tao' } })).toBe(1);
      // Mất kỳ số liệu nền (bản cũ) mà danh mục còn: chỉ tạo lại kỳ, không nạp lại danh mục.
      await rieng.db.kyBaoCao.deleteMany();
      expect(await rieng.dv.danhMuc.khoiTao()).toEqual({ soNhom: 0, soNhiemVu: 0, daTaoKy: true });
      expect(await rieng.db.nhiemVu.count()).toBe(79);
    } finally {
      await rieng.dong();
    }
  });

  it('việc đã ẩn (anTuLuc) không còn trong danh mục trả về, và đơn vị không còn mở được việc đó', async () => {
    const rieng = await dungUngDung();
    try {
      const dc = await dungDanCu(rieng);
      await khoiTaoDanhMuc(rieng);
      const id = await idNhiemVu(rieng.db, 'CHUNG-05');
      const a = await vao(rieng.app, dc.donViA.tenDangNhap, dc.donViA.matKhau);
      expect((await a.get(`/api/viec-cua-toi/${id}`)).status).toBe(200);
      await rieng.db.nhiemVu.update({ where: { id }, data: { anTuLuc: new Date() } });
      const ld = await vao(rieng.app, dc.lanhDao.tenDangNhap, dc.lanhDao.matKhau);
      const dm = doi<DanhMucNhiemVu>(await ld.get('/api/nhiem-vu'));
      expect(dm.dem.tong).toBe(78);
      expect(maCua(dm.nhom.flatMap((n) => n.nhiemVu))).not.toContain('CHUNG-05');
      const res = await a.get(`/api/viec-cua-toi/${id}`);
      expect([res.status, maLoi(res)]).toEqual([404, 'NOT_FOUND']);
      expect(maCua(doi<ViecCuaDonVi>(await a.get('/api/viec-cua-toi')).coThoiHan.map((v) => v.nhiemVu))).toEqual(['CHUNG-01', 'CHUNG-02', 'CHUNG-03']);
    } finally {
      await rieng.dong();
    }
  });
});

describe('Tập việc theo loại đơn vị: hàm thuần viecCuaDonVi(), phanLoaiDonVi() (mục 17.3.1)', () => {
  const viec = (muc: string[]): string[] => maCua(viecCuaDonVi(muc, danhMuc.nhom));
  const chung = (): string[] => maNhom('CHUNG');

  it('xã, phường và sở, ngành (không có mục việc riêng): đúng 10 việc chung, nhập số, không phải đơn vị của Ban', () => {
    expect(viec([])).toEqual(chung());
    expect(phanLoaiDonVi([], danhMuc.nhom)).toEqual({ nhapSo: true, laDonViCuaBan: false });
  });

  it('từng nhóm riêng trong 13 nhóm: việc chung + đúng việc của nhóm đó; riêng nhóm UBND thì KHÔNG có việc chung và không nhập số', () => {
    for (const [ma, muc] of NHOM.slice(1)) {
      const loai = phanLoaiDonVi([muc], danhMuc.nhom);
      if (ma === 'UBND') {
        expect(viec([muc]), ma).toEqual(maNhom('UBND'));
        expect(loai).toEqual({ nhapSo: false, laDonViCuaBan: false });
      } else {
        expect(viec([muc]), ma).toEqual([...chung(), ...maNhom(ma)]);
        expect(loai, ma).toEqual({ nhapSo: true, laDonViCuaBan: ma === 'BNC' });
      }
    }
  });

  it('đơn vị hai nhóm: IV.7 và IV.1 (Ban Nội chính nhập thay Ban Chỉ đạo) có việc chung + BCD + BNC theo thứ tự danh mục, là đơn vị của Ban', () => {
    for (const muc of [['IV.7', 'IV.1'], ['IV.1', 'IV.7']]) {
      expect(viec(muc)).toEqual([...chung(), ...maNhom('BCD'), ...maNhom('BNC')]);
      expect(phanLoaiDonVi(muc, danhMuc.nhom)).toEqual({ nhapSo: true, laDonViCuaBan: true });
    }
    // Chỉ có IV.1 thì không phải đơn vị của Ban.
    expect(phanLoaiDonVi(['IV.1'], danhMuc.nhom).laDonViCuaBan).toBe(false);
    // UBND kèm một nhóm khác: vẫn miễn việc chung.
    expect(viec(['IV.3', 'IV.8'])).toEqual([...maNhom('UBND'), ...maNhom('BTC')]);
    expect(phanLoaiDonVi(['IV.3', 'IV.7'], danhMuc.nhom)).toEqual({ nhapSo: false, laDonViCuaBan: true });
  });

  it('mục lạ, mục trùng, mục của chính nhóm việc chung, mục viết gần giống: không cho thêm việc nào', () => {
    for (const muc of [['IV.99'], ['IV.14'], ['iv.8'], ['IV.8 '], ['IV.80'], ['IV'], [''], ['IV.1x'], ['__proto__'], ['IV.14', 'IV.99']]) {
      expect(viec(muc), JSON.stringify(muc)).toEqual(chung());
      expect(phanLoaiDonVi(muc, danhMuc.nhom)).toEqual({ nhapSo: true, laDonViCuaBan: false });
    }
    expect(viec(['IV.8', 'IV.8'])).toEqual([...chung(), ...maNhom('BTC')]);
    // IV.1 không được nhận nhầm IV.10, IV.11, IV.12, IV.13, IV.14.
    expect(viec(['IV.1'])).toEqual([...chung(), ...maNhom('BCD')]);
    expect(viec(['IV.10'])).toEqual([...chung(), ...maNhom('TGDV')]);
  });

  it('mọi tổ hợp một hoặc hai nhóm: tập việc luôn là hợp của các nhóm được giao, không bao giờ rộng hơn', () => {
    const muc = NHOM.slice(1).map((n) => n[1]);
    for (const a of muc) {
      for (const b of muc) {
        const duoc = new Set(viec([a, b]));
        const nhomDuoc = NHOM.filter((n) => n[1] === a || n[1] === b).map((n) => n[0]);
        const mienChung = nhomDuoc.includes('UBND');
        const mongDoi = new Set([...(mienChung ? [] : chung()), ...nhomDuoc.flatMap(maNhom)]);
        expect(duoc, `${a}+${b}`).toEqual(mongDoi);
      }
    }
  });
});

describe('Tập việc theo loại đơn vị: qua API, với đơn vị thật trong CSDL', () => {
  interface Loai {
    ten: string;
    tenDangNhap: string;
    loai: 'XA_PHUONG' | 'SO_NGANH' | 'CO_QUAN_RIENG';
    muc: string | null;
    nhom: string[];
    nhapSo: boolean;
    cuaBan: boolean;
  }
  const CAC_LOAI: Loai[] = [
    { ten: 'Xã Mẫu danh mục', tenDangNhap: 'dux_dm_xa', loai: 'XA_PHUONG', muc: null, nhom: ['CHUNG'], nhapSo: true, cuaBan: false },
    { ten: 'Phường Mẫu danh mục', tenDangNhap: 'dux_dm_phuong', loai: 'XA_PHUONG', muc: null, nhom: ['CHUNG'], nhapSo: true, cuaBan: false },
    { ten: 'Sở Mẫu danh mục', tenDangNhap: 'dux_dm_so', loai: 'SO_NGANH', muc: null, nhom: ['CHUNG'], nhapSo: true, cuaBan: false },
    ...NHOM.slice(1).map(
      ([ma, muc]): Loai => ({
        ten: `Cơ quan Mẫu ${ma}`,
        tenDangNhap: `dux_dm_${ma.toLowerCase()}`,
        loai: 'CO_QUAN_RIENG',
        muc,
        nhom: ma === 'UBND' ? ['UBND'] : ['CHUNG', ma],
        nhapSo: ma !== 'UBND',
        cuaBan: ma === 'BNC',
      }),
    ),
    { ten: 'Cơ quan Mẫu hai nhóm', tenDangNhap: 'dux_dm_hai', loai: 'CO_QUAN_RIENG', muc: 'IV.7,IV.1', nhom: ['CHUNG', 'BCD', 'BNC'], nhapSo: true, cuaBan: true },
  ];
  const khach = new Map<string, Khach>();
  const idDonVi = new Map<string, number>();

  beforeAll(async () => {
    for (const l of CAC_LOAI) {
      const tk = await taoDonViCoTaiKhoan(bo.db, l.ten, l.tenDangNhap, { loai: l.loai, mucViecRieng: l.muc });
      idDonVi.set(l.tenDangNhap, tk.donViId!);
      khach.set(l.tenDangNhap, await vao(bo.app, tk.tenDangNhap, tk.matKhau));
    }
  });

  for (const l of CAC_LOAI) {
    it(`${l.ten} (${l.muc ?? 'không có việc riêng'}): chỉ thấy việc của ${l.nhom.join(' + ')}`, async () => {
      const k = khach.get(l.tenDangNhap)!;
      const mongDoi = l.nhom.flatMap(maNhom);
      const v = doi<ViecCuaDonVi>(await k.get('/api/viec-cua-toi'));
      expect(v.donVi).toMatchObject({ id: idDonVi.get(l.tenDangNhap), ten: l.ten, loai: l.loai });
      expect([v.nhapSo, v.laDonViCuaBan]).toEqual([l.nhapSo, l.cuaBan]);
      expect(maCua(v.coThoiHan.map((x) => x.nhiemVu))).toEqual(mongDoi.filter(coHan));
      expect(maCua(v.moiQuy)).toEqual(mongDoi.filter((m) => theoChuKy(m, 'MOI_QUY')));
      expect(maCua(v.moiNam)).toEqual(mongDoi.filter((m) => theoChuKy(m, 'MOI_NAM')));
      // Chưa khai gì: mọi việc là "Chưa có số liệu", phienBan 0, không có id.
      for (const x of v.coThoiHan) expect([x.id, x.tinhTrang, x.trangThai, x.phienBan]).toEqual([null, 'CHUA_CO_SO_LIEU', null, 0]);

      // Gõ thẳng mã của TỪNG việc trong 79 việc: việc của mình và có thời hạn → 200; còn lại → 404, không lộ gì.
      for (const nv of tatCa) {
        const res = await k.get(`/api/viec-cua-toi/${nv.id}`);
        const duoc = mongDoi.includes(nv.ma) && coHan(nv.ma);
        expect(res.status, `${l.tenDangNhap} mở ${nv.ma}`).toBe(duoc ? 200 : 404);
        if (!duoc) expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Không tìm thấy việc này.' } });
      }
    });
  }

  it('việc ngoài tập (kể cả việc không có thời hạn của chính mình): mọi lệnh ghi đều 404 và không tạo bản ghi, minh chứng, tệp, bản nháp nào', async () => {
    const xa = khach.get('dux_dm_xa')!;
    const ubnd = khach.get('dux_dm_ubnd')!;
    const [btc01, chung01, chung04, ubnd01] = [
      await idNhiemVu(bo.db, 'BTC-01'),
      await idNhiemVu(bo.db, 'CHUNG-01'),
      await idNhiemVu(bo.db, 'CHUNG-04'),
      await idNhiemVu(bo.db, 'UBND-01'),
    ];
    const truoc = [await bo.db.viecDonVi.count(), await bo.db.minhChung.count(), await bo.db.tep.count(), await bo.db.banNhap.count(), await bo.db.nhatKy.count()];
    const thu: [Khach, number, string][] = [
      [xa, btc01, 'xã mở việc của Ban Tổ chức'],
      [xa, chung04, 'xã mở việc chung không có thời hạn'],
      [ubnd, chung01, 'UBND (miễn việc chung) mở CHUNG-01'],
      [ubnd, ubnd01, 'UBND mở việc mỗi quý của chính mình'],
      [xa, 999_999, 'mã không tồn tại'],
    ];
    for (const [k, id, ten] of thu) {
      const ds = [
        await k.goi('PUT', `/api/viec-cua-toi/${id}`, { body: { phienBan: 0, trangThai: 'DANG_LAM', lyDoCham: 'Lý do mẫu', ngayDuKien: '2099-12-31' } }),
        await k.post(`/api/viec-cua-toi/${id}/gui`, { phienBan: 0, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: 'Lý do mẫu' }),
        await k.post(`/api/viec-cua-toi/${id}/gui`, { phienBan: 0, deNghi: 'HOAN_THANH', ngayXongThucTe: '2026-01-05', lyDoCham: null }),
        await themVanBan(k, id, { ngayVanBan: '2026-01-05' }),
        await themDauMat(k, id),
        await taiTep(k, id, pdfMau(ten)),
        await k.goi('PUT', `/api/ban-nhap/viec:${id}`, { body: { duLieu: { a: 1 } } }),
        await k.get(`/api/ban-nhap/viec:${id}`),
        await k.goi('DELETE', `/api/ban-nhap/viec:${id}`),
      ];
      for (const [i, res] of ds.entries()) {
        expect([res.status, maLoi(res), cauLoi(res)], `${ten}, lệnh ${i}`).toEqual([404, 'NOT_FOUND', 'Không tìm thấy việc này.']);
      }
    }
    expect([await bo.db.viecDonVi.count(), await bo.db.minhChung.count(), await bo.db.tep.count(), await bo.db.banNhap.count(), await bo.db.nhatKy.count()]).toEqual(truoc);
  });

  it('Thẩm định, Lãnh đạo xem việc của một đơn vị: cũng chỉ đúng tập việc của đơn vị đó; việc ngoài tập → 404', async () => {
    const td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
    for (const k of [td, lanhDao]) {
      for (const l of [CAC_LOAI[0]!, CAC_LOAI.find((x) => x.tenDangNhap === 'dux_dm_ubnd')!, CAC_LOAI.at(-1)!]) {
        const id = idDonVi.get(l.tenDangNhap)!;
        const mongDoi = l.nhom.flatMap(maNhom);
        const v = doi<ViecCuaDonVi>(await k.get(`/api/don-vi/${id}/viec`));
        expect(maCua(v.coThoiHan.map((x) => x.nhiemVu))).toEqual(mongDoi.filter(coHan));
        expect([v.nhapSo, v.laDonViCuaBan]).toEqual([l.nhapSo, l.cuaBan]);
        for (const nv of tatCa.filter((x) => ['CHUNG-01', 'CHUNG-04', 'BTC-01', 'UBND-02', 'BNC-01', 'BCD-04'].includes(x.ma))) {
          const res = await k.get(`/api/don-vi/${id}/viec/${nv.id}`);
          expect(res.status, `${l.tenDangNhap} / ${nv.ma}`).toBe(mongDoi.includes(nv.ma) && coHan(nv.ma) ? 200 : 404);
        }
      }
      const khongCo = await k.get('/api/don-vi/999999/viec');
      expect([khongCo.status, maLoi(khongCo)]).toEqual([404, 'NOT_FOUND']);
    }
  });

  it('GET /api/nhiem-vu: Quản trị xem được danh mục (danh_muc.xem); đơn vị thì không (403), chưa đăng nhập 401', async () => {
    const qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
    expect(doi<DanhMucNhiemVu>(await qt.get('/api/nhiem-vu')).dem.tong).toBe(79);
    expect((await khach.get('dux_dm_xa')!.get('/api/nhiem-vu')).status).toBe(403);
    expect((await new Khach(bo.app).get('/api/nhiem-vu')).status).toBe(401);
    // Không nhận tham số lạ.
    expect((await qt.get('/api/nhiem-vu?an=1')).status).toBe(400);
  });
});
