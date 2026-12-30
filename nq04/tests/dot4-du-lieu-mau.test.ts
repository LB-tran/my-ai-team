// Đợt 4: dữ liệu mẫu của danh mục dự án, nhà đất (ARCHITECTURE.md mục 19.9, 19.12 điểm 2 và 3; đặc tả mục 14).
// Nạp bằng ĐÚNG các tệp trong mocks/ như lệnh `npm run du-lieu-mau`, vào CSDL tạm và kho tệp tạm ngoài kho mã.
// Điều phải giữ: tệp mẫu chỉ có tên mẫu; số trong bảng của mocks/README.md đúng (chép tay, không lấy từ mã); mẫu và thật
// không trộn; xóa dữ liệu mẫu sạch các bảng của đợt 4 mà không đụng một dòng dữ liệu thật; gặp mục thật dính dữ liệu mẫu thì
// dừng và không xóa gì. Mật khẩu tạm chỉ tồn tại trong bộ nhớ lúc chạy.
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import type { BaoCaoQuy, CapCoTheTrung, DiaBan, SoLieuNen, TaiSanChiTiet, TaiSanCuaDonVi, ViecChiTiet } from '@/core/kieu';
import type { KetQuaNapMau, VaoBaoCaoMau, VaoNapMau, VaoTaiSanMau } from '@/services/du-lieu-mau-service';
import { doi, guiHoanThanh, taiTep, xacNhanViec } from './helpers/dot-2';
import { dienDu, veNgayThat, xacNhanBaoCao } from './helpers/dot-3';
import {
  BANG_DOT_4,
  boMuc,
  chupBang,
  datKhongCo,
  demToanTinh,
  dsToanTinh,
  giuRieng,
  GOC as GOC_TAI_SAN,
  gop,
  layCuaToi,
  taoDonViThu,
  taoMuc,
  taoMucOk,
  tepTaiSan,
  taiTepTaiSan,
  themTepMuc,
  themVanBanMuc,
  xemMuc,
  xuatDanhMuc,
} from './helpers/dot-4';
import type { DonViThu } from './helpers/dot-4';
import { matKhauMoi, taoTaiKhoan } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const docTho = (ten: string): Buffer => readFileSync(path.join(GOC, 'mocks', ten));
const docJson = (ten: string): unknown => JSON.parse(docTho(ten).toString('utf8'));
type VaoDu = Required<VaoNapMau> & Required<VaoBaoCaoMau> & Required<VaoTaiSanMau>;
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
const NGAY_MAU = '2027-07-15';
const ENV = { SESSION_IDLE_MINUTES: 1440, SESSION_ABSOLUTE_HOURS: 24 };
const CUM_XOA = 'XOA DU LIEU MAU';
const KHONG_GOP_MAU_THAT = 'Không gộp mục của dữ liệu mẫu với mục thật.';

interface MucMau {
  donVi: string;
  loai: 'NHA_DAT' | 'DU_AN';
  ten: string;
  diaBan: string[];
  hienTrang: string;
  phuongAn: string;
  phuongAnKhac: string | null;
  hanXuLy: string | null;
  ngayXuLyXong: string | null;
  minhChung: Record<string, unknown>[];
  daBo: { lyDo: string } | null;
}
interface TepTaiSanMau {
  ngayGiaLap: string;
  ghiChu?: string;
  muc: MucMau[];
  khongCo: { donVi: string; loai: 'NHA_DAT' | 'DU_AN' }[];
}

async function boMoi(them: Record<string, unknown> = {}): Promise<BoThu> {
  return dungUngDung({ env: { ...ENV, THU_MUC_TEP: path.join(inject('thuMucTam'), `tep-mau4-${randomUUID()}`), ...them } });
}
async function dongBo(bo: BoThu): Promise<void> {
  await bo.dong();
  rmSync(bo.env.THU_MUC_TEP, { recursive: true, force: true });
  veNgayThat();
}
const tepTrongKho = (bo: BoThu): string[] =>
  existsSync(bo.env.THU_MUC_TEP)
    ? (readdirSync(bo.env.THU_MUC_TEP, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[]).filter((d) => d.isFile()).map((d) => d.name).sort()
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
const xoaMau = (qt: Khach) => qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: CUM_XOA });
/** Mọi bảng có thể bị lệnh xóa dữ liệu mẫu đụng tới. */
const BANG_LIEN_QUAN = [...BANG_DOT_4, 'minh_chung', 'tep', 'ban_nhap', 'lo_nhap', 'don_vi', 'tai_khoan', 'so_lieu_nen', 'nhiem_vu_don_vi', 'bao_cao_ky', 'ky_bao_cao'] as const;
async function chupLienQuan(bo: BoThu): Promise<Record<string, Record<string, unknown>[]>> {
  const ket: Record<string, Record<string, unknown>[]> = {};
  for (const b of BANG_LIEN_QUAN) ket[b] = await chupBang(bo, b);
  return ket;
}

describe('mocks/tai-san-mau.json chỉ có tên mẫu, đúng số lượng đã chốt (mục 19.9, 19.12 điểm 2)', () => {
  const tep = docJson('tai-san-mau.json') as TepTaiSanMau;
  const donViMau = new Map((docJson('don-vi-mau.json') as { ten: string; loai: string }[]).map((d) => [d.ten, d.loai]));

  it('24 mục (16 dự án, 8 nhà, đất), 8 dòng "không có", 5 minh chứng, 4 mục đã xong, 1 mục đã bỏ; ngày giả lập 15/07/2027; đúng các khóa đã chốt', () => {
    expect(Object.keys(tep).sort()).toEqual(['ghiChu', 'khongCo', 'muc', 'ngayGiaLap']);
    expect(tep.ngayGiaLap).toBe(NGAY_MAU);
    expect([tep.muc.length, tep.muc.filter((m) => m.loai === 'DU_AN').length, tep.muc.filter((m) => m.loai === 'NHA_DAT').length]).toEqual([24, 16, 8]);
    expect(tep.khongCo).toHaveLength(8);
    expect(tep.muc.reduce((n, m) => n + m.minhChung.length, 0)).toBe(5);
    expect([tep.muc.filter((m) => m.ngayXuLyXong).length, tep.muc.filter((m) => m.daBo).length]).toEqual([4, 1]);
    for (const m of tep.muc) {
      expect(Object.keys(m).sort(), m.ten).toEqual(['daBo', 'diaBan', 'donVi', 'hanXuLy', 'hienTrang', 'loai', 'minhChung', 'ngayXuLyXong', 'phuongAn', 'phuongAnKhac', 'ten']);
    }
  });

  it('mọi tên đơn vị, tên xã là đơn vị mẫu của don-vi-mau.json; mọi tên mục, hiện trạng, phương án khác, lý do, trích yếu đều mang chữ mẫu; không email, số điện thoại, đường dẫn', () => {
    const laMau = (s: string): boolean => /mẫu|mau/i.test(s);
    for (const m of tep.muc) {
      expect(donViMau.has(m.donVi), m.donVi).toBe(true);
      expect(laMau(m.donVi) && laMau(m.ten) && laMau(m.hienTrang), `${m.donVi}: ${m.ten}`).toBe(true);
      for (const x of m.diaBan) expect([x, donViMau.get(x)]).toEqual([x, 'Xã, phường']);
      // Xã, phường mẫu tự là địa bàn của mình; đơn vị cấp tỉnh mẫu phải chọn ít nhất một xã mẫu.
      if (donViMau.get(m.donVi) === 'Xã, phường') expect(m.diaBan, m.ten).toEqual([m.donVi]);
      else expect(m.diaBan.length, m.ten).toBeGreaterThan(0);
      if (m.phuongAnKhac !== null) expect(laMau(m.phuongAnKhac), m.phuongAnKhac).toBe(true);
      if (m.daBo) expect(laMau(m.daBo.lyDo), m.daBo.lyDo).toBe(true);
      for (const c of m.minhChung) {
        // Tệp: chỉ dùng lại tệp PDF minh họa có sẵn trong mocks/. Văn bản: số và trích yếu đều mang chữ mẫu.
        if (c.loai === 'TEP') expect(c).toEqual({ loai: 'TEP', tep: 'tep-minh-hoa.pdf' });
        else {
          expect(Object.keys(c).sort()).toEqual(['loai', 'ngayVanBan', 'soVanBan', 'trichYeu']);
          expect(laMau(String(c.soVanBan)) && laMau(String(c.trichYeu)), JSON.stringify(c)).toBe(true);
        }
      }
    }
    for (const k of tep.khongCo) expect(donViMau.has(k.donVi), k.donVi).toBe(true);
    const tho = docTho('tai-san-mau.json').toString('utf8');
    expect(tho).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}|https?:\/\/|\b0\d{9,10}\b|[A-Za-z]:\\|\/home\/|\/Users\//);
    // Đúng một dự án của một đơn vị cấp tỉnh mẫu nằm trên hai xã mẫu; không mục nhà, đất nào có hơn một xã.
    expect(tep.muc.filter((m) => m.diaBan.length > 1).map((m) => [m.loai, m.diaBan.length, donViMau.get(m.donVi)])).toEqual([['DU_AN', 2, 'Sở, ngành']]);
  });
});

