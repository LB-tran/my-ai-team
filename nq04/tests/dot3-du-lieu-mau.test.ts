// Đợt 3: dữ liệu mẫu có báo cáo quý (ARCHITECTURE.md mục 18.10, 18.3.7, 18.15; đặc tả mục 14, 15 đợt 3).
// Nạp bằng ĐÚNG tám tệp trong mocks/ như lệnh `npm run du-lieu-mau` (từ đợt 4 có thêm tai-san-mau.json: số liệu nền mẫu chỉ
// gửi được khi phần 2 đã khai, mục 19.3.5), vào CSDL tạm và kho tệp tạm ngoài kho mã.
// Số đối chiếu (số tồn chuyển quý, dấu hiệu của từng đơn vị) chép tay từ bảng trong mocks/README.md, không lấy từ mã.
// Mật khẩu tạm chỉ tồn tại trong bộ nhớ lúc chạy.
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, inject, it } from 'vitest';
import type { BaoCaoChoXacNhan, BaoCaoQuy, BaoCaoQuyTomTat, DonViTomTat, MaSoTuTinh } from '@/core/kieu';
import { homNay } from '@/core/ngay';
import { gioThat } from '@/core/thoi-gian';
import type { KetQuaNapMau, VaoBaoCaoMau, VaoNapMau, VaoTaiSanMau } from '@/services/du-lieu-mau-service';
import { doi, pdfMau, taiTep } from './helpers/dot-2';
import { veNgayThat, xemBaoCao } from './helpers/dot-3';
import { matKhauMoi, taoTaiKhoan } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const docTho = (ten: string): Buffer => readFileSync(path.join(GOC, 'mocks', ten));
const docJson = (ten: string): unknown => JSON.parse(docTho(ten).toString('utf8'));
type VaoDu = Required<VaoNapMau> & Required<VaoBaoCaoMau> & Required<VaoTaiSanMau>;
/** Đủ tám tệp mà scripts/du-lieu-mau.ts đọc. */
const docMocks = (): VaoDu => ({
  donVi: docJson('don-vi-mau.json'),
  taiKhoanBan: docJson('tai-khoan-ban-mau.json'),
  viec: docJson('viec-mau.json'),
  soLieuNen: docJson('so-lieu-nen-mau.json'),
  tepMinhHoa: docTho('tep-minh-hoa.pdf'),
  baoCao: docJson('bao-cao-mau.json'),
  tepMinhHoa2: docTho('tep-minh-hoa-2.pdf'),
  taiSan: docJson('tai-san-mau.json'),
});
const sha256 = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
const NGAY_MAU = '2027-07-15';
const ENV = { SESSION_IDLE_MINUTES: 1440, SESSION_ABSOLUTE_HOURS: 24 };
const TAI_KHOAN_THU = ['canbo_mau1', 'coquan_maua', 'coquan_maud', 'coquan_maue', 'lanhdao_mau1', 'phuong_mau01', 'so_maua', 'xa_mau01'];
const ngayThat = (): string => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(gioThat());

async function boMoi(them: Record<string, unknown> = {}): Promise<BoThu> {
  return dungUngDung({ env: { ...ENV, THU_MUC_TEP: path.join(inject('thuMucTam'), `tep-mau3-${randomUUID()}`), ...them } });
}
async function dongBo(bo: BoThu): Promise<void> {
  await bo.dong();
  rmSync(bo.env.THU_MUC_TEP, { recursive: true, force: true });
  veNgayThat();
}
const tepTrongKho = (bo: BoThu): string[] =>
  existsSync(bo.env.THU_MUC_TEP)
    ? (readdirSync(bo.env.THU_MUC_TEP, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[]).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name))
    : [];

async function vaoTaiKhoanThu(bo: BoThu, ket: KetQuaNapMau, tenDangNhap: string): Promise<Khach> {
  const t = ket.taiKhoanThu.find((x) => x.tenDangNhap === tenDangNhap);
  if (!t) throw new Error(`Không có mật khẩu tạm của ${tenDangNhap}`);
  const k = new Khach(bo.app);
  expect((await k.dangNhap(tenDangNhap, t.matKhauTam)).status).toBe(200);
  expect((await k.doiMatKhau(t.matKhauTam, matKhauMoi())).status).toBe(200);
  return k;
}
async function quanTriMoi(bo: BoThu): Promise<Khach> {
  const qt = await taoTaiKhoan(bo.db, { tenDangNhap: `qt_${randomUUID().slice(0, 8)}`, quyen: 'QUAN_TRI' });
  return vao(bo.app, qt.tenDangNhap, qt.matKhau);
}
async function kyQuy(bo: BoThu): Promise<{ id: number; quy: number | null; trangThai: string; hanNop: string | null }[]> {
  return bo.db.kyBaoCao.findMany({ where: { loai: 'QUY', nam: 2027 }, orderBy: { quy: 'asc' }, select: { id: true, quy: true, trangThai: true, hanNop: true } });
}
const trangThaiKy = async (bo: BoThu): Promise<string[]> => (await kyQuy(bo)).map((k) => k.trangThai);
const dauKyDaMo = async (bo: BoThu): Promise<unknown> => (await bo.db.cauHinh.findUnique({ where: { khoa: 'du_lieu_mau.ky_da_mo' } }))?.giaTri ?? null;
async function demBaoCao(bo: BoThu): Promise<Record<string, number>> {
  const ky = new Map((await kyQuy(bo)).map((k) => [k.id, k.quy]));
  const ra: Record<string, number> = {};
  for (const b of await bo.db.baoCaoKy.findMany({ select: { kyId: true, trangThai: true } })) {
    const khoa = `Q${ky.get(b.kyId)}:${b.trangThai}`;
    ra[khoa] = (ra[khoa] ?? 0) + 1;
  }
  return ra;
}
const DEM_MAU = { 'Q1:DA_XAC_NHAN': 8, 'Q2:DA_XAC_NHAN': 1, 'Q2:DA_GUI': 6, 'Q2:TRA_LAI': 1, 'Q2:NHAP': 1 };
const soTuTinh = (d: BaoCaoQuy, ma: MaSoTuTinh): number | null => d.soTuTinh.find((s) => s.ma === ma)!.giaTri;
const maCanhBao = (d: BaoCaoQuy): string[] => d.kiemTra.canhBao.map((c) => `${c.ma}:${c.o ?? ''}`).sort();

