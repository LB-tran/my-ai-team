// Đợt 5, phần 1 (ARCHITECTURE.md mục 20.2, 20.3, 20.6, 20.7, 20.11 điểm 2 và 3; đặc tả mục 5.3, 8, 11, 15 dòng đợt 5).
//
// Điều phải giữ:
//   1. Tổng trên biểu đồ = dòng cộng của bảng = ô cộng trong tệp Excel = số trong tệp Word, cùng kỳ, cả 12 số, theo quý và
//      cả năm; sáu số tự tính; hai số cuối quý của bản cả năm lấy quý gần nhất đã xác nhận, không cộng dồn.
//   2. Báo cáo NHAP, DA_GUI, TRA_LAI không làm đổi bất kỳ tổng nào; xác nhận thì tổng tăng đúng bằng số của báo cáo đó;
//      hủy xác nhận, trả lại thì giảm lại.
//   3. Hai mẫu số: tình hình báo cáo tính trên mọi đơn vị, 12 số tính trên đơn vị phải nhập số. null khác 0. Mẫu số 0 thì
//      là "Không phát sinh". Mức giữa cần ít nhất 3 đơn vị. Đậm nhạt bỏ ô cao bất thường, cột toàn số nhỏ thì không tô.
//
// Số kỳ vọng được tính lại TỪ CÁC BẢNG CỦA BỘ K (tests/helpers/dot-5.ts) bằng quy tắc của đặc tả, viết riêng ở tệp này;
// không gọi src/core/tong-hop.ts. Tệp xuất được đọc lại bằng mã của test.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BangDonVi, HoSoDonVi, SoLieuTongHop, TongQuan } from '@/core/kieu';
import { doi } from './helpers/dot-2';
import { datNenDaXacNhan, datNgayNghiepVu, huyXacNhanBaoCao, traLaiBaoCao, xacNhanBaoCao } from './helpers/dot-3';
import {
  BAO_CAO_K,
  DON_VI_K,
  MUOI_HAI_SO,
  NEN_K,
  NGAY_K,
  NHAP_SO_K,
  O_TIEN,
  SAU_SO_TU_TINH,
  TEN_DONG_CONG,
  bangDonVi,
  bangSauDoan,
  CHUA_TINH_DUOC,
  docDocx,
  docXlsxCoKieu,
  dongTieuDe,
  datBaoCao,
  dungBoDot5,
  dungBoK,
  hoSo,
  muoiHaiSo,
  khoKhan,
  moKhoa,
  phanTramMotLe,
  soLieu,
  soTrongWord,
  taiTepXuat,
  timSoBam,
  tongQuan,
  trangCua,
  tyLeTrongWord,
} from './helpers/dot-5';
import type { BoDot5, BoK, ChuaTinhDuoc, OTep, TenK, TepDocx, TepXlsx } from './helpers/dot-5';
import type { Khach } from './helpers/khach';

// ---------- Tính lại độc lập từ các bảng của bộ K ----------

const BA_LOAI = ['XA_PHUONG', 'SO_NGANH', 'CO_QUAN_RIENG'] as const;
type Loai = (typeof BA_LOAI)[number] | 'TAT_CA';
type Quy = 1 | 2;
const CAC_QUY: Quy[] = [1, 2];
type Bang = typeof BAO_CAO_K;

const taoMay = (bang: Bang) => {
  const thuoc = (ten: TenK, loai: Loai): boolean => loai === 'TAT_CA' || DON_VI_K[ten].loai === loai;
  const bc = (quy: Quy, ten: TenK) => bang[quy][ten] ?? null;
  const daXacNhan = (quy: Quy, ten: TenK): boolean => bc(quy, ten)?.trangThai === 'DA_XAC_NHAN';
  /** Đơn vị phải nhập số, thuộc loại, báo cáo của quý đã xác nhận. */
  const tap = (quy: Quy, loai: Loai): TenK[] => NHAP_SO_K.filter((t) => thuoc(t, loai) && daXacNhan(quy, t));
  /** Không có số nào thì tổng là null ("chưa có số liệu"), không phải 0. */
  const cong = (ds: (number | null | undefined)[]): number | null => {
    const co = ds.filter((v): v is number => typeof v === 'number');
    return co.length === 0 ? null : co.reduce((a, x) => a + x, 0);
  };
  const tongO = (quy: Quy, ma: string, loai: Loai): number | null => cong(tap(quy, loai).map((t) => bc(quy, t)!.so[ma]));
  const tongNam = (ma: string, loai: Loai): number | null => cong(CAC_QUY.flatMap((q) => tap(q, loai).map((t) => bc(q, t)!.so[ma])));

  interface BaSo {
    dau: number;
    cuoi: number;
    tu: number;
    mau: number;
  }
  /** Đặc tả 5.3: đầu quý = cuối quý trước (quý I lấy số liệu nền); cuối = đầu + thêm − bớt; tỷ lệ = bớt / (đầu + thêm). */
  const chuoi = (ten: TenK): Record<Quy, { thu: BaSo | null; don: BaSo | null } | null> => {
    const nen = NEN_K[ten];
    let thu: number | null = nen?.trangThai === 'DA_XAC_NHAN' ? nen.thuHoiNghin : null;
    let don: number | null = nen?.trangThai === 'DA_XAC_NHAN' ? nen.donTon : null;
    const ra: Record<Quy, { thu: BaSo | null; don: BaSo | null } | null> = { 1: null, 2: null };
    for (const quy of CAC_QUY) {
      // Số tồn chỉ chuyển qua báo cáo đã xác nhận.
      if (!daXacNhan(quy, ten)) {
        thu = null;
        don = null;
        continue;
      }
      const so = bc(quy, ten)!.so;
      const nhom = (dau: number | null, them: string, bot: string): BaSo | null =>
        dau === null ? null : { dau, cuoi: dau + (so[them] ?? 0) - (so[bot] ?? 0), tu: so[bot] ?? 0, mau: dau + (so[them] ?? 0) };
      const t = nhom(thu, 'S07', 'S08');
      const d = nhom(don, 'S09', 'S11');
      ra[quy] = { thu: t, don: d };
      thu = t?.cuoi ?? null;
      don = d?.cuoi ?? null;
    }
    return ra;
  };
  type TyLe = { tu: number; mau: number } | null;
  /** Sáu số tự tính ở một phạm vi: đơn vị chưa tính được không cộng; tỷ lệ = Σ tử / Σ mẫu trên cùng tập. */
  const sauSo = (quy: Quy, loai: Loai): { so: Record<string, number | null>; tyLe: Record<string, TyLe> } => {
    const ds = tap(quy, loai).map((t) => chuoi(t)[quy]!);
    const mot = (nhom: 'thu' | 'don') => {
      const co = ds.flatMap((x) => (x[nhom] ? [x[nhom]] : []));
      const s = (o: keyof BaSo): number => co.reduce((a, x) => a + x[o], 0);
      return co.length === 0 ? { dau: null, cuoi: null, tyLe: null } : { dau: s('dau'), cuoi: s('cuoi'), tyLe: { tu: s('tu'), mau: s('mau') } };
    };
    const [thu, don] = [mot('thu'), mot('don')];
    return {
      so: { THU_HOI_DAU: thu.dau, THU_HOI_CUOI: thu.cuoi, DON_DAU: don.dau, DON_CUOI: don.cuoi },
      tyLe: { TY_LE_THU_HOI: thu.tyLe, TY_LE_DON: don.tyLe },
    };
  };
  /** Đặc tả mục 11: số cuối quý GẦN NHẤT đã xác nhận của từng đơn vị, không cộng dồn. */
  const cuoiNam = (nhom: 'thu' | 'don', loai: Loai): number | null =>
    cong(
      NHAP_SO_K.filter((t) => thuoc(t, loai)).map((t) => {
        const q = [...CAC_QUY].reverse().find((x) => daXacNhan(x, t));
        return q === undefined ? null : (chuoi(t)[q]![nhom]?.cuoi ?? null);
      }),
    );
  /** Số đơn vị đã xác nhận trong phạm vi mà nhóm số tự tính (thu hồi, hoặc đơn) không tính được vì đứt chuỗi số tồn. */
  const soChuaTinh = (quy: Quy, loai: Loai, nhom: 'thu' | 'don'): number => tap(quy, loai).filter((t) => chuoi(t)[quy]![nhom] === null).length;
  /** Số đơn vị đã xác nhận có ít nhất một nhóm không tính được; đơn vị thiếu cả hai nhóm chỉ đếm một lần. */
  const soDonViChuaTinh = (quy: Quy): number =>
    tap(quy, 'TAT_CA').filter((t) => {
      const c = chuoi(t)[quy]!;
      return c.thu === null || c.don === null;
    }).length;
  /** Trong năm, phạm vi này có đơn vị nào đã có báo cáo được xác nhận hay chưa. */
  const coXacNhanTrongNam = (loai: Loai): boolean => NHAP_SO_K.some((t) => thuoc(t, loai) && CAC_QUY.some((x) => daXacNhan(x, t)));
  return { thuoc, bc, daXacNhan, tap, cong, tongO, tongNam, chuoi, sauSo, cuoiNam, soChuaTinh, soDonViChuaTinh, coXacNhanTrongNam };
};
type May = ReturnType<typeof taoMay>;
const K = taoMay(BAO_CAO_K);

/** Ô tiền: nghìn đồng trong CSDL và API, triệu đồng trong tệp. */
const laTien = (ma: string): boolean => (O_TIEN as readonly string[]).includes(ma);
const trongTep = (v: number | null, tien: boolean): number | null => (v === null ? null : tien ? v / 1000 : v);
/** Ô số của Excel: số thật, hoặc dấu "–" khi chưa có số liệu. */
const oExcel = (v: number | null, tien: boolean): OTep => (v === null ? '–' : tien ? v / 1000 : v);
const oTyLeExcel = (t: { tu: number; mau: number } | null): OTep => (t === null ? '–' : t.mau === 0 ? 'Không phát sinh' : phanTramMotLe(t.tu, t.mau));
const tyLeWord = (t: { tu: number; mau: number } | null): number | 'KHONG_PHAT_SINH' | null =>
  t === null ? null : t.mau === 0 ? 'KHONG_PHAT_SINH' : phanTramMotLe(t.tu, t.mau);
// Ô tổng không có số, hai trường hợp phải ghi khác nhau (INFO-82, INFO-83):
// (A) phạm vi chưa có đơn vị nào được xác nhận: Word "Chưa có số liệu", Excel "–";
// (B) có đơn vị đã xác nhận nhưng không đơn vị nào tính được: cả hai tệp ghi "Chưa tính được".
const NHOM_TU_TINH: Record<string, 'thu' | 'don'> = { THU_HOI_DAU: 'thu', THU_HOI_CUOI: 'thu', TY_LE_THU_HOI: 'thu', DON_DAU: 'don', DON_CUOI: 'don', TY_LE_DON: 'don' };
const CHU_CHUA_TINH = 'Chưa tính được';
const rongWord = (coDonViChuaTinh: boolean): ChuaTinhDuoc | null => (coDonViChuaTinh ? CHUA_TINH_DUOC : null);
const rongExcel = (coDonViChuaTinh: boolean): OTep => (coDonViChuaTinh ? CHU_CHUA_TINH : '–');

/** Thứ tự dòng phải có ở mọi nơi: theo loại (xã, sở, cơ quan) rồi theo tên. Viết tay, không sắp bằng mã. */
const THU_TU_NHAP_SO: TenK[] = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'S1', 'S2', 'S3', 'BNC', 'CA', 'TC'];
const THU_TU_TAT_CA: TenK[] = [...THU_TU_NHAP_SO, 'UB'];
const tenCua = (ds: TenK[]): string[] => ds.map((t) => DON_VI_K[t].ten);