describe('Nạp bộ mẫu đầy đủ ở ngày giả lập 15/07/2027 rồi dùng lẫn với đơn vị thật', () => {
  let bo: BoThu;
  let ket: KetQuaNapMau;
  let p2Mau: Khach;
  let soMauA: Khach;
  let xaMau01: Khach;
  let p2: Khach;
  let qt: Khach;
  let thatXa: DonViThu;
  let thatSo: DonViThu;
  let mucThatXa: TaiSanChiTiet;
  let mucThatSo: TaiSanChiTiet;
  let idDonVi: Map<string, number>;

  const mucMau = async (ten: string, donVi: string): Promise<{ id: number; ma: string; phienBan: number }> =>
    bo.db.mucTaiSan.findFirstOrThrow({ where: { ten, donVi: { ten: donVi } }, select: { id: true, ma: true, phienBan: true } });

  beforeAll(async () => {
    bo = await boMoi({ NGAY_GIA_LAP: NGAY_MAU });
    ket = await bo.dv.duLieuMau.nap(docMocks());
    p2Mau = await vaoTaiKhoanThu(bo, ket, 'canbo_mau1');
    soMauA = await vaoTaiKhoanThu(bo, ket, 'so_maua');
    xaMau01 = await vaoTaiKhoanThu(bo, ket, 'xa_mau01');
    idDonVi = new Map((await bo.db.donVi.findMany({ select: { id: true, ten: true } })).map((d) => [d.ten, d.id]));
  }, 300_000);
  afterAll(async () => dongBo(bo));

  it('số trong bảng của mocks/README.md: 9 chưa có phương án, 10 đã có, 4 đã xong; 2 quá hạn; 1 đã bỏ; đơn vị "không có" và "chưa khai" đúng danh sách', async () => {
    expect([ket.soMucTaiSanDaNap, ket.soDonViDaTao]).toEqual([24, 23]);
    const d = await demToanTinh(p2Mau);
    expect(d.homNay).toBe(NGAY_MAU);
    const cong = (k: 'tong' | 'chuaCoPhuongAn' | 'daCoPhuongAn' | 'daXuLyXong' | 'quaHan'): number => d.nhaDat.dem[k] + d.duAn.dem[k];
    expect([cong('tong'), cong('chuaCoPhuongAn'), cong('daCoPhuongAn'), cong('daXuLyXong'), cong('quaHan')]).toEqual([23, 9, 10, 4, 2]);
    // Nhà, đất: 6 đơn vị "không có", 9 chưa khai, còn lại 8 có mục. Dự án: 2 "không có", 9 chưa khai, 12 có mục.
    expect(d.nhaDat.khai).toEqual({ coMuc: 8, khongCo: 6, chuaKhai: 9 });
    expect(d.duAn.khai).toEqual({ coMuc: 12, khongCo: 2, chuaKhai: 9 });
    expect(d.nhaDat.donViChuaKhai.map((x) => x.ten).sort()).toEqual(
      ['Xã Mẫu 04', 'Xã Mẫu 09', 'Phường Mẫu 01', 'Sở Mẫu B', 'Sở Mẫu E', 'Cơ quan Mẫu A', 'Cơ quan Mẫu C', 'Cơ quan Mẫu D', 'Cơ quan Mẫu E'].sort(),
    );
    expect(d.duAn.donViChuaKhai.map((x) => x.ten).sort()).toEqual(
      ['Xã Mẫu 04', 'Xã Mẫu 09', 'Phường Mẫu 01', 'Phường Mẫu 03', 'Sở Mẫu B', 'Sở Mẫu E', 'Cơ quan Mẫu C', 'Cơ quan Mẫu D', 'Cơ quan Mẫu E'].sort(),
    );
    // Hai mục quá hạn đúng tên; mục đã bỏ đúng tên và không nằm trong số đếm.
    const ds = await dsToanTinh(p2Mau, 'xemTheo=don-vi&pageSize=100');
    expect(ds.meta.soMuc).toBe(23);
    expect(ds.data.filter((x) => x.muc.quaHanXuLy).map((x) => [x.muc.ten, x.muc.donVi.ten]).sort()).toEqual(
      [['Dự án Mẫu 06 (bãi tập kết tạm)', expect.any(String)], ['Trụ sở cũ Mẫu 02', 'Sở Mẫu A']].sort(),
    );
    const daBo = await dsToanTinh(p2Mau, 'xemTheo=don-vi&trangThaiMuc=da-bo&pageSize=100');
    expect(daBo.data.map((x) => [x.muc.ten, x.muc.donVi.ten, x.muc.daBo])).toEqual([['Dự án Mẫu 11 (khai nhầm)', 'Sở Mẫu A', true]]);
    // Mọi mục, mọi đơn vị của bộ mẫu đều mang dấu mẫu; 5 minh chứng, trong đó 2 tệp PDF.
    expect(await bo.db.mucTaiSan.count({ where: { OR: [{ laMau: false }, { donVi: { laMau: false } }] } })).toBe(0);
    expect([await bo.db.minhChung.count({ where: { mucTaiSanId: { not: null } } }), await bo.db.minhChung.count({ where: { mucTaiSanId: { not: null }, tepId: { not: null } } })]).toEqual([5, 2]);
    expect(await bo.db.khaiKhongCo.count()).toBe(8);
  });

  it('dự án mẫu nằm trên hai xã mẫu chỉ tính một lần; hai cặp có thể trùng đúng như bảng; tệp xuất có dòng "Số liệu minh họa" và đủ 23 dòng', async () => {
    const haiXa = await mucMau('Dự án Mẫu 03', 'Sở Mẫu A');
    const theoXa = await dsToanTinh(p2Mau, 'loai=DU_AN&pageSize=100');
    const dong = theoXa.data.filter((x) => x.muc.id === haiXa.id);
    expect(dong.map((x) => theoXa.nhom.find((n) => n.id === x.nhomId)!.ten).sort()).toEqual(['Xã Mẫu 01', 'Xã Mẫu 02']);
    expect(theoXa.meta.total).toBe(theoXa.meta.soMuc + 1);
    const d = await demToanTinh(p2Mau);
    expect(theoXa.meta.soMuc).toBe(d.duAn.dem.tong);

    const cap = ((await p2Mau.get('/api/tai-san/co-the-trung?pageSize=100')).body as { data: CapCoTheTrung[] }).data;
    const mo = cap.map((c) => [c.a, c.b].map((m) => `${m.ten} / ${m.donVi.ten}`).sort()).sort();
    expect(mo).toEqual(
      [
        ['Dự án Mẫu 05 (chỉnh trang đường) / Xã Mẫu 02', 'Dự án Mẫu 05 (chỉnh trang đường) / Xã Mẫu 02'],
        ['TRU SO CU MAU 02 / Xã Mẫu 01', 'Trụ sở cũ Mẫu 02 / Sở Mẫu A'],
      ].sort(),
    );

    const { dong: xuat } = await xuatDanhMuc(p2Mau);
    expect(xuat[0]![0]).toBe('Số liệu minh họa');
    expect(xuat[1]![0]).toBe('Mã');
    expect(xuat.slice(2)).toHaveLength(23);
    expect(xuat.slice(2).filter((x) => x[2] === 'Dự án Mẫu 03')).toHaveLength(1);
    expect(xuat.slice(2).find((x) => x[2] === 'Dự án Mẫu 03')![3]).toBe('Xã Mẫu 01; Xã Mẫu 02');
    expect(xuat.slice(2).filter((x) => x[10] === 'Có')).toHaveLength(2);
    expect(xuat.slice(2).find((x) => x[2] === 'Nhà văn hóa cũ Mẫu 03')![6]).toMatch(/^Phương án khác: .*mẫu/i);
  });

  it('lịch sử của mục mẫu ghi tên đơn vị mẫu, giờ theo đồng hồ giả lập; đơn vị mẫu thấy đúng mục của mình, không thấy mục của đơn vị mẫu khác', async () => {
    const cuaXa = await layCuaToi(xaMau01);
    expect(cuaXa.donVi.ten).toBe('Xã Mẫu 01');
    expect([...cuaXa.nhaDat.muc, ...cuaXa.duAn.muc]).toHaveLength(3);
    const cuaSo = await layCuaToi(soMauA);
    // Sở Mẫu A có 3 mục trong tệp, 1 đã bỏ.
    expect([[...cuaSo.nhaDat.muc, ...cuaSo.duAn.muc].length, cuaSo.nhaDat.soDaBo + cuaSo.duAn.soDaBo]).toEqual([2, 1]);
    const cuaSoId = [...cuaSo.nhaDat.muc, ...cuaSo.duAn.muc].map((m) => m.id);
    for (const id of cuaSoId) expect((await xaMau01.get(`${GOC_TAI_SAN}/${id}`)).status).toBe(404);
    const ls = await bo.db.lichSuTaiSan.findMany({ include: { mucTaiSan: { select: { donVi: { select: { ten: true } } } } } });
    expect(ls.length).toBeGreaterThanOrEqual(24);
    for (const l of ls) {
      expect(l.tenNguoiLuc).toBe(l.mucTaiSan.donVi.ten);
      expect(l.luc.toISOString() < '2027-07-16').toBe(true);
    }
    // Nhật ký hệ thống của lần nạp không chép tên mục, hiện trạng.
    const nk = JSON.stringify(await chupBang(bo, 'nhat_ky'));
    expect(nk).not.toMatch(/Dự án Mẫu \d|Trụ sở cũ Mẫu|TRU SO CU MAU|Đất hoang Mẫu|Nhà văn hóa cũ Mẫu|đã bỏ trống \(mẫu\)/);
  });

  it('mẫu và thật không trộn: danh sách xã để chọn tách riêng; không tạo, không nhập Excel mục thật trên xã mẫu hay ngược lại; không gộp mục mẫu với mục thật (mục 19.12 điểm 3)', async () => {
    qt = await quanTriMoi(bo);
    const tkP2 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_p2_rieng', quyen: 'THAM_DINH', hoTen: 'Cán bộ riêng (mẫu)' });
    p2 = await vao(bo.app, tkP2.tenDangNhap, tkP2.matKhau);
    thatXa = await taoDonViThu(bo, 'Xã Mẫu Riêng K1', 'dux_riengk1');
    thatSo = await taoDonViThu(bo, 'Sở Mẫu Riêng K2', 'so_riengk2', 'SO_NGANH');
    const xaMauIds = (await bo.db.donVi.findMany({ where: { laMau: true, loai: 'XA_PHUONG' }, select: { id: true } })).map((x) => x.id);
    expect(xaMauIds).toHaveLength(12);

    const diaBan = async (k: Khach): Promise<number[]> => doi<DiaBan[]>(await k.get('/api/dia-ban')).map((x) => x.id).sort((a, b) => a - b);
    expect(await diaBan(thatSo.k)).toEqual([thatXa.donViId]);
    expect(await diaBan(soMauA)).toEqual([...xaMauIds].sort((a, b) => a - b));
    // Ban thấy cả hai nhóm (để lọc).
    expect(await diaBan(p2)).toEqual([...xaMauIds, thatXa.donViId].sort((a, b) => a - b));

    // Tạo: 400 cả hai chiều, kể cả trộn một xã thật với một xã mẫu.
    const truoc = await bo.db.mucTaiSan.count();
    for (const [k, ids] of [
      [thatSo.k, [xaMauIds[0]!]],
      [thatSo.k, [thatXa.donViId, xaMauIds[0]!]],
      [soMauA, [thatXa.donViId]],
      [soMauA, [xaMauIds[0]!, thatXa.donViId]],
    ] as const) {
      const res = await taoMuc(k, { loai: 'DU_AN', ten: 'Đường Mẫu trộn', diaBanIds: [...ids] });
      expect([res.status, maLoi(res)]).toEqual([400, 'VALIDATION_ERROR']);
    }
    // Excel: tên xã mẫu trong tệp của đơn vị thật là dòng lỗi (và ngược lại).
    for (const [k, tenXa] of [[thatSo.k, 'Xã Mẫu 01'], [soMauA, 'Xã Mẫu Riêng K1']] as const) {
      const xt = doi<{ dem: { loi: number; seTao: number } }>(await taiTepTaiSan(k, tepTaiSan([{ loai: 'Dự án, công trình tồn đọng', ten: 'Đường Mẫu trộn Excel', diaBan: tenXa }])), 201);
      expect(xt.dem).toMatchObject({ loi: 1, seTao: 0 });
    }
    expect(await bo.db.mucTaiSan.count()).toBe(truoc);

    // Mục thật: trùng tên với một cặp mẫu nhưng nằm trên xã thật, nên không thành cặp có thể trùng với mục mẫu.
    mucThatXa = await taoMucOk(thatXa.k, { ten: 'Trụ sở cũ Mẫu 02' });
    doi(await themVanBanMuc(thatXa.k, mucThatXa.id), 201);
    doi(await themTepMuc(thatXa.k, mucThatXa.id));
    doi(await datKhongCo(thatXa.k, 'DU_AN'));
    mucThatSo = await taoMucOk(thatSo.k, { loai: 'DU_AN', ten: 'Dự án Mẫu 03', diaBanIds: [thatXa.donViId] });
    const dongThat = await bo.db.mucTaiSan.findMany({ where: { id: { in: [mucThatXa.id, mucThatSo.id] } }, select: { laMau: true } });
    expect(dongThat.map((x) => x.laMau)).toEqual([false, false]);
    const cap = ((await p2.get('/api/tai-san/co-the-trung?pageSize=100')).body as { data: CapCoTheTrung[] }).data;
    expect(cap).toHaveLength(2);
    for (const c of cap) expect([c.a.donVi.laMau, c.b.donVi.laMau]).toEqual([true, true]);

    // Gộp mẫu với thật: 409 đúng câu, cả hai chiều, cả cán bộ thật lẫn cán bộ mẫu; không dòng nào đổi.
    const mauNd = await mucMau('Trụ sở cũ Mẫu 02', 'Sở Mẫu A');
    const mauDa = await mucMau('Dự án Mẫu 03', 'Sở Mẫu A');
    const anh = await chupBang(bo, 'muc_tai_san');
    for (const k of [p2, p2Mau]) {
      for (const [giu, bi] of [[mucThatXa.id, mauNd.id], [mauNd.id, mucThatXa.id], [mucThatSo.id, mauDa.id], [mauDa.id, mucThatSo.id]] as const) {
        const res = await gop(k, giu, bi);
        expect([res.status, maLoi(res), cauLoi(res)]).toEqual([409, 'INVALID_STATE', KHONG_GOP_MAU_THAT]);
      }
    }
    expect(await chupBang(bo, 'muc_tai_san')).toEqual(anh);
  });

  it('xóa dữ liệu mẫu gặp mục thật dính dữ liệu mẫu (ghi thẳng vào CSDL): dừng với 409 nêu mã mục, KHÔNG xóa gì; gỡ chỗ dính rồi xóa thì được', async () => {
    const xaMau = idDonVi.get('Xã Mẫu 05')!;
    const mauDa = await mucMau('Dự án Mẫu 03', 'Sở Mẫu A');
    const cau = (ma: string): string => `Chưa xóa gì. Mục ${ma} của đơn vị thật đang dùng xã, phường mẫu hoặc đã gộp với mục mẫu. Đổi địa bàn hoặc hủy gộp các mục đó rồi xóa lại.`;
    const thu = async (ma: string): Promise<void> => {
      const truoc = await chupLienQuan(bo);
      const dia = tepTrongKho(bo);
      const res = await xoaMau(qt);
      expect([res.status, maLoi(res), cauLoi(res)]).toEqual([409, 'INVALID_STATE', cau(ma)]);
      expect(await chupLienQuan(bo)).toEqual(truoc);
      expect(tepTrongKho(bo)).toEqual(dia);
    };
    // 1. Mục thật có thêm địa bàn là xã mẫu.
    await bo.db.mucTaiSanDiaBan.create({ data: { mucTaiSanId: mucThatSo.id, diaBanId: xaMau } });
    await thu(mucThatSo.ma);
    await bo.db.mucTaiSanDiaBan.delete({ where: { mucTaiSanId_diaBanId: { mucTaiSanId: mucThatSo.id, diaBanId: xaMau } } });
    // 2. Mục thật bị gộp vào mục mẫu.
    await bo.db.mucTaiSan.update({ where: { id: mucThatSo.id }, data: { gopVaoId: mauDa.id } });
    await thu(mucThatSo.ma);
    await bo.db.mucTaiSan.update({ where: { id: mucThatSo.id }, data: { gopVaoId: null } });
    // 3. Mục mẫu bị gộp vào mục thật.
    await bo.db.mucTaiSan.update({ where: { id: mauDa.id }, data: { gopVaoId: mucThatSo.id } });
    await thu(mucThatSo.ma);
    await bo.db.mucTaiSan.update({ where: { id: mauDa.id }, data: { gopVaoId: null } });
    // Chỉ quản trị xóa được; cụm xác nhận sai thì 400.
    for (const k of [p2, p2Mau, thatXa.k, soMauA]) expect((await xoaMau(k)).status).toBe(403);
    expect((await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: 'xoa' })).status).toBe(400);
  });

  it('xóa dữ liệu mẫu: sạch mọi dòng mẫu ở năm bảng của đợt 4, minh chứng, tệp, bản nháp, lô nhập; KHÔNG dòng dữ liệu thật nào đổi; mã mới đánh tiếp sau mục thật còn lại', async () => {
    // Người thử tự làm thêm trên dữ liệu mẫu: thêm mục, bản nháp, lô Excel chờ, gộp hai mục mẫu, giữ riêng một cặp mẫu.
    const themMau = await taoMucOk(xaMau01, { ten: 'Kho Mẫu người thử thêm' });
    doi(await themTepMuc(xaMau01, themMau.id));
    expect((await xaMau01.goi('PUT', `/api/ban-nhap/tai-san-${themMau.id}`, { body: { duLieu: { ten: 'đang gõ dở (mẫu)' } } })).status).toBe(200);
    expect((await taiTepTaiSan(xaMau01, tepTaiSan([{ ten: 'Kho Mẫu trong lô chờ' }]))).status).toBe(201);
    const a = await mucMau('Trụ sở cũ Mẫu 02', 'Sở Mẫu A');
    const b = await mucMau('TRU SO CU MAU 02', 'Xã Mẫu 01');
    doi(await gop(p2Mau, a.id, b.id));
    const c = await bo.db.mucTaiSan.findMany({ where: { ten: 'Dự án Mẫu 05 (chỉnh trang đường)' }, select: { id: true } });
    doi(await giuRieng(p2Mau, c[0]!.id, c[1]!.id));
    // Dữ liệu thật có đủ loại dòng: bản nháp và lô Excel chờ của đơn vị thật, một mục thật đã bỏ.
    expect((await thatXa.k.goi('PUT', `/api/ban-nhap/tai-san-${mucThatXa.id}`, { body: { duLieu: { ten: 'nháp thật (mẫu)' } } })).status).toBe(200);
    expect((await taiTepTaiSan(thatXa.k, tepTaiSan([{ ten: 'Kho Mẫu thật trong lô chờ' }]))).status).toBe(201);
    const thatBo = await taoMucOk(thatXa.k, { ten: 'Lò vôi cũ Mẫu thật đã bỏ' });
    doi(await boMuc(thatXa.k, thatBo.id));

    const donViThat = [thatXa.donViId, thatSo.donViId];
    const mucThat = (await bo.db.mucTaiSan.findMany({ where: { donViId: { in: donViThat } }, select: { id: true } })).map((m) => m.id);
    expect(mucThat).toHaveLength(3);
    const cuaThat = (anh: Record<string, Record<string, unknown>[]>): Record<string, Record<string, unknown>[]> => ({
      muc_tai_san: anh.muc_tai_san!.filter((d) => donViThat.includes(d.donViId as number)),
      muc_tai_san_dia_ban: anh.muc_tai_san_dia_ban!.filter((d) => mucThat.includes(d.mucTaiSanId as number)),
      lich_su_tai_san: anh.lich_su_tai_san!.filter((d) => mucThat.includes(d.mucTaiSanId as number)),
      khai_khong_co: anh.khai_khong_co!.filter((d) => donViThat.includes(d.donViId as number)),
      minh_chung: anh.minh_chung!.filter((d) => mucThat.includes(d.mucTaiSanId as number)),
      tep: anh.tep!.filter((d) => donViThat.includes(d.donViId as number)),
      lo_nhap: anh.lo_nhap!.filter((d) => donViThat.includes(d.donViId as number)),
      ban_nhap: anh.ban_nhap!.filter((d) => [thatXa.id, thatSo.id].includes(d.taiKhoanId as number)),
      don_vi: anh.don_vi!.filter((d) => donViThat.includes(d.id as number)),
    });
    const truoc = cuaThat(await chupLienQuan(bo));
    // Hai lô của đơn vị thật: lô có dòng lỗi của sở thật ở phép thử "không trộn" và lô chờ của xã thật vừa tải.
    expect([truoc.muc_tai_san!.length, truoc.minh_chung!.length, truoc.tep!.length, truoc.khai_khong_co!.length, truoc.lo_nhap!.length, truoc.ban_nhap!.length]).toEqual([3, 2, 1, 1, 2, 1]);
    const tepThat = truoc.tep!.map((x) => String(x.maLuu));
    const soMauTruoc = await bo.db.mucTaiSan.count({ where: { donVi: { laMau: true } } });
    expect(soMauTruoc).toBe(25);

    const res = await xoaMau(qt);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ data: { soDonViDaXoa: 23, soTaiKhoanDaXoa: 25 } });

    const sau = await chupLienQuan(bo);
    // Không còn gì của dữ liệu mẫu.
    expect([await bo.db.donVi.count({ where: { laMau: true } }), await bo.db.taiKhoan.count({ where: { laMau: true } })]).toEqual([0, 0]);
    expect(sau.muc_tai_san!.map((d) => d.id).sort()).toEqual([...mucThat].sort());
    expect(sau.cap_giu_rieng).toEqual([]);
    expect(sau.minh_chung!.every((d) => d.mucTaiSanId !== null && mucThat.includes(d.mucTaiSanId as number))).toBe(true);
    expect(sau.lo_nhap!.every((d) => d.donViId === null || donViThat.includes(d.donViId as number))).toBe(true);
    expect(sau.don_vi!.map((d) => d.id).sort()).toEqual([...donViThat].sort());
    // Dữ liệu thật: nguyên từng dòng, từng cột.
    expect(cuaThat(sau)).toEqual(truoc);
    // Trên đĩa chỉ còn đúng tệp của đơn vị thật.
    expect(tepTrongKho(bo).map((t) => t.replace(/\.[a-z]+$/, ''))).toEqual(tepThat.sort());
    // Nhật ký: một dòng xóa, ghi số mục đã xóa, không tên mục.
    const dongXoa = await bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'du_lieu_mau.xoa' }, orderBy: { id: 'desc' } });
    expect(dongXoa.chiTiet).toMatchObject({ soDonViDaXoa: 23, soTaiKhoanDaXoa: 25, soMucTaiSan: 25 });
    expect(JSON.stringify(dongXoa.chiTiet)).not.toMatch(/Mẫu/);

    // Đơn vị thật dùng tiếp bình thường: xem, tải tệp, số đếm của tỉnh chỉ còn mục thật, tệp xuất không còn dòng "Số liệu minh họa".
    const cuaToi = doi<TaiSanCuaDonVi>(await thatXa.k.get(GOC_TAI_SAN));
    expect([cuaToi.nhaDat.muc.map((m) => m.id), cuaToi.nhaDat.soDaBo, cuaToi.duAn.tinhTrangKhai]).toEqual([[mucThatXa.id], 1, 'KHONG_CO']);
    const d = await demToanTinh(p2);
    expect([d.nhaDat.dem.tong, d.duAn.dem.tong]).toEqual([1, 1]);
    const { dong } = await xuatDanhMuc(p2);
    expect(dong[0]![0]).toBe('Mã');
    expect(dong.slice(1).map((x) => x[0])).toEqual([mucThatXa.ma, mucThatSo.ma]);
    expect(((await p2.get('/api/tai-san/co-the-trung')).body as { data: unknown[] }).data).toEqual([]);
    // Mã đánh tiếp sau mục còn lại lớn nhất của từng loại (không quay về 0001, không trùng mã cũ).
    const soMa = (ma: string): number => Number(ma.replace(/^\D+/, ''));
    const moiNd = await taoMucOk(thatXa.k, { ten: 'Nhà kho Mẫu sau khi xóa mẫu' });
    const moiDa = await taoMucOk(thatSo.k, { loai: 'DU_AN', ten: 'Đường Mẫu sau khi xóa mẫu', diaBanIds: [thatXa.donViId] });
    expect(soMa(moiNd.ma)).toBe(soMa(thatBo.ma) + 1);
    expect(soMa(moiDa.ma)).toBe(soMa(mucThatSo.ma) + 1);
    // Xóa lần hai: không còn gì để xóa, không lỗi, dữ liệu thật vẫn nguyên.
    const lan2 = await xoaMau(qt);
    expect([200, 409]).toContain(lan2.status);
    expect((await chupBang(bo, 'muc_tai_san')).length).toBe(5);
  }, 120_000);
});

