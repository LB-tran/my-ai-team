// Đợt 2: dữ liệu mẫu có việc, minh chứng, tệp, số liệu nền (ARCHITECTURE.md mục 17.3.13, 17.11 điểm 4, 5, 17; đặc tả mục 14).
// Nạp bằng ĐÚNG các tệp trong mocks/ như lệnh `npm run du-lieu-mau`, vào CSDL tạm và kho tệp tạm ngoài kho mã.
// Mật khẩu tạm chỉ tồn tại trong bộ nhớ lúc chạy.
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, inject, it } from 'vitest';
import type { DonViTomTat, SoLieuNen, ViecCuaDonVi } from '@/core/kieu';
import { CAC_TINH_TRANG_VIEC, CAC_TRANG_THAI_BAO_CAO } from '@/core/kieu';
import type { KetQuaNapMau, VaoNapMau, VaoTaiSanMau } from '@/services/du-lieu-mau-service';
import { datNgay, doi, veDongHoThat } from './helpers/dot-2';
import { matKhauMoi } from './helpers/du-lieu';
import { Khach, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const docTho = (ten: string): Buffer => readFileSync(path.join(GOC, 'mocks', ten));
const docJson = (ten: string): unknown => JSON.parse(docTho(ten).toString('utf8'));
/**
 * Năm tệp của đợt 2 và tệp tai-san-mau.json của đợt 4 trong tám tệp mà scripts/du-lieu-mau.ts đọc. Hai tệp của đợt 3
 * (bao-cao-mau.json, tep-minh-hoa-2.pdf) được nạp và thử ở tests/dot3-du-lieu-mau.test.ts; ở đây không đưa vào, nên kết quả
 * luôn có 0 báo cáo quý.
 *
 * Đổi ở đợt 4 (ghi trong AUDIT.md): số liệu nền mẫu chỉ gửi được khi phần 2 đã khai, nên phải nạp kèm tai-san-mau.json.
 * Tệp này có ngày giả lập 15/7/2027, nên trong lúc nạp các bước đi theo các mốc giả lập (không còn theo "hôm nay" của test),
 * và kết quả báo canDatNgayGiaLap = 2027-07-15. Nạp xong đồng hồ nghiệp vụ trở về "hôm nay" của test. Thêm 24 mục dự án,
 * nhà đất (kể cả 1 mục đã bỏ), 8 dòng "Đơn vị không có", 5 minh chứng của mục (3 văn bản, 2 tệp): tổng minh chứng 30 + 5 = 35,
 * tổng tệp 12 + 2 = 14.
 *
 * Số đếm dưới đây đếm tay từ mocks/ (lượt kiểm toán đợt 3): 56 việc đã khai (22 hoàn thành, 3 không phát sinh, 7 chờ xác
 * nhận hoàn thành, 2 chờ xác nhận không phát sinh, 2 trả lại, 10 đang làm, 10 chưa làm); 30 minh chứng, trong đó 12 có tệp
 * (10 văn bản kèm tệp, 2 chỉ có tệp); 11 số liệu nền (8 đã xác nhận, 1 nháp, 1 đã gửi, 1 trả lại). Đợt 3 thêm việc và số
 * liệu nền đã xác nhận cho vài đơn vị mẫu để các đơn vị đó gửi được báo cáo quý (kiến trúc mục 18.10).
 */
const docMocks = (): Required<VaoNapMau> & Required<VaoTaiSanMau> => ({
  donVi: docJson('don-vi-mau.json'),
  taiKhoanBan: docJson('tai-khoan-ban-mau.json'),
  viec: docJson('viec-mau.json'),
  soLieuNen: docJson('so-lieu-nen-mau.json'),
  tepMinhHoa: docTho('tep-minh-hoa.pdf'),
  // Đợt 4 (mục 19.3.5, 19.9): số liệu nền mẫu chỉ gửi được khi phần 2 đã khai, nên từ đợt 4 phải nạp kèm tai-san-mau.json.
  taiSan: docJson('tai-san-mau.json'),
});
const sha256 = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
const ENV = { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 };

const dangMo: BoThu[] = [];
async function boMoi(): Promise<BoThu> {
  const bo = await dungUngDung({ env: { ...ENV, THU_MUC_TEP: path.join(inject('thuMucTam'), `tep-mau-${randomUUID()}`) } });
  dangMo.push(bo);
  return bo;
}
afterEach(async () => {
  veDongHoThat();
  for (const bo of dangMo.splice(0)) {
    await bo.dong();
    rmSync(bo.env.THU_MUC_TEP, { recursive: true, force: true });
  }
});

const tepTrongKho = (bo: BoThu): string[] =>
  existsSync(bo.env.THU_MUC_TEP)
    ? (readdirSync(bo.env.THU_MUC_TEP, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[]).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name))
    : [];