let b: BoK;
let td: Khach;
let ld: Khach;
let q: Record<Quy, number>;

beforeAll(async () => {
  b = await dungBoK();
  datNgayNghiepVu(NGAY_K);
  td = b.thamDinh.k;
  ld = b.lanhDao.k;
  q = { 1: b.ky.quy[1], 2: b.ky.quy[2] };
}, 180_000);
afterAll(() => b.dong());

const TEN_QUY: Record<Quy, string> = { 1: 'quý I/2027', 2: 'quý II/2027' };
const TEN_QUY_HOA: Record<Quy, string> = { 1: 'Quý I/2027', 2: 'Quý II/2027' };

/** Dòng cộng của một trang: dòng có ô đầu (hoặc ô thứ hai) là "Cộng (báo cáo đã xác nhận)". */
const dongCong = (trang: OTep[][], cot = 0, ky?: string): OTep[] => {
  const d = trang.filter((x) => x[cot] === TEN_DONG_CONG && (ky === undefined || x[0] === ky));
  if (d.length !== 1) throw new Error(`Chờ đúng một dòng cộng, thấy ${d.length}`);
  return d[0]!;
};

function kiemTrangQuy(tep: TepXlsx, tenTrang: string, quy: Quy, may: May): void {
  const t = trangCua(tep, tenTrang);
  const dau = dongTieuDe(t, 'Đơn vị');
  // Dòng dẫn nói rõ tính trên bao nhiêu đơn vị đã xác nhận; mẫu số là số đơn vị phải nhập số.
  expect(t.slice(0, dau).map((d) => d[0])).toContain(`Dòng cộng tính trên ${may.tap(quy, 'TAT_CA').length}/${NHAP_SO_K.length} đơn vị đã xác nhận`);
  const than = t.slice(dau + 1);
  expect(than.slice(0, -1).map((d) => d[0])).toEqual(tenCua(THU_TU_NHAP_SO));
  for (const [i, ten] of THU_TU_NHAP_SO.entries()) {
    const bc = may.bc(quy, ten);
    const hien = bc?.trangThai === 'DA_GUI' || bc?.trangThai === 'DA_XAC_NHAN';
    // Báo cáo đã gửi và đã xác nhận hiện số; nháp, trả lại, chưa có thì mọi ô là "–".
    expect(than[i]!.slice(2, 14), `${tenTrang}, ${ten}`).toEqual(MUOI_HAI_SO.map((ma) => (hien ? oExcel(bc.so[ma] ?? null, laTien(ma)) : '–')));
  }
  expect(dongCong(t).slice(2, 14), `${tenTrang}: dòng cộng`).toEqual(MUOI_HAI_SO.map((ma) => oExcel(may.tongO(quy, ma, 'TAT_CA'), laTien(ma))));
}

function kiemTuTinhExcel(tep: TepXlsx, quy: Quy, may: May): void {
  const t = trangCua(tep, 'Số tự tính');
  const cong = dongCong(t, 1, TEN_QUY_HOA[quy]);
  const s = may.sauSo(quy, 'TAT_CA');
  const o = (ma: string, v: OTep): OTep => (v === '–' ? rongExcel(may.soChuaTinh(quy, 'TAT_CA', NHOM_TU_TINH[ma]!) > 0) : v);
  expect(cong.slice(3, 9), `Số tự tính, dòng cộng ${TEN_QUY[quy]}`).toEqual([
    o('THU_HOI_DAU', oExcel(s.so.THU_HOI_DAU!, true)),
    o('THU_HOI_CUOI', oExcel(s.so.THU_HOI_CUOI!, true)),
    o('TY_LE_THU_HOI', oTyLeExcel(s.tyLe.TY_LE_THU_HOI!)),
    o('DON_DAU', oExcel(s.so.DON_DAU!, false)),
    o('DON_CUOI', oExcel(s.so.DON_CUOI!, false)),
    o('TY_LE_DON', oTyLeExcel(s.tyLe.TY_LE_DON!)),
  ]);
  // Cột ghi chú của dòng cộng: chỉ có câu này khi có đơn vị đã xác nhận mà chưa tính được; số đếm theo đơn vị.
  const n = may.soDonViChuaTinh(quy);
  expect(cong.filter((x) => typeof x === 'string' && x.includes('chưa tính được')), `ghi chú dòng cộng ${TEN_QUY[quy]}`).toEqual(
    n === 0 ? [] : [`${n} đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tổng.`],
  );
}

/** Bảng "Số liệu | Toàn tỉnh | Xã, phường | Sở, ngành | Cơ quan có việc riêng" của tệp Word, theo mã ô hoặc tên dòng. */
function bangSoLieuWord(tep: TepDocx, dauDoan: string): Map<string, string[]> {
  const dong = bangSauDoan(tep, dauDoan);
  expect(dong[0]).toEqual(['Số liệu', 'Toàn tỉnh', 'Xã, phường', 'Sở, ngành', 'Cơ quan có việc riêng']);
  return new Map(dong.slice(1).map((d) => [/^(S\d\d)\. /.exec(d[0]!)?.[1] ?? d[0]!, d.slice(1)]));
}
const COT_WORD: Loai[] = ['TAT_CA', ...BA_LOAI];