// Chốt sau phần 1 (ARCHITECTURE.md 19.12 điểm 6, INFO-62, INFO-63): tài khoản mẫu không gộp, hủy gộp, giữ riêng, bỏ giữ riêng
// được mục thật; không giữ riêng một mục mẫu với một mục thật. Nhờ vậy xóa dữ liệu mẫu không để lại mục thật trỏ tới tài khoản
// hay mục đã xóa. Cặp trộn đã lỡ có (dữ liệu của bản trước) thì cán bộ thật vẫn gỡ được.
describe('Tài khoản mẫu không thao tác trên mục thật; mẫu và thật không giữ riêng với nhau', () => {
  let bo: BoThu;
  afterAll(async () => dongBo(bo));
  const CAU_TAI_KHOAN_MAU = 'Tài khoản mẫu không thao tác trên dữ liệu thật.';
  const KHONG_GIU_RIENG_MAU_THAT = 'Không giữ riêng mục của dữ liệu mẫu với mục thật.';
  const BANG = [...BANG_DOT_4, 'nhat_ky'] as const;
  const chup = async (): Promise<Record<string, Record<string, unknown>[]>> => {
    const ket: Record<string, Record<string, unknown>[]> = {};
    for (const b of BANG) ket[b] = await chupBang(bo, b);
    return ket;
  };
  const loi = (res: { status: number; body: unknown }): [number, string | undefined, string | undefined] => [res.status, maLoi(res as never), cauLoi(res as never)];
  const huyGop = async (k: Khach, id: number, xemBang: Khach) =>
    k.post(`/api/tham-dinh/tai-san/${id}/huy-gop`, { phienBan: (await xemMuc(xemBang, id)).phienBan, lyDo: 'Gỡ cặp trộn (mẫu).' });
  const boGiuRieng = (k: Khach, aId: number, bId: number) => k.goi('DELETE', '/api/tham-dinh/tai-san/giu-rieng', { body: { aId, bId } });

  it('cán bộ Phòng 2 mẫu gộp, hủy gộp, giữ riêng, bỏ giữ riêng mục thật: 409 đúng câu, không ghi gì; giữ riêng mẫu với thật: 409 với cả cán bộ thật; trên mục mẫu thì tài khoản mẫu làm được; cặp trộn đã lỡ có thì cán bộ thật gỡ được; xóa dữ liệu mẫu xong mục thật không trỏ tới gì đã xóa', async () => {
    bo = await boMoi({ NGAY_GIA_LAP: NGAY_MAU });
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    const p2Mau = await vaoTaiKhoanThu(bo, ket, 'canbo_mau1');
    const qt = await quanTriMoi(bo);
    const tkP2 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_p2_rieng', quyen: 'THAM_DINH', hoTen: 'Cán bộ riêng (mẫu)' });
    const p2 = await vao(bo.app, tkP2.tenDangNhap, tkP2.matKhau);
    const thatXa = await taoDonViThu(bo, 'Xã Mẫu Riêng K3', 'dux_riengk3');
    const thatSo = await taoDonViThu(bo, 'Sở Mẫu Riêng K4', 'so_riengk4', 'SO_NGANH');
    const m1 = await taoMucOk(thatXa.k, { loai: 'DU_AN', ten: 'Cầu Mẫu riêng một' });
    const m2 = await taoMucOk(thatSo.k, { loai: 'DU_AN', ten: 'Cầu Mẫu riêng một', diaBanIds: [thatXa.donViId] });
    const m3 = await taoMucOk(thatXa.k, { loai: 'DU_AN', ten: 'Kè Mẫu riêng ba' });
    const m4 = await taoMucOk(thatXa.k, { loai: 'DU_AN', ten: 'Kè Mẫu riêng bốn' });
    const mau = await bo.db.mucTaiSan.findFirstOrThrow({ where: { ten: 'Dự án Mẫu 03', donVi: { laMau: true } }, select: { id: true, ma: true } });

    // 1. Cán bộ mẫu trên hai mục thật: gộp, giữ riêng bị từ chối, không dòng nào đổi, không dòng nhật ký nào thêm.
    let anh = await chup();
    expect(loi(await gop(p2Mau, m1.id, m2.id))).toEqual([409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU]);
    expect(loi(await giuRieng(p2Mau, m1.id, m2.id))).toEqual([409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU]);
    expect(loi(await boGiuRieng(p2Mau, m1.id, m2.id))).toEqual([409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU]);
    expect(await chup()).toEqual(anh);

    // 2. Cán bộ thật gộp và giữ riêng mục thật; cán bộ mẫu không hủy gộp, không bỏ giữ riêng được.
    doi(await gop(p2, m1.id, m2.id));
    doi(await giuRieng(p2, m3.id, m4.id));
    anh = await chup();
    expect(loi(await huyGop(p2Mau, m2.id, p2))).toEqual([409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU]);
    expect(loi(await boGiuRieng(p2Mau, m3.id, m4.id))).toEqual([409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU]);
    expect(await chup()).toEqual(anh);

    // 3. Giữ riêng một mục mẫu với một mục thật: 409 với cả hai cán bộ, cả hai chiều.
    for (const k of [p2, p2Mau]) {
      for (const [a, b] of [[mau.id, m3.id], [m3.id, mau.id]] as const) {
        expect(loi(await giuRieng(k, a, b))).toEqual([409, 'INVALID_STATE', KHONG_GIU_RIENG_MAU_THAT]);
      }
    }
    expect(await chup()).toEqual(anh);

    // 4. Trên dữ liệu mẫu, tài khoản mẫu vẫn làm đủ bốn việc.
    const capMau = ((await p2Mau.get('/api/tai-san/co-the-trung?pageSize=100')).body as { data: CapCoTheTrung[] }).data.find((c) => c.a.donVi.laMau && c.b.donVi.laMau)!;
    expect(capMau).toBeDefined();
    doi(await giuRieng(p2Mau, capMau.a.id, capMau.b.id));
    expect((await boGiuRieng(p2Mau, capMau.a.id, capMau.b.id)).status).toBe(200);
    doi(await gop(p2Mau, capMau.a.id, capMau.b.id));
    expect((await huyGop(p2Mau, capMau.b.id, p2Mau)).status).toBe(200);

    // 5. Cặp trộn đã lỡ có từ bản trước (ghi thẳng vào CSDL): một cặp giữ riêng mẫu với thật, một mục thật gộp vào mục mẫu.
    await bo.db.capGiuRieng.create({ data: { mucNhoId: Math.min(mau.id, m3.id), mucLonId: Math.max(mau.id, m3.id), boiId: tkP2.id, luc: new Date() } });
    await bo.db.mucTaiSan.update({ where: { id: m4.id }, data: { gopVaoId: mau.id, gopLuc: new Date(), gopBoiId: tkP2.id } });
    anh = await chup();
    expect(loi(await boGiuRieng(p2Mau, mau.id, m3.id))).toEqual([409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU]);
    expect(loi(await huyGop(p2Mau, m4.id, p2))).toEqual([409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU]);
    expect(await chup()).toEqual(anh);
    expect((await boGiuRieng(p2, mau.id, m3.id)).status).toBe(200);
    expect((await huyGop(p2, m4.id, p2)).status).toBe(200);
    expect(await bo.db.capGiuRieng.count({ where: { OR: [{ mucNhoId: mau.id }, { mucLonId: mau.id }] } })).toBe(0);
    expect((await bo.db.mucTaiSan.findUniqueOrThrow({ where: { id: m4.id } })).gopVaoId).toBeNull();

    // 6. Xóa dữ liệu mẫu: bốn mục thật còn nguyên; lịch sử của chúng không đổi một dòng; không cột nào trỏ tới tài khoản đã xóa.
    const idThat = [m1.id, m2.id, m3.id, m4.id];
    const lichSuTruoc = (await chupBang(bo, 'lich_su_tai_san')).filter((d) => idThat.includes(d.mucTaiSanId as number));
    expect((await xoaMau(qt)).status).toBe(200);
    expect((await bo.db.mucTaiSan.findMany({ select: { id: true }, orderBy: { id: 'asc' } })).map((x) => x.id)).toEqual(idThat);
    expect((await chupBang(bo, 'lich_su_tai_san')).filter((d) => idThat.includes(d.mucTaiSanId as number))).toEqual(lichSuTruoc);
    const taiKhoanCon = new Set((await bo.db.taiKhoan.findMany({ select: { id: true } })).map((t) => t.id));
    const mucCon = new Set(idThat);
    for (const l of await bo.db.lichSuTaiSan.findMany()) {
      expect(taiKhoanCon.has(l.taiKhoanId), `lịch sử ${l.id} trỏ tới tài khoản ${l.taiKhoanId} đã xóa`).toBe(true);
      if (l.lienQuanId !== null && !mucCon.has(l.lienQuanId)) {
        // Chỉ hai dòng của cặp trộn dựng tay ở bước 5 còn nhắc tới mục mẫu đã xóa; trang vẫn mở được, không hiện mã.
        expect([m3.id, m4.id]).toContain(l.mucTaiSanId);
      }
    }
    for (const m of await bo.db.mucTaiSan.findMany()) {
      for (const cot of [m.taoBoiId, m.gopBoiId, m.boBoiId]) if (cot !== null) expect(taiKhoanCon.has(cot), `mục ${m.ma}`).toBe(true);
    }
    for (const c of await bo.db.capGiuRieng.findMany()) expect(taiKhoanCon.has(c.boiId)).toBe(true);
    for (const id of idThat) expect((await p2.get(`/api/tai-san/${id}`)).status, String(id)).toBe(200);
    for (const id of [m1.id, m3.id, m4.id]) expect((await thatXa.k.get(`${GOC_TAI_SAN}/${id}`)).status).toBe(200);
    const ct4 = await xemMuc(p2, m4.id);
    expect(ct4.lichSu.every((l) => l.nguoi.length > 0)).toBe(true);
    expect(ct4.lichSu.find((l) => l.hanhDong === 'HUY_GOP')?.lienQuanMa ?? null).toBeNull();
  }, 300_000);
});