async function dem(bo: BoThu) {
  return {
    donViMau: await bo.db.donVi.count({ where: { laMau: true } }),
    taiKhoanMau: await bo.db.taiKhoan.count({ where: { laMau: true } }),
    viec: await bo.db.viecDonVi.count(),
    minhChung: await bo.db.minhChung.count(),
    tep: await bo.db.tep.count(),
    soLieuNen: await bo.db.soLieuNen.count(),
    tepTrenDia: tepTrongKho(bo).length,
    mucTaiSan: await bo.db.mucTaiSan.count(),
    khaiKhongCo: await bo.db.khaiKhongCo.count(),
  };
}

/** Đăng nhập một tài khoản thử bằng mật khẩu tạm vừa in, đổi mật khẩu (bắt buộc ở lần đầu). */
async function vaoTaiKhoanThu(bo: BoThu, ket: KetQuaNapMau, tenDangNhap: string): Promise<Khach> {
  const t = ket.taiKhoanThu.find((x) => x.tenDangNhap === tenDangNhap);
  if (!t) throw new Error(`Không có mật khẩu tạm của ${tenDangNhap}`);
  const k = new Khach(bo.app);
  expect((await k.dangNhap(tenDangNhap, t.matKhauTam)).status).toBe(200);
  expect((await k.doiMatKhau(t.matKhauTam, matKhauMoi())).status).toBe(200);
  return k;
}

