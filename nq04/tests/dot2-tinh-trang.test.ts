// Đợt 2: tình trạng hiển thị của một việc có thời hạn (ARCHITECTURE.md mục 17.3.2; đặc tả mục 8, 15).
// Tiêu chí đạt: "việc quá hạn tự hiện; kế hoạch chỉ có số, ngày mà không có bản PDF thì không được tính hoàn thành".
// Phần 1 thử hàm thuần tinhTrangViec(), xetViec() với một bảng đối chứng viết lại độc lập từ bảng mục 17.3.2.
// Phần 2 thử qua API với đồng hồ máy chủ được đặt: cùng một bản ghi, qua nửa đêm giờ Việt Nam thì tự thành "Quá hạn".
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CAC_TINH_TRANG_VIEC } from '@/core/kieu';
import type { DeNghiViec, TinhTrangViec, TrangThaiViec, ViecChiTiet, ViecCuaDonVi } from '@/core/kieu';
import { congNgay } from '@/core/ngay';
import { datDongHo } from '@/core/thoi-gian';
import { CAC_NHOM_DEM, daQuaHan, duocSuaViec, nhomDem, tinhTrangViec, xetViec } from '@/core/viec';
import type { MinhChungXet, ViecXet } from '@/core/viec';
import {
  datNgay,
  doi,
  guiHoanThanh,
  guiKhongPhatSinh,
  idNhiemVu,
  khoiTaoDanhMuc,
  layViec,
  luuViec,
  taiTep,
  themDauMat,
  themVanBan,
  traLaiViec,
  veDongHoThat,
  xacNhanViec,
  xoaMinhChung,
} from './helpers/dot-2';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const HAN = '2026-06-30';
const THUONG = { hanNgay: HAN, batBuocBanPdf: false, chiDanhDauMat: false };
const KE_HOACH = { hanNgay: HAN, batBuocBanPdf: true, chiDanhDauMat: false };

const VAN_BAN: MinhChungXet = { loai: 'VAN_BAN', coTep: false };
const VAN_BAN_CO_TEP: MinhChungXet = { loai: 'VAN_BAN', coTep: true };
const TEP: MinhChungXet = { loai: 'TEP', coTep: true };
const MAT: MinhChungXet = { loai: 'VAN_BAN_MAT', coTep: false };

const viec = (them: Partial<ViecXet> = {}): ViecXet => ({
  trangThai: 'DANG_LAM',
  deNghi: null,
  ngayXongThucTe: null,
  lyDoCham: null,
  ngayDuKien: null,
  yKienTraLai: null,
  minhChung: [],
  ...them,
});

/**
 * Bảng mục 17.3.2 viết lại ĐỘC LẬP, xét từ trên xuống đúng thứ tự các dòng của bảng. Không dùng lại mã của src/core/viec.ts.
 */
function theoBang(nv: { hanNgay: string; batBuocBanPdf: boolean }, v: ViecXet | null, homNay: string): TinhTrangViec {
  if (v?.trangThai === 'HOAN_THANH' && v.ngayXongThucTe !== null && v.ngayXongThucTe <= nv.hanNgay) return 'HOAN_THANH_DUNG_HAN';
  if (v?.trangThai === 'HOAN_THANH' && v.ngayXongThucTe !== null && v.ngayXongThucTe > nv.hanNgay) return 'HOAN_THANH_CHAM';
  if (v?.trangThai === 'KHONG_PHAT_SINH') return 'KHONG_PHAT_SINH';
  if (v?.trangThai === 'CHO_XAC_NHAN') return 'CHO_XAC_NHAN';
  if (v === null) return 'CHUA_CO_SO_LIEU';
  const coVanBan = v.minhChung.filter((m) => m.loai === 'VAN_BAN').length > 0;
  const coTep = v.minhChung.filter((m) => m.coTep).length > 0;
  const coMat = v.minhChung.filter((m) => m.loai === 'VAN_BAN_MAT').length > 0;
  if (nv.batBuocBanPdf && coVanBan && !coTep && !coMat) return 'THIEU_BAN_KE_HOACH';
  if ((v.trangThai === 'CHUA_LAM' || v.trangThai === 'DANG_LAM') && homNay > nv.hanNgay) return 'QUA_HAN';
  return 'CON_HAN';
}