describe('CSDL mẫu của đợt 3 vừa cập nhật (đã có đơn vị, việc, số liệu nền, báo cáo mẫu; chưa có mục nào): nạp lại thêm đủ phần đợt 4', () => {
  let bo: BoThu;
  afterAll(async () => dongBo(bo));

  it('nạp lại: thêm đủ 24 mục, 8 dòng "không có", 5 minh chứng; không tạo lại đơn vị, tài khoản, việc, số liệu nền, báo cáo; không in lại mật khẩu tạm', async () => {
    bo = await boMoi({ NGAY_GIA_LAP: NGAY_MAU });
    const lan1 = await bo.dv.duLieuMau.nap(docMocks());
    expect(lan1.soMucTaiSanDaNap).toBe(24);
    // Đưa năm bảng của đợt 4 về rỗng như ngay sau migration (xóa thẳng trong CSDL, kèm minh chứng và tệp của mục).
    const tepMuc = await bo.db.tep.findMany({ where: { minhChung: { is: { mucTaiSanId: { not: null } } } }, select: { id: true } });
    await bo.db.minhChung.deleteMany({ where: { mucTaiSanId: { not: null } } });
    await bo.db.tep.deleteMany({ where: { id: { in: tepMuc.map((t) => t.id) } } });
    await bo.db.capGiuRieng.deleteMany();
    await bo.db.lichSuTaiSan.deleteMany();
    await bo.db.mucTaiSanDiaBan.deleteMany();
    await bo.db.mucTaiSan.deleteMany();
    await bo.db.khaiKhongCo.deleteMany();
    const dem = async (): Promise<number[]> => [
      await bo.db.donVi.count(),
      await bo.db.taiKhoan.count(),
      await bo.db.viecDonVi.count(),
      await bo.db.soLieuNen.count(),
      await bo.db.baoCaoKy.count(),
      await bo.db.soLieu.count(),
      await bo.db.minhChung.count({ where: { mucTaiSanId: null } }),
    ];
    const truoc = await dem();
    const nenTruoc = await chupBang(bo, 'so_lieu_nen');

    const lan2 = await bo.dv.duLieuMau.nap(docMocks());
    expect(lan2).toMatchObject({ soDonViDaTao: 0, soTaiKhoanDaTao: 0, soViecDaNap: 0, soSoLieuNenDaNap: 0, soBaoCaoDaNap: 0, soMucTaiSanDaNap: 24, taiKhoanThu: [] });
    expect(await dem()).toEqual(truoc);
    expect(await chupBang(bo, 'so_lieu_nen')).toEqual(nenTruoc);
    expect([await bo.db.mucTaiSan.count(), await bo.db.khaiKhongCo.count(), await bo.db.minhChung.count({ where: { mucTaiSanId: { not: null } } })]).toEqual([24, 8, 5]);
    expect(await bo.db.mucTaiSan.count({ where: { laMau: false } })).toBe(0);
    // Lần ba: không thêm gì nữa.
    const lan3 = await bo.dv.duLieuMau.nap(docMocks());
    expect(lan3.soMucTaiSanDaNap).toBe(0);
    expect(await bo.db.mucTaiSan.count()).toBe(24);
  }, 300_000);
});