describe('Nạp đủ dữ liệu mẫu đợt 2 (mục 17.3.13)', () => {
  it('hôm nay 29/12/2026: 23 đơn vị, 25 tài khoản, 56 việc, 11 số liệu nền; in mật khẩu đúng 8 tài khoản; tệp minh họa được chép riêng cho từng minh chứng', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    expect({ ...ket, taiKhoanThu: ket.taiKhoanThu.map((t) => t.tenDangNhap).sort() }).toEqual({
      soDonViDaTao: 23,
      soTaiKhoanDaTao: 25,
      soViecDaNap: 56,
      soSoLieuNenDaNap: 11,
      soBaoCaoDaNap: 0,
      soMucTaiSanDaNap: 24,
      // Bộ thử không đặt NGAY_GIA_LAP: phần nạp báo phải đặt ngày giả lập của tai-san-mau.json mới xem đúng dữ liệu vừa nạp.
      canDatNgayGiaLap: '2027-07-15',
      soDaCo: 0,
      taiKhoanThu: ['canbo_mau1', 'coquan_maua', 'coquan_maud', 'coquan_maue', 'lanhdao_mau1', 'phuong_mau01', 'so_maua', 'xa_mau01'],
    });
    // Mật khẩu tạm: mỗi tài khoản một cái khác nhau, đủ dài; mọi tài khoản mẫu đều phải đổi mật khẩu ở lần đầu.
    expect(new Set(ket.taiKhoanThu.map((t) => t.matKhauTam)).size).toBe(8);
    for (const t of ket.taiKhoanThu) expect(t.matKhauTam.length).toBeGreaterThanOrEqual(10);
    expect(await bo.db.taiKhoan.count({ where: { laMau: true, phaiDoiMatKhau: false } })).toBe(0);
    // 12 minh chứng của việc có tệp (10 văn bản kèm tệp, 2 chỉ có tệp) và 2 minh chứng của mục dự án có tệp → 14 tệp riêng
    // trên đĩa, cùng nội dung với tệp minh họa.
    expect(await dem(bo)).toEqual({ donViMau: 23, taiKhoanMau: 25, viec: 56, minhChung: 35, tep: 14, soLieuNen: 11, tepTrenDia: 14, mucTaiSan: 24, khaiKhongCo: 8 });
    expect([await bo.db.minhChung.count({ where: { mucTaiSanId: null } }), await bo.db.minhChung.count({ where: { viecDonViId: null } })]).toEqual([30, 5]);
    const bamMau = sha256(docTho('tep-minh-hoa.pdf'));
    for (const t of tepTrongKho(bo)) expect(sha256(readFileSync(t))).toBe(bamMau);
    const dongTep = await bo.db.tep.findMany();
    expect(new Set(dongTep.map((t) => t.maLuu)).size).toBe(14);
    expect(dongTep.every((t) => t.bam === bamMau && t.tenGoc === 'tep-minh-hoa.pdf')).toBe(true);
    // Không tệp nào rơi vào kho mã.
    expect(bo.env.THU_MUC_TEP.startsWith(GOC + path.sep)).toBe(false);
    // Danh mục đã được nạp kèm; từ đợt 3 có thêm bốn kỳ quý năm 2027 (đều chưa mở vì không nạp báo cáo quý) và 20 chỉ tiêu.
    expect([await bo.db.nhiemVu.count(), await bo.db.kyBaoCao.count(), await bo.db.chiTieu.count()]).toEqual([79, 5, 20]);
    expect(await bo.db.kyBaoCao.count({ where: { loai: 'QUY', trangThai: 'CHUA_MO' } })).toBe(4);
    expect(await bo.db.baoCaoKy.count()).toBe(0);
    // Mật khẩu tạm không nằm trong CSDL hay nhật ký.
    const tho = bo.csdl.docTho().toString('latin1');
    for (const t of ket.taiKhoanThu) expect(tho.includes(t.matKhauTam), t.tenDangNhap).toBe(false);
  });

  it('dữ liệu mẫu có ĐỦ tám tình trạng việc và đủ bốn trạng thái số liệu nền (cộng "chưa có gì"), nhìn qua đúng API của Phòng 2', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    const p2 = await vaoTaiKhoanThu(bo, ket, 'canbo_mau1');
    const donVi = doi<DonViTomTat[]>(await p2.get('/api/don-vi?pageSize=100'));
    expect(donVi).toHaveLength(23);
    const tinhTrang = new Map<string, number>();
    const nen = new Map<string, number>();
    let soViecCoHan = 0;
    for (const d of donVi) {
      const v = doi<ViecCuaDonVi>(await p2.get(`/api/don-vi/${d.id}/viec`));
      for (const x of v.coThoiHan) {
        soViecCoHan++;
        tinhTrang.set(x.tinhTrang, (tinhTrang.get(x.tinhTrang) ?? 0) + 1);
      }
      const s = doi<SoLieuNen>(await p2.get(`/api/don-vi/${d.id}/so-lieu-nen`));
      nen.set(String(s.trangThai), (nen.get(String(s.trangThai)) ?? 0) + 1);
    }
    expect([...tinhTrang.keys()].sort()).toEqual([...CAC_TINH_TRANG_VIEC].sort());
    expect([...tinhTrang.values()].reduce((a, b) => a + b, 0)).toBe(soViecCoHan);
    // 56 việc đã khai; phần còn lại là "Chưa có số liệu".
    expect(soViecCoHan - tinhTrang.get('CHUA_CO_SO_LIEU')!).toBe(56);
    expect([...nen.keys()].sort()).toEqual([...CAC_TRANG_THAI_BAO_CAO, 'null'].sort());
    expect([nen.get('NHAP'), nen.get('DA_GUI'), nen.get('DA_XAC_NHAN'), nen.get('TRA_LAI'), nen.get('null')]).toEqual([1, 1, 8, 1, 12]);
    // Hàng chờ của Phòng 2 có việc và có số liệu nền để thử ngay.
    const demCho = doi<{ viec: number; soLieuNen: number; baoCaoQuy: number }>(await p2.get('/api/tham-dinh/dem'));
    expect(demCho).toEqual({ viec: 9, soLieuNen: 1, baoCaoQuy: 0 });
    // Số 0 và "chưa có số liệu" đều có trong dữ liệu mẫu và không lẫn nhau.
    const theoTen = async (ten: string): Promise<SoLieuNen> => doi<SoLieuNen>(await p2.get(`/api/don-vi/${donVi.find((d) => d.ten === ten)!.id}/so-lieu-nen`));
    expect([(await theoTen('Xã Mẫu 05')).conPhaiThuHoiNghin, (await theoTen('Xã Mẫu 05')).donTon]).toEqual([0, 0]);
    expect([(await theoTen('Xã Mẫu 04')).conPhaiThuHoiNghin, (await theoTen('Xã Mẫu 04')).donTon]).toEqual([42_000, null]);
    expect([(await theoTen('Xã Mẫu 01')).conPhaiThuHoiNghin, (await theoTen('Xã Mẫu 01')).donTon]).toEqual([125_500, 3]);
    expect([(await theoTen('Xã Mẫu 08')).conPhaiThuHoiNghin, (await theoTen('Xã Mẫu 08')).donTon]).toEqual([null, null]);
  });

  it('nạp đi qua đúng luật của người dùng thật: việc của Ban xác nhận có cam kết hai người; việc chỉ có dấu mật có dấu đã nhận bản; nhật ký không chép nội dung', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    await bo.dv.duLieuMau.nap(docMocks());
    const xn = await bo.db.nhatKy.findMany({ where: { hanhDong: 'viec.xac_nhan' } });
    // 22 việc hoàn thành và 3 việc không phát sinh đã được xác nhận.
    expect(xn).toHaveLength(25);
    const chiTiet = xn.map((n) => n.chiTiet as { maViec: string; tenDonVi: string; daNhanBanMat?: boolean; camKetKhacNguoiNhap?: boolean });
    expect(chiTiet.filter((c) => c.camKetKhacNguoiNhap).map((c) => `${c.tenDonVi}|${c.maViec}`).sort()).toEqual(['Cơ quan Mẫu E|BCD-04', 'Cơ quan Mẫu E|BNC-01']);
    expect(chiTiet.filter((c) => c.daNhanBanMat).map((c) => `${c.tenDonVi}|${c.maViec}`)).toEqual(['Xã Mẫu 05|CHUNG-01']);
    // Người xác nhận là tài khoản Thẩm định mẫu, người gửi là tài khoản của đơn vị: hai người khác nhau.
    expect(new Set(xn.map((n) => n.tenDangNhap))).toEqual(new Set(['canbo_mau1']));
    const gui = await bo.db.nhatKy.findMany({ where: { hanhDong: 'viec.gui' } });
    expect(gui.every((n) => n.tenDangNhap !== 'canbo_mau1')).toBe(true);
    // Không dòng nhật ký nào chứa lý do, ý kiến, trích yếu của dữ liệu mẫu.
    const tatCa = JSON.stringify(await bo.db.nhatKy.findMany(), (_k, v: unknown) => (typeof v === 'bigint' ? `${v}n` : v));
    for (const chu of ['(mẫu)', 'MAU-01/2026', 'Kế hoạch thực hiện', 'Bổ sung minh chứng', 'tep-minh-hoa']) expect(tatCa.includes(chu), chu).toBe(false);
    // CHUNG-01 chỉ có số, ngày (Xã Mẫu 02) không bị tính hoàn thành.
    const xa02 = await bo.db.donVi.findFirstOrThrow({ where: { ten: 'Xã Mẫu 02' } });
    const chung01 = await bo.db.nhiemVu.findFirstOrThrow({ where: { ma: 'CHUNG-01' } });
    const v = await bo.db.viecDonVi.findUniqueOrThrow({ where: { nhiemVuId_donViId: { nhiemVuId: chung01.id, donViId: xa02.id } } });
    expect(v.trangThai).toBe('DANG_LAM');
  });

  it('nạp lại lần hai: không tạo trùng gì, không thêm tệp, không in lại mật khẩu, không đổi mật khẩu đã có', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    await bo.dv.duLieuMau.nap(docMocks());
    const truoc = await dem(bo);
    const bamTruoc = (await bo.db.taiKhoan.findMany({ where: { laMau: true }, orderBy: { id: 'asc' }, select: { matKhauBam: true } })).map((t) => t.matKhauBam);
    const nkTruoc = await bo.db.nhatKy.count();
    datNgay('2027-01-20');
    const lan2 = await bo.dv.duLieuMau.nap(docMocks());
    expect(lan2).toEqual({
      soDonViDaTao: 0,
      soTaiKhoanDaTao: 0,
      soViecDaNap: 0,
      soSoLieuNenDaNap: 0,
      soBaoCaoDaNap: 0,
      soMucTaiSanDaNap: 0,
      canDatNgayGiaLap: '2027-07-15',
      soDaCo: 25,
      taiKhoanThu: [],
    });
    expect(await dem(bo)).toEqual(truoc);
    expect((await bo.db.taiKhoan.findMany({ where: { laMau: true }, orderBy: { id: 'asc' }, select: { matKhauBam: true } })).map((t) => t.matKhauBam)).toEqual(bamTruoc);
    expect(await bo.db.nhatKy.count()).toBe(nkTruoc);
  });

  it.each(['2027-01-02', '2027-03-20', '2027-12-31'])('nạp được vào ngày %s (mọi việc hạn 2026 đã quá hạn): vẫn đủ 56 việc, 11 số liệu nền', async (ngay) => {
    datNgay(ngay);
    const bo = await boMoi();
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    expect([ket.soDonViDaTao, ket.soViecDaNap, ket.soSoLieuNenDaNap]).toEqual([23, 56, 11]);
    expect(await dem(bo)).toMatchObject({ viec: 56, tep: 14, soLieuNen: 11, tepTrenDia: 14, mucTaiSan: 24, khaiKhongCo: 8 });
    // Tám số liệu nền đã xác nhận đều xác nhận được dù mọi việc năm 2026 đã quá hạn.
    expect(await bo.db.soLieuNen.count({ where: { trangThai: 'DA_XAC_NHAN' } })).toBe(8);
    // Việc đang làm đã quá hạn đều có lý do chậm và ngày dự kiến không trước ngày giả lập của bộ mẫu.
    // Trước đợt 4 mốc so là "hôm nay" của test, vì nạp không kèm báo cáo quý thì mọi bước lấy giờ hiện tại. Từ đợt 4 nạp số
    // liệu nền buộc kèm tai-san-mau.json nên mọi bước đi theo ngày giả lập 15/7/2027 (như lệnh npm run du-lieu-mau từ đợt 3):
    // ngày dự kiến tính từ ngày đó. Chạy vào ngày thật sau 15/7/2027 mà không đặt NGAY_GIA_LAP thì ngày dự kiến đã qua;
    // phần nạp báo điều đó bằng canDatNgayGiaLap (kiểm ngay dưới).
    const NGAY_GIA_LAP_MAU = '2027-07-15';
    expect(ket.canDatNgayGiaLap).toBe(NGAY_GIA_LAP_MAU);
    const dangLam = await bo.db.viecDonVi.findMany({ where: { trangThai: { in: ['CHUA_LAM', 'DANG_LAM'] } }, include: { nhiemVu: true } });
    const quaHan = dangLam.filter((x) => x.nhiemVu.hanNgay! < NGAY_GIA_LAP_MAU);
    expect(quaHan.length).toBeGreaterThan(0);
    for (const v of quaHan) {
      expect(v.lyDoCham, `${v.nhiemVu.ma}`).not.toBeNull();
      expect(v.ngayDuKien! >= NGAY_GIA_LAP_MAU, `${v.nhiemVu.ma}`).toBe(true);
      if (ngay <= NGAY_GIA_LAP_MAU) expect(v.ngayDuKien! >= ngay, `${v.nhiemVu.ma}`).toBe(true);
    }
  });
});