describe('Nạp đủ bảy tệp mẫu, máy chủ đã đặt NGAY_GIA_LAP=2027-07-15 (mục 18.10)', () => {
  let bo: BoThu;
  let ket: KetQuaNapMau;
  let p2: Khach;
  let donVi: DonViTomTat[];
  let ky: Awaited<ReturnType<typeof kyQuy>>;
  const idDonVi = (ten: string): number => donVi.find((d) => d.ten === ten)!.id;
  const xem = (ten: string, quy: 1 | 2): Promise<BaoCaoQuy> => xemBaoCao(p2, idDonVi(ten), ky[quy - 1]!.id);

  beforeAll(async () => {
    bo = await boMoi({ NGAY_GIA_LAP: NGAY_MAU });
    ket = await bo.dv.duLieuMau.nap(docMocks());
    p2 = await vaoTaiKhoanThu(bo, ket, 'canbo_mau1');
    donVi = doi<DonViTomTat[]>(await p2.get('/api/don-vi?pageSize=100'));
    ky = await kyQuy(bo);
  }, 300_000);
  afterAll(async () => dongBo(bo));

  it('kết quả nạp: 23 đơn vị, 25 tài khoản, 56 việc, 11 số liệu nền, 17 báo cáo quý; đã đặt đúng ngày nên không nhắc đặt ngày', () => {
    expect({ ...ket, taiKhoanThu: ket.taiKhoanThu.map((t) => t.tenDangNhap).sort() }).toEqual({
      soDonViDaTao: 23,
      soTaiKhoanDaTao: 25,
      soViecDaNap: 56,
      soSoLieuNenDaNap: 11,
      soBaoCaoDaNap: 17,
      // Đợt 4: 24 mục dự án, nhà đất của tai-san-mau.json (kể cả 1 mục đã bỏ).
      soMucTaiSanDaNap: 24,
      canDatNgayGiaLap: null,
      soDaCo: 0,
      taiKhoanThu: TAI_KHOAN_THU,
    });
    expect(new Set(ket.taiKhoanThu.map((t) => t.matKhauTam)).size).toBe(8);
    // Mật khẩu tạm không nằm trong CSDL hay nhật ký.
    const tho = bo.csdl.docTho().toString('latin1');
    for (const t of ket.taiKhoanThu) expect(tho.includes(t.matKhauTam), t.tenDangNhap).toBe(false);
  });

  it('kỳ: quý I/2027 đã khóa, quý II đang mở, quý III và IV chưa mở; hạn nộp đúng tệp mẫu; có dấu ghi hai kỳ do phần nạp mở', async () => {
    expect(ky.map((k) => [k.quy, k.trangThai, k.hanNop])).toEqual([
      [1, 'DA_KHOA', '2027-04-10'],
      [2, 'DANG_MO', '2027-07-10'],
      [3, 'CHUA_MO', '2027-10-10'],
      [4, 'CHUA_MO', '2028-01-10'],
    ]);
    expect(await dauKyDaMo(bo)).toEqual([ky[0]!.id, ky[1]!.id]);
    // Kỳ số liệu nền không bị đụng tới.
    expect(await bo.db.kyBaoCao.count()).toBe(5);
  });

  it('17 báo cáo đúng trạng thái; 16 tệp báo cáo riêng trên đĩa (quý I và quý II dùng hai tệp khác nhau); giờ gửi, giờ xác nhận đúng giờ ghi trong tệp mẫu', async () => {
    expect(await demBaoCao(bo)).toEqual(DEM_MAU);
    const bamI = sha256(docTho('tep-minh-hoa.pdf'));
    const bamII = sha256(docTho('tep-minh-hoa-2.pdf'));
    expect(bamI).not.toBe(bamII);
    const baoCao = await bo.db.baoCaoKy.findMany({ include: { tep: true, donVi: true } });
    const coTep = baoCao.filter((b) => b.tep !== null);
    expect(coTep).toHaveLength(16);
    expect(new Set(coTep.map((b) => b.tep!.maLuu)).size).toBe(16);
    for (const b of coTep) expect(b.tep!.bam, b.donVi.ten).toBe(b.kyId === ky[0]!.id ? bamI : bamII);
    // 12 tệp minh chứng của việc (đợt 2), 2 tệp minh chứng của mục dự án (đợt 4) cộng 16 tệp báo cáo.
    expect(await bo.db.tep.count()).toBe(30);
    expect(tepTrongKho(bo)).toHaveLength(30);
    expect(await bo.db.minhChung.count({ where: { mucTaiSanId: { not: null }, tepId: { not: null } } })).toBe(2);
    expect(bo.env.THU_MUC_TEP.startsWith(GOC + path.sep)).toBe(false);

    const mau = (docJson('bao-cao-mau.json') as { baoCao: { donVi: string; quy: number; guiLuc?: string; xacNhanLuc?: string; traLaiLuc?: string }[] }).baoCao;
    const gan = (thuc: Date | null, mong: string | undefined, nhan: string): void => {
      if (mong === undefined) return expect(thuc, nhan).toBeNull();
      expect(thuc, nhan).not.toBeNull();
      // Đồng hồ vẫn chạy trong lúc nạp nên cho lệch tới một phút.
      expect(Math.abs(thuc!.getTime() - new Date(mong).getTime()), nhan).toBeLessThan(60_000);
    };
    for (const m of mau) {
      const b = baoCao.find((x) => x.donVi.ten === m.donVi && x.kyId === ky[m.quy - 1]!.id)!;
      expect(b, `${m.donVi} quý ${m.quy}`).toBeDefined();
      gan(b.guiLuc, m.guiLuc, `gửi ${m.donVi} quý ${m.quy}`);
      gan(b.xacNhanLuc, m.xacNhanLuc, `xác nhận ${m.donVi} quý ${m.quy}`);
      gan(b.traLaiLuc, m.traLaiLuc, `trả lại ${m.donVi} quý ${m.quy}`);
    }
    // Mọi báo cáo mẫu đều ghi người lập là "Người lập (mẫu)".
    expect(new Set(baoCao.filter((b) => b.nguoiLapHoTen !== null).map((b) => b.nguoiLapHoTen))).toEqual(new Set(['Người lập (mẫu)']));
  });

  it('nhật ký của phần nạp: đúng số dòng từng hành động đợt 3, thời điểm theo giờ trong tệp mẫu, không chép nội dung báo cáo', async () => {
    const dem = async (hanhDong: string): Promise<number> => bo.db.nhatKy.count({ where: { hanhDong } });
    expect({
      gui: await dem('bao_cao.gui'),
      xacNhan: await dem('bao_cao.xac_nhan'),
      traLai: await dem('bao_cao.tra_lai'),
      huy: await dem('bao_cao.huy_xac_nhan'),
      kyMo: await dem('ky.mo'),
      kyKhoa: await dem('ky.khoa'),
      kyMoLai: await dem('ky.mo_lai'),
      nap: await dem('du_lieu_mau.nap'),
    }).toEqual({ gui: 16, xacNhan: 9, traLai: 1, huy: 0, kyMo: 2, kyKhoa: 1, kyMoLai: 0, nap: 1 });
    const nap = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'du_lieu_mau.nap' } });
    expect([nap.tenDangNhap, nap.chiTiet]).toEqual([null, { nguon: 'may_chu', soDonVi: 23, soTaiKhoan: 25 }]);
    // Lệnh mở, khóa kỳ của phần nạp không mang tên người nào (không ai bấm).
    for (const n of await bo.db.nhatKy.findMany({ where: { hanhDong: { in: ['ky.mo', 'ky.khoa'] } } })) expect([n.hanhDong, n.tenDangNhap]).toEqual([n.hanhDong, null]);
    // Gửi thuộc tài khoản của đơn vị, xác nhận và trả lại thuộc tài khoản Thẩm định mẫu.
    const gui = await bo.db.nhatKy.findMany({ where: { hanhDong: 'bao_cao.gui' } });
    expect(gui.every((n) => n.tenDangNhap !== null && n.tenDangNhap !== 'canbo_mau1')).toBe(true);
    const xn = await bo.db.nhatKy.findMany({ where: { hanhDong: { in: ['bao_cao.xac_nhan', 'bao_cao.tra_lai'] } } });
    expect(new Set(xn.map((n) => n.tenDangNhap))).toEqual(new Set(['canbo_mau1']));
    // Thời điểm: mọi dòng báo cáo quý nằm trong khoảng 04/2027 đến 07/2027, không phải ngày chạy test.
    for (const n of [...gui, ...xn]) {
      const ngay = n.thoiDiem.toISOString().slice(0, 7);
      expect(['2027-04', '2027-07'], `${n.hanhDong} ${ngay}`).toContain(ngay);
    }
    // Dòng "nộp sau hạn": đúng một đơn vị gửi ngày 12/07/2027.
    expect(gui.filter((n) => (n.chiTiet as { nopSauHan?: boolean }).nopSauHan === true).map((n) => (n.chiTiet as { tenDonVi: string }).tenDonVi)).toEqual(['Xã Mẫu 03']);
    const tatCa = JSON.stringify(await bo.db.nhatKy.findMany(), (_k, v: unknown) => (typeof v === 'bigint' ? `${v}n` : v));
    for (const chu of ['Người lập (mẫu)', '12-BC/XM01', '27-BC/XM01', 'Buổi tiếp dân', 'Đề nghị ghi rõ', '09000000']) expect(tatCa.includes(chu), chu).toBe(false);
  });

  it('sau khi nạp xong, ngày nghiệp vụ là ngày giả lập 15/07/2027 (đồng hồ không kẹt ở giờ của bước nạp cuối); ai cũng đọc được trạng thái', async () => {
    expect(homNay()).toBe(NGAY_MAU);
    expect(doi(await new Khach(bo.app).get('/api/he-thong/trang-thai'))).toEqual({ coDuLieuMau: true, ngayGiaLap: NGAY_MAU });
    expect((await xem('Xã Mẫu 01', 2)).homNay).toBe(NGAY_MAU);
  });

  it('số tồn chuyển quý của tám đơn vị đúng bảng trong mocks/README.md (đầu kỳ quý II bằng cuối kỳ quý I đã xác nhận)', async () => {
    // [đơn vị, quý I: thu hồi đầu, cuối, đơn đầu, cuối; quý II: thu hồi đầu, cuối, đơn đầu, cuối] (nghìn đồng, đơn)
    const BANG: [string, number, number, number, number, number, number, number, number][] = [
      ['Xã Mẫu 01', 125_500, 125_500, 3, 4, 125_500, 124_500, 4, 5],
      ['Xã Mẫu 02', 40_000, 40_000, 1, 1, 40_000, 42_000, 1, 3],
      ['Xã Mẫu 03', 0, 0, 0, 0, 0, 0, 0, 0],
      ['Xã Mẫu 07', 15_000, 17_000, 4, 6, 17_000, 20_000, 6, 8],
      ['Phường Mẫu 02', 5_000, 5_000, 1, 2, 5_000, 5_000, 2, 3],
      ['Sở Mẫu A', 300_000, 310_000, 12, 13, 310_000, 307_000, 13, 14],
      ['Sở Mẫu C', 1_000, 1_000, 0, 0, 1_000, 1_000, 0, 1],
      ['Cơ quan Mẫu B', 60_000, 63_000, 2, 3, 63_000, 60_000, 3, 4],
    ];
    for (const [ten, ...so] of BANG) {
      const [q1, q2] = [await xem(ten, 1), await xem(ten, 2)];
      const doc = (d: BaoCaoQuy): (number | null)[] => (['THU_HOI_DAU', 'THU_HOI_CUOI', 'DON_DAU', 'DON_CUOI'] as const).map((m) => soTuTinh(d, m));
      expect([...doc(q1), ...doc(q2)], ten).toEqual(so);
    }
    // Xã Mẫu 01 quý I: S12 "chưa có số liệu" kèm lý do, S05 và S06 là số 0 thật: hai thứ không lẫn nhau.
    const x1 = await xem('Xã Mẫu 01', 1);
    const o = (ma: string): { giaTri: number | null; chuaCoSoLieu: boolean; lyDoTrong: string | null } => {
      const { giaTri, chuaCoSoLieu, lyDoTrong } = x1.soLieu.find((s) => s.chiTieu.ma === ma)!;
      return { giaTri, chuaCoSoLieu, lyDoTrong };
    };
    expect(o('S05')).toEqual({ giaTri: 0, chuaCoSoLieu: false, lyDoTrong: null });
    expect(o('S06')).toEqual({ giaTri: 0, chuaCoSoLieu: false, lyDoTrong: null });
    expect(o('S12')).toMatchObject({ giaTri: null, chuaCoSoLieu: true });
    expect(o('S12').lyDoTrong).toMatch(/\(mẫu\)$/);
    // Cơ quan Mẫu B có thêm ô CA1, CA2; xã không có.
    expect((await xem('Cơ quan Mẫu B', 2)).soLieu.map((s) => s.chiTieu.ma).filter((m) => m.startsWith('CA'))).toEqual(['CA1', 'CA2']);
    expect(x1.soLieu.map((s) => s.chiTieu.ma).filter((m) => !/^S\d\d$/.test(m))).toEqual([]);
  });

  it('dấu hiệu của quý II đúng bảng trong mocks/README.md: W1 ở Xã Mẫu 07 (S12), W2 ở Sở Mẫu A (S01), W4 ở Phường Mẫu 02, nộp sau hạn ở Xã Mẫu 03; đơn vị khác không có', async () => {
    const BANG: [string, string[], boolean][] = [
      ['Xã Mẫu 01', [], false],
      ['Xã Mẫu 02', [], false],
      ['Xã Mẫu 03', [], true],
      ['Xã Mẫu 07', ['W1:S12'], false],
      ['Phường Mẫu 02', ['W4:ngayKy'], false],
      ['Sở Mẫu A', ['W2:S01'], false],
      ['Sở Mẫu C', [], false],
      ['Cơ quan Mẫu B', [], false],
    ];
    for (const [ten, canhBao, nopSauHan] of BANG) {
      const d = await xem(ten, 2);
      expect([maCanhBao(d), d.nopSauHan, d.kiemTra.loi], ten).toEqual([canhBao, nopSauHan, []]);
    }
    // Quý I đã khóa: tám báo cáo đều không có điều chặn nào.
    for (const [ten] of BANG) expect((await xem(ten, 1)).kiemTra.loi, ten).toEqual([]);
    // Hàng chờ của Phòng 2 ở quý II: sáu báo cáo đã gửi, xếp theo giờ gửi, dấu hiệu khớp với trên.
    const cho = doi<BaoCaoChoXacNhan[]>(await p2.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky[1]!.id}&pageSize=100`));
    expect(cho.map((c) => [c.donVi.ten, c.dauHieu])).toEqual([
      ['Xã Mẫu 02', []],
      ['Sở Mẫu A', ['W2']],
      ['Xã Mẫu 07', ['W1']],
      ['Cơ quan Mẫu B', []],
      ['Phường Mẫu 02', ['W4']],
      ['Xã Mẫu 03', ['NOP_SAU_HAN']],
    ]);
    expect(doi<{ baoCaoQuy: number }>(await p2.get('/api/tham-dinh/dem')).baoCaoQuy).toBe(6);
  });

  it('đơn vị mẫu đăng nhập bằng mật khẩu tạm: thấy đúng báo cáo của mình, không thấy tên người xác nhận, không mở được kỳ chưa mở', async () => {
    const xa = await vaoTaiKhoanThu(bo, ket, 'xa_mau01');
    const ds = doi<BaoCaoQuyTomTat[]>(await xa.get('/api/bao-cao-quy/cua-toi'));
    // Mục 18.5: mọi kỳ quý khác "chưa mở", kỳ mới trước.
    expect(ds.map((b) => [b.ky.quy, b.ky.trangThai, b.trangThai, b.duocSua])).toEqual([
      [2, 'DANG_MO', 'DA_XAC_NHAN', false],
      [1, 'DA_KHOA', 'DA_XAC_NHAN', false],
    ]);
    const q2 = doi<BaoCaoQuy>(await xa.get(`/api/bao-cao-quy/cua-toi/${ky[1]!.id}`));
    expect([q2.donVi.ten, q2.trangThai, q2.soBaoCao, q2.xacNhanBoiTen, q2.homNay]).toEqual(['Xã Mẫu 01', 'DA_XAC_NHAN', '27-BC/XM01', null, NGAY_MAU]);
    expect((await xa.get(`/api/bao-cao-quy/cua-toi/${ky[2]!.id}`)).status).toBe(404);
    // Phòng 2 thì thấy tên người xác nhận.
    expect((await xem('Xã Mẫu 01', 2)).xacNhanBoiTen).not.toBeNull();
    // Đơn vị chưa có số liệu nền đã xác nhận và chưa có báo cáo quý I (bản nháp mẫu): xem được nhưng chưa gửi được, nói rõ cả hai lý do.
    const nhap = await xem('Xã Mẫu 04', 2);
    expect([nhap.trangThai, nhap.chuaGuiDuocVi.map((c) => c.ma)]).toEqual(['NHAP', ['SO_LIEU_NEN', 'QUY_TRUOC']]);
    // Sở Mẫu A thấy cảnh báo W2 của chính mình, câu chỉ nêu số của mình.
    const so = await vaoTaiKhoanThu(bo, ket, 'so_maua');
    const cua = doi<BaoCaoQuy>(await so.get(`/api/bao-cao-quy/cua-toi/${ky[1]!.id}`));
    expect(maCanhBao(cua)).toEqual(['W2:S01']);
    expect(JSON.stringify(cua)).not.toMatch(/Xã Mẫu|Phường Mẫu|Cơ quan Mẫu|Sở Mẫu [B-E]/);
  });
});

describe('Máy chủ CHƯA đặt NGAY_GIA_LAP: nạp xong phải nhắc đặt ngày; nạp lại không tạo trùng; xóa thì kỳ về "chưa mở"', () => {
  let bo: BoThu;
  afterEach(async () => dongBo(bo));

  it('nhắc đúng ngày 2027-07-15; sau khi nạp, đồng hồ về ngày thật; nạp lần hai không thêm gì và vẫn nhắc; quản trị xóa thì sạch, nạp lại được', async () => {
    bo = await boMoi();
    const lan1 = await bo.dv.duLieuMau.nap(docMocks());
    expect([lan1.soBaoCaoDaNap, lan1.canDatNgayGiaLap]).toEqual([17, NGAY_MAU]);
    expect(homNay()).toBe(ngayThat());
    expect(doi(await new Khach(bo.app).get('/api/he-thong/trang-thai'))).toEqual({ coDuLieuMau: true, ngayGiaLap: null });
    expect(await demBaoCao(bo)).toEqual(DEM_MAU);
    expect(await trangThaiKy(bo)).toEqual(['DA_KHOA', 'DANG_MO', 'CHUA_MO', 'CHUA_MO']);

    // Lần hai.
    const truoc = { nk: await bo.db.nhatKy.count(), tep: await bo.db.tep.count(), dia: tepTrongKho(bo).length, bc: await bo.db.baoCaoKy.count(), so: await bo.db.soLieu.count() };
    const lan2 = await bo.dv.duLieuMau.nap(docMocks());
    expect(lan2).toEqual({
      soDonViDaTao: 0,
      soTaiKhoanDaTao: 0,
      soViecDaNap: 0,
      soSoLieuNenDaNap: 0,
      soBaoCaoDaNap: 0,
      soMucTaiSanDaNap: 0,
      canDatNgayGiaLap: NGAY_MAU,
      soDaCo: 25,
      taiKhoanThu: [],
    });
    expect({ nk: await bo.db.nhatKy.count(), tep: await bo.db.tep.count(), dia: tepTrongKho(bo).length, bc: await bo.db.baoCaoKy.count(), so: await bo.db.soLieu.count() }).toEqual(truoc);
    expect(await trangThaiKy(bo)).toEqual(['DA_KHOA', 'DANG_MO', 'CHUA_MO', 'CHUA_MO']);
    expect(homNay()).toBe(ngayThat());

    // Quản trị xóa dữ liệu mẫu.
    const ky = await kyQuy(bo);
    const qt = await quanTriMoi(bo);
    const xoa = await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' });
    expect(xoa.status).toBe(200);
    expect(await trangThaiKy(bo)).toEqual(['CHUA_MO', 'CHUA_MO', 'CHUA_MO', 'CHUA_MO']);
    expect(await dauKyDaMo(bo)).toBeNull();
    expect([await bo.db.baoCaoKy.count(), await bo.db.soLieu.count(), await bo.db.tep.count(), tepTrongKho(bo).length]).toEqual([0, 0, 0, 0]);
    expect([await bo.db.donVi.count({ where: { laMau: true } }), await bo.db.taiKhoan.count({ where: { laMau: true } })]).toEqual([0, 0]);
    // Hạn nộp của kỳ giữ nguyên; lý do mở lại (nếu có) đã xóa.
    expect((await kyQuy(bo)).map((k) => k.hanNop)).toEqual(ky.map((k) => k.hanNop));
    // Nhật ký không mất dòng nào; dòng xóa ghi số kỳ trả về.
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'bao_cao.gui' } })).toBe(16);
    const dongXoa = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'du_lieu_mau.xoa' }, orderBy: { id: 'desc' } });
    // Từ đợt 4 ghi thêm số mục dự án, nhà đất đã xóa.
    expect(dongXoa.chiTiet).toEqual({ soDonViDaXoa: 23, soTaiKhoanDaXoa: 25, soKyTraVe: 2, soMucTaiSan: 24 });
    expect([await bo.db.mucTaiSan.count(), await bo.db.mucTaiSanDiaBan.count(), await bo.db.lichSuTaiSan.count(), await bo.db.khaiKhongCo.count()]).toEqual([0, 0, 0, 0]);

    // Nạp lại sau khi xóa: lại đủ 17 báo cáo, hai kỳ lại được mở.
    const lan3 = await bo.dv.duLieuMau.nap(docMocks());
    expect([lan3.soDonViDaTao, lan3.soBaoCaoDaNap, lan3.taiKhoanThu.length]).toEqual([23, 17, 8]);
    expect(await demBaoCao(bo)).toEqual(DEM_MAU);
    expect(await trangThaiKy(bo)).toEqual(['DA_KHOA', 'DANG_MO', 'CHUA_MO', 'CHUA_MO']);
    expect(tepTrongKho(bo)).toHaveLength(30);
    expect([lan3.soMucTaiSanDaNap, await bo.db.mucTaiSan.count(), await bo.db.khaiKhongCo.count()]).toEqual([24, 24, 8]);
  }, 300_000);

  it('hướng dẫn thử đợt 3, Bài 14: bước đối chứng tìm được tệp theo đúng cách bản hướng dẫn chỉ, rồi tài khoản đơn vị khác và khách không mở được tệp đó; đúng cả khi nạp lần đầu, khi xóa rồi nạp lại, và khi đã có tệp tải lên xen giữa (D5-08, INFO-66)', async () => {
    // Mã tệp là số tăng dần và đổi mỗi lần xóa, nạp lại dữ liệu mẫu, nên từ đợt 4 bản hướng dẫn không ghi cứng một mã cho bước
    // "không mở được tệp của đơn vị khác" nữa. Bài 14 nay có bước đối chứng: tài khoản Phòng 2 mẫu gõ /api/tep/<N>; chưa tải
    // được thì gõ 2N, 3N... cho đến khi tải được; số tải được dùng cho bước của đơn vị khác và bước của khách.
    // Phép thử này đi đúng các bước đó trên dữ liệu thật của ba trường hợp và đòi kết quả đúng như cột "Sẽ thấy".
    const hd = readFileSync(path.join(GOC, 'docs', 'HUONG-DAN-DUNG-THU-DOT-3.md'), 'utf8');
    const bai14 = hd.slice(hd.indexOf('### Bài 14.'), hd.indexOf('## Phần C.'));
    const dongBang = bai14.split('\n').filter((d) => /^\| \d+ \|/.test(d)).map((d) => d.split('|').map((o) => o.trim()));
    // Bước đối chứng: tài khoản, số đầu tiên, tên tệp sẽ tải về, các số gõ tiếp, bước nhảy mỗi lần nạp lại.
    const doiChung = dongBang.find((d) => /gõ địa chỉ `\/api\/tep\/\d+`/.test(d[2]!));
    expect(doiChung, 'bước đối chứng của Bài 14').toBeDefined();
    const buocDoiChung = doiChung![1]!;
    const tkDoiChung = /Đăng nhập `([a-z0-9_]+)`/.exec(doiChung![2]!)![1]!;
    const soDau = Number(/`\/api\/tep\/(\d+)`/.exec(doiChung![2]!)![1]);
    const tenTepGhi = /tên \*\*([^*]+\.pdf)\*\*/.exec(doiChung![3]!)![1]!;
    const soTiep = [...doiChung![3]!.matchAll(/`\/api\/tep\/(\d+)`/g)].map((m) => Number(m[1]));
    const buocNhay = Number(/số tăng thêm (\d+)/.exec(doiChung![3]!)![1]);
    expect(tkDoiChung).toBe('canbo_mau1');
    // Số đầu tiên bằng đúng số tệp của bộ mẫu; các số gõ tiếp là bội của nó; bước nhảy ghi trong bài cũng là số đó.
    expect([soDau, soTiep, buocNhay]).toEqual([30, [60, 90], 30]);
    expect(doiChung![3]).toContain('Không tìm thấy tệp.');
    // Các bước dùng "số ghi ở bước đối chứng": một tài khoản đơn vị và một lượt không đăng nhập.
    const dungSo = dongBang.filter((d) => d[2]!.includes(`\`/api/tep/\` cộng số ghi ở bước ${buocDoiChung}`));
    const buocDonVi = dungSo.find((d) => /Đăng nhập `[a-z0-9_]+`/.test(d[2]!));
    const buocKhach = dungSo.find((d) => d[2]!.startsWith('Không đăng nhập'));
    expect([dungSo.length, buocDonVi !== undefined, buocKhach !== undefined]).toEqual([2, true, true]);
    const tkDonVi = /Đăng nhập `([a-z0-9_]+)`/.exec(buocDonVi![2]!)![1]!;
    expect(buocDonVi![3]).toContain('Không tìm thấy tệp.');
    expect(buocKhach![3]).toContain('Chưa đăng nhập hoặc phiên làm việc đã hết.');
    // Không bước nào của bài còn ghi cứng một mã tệp cho tài khoản đơn vị (lỗi D5-08 cũ).
    expect(dongBang.filter((d) => d !== doiChung && /`\/api\/tep\/\d+`/.test(d[2]!))).toEqual([]);

    const mo = async (k: Khach, ma: number): Promise<unknown[]> => {
      const r = await k.get(`/api/tep/${ma}`);
      return r.status === 200 ? [200, r.headers['content-type'], decodeURIComponent(/filename\*=UTF-8''([^;]+)/.exec(String(r.headers['content-disposition']))?.[1] ?? '')] : [r.status, maLoi(r), cauLoi(r)];
    };
    const donViCua = async (ten: string): Promise<number> => (await bo.db.taiKhoan.findFirstOrThrow({ where: { tenDangNhap: ten } })).donViId!;

    /** Đi đúng các bước của bài trên bộ mẫu vừa nạp; trả [số lần phải gõ ở bước đối chứng, số tải được, tên tệp tải về]. */
    const diCacBuoc = async (ket: KetQuaNapMau): Promise<[number, number, unknown]> => {
      const phong2 = await vaoTaiKhoanThu(bo, ket, tkDoiChung);
      // Tài khoản của bước đơn vị không có tệp mẫu nào, nên tệp tìm được ở bước đối chứng không bao giờ là "của mình".
      expect(await bo.db.tep.count({ where: { donViId: await donViCua(tkDonVi) } })).toBe(0);
      let so = 0;
      let lan = 0;
      let ten: unknown;
      // Bài ghi "cho đến khi tải được tệp": mỗi lần cộng thêm bước nhảy. Dừng ở 20 lần để phép thử không chạy mãi.
      for (lan = 1; lan <= 20; lan++) {
        so = soDau + (lan - 1) * buocNhay;
        const r = await mo(phong2, so);
        if (r[0] === 200) {
          expect(r[1]).toBe('application/pdf');
          ten = r[2];
          break;
        }
        expect(r).toEqual([404, 'NOT_FOUND', 'Không tìm thấy tệp.']);
      }
      expect(lan, 'bước đối chứng phải tìm được một tệp').toBeLessThanOrEqual(20);
      // Tệp tìm được có thật và thuộc đơn vị khác với tài khoản của bước đơn vị.
      const tep = await bo.db.tep.findUniqueOrThrow({ where: { id: so }, select: { donViId: true } });
      expect(tep.donViId).not.toBe(await donViCua(tkDonVi));
      // Bước của đơn vị khác: không mở được, câu đúng như bài ghi. Bước của khách: 401, câu đúng như bài ghi.
      expect(await mo(await vaoTaiKhoanThu(bo, ket, tkDonVi), so)).toEqual([404, 'NOT_FOUND', 'Không tìm thấy tệp.']);
      const r7 = await new Khach(bo.app).get(`/api/tep/${so}`);
      expect([r7.status, cauLoi(r7)]).toEqual([401, 'Chưa đăng nhập hoặc phiên làm việc đã hết.']);
      return [lan, so, ten];
    };
    const khoangMa = async (): Promise<(number | null)[]> => {
      const k = await bo.db.tep.aggregate({ _min: { id: true }, _max: { id: true } });
      return [k._min.id, k._max.id];
    };

    // Trường hợp 1, nạp lần đầu: tệp mẫu mang mã 1 đến 30. Số đầu tiên của bài tải được ngay, đúng tên tệp bài ghi.
    bo = await boMoi();
    const lan1 = await bo.dv.duLieuMau.nap(docMocks());
    expect(await khoangMa()).toEqual([1, 30]);
    expect(await diCacBuoc(lan1)).toEqual([1, 30, tenTepGhi]);

    // Trường hợp 2, xóa rồi nạp lại: tệp mẫu mang mã 31 đến 60. Số đầu báo "Không tìm thấy tệp.", số thứ hai của bài tải được.
    const qt = await quanTriMoi(bo);
    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' })).status).toBe(200);
    const lan2 = await bo.dv.duLieuMau.nap(docMocks());
    expect(await khoangMa()).toEqual([31, 60]);
    expect(await diCacBuoc(lan2)).toEqual([2, 60, tenTepGhi]);

    // Trường hợp 3, người thử đã tải thêm tệp ở các bài trước rồi mới xóa và nạp lại: mã lệch đi, không còn là bội của 30.
    // Cách làm của bài (cộng mãi 30 cho đến khi tải được) vẫn tìm ra một tệp mẫu, vì bộ mẫu chiếm 30 mã liền nhau. Tên tệp
    // lúc này có thể khác tên bài ghi (bài chỉ hứa tên đó khi chưa tải thêm tệp nào); hai bước sau vẫn đúng như bài.
    const xa = await vaoTaiKhoanThu(bo, lan2, 'xa_mau01');
    // Việc CHUNG-05 của đơn vị mẫu này đang ở bước "đang làm" nên còn nhận tệp.
    const idViec = (await bo.db.nhiemVu.findFirstOrThrow({ where: { ma: 'CHUNG-05' } })).id;
    for (let i = 0; i < 7; i++) {
      const r = await taiTep(xa, idViec, pdfMau(`them-${i}`), `tep-them-${i}.pdf`);
      expect([r.status, cauLoi(r)]).toEqual([201, undefined]);
    }
    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' })).status).toBe(200);
    const lan3 = await bo.dv.duLieuMau.nap(docMocks());
    expect(await khoangMa()).toEqual([68, 97]);
    const [soLan, so] = await diCacBuoc(lan3);
    expect([soLan, so]).toEqual([3, 90]);
  }, 300_000);

  it('kỳ do quản trị tự mở từ trước: phần nạp không tự khóa, không ghi dấu; xóa dữ liệu mẫu không trả kỳ đó về "chưa mở"', async () => {
    bo = await boMoi();
    await bo.dv.danhMuc.khoiTao();
    const qt = await quanTriMoi(bo);
    // Lần nạp đầu để có bốn kỳ quý, rồi xóa: kỳ về "chưa mở".
    await bo.dv.duLieuMau.nap(docMocks());
    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' })).status).toBe(200);
    const ky = await kyQuy(bo);
    expect((await qt.post(`/api/quan-tri/ky/${ky[0]!.id}/mo`)).status).toBe(200);
    expect(await trangThaiKy(bo)).toEqual(['DANG_MO', 'CHUA_MO', 'CHUA_MO', 'CHUA_MO']);

    const lan = await bo.dv.duLieuMau.nap(docMocks());
    expect(lan.soBaoCaoDaNap).toBe(17);
    // Quý I do quản trị mở nên vẫn đang mở (tệp mẫu ghi "đã khóa" nhưng phần nạp không tự khóa kỳ của người khác).
    expect(await trangThaiKy(bo)).toEqual(['DANG_MO', 'DANG_MO', 'CHUA_MO', 'CHUA_MO']);
    expect(await dauKyDaMo(bo)).toEqual([ky[1]!.id]);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'ky.khoa' } })).toBe(1);

    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' })).status).toBe(200);
    expect(await trangThaiKy(bo)).toEqual(['DANG_MO', 'CHUA_MO', 'CHUA_MO', 'CHUA_MO']);
    expect(await dauKyDaMo(bo)).toBeNull();
    expect(await bo.db.baoCaoKy.count()).toBe(0);
  }, 300_000);

  it('một báo cáo mẫu sai (vi phạm điều chặn) → hủy MỌI thứ của lần nạp: không tài khoản, không báo cáo, không tệp, kỳ về "chưa mở", không trả mật khẩu nào; đồng hồ về ngày thật', async () => {
    bo = await boMoi();
    const mocks = docMocks();
    const hong = structuredClone(mocks.baoCao) as { baoCao: { donVi: string; quy: number; soLieu: Record<string, number | null> }[] };
    // Quý II của một đơn vị mẫu: "trong đó là người đứng đầu" (S04) lớn hơn số cá nhân bị xử lý (S03) → điều chặn C2.
    const viTri = hong.baoCao.findIndex((b) => b.donVi === 'Cơ quan Mẫu B' && b.quy === 2);
    expect(viTri).toBeGreaterThan(8);
    hong.baoCao[viTri]!.soLieu.S04 = 99;
    const loi = await bo.dv.duLieuMau.nap({ ...mocks, baoCao: hong }).then(
      () => null,
      (e: unknown) => e as { code?: string; message: string },
    );
    expect(loi).not.toBeNull();
    expect(loi!.code).toBe('VALIDATION_ERROR');
    // Câu báo chỉ đúng phần tử, đơn vị, kỳ và nói rõ còn vướng điều chặn nào.
    expect(loi!.message).toContain(`Phần tử thứ ${viTri + 1} của bao-cao-mau.json (Cơ quan Mẫu B, `);
    expect(loi!.message).toContain('S04 (99 người) lớn hơn S03 (2 người).');
    // Lần nạp đầu (chưa có dữ liệu mẫu nào): không có câu "Đang có dữ liệu mẫu cũ", vì không có gì để xóa.
    expect(loi!.message.startsWith('Phần tử thứ ')).toBe(true);
    expect(loi!.message).not.toContain('dữ liệu mẫu cũ');
    // Câu báo không lộ mật khẩu, không có vết lỗi.
    expect(loi!.message).not.toMatch(/\bat \S+ \(|node_modules|\.ts:\d+/);

    expect([await bo.db.donVi.count(), await bo.db.taiKhoan.count(), await bo.db.baoCaoKy.count(), await bo.db.soLieu.count()]).toEqual([0, 0, 0, 0]);
    expect([await bo.db.viecDonVi.count(), await bo.db.soLieuNen.count(), await bo.db.minhChung.count(), await bo.db.tep.count(), tepTrongKho(bo).length]).toEqual([0, 0, 0, 0, 0]);
    expect(await trangThaiKy(bo)).toEqual(['CHUA_MO', 'CHUA_MO', 'CHUA_MO', 'CHUA_MO']);
    expect(await dauKyDaMo(bo)).toBeNull();
    expect(homNay()).toBe(ngayThat());
    expect(doi(await new Khach(bo.app).get('/api/he-thong/trang-thai'))).toEqual({ coDuLieuMau: false, ngayGiaLap: null });

    // Sửa lại tệp rồi nạp: được, đủ số.
    const lan = await bo.dv.duLieuMau.nap(docMocks());
    expect([lan.soDonViDaTao, lan.soBaoCaoDaNap, lan.taiKhoanThu.length]).toEqual([23, 17, 8]);
    expect(await demBaoCao(bo)).toEqual(DEM_MAU);
  }, 300_000);

  // ARCHITECTURE.md 18.15 điểm 14 (ghi chú INFO-40 của lượt kiểm toán 1): bản thử còn dữ liệu mẫu của đợt 2 mà nạp bộ mẫu
  // đợt 3 thì phần mẫu cũ được giữ nên không khớp phần mới; câu của quy tắc nghiệp vụ không nói ra cách gỡ.
  it('còn dữ liệu mẫu cũ (bộ mẫu đợt 2) mà nạp bộ mẫu đợt 3: dừng, hoàn tác đủ, câu báo mở đầu bằng cách gỡ; xóa dữ liệu mẫu rồi nạp lại thì được', async () => {
    bo = await boMoi();
    const mocks = docMocks();
    // Đợt 4 (kiến trúc 19.11 điểm 1, INFO-55): câu ghi đúng tên nút trên trang Quản trị, "Xóa toàn bộ dữ liệu mẫu".
    const CON_MAU_CU = 'Đang có dữ liệu mẫu cũ. Vào Quản trị, mục Dữ liệu mẫu, bấm Xóa toàn bộ dữ liệu mẫu rồi nạp lại.';
    // Bộ mẫu như ở đợt 2: 35 việc đầu, 4 số liệu nền đầu của hai tệp, chưa có báo cáo quý, chưa có tệp PDF thứ hai.
    // Đợt 4: số liệu nền chỉ gửi được khi phần 2 đã khai, nên bộ cũ kèm dấu "Đơn vị không có" của đúng bốn đơn vị có số liệu
    // nền đó (không mục nào). Bộ cũ vì thế có ngày giả lập như bộ đầy đủ.
    const bonDonVi = (mocks.soLieuNen as { donVi: string }[]).slice(0, 4).map((x) => x.donVi);
    const boCu = {
      donVi: mocks.donVi,
      taiKhoanBan: mocks.taiKhoanBan,
      viec: (mocks.viec as unknown[]).slice(0, 35),
      soLieuNen: (mocks.soLieuNen as unknown[]).slice(0, 4),
      tepMinhHoa: mocks.tepMinhHoa,
      taiSan: {
        ngayGiaLap: NGAY_MAU,
        muc: [],
        khongCo: bonDonVi.flatMap((donVi) => [{ donVi, loai: 'NHA_DAT' }, { donVi, loai: 'DU_AN' }]),
      },
    };
    const lan1 = await bo.dv.duLieuMau.nap(boCu);
    expect([lan1.soDonViDaTao, lan1.soTaiKhoanDaTao, lan1.soViecDaNap, lan1.soSoLieuNenDaNap, lan1.soBaoCaoDaNap, lan1.soMucTaiSanDaNap]).toEqual([23, 25, 35, 4, 0, 0]);
    const dem = async (): Promise<number[]> => [
      await bo.db.mucTaiSan.count(),
      await bo.db.mucTaiSanDiaBan.count(),
      await bo.db.lichSuTaiSan.count(),
      await bo.db.khaiKhongCo.count(),
      await bo.db.donVi.count(),
      await bo.db.taiKhoan.count(),
      await bo.db.viecDonVi.count(),
      await bo.db.soLieuNen.count(),
      await bo.db.minhChung.count(),
      await bo.db.baoCaoKy.count(),
      await bo.db.soLieu.count(),
      await bo.db.tep.count(),
      tepTrongKho(bo).length,
    ];
    const truoc = await dem();
    expect(truoc.slice(0, 4)).toEqual([0, 0, 0, 8]);

    // Lần nạp bộ đầy đủ tạo mục dự án, nhà đất cho các đơn vị chưa có phần 2 rồi mới vấp ở số liệu nền: các mục đó cũng phải
    // được hoàn tác (bốn số đầu của dem()).
    const loi = await bo.dv.duLieuMau.nap(mocks).then(
      () => null,
      (e: unknown) => e as { code?: string; message: string },
    );
    expect(loi).not.toBeNull();
    // Câu đầu chỉ cách gỡ; phần sau vẫn là câu gốc, chỉ đúng phần tử và quy tắc bị vướng (đúng câu đã đo ở lượt 1).
    expect(loi!.message).toBe(
      `${CON_MAU_CU} Phần tử thứ 5 của so-lieu-nen-mau.json (Xã Mẫu 02): Chưa gửi được số liệu nền. Còn 2 việc năm 2026 chưa khai tình trạng: CHUNG-03, CHUNG-05.`,
    );
    expect(loi!.message).not.toMatch(/\bat \S+ \(|node_modules|\.ts:\d+/);
    // Hoàn tác đủ: dữ liệu mẫu cũ còn nguyên, không có gì của lần nạp hỏng nằm lại, không kỳ nào bị mở.
    expect(await dem()).toEqual(truoc);
    expect(await trangThaiKy(bo)).toEqual(['CHUA_MO', 'CHUA_MO', 'CHUA_MO', 'CHUA_MO']);
    expect(await dauKyDaMo(bo)).toBeNull();
    expect(homNay()).toBe(ngayThat());

    // Làm đúng theo câu báo: quản trị xóa dữ liệu mẫu, rồi nạp lại.
    const qt = await quanTriMoi(bo);
    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'XOA DU LIEU MAU' })).status).toBe(200);
    const lan3 = await bo.dv.duLieuMau.nap(docMocks());
    expect([lan3.soDonViDaTao, lan3.soViecDaNap, lan3.soSoLieuNenDaNap, lan3.soBaoCaoDaNap, lan3.soMucTaiSanDaNap, lan3.taiKhoanThu.length]).toEqual([23, 56, 11, 17, 24, 8]);
    expect(await demBaoCao(bo)).toEqual(DEM_MAU);
  }, 300_000);

  it('tệp bao-cao-mau.json sai cấu trúc hoặc thiếu tệp PDF của quý II → từ chối, không tạo gì', async () => {
    bo = await boMoi();
    const mocks = docMocks();
    const sua = (lam: (d: { ngayGiaLap: unknown; ky: unknown[]; baoCao: Record<string, unknown>[] }) => void): unknown => {
      const d = structuredClone(mocks.baoCao) as { ngayGiaLap: unknown; ky: unknown[]; baoCao: Record<string, unknown>[] };
      lam(d);
      return d;
    };
    const CA: [string, unknown][] = [
      ['không phải đối tượng', []],
      ['ngày giả lập sai', sua((d) => (d.ngayGiaLap = '15/07/2027'))],
      ['trạng thái lạ', sua((d) => (d.baoCao[0]!.trangThai = 'DA_DUYET'))],
      ['ô số là chuỗi', sua((d) => ((d.baoCao[0]!.soLieu as Record<string, unknown>).S01 = '2'))],
      ['ô số âm', sua((d) => ((d.baoCao[0]!.soLieu as Record<string, unknown>).S01 = -1))],
      ['trường lạ', sua((d) => (d.baoCao[0]!.quyenQuanTri = true))],
    ];
    for (const [ten, baoCao] of CA) {
      await expect(bo.dv.duLieuMau.nap({ ...mocks, baoCao }), ten).rejects.toMatchObject({ code: expect.stringMatching(/^(VALIDATION|INVALID_STATE)/) });
      expect([await bo.db.donVi.count(), await bo.db.taiKhoan.count(), await bo.db.baoCaoKy.count(), tepTrongKho(bo).length], ten).toEqual([0, 0, 0, 0]);
    }
    const { tepMinhHoa2: _bo, ...thieuTep } = mocks;
    await expect(bo.dv.duLieuMau.nap(thieuTep)).rejects.toMatchObject({ code: 'VALIDATION_ERROR', message: expect.stringContaining('Thiếu tệp minh họa tep-minh-hoa-2.pdf.') });
    expect([await bo.db.donVi.count(), await bo.db.taiKhoan.count(), await bo.db.baoCaoKy.count(), tepTrongKho(bo).length]).toEqual([0, 0, 0, 0]);
    expect(await trangThaiKy(bo).catch(() => [])).not.toContain('DANG_MO');
    expect(homNay()).toBe(ngayThat());
  }, 300_000);
});