// Đợt 4, phần 2, mục C (ngoài phạm vi đợt 4; hành vi có từ đợt 2, đợt 3): tài khoản mẫu của Phòng 2 trên hồ sơ của đơn vị THẬT
// ở phần việc (đợt 2), số liệu nền (đợt 2) và báo cáo quý (đợt 3). Đợt 4 đã chốt quy tắc "Tài khoản mẫu không thao tác trên dữ
// liệu thật." cho danh mục dự án, nhà đất (INFO-62); ba phần cũ chưa có quy tắc đó. Xếp mức Thấp, ghi là D6-05 trong AUDIT.md.
describe('Tài khoản mẫu không thẩm định hồ sơ của đơn vị thật ở đợt 2, đợt 3 (D6-05, đã sửa ở phần 3; mục 19.12 điểm 7)', () => {
  let bo: BoThu;
  afterAll(async () => dongBo(bo));
  const CAU_TAI_KHOAN_MAU = 'Tài khoản mẫu không thao tác trên dữ liệu thật.';
  const LY_DO_CHAM = 'Chậm vì chờ văn bản hướng dẫn (mẫu)';
  const TU_CHOI = [409, 'INVALID_STATE', CAU_TAI_KHOAN_MAU];
  const ba = (res: { status: number; body: unknown }): [number, string | undefined, string | undefined] => [res.status, maLoi(res as never), cauLoi(res as never)];
  const guiViec = async (k: Khach, ma: string): Promise<ViecChiTiet> => {
    const id = (await bo.db.nhiemVu.findFirstOrThrow({ where: { ma } })).id;
    doi(await taiTep(k, id), 201);
    return doi<ViecChiTiet>(await guiHoanThanh(k, id, '2027-07-10', { lyDoCham: LY_DO_CHAM }));
  };
  // Mọi bảng mà chín lệnh thẩm định của đợt 2, đợt 3 có thể ghi, cộng nhật ký.
  const BANG_THAM_DINH = ['nhiem_vu_don_vi', 'so_lieu_nen', 'bao_cao_ky', 'so_lieu', 'ket_qua_viec', 'minh_chung', 'nhat_ky'] as const;
  const chup = async (): Promise<Record<string, Record<string, unknown>[]>> => {
    const ket: Record<string, Record<string, unknown>[]> = {};
    for (const b of BANG_THAM_DINH) ket[b] = await chupBang(bo, b);
    return ket;
  };
  const viec = {
    xacNhan: (k: Khach, id: number, phienBan: number) => xacNhanViec(k, id, { phienBan, daNhanBanMat: true, camKetKhacNguoiNhap: true }),
    traLai: (k: Khach, id: number, phienBan: number) => k.post(`/api/tham-dinh/viec/${id}/tra-lai`, { phienBan, yKien: 'Bổ sung minh chứng (mẫu).' }),
    huy: (k: Khach, id: number, phienBan: number) => k.post(`/api/tham-dinh/viec/${id}/huy-xac-nhan`, { phienBan, lyDo: 'Xác nhận nhầm (mẫu).' }),
  };
  const nen = {
    xacNhan: (k: Khach, id: number, phienBan: number) => k.post(`/api/tham-dinh/so-lieu-nen/${id}/xac-nhan`, { phienBan, camKetKhacNguoiNhap: true }),
    traLai: (k: Khach, id: number, phienBan: number) => k.post(`/api/tham-dinh/so-lieu-nen/${id}/tra-lai`, { phienBan, yKien: 'Rà lại số (mẫu).' }),
    huy: (k: Khach, id: number, phienBan: number) => k.post(`/api/tham-dinh/so-lieu-nen/${id}/huy-xac-nhan`, { phienBan, lyDo: 'Xác nhận nhầm (mẫu).' }),
  };
  const baoCao = {
    xacNhan: (k: Khach, id: number, phienBan: number) => xacNhanBaoCao(k, id, phienBan, true),
    traLai: (k: Khach, id: number, phienBan: number) => k.post(`/api/tham-dinh/bao-cao-quy/${id}/tra-lai`, { phienBan, yKien: 'Rà lại số (mẫu).' }),
    huy: (k: Khach, id: number, phienBan: number) => k.post(`/api/tham-dinh/bao-cao-quy/${id}/huy-xac-nhan`, { phienBan, lyDo: 'Xác nhận nhầm (mẫu).' }),
  };
  const phienBanCua = (res: { body: unknown }): number => (res.body as { data: { phienBan: number } }).data.phienBan;

  it('cán bộ Phòng 2 mẫu gọi đủ chín lệnh ghi của thẩm định (xác nhận, trả lại, hủy xác nhận trên việc, số liệu nền, báo cáo quý) với hồ sơ của đơn vị thật: 409 INVALID_STATE đúng câu, không dòng nào đổi, không thêm dòng nhật ký; cán bộ thật gọi đúng các lệnh đó trên đúng các hồ sơ đó thì được', async () => {
    bo = await boMoi({ NGAY_GIA_LAP: NGAY_MAU });
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    const p2Mau = await vaoTaiKhoanThu(bo, ket, 'canbo_mau1');
    const tkP2 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_p2_rieng5', quyen: 'THAM_DINH', hoTen: 'Cán bộ riêng (mẫu)' });
    const p2 = await vao(bo.app, tkP2.tenDangNhap, tkP2.matKhau);
    const that = await taoDonViThu(bo, 'Xã Mẫu Riêng K5', 'dux_riengk5');
    expect((await bo.db.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: 'canbo_mau1' } })).laMau).toBe(true);
    expect((await bo.db.donVi.findUniqueOrThrow({ where: { id: that.donViId } })).laMau).toBe(false);

    // Việc: hai việc đang chờ xác nhận, một việc cán bộ thật đã xác nhận.
    const v1 = await guiViec(that.k, 'CHUNG-01');
    const v2 = await guiViec(that.k, 'CHUNG-02');
    const v3 = await guiViec(that.k, 'CHUNG-03');
    const v3Xong = doi<ViecChiTiet>(await xacNhanViec(p2, v3.id!, { phienBan: v3.phienBan }));
    // Số liệu nền của đơn vị thật đang chờ xác nhận (đặt thẳng trạng thái: đường gửi thật đòi khai hết việc năm 2026).
    const kyNen = await bo.db.kyBaoCao.findFirstOrThrow({ where: { loai: 'SO_LIEU_NEN' } });
    const dongNen = await bo.db.soLieuNen.upsert({
      where: { donViId: that.donViId },
      create: { donViId: that.donViId, kyId: kyNen.id, phienBan: 1, trangThai: 'DA_GUI', conPhaiThuHoi: 100n, donTon: 1, guiLuc: new Date(), guiBoiId: that.id },
      update: { trangThai: 'DA_GUI', guiLuc: new Date(), guiBoiId: that.id },
    });
    // Báo cáo quý của đơn vị thật đang chờ xác nhận (điền đủ qua lệnh thật, rồi đặt thẳng trạng thái "đã gửi": đường gửi thật
    // đòi báo cáo quý trước đã được xác nhận).
    const kyMo = await bo.db.kyBaoCao.findFirstOrThrow({ where: { loai: 'QUY', trangThai: 'DANG_MO' } });
    const bc = await dienDu(that.k, kyMo.id);
    await bo.db.baoCaoKy.update({ where: { id: bc.id! }, data: { trangThai: 'DA_GUI', guiLuc: new Date(), guiBoiId: that.id } });

    // 1. Bảy lệnh trên hồ sơ đang ở đúng trạng thái mà lệnh đòi: tài khoản mẫu bị từ chối, không ghi gì.
    // (Bộ mẫu có sẵn dòng nhật ký mang tên tài khoản mẫu cho hồ sơ mẫu; số dòng đó không được tăng.)
    const soDongNhatKyMau = await bo.db.nhatKy.count({ where: { tenDangNhap: 'canbo_mau1' } });
    let anh = await chup();
    const ketQua: Record<string, unknown> = {
      'việc: xác nhận': ba(await viec.xacNhan(p2Mau, v1.id!, v1.phienBan)),
      'việc: trả lại': ba(await viec.traLai(p2Mau, v2.id!, v2.phienBan)),
      'việc: hủy xác nhận': ba(await viec.huy(p2Mau, v3.id!, v3Xong.phienBan)),
      'số liệu nền: xác nhận': ba(await nen.xacNhan(p2Mau, dongNen.id, dongNen.phienBan)),
      'số liệu nền: trả lại': ba(await nen.traLai(p2Mau, dongNen.id, dongNen.phienBan)),
      'báo cáo quý: xác nhận': ba(await baoCao.xacNhan(p2Mau, bc.id!, bc.phienBan)),
      'báo cáo quý: trả lại': ba(await baoCao.traLai(p2Mau, bc.id!, bc.phienBan)),
    };
    expect(await chup()).toEqual(anh);

    // 2. Cán bộ thật xác nhận số liệu nền và báo cáo; tài khoản mẫu không hủy xác nhận được, không ghi gì.
    const nenXong = await nen.xacNhan(p2, dongNen.id, dongNen.phienBan);
    const bcXong = await baoCao.xacNhan(p2, bc.id!, bc.phienBan);
    expect([nenXong.status, bcXong.status]).toEqual([200, 200]);
    anh = await chup();
    ketQua['số liệu nền: hủy xác nhận'] = ba(await nen.huy(p2Mau, dongNen.id, phienBanCua(nenXong)));
    ketQua['báo cáo quý: hủy xác nhận'] = ba(await baoCao.huy(p2Mau, bc.id!, phienBanCua(bcXong)));
    expect(await chup()).toEqual(anh);

    expect(ketQua).toEqual({
      'việc: xác nhận': TU_CHOI,
      'việc: trả lại': TU_CHOI,
      'việc: hủy xác nhận': TU_CHOI,
      'số liệu nền: xác nhận': TU_CHOI,
      'số liệu nền: trả lại': TU_CHOI,
      'số liệu nền: hủy xác nhận': TU_CHOI,
      'báo cáo quý: xác nhận': TU_CHOI,
      'báo cáo quý: trả lại': TU_CHOI,
      'báo cáo quý: hủy xác nhận': TU_CHOI,
    });
    // Chín lần bị từ chối không thêm dòng nhật ký nào mang tên tài khoản mẫu.
    expect(await bo.db.nhatKy.count({ where: { tenDangNhap: 'canbo_mau1' } })).toBe(soDongNhatKyMau);

    // 3. Đúng các lệnh đó, đúng các hồ sơ đó, cán bộ thật làm được: lệnh của tài khoản mẫu bị từ chối vì tài khoản, không vì
    // hồ sơ sai trạng thái. Thứ tự theo ràng buộc của nghiệp vụ: gỡ báo cáo quý trước rồi mới gỡ số liệu nền.
    const that200: Record<string, number> = {};
    that200['việc: xác nhận'] = (await viec.xacNhan(p2, v1.id!, v1.phienBan)).status;
    that200['việc: trả lại'] = (await viec.traLai(p2, v2.id!, v2.phienBan)).status;
    that200['việc: hủy xác nhận'] = (await viec.huy(p2, v3.id!, v3Xong.phienBan)).status;
    const bcHuy = await baoCao.huy(p2, bc.id!, phienBanCua(bcXong));
    that200['báo cáo quý: hủy xác nhận'] = bcHuy.status;
    that200['báo cáo quý: trả lại'] = (await baoCao.traLai(p2, bc.id!, phienBanCua(bcHuy))).status;
    const nenHuy = await nen.huy(p2, dongNen.id, phienBanCua(nenXong));
    that200['số liệu nền: hủy xác nhận'] = nenHuy.status;
    that200['số liệu nền: trả lại'] = (await nen.traLai(p2, dongNen.id, phienBanCua(nenHuy))).status;
    expect(that200).toEqual({
      'việc: xác nhận': 200,
      'việc: trả lại': 200,
      'việc: hủy xác nhận': 200,
      'báo cáo quý: hủy xác nhận': 200,
      'báo cáo quý: trả lại': 200,
      'số liệu nền: hủy xác nhận': 200,
      'số liệu nền: trả lại': 200,
    });

    // 4. Phiên bản cũ: tài khoản mẫu nhận lỗi phiên bản như mọi người (bước kiểm phiên bản đứng trước), vẫn không ghi gì.
    anh = await chup();
    const cu = await viec.xacNhan(p2Mau, v1.id!, v1.phienBan);
    expect([cu.status, maLoi(cu as never)]).toEqual([409, 'CONFLICT']);
    expect(await chup()).toEqual(anh);
  }, 300_000);

  it('trên hồ sơ của đơn vị mẫu thì không vướng: tài khoản mẫu (như trong ba bản hướng dẫn dùng thử) và tài khoản thật đều chạy đủ chín lệnh thẩm định', async () => {
    if (bo) await dongBo(bo);
    bo = await boMoi({ NGAY_GIA_LAP: NGAY_MAU });
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    const p2Mau = await vaoTaiKhoanThu(bo, ket, 'canbo_mau1');
    const tkP2 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_p2_rieng7', quyen: 'THAM_DINH', hoTen: 'Cán bộ riêng (mẫu)' });
    const p2 = await vao(bo.app, tkP2.tenDangNhap, tkP2.matKhau);
    const kyMo = await bo.db.kyBaoCao.findFirstOrThrow({ where: { loai: 'QUY', trangThai: 'DANG_MO' } });

    // Mỗi tài khoản lấy hồ sơ của đơn vị mẫu đang chờ, rồi xác nhận, hủy xác nhận, trả lại chính hồ sơ đó.
    type Lenh = (k: Khach, id: number, phienBan: number) => Promise<{ status: number; body: unknown }>;
    const baLenh = async (k: Khach, bo3: { xacNhan: Lenh; huy: Lenh; traLai: Lenh }, ung: { id: number; phienBan: number }[]): Promise<number[]> => {
      // Hồ sơ của đơn vị thuộc Ban đòi người xác nhận khác người nhập; thử lần lượt tới hồ sơ đầu tiên xác nhận được.
      for (const u of ung) {
        const xn = await bo3.xacNhan(k, u.id, u.phienBan);
        if (xn.status !== 200) continue;
        const huy = await bo3.huy(k, u.id, phienBanCua(xn));
        const tra = huy.status === 200 ? await bo3.traLai(k, u.id, phienBanCua(huy)) : { status: 0 };
        return [xn.status, huy.status, tra.status];
      }
      return [];
    };
    const viecCho = () => bo.db.viecDonVi.findMany({ where: { trangThai: 'CHO_XAC_NHAN', donVi: { laMau: true } }, select: { id: true, phienBan: true }, orderBy: { id: 'asc' } });
    const baoCaoCho = () =>
      bo.db.baoCaoKy.findMany({ where: { trangThai: 'DA_GUI', kyId: kyMo.id, donVi: { laMau: true } }, select: { id: true, phienBan: true }, orderBy: { id: 'asc' } });
    const nenCho = () => bo.db.soLieuNen.findMany({ where: { trangThai: 'DA_GUI', donVi: { laMau: true } }, select: { id: true, phienBan: true, donViId: true }, orderBy: { id: 'asc' } });
    expect((await viecCho()).length).toBeGreaterThanOrEqual(2);
    expect((await baoCaoCho()).length).toBeGreaterThanOrEqual(2);
    expect((await nenCho()).length).toBeGreaterThanOrEqual(1);

    const ketQua: Record<string, number[]> = {};
    for (const [ten, k] of [['tài khoản mẫu', p2Mau], ['tài khoản thật', p2]] as const) {
      ketQua[`${ten}, việc`] = await baLenh(k, viec, await viecCho());
      ketQua[`${ten}, báo cáo quý`] = await baLenh(k, baoCao, await baoCaoCho());
      // Bộ mẫu chỉ có một số liệu nền đang chờ: lượt sau đặt lại hồ sơ đó về "đã gửi" rồi thử tiếp.
      let ung = await nenCho();
      if (ung.length === 0) {
        const mau = await bo.db.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: 'canbo_mau1' } });
        const traLaiRoi = await bo.db.soLieuNen.findFirstOrThrow({ where: { trangThai: 'TRA_LAI', donVi: { laMau: true }, traLaiBoiId: mau.id }, orderBy: { capNhatLuc: 'desc' } });
        await bo.db.soLieuNen.update({ where: { id: traLaiRoi.id }, data: { trangThai: 'DA_GUI' } });
        ung = await nenCho();
      }
      ketQua[`${ten}, số liệu nền`] = await baLenh(k, nen, ung);
    }
    const DU = [200, 200, 200];
    expect(ketQua).toEqual({
      'tài khoản mẫu, việc': DU,
      'tài khoản mẫu, báo cáo quý': DU,
      'tài khoản mẫu, số liệu nền': DU,
      'tài khoản thật, việc': DU,
      'tài khoản thật, báo cáo quý': DU,
      'tài khoản thật, số liệu nền': DU,
    });
    // Nhật ký ghi đủ: mỗi tài khoản ba loại hồ sơ, mỗi loại ba hành động.
    for (const ten of ['canbo_mau1', 'bnc_p2_rieng7']) {
      for (const hanhDong of ['viec.xac_nhan', 'viec.huy_xac_nhan', 'viec.tra_lai', 'so_lieu_nen.xac_nhan', 'so_lieu_nen.huy_xac_nhan', 'so_lieu_nen.tra_lai', 'bao_cao.xac_nhan', 'bao_cao.huy_xac_nhan', 'bao_cao.tra_lai']) {
        expect(await bo.db.nhatKy.count({ where: { tenDangNhap: ten, hanhDong } }), `${ten} ${hanhDong}`).toBeGreaterThanOrEqual(1);
      }
    }
  }, 300_000);

  // Ca dưới đây dựng thẳng trong CSDL dấu vết mà một bản CHƯA chặn (trước phần 3) có thể đã để lại. Từ phần 3 lệnh bị chặn
  // nên dấu vết mới không sinh ra nữa; ca này vẫn giữ để bản đã chạy thử bằng mã cũ không gặp lỗi khi xóa dữ liệu mẫu.
  it('dấu xác nhận của tài khoản mẫu đã lỡ có trên hồ sơ thật: xóa dữ liệu mẫu không làm hỏng trang nào, tên người xác nhận để trống, cán bộ thật gỡ được, nhật ký còn tên đăng nhập, mã tài khoản đã xóa không được cấp lại', async () => {
    if (bo) await dongBo(bo);
    bo = await boMoi({ NGAY_GIA_LAP: NGAY_MAU });
    const ket = await bo.dv.duLieuMau.nap(docMocks());
    expect(ket.taiKhoanThu.some((t) => t.tenDangNhap === 'canbo_mau1')).toBe(true);
    const qt = await quanTriMoi(bo);
    const tkP2 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_p2_rieng6', quyen: 'THAM_DINH', hoTen: 'Cán bộ riêng (mẫu)' });
    const p2 = await vao(bo.app, tkP2.tenDangNhap, tkP2.matKhau);
    const that = await taoDonViThu(bo, 'Xã Mẫu Riêng K6', 'dux_riengk6');
    const mau = await bo.db.taiKhoan.findFirstOrThrow({ where: { tenDangNhap: 'canbo_mau1' } });
    const maLonNhat = (await bo.db.taiKhoan.aggregate({ _max: { id: true } }))._max.id!;

    // Dựng thẳng trong CSDL dấu vết mà một bản chưa chặn có thể đã để lại: việc và số liệu nền của đơn vị thật mang dấu
    // "đã xác nhận" của tài khoản mẫu, kèm dòng nhật ký.
    const v = await guiViec(that.k, 'CHUNG-01');
    const luc = new Date();
    await bo.db.viecDonVi.update({ where: { id: v.id! }, data: { trangThai: 'HOAN_THANH', xacNhanLuc: luc, xacNhanBoiId: mau.id, phienBan: { increment: 1 } } });
    const kyNen = await bo.db.kyBaoCao.findFirstOrThrow({ where: { loai: 'SO_LIEU_NEN' } });
    await bo.db.soLieuNen.upsert({
      where: { donViId: that.donViId },
      create: { donViId: that.donViId, kyId: kyNen.id, phienBan: 1, trangThai: 'DA_XAC_NHAN', conPhaiThuHoi: 100n, donTon: 1, guiLuc: luc, guiBoiId: that.id, xacNhanLuc: luc, xacNhanBoiId: mau.id },
      update: { trangThai: 'DA_XAC_NHAN', xacNhanLuc: luc, xacNhanBoiId: mau.id },
    });
    await bo.db.nhatKy.create({ data: { hanhDong: 'viec.xac_nhan', taiKhoanId: mau.id, tenDangNhap: mau.tenDangNhap, doiTuong: `viec:${v.id}`, chiTiet: {} } });

    expect((await xoaMau(qt)).status).toBe(200);
    expect(await bo.db.taiKhoan.count({ where: { id: mau.id } })).toBe(0);

    // Hồ sơ thật giữ nguyên trạng thái; cột người xác nhận còn mã của tài khoản đã xóa; tên hiện là trống, không lỗi.
    const viecSau = doi<ViecChiTiet>(await that.k.get(`/api/viec-cua-toi/${v.nhiemVu.id}`));
    expect([viecSau.trangThai, viecSau.xacNhanBoiTen ?? null]).toEqual(['HOAN_THANH', null]);
    const nenSau = doi<SoLieuNen>(await that.k.get('/api/so-lieu-nen/cua-toi'));
    expect(nenSau.trangThai).toBe('DA_XAC_NHAN');
    expect((await bo.db.viecDonVi.findUniqueOrThrow({ where: { id: v.id! } })).xacNhanBoiId).toBe(mau.id);
    for (const duong of [`/api/don-vi/${that.donViId}`, `/api/don-vi/${that.donViId}/viec`, `/api/don-vi/${that.donViId}/so-lieu-nen`, '/api/tham-dinh/viec', '/api/tham-dinh/dem', '/api/tham-dinh/so-lieu-nen']) {
      expect((await p2.get(duong)).status, duong).toBe(200);
    }
    expect((await that.k.get('/api/viec-cua-toi')).status).toBe(200);
    // Nhật ký là sổ không sửa: dòng của tài khoản mẫu còn nguyên tên đăng nhập.
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'viec.xac_nhan', tenDangNhap: 'canbo_mau1', doiTuong: `viec:${v.id}` } })).toBe(1);
    // Cán bộ thật gỡ được dấu xác nhận đó bằng lệnh sẵn có.
    const huy = doi<ViecChiTiet>(await p2.post(`/api/tham-dinh/viec/${v.id}/huy-xac-nhan`, { phienBan: viecSau.phienBan, lyDo: 'Gỡ dấu xác nhận của tài khoản mẫu (mẫu).' }));
    expect(huy.trangThai).not.toBe('HOAN_THANH');
    // Mã tài khoản tăng dần và không cấp lại: tài khoản tạo sau không thể "thừa hưởng" dấu xác nhận của tài khoản đã xóa.
    const moi = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_p2_moi6', quyen: 'THAM_DINH', hoTen: 'Cán bộ mới (mẫu)' });
    expect(moi.id).toBeGreaterThan(maLonNhat);
  }, 300_000);
});