describe('Nạp lỗi giữa chừng thì hủy toàn bộ lượt nạp (mục 17.11 điểm 5)', () => {
  it('một phần tử việc sai (mã việc không thuộc đơn vị) → báo rõ phần tử nào; không còn đơn vị, tài khoản, việc, tệp nào của lượt đó', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    const m = docMocks();
    const viec = structuredClone(m.viec) as { donVi: string; maViec: string }[];
    // Phần tử cuối: xã không có việc của nhóm Ban Tổ chức.
    viec.push({ ...viec[0]!, donVi: 'Xã Mẫu 09', maViec: 'BTC-01' });
    await expect(bo.dv.duLieuMau.nap({ ...m, viec })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Phần tử thứ 57 của viec-mau.json (Xã Mẫu 09, BTC-01): Đơn vị này không có việc có thời hạn mang mã này.',
    });
    expect(await dem(bo)).toEqual({ donViMau: 0, taiKhoanMau: 0, viec: 0, minhChung: 0, tep: 0, soLieuNen: 0, tepTrenDia: 0, mucTaiSan: 0, khaiKhongCo: 0 });
    expect(await bo.dv.duLieuMau.coDuLieuMau()).toBe(false);
    // Nạp lại bằng tệp đúng thì chạy bình thường.
    const ket = await bo.dv.duLieuMau.nap(m);
    expect([ket.soDonViDaTao, ket.soViecDaNap, ket.taiKhoanThu.length]).toEqual([23, 56, 8]);
  });

  it('tệp mẫu sai cấu trúc (thừa khóa, sai kiểu) → từ chối trước khi tạo bất cứ thứ gì', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    const m = docMocks();
    const viecThua = (structuredClone(m.viec) as Record<string, unknown>[]).map((v, i) => (i === 2 ? { ...v, matKhau: 'x' } : v));
    await expect(bo.dv.duLieuMau.nap({ ...m, viec: viecThua })).rejects.toMatchObject({ code: 'VALIDATION_ERROR', message: 'Tệp viec-mau.json sai cấu trúc ở phần tử thứ 3.' });
    const nenSai = (structuredClone(m.soLieuNen) as Record<string, unknown>[]).map((v, i) => (i === 0 ? { ...v, donTon: '3' } : v));
    await expect(bo.dv.duLieuMau.nap({ ...m, soLieuNen: nenSai })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(await dem(bo)).toEqual({ donViMau: 0, taiKhoanMau: 0, viec: 0, minhChung: 0, tep: 0, soLieuNen: 0, tepTrenDia: 0, mucTaiSan: 0, khaiKhongCo: 0 });
  });

  it('thiếu tệp minh họa khi có minh chứng kèm tệp → hủy toàn bộ, không để lại tệp', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    const { tepMinhHoa: _bo, ...thieu } = docMocks();
    await expect(bo.dv.duLieuMau.nap(thieu)).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(await dem(bo)).toEqual({ donViMau: 0, taiKhoanMau: 0, viec: 0, minhChung: 0, tep: 0, soLieuNen: 0, tepTrenDia: 0, mucTaiSan: 0, khaiKhongCo: 0 });
  });
});