describe('daQuaHan(): ranh giới ngày', () => {
  it('đúng ngày hạn vẫn còn hạn; sau một ngày là quá hạn; không có hạn thì không bao giờ quá hạn', () => {
    expect(daQuaHan(HAN, '2026-06-29')).toBe(false);
    expect(daQuaHan(HAN, '2026-06-30')).toBe(false);
    expect(daQuaHan(HAN, '2026-07-01')).toBe(true);
    expect(daQuaHan(null, '2099-12-31')).toBe(false);
    // Qua tháng, qua năm, năm nhuận: so chuỗi yyyy-mm-dd vẫn đúng.
    expect(daQuaHan('2026-09-30', '2026-10-01')).toBe(true);
    expect(daQuaHan('2026-12-31', '2026-12-31')).toBe(false);
    expect(daQuaHan('2026-12-31', '2027-01-01')).toBe(true);
    expect(daQuaHan('2027-12-31', '2027-01-01')).toBe(false);
    expect(daQuaHan('2028-02-28', '2028-02-29')).toBe(true);
    expect(daQuaHan('2026-06-30', '2026-06-09')).toBe(false);
    expect(daQuaHan('2026-06-09', '2026-06-10')).toBe(true);
  });
});

describe('tinhTrangViec(): bảng đầy đủ của mục 17.3.2', () => {
  it('tám tình trạng, mỗi tình trạng một ví dụ rõ ràng', () => {
    const truoc = '2026-06-15';
    const sau = '2026-07-15';
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2026-06-30' }), sau)).toBe('HOAN_THANH_DUNG_HAN');
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2026-07-01' }), sau)).toBe('HOAN_THANH_CHAM');
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'KHONG_PHAT_SINH', deNghi: 'KHONG_PHAT_SINH' }), sau)).toBe('KHONG_PHAT_SINH');
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'CHO_XAC_NHAN', deNghi: 'HOAN_THANH' }), sau)).toBe('CHO_XAC_NHAN');
    expect(tinhTrangViec(THUONG, null, sau)).toBe('CHUA_CO_SO_LIEU');
    expect(tinhTrangViec(KE_HOACH, viec({ minhChung: [VAN_BAN] }), truoc)).toBe('THIEU_BAN_KE_HOACH');
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'CHUA_LAM' }), sau)).toBe('QUA_HAN');
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'DANG_LAM' }), truoc)).toBe('CON_HAN');
    // Danh sách tình trạng đúng tám mã của kiến trúc.
    expect([...CAC_TINH_TRANG_VIEC].sort()).toEqual(
      ['CHO_XAC_NHAN', 'CHUA_CO_SO_LIEU', 'CON_HAN', 'HOAN_THANH_CHAM', 'HOAN_THANH_DUNG_HAN', 'KHONG_PHAT_SINH', 'QUA_HAN', 'THIEU_BAN_KE_HOACH'].sort(),
    );
  });

  it('mọi tổ hợp trạng thái × ngày × minh chứng × loại việc: khớp bảng đối chứng viết độc lập', () => {
    const TRANG_THAI: (TrangThaiViec | null)[] = [null, 'CHUA_LAM', 'DANG_LAM', 'CHO_XAC_NHAN', 'HOAN_THANH', 'KHONG_PHAT_SINH'];
    const HOM_NAY = ['2026-01-01', '2026-06-29', '2026-06-30', '2026-07-01', '2026-12-31', '2027-01-01'];
    const NGAY_XONG = ['2026-06-29', '2026-06-30', '2026-07-01', '2026-12-31'];
    const MINH_CHUNG: MinhChungXet[][] = [
      [],
      [VAN_BAN],
      [VAN_BAN, VAN_BAN],
      [TEP],
      [VAN_BAN_CO_TEP],
      [MAT],
      [VAN_BAN, MAT],
      [VAN_BAN, TEP],
      [VAN_BAN, VAN_BAN_CO_TEP],
      [TEP, MAT],
      [VAN_BAN, TEP, MAT],
    ];
    const daThay = new Set<TinhTrangViec>();
    let dem = 0;
    for (const nv of [THUONG, KE_HOACH]) {
      for (const tt of TRANG_THAI) {
        for (const hn of HOM_NAY) {
          for (const mc of MINH_CHUNG) {
            for (const xong of NGAY_XONG) {
              if (tt === null && (mc.length > 0 || xong !== NGAY_XONG[0])) continue;
              const v = tt === null ? null : viec({ trangThai: tt, minhChung: mc, ngayXongThucTe: tt === 'HOAN_THANH' ? xong : null });
              if (tt !== 'HOAN_THANH' && tt !== null && xong !== NGAY_XONG[0]) continue;
              const thuc = tinhTrangViec(nv, v, hn);
              expect(thuc, JSON.stringify({ pdf: nv.batBuocBanPdf, tt, hn, mc, xong })).toBe(theoBang(nv, v, hn));
              daThay.add(thuc);
              dem++;
            }
          }
        }
      }
    }
    expect(dem).toBeGreaterThan(700);
    expect([...daThay].sort()).toEqual([...CAC_TINH_TRANG_VIEC].sort());
  });

  it('hoàn thành đúng hạn hay chậm chỉ theo ngày xong thực tế so với thời hạn, không theo ngày xem', () => {
    for (const hn of ['2026-06-01', '2026-06-30', '2026-07-01', '2030-01-01']) {
      expect(tinhTrangViec(THUONG, viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2026-06-30' }), hn)).toBe('HOAN_THANH_DUNG_HAN');
      expect(tinhTrangViec(THUONG, viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2026-01-01' }), hn)).toBe('HOAN_THANH_DUNG_HAN');
      expect(tinhTrangViec(THUONG, viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2026-07-01' }), hn)).toBe('HOAN_THANH_CHAM');
      expect(tinhTrangViec(THUONG, viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2027-01-01' }), hn)).toBe('HOAN_THANH_CHAM');
    }
  });

  it('"Quá hạn" chỉ gắn cho việc đã khai mà chưa xong; chờ xác nhận, không phát sinh, đã hoàn thành thì không bao giờ là "Quá hạn"', () => {
    const sau = '2026-07-01';
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'CHUA_LAM' }), sau)).toBe('QUA_HAN');
    expect(tinhTrangViec(THUONG, viec({ trangThai: 'DANG_LAM' }), sau)).toBe('QUA_HAN');
    // Có lý do chậm và ngày dự kiến rồi thì vẫn là "Quá hạn": thời hạn gốc luôn được giữ (đặc tả mục 8).
    expect(tinhTrangViec(THUONG, viec({ lyDoCham: 'Lý do mẫu', ngayDuKien: '2026-12-01' }), sau)).toBe('QUA_HAN');
    expect(tinhTrangViec(THUONG, viec({ lyDoCham: 'Lý do mẫu', ngayDuKien: '2026-12-01' }), '2026-12-02')).toBe('QUA_HAN');
    for (const tt of ['CHO_XAC_NHAN', 'HOAN_THANH', 'KHONG_PHAT_SINH'] as const) {
      expect(tinhTrangViec(THUONG, viec({ trangThai: tt, ngayXongThucTe: '2026-06-01' }), '2030-01-01')).not.toBe('QUA_HAN');
    }
    // Chưa khai gì: "Chưa có số liệu" dù đã qua hạn (mặc định của kiến trúc 17.3.2), nhưng cờ daQuaHan vẫn bật.
    expect(xetViec(THUONG, null, sau)).toEqual({ tinhTrang: 'CHUA_CO_SO_LIEU', nhomHienThi: 'CAN_XU_LY', daQuaHan: true, thieuMinhChung: false, biTraLai: false });
    expect(xetViec(THUONG, null, HAN)).toEqual({ tinhTrang: 'CHUA_CO_SO_LIEU', nhomHienThi: 'CO_THOI_HAN', daQuaHan: false, thieuMinhChung: false, biTraLai: false });
  });
});

describe('"Thiếu bản kế hoạch" (đặc tả mục 8: đếm riêng, không gộp vào "Quá hạn", chưa tính là hoàn thành)', () => {
  it('chỉ có ở việc phải có bản PDF (CHUNG-01); việc khác có số, ngày mà không có tệp thì không bao giờ là "Thiếu bản kế hoạch"', () => {
    for (const hn of ['2026-06-01', '2026-06-30', '2026-07-01']) {
      expect(tinhTrangViec(KE_HOACH, viec({ minhChung: [VAN_BAN] }), hn)).toBe('THIEU_BAN_KE_HOACH');
      expect(tinhTrangViec(KE_HOACH, viec({ trangThai: 'CHUA_LAM', minhChung: [VAN_BAN, VAN_BAN] }), hn)).toBe('THIEU_BAN_KE_HOACH');
      expect(tinhTrangViec(THUONG, viec({ minhChung: [VAN_BAN] }), hn)).toBe(hn > HAN ? 'QUA_HAN' : 'CON_HAN');
    }
  });

  it('đứng TRƯỚC "Quá hạn": đã qua hạn mà mới có số, ngày thì vẫn là "Thiếu bản kế hoạch", và nhóm đếm là nhóm riêng', () => {
    const x = xetViec(KE_HOACH, viec({ minhChung: [VAN_BAN] }), '2026-08-01');
    expect(x).toEqual({ tinhTrang: 'THIEU_BAN_KE_HOACH', nhomHienThi: 'CAN_XU_LY', daQuaHan: true, thieuMinhChung: false, biTraLai: false });
    expect(nhomDem(x.tinhTrang)).toBe('THIEU_BAN_KE_HOACH');
    expect(nhomDem(x.tinhTrang)).not.toBe('QUA_HAN');
    expect(nhomDem(x.tinhTrang)).not.toBe('HOAN_THANH');
  });

  it('hết "Thiếu bản kế hoạch" khi có tệp PDF (tệp riêng hoặc gắn vào văn bản) hoặc có dấu gửi theo đường văn bản mật', () => {
    const hn = '2026-06-15';
    for (const mc of [[VAN_BAN, TEP], [VAN_BAN_CO_TEP], [VAN_BAN, VAN_BAN_CO_TEP], [VAN_BAN, MAT], [TEP], [MAT]]) {
      expect(tinhTrangViec(KE_HOACH, viec({ minhChung: mc }), hn), JSON.stringify(mc)).toBe('CON_HAN');
      expect(tinhTrangViec(KE_HOACH, viec({ minhChung: mc }), '2026-07-01'), JSON.stringify(mc)).toBe('QUA_HAN');
    }
    // Chưa có minh chứng nào: chưa phải "Thiếu bản kế hoạch" (đặc tả: "Mới có số, ngày thì...").
    expect(tinhTrangViec(KE_HOACH, viec(), hn)).toBe('CON_HAN');
    expect(tinhTrangViec(KE_HOACH, null, hn)).toBe('CHUA_CO_SO_LIEU');
  });
});

describe('nhomDem(), nhóm trên trang đơn vị, các dấu hiệu kèm theo', () => {
  it('năm nhóm đếm của đặc tả 5.3; "Chờ xác nhận" và "Không phát sinh" đếm riêng, không nhét vào năm nhóm', () => {
    expect([...CAC_NHOM_DEM]).toEqual(['HOAN_THANH', 'DANG_LAM_CON_HAN', 'QUA_HAN', 'CHUA_CO_SO_LIEU', 'THIEU_BAN_KE_HOACH', 'CHO_XAC_NHAN', 'KHONG_PHAT_SINH']);
    expect(Object.fromEntries(CAC_TINH_TRANG_VIEC.map((t) => [t, nhomDem(t)]))).toEqual({
      CHUA_CO_SO_LIEU: 'CHUA_CO_SO_LIEU',
      CON_HAN: 'DANG_LAM_CON_HAN',
      QUA_HAN: 'QUA_HAN',
      THIEU_BAN_KE_HOACH: 'THIEU_BAN_KE_HOACH',
      CHO_XAC_NHAN: 'CHO_XAC_NHAN',
      HOAN_THANH_DUNG_HAN: 'HOAN_THANH',
      HOAN_THANH_CHAM: 'HOAN_THANH',
      KHONG_PHAT_SINH: 'KHONG_PHAT_SINH',
    });
    // Chỉ việc Phòng 2 đã xác nhận hoàn thành mới vào nhóm "Hoàn thành".
    expect(CAC_TINH_TRANG_VIEC.filter((t) => nhomDem(t) === 'HOAN_THANH')).toEqual(['HOAN_THANH_DUNG_HAN', 'HOAN_THANH_CHAM']);
  });

  it('nhomHienThi: "Cần xử lý trước" = quá hạn, thiếu bản kế hoạch, chưa khai mà đã qua hạn, hoặc bị trả lại', () => {
    const nhom = (nv: typeof THUONG, v: ViecXet | null, hn: string) => xetViec(nv, v, hn).nhomHienThi;
    expect(nhom(THUONG, viec(), '2026-07-01')).toBe('CAN_XU_LY');
    expect(nhom(KE_HOACH, viec({ minhChung: [VAN_BAN] }), '2026-06-01')).toBe('CAN_XU_LY');
    expect(nhom(THUONG, null, '2026-07-01')).toBe('CAN_XU_LY');
    expect(nhom(THUONG, viec({ yKienTraLai: 'Bổ sung minh chứng (mẫu).' }), '2026-06-01')).toBe('CAN_XU_LY');
    expect(nhom(THUONG, null, '2026-06-30')).toBe('CO_THOI_HAN');
    expect(nhom(THUONG, viec(), '2026-06-30')).toBe('CO_THOI_HAN');
    expect(nhom(THUONG, viec({ trangThai: 'CHO_XAC_NHAN', deNghi: 'HOAN_THANH' }), '2026-07-01')).toBe('CO_THOI_HAN');
    for (const v of [
      viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2026-06-30' }),
      viec({ trangThai: 'HOAN_THANH', ngayXongThucTe: '2026-08-30' }),
      viec({ trangThai: 'KHONG_PHAT_SINH', deNghi: 'KHONG_PHAT_SINH' }),
    ]) {
      expect(nhom(THUONG, v, '2026-09-01')).toBe('DA_HOAN_THANH');
    }
  });

  it('thieuMinhChung: chỉ khi đang chờ xác nhận, đề nghị hoàn thành, và không có minh chứng nào', () => {
    const co = (tt: TrangThaiViec, deNghi: DeNghiViec | null, mc: MinhChungXet[]) => xetViec(THUONG, viec({ trangThai: tt, deNghi, minhChung: mc }), '2026-06-01').thieuMinhChung;
    expect(co('CHO_XAC_NHAN', 'HOAN_THANH', [])).toBe(true);
    expect(co('CHO_XAC_NHAN', 'HOAN_THANH', [VAN_BAN])).toBe(false);
    expect(co('CHO_XAC_NHAN', 'HOAN_THANH', [MAT])).toBe(false);
    expect(co('CHO_XAC_NHAN', 'KHONG_PHAT_SINH', [])).toBe(false);
    expect(co('DANG_LAM', null, [])).toBe(false);
    expect(co('HOAN_THANH', 'HOAN_THANH', [])).toBe(false);
  });

  it('duocSuaViec: đơn vị chỉ sửa được khi chưa khai, "Chưa làm", "Đang làm"', () => {
    expect([null, 'CHUA_LAM', 'DANG_LAM', 'CHO_XAC_NHAN', 'HOAN_THANH', 'KHONG_PHAT_SINH'].map((t) => duocSuaViec(t as TrangThaiViec | null))).toEqual([true, true, true, false, false, false]);
  });
});

// ---------- Qua API, với đồng hồ máy chủ ----------

describe('Qua API: "Quá hạn" tự hiện theo đồng hồ máy chủ, không cần ai ghi gì', () => {
  let bo: BoThu;
  let danCu: DanCu;
  let a: Khach;
  let td: Khach;
  let chung01: number;
  let chung02: number;
  let chung03: number;
  let chung05: number;

  beforeAll(async () => {
    // Phiên thật dài để việc tua đồng hồ không làm hết phiên giữa chừng (hết phiên đã có test riêng ở phien-csrf.test.ts).
    bo = await dungUngDung({ env: { SESSION_IDLE_MINUTES: 5_000_000, SESSION_ABSOLUTE_HOURS: 100_000 } });
    datNgay('2026-06-01');
    danCu = await dungDanCu(bo);
    await khoiTaoDanhMuc(bo);
    a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
    [chung01, chung02, chung03, chung05] = await Promise.all(['CHUNG-01', 'CHUNG-02', 'CHUNG-03', 'CHUNG-05'].map((m) => idNhiemVu(bo.db, m)));
  });
  afterEach(() => veDongHoThat());
  afterAll(async () => {
    veDongHoThat();
    await bo.dong();
  });

  const tinhTrang = async (id: number) => {
    const v = await layViec(a, id);
    return [v.tinhTrang, v.daQuaHan, v.nhomHienThi];
  };

  it('cùng một bản ghi "Đang làm": hết ngày 30/06 (giờ Việt Nam) vẫn còn hạn, sang 00:00 ngày 01/07 thành "Quá hạn"; bản ghi trong CSDL không đổi', async () => {
    datNgay('2026-06-10');
    doi(await luuViec(a, chung02, { trangThai: 'DANG_LAM' }));
    const dong = () => bo.db.viecDonVi.findFirstOrThrow({ where: { nhiemVuId: chung02, donViId: danCu.donViA.donViId! } });
    const truoc = await dong();
    expect(await tinhTrang(chung02)).toEqual(['CON_HAN', false, 'CO_THOI_HAN']);

    // 23:59:59 ngày 30/06 giờ Việt Nam = 16:59:59 UTC.
    datDongHo(() => new Date('2026-06-30T16:59:59.000Z'));
    expect(doi<ViecCuaDonVi>(await a.get('/api/viec-cua-toi')).homNay).toBe('2026-06-30');
    expect(await tinhTrang(chung02)).toEqual(['CON_HAN', false, 'CO_THOI_HAN']);
    // 00:00:00 ngày 01/07 giờ Việt Nam = 17:00:00 UTC ngày 30/06.
    datDongHo(() => new Date('2026-06-30T17:00:00.000Z'));
    expect(doi<ViecCuaDonVi>(await a.get('/api/viec-cua-toi')).homNay).toBe('2026-07-01');
    expect(await tinhTrang(chung02)).toEqual(['QUA_HAN', true, 'CAN_XU_LY']);
    // Phòng 2 và Lãnh đạo xem cũng thấy đúng như vậy (một hàm duy nhất).
    const cuaBan = doi<ViecChiTiet>(await td.get(`/api/don-vi/${danCu.donViA.donViId}/viec/${chung02}`));
    expect([cuaBan.tinhTrang, cuaBan.daQuaHan]).toEqual(['QUA_HAN', true]);
    // Không ai ghi gì: bản ghi y nguyên, phiên bản y nguyên.
    expect(await dong()).toEqual(truoc);
    // Tua ngược lại (đồng hồ máy chủ bị chỉnh): tình trạng tính lại theo ngày, không bị "dính" quá hạn.
    datNgay('2026-06-30');
    expect(await tinhTrang(chung02)).toEqual(['CON_HAN', false, 'CO_THOI_HAN']);
  });

  it('từng thời hạn của đặc tả: 30/06, 30/09, 31/12/2026 đổi tình trạng đúng ngày hôm sau', async () => {
    datNgay('2026-06-11');
    doi(await luuViec(a, chung03, { trangThai: 'CHUA_LAM' }));
    doi(await luuViec(a, chung05, { trangThai: 'DANG_LAM' }));
    const bang: [string, string, string, string][] = [
      // [hôm nay, CHUNG-02 (30/06), CHUNG-03 (30/09), CHUNG-05 (31/12)]
      ['2026-06-30', 'CON_HAN', 'CON_HAN', 'CON_HAN'],
      ['2026-07-01', 'QUA_HAN', 'CON_HAN', 'CON_HAN'],
      ['2026-09-30', 'QUA_HAN', 'CON_HAN', 'CON_HAN'],
      ['2026-10-01', 'QUA_HAN', 'QUA_HAN', 'CON_HAN'],
      ['2026-12-31', 'QUA_HAN', 'QUA_HAN', 'CON_HAN'],
      ['2027-01-01', 'QUA_HAN', 'QUA_HAN', 'QUA_HAN'],
    ];
    for (const [hn, ...mongDoi] of bang) {
      datNgay(hn);
      const ds = doi<ViecCuaDonVi>(await a.get('/api/viec-cua-toi'));
      expect(ds.homNay).toBe(hn);
      const theoMa = Object.fromEntries(ds.coThoiHan.map((v) => [v.nhiemVu.ma, v.tinhTrang]));
      expect([theoMa['CHUNG-02'], theoMa['CHUNG-03'], theoMa['CHUNG-05']], hn).toEqual(mongDoi);
      // Việc quá hạn tự lên nhóm "Cần xử lý trước".
      for (const v of ds.coThoiHan) if (v.tinhTrang === 'QUA_HAN') expect(v.nhomHienThi).toBe('CAN_XU_LY');
    }
  });

  it('việc chưa khai gì: "Chưa có số liệu" cả trước và sau hạn, nhưng sau hạn thì daQuaHan bật và lên nhóm "Cần xử lý trước"', async () => {
    const b = await vao(bo.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau);
    datNgay('2026-06-30');
    let v = doi<ViecChiTiet>(await b.get(`/api/viec-cua-toi/${chung02}`));
    expect([v.tinhTrang, v.daQuaHan, v.nhomHienThi, v.id, v.phienBan, v.duocSua]).toEqual(['CHUA_CO_SO_LIEU', false, 'CO_THOI_HAN', null, 0, true]);
    datNgay('2026-07-01');
    v = doi<ViecChiTiet>(await b.get(`/api/viec-cua-toi/${chung02}`));
    expect([v.tinhTrang, v.daQuaHan, v.nhomHienThi, v.id]).toEqual(['CHUA_CO_SO_LIEU', true, 'CAN_XU_LY', null]);
    // Xem không tạo bản ghi.
    expect(await bo.db.viecDonVi.count({ where: { donViId: danCu.donViB.donViId! } })).toBe(0);
  });

  it('CHUNG-01: mới có số, ngày → "Thiếu bản kế hoạch" (trước và sau hạn); có tệp PDF thì hết; xóa tệp thì "Thiếu bản kế hoạch" trở lại', async () => {
    datNgay('2026-06-12');
    let v = doi<ViecChiTiet>(await themVanBan(a, chung01, { ngayVanBan: '2026-06-10' }), 201);
    expect([v.tinhTrang, v.trangThai, v.nhomHienThi, v.daQuaHan]).toEqual(['THIEU_BAN_KE_HOACH', 'DANG_LAM', 'CAN_XU_LY', false]);
    datNgay('2026-07-02');
    expect(await tinhTrang(chung01)).toEqual(['THIEU_BAN_KE_HOACH', true, 'CAN_XU_LY']);
    // Có tệp: hết thiếu bản; đã qua hạn nên là "Quá hạn".
    v = doi<ViecChiTiet>(await taiTep(a, chung01), 201);
    expect([v.tinhTrang, v.daQuaHan]).toEqual(['QUA_HAN', true]);
    const tep = v.minhChung.find((m) => m.loai === 'TEP')!;
    v = doi<ViecChiTiet>(await xoaMinhChung(a, tep.id));
    expect(v.tinhTrang).toBe('THIEU_BAN_KE_HOACH');
    // Dấu "gửi theo đường văn bản mật" cũng làm hết "Thiếu bản kế hoạch".
    v = doi<ViecChiTiet>(await themDauMat(a, chung01), 201);
    expect(v.tinhTrang).toBe('QUA_HAN');
    v = doi<ViecChiTiet>(await xoaMinhChung(a, v.minhChung.find((m) => m.loai === 'VAN_BAN_MAT')!.id));
    expect(v.tinhTrang).toBe('THIEU_BAN_KE_HOACH');
  });

  it('hoàn thành đúng hạn và hoàn thành chậm tính theo ngày xong thực tế; trả lại thì về "Đang làm" và tình trạng tính lại theo ngày', async () => {
    const b = await vao(bo.app, danCu.donViB.tenDangNhap, danCu.donViB.matKhau);
    datNgay('2026-07-10');
    // CHUNG-02 (hạn 30/06): xong 30/06 → đúng hạn dù gửi và xác nhận sau hạn.
    doi(await themVanBan(b, chung02, { ngayVanBan: '2026-06-29' }), 201);
    let v = doi<ViecChiTiet>(await guiHoanThanh(b, chung02, '2026-06-30'));
    expect([v.tinhTrang, v.daQuaHan, v.nhomHienThi]).toEqual(['CHO_XAC_NHAN', true, 'CO_THOI_HAN']);
    v = doi<ViecChiTiet>(await xacNhanViec(td, v.id!, { phienBan: v.phienBan }));
    expect([v.tinhTrang, v.trangThai, v.nhomHienThi]).toEqual(['HOAN_THANH_DUNG_HAN', 'HOAN_THANH', 'DA_HOAN_THANH']);
    // CHUNG-03 (hạn 30/09): hôm nay 01/10, xong 01/10 → chậm, phải có lý do.
    datNgay('2026-10-01');
    doi(await themVanBan(b, chung03, { ngayVanBan: '2026-10-01' }), 201);
    const thieuLyDo = await guiHoanThanh(b, chung03, '2026-10-01');
    expect(thieuLyDo.status).toBe(400);
    v = doi<ViecChiTiet>(await guiHoanThanh(b, chung03, '2026-10-01', { lyDoCham: 'Chờ ý kiến cấp trên (mẫu).' }));
    // Trả lại: về "Đang làm", đã qua hạn nên là "Quá hạn" và bị đánh dấu trả lại.
    v = doi<ViecChiTiet>(await traLaiViec(td, v.id!, v.phienBan));
    expect([v.tinhTrang, v.trangThai, v.biTraLai, v.nhomHienThi, v.deNghi]).toEqual(['QUA_HAN', 'DANG_LAM', true, 'CAN_XU_LY', null]);
    v = doi<ViecChiTiet>(await guiHoanThanh(b, chung03, '2026-10-01', { lyDoCham: 'Chờ ý kiến cấp trên (mẫu).' }));
    v = doi<ViecChiTiet>(await xacNhanViec(td, v.id!, { phienBan: v.phienBan }));
    expect([v.tinhTrang, v.nhomHienThi, v.biTraLai]).toEqual(['HOAN_THANH_CHAM', 'DA_HOAN_THANH', false]);
    // Không phát sinh.
    v = doi<ViecChiTiet>(await guiKhongPhatSinh(b, chung05, 'Không có văn bản nào thuộc diện rà soát (mẫu).'));
    expect([v.tinhTrang, v.deNghi]).toEqual(['CHO_XAC_NHAN', 'KHONG_PHAT_SINH']);
    v = doi<ViecChiTiet>(await xacNhanViec(td, v.id!, { phienBan: v.phienBan }));
    expect([v.tinhTrang, v.trangThai, v.nhomHienThi]).toEqual(['KHONG_PHAT_SINH', 'KHONG_PHAT_SINH', 'DA_HOAN_THANH']);
  });

  it('ngày giờ: congNgay() và "hôm nay" của máy chủ luôn theo giờ Việt Nam, không theo múi giờ của máy', async () => {
    expect(congNgay('2026-06-30', 1)).toBe('2026-07-01');
    expect(congNgay('2026-12-31', 1)).toBe('2027-01-01');
    expect(congNgay('2028-02-28', 1)).toBe('2028-02-29');
    expect(congNgay('2026-03-01', -1)).toBe('2026-02-28');
    for (const [utc, vn] of [
      ['2026-12-31T16:59:59.999Z', '2026-12-31'],
      ['2026-12-31T17:00:00.000Z', '2027-01-01'],
      ['2026-02-28T17:00:00.000Z', '2026-03-01'],
      ['2028-02-28T17:00:00.000Z', '2028-02-29'],
    ] as const) {
      datDongHo(() => new Date(utc));
      expect(doi<ViecCuaDonVi>(await a.get('/api/viec-cua-toi')).homNay, utc).toBe(vn);
    }
  });
});