describe('Tổng trên biểu đồ = dòng cộng của bảng = ô cộng trong Excel = số trong Word (bộ K, tính lại độc lập)', () => {
  it('bộ K đúng ý: báo cáo ở cả bốn trạng thái trong cả hai quý, một đơn vị không nhập số, ô chưa có số liệu, ô bằng 0, mẫu số 0', () => {
    for (const quy of CAC_QUY) {
      expect(new Set(Object.values(BAO_CAO_K[quy]).map((x) => x.trangThai)), `quý ${quy}`).toEqual(new Set(['NHAP', 'DA_GUI', 'DA_XAC_NHAN', 'TRA_LAI']));
    }
    expect(Object.keys(DON_VI_K)).toHaveLength(14);
    expect(NHAP_SO_K).toHaveLength(13);
    expect(BAO_CAO_K[1].K2!.so.S03).toBeNull();
    expect(K.chuoi('K3')[1]!.thu).toEqual({ dau: 0, cuoi: 0, tu: 0, mau: 0 });
    expect([K.tap(1, 'TAT_CA').length, K.tap(2, 'TAT_CA').length]).toEqual([7, 2]);
    // Số tay của người kiểm (không qua máy tính lại ở trên): quý I, S01 = 500 + 5 + 0 + 6 + 10 + 2 + 1; S07 = 42 triệu.
    expect([K.tongO(1, 'S01', 'TAT_CA'), K.tongO(1, 'S07', 'TAT_CA'), K.tongO(2, 'S08', 'TAT_CA')]).toEqual([524, 42_000, 21_000]);
    expect(K.sauSo(1, 'TAT_CA')).toEqual({
      so: { THU_HOI_DAU: 13_000, THU_HOI_CUOI: 22_500, DON_DAU: 12, DON_CUOI: 19 },
      tyLe: { TY_LE_THU_HOI: { tu: 7_500, mau: 30_000 }, TY_LE_DON: { tu: 12, mau: 31 } },
    });
    expect([K.tongNam('S01', 'TAT_CA'), K.cuoiNam('thu', 'TAT_CA'), K.cuoiNam('don', 'TAT_CA')]).toEqual([533, 18_500, 15]);
  });

  for (const quy of CAC_QUY) {
    it(`${TEN_QUY[quy]}: 12 số ở trang Số liệu (toàn tỉnh, từng loại, cột của biểu đồ) = dòng cộng của bảng từng đơn vị = dòng cộng trang "Số liệu" của Excel = bảng số liệu trong Word`, async () => {
      const bang = await bangDonVi(td, { kyId: q[quy] });
      expect(bang.cot.map((c) => c.ma)).toEqual([...MUOI_HAI_SO]);
      expect([bang.soDonViDaXacNhan, bang.tongSoDonVi]).toEqual([K.tap(quy, 'TAT_CA').length, 13]);
      const bangTheoLoai = new Map<Loai, BangDonVi>();
      for (const loai of BA_LOAI) bangTheoLoai.set(loai, await bangDonVi(ld, { kyId: q[quy], loai }));
      const tep = docXlsxCoKieu(await taiTepXuat(td, 'so-lieu.xlsx', { kyId: q[quy] }));
      const word = docDocx(await taiTepXuat(td, 'bao-cao.docx', { kyId: q[quy] }));
      const soWord = bangSoLieuWord(word, `Số liệu ${TEN_QUY[quy]},`);

      for (const [i, ma] of MUOI_HAI_SO.entries()) {
        const mong = K.tongO(quy, ma, 'TAT_CA');
        const s = await soLieu(td, { kyId: q[quy], chiTieu: ma });
        const nd = s.noiDung!;
        // Biểu đồ: cột của quý đang xem và con số toàn tỉnh.
        expect([nd.toanTinh.so.giaTri, nd.cotQuy[quy - 1]!.so.giaTri, bang.cong[i]!.giaTri], `${ma} toàn tỉnh`).toEqual([mong, mong, mong]);
        // Cả hai cột quý đều đúng dù đang xem quý nào; quý chưa mở không có số.
        expect(nd.cotQuy.map((c) => c.so.giaTri), `${ma} bốn cột`).toEqual([K.tongO(1, ma, 'TAT_CA'), K.tongO(2, ma, 'TAT_CA'), null, null]);
        expect(nd.cotQuy.map((c) => c.soDonViDaXacNhan.giaTri)).toEqual([7, 2, null, null]);
        for (const [j, loai] of BA_LOAI.entries()) {
          const mongLoai = K.tongO(quy, ma, loai);
          expect([nd.theoLoai[j]!.loai, nd.theoLoai[j]!.so.giaTri, bangTheoLoai.get(loai)!.cong[i]!.giaTri], `${ma} ${loai}`).toEqual([loai, mongLoai, mongLoai]);
        }
        // Word: bốn cột, số đọc lại từ chữ (tiền là triệu đồng).
        expect(soWord.get(ma)!.map(soTrongWord), `${ma} trong Word`).toEqual(COT_WORD.map((l) => trongTep(K.tongO(quy, ma, l), laTien(ma))));
      }
      kiemTrangQuy(tep, 'Số liệu', quy, K);
      // Câu dẫn của Word nói cùng mẫu số với trang.
      expect(word.chu).toContain(`Số liệu ${TEN_QUY[quy]}, tính trên ${K.tap(quy, 'TAT_CA').length}/13 đơn vị đã xác nhận. Chỉ gồm đơn vị phải nhập 12 số chung.`);
    }, 120_000);

    it(`${TEN_QUY[quy]}: sáu số tự tính ở trang Số liệu = dòng cộng trang "Số tự tính" của Excel = sáu dòng trong Word; tỷ lệ = Σ tử / Σ mẫu trên cùng tập đơn vị`, async () => {
      const s = (await soLieu(td, { kyId: q[quy] })).noiDung!.soTuTinh;
      expect(s.map((x) => x.ma)).toEqual([...SAU_SO_TU_TINH]);
      const tep = docXlsxCoKieu(await taiTepXuat(td, 'so-lieu.xlsx', { kyId: q[quy] }));
      const word = bangSoLieuWord(docDocx(await taiTepXuat(td, 'bao-cao.docx', { kyId: q[quy] })), `Số liệu ${TEN_QUY[quy]},`);
      const TEN_WORD: Record<string, string> = {
        THU_HOI_DAU: 'Còn phải thu hồi đầu quý (triệu đồng)',
        THU_HOI_CUOI: 'Còn phải thu hồi cuối quý (triệu đồng)',
        TY_LE_THU_HOI: 'Tỷ lệ thu hồi',
        DON_DAU: 'Đơn tồn đầu quý (đơn)',
        DON_CUOI: 'Đơn tồn cuối quý (đơn)',
        TY_LE_DON: 'Tỷ lệ giải quyết đơn',
      };
      for (const x of s) {
        const laTyLe = x.ma.startsWith('TY_LE');
        const tien = x.ma.startsWith('THU_HOI');
        for (const [j, loai] of COT_WORD.entries()) {
          const mong = K.sauSo(quy, loai);
          const o = loai === 'TAT_CA' ? x.toanTinh : x.theoLoai[BA_LOAI.indexOf(loai)]!;
          expect(o.loai).toBe(loai);
          // Số đơn vị đã xác nhận mà nhóm số này không tính được: API báo đúng số đó, và chữ của ô trống đi theo nó.
          const chua = K.soChuaTinh(quy, loai, NHOM_TU_TINH[x.ma]!);
          expect(o.chuaTinhDuoc.giaTri, `${x.ma} ${loai}: số đơn vị chưa tính được`).toBe(chua);
          if (laTyLe) {
            expect([o.tyLe.tyLe, o.so.giaTri], `${x.ma} ${loai}`).toEqual([mong.tyLe[x.ma]!, null]);
            expect(tyLeTrongWord(word.get(TEN_WORD[x.ma]!)![j]!), `${x.ma} ${loai} trong Word`).toEqual(tyLeWord(mong.tyLe[x.ma]!) ?? rongWord(chua > 0));
          } else {
            expect(o.so.giaTri, `${x.ma} ${loai}`).toBe(mong.so[x.ma]!);
            expect(soTrongWord(word.get(TEN_WORD[x.ma]!)![j]!), `${x.ma} ${loai} trong Word`).toBe(trongTep(mong.so[x.ma]!, tien) ?? rongWord(chua > 0));
          }
        }
      }
      kiemTuTinhExcel(tep, quy, K);
      // Câu dưới bảng của Word: chỉ có khi có đơn vị đã xác nhận mà chưa tính được.
      const n = K.soDonViChuaTinh(quy);
      const cau = `${TEN_QUY_HOA[quy]}: ${n} đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tổng và tỷ lệ.`;
      const vanBan = docDocx(await taiTepXuat(td, 'bao-cao.docx', { kyId: q[quy] }));
      expect(vanBan.khoi.filter((k) => k.loai === 'doan' && k.chu.includes('chưa tính được')).map((k) => (k.loai === 'doan' ? k.chu : ''))).toEqual(n === 0 ? [] : [cau]);
    }, 120_000);
  }

  it('cả năm 2027: 12 số "từ đầu năm" = dòng cộng trang "Cả năm" của Excel = bảng trong Word; hai số cuối quý lấy quý gần nhất đã xác nhận của từng đơn vị, không cộng dồn; mỗi quý có trang riêng với dòng cộng đúng', async () => {
    const tep = docXlsxCoKieu(await taiTepXuat(td, 'so-lieu.xlsx', { nam: 2027 }));
    expect(tep.tenTrang).toEqual(['Cả năm', 'Quý I', 'Quý II', 'Số tự tính', 'Số riêng', 'Ghi chú']);
    const caNam = trangCua(tep, 'Cả năm');
    const dau = dongTieuDe(caNam, 'Đơn vị');
    const than = caNam.slice(dau + 1);
    expect(than.slice(0, -1).map((d) => d[0])).toEqual(tenCua(THU_TU_NHAP_SO));
    const word = docDocx(await taiTepXuat(td, 'bao-cao.docx', { nam: 2027 }));
    const soWord = bangSoLieuWord(word, 'Số liệu cộng các quý đã xác nhận của năm 2027');
    const cong = dongCong(caNam);

    for (const [i, ma] of MUOI_HAI_SO.entries()) {
      const mong = K.tongNam(ma, 'TAT_CA');
      for (const quy of CAC_QUY) {
        const cn = (await soLieu(td, { kyId: q[quy], chiTieu: ma })).noiDung!.caNam;
        expect([cn.nam, cn.tinhDen, cn.toanTinh.giaTri], `${ma}, đang xem quý ${quy}`).toEqual([2027, 'quý II/2027', mong]);
        expect(cn.theoLoai.map((x) => [x.loai, x.so.giaTri])).toEqual(BA_LOAI.map((l) => [l, K.tongNam(ma, l)]));
        expect([cn.conPhaiThuHoi.giaTri, cn.donTon.giaTri]).toEqual([K.cuoiNam('thu', 'TAT_CA'), K.cuoiNam('don', 'TAT_CA')]);
      }
      expect(cong[2 + i], `${ma} dòng cộng trang Cả năm`).toBe(oExcel(mong, laTien(ma)));
      expect(soWord.get(ma)!.map(soTrongWord), `${ma} trong Word`).toEqual(COT_WORD.map((l) => trongTep(K.tongNam(ma, l), laTien(ma))));
    }
    // Hai số cuối quý: 18,5 triệu đồng và 15 đơn. Cộng dồn hai quý sẽ ra 37 triệu đồng và 29 đơn: phải KHÁC.
    expect([cong[14], cong[15]]).toEqual([18.5, 15]);
    expect([K.cuoiNam('thu', 'TAT_CA'), K.cuoiNam('don', 'TAT_CA')]).toEqual([18_500, 15]);
    const congDon = (nhom: 'thu' | 'don'): number => CAC_QUY.reduce((a, quy) => a + (K.sauSo(quy, 'TAT_CA').so[nhom === 'thu' ? 'THU_HOI_CUOI' : 'DON_CUOI'] ?? 0), 0);
    expect([congDon('thu'), congDon('don')]).toEqual([37_000, 29]);
    // Ô không có số: loại chưa có đơn vị nào được xác nhận trong năm thì "Chưa có số liệu"; đã có mà không tính được thì "Chưa tính được".
    expect(soWord.get('Còn phải thu hồi cuối quý gần nhất (triệu đồng)')!.map(soTrongWord)).toEqual(
      COT_WORD.map((l) => trongTep(K.cuoiNam('thu', l), true) ?? rongWord(K.coXacNhanTrongNam(l))),
    );
    expect(soWord.get('Đơn tồn cuối quý gần nhất (đơn)')!.map(soTrongWord)).toEqual(COT_WORD.map((l) => K.cuoiNam('don', l) ?? rongWord(K.coXacNhanTrongNam(l))));
    // Bộ K có đủ cả hai trường hợp ở hai dòng này, nên phép so trên không rỗng.
    expect(new Set(COT_WORD.map((l) => (K.cuoiNam('thu', l) === null ? rongWord(K.coXacNhanTrongNam(l)) : 'co-so')))).toEqual(new Set(['co-so', CHUA_TINH_DUOC]));
    // Bản cả năm không có tỷ lệ cả năm (mục 20.2.4) và không có số đầu quý.
    expect([...soWord.keys()].filter((k) => /Tỷ lệ|đầu quý/.test(k))).toEqual([]);
    // Thay vào đó là bảng "Tỷ lệ theo từng quý" (mục 20.14 điểm 1), cuối mục 2, trước mục 3. Số viết tay:
    // quý I: thu hồi 7.500/30.000 = 25%, đơn 12/31 = 38,7%; quý II: thu hồi 6.000/20.500 = 29,3%, đơn 5/15 = 33,3%.
    const tyLe = bangSauDoan(word, 'Cả năm không có tỷ lệ chung; dưới đây là tỷ lệ của từng quý.');
    expect(tyLe).toEqual([
      ['Quý', 'Số đơn vị đã xác nhận', 'Tỷ lệ thu hồi', 'Tỷ lệ giải quyết đơn'],
      ['Quý I/2027', '7/13', '25%', '38,7%'],
      ['Quý II/2027', '2/13', '29,3%', '33,3%'],
    ]);
    const doan = word.khoi.flatMap((x) => (x.loai === 'doan' ? [x.chu] : []));
    const viTriDoan = (dau: string): number => doan.findIndex((c) => c.startsWith(dau));
    expect(viTriDoan('Tỷ lệ theo từng quý')).toBeGreaterThan(viTriDoan('Số liệu cộng các quý đã xác nhận của năm 2027'));
    expect(viTriDoan('Tỷ lệ theo từng quý')).toBeLessThan(viTriDoan('3. '));
    expect(viTriDoan('Cả năm không có tỷ lệ chung')).toBe(viTriDoan('Tỷ lệ theo từng quý') + 1);
    // Cùng tỷ lệ với trang Số liệu và dòng cộng trang "Số tự tính" của Excel, từng quý.
    for (const quy of CAC_QUY) {
      const mong = K.sauSo(quy, 'TAT_CA').tyLe;
      const st = (await soLieu(td, { kyId: q[quy] })).noiDung!.soTuTinh;
      const cua = (ma: string) => st.find((x) => x.ma === ma)!.toanTinh.tyLe.tyLe;
      expect([cua('TY_LE_THU_HOI'), cua('TY_LE_DON')]).toEqual([mong.TY_LE_THU_HOI, mong.TY_LE_DON]);
      expect([tyLeTrongWord(tyLe[quy]![2]!), tyLeTrongWord(tyLe[quy]![3]!)]).toEqual([tyLeWord(mong.TY_LE_THU_HOI!), tyLeWord(mong.TY_LE_DON!)]);
      const cong = dongCong(trangCua(tep, 'Số tự tính'), 1, TEN_QUY_HOA[quy]);
      expect([cong[5], cong[8]]).toEqual([tyLeTrongWord(tyLe[quy]![2]!), tyLeTrongWord(tyLe[quy]![3]!)]);
      expect(tyLe[quy]![1]).toBe(`${K.tap(quy, 'TAT_CA').length}/13`);
    }
    // Bản Word theo quý không có bảng này.
    expect(docDocx(await taiTepXuat(ld, 'bao-cao.docx', { kyId: q[1] })).chu).not.toContain('Tỷ lệ theo từng quý');
    // Từng dòng đơn vị: cộng các quý đã xác nhận; số cuối quý của quý gần nhất đã xác nhận; số quý đã xác nhận.
    for (const [i, ten] of THU_TU_NHAP_SO.entries()) {
      const dx = CAC_QUY.filter((quy) => K.daXacNhan(quy, ten));
      const gan = dx.at(-1);
      expect(than[i]!.slice(2), ten).toEqual([
        ...MUOI_HAI_SO.map((ma) => oExcel(K.cong(dx.map((quy) => K.bc(quy, ten)!.so[ma])), laTien(ma))),
        // Chưa có quý nào được xác nhận: "–". Có rồi mà chuỗi số tồn bị đứt: "Chưa tính được" (INFO-83).
        gan === undefined ? '–' : K.chuoi(ten)[gan]!.thu === null ? CHU_CHUA_TINH : oExcel(K.chuoi(ten)[gan]!.thu!.cuoi, true),
        gan === undefined ? '–' : K.chuoi(ten)[gan]!.don === null ? CHU_CHUA_TINH : oExcel(K.chuoi(ten)[gan]!.don!.cuoi, false),
        dx.length,
      ]);
    }
    // Bộ K có cả ba loại dòng ở hai cột cuối quý: có số, "–" và "Chưa tính được".
    const haiCotCuoi = than.slice(0, -1).map((d) => (typeof d[14] === 'number' ? 'so' : d[14]));
    expect(new Set(haiCotCuoi)).toEqual(new Set(['so', '–', CHU_CHUA_TINH]));
    // 12 số cộng dồn không có trường hợp "Chưa tính được": ô chưa có số liệu vẫn là "–" ở mọi dòng.
    expect(than.flatMap((d) => d.slice(2, 14)).filter((o) => o === CHU_CHUA_TINH)).toEqual([]);
    // Dưới bảng tỷ lệ của Word cả năm: mỗi quý có đơn vị đã xác nhận mà chưa tính được thì một câu, đúng thứ tự quý.
    expect(doan.filter((c) => c.includes('chưa tính được'))).toEqual(
      CAC_QUY.filter((quy) => K.soDonViChuaTinh(quy) > 0).map((quy) => `${TEN_QUY_HOA[quy]}: ${K.soDonViChuaTinh(quy)} đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tỷ lệ.`),
    );
    expect(CAC_QUY.map((quy) => K.soDonViChuaTinh(quy)).some((n) => n > 0)).toBe(true);
    // Trang của từng quý và dòng cộng số tự tính của từng quý, trong cùng tệp.
    kiemTrangQuy(tep, 'Quý I', 1, K);
    kiemTrangQuy(tep, 'Quý II', 2, K);
    kiemTuTinhExcel(tep, 1, K);
    kiemTuTinhExcel(tep, 2, K);
    // Ghi rõ từng quý tính trên bao nhiêu đơn vị (mục 20.2.4).
    expect(word.chu).toContain('quý I/2027 tính trên 7/13 đơn vị đã xác nhận; quý II/2027 tính trên 2/13 đơn vị đã xác nhận');
    const ghiChu = trangCua(tep, 'Ghi chú');
    expect(ghiChu.filter((d) => /^Quý/.test(String(d[0]))).map((d) => d[1])).toEqual([
      'Số tổng hợp tính trên 7/13 đơn vị đã xác nhận. Chỉ gồm đơn vị phải nhập 12 số chung.',
      'Số tổng hợp tính trên 2/13 đơn vị đã xác nhận. Chỉ gồm đơn vị phải nhập 12 số chung.',
    ]);
  }, 180_000);

  it('ô số trong Excel là số thật, ô chưa có số liệu là "–"; không ô nào là công thức hay kiểu lạ; số riêng của cơ quan có biểu riêng nằm ở trang "Số riêng"', async () => {
    for (const chon of [{ kyId: q[1] }, { nam: 2027 }]) {
      const tep = docXlsxCoKieu(await taiTepXuat(td, 'so-lieu.xlsx', chon));
      expect([tep.coCongThuc, tep.kieuLa]).toEqual([false, []]);
      const rieng = trangCua(tep, 'Số riêng');
      const dau = dongTieuDe(rieng, 'Đơn vị');
      const ca = rieng.slice(dau + 1).filter((d) => d[3] === 'Quý I/2027');
      // CA1 = 4 (số thật); CA2 "chưa có số liệu" → "–" (chữ), không phải 0.
      expect(ca.map((d) => [d[0], String(d[1]).slice(0, 3), d[4], d[5]])).toEqual([
        [DON_VI_K.CA.ten, 'CA1', 4, 'Đã xác nhận'],
        [DON_VI_K.CA.ten, 'CA2', '–', 'Đã xác nhận'],
      ]);
    }
    const tep = docXlsxCoKieu(await taiTepXuat(td, 'so-lieu.xlsx', { kyId: q[1] }));
    const t = trangCua(tep, 'Số liệu');
    const dong = (ten: TenK): OTep[] => t.find((d) => d[0] === DON_VI_K[ten].ten)!;
    // K2: S03 và S12 là "–" (chữ), các ô còn lại là số; K3: mười hai số 0 (số, không phải chữ, không phải ô trống).
    expect([typeof dong('K2')[4], typeof dong('K2')[13], typeof dong('K2')[2]]).toEqual(['string', 'string', 'number']);
    expect(dong('K3').slice(2, 14)).toEqual(Array.from({ length: 12 }, () => 0));
    // Ô tiền ghi theo triệu đồng, có phần lẻ: 12.500 nghìn đồng → 12,5.
    expect([dong('K1')[8], dong('CA')[9]]).toEqual([12.5, 0.5]);
  }, 120_000);
});