describe('Xóa dữ liệu mẫu xóa hết phần của đợt 2 (mục 17.11 điểm 4)', () => {
  it('việc, minh chứng, dòng tệp, tệp trên đĩa, số liệu nền, bản nháp, phiên của tài khoản mẫu đều mất; danh mục, kỳ, nhật ký, quản trị còn nguyên', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    const mkQuanTri = matKhauMoi();
    await bo.dv.taiKhoan.taoQuanTriBanDau(mkQuanTri);
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    const qt = await vao(bo.app, 'quantri', mkQuanTri);
    // Một tài khoản mẫu đang đăng nhập và có bản nháp.
    const xa = await vaoTaiKhoanThu(bo, ket, 'xa_mau01');
    const chung05 = await bo.db.nhiemVu.findFirstOrThrow({ where: { ma: 'CHUNG-05' } });
    doi(await xa.goi('PUT', `/api/ban-nhap/viec:${chung05.id}`, { body: { duLieu: { lyDoCham: 'nháp mẫu' } } }));
    doi(await xa.goi('PUT', '/api/ban-nhap/so-lieu-nen', { body: { duLieu: { x: 1 } } }));
    expect(await bo.db.banNhap.count()).toBe(2);
    expect(tepTrongKho(bo)).toHaveLength(14);
    const nkTruoc = await bo.db.nhatKy.count();

    // Sai cụm từ: không xóa gì.
    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA' })).status).toBe(400);
    expect(await dem(bo)).toMatchObject({ donViMau: 23, viec: 56, tepTrenDia: 14, mucTaiSan: 24, khaiKhongCo: 8 });

    const res = await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' });
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ soDonViDaXoa: 23, soTaiKhoanDaXoa: 25 });
    expect(await dem(bo)).toEqual({ donViMau: 0, taiKhoanMau: 0, viec: 0, minhChung: 0, tep: 0, soLieuNen: 0, tepTrenDia: 0, mucTaiSan: 0, khaiKhongCo: 0 });
    expect(await bo.db.banNhap.count()).toBe(0);
    expect(await bo.db.phienDangNhap.count({ where: { taiKhoan: { tenDangNhap: { not: 'quantri' } } } })).toBe(0);
    // Phiên của tài khoản mẫu chết ngay.
    expect((await xa.get('/api/viec-cua-toi')).status).toBe(401);
    // Thứ không phải dữ liệu mẫu còn nguyên.
    expect([await bo.db.nhomNhiemVu.count(), await bo.db.nhiemVu.count(), await bo.db.kyBaoCao.count()]).toEqual([14, 79, 5]);
    expect([await bo.db.chiTieu.count(), await bo.db.cauHinh.count()]).toEqual([20, 6]);
    expect(await bo.db.taiKhoan.count()).toBe(1);
    expect(await bo.db.nhatKy.count()).toBe(nkTruoc + 1);
    const cuoi = await bo.db.nhatKy.findFirstOrThrow({ orderBy: { id: 'desc' } });
    // Từ đợt 4 dòng nhật ký ghi thêm số mục dự án, nhà đất đã xóa (chỉ con số).
    expect([cuoi.hanhDong, cuoi.tenDangNhap, cuoi.chiTiet]).toEqual(['du_lieu_mau.xoa', 'quantri', { soDonViDaXoa: 23, soTaiKhoanDaXoa: 25, soMucTaiSan: 24 }]);
    // Xóa xong nạp lại được, ra đúng số cũ.
    const lai = await bo.dv.duLieuMau.nap(docMocks());
    expect([lai.soDonViDaTao, lai.soViecDaNap, lai.soSoLieuNenDaNap, lai.taiKhoanThu.length]).toEqual([23, 56, 11, 8]);
    expect(await dem(bo)).toMatchObject({ viec: 56, tep: 14, tepTrenDia: 14, mucTaiSan: 24, khaiKhongCo: 8 });
  });

  it('có đơn vị thật: lệnh nạp từ chối (không nạp vào bản chính); xóa dữ liệu mẫu không đụng việc, tệp, số liệu nền của đơn vị thật', async () => {
    datNgay('2026-12-29');
    const bo = await boMoi();
    const mkQuanTri = matKhauMoi();
    await bo.dv.taiKhoan.taoQuanTriBanDau(mkQuanTri);
    await bo.dv.duLieuMau.nap(docMocks());
    // Đơn vị "thật" (không gắn cờ mẫu) có việc, tệp, số liệu nền, được tạo sau khi đã có dữ liệu mẫu.
    const { taoDonViCoTaiKhoan } = await import('./helpers/du-lieu');
    const { taiTep, luuSoLieuNen, idNhiemVu, luuViec } = await import('./helpers/dot-2');
    const that = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu không gắn cờ', 'dux_khongco');
    const k = await vao(bo.app, that.tenDangNhap, that.matKhau);
    const id2 = await idNhiemVu(bo.db, 'CHUNG-02');
    doi(await luuViec(k, id2, { phienBan: 0, lyDoCham: 'Lý do của đơn vị thật', ngayDuKien: '2027-01-15' }));
    doi(await taiTep(k, id2), 201);
    doi(await luuSoLieuNen(k, { conPhaiThuHoiNghin: 77, donTon: 7, phienBan: 0 }));
    await expect(bo.dv.duLieuMau.nap(docMocks())).rejects.toMatchObject({ code: 'INVALID_STATE' });
    const qt = await vao(bo.app, 'quantri', mkQuanTri);
    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' })).status).toBe(200);
    expect(await dem(bo)).toEqual({ donViMau: 0, taiKhoanMau: 0, viec: 1, minhChung: 1, tep: 1, soLieuNen: 1, tepTrenDia: 1, mucTaiSan: 0, khaiKhongCo: 0 });
    const v = doi<{ lyDoCham: string; minhChung: { tep: { id: number } }[] }>(await k.get(`/api/viec-cua-toi/${id2}`));
    expect(v.lyDoCham).toBe('Lý do của đơn vị thật');
    expect((await k.get(`/api/tep/${v.minhChung[0]!.tep.id}`, { nhiPhan: true })).status).toBe(200);
  });
});