// ---------- Hai mẫu số, null khác 0, "Không phát sinh", mức giữa, đậm nhạt ----------

describe('Hai mẫu số; null khác 0; mẫu số 0; mức giữa; đậm nhạt (20.1, 20.3, 20.4)', () => {
  it('tình hình báo cáo và khó khăn, đề xuất tính trên MỌI đơn vị (14); 12 số, bảng từng đơn vị tính trên đơn vị phải nhập số (13); bốn nhóm tình hình cộng lại đúng bằng số đơn vị', async () => {
    const tq = await tongQuan(td, { kyId: q[1] });
    expect([tq.soDonViDaXacNhan, tq.tongSoDonVi]).toEqual([8, 14]);
    const mongTinhHinh = (quy: Quy, loai: Loai) => {
      const ds = (Object.keys(DON_VI_K) as TenK[]).filter((t) => K.thuoc(t, loai));
      const dem = (tt: string[]): number => ds.filter((t) => tt.includes(K.bc(quy, t)?.trangThai ?? 'KHONG')).length;
      return [ds.length, dem(['DA_XAC_NHAN']), dem(['DA_GUI']), dem(['TRA_LAI']), dem(['NHAP', 'KHONG'])];
    };
    for (const quy of CAC_QUY) {
      const t = (await tongQuan(td, { kyId: q[quy] })).baoCao!;
      expect(t.dong.map((d) => d.loai)).toEqual([...BA_LOAI, 'TAT_CA']);
      for (const d of t.dong) {
        const so = [d.tong, d.daXacNhan, d.daGui, d.traLai, d.chuaNop].map((x) => x.giaTri);
        expect(so, `quý ${quy} ${d.loai}`).toEqual(mongTinhHinh(quy, d.loai));
        expect(so[1]! + so[2]! + so[3]! + so[4]!).toBe(so[0]);
      }
    }
    const s = await soLieu(td, { kyId: q[1] });
    expect([s.soDonViDaXacNhan, s.tongSoDonVi]).toEqual([7, 13]);
    const bang = await bangDonVi(td, { kyId: q[1] });
    expect([bang.soDonViDaXacNhan, bang.tongSoDonVi, bang.khongNhapSo.giaTri]).toEqual([7, 13, 1]);
    expect((await moKhoa(td, bang.khongNhapSo.khoa!)).dong.map((d) => d.donVi.ten)).toEqual([DON_VI_K.UB.ten]);
    for (const [loai, tong, xn] of [['XA_PHUONG', 7, 4], ['SO_NGANH', 3, 1], ['CO_QUAN_RIENG', 3, 2]] as const) {
      const x = await bangDonVi(td, { kyId: q[1], loai });
      expect([x.loai, x.tongSoDonVi, x.soDonViDaXacNhan], loai).toEqual([loai, tong, xn]);
    }
    const kk = await khoKhan(td, { kyId: q[1] });
    expect([kk.soDonViDaXacNhan, kk.tongSoDonVi]).toEqual([8, 14]);
    // Đơn vị không nhập số không có dòng nào ở bảng từng đơn vị, nhưng có mặt ở tình hình báo cáo và khó khăn, đề xuất.
    expect(bang.dong.map((d) => d.donVi.ten)).toEqual(tenCua(THU_TU_NHAP_SO));
    expect(kk.dong.map((d) => d.donVi.ten)).toContain(DON_VI_K.UB.ten);
  });

  it('null khác 0 ở mọi nơi: ô chưa có số liệu là null trong bảng, không vào số đơn vị "có số", đếm riêng; không đơn vị nào có số thì tổng là null và không bấm được; tổng bằng 0 vẫn là 0 và bấm được', async () => {
    const bang = await bangDonVi(td, { kyId: q[1] });
    const dong = (ten: TenK) => bang.dong.find((d) => d.donVi.ten === DON_VI_K[ten].ten)!;
    expect(dong('K2').o.map((o) => o.giaTri)).toEqual(MUOI_HAI_SO.map((ma) => BAO_CAO_K[1].K2!.so[ma]));
    expect([dong('K2').o[2]!.giaTri, dong('K3').o[2]!.giaTri]).toEqual([null, 0]);
    // Nháp, trả lại, chưa có báo cáo: mọi ô null (số của nháp và của báo cáo bị trả lại không hiện ở bảng).
    for (const ten of ['K6', 'K7', 'S3', 'TC'] as const) expect(dong(ten).o.map((o) => o.giaTri), ten).toEqual(Array.from({ length: 12 }, () => null));
    expect([dong('K6').tinhTrang, dong('K7').tinhTrang, dong('S3').tinhTrang, dong('K5').tinhTrang]).toEqual(['TRA_LAI', 'CHUA_NOP', 'CHUA_NOP', 'DA_GUI']);
    const s03 = (await soLieu(td, { kyId: q[1], chiTieu: 'S03' })).noiDung!.toanTinh;
    expect([s03.so.giaTri, s03.coSo.giaTri, s03.chuaCoSo.giaTri]).toEqual([19, 6, 1]);
    expect((await moKhoa(td, s03.chuaCoSo.khoa!)).dong.map((d) => d.donVi.ten)).toEqual([DON_VI_K.K2.ten]);
    expect((await moKhoa(td, s03.coSo.khoa!)).dong.map((d) => d.donVi.ten)).not.toContain(DON_VI_K.K2.ten);
    // Quý II: cơ quan có việc riêng chưa có báo cáo nào được xác nhận → tổng null, khóa null (không bấm), khác số 0.
    const q2 = (await soLieu(td, { kyId: q[2], chiTieu: 'S01' })).noiDung!;
    const cq = q2.theoLoai.find((x) => x.loai === 'CO_QUAN_RIENG')!;
    expect([cq.so, cq.coSo.giaTri]).toEqual([{ giaTri: null, khoa: null }, 0]);
    // Quý II, S07 của sở: một đơn vị đã xác nhận, số 0 → tổng 0 (không phải null) và có khóa.
    const s07 = (await soLieu(td, { kyId: q[2], chiTieu: 'S07' })).noiDung!.theoLoai.find((x) => x.loai === 'SO_NGANH')!;
    expect(s07.so.giaTri).toBe(0);
    expect(s07.so.khoa).toMatch(/^so:\d+:S07:SO_NGANH$/);
    expect((await moKhoa(td, s07.so.khoa!)).dong.map((d) => [d.donVi.ten, d.giaTri])).toEqual([[DON_VI_K.S1.ten, 0]]);
    // Quý III chưa mở: cột của biểu đồ là null, không phải 0.
    expect(q2.cotQuy.slice(2).map((c) => [c.kyId, c.so.giaTri, c.so.khoa])).toEqual([[null, null, null], [null, null, null]]);
  });

  it('mẫu số 0 → "Không phát sinh" ở Excel (chữ, không phải 0 hay 0%), tỷ lệ trả về là { tu: 0, mau: 0 }; đơn vị chưa tính được thì là "Chưa tính được", đếm riêng, không nằm trong tổng', async () => {
    const tep = docXlsxCoKieu(await taiTepXuat(td, 'so-lieu.xlsx', { kyId: q[1] }));
    const t = trangCua(tep, 'Số tự tính');
    const dong = (ten: TenK): OTep[] => t.find((d) => d[1] === DON_VI_K[ten].ten)!;
    expect(dong('K3').slice(3, 9)).toEqual([0, 0, 'Không phát sinh', 0, 0, 'Không phát sinh']);
    expect(dong('K4').slice(3, 9)).toEqual(Array.from({ length: 6 }, () => 'Chưa tính được'));
    expect(dong('K4')[10]).toBe('Số liệu nền của đơn vị chưa được xác nhận.');
    // Sở K1: số liệu nền đã xác nhận nhưng tiền còn phải thu hồi "chưa có số liệu": ba số thu hồi chưa tính được.
    expect(dong('S1').slice(3, 9)).toEqual(['Chưa tính được', 'Chưa tính được', 'Chưa tính được', 4, 7, 30]);
    // Nháp, trả lại, chưa nộp: "–".
    for (const ten of ['K6', 'K7', 'S3'] as const) expect(dong(ten).slice(3, 9), ten).toEqual(Array.from({ length: 6 }, () => '–'));
    const s = (await soLieu(td, { kyId: q[1] })).noiDung!.soTuTinh;
    const thu = s.find((x) => x.ma === 'TY_LE_THU_HOI')!;
    expect([thu.toanTinh.daTinh.giaTri, thu.toanTinh.chuaTinhDuoc.giaTri]).toEqual([5, 2]);
    expect((await moKhoa(td, thu.toanTinh.chuaTinhDuoc.khoa!)).dong.map((d) => d.donVi.ten)).toEqual([DON_VI_K.K4.ten, DON_VI_K.S1.ten]);
    const ds = await moKhoa(td, thu.toanTinh.tyLe.khoa!);
    expect(ds.kieu).toBe('TY_LE');
    expect(ds.dong.find((d) => d.donVi.ten === DON_VI_K.K3.ten)!.tyLe).toEqual({ tu: 0, mau: 0 });
    expect(ds.dong.map((d) => d.donVi.ten)).not.toContain(DON_VI_K.K4.ten);
  });

  it('hồ sơ đơn vị: "từ đầu năm" chỉ cộng quý đã xác nhận; "mức giữa" là trung vị của các đơn vị cùng loại có số, cần ít nhất 3 đơn vị (dưới 3 thì null); hai số cuối quý lấy quý gần nhất', async () => {
    const trungVi = (ds: number[]): number => {
      const x = [...ds].sort((a, c) => a - c);
      return x.length % 2 === 1 ? x[(x.length - 1) / 2]! : (x[x.length / 2 - 1]! + x[x.length / 2]!) / 2;
    };
    const tuDauNam = (ten: TenK, ma: string): number | null => K.cong(CAC_QUY.filter((quy) => K.daXacNhan(quy, ten)).map((quy) => K.bc(quy, ten)!.so[ma]));
    const mucGiua = (ten: TenK, ma: string): number | null => {
      const ds = NHAP_SO_K.filter((t) => DON_VI_K[t].loai === DON_VI_K[ten].loai).map((t) => tuDauNam(t, ma)).filter((v): v is number => v !== null);
      return ds.length < 3 ? null : trungVi(ds);
    };
    for (const ten of ['K1', 'K2', 'K5', 'S1', 'CA'] as const) {
      const h = await hoSo(td, b.dv[ten].id, { nam: 2027 });
      expect(h.soLieu!.chung.map((x) => x.chiTieu.ma)).toEqual([...MUOI_HAI_SO]);
      for (const x of h.soLieu!.chung) {
        expect([x.tuDauNam, x.mucGiua], `${ten} ${x.chiTieu.ma}`).toEqual([tuDauNam(ten, x.chiTieu.ma), mucGiua(ten, x.chiTieu.ma)]);
      }
    }
    // Số tay: xã có bốn đơn vị có số S01 từ đầu năm (508, 5, 0, 6) → mức giữa 5,5. Sở chỉ một, cơ quan chỉ hai → null.
    const h1 = await hoSo(td, b.dv.K1.id);
    expect([h1.nam, h1.soLieu!.tinhDen, h1.soLieu!.chung[0]!.tuDauNam, h1.soLieu!.chung[0]!.mucGiua]).toEqual([2027, 'quý II/2027', 508, 5.5]);
    expect((await hoSo(td, b.dv.S1.id)).soLieu!.chung.map((x) => x.mucGiua)).toEqual(Array.from({ length: 12 }, () => null));
    expect((await hoSo(td, b.dv.CA.id)).soLieu!.chung.map((x) => x.mucGiua)).toEqual(Array.from({ length: 12 }, () => null));
    // Hai số cuối quý: K1 lấy quý II (14,5 triệu; 5 đơn), không phải 18,5 + 14,5.
    const tt = new Map(h1.soLieu!.tuTinh.map((x) => [x.ma, x]));
    expect([tt.get('THU_HOI_CUOI')!.tuDauNam, tt.get('DON_CUOI')!.tuDauNam]).toEqual([14_500, 5]);
    for (const ma of ['THU_HOI_DAU', 'TY_LE_THU_HOI', 'DON_DAU', 'TY_LE_DON'] as const) expect([tt.get(ma)!.tuDauNam, tt.get(ma)!.mucGiua], ma).toEqual([null, null]);
    // Đơn vị không nhập số: không có phần số liệu. Cơ quan có biểu riêng: số riêng nằm ở hồ sơ.
    expect((await hoSo(td, b.dv.UB.id)).soLieu).toBeNull();
    const ca = (await hoSo(td, b.dv.CA.id)).soLieu!;
    expect(ca.rieng.map((x) => [x.chiTieu.ma, x.cac, x.tuDauNam])).toEqual([
      ['CA1', [4, 1], 4],
      ['CA2', [null, 1], null],
    ]);
  });

  it('bảng từng đơn vị: ô cao bất thường (cảnh báo 1 của đặc tả mục 9) được gắn cờ và không tô; khi tô đậm nhạt thì bỏ ô đó ra khỏi phép so; cột toàn số nhỏ (lớn nhất dưới 4) không tô; số 0 không tô', async () => {
    // Tính lại theo đặc tả: so trong cùng loại, trên báo cáo đã gửi và đã xác nhận.
    const trungVi = (ds: number[]): number => {
      const x = [...ds].sort((a, c) => a - c);
      return x.length % 2 === 1 ? x[(x.length - 1) / 2]! : (x[x.length / 2 - 1]! + x[x.length / 2]!) / 2;
    };
    const mongCot = (cot: (number | null)[], tien: boolean): { muc: number; caoBatThuong: boolean }[] => {
      const heSo = tien ? 1000 : 1;
      const co = cot.filter((v): v is number => v !== null);
      const cao = cot.map((v) => {
        if (v === null || v < 10 * heSo || co.length < 5) return false;
        return v >= 10 * trungVi(co) || v >= 0.5 * co.reduce((a, x) => a + x, 0);
      });
      const lonNhat = Math.max(0, ...cot.filter((v, i): v is number => v !== null && !cao[i]));
      return cot.map((v, i) => {
        if (cao[i]) return { muc: 0, caoBatThuong: true };
        if (v === null || v <= 0 || lonNhat < 4 * heSo) return { muc: 0, caoBatThuong: false };
        return { muc: v * 3 <= lonNhat ? 1 : v * 3 <= lonNhat * 2 ? 2 : 3, caoBatThuong: false };
      });
    };
    const bang = await bangDonVi(td, { kyId: q[1] });
    for (const loai of BA_LOAI) {
      const ten = THU_TU_NHAP_SO.filter((t) => DON_VI_K[t].loai === loai);
      const dong = ten.map((t) => bang.dong.find((d) => d.donVi.ten === DON_VI_K[t].ten)!);
      for (const [i, ma] of MUOI_HAI_SO.entries()) {
        const cot = ten.map((t) => {
          const bc = K.bc(1, t);
          return bc && (bc.trangThai === 'DA_GUI' || bc.trangThai === 'DA_XAC_NHAN') ? (bc.so[ma] ?? null) : null;
        });
        expect(dong.map((d) => ({ muc: d.o[i]!.muc, caoBatThuong: d.o[i]!.caoBatThuong })), `${loai} ${ma}`).toEqual(mongCot(cot, laTien(ma)));
      }
    }
    // Số tay: S01 của K1 (500) cao bất thường; các xã còn lại 5, 0, 6, 4 tô theo số lớn nhất 6, không theo 500.
    const o = (ten: TenK, i: number) => bang.dong.find((d) => d.donVi.ten === DON_VI_K[ten].ten)!.o[i]!;
    expect([o('K1', 0), o('K2', 0), o('K3', 0), o('K4', 0), o('K5', 0)]).toEqual([
      { giaTri: 500, muc: 0, caoBatThuong: true },
      { giaTri: 5, muc: 3, caoBatThuong: false },
      { giaTri: 0, muc: 0, caoBatThuong: false },
      { giaTri: 6, muc: 3, caoBatThuong: false },
      { giaTri: 4, muc: 2, caoBatThuong: false },
    ]);
    // S06 của xã: 3, 1, 0, 2, 3: lớn nhất dưới 4 nên cả cột không tô.
    expect(['K1', 'K2', 'K3', 'K4', 'K5'].map((t) => o(t as TenK, 5).muc)).toEqual([0, 0, 0, 0, 0]);
    // Ô tiền: 900 triệu đồng của K5 (báo cáo chờ xác nhận) cao bất thường; cột tô theo 12,5 triệu đồng.
    expect([o('K5', 6).caoBatThuong, o('K1', 6).muc, o('K2', 6).muc, o('K4', 6).muc]).toEqual([true, 3, 1, 2]);
    // Sở: chỉ hai đơn vị có số → không bao giờ là "cao bất thường" (cần ít nhất 5 đơn vị có số).
    expect(bang.dong.filter((d) => d.donVi.loai !== 'XA_PHUONG').flatMap((d) => d.o.map((x) => x.caoBatThuong)).includes(true)).toBe(false);
  });

  it('bộ lọc và ô tìm của bảng: loại; có số cao bất thường; còn ô chưa có số liệu; chưa nộp; tìm có dấu hay không dấu; dòng cộng và hai số đầu trang không đổi theo ô tìm và ba bộ lọc dấu hiệu', async () => {
    const goc = await bangDonVi(td, { kyId: q[1] });
    const ten = async (o: Record<string, string>): Promise<string[]> => {
      const x = await bangDonVi(td, { kyId: q[1], ...o });
      expect([x.cong, x.soDonViDaXacNhan, x.tongSoDonVi, x.khongNhapSo], JSON.stringify(o)).toEqual([goc.cong, goc.soDonViDaXacNhan, goc.tongSoDonVi, goc.khongNhapSo]);
      return x.dong.map((d) => d.donVi.ten);
    };
    expect(await ten({ loc: 'CAO_BAT_THUONG' })).toEqual(tenCua(['K1', 'K5']));
    expect(await ten({ loc: 'CHUA_CO_SO_LIEU' })).toEqual(tenCua(['K2']));
    expect(await ten({ loc: 'CHUA_NOP' })).toEqual(tenCua(['K7', 'S3', 'TC']));
    expect(await ten({ tim: 'Sở Mẫu' })).toEqual(tenCua(['S1', 'S2', 'S3']));
    expect(await ten({ tim: 'so mau' })).toEqual(tenCua(['S1', 'S2', 'S3']));
    expect(await ten({ tim: 'SỞ MẪU k2' })).toEqual(tenCua(['S2']));
    expect(await ten({ tim: 'khong co don vi nao ten nhu the' })).toEqual([]);
    expect(await ten({ tim: 'mau k', loc: 'CHUA_NOP' })).toEqual(tenCua(['K7', 'S3', 'TC']));
    // Lọc theo loại thì dòng cộng là của loại đó (đổi theo loại, đúng thiết kế), và vẫn không đổi theo ô tìm.
    const xa = await bangDonVi(td, { kyId: q[1], loai: 'XA_PHUONG' });
    const xaTim = await bangDonVi(td, { kyId: q[1], loai: 'XA_PHUONG', tim: 'k7', loc: 'CHUA_NOP' });
    expect(xaTim.dong.map((d) => d.donVi.ten)).toEqual(tenCua(['K7']));
    expect(xaTim.cong).toEqual(xa.cong);
    expect(xa.cong.map((x) => x.giaTri)).toEqual(MUOI_HAI_SO.map((ma) => K.tongO(1, ma, 'XA_PHUONG')));
    // Mức đậm nhạt của một dòng không đổi theo bộ lọc (tính trước khi lọc).
    const k5 = (x: BangDonVi) => x.dong.find((d) => d.donVi.ten === DON_VI_K.K5.ten)!;
    expect(k5(await bangDonVi(td, { kyId: q[1], loc: 'CAO_BAT_THUONG' }))).toEqual(k5(goc));
    expect(k5(xa)).toEqual(k5(goc));
  });

  it('khó khăn, đề xuất: danh sách của kỳ gồm báo cáo đã gửi và đã xác nhận, có ghi tình trạng; nháp và báo cáo bị trả lại không hiện; lọc theo loại; tệp Word chỉ lấy báo cáo đã xác nhận', async () => {
    const kk = await khoKhan(td, { kyId: q[1] });
    expect(kk.dong.map((d) => [d.donVi.ten, d.tinhTrang, d.khoKhan, d.deXuat])).toEqual([
      [DON_VI_K.K1.ten, 'DA_XAC_NHAN', BAO_CAO_K[1].K1!.khoKhan, null],
      [DON_VI_K.K4.ten, 'DA_XAC_NHAN', null, BAO_CAO_K[1].K4!.deXuat],
      [DON_VI_K.K5.ten, 'DA_GUI', BAO_CAO_K[1].K5!.khoKhan, BAO_CAO_K[1].K5!.deXuat],
      [DON_VI_K.S1.ten, 'DA_XAC_NHAN', null, BAO_CAO_K[1].S1!.deXuat],
      [DON_VI_K.UB.ten, 'DA_XAC_NHAN', BAO_CAO_K[1].UB!.khoKhan, null],
    ]);
    const than = JSON.stringify(kk);
    expect(than).not.toContain('bị trả lại, không được hiện');
    expect(than).not.toContain('nháp, không được hiện');
    expect((await khoKhan(ld, { kyId: q[1], loai: 'SO_NGANH' })).dong.map((d) => d.donVi.ten)).toEqual([DON_VI_K.S1.ten]);
    expect((await khoKhan(ld, { kyId: q[2] })).dong.map((d) => [d.donVi.ten, d.tinhTrang])).toEqual([[DON_VI_K.K2.ten, 'DA_GUI']]);
    // Số ở khối "việc cần xử lý trước" mở ra đúng danh sách này.
    const tq = await tongQuan(td, { kyId: q[1] });
    const so = tq.viecCanXuLy.find((v) => v.ma === 'KHO_KHAN_DE_XUAT')!.so;
    expect(so.giaTri).toBe(5);
    expect((await moKhoa(td, so.khoa!)).dong.map((d) => d.donVi.ten)).toEqual(kk.dong.map((d) => d.donVi.ten));
    // Word: mục 6 chỉ có báo cáo đã xác nhận.
    const word = docDocx(await taiTepXuat(td, 'bao-cao.docx', { kyId: q[1] }));
    const bang = bangSauDoan(word, '6. Khó khăn, đề xuất của các đơn vị');
    expect(bang.slice(1).map((d) => d[0])).toEqual(tenCua(['K1', 'K4', 'S1', 'UB']));
    expect(word.chu).not.toContain('chờ xác nhận).');
    expect(word.chu).not.toContain(BAO_CAO_K[1].K5!.deXuat);
  });
});

// ---------- Bản Word cả năm: bảng "Tỷ lệ theo từng quý" qua tệp thật, đủ các nhánh ----------

describe('Bản Word cả năm, bảng "Tỷ lệ theo từng quý" (mục 20.14 điểm 1): tạm tính, mẫu số 0, chưa tính được, quý chưa có báo cáo xác nhận, năm chưa có số', () => {
  let t: BoDot5;
  let k: Khach;
  const DAU = 'Cả năm không có tỷ lệ chung; dưới đây là tỷ lệ của từng quý.';
  beforeAll(async () => {
    t = await dungBoDot5();
    datNgayNghiepVu('2027-12-20');
    k = t.thamDinh.k;
    const [a, b2, c] = [await t.themDonVi('Xã Mẫu Tỷ Lệ A', null), await t.themDonVi('Xã Mẫu Tỷ Lệ B', null), await t.themDonVi('Xã Mẫu Tỷ Lệ C', null)];
    await t.datKy(t.ky.nen, 'DANG_MO');
    for (const n of [1, 2, 3] as const) await t.datKy(t.ky.quy[n], 'DA_KHOA');
    await t.datKy(t.ky.quy[4], 'DANG_MO');
    await datNenDaXacNhan(t.bo, t.ky, a.id, { thuHoiNghin: 0, donTon: 0 });
    await datNenDaXacNhan(t.bo, t.ky, b2.id, { thuHoiNghin: 9_000, donTon: 9 }, 'DA_GUI');
    await datNenDaXacNhan(t.bo, t.ky, c.id, { thuHoiNghin: 10_000, donTon: 4 });
    const khong = muoiHaiSo(() => 0);
    // Quý I: A (mọi số 0, số liệu nền 0) và C (hai ô "chưa có số liệu": tính tạm là 0) đã xác nhận.
    await datBaoCao(t.bo, t.ky.quy[1], a.id, 'DA_XAC_NHAN', { so: khong });
    await datBaoCao(t.bo, t.ky.quy[1], c.id, 'DA_XAC_NHAN', { so: { ...khong, S07: null, S08: 2_000, S09: 3, S11: null } });
    // Quý II: chỉ A đã xác nhận, vẫn toàn số 0 → hai mẫu số bằng 0.
    await datBaoCao(t.bo, t.ky.quy[2], a.id, 'DA_XAC_NHAN', { so: khong });
    // Quý III: chỉ B đã xác nhận, số liệu nền của B chưa xác nhận → chưa tính được.
    await datBaoCao(t.bo, t.ky.quy[3], b2.id, 'DA_XAC_NHAN', { so: muoiHaiSo(() => 5) });
    // Quý IV: đang mở, chỉ có báo cáo chờ xác nhận → không có dòng.
    await datBaoCao(t.bo, t.ky.quy[4], a.id, 'DA_GUI', { so: muoiHaiSo(() => 7) });
  }, 180_000);
  afterAll(() => t.dong());

  it('tệp Word thật: "20% (tạm tính)", "Không phát sinh", "Chưa tính được"; quý không có báo cáo xác nhận không có dòng; khớp với trang Số liệu và tệp Excel của từng quý', async () => {
    const word = docDocx(await taiTepXuat(k, 'bao-cao.docx', { nam: 2027 }));
    // Số tay. Quý I: thu hồi (0 + 2.000) / (0 + 0 + 10.000 + 0) = 20%, đơn (0 + 0) / (0 + 4 + 3) = 0%; cả hai tạm tính vì C có ô chưa có số liệu.
    expect(bangSauDoan(word, DAU)).toEqual([
      ['Quý', 'Số đơn vị đã xác nhận', 'Tỷ lệ thu hồi', 'Tỷ lệ giải quyết đơn'],
      ['Quý I/2027', '2/3', '20% (tạm tính)', '0% (tạm tính)'],
      ['Quý II/2027', '1/3', 'Không phát sinh', 'Không phát sinh'],
      ['Quý III/2027', '1/3', 'Chưa tính được', 'Chưa tính được'],
    ]);
    // Trang Số liệu và Excel nói cùng điều đó.
    const tep = docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', { nam: 2027 }));
    const tuTinh = trangCua(tep, 'Số tự tính');
    const MONG: Record<1 | 2 | 3, { tyLe: ({ tu: number; mau: number } | null)[]; tam: boolean; excel: OTep[] }> = {
      1: { tyLe: [{ tu: 2_000, mau: 10_000 }, { tu: 0, mau: 7 }], tam: true, excel: [20, 0] },
      2: { tyLe: [{ tu: 0, mau: 0 }, { tu: 0, mau: 0 }], tam: false, excel: ['Không phát sinh', 'Không phát sinh'] },
      // Có đơn vị đã xác nhận mà không đơn vị nào tính được: dòng cộng của Excel cũng ghi "Chưa tính được" như Word (INFO-82), kèm ghi chú số đơn vị.
      3: { tyLe: [null, null], tam: false, excel: ['Chưa tính được', 'Chưa tính được'] },
    };
    for (const quy of [1, 2, 3] as const) {
      const st = (await soLieu(k, { kyId: t.ky.quy[quy] })).noiDung!.soTuTinh;
      const o = (ma: string) => st.find((x) => x.ma === ma)!.toanTinh;
      expect([o('TY_LE_THU_HOI').tyLe.tyLe, o('TY_LE_DON').tyLe.tyLe], `quý ${quy}`).toEqual(MONG[quy].tyLe);
      expect([o('TY_LE_THU_HOI').tamTinh, o('TY_LE_DON').tamTinh], `quý ${quy}`).toEqual([MONG[quy].tam, MONG[quy].tam]);
      const cong = dongCong(tuTinh, 1, `Quý ${['I', 'II', 'III'][quy - 1]}/2027`);
      expect([cong[5], cong[8]], `Excel quý ${quy}`).toEqual(MONG[quy].excel);
      // Câu ghi chú chỉ có ở quý III; quý I và quý II mọi đơn vị đã xác nhận đều tính được nên không có câu.
      expect(cong.filter((o) => typeof o === 'string' && o.includes('chưa tính được')), `ghi chú Excel quý ${quy}`).toEqual(
        quy === 3 ? ['1 đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tổng.'] : [],
      );
      // Cả sáu ô của dòng cộng quý III đều là "Chưa tính được", không ô nào là "–" (có đơn vị đã xác nhận).
      if (quy === 3) expect(cong.slice(3, 9)).toEqual(Array(6).fill('Chưa tính được'));
      // API báo số đơn vị chưa tính được của từng ô; trang Số liệu dựa vào đó để ghi "Chưa tính được" thay cho "Chưa có số liệu".
      expect(st.map((x) => x.toanTinh.chuaTinhDuoc.giaTri), `số đơn vị chưa tính được, quý ${quy}`).toEqual(Array(6).fill(quy === 3 ? 1 : 0));
    }
    // Word cả năm: dưới bảng tỷ lệ có đúng một câu, của quý III.
    expect(word.khoi.flatMap((x) => (x.loai === 'doan' && x.chu.includes('chưa tính được') ? [x.chu] : []))).toEqual([
      'Quý III/2027: 1 đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tỷ lệ.',
    ]);
    // Word và Excel của riêng quý III: sáu số tự tính đều "Chưa tính được"; câu dưới bảng nói "không nằm trong tổng và tỷ lệ".
    const wordQ3 = docDocx(await taiTepXuat(k, 'bao-cao.docx', { kyId: t.ky.quy[3] }));
    const bangQ3 = bangSauDoan(wordQ3, 'Số liệu quý III/2027,');
    expect(bangQ3.filter((d) => /thu hồi|Đơn tồn|giải quyết đơn/i.test(d[0]!) && !/^S\d\d\./.test(d[0]!)).map((d) => d[1])).toEqual(Array(6).fill('Chưa tính được'));
    expect(wordQ3.khoi.flatMap((x) => (x.loai === 'doan' && x.chu.includes('chưa tính được') ? [x.chu] : []))).toEqual([
      'Quý III/2027: 1 đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tổng và tỷ lệ.',
    ]);
    // Cột loại không có đơn vị nào được xác nhận (sở, ngành; cơ quan có việc riêng) vẫn là "Chưa có số liệu", không lẫn sang "Chưa tính được".
    expect(new Set(bangQ3.slice(1).flatMap((d) => d.slice(3)))).toEqual(new Set(['Chưa có số liệu']));
    // Quý IV (chỉ có báo cáo chờ xác nhận): mọi ô số tự tính là "Chưa có số liệu" trong Word và "–" trong Excel; không có câu ghi chú.
    const wordQ4 = docDocx(await taiTepXuat(k, 'bao-cao.docx', { kyId: t.ky.quy[4] }));
    expect(wordQ4.chu).not.toContain('Chưa tính được');
    expect(wordQ4.chu).not.toContain('chưa tính được');
    const excelQ4 = trangCua(docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', { kyId: t.ky.quy[4] })), 'Số tự tính');
    expect(dongCong(excelQ4, 1, 'Quý IV/2027').slice(3, 9)).toEqual(Array(6).fill('–'));
    // Quý IV chưa có báo cáo nào được xác nhận: không có dòng trong bảng tỷ lệ, cột biểu đồ là null.
    const q4 = (await soLieu(k, { kyId: t.ky.quy[4], chiTieu: 'S01' })).noiDung!;
    expect([q4.toanTinh.so.giaTri, q4.cotQuy[3]!.soDonViDaXacNhan.giaTri]).toEqual([null, 0]);
    // 12 số cộng dồn của năm không tính quý IV (báo cáo chờ xác nhận, số 7): S01 = 0 + 0 + 0 + 5.
    expect(bangSauDoan(word, 'Số liệu cộng các quý đã xác nhận của năm 2027')[1]!.slice(0, 2).map((c, i) => (i === 0 ? c.slice(0, 3) : soTrongWord(c)))).toEqual(['S01', 5]);
  }, 120_000);

  it('năm chưa quý nào có báo cáo được xác nhận: đoạn "Chưa có số liệu" thay cho bảng tỷ lệ; không có "0%"', async () => {
    const ky = await t.bo.dv.ky.tao({ nam: 2028, quy: 1 }, t.quanTri.nguoi);
    await t.datKy(ky.id, 'DANG_MO');
    datNgayNghiepVu('2028-02-01');
    const word = docDocx(await taiTepXuat(k, 'bao-cao.docx', { nam: 2028 }));
    const doan = word.khoi.flatMap((x) => (x.loai === 'doan' ? [x.chu] : []));
    const i = doan.indexOf(DAU);
    expect(i).toBeGreaterThan(0);
    expect([doan[i - 1], doan[i + 1]]).toEqual(['Tỷ lệ theo từng quý', 'Chưa có số liệu']);
    // Ngay sau đoạn đó là mục 3, không có bảng tỷ lệ nào.
    const viTri = word.khoi.findIndex((x) => x.loai === 'doan' && x.chu === DAU);
    expect(word.khoi.slice(viTri + 1, viTri + 3).map((x) => x.loai)).toEqual(['doan', 'doan']);
    expect(word.chu).not.toMatch(/\d%/);
    datNgayNghiepVu('2027-12-20');
  }, 60_000);
});

// ---------- Báo cáo chưa xác nhận không được tính ----------

/** Ảnh chụp mọi thứ có tổng: năm phản hồi tổng hợp ở mọi kỳ, mọi danh sách của mọi con số, hồ sơ, ba tệp xuất. */
interface AnhChup {
  tongQuan: TongQuan[];
  soLieu: SoLieuTongHop[];
  /** Bảng từng đơn vị đã bỏ phần ô của từng dòng. */
  bangKhung: unknown[];
  /** Ô của từng dòng: "quý:loại:tên" → giá trị. */
  bangO: Map<string, (number | null)[]>;
  khoKhan: unknown[];
  danhSach: Map<string, unknown>;
  hoSo: HoSoDonVi[];
  excelCong: unknown[];
  /** Dòng của từng đơn vị ở các trang số liệu: "tệp|trang|tên|kỳ" → ô. */
  excelDong: Map<string, OTep[]>;
  nhiemVu: unknown[];
  word: string[];
}

async function chup(k: Khach, donViHoSo: number[]): Promise<AnhChup> {
  const a: AnhChup = { tongQuan: [], soLieu: [], bangKhung: [], bangO: new Map(), khoKhan: [], danhSach: new Map(), hoSo: [], excelCong: [], excelDong: new Map(), nhiemVu: [], word: [] };
  const khoa = new Set<string>();
  const nho = (x: unknown): void => {
    for (const s of timSoBam(x)) if (s.khoa !== null) khoa.add(s.khoa);
  };
  for (const quy of CAC_QUY) {
    const tq = await tongQuan(k, { kyId: q[quy] });
    a.tongQuan.push(tq);
    nho(tq);
    for (const ma of MUOI_HAI_SO) {
      const s = await soLieu(k, { kyId: q[quy], chiTieu: ma });
      a.soLieu.push(s);
      nho(s);
    }
    for (const loai of [undefined, ...BA_LOAI]) {
      const x = await bangDonVi(k, { kyId: q[quy], loai });
      nho({ cong: x.cong, khongNhapSo: x.khongNhapSo });
      a.bangKhung.push({ ...x, dong: x.dong.map((d) => ({ donVi: d.donVi, tinhTrang: d.tinhTrang, nopSauHan: d.nopSauHan })) });
      for (const d of x.dong) a.bangO.set(`${quy}:${loai ?? 'TAT_CA'}:${d.donVi.ten}`, d.o.map((o) => o.giaTri));
      a.khoKhan.push(await khoKhan(k, { kyId: q[quy], loai }));
    }
  }
  for (const kh of [...khoa].sort()) a.danhSach.set(kh, await moKhoa(k, kh));
  for (const id of donViHoSo) a.hoSo.push(await hoSo(k, id, { nam: 2027 }));
  for (const [nhan, chon] of [['quý I', { kyId: q[1] }], ['quý II', { kyId: q[2] }], ['năm', { nam: 2027 }]] as const) {
    const x = docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', chon));
    for (const ten of x.tenTrang) {
      const t = trangCua(x, ten);
      if (ten === 'Ghi chú') {
        // Giờ xuất không phải số liệu.
        a.excelCong.push([nhan, ten, t.filter((d) => d[0] !== 'Giờ xuất')]);
        continue;
      }
      const cotTen = ten === 'Số tự tính' ? 1 : 0;
      const laDonVi = (d: OTep[]): boolean => typeof d[cotTen] === 'string' && /Mẫu K/.test(String(d[cotTen])) && ten !== 'Số riêng';
      // Mọi dòng không phải dòng của một đơn vị (dòng dẫn, tiêu đề, dòng cộng) và cả trang "Số riêng" phải y nguyên.
      a.excelCong.push([nhan, ten, t.filter((d) => !laDonVi(d))]);
      for (const d of t.filter(laDonVi)) a.excelDong.set(`${nhan}|${ten}|${String(d[cotTen])}|${cotTen === 1 ? String(d[0]) : ''}`, d);
    }
    a.nhiemVu.push(Object.fromEntries(docXlsxCoKieu(await taiTepXuat(k, 'nhiem-vu.xlsx', chon)).trang));
    a.word.push(docDocx(await taiTepXuat(k, 'bao-cao.docx', chon)).chu);
  }
  return a;
}

/** Hai ảnh chụp phải y nguyên, trừ các ô của chính những dòng đơn vị được nêu. */
function soAnh(truoc: AnhChup, sau: AnhChup, duocDoi: { ten: string; quy: Quy }[] = []): void {
  expect(sau.tongQuan).toEqual(truoc.tongQuan);
  expect(sau.soLieu).toEqual(truoc.soLieu);
  expect(sau.bangKhung).toEqual(truoc.bangKhung);
  expect(sau.khoKhan).toEqual(truoc.khoKhan);
  expect([...sau.danhSach.keys()]).toEqual([...truoc.danhSach.keys()]);
  for (const [kh, ds] of truoc.danhSach) expect(sau.danhSach.get(kh), kh).toEqual(ds);
  expect(sau.excelCong).toEqual(truoc.excelCong);
  expect(sau.nhiemVu).toEqual(truoc.nhiemVu);
  expect(sau.word).toEqual(truoc.word);
  const doi_ = (ten: string, quy: Quy): boolean => duocDoi.some((x) => x.ten === ten && x.quy === quy);
  // Hồ sơ đơn vị: cột của quý chưa xác nhận hiện số kèm nhãn tình trạng (mục 20.4), nên ô của CHÍNH quý đó được đổi;
  // cột "Từ đầu năm", "Mức giữa", các quý khác và mọi phần còn lại của hồ sơ phải y nguyên.
  const boO = (h: HoSoDonVi): unknown => {
    const bo = <T extends { cac: unknown[] }>(hang: T): T => ({ ...hang, cac: hang.cac.map((v, i) => (doi_(h.donVi.ten, (i + 1) as Quy) ? '(ô của quý được đổi)' : v)) });
    return { ...h, soLieu: h.soLieu && { ...h.soLieu, chung: h.soLieu.chung.map(bo), rieng: h.soLieu.rieng.map(bo), tuTinh: h.soLieu.tuTinh.map(bo) } };
  };
  expect(sau.hoSo.map(boO)).toEqual(truoc.hoSo.map(boO));
  expect([...sau.bangO.keys()]).toEqual([...truoc.bangO.keys()]);
  for (const [khoa, o] of truoc.bangO) {
    const [quy, , ten] = khoa.split(':');
    if (!doi_(ten!, Number(quy) as Quy)) expect(sau.bangO.get(khoa), khoa).toEqual(o);
  }
  expect([...sau.excelDong.keys()]).toEqual([...truoc.excelDong.keys()]);
  for (const [khoa, o] of truoc.excelDong) {
    const [nhan, trang, ten, ky] = khoa.split('|');
    const quy: Quy[] = trang === 'Cả năm' ? [] : ky ? [ky === 'Quý I/2027' ? 1 : 2] : trang === 'Quý I' || nhan === 'quý I' ? [1] : [2];
    if (!quy.some((x) => doi_(ten!, x))) expect(sau.excelDong.get(khoa), khoa).toEqual(o);
  }
}

describe('Báo cáo chưa xác nhận không được tính (mục 20.1, 20.11 điểm 2; đặc tả mục 8)', () => {
  let bk: BoK;
  let p2: Khach;
  beforeAll(async () => {
    bk = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    p2 = bk.thamDinh.k;
    q = { 1: bk.ky.quy[1], 2: bk.ky.quy[2] };
  }, 180_000);
  afterAll(async () => {
    await bk.dong();
    datNgayNghiepVu(NGAY_K);
    q = { 1: b.ky.quy[1], 2: b.ky.quy[2] };
  });
  const HO_SO: TenK[] = ['K1', 'S1', 'CA'];
  // Mỗi tài khoản chỉ xuất được 30 tệp mỗi 15 phút (mục 20.10), mỗi ảnh chụp là 9 tệp: chia cho hai tài khoản của Ban.
  const chupK = (k: Khach = p2): Promise<AnhChup> => chup(k, HO_SO.map((t) => bk.dv[t].id));

  it('đổi số của các báo cáo NHAP, DA_GUI, TRA_LAI ở cả hai quý và số liệu nền chưa xác nhận: toàn bộ phản hồi tổng hợp, mọi danh sách của mọi con số, hồ sơ, hai tệp Excel và tệp Word y nguyên; chỉ các ô ở dòng của chính đơn vị có báo cáo chờ xác nhận đổi', async () => {
    const truoc = await chupK();
    // Ảnh chụp đủ rộng: hai kỳ, 24 trang số liệu, hàng trăm danh sách.
    expect([truoc.tongQuan.length, truoc.soLieu.length, truoc.bangKhung.length, truoc.word.length]).toEqual([2, 24, 8, 3]);
    expect(truoc.danhSach.size).toBeGreaterThan(300);

    const lon = (n: number): Record<string, number | null> => Object.fromEntries(MUOI_HAI_SO.map((ma) => [ma, laTien(ma) ? n * 1000 : n]));
    await bk.datLai(1, 'K5', { so: lon(7_001) });
    await bk.datLai(1, 'K6', { so: lon(999) });
    await bk.datLai(1, 'K7', { so: lon(888) });
    await bk.datLai(1, 'S2', { so: lon(6_002) });
    await bk.datLai(2, 'K2', { so: lon(123) });
    await bk.datLai(2, 'K3', { so: lon(456) });
    await bk.datLai(2, 'K4', { so: lon(789) });
    await bk.datLai(2, 'CA', { so: { ...lon(321), CA1: 9, CA2: 9 } });
    // Số liệu nền chưa xác nhận (đã gửi, trả lại, nháp) cũng đổi.
    await datNenDaXacNhan(bk.bo, bk.ky, bk.dv.K4.id, { thuHoiNghin: 9_999_000, donTon: 9_999 }, 'DA_GUI');
    await datNenDaXacNhan(bk.bo, bk.ky, bk.dv.K6.id, { thuHoiNghin: 8_888_000, donTon: 8_888 }, 'TRA_LAI');
    await datNenDaXacNhan(bk.bo, bk.ky, bk.dv.S3.id, { thuHoiNghin: 7_777_000, donTon: 7_777 }, 'NHAP');

    const sau = await chupK();
    const DOI = [
      { ten: DON_VI_K.K5.ten, quy: 1 as Quy },
      { ten: DON_VI_K.S2.ten, quy: 1 as Quy },
      { ten: DON_VI_K.K2.ten, quy: 2 as Quy },
      { ten: DON_VI_K.CA.ten, quy: 2 as Quy },
    ];
    // Bảng "Số riêng" hiện số của báo cáo chờ xác nhận kèm tình trạng (20.6): hai dòng quý II của cơ quan có biểu riêng
    // đổi theo, đúng thiết kế. So riêng phần đó trước rồi mới so toàn bộ.
    const boRieng = (a: AnhChup): void => {
      a.excelCong = (a.excelCong as [string, string, OTep[][]][]).map(([nhan, ten, t]) => [nhan, ten, ten === 'Số riêng' ? t.filter((d) => d[3] !== 'Quý II/2027') : t]);
    };
    const riengQuyII = (a: AnhChup): OTep[][] =>
      (a.excelCong as [string, string, OTep[][]][]).filter(([, ten]) => ten === 'Số riêng').flatMap(([, , t]) => t.filter((d) => d[3] === 'Quý II/2027'));
    expect(riengQuyII(truoc).map((d) => [d[4], d[5]])).toEqual([[1, 'Đã gửi, chờ xác nhận'], [1, 'Đã gửi, chờ xác nhận'], [1, 'Đã gửi, chờ xác nhận'], [1, 'Đã gửi, chờ xác nhận']]);
    expect(riengQuyII(sau).map((d) => [d[4], d[5]])).toEqual([[9, 'Đã gửi, chờ xác nhận'], [9, 'Đã gửi, chờ xác nhận'], [9, 'Đã gửi, chờ xác nhận'], [9, 'Đã gửi, chờ xác nhận']]);
    boRieng(truoc);
    boRieng(sau);
    soAnh(truoc, sau, DOI);
    // Dòng của đơn vị chờ xác nhận hiện số mới; dòng của nháp và báo cáo bị trả lại vẫn trống.
    expect(sau.bangO.get(`1:TAT_CA:${DON_VI_K.K5.ten}`)).toEqual(MUOI_HAI_SO.map((ma) => (laTien(ma) ? 7_001_000 : 7_001)));
    expect(sau.bangO.get(`2:TAT_CA:${DON_VI_K.K2.ten}`)).toEqual(MUOI_HAI_SO.map((ma) => (laTien(ma) ? 123_000 : 123)));
    for (const ten of ['K6', 'K7'] as const) expect(sau.bangO.get(`1:TAT_CA:${DON_VI_K[ten].ten}`), ten).toEqual(Array.from({ length: 12 }, () => null));
    for (const ten of ['K3', 'K4'] as const) expect(sau.bangO.get(`2:TAT_CA:${DON_VI_K[ten].ten}`), ten).toEqual(Array.from({ length: 12 }, () => null));
    // Hồ sơ của đơn vị có báo cáo quý II chờ xác nhận: ô quý II hiện số mới, cột "Từ đầu năm" vẫn chỉ là quý I.
    const ca = sau.hoSo.find((h) => h.donVi.ten === DON_VI_K.CA.ten)!.soLieu!;
    expect(ca.chung.map((x) => [x.cac[1], x.tuDauNam])).toEqual(MUOI_HAI_SO.map((ma) => [laTien(ma) ? 321_000 : 321, BAO_CAO_K[1].CA!.so[ma]]));
    expect(ca.rieng.map((x) => [x.chiTieu.ma, x.cac, x.tuDauNam])).toEqual([['CA1', [4, 9], 4], ['CA2', [null, 9], null]]);
    // Không con số nào trong tệp Word mang số vừa đặt.
    for (const w of sau.word) expect(w).not.toMatch(/7\.001|6\.002|\b999\b|\b888\b|\b123\b|\b456\b|\b789\b|\b321\b|9\.999|8\.888|7\.777/);
  }, 600_000);

  it('Phòng 2 xác nhận một báo cáo (qua lệnh thật): 12 tổng của quý đó tăng đúng bằng số của báo cáo; hủy xác nhận thì mọi phản hồi và tệp trở về y như trước; trả lại thì tổng vẫn như trước khi xác nhận', async () => {
    const soMoi = Object.fromEntries(MUOI_HAI_SO.map((ma) => [ma, laTien(ma) ? 123_000 : 123]));
    const tong = async (): Promise<(number | null)[]> => (await bangDonVi(p2, { kyId: q[2] })).cong.map((x) => x.giaTri);
    const truoc = await chupK(bk.lanhDao.k);
    const tongTruoc = await tong();
    expect(tongTruoc).toEqual(MUOI_HAI_SO.map((ma) => K.tongO(2, ma, 'TAT_CA')));

    const id = bk.idBaoCao.get('2:K2')!;
    const phienBan = async (): Promise<number> => (await bk.bo.db.baoCaoKy.findUniqueOrThrow({ where: { id } })).phienBan;
    doi(await xacNhanBaoCao(p2, id, await phienBan()));
    expect((await bk.bo.db.baoCaoKy.findUniqueOrThrow({ where: { id } })).trangThai).toBe('DA_XAC_NHAN');
    // Tăng đúng bằng số của báo cáo, ở bảng, ở trang Số liệu, trong Excel và trong Word.
    expect(await tong()).toEqual(tongTruoc.map((v, i) => v! + soMoi[MUOI_HAI_SO[i]!]!));
    const bang = await bangDonVi(p2, { kyId: q[2] });
    expect([bang.soDonViDaXacNhan, bang.tongSoDonVi]).toEqual([3, 13]);
    for (const [i, ma] of MUOI_HAI_SO.entries()) {
      const nd = (await soLieu(p2, { kyId: q[2], chiTieu: ma })).noiDung!;
      expect([nd.toanTinh.so.giaTri, nd.cotQuy[1]!.so.giaTri, nd.cotQuy[1]!.soDonViDaXacNhan.giaTri], ma).toEqual([tongTruoc[i]! + soMoi[ma]!, tongTruoc[i]! + soMoi[ma]!, 3]);
      // Quý I không đổi; cả năm tăng đúng bằng số đó.
      expect([nd.cotQuy[0]!.so.giaTri, nd.caNam.toanTinh.giaTri], ma).toEqual([K.tongO(1, ma, 'TAT_CA'), K.tongNam(ma, 'TAT_CA')! + soMoi[ma]!]);
    }
    const tep = docXlsxCoKieu(await taiTepXuat(p2, 'so-lieu.xlsx', { kyId: q[2] }));
    expect(dongCong(trangCua(tep, 'Số liệu')).slice(2, 14)).toEqual(MUOI_HAI_SO.map((ma, i) => (tongTruoc[i]! + soMoi[ma]!) / (laTien(ma) ? 1000 : 1)));
    const word = bangSoLieuWord(docDocx(await taiTepXuat(p2, 'bao-cao.docx', { kyId: q[2] })), 'Số liệu quý II/2027, tính trên 3/13 đơn vị đã xác nhận');
    expect(MUOI_HAI_SO.map((ma) => soTrongWord(word.get(ma)![0]!))).toEqual(MUOI_HAI_SO.map((ma, i) => (tongTruoc[i]! + soMoi[ma]!) / (laTien(ma) ? 1000 : 1)));
    // Tình hình báo cáo: một đơn vị chuyển từ "chờ xác nhận" sang "đã xác nhận".
    const th = (await tongQuan(p2, { kyId: q[2] })).baoCao!.dong.at(-1)!;
    expect([th.daXacNhan.giaTri, th.daGui.giaTri, th.traLai.giaTri, th.chuaNop.giaTri]).toEqual([3, 1, 1, 9]);

    // Hủy xác nhận: về đúng như trước (báo cáo lại là "đã gửi").
    doi(await huyXacNhanBaoCao(p2, id, await phienBan()));
    expect((await bk.bo.db.baoCaoKy.findUniqueOrThrow({ where: { id } })).trangThai).toBe('DA_GUI');
    soAnh(truoc, await chupK(bk.lanhDao.k));

    // Trả lại: tổng như trước khi xác nhận; tình hình báo cáo đổi nhóm; số của báo cáo không còn hiện ở bảng.
    doi(await traLaiBaoCao(p2, id, await phienBan()));
    expect(await tong()).toEqual(tongTruoc);
    const th2 = (await tongQuan(p2, { kyId: q[2] })).baoCao!.dong.at(-1)!;
    expect([th2.daXacNhan.giaTri, th2.daGui.giaTri, th2.traLai.giaTri, th2.chuaNop.giaTri]).toEqual([2, 1, 2, 9]);
    const k2 = (await bangDonVi(p2, { kyId: q[2] })).dong.find((d) => d.donVi.ten === DON_VI_K.K2.ten)!;
    expect([k2.tinhTrang, k2.o.map((o) => o.giaTri)]).toEqual(['TRA_LAI', Array.from({ length: 12 }, () => null)]);
  }, 600_000);
});
