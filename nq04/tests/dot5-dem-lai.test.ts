// Đợt 5, phần 1 (ARCHITECTURE.md mục 20.11 điểm 4): TỰ ĐẾM LẠI ĐỘC LẬP trên bộ mẫu ở ngày giả lập 15/07/2027.
//
// Tệp này KHÔNG gọi hàm nào của src/core/tong-hop.ts, src/core/viec.ts, src/core/tai-san.ts, src/core/bao-cao.ts. Nó đọc thẳng
// các bảng của CSDL rồi đếm theo quy tắc của đặc tả mục 5.3, 8, 9 và 11, viết lại bằng tay ở dưới. Sau đó mới so với số
// mà máy chủ trả về. Hai bên đếm bằng hai đoạn mã khác nhau nên khớp nhau mới có nghĩa.
//
// Quy tắc đếm (đặc tả mục 8):
//   - Việc của một đơn vị: mười việc chung (nếu đơn vị phải nhập số) và các việc của nhóm giao riêng ghi ở đơn vị.
//   - Việc có thời hạn, đơn vị đã khai "chưa làm" hoặc "đang làm" mà hôm nay đã qua thời hạn: quá hạn.
//   - CHUNG-01 mới có số, ngày văn bản, chưa có tệp PDF và không đánh dấu văn bản mật: "thiếu bản kế hoạch", đếm riêng,
//     KHÔNG gộp vào quá hạn.
//   - Đơn vị chưa khai gì về một việc: "chưa có số liệu" (thiết kế mục 17.3.2: không tự coi là quá hạn, vì chưa biết đơn
//     vị làm tới đâu). Phép đếm B ở dưới thử cách hiểu còn lại của câu chữ đặc tả để biết hai cách lệch nhau bao nhiêu.
//   - Chỉ báo cáo ĐÃ XÁC NHẬN mới được cộng.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BangDonVi, BaoCaoChoXacNhan, KyBaoCao, SoLieuTongHop, TongQuan } from '@/core/kieu';
import { MUOI_HAI_SO, NGAY_MAU, TEN_DONG_CONG, bangDonVi, bangSauDoan, bangSauMuc, docDocx, docXlsxCoKieu, dongTieuDe, dungBoMau, moKhoa, soLieu, taiTepXuat, tongQuan, trangCua } from './helpers/dot-5';
import type { BoMau } from './helpers/dot-5';
import type { Khach } from './helpers/khach';

type TinhTrangDem = 'XONG' | 'KHONG_PHAT_SINH' | 'CHO_XAC_NHAN' | 'THIEU_BAN_KE_HOACH' | 'QUA_HAN' | 'CON_HAN' | 'CHUA_KHAI';

interface ViecDem {
  ma: string;
  laViecChung: boolean;
  hanNgay: string;
  tinhTrang: TinhTrangDem;
  biTraLai: boolean;
}
interface DonViDem {
  id: number;
  ten: string;
  loai: string;
  nhapSo: boolean;
  viec: ViecDem[];
}

/** Đọc thẳng CSDL và xếp tình trạng từng việc có thời hạn của từng đơn vị, theo đặc tả mục 8. */
async function docViec(m: BoMau, homNay: string): Promise<DonViDem[]> {
  const db = m.bo.db;
  const nhom = await db.nhomNhiemVu.findMany({ include: { nhiemVu: { where: { anTuLuc: null } } } });
  const khai = await db.viecDonVi.findMany({ include: { minhChung: true } });
  const donVi = await db.donVi.findMany();
  return donVi.map((d) => {
    const muc = (d.mucViecRieng ?? '').split(',').map((x) => x.trim()).filter((x) => x !== '');
    const rieng = nhom.filter((n) => !n.laViecChung && muc.includes(n.muc));
    // Đơn vị được giao nhóm "miễn việc chung" thì không làm mười việc chung và không nhập 12 số.
    const nhapSo = !rieng.some((n) => n.mienViecChung);
    const cuaToi = [...(nhapSo ? nhom.filter((n) => n.laViecChung) : []), ...rieng];
    const viec: ViecDem[] = [];
    for (const n of cuaToi) {
      for (const v of n.nhiemVu) {
        if (v.hanNgay === null) continue;
        const k = khai.find((x) => x.nhiemVuId === v.id && x.donViId === d.id) ?? null;
        let tinhTrang: TinhTrangDem;
        if (k === null) tinhTrang = 'CHUA_KHAI';
        else if (k.trangThai === 'HOAN_THANH') tinhTrang = 'XONG';
        else if (k.trangThai === 'KHONG_PHAT_SINH') tinhTrang = 'KHONG_PHAT_SINH';
        else if (k.trangThai === 'CHO_XAC_NHAN') tinhTrang = 'CHO_XAC_NHAN';
        else {
          const coSoNgay = k.minhChung.some((x) => x.loai === 'VAN_BAN');
          const coPdf = k.minhChung.some((x) => x.tepId !== null);
          const mat = k.minhChung.some((x) => x.loai === 'VAN_BAN_MAT');
          if (v.ma === 'CHUNG-01' && coSoNgay && !coPdf && !mat) tinhTrang = 'THIEU_BAN_KE_HOACH';
          else tinhTrang = homNay > v.hanNgay ? 'QUA_HAN' : 'CON_HAN';
        }
        viec.push({ ma: v.ma, laViecChung: n.laViecChung, hanNgay: v.hanNgay, tinhTrang, biTraLai: k !== null && k.yKienTraLai !== null });
      }
    }
    return { id: d.id, ten: d.ten, loai: d.loai, nhapSo, viec };
  });
}

const soDonVi = (ds: DonViDem[], dung: (v: ViecDem) => boolean): number => ds.filter((d) => d.viec.some(dung)).length;

describe('Tự đếm lại độc lập trên bộ mẫu ở ngày 15/07/2027 (không gọi bộ tính của máy chủ)', () => {
  let m: BoMau;
  let k: Khach;
  let q1: KyBaoCao;
  let q2: KyBaoCao;
  let tq: TongQuan;
  beforeAll(async () => {
    m = await dungBoMau();
    k = await m.vaoMau('canbo_mau1');
    const ky = (await k.get('/api/ky')).body.data as KyBaoCao[];
    q1 = ky.find((x) => x.loai === 'QUY' && x.nam === 2027 && x.quy === 1)!;
    q2 = ky.find((x) => x.loai === 'QUY' && x.nam === 2027 && x.quy === 2)!;
    tq = await tongQuan(k);
  }, 300_000);
  afterAll(() => m.dong());

  it('tám số của khối "Việc cần xử lý trước": đếm thẳng từ CSDL ra đúng 14, 1, 7, 6, 15, 15, 5, 2 và bằng số máy chủ trả', async () => {
    expect(tq.homNay).toBe(NGAY_MAU);
    expect(tq.ky?.id).toBe(q2.id);
    const db = m.bo.db;
    const ds = await docViec(m, NGAY_MAU);
    expect(ds).toHaveLength(23);

    const quaHan = soDonVi(ds, (v) => v.tinhTrang === 'QUA_HAN');
    const thieuKeHoach = soDonVi(ds, (v) => v.tinhTrang === 'THIEU_BAN_KE_HOACH');
    const viecCho = soDonVi(ds, (v) => v.tinhTrang === 'CHO_XAC_NHAN');

    const baoCao = await db.baoCaoKy.findMany({ select: { donViId: true, kyId: true, trangThai: true, khoKhan: true, deXuat: true } });
    const kyDangMo = [q1, q2].filter((x) => x.trangThai === 'DANG_MO').map((x) => x.id);
    const baoCaoCho = new Set(baoCao.filter((b) => kyDangMo.includes(b.kyId) && b.trangThai === 'DA_GUI').map((b) => b.donViId)).size;
    const cuaQ2 = new Map(baoCao.filter((b) => b.kyId === q2.id).map((b) => [b.donViId, b]));
    // Chưa nộp: chưa có báo cáo của kỳ, hoặc mới ở bản nháp. Bị trả lại là đã nộp một lần, đếm riêng.
    const chuaNop = ds.filter((d) => !cuaQ2.has(d.id) || cuaQ2.get(d.id)!.trangThai === 'NHAP').length;
    const nen = new Map((await db.soLieuNen.findMany({ select: { donViId: true, trangThai: true } })).map((s) => [s.donViId, s.trangThai]));
    const nenChua = ds.filter((d) => nen.get(d.id) !== 'DA_XAC_NHAN').length;
    const khoKhan = ds.filter((d) => {
      const b = cuaQ2.get(d.id);
      return b !== undefined && (b.trangThai === 'DA_GUI' || b.trangThai === 'DA_XAC_NHAN') && (b.khoKhan !== null || b.deXuat !== null);
    }).length;
    const muc = await db.mucTaiSan.findMany({ select: { donViId: true, phuongAn: true, hanXuLy: true, ngayXuLyXong: true, boLuc: true, gopVaoId: true } });
    // Quá hạn xử lý: mục còn hiệu lực, đã có phương án, chưa xử lý xong, hôm nay đã qua hạn.
    const taiSanQuaHan = new Set(
      muc.filter((x) => x.boLuc === null && x.gopVaoId === null && x.ngayXuLyXong === null && x.phuongAn !== 'CHUA_CO' && x.hanXuLy !== null && NGAY_MAU > x.hanXuLy).map((x) => x.donViId),
    ).size;

    const demTay = { VIEC_QUA_HAN: quaHan, THIEU_BAN_KE_HOACH: thieuKeHoach, VIEC_CHO_XAC_NHAN: viecCho, BAO_CAO_CHO_XAC_NHAN: baoCaoCho, CHUA_NOP_BAO_CAO: chuaNop, CHUA_XAC_NHAN_SO_LIEU_NEN: nenChua, KHO_KHAN_DE_XUAT: khoKhan, TAI_SAN_QUA_HAN: taiSanQuaHan };
    expect(demTay).toEqual({ VIEC_QUA_HAN: 14, THIEU_BAN_KE_HOACH: 1, VIEC_CHO_XAC_NHAN: 7, BAO_CAO_CHO_XAC_NHAN: 6, CHUA_NOP_BAO_CAO: 15, CHUA_XAC_NHAN_SO_LIEU_NEN: 15, KHO_KHAN_DE_XUAT: 5, TAI_SAN_QUA_HAN: 2 });
    expect(Object.fromEntries(tq.viecCanXuLy.map((v) => [v.ma, v.so.giaTri]))).toEqual(demTay);

    // Danh sách mở ra từ con số quá hạn và chờ xác nhận: đúng các đơn vị tôi đếm được, không thừa, không thiếu.
    const tenTheo = (dung: (v: ViecDem) => boolean): string[] => ds.filter((d) => d.viec.some(dung)).map((d) => d.ten).sort();
    const moRa = async (ma: string): Promise<string[]> => (await moKhoa(k, tq.viecCanXuLy.find((v) => v.ma === ma)!.so.khoa!)).dong.map((d) => d.donVi.ten).sort();
    expect(await moRa('VIEC_QUA_HAN')).toEqual(tenTheo((v) => v.tinhTrang === 'QUA_HAN'));
    expect(await moRa('VIEC_CHO_XAC_NHAN')).toEqual(tenTheo((v) => v.tinhTrang === 'CHO_XAC_NHAN'));
    expect(await moRa('THIEU_BAN_KE_HOACH')).toEqual(tenTheo((v) => v.tinhTrang === 'THIEU_BAN_KE_HOACH'));
  });

  it('vì sao là 14 và 7 chứ không phải 11 và 6: chỉ xét việc chung thì ra 11 và 6; ba đơn vị và một đơn vị còn lại đến từ việc giao riêng', async () => {
    const ds = await docViec(m, NGAY_MAU);
    const chung = (dung: (v: ViecDem) => boolean) => (v: ViecDem) => v.laViecChung && dung(v);
    const rieng = (dung: (v: ViecDem) => boolean) => (v: ViecDem) => !v.laViecChung && dung(v);
    const laQuaHan = (v: ViecDem): boolean => v.tinhTrang === 'QUA_HAN';
    const laCho = (v: ViecDem): boolean => v.tinhTrang === 'CHO_XAC_NHAN';
    const dem = {
      quaHanChiViecChung: soDonVi(ds, chung(laQuaHan)),
      quaHanChiViecRieng: soDonVi(ds, rieng(laQuaHan)),
      quaHanCaHai: soDonVi(ds, laQuaHan),
      choChiViecChung: soDonVi(ds, chung(laCho)),
      choChiViecRieng: soDonVi(ds, rieng(laCho)),
      choCaHai: soDonVi(ds, laCho),
      // Đơn vị chỉ có việc giao riêng quá hạn (không có việc chung nào quá hạn): phần chênh giữa 11 và 14.
      quaHanChiNhoViecRieng: ds.filter((d) => d.viec.some(rieng(laQuaHan)) && !d.viec.some(chung(laQuaHan))).length,
      choChiNhoViecRieng: ds.filter((d) => d.viec.some(rieng(laCho)) && !d.viec.some(chung(laCho))).length,
    };
    expect(dem).toEqual({ quaHanChiViecChung: 11, quaHanChiViecRieng: 3, quaHanCaHai: 14, choChiViecChung: 6, choChiViecRieng: 1, choCaHai: 7, quaHanChiNhoViecRieng: 3, choChiNhoViecRieng: 1 });
    // Câu chữ của khối này là "đơn vị có việc quá hạn", không giới hạn ở việc chung; đặc tả mục 8 nói "nhiệm vụ có thời hạn"
    // nói chung, và 6.2 đến 6.14 có việc giao riêng có thời hạn. Nên 14 và 7 là số đúng của khối này.
  });

  it('phép đếm B (đọc câu chữ đặc tả mục 8 theo nghĩa rộng: qua thời hạn mà chưa hoàn thành, kể cả đơn vị chưa khai gì): ghi lại độ lệch với thiết kế 17.3.2', async () => {
    const ds = await docViec(m, NGAY_MAU);
    const quaHanRong = (v: ViecDem): boolean => v.tinhTrang === 'QUA_HAN' || (v.tinhTrang === 'CHUA_KHAI' && NGAY_MAU > v.hanNgay);
    const rong = soDonVi(ds, quaHanRong);
    const hep = soDonVi(ds, (v) => v.tinhTrang === 'QUA_HAN');
    // Số đơn vị chưa khai gì về ít nhất một việc đã qua thời hạn: máy chủ xếp các việc đó vào "Chưa có số liệu", không vào
    // "Quá hạn" (thiết kế 17.3.2, đã ghi ở đợt 2). Con số ở đây để người đọc biết khối "quá hạn" KHÔNG gồm các đơn vị này.
    const chuaKhaiDaQuaHan = soDonVi(ds, (v) => v.tinhTrang === 'CHUA_KHAI' && NGAY_MAU > v.hanNgay);
    expect([hep, rong, chuaKhaiDaQuaHan]).toEqual([14, SO_QUA_HAN_RONG, SO_CHUA_KHAI_DA_QUA_HAN]);
    // Trang tổng quan vẫn cho thấy các việc đó: cột "Chưa có số liệu" của mười việc chung không rỗng.
    const chuaCo = tq.viecChung.flatMap((v) => v.nhom ?? []).filter((n) => n.ma === 'CHUA_CO_SO_LIEU').reduce((a, n) => a + (n.so.giaTri ?? 0), 0);
    const tay = ds.flatMap((d) => d.viec).filter((v) => v.laViecChung && v.tinhTrang === 'CHUA_KHAI').length;
    expect(chuaCo).toBe(tay);
    expect(chuaCo).toBeGreaterThan(0);
  });

  it('bảy nhóm tình trạng của từng việc chung có thời hạn: đếm tay từ CSDL bằng đúng số máy chủ trả, từng việc, từng nhóm', async () => {
    const ds = await docViec(m, NGAY_MAU);
    const NHOM: Record<TinhTrangDem, string> = { XONG: 'HOAN_THANH', KHONG_PHAT_SINH: 'KHONG_PHAT_SINH', CHO_XAC_NHAN: 'CHO_XAC_NHAN', THIEU_BAN_KE_HOACH: 'THIEU_BAN_KE_HOACH', QUA_HAN: 'QUA_HAN', CON_HAN: 'DANG_LAM_CON_HAN', CHUA_KHAI: 'CHUA_CO_SO_LIEU' };
    let soViecCoHan = 0;
    for (const v of tq.viecChung) {
      if (v.nhom === null) continue;
      soViecCoHan++;
      const tay: Record<string, number> = {};
      for (const d of ds) for (const x of d.viec) if (x.laViecChung && x.ma === v.nhiemVu.ma) tay[NHOM[x.tinhTrang]] = (tay[NHOM[x.tinhTrang]] ?? 0) + 1;
      expect(Object.fromEntries(v.nhom.map((n) => [n.ma, n.so.giaTri])), v.nhiemVu.ma).toEqual(Object.fromEntries(v.nhom.map((n) => [n.ma, tay[n.ma] ?? 0])));
      // Bảy nhóm cộng lại bằng số đơn vị có việc này = số đơn vị phải nhập số.
      expect(v.nhom.reduce((a, n) => a + (n.so.giaTri ?? 0), 0), v.nhiemVu.ma).toBe(22);
      expect(v.tong.giaTri, v.nhiemVu.ma).toBe(22);
    }
    expect(soViecCoHan).toBe(4);
    // Việc giao riêng: mỗi việc của mỗi đơn vị tính là một.
    const nhomRieng = await m.bo.db.nhomNhiemVu.findMany({ where: { laViecChung: false }, include: { nhiemVu: { where: { anTuLuc: null } } } });
    for (const n of tq.viecRieng) {
      const maViec = new Set(nhomRieng.find((x) => x.ma === n.nhom.ma)!.nhiemVu.map((x) => x.ma));
      const tay: Record<string, number> = {};
      for (const d of ds) for (const x of d.viec) if (!x.laViecChung && maViec.has(x.ma)) tay[NHOM[x.tinhTrang]] = (tay[NHOM[x.tinhTrang]] ?? 0) + 1;
      expect(Object.fromEntries(n.tinhTrang.map((t) => [t.ma, t.so.giaTri])), n.nhom.ma).toEqual(Object.fromEntries(n.tinhTrang.map((t) => [t.ma, tay[t.ma] ?? 0])));
    }
  });

  it('dòng cộng 12 số của quý I và quý II: cộng thẳng bảng so_lieu của các báo cáo ĐÃ XÁC NHẬN ra đúng số Leader đối chiếu và bằng số máy chủ, Excel', async () => {
    const db = m.bo.db;
    const chiTieu = new Map((await db.chiTieu.findMany({ select: { id: true, ma: true } })).map((c) => [c.id, c.ma]));
    const congTay = async (kyId: number): Promise<{ so: (number | null)[]; soDonVi: number }> => {
      const bc = await db.baoCaoKy.findMany({ where: { kyId, trangThai: 'DA_XAC_NHAN' }, select: { id: true } });
      const dong = await db.soLieu.findMany({ where: { baoCaoKyId: { in: bc.map((b) => b.id) } }, select: { chiTieuId: true, giaTri: true } });
      return {
        soDonVi: bc.length,
        so: MUOI_HAI_SO.map((ma) => {
          const co = dong.filter((d) => chiTieu.get(d.chiTieuId) === ma && d.giaTri !== null);
          return co.length === 0 ? null : co.reduce((a, d) => a + Number(d.giaTri), 0);
        }),
      };
    };
    const MONG: [KyBaoCao, number, number[]][] = [
      [q1, 8, [18, 5, 10, 2, 1, 4, 32_000, 17_000, 23, 5, 17, 10]],
      [q2, 1, [2, 0, 1, 0, 0, 1, 5_000, 6_000, 4, 0, 3, 1]],
    ];
    for (const [ky, soDv, so] of MONG) {
      const tay = await congTay(ky.id);
      expect([tay.soDonVi, tay.so], ky.ten).toEqual([soDv, so]);
      const b: BangDonVi = await bangDonVi(k, { kyId: ky.id });
      expect([b.soDonViDaXacNhan, b.tongSoDonVi, b.cong.map((c) => c.giaTri)], ky.ten).toEqual([soDv, 22, so]);
      // Ô cộng trong Excel: tiền ghi bằng triệu đồng.
      const tep = docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', { kyId: ky.id }));
      const trang = trangCua(tep, tep.tenTrang[0]!);
      const dongCong = trang.find((d) => d[0] === TEN_DONG_CONG || d[1] === TEN_DONG_CONG)!;
      const dau = dongTieuDe(trang, 'Đơn vị');
      const cot = MUOI_HAI_SO.map((ma) => trang[dau]!.findIndex((o) => typeof o === 'string' && o.startsWith(ma)));
      expect(cot.every((c) => c > 0), ky.ten).toBe(true);
      expect(cot.map((c) => dongCong[c]), ky.ten).toEqual(so.map((x, i) => (i === 6 || i === 7 ? x / 1000 : x)));
      for (const ma of ['S01', 'S07'] as const) {
        const s: SoLieuTongHop = await soLieu(k, { kyId: ky.id, chiTieu: ma });
        expect(s.noiDung!.toanTinh.so.giaTri, `${ky.ten} ${ma}`).toBe(so[MUOI_HAI_SO.indexOf(ma)]);
      }
    }
  }, 120_000);

  it('tình hình báo cáo quý II trên 23 đơn vị: đếm tay ra 1 đã xác nhận, 6 chờ xác nhận, 1 trả lại, 15 chưa nộp; quý I đếm tay bằng số máy chủ', async () => {
    const db = m.bo.db;
    const tatCa = await db.donVi.findMany({ select: { id: true } });
    const demTay = async (kyId: number): Promise<number[]> => {
      const bc = new Map((await db.baoCaoKy.findMany({ where: { kyId }, select: { donViId: true, trangThai: true } })).map((b) => [b.donViId, b.trangThai]));
      const dem = (t: string): number => tatCa.filter((d) => bc.get(d.id) === t).length;
      return [tatCa.length, dem('DA_XAC_NHAN'), dem('DA_GUI'), dem('TRA_LAI'), tatCa.filter((d) => !bc.has(d.id) || bc.get(d.id) === 'NHAP').length];
    };
    expect(await demTay(q2.id)).toEqual([23, 1, 6, 1, 15]);
    const cuaMay = (t: TongQuan): (number | null)[] => {
      const c = t.baoCao!.dong.at(-1)!;
      return [c.tong.giaTri, c.daXacNhan.giaTri, c.daGui.giaTri, c.traLai.giaTri, c.chuaNop.giaTri];
    };
    expect(cuaMay(tq)).toEqual([23, 1, 6, 1, 15]);
    expect(cuaMay(await tongQuan(k, { kyId: q1.id }))).toEqual(await demTay(q1.id));
  });

  it('sáu số tự tính và bảng "Tỷ lệ theo từng quý" của Word cả năm: tính tay từ số liệu nền và so_lieu ra 2,9% và 37% trên 8/22; 4,6% và 37,5% trên 1/22', async () => {
    const db = m.bo.db;
    const chiTieu = new Map((await db.chiTieu.findMany({ select: { id: true, ma: true } })).map((c) => [c.id, c.ma]));
    const nen = new Map((await db.soLieuNen.findMany()).map((s) => [s.donViId, s]));
    const soCua = async (kyId: number): Promise<Map<number, Record<string, number | null>>> => {
      const bc = await db.baoCaoKy.findMany({ where: { kyId, trangThai: 'DA_XAC_NHAN' }, select: { id: true, donViId: true, soLieu: { select: { chiTieuId: true, giaTri: true } } } });
      return new Map(bc.map((b) => [b.donViId, Object.fromEntries(b.soLieu.map((s) => [chiTieu.get(s.chiTieuId)!, s.giaTri === null ? null : Number(s.giaTri)]))]));
    };
    const s1 = await soCua(q1.id);
    const s2 = await soCua(q2.id);
    // Quý I: đầu quý lấy từ số liệu nền ĐÃ XÁC NHẬN. Ô chưa có số liệu coi là 0 (tạm tính).
    interface Chuoi { dau: number; cuoi: number; tu: number; mau: number }
    const tinh = (dau: number, them: number | null | undefined, bot: number | null | undefined): Chuoi => ({ dau, cuoi: dau + (them ?? 0) - (bot ?? 0), tu: bot ?? 0, mau: dau + (them ?? 0) });
    const thu1 = new Map<number, Chuoi>();
    const don1 = new Map<number, Chuoi>();
    for (const [id, so] of s1) {
      const n = nen.get(id);
      expect(n?.trangThai, `đơn vị ${id} đã được xác nhận báo cáo quý I thì số liệu nền phải đã xác nhận`).toBe('DA_XAC_NHAN');
      if (n!.conPhaiThuHoi !== null) thu1.set(id, tinh(Number(n!.conPhaiThuHoi), so.S07, so.S08));
      if (n!.donTon !== null) don1.set(id, tinh(n!.donTon, so.S09, so.S11));
    }
    const thu2 = new Map<number, Chuoi>();
    const don2 = new Map<number, Chuoi>();
    for (const [id, so] of s2) {
      // Quý II: đầu quý = cuối quý I ĐÃ XÁC NHẬN của chính đơn vị đó.
      if (thu1.has(id)) thu2.set(id, tinh(thu1.get(id)!.cuoi, so.S07, so.S08));
      if (don1.has(id)) don2.set(id, tinh(don1.get(id)!.cuoi, so.S09, so.S11));
    }
    const tong = (x: Map<number, Chuoi>, o: keyof Chuoi): number => [...x.values()].reduce((a, c) => a + c[o], 0);
    const pt = (x: Map<number, Chuoi>): string => {
      const v = Math.round((tong(x, 'tu') * 1000) / tong(x, 'mau')) / 10;
      return `${String(v).replace('.', ',')}%`;
    };
    expect([s1.size, pt(thu1), pt(don1)]).toEqual([8, '2,9%', '37%']);
    expect([s2.size, pt(thu2), pt(don2)]).toEqual([1, '4,6%', '37,5%']);

    // Máy chủ: sáu số tự tính của hai quý.
    for (const [ky, thu, don] of [[q1, thu1, don1], [q2, thu2, don2]] as const) {
      const s = await soLieu(k, { kyId: ky.id, chiTieu: 'S07' });
      const theoMa = Object.fromEntries(s.noiDung!.soTuTinh.map((x) => [x.ma, x.toanTinh]));
      expect([theoMa.THU_HOI_DAU!.so.giaTri, theoMa.THU_HOI_CUOI!.so.giaTri, theoMa.TY_LE_THU_HOI!.tyLe.tyLe], ky.ten).toEqual([tong(thu, 'dau'), tong(thu, 'cuoi'), { tu: tong(thu, 'tu'), mau: tong(thu, 'mau') }]);
      expect([theoMa.DON_DAU!.so.giaTri, theoMa.DON_CUOI!.so.giaTri, theoMa.TY_LE_DON!.tyLe.tyLe], ky.ten).toEqual([tong(don, 'dau'), tong(don, 'cuoi'), { tu: tong(don, 'tu'), mau: tong(don, 'mau') }]);
    }

    // Tệp Word cả năm, đọc lại.
    const word = docDocx(await taiTepXuat(k, 'bao-cao.docx', { nam: 2027 }));
    expect(bangSauDoan(word, 'Tỷ lệ theo từng quý')).toEqual([
      ['Quý', 'Số đơn vị đã xác nhận', 'Tỷ lệ thu hồi', 'Tỷ lệ giải quyết đơn'],
      ['Quý I/2027', '8/22', '2,9%', '37%'],
      ['Quý II/2027', '1/22', '4,6%', '37,5%'],
    ]);
    // Bản theo quý không có bảng này; tỷ lệ của quý nằm ở bảng số tự tính của mục 2.
    const wordQuy = docDocx(await taiTepXuat(k, 'bao-cao.docx', { kyId: q1.id }));
    expect(wordQuy.khoi.some((x) => x.loai === 'doan' && x.chu === 'Tỷ lệ theo từng quý')).toBe(false);
    expect(JSON.stringify(bangSauMuc(wordQuy, '2.'))).toContain('2,9%');
  }, 120_000);

  it('ô cao bất thường trên bộ mẫu: tự tính lại theo đặc tả mục 9 điểm 1 cho từng ô của bảng từng đơn vị, hai quý; ghi lại nơi cờ hiện', async () => {
    // Quy tắc (đặc tả mục 9): số từ 10 trở lên (ô tiền: từ 10 triệu đồng), có ít nhất 5 đơn vị cùng loại có số ở ô đó, và
    // số đó gấp từ 10 lần mức giữa của các đơn vị cùng loại HOẶC chiếm từ 50% tổng của loại đó.
    const giua = (ds: number[]): number => {
      const x = [...ds].sort((a, b) => a - b);
      const g = Math.floor(x.length / 2);
      return x.length % 2 === 1 ? x[g]! : (x[g - 1]! + x[g]!) / 2;
    };
    const ghi: Record<string, string[]> = {};
    for (const ky of [q1, q2]) {
      const b = await bangDonVi(k, { kyId: ky.id });
      const co: string[] = [];
      b.cot.forEach((c, i) => {
        for (const loai of ['XA_PHUONG', 'SO_NGANH', 'CO_QUAN_RIENG']) {
          const dong = b.dong.filter((d) => d.donVi.loai === loai);
          const coSo = dong.map((d) => d.o[i]!.giaTri).filter((x): x is number => x !== null);
          const tong = coSo.reduce((a, x) => a + x, 0);
          for (const d of dong) {
            const v = d.o[i]!.giaTri;
            const nguong = c.kieu === 'TIEN' ? 10_000 : 10;
            const cao = v !== null && v >= nguong && coSo.length >= 5 && (v >= 10 * giua(coSo) || v >= 0.5 * tong);
            expect(d.o[i]!.caoBatThuong, `${ky.ten} ${d.donVi.ten} ${c.ma}`).toBe(cao);
            if (cao) co.push(`${d.donVi.ten} ${c.ma}=${v} (mức giữa ${giua(coSo)}, tổng ${tong}, ${coSo.length} đơn vị có số)`);
          }
        }
      });
      ghi[ky.ten] = co;
    }
    // Trang thẩm định báo cáo quý (đợt 3): dấu hiệu W1 trên danh sách báo cáo.
    const w1: Record<string, string[]> = {};
    for (const ky of [q1, q2]) {
      const ds = (await k.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky.id}`)).body.data as BaoCaoChoXacNhan[];
      w1[ky.ten] = ds.filter((x) => x.dauHieu.includes('W1')).map((x) => `${x.donVi.ten} (${x.trangThai})`);
    }
    // Trang một báo cáo quý, người của Ban xem: các dòng cảnh báo W1 kèm mã ô.
    const chiTiet: Record<string, string[]> = {};
    const donVi = await m.bo.db.donVi.findMany({ select: { id: true, ten: true }, orderBy: { id: 'asc' } });
    for (const ky of [q1, q2]) {
      const co: string[] = [];
      for (const d of donVi) {
        const res = await k.get(`/api/don-vi/${d.id}/bao-cao-quy/${ky.id}`);
        if (res.status !== 200) continue;
        const canhBao = ((res.body as { data: { kiemTra?: { canhBao?: { ma: string; o?: string }[] } } }).data.kiemTra?.canhBao ?? []).filter((x) => x.ma === 'W1');
        if (canhBao.length > 0) co.push(`${d.ten}: ${canhBao.map((x) => x.o).join(', ')}`);
      }
      chiTiet[ky.ten] = co;
    }
    expect({ bang: ghi, w1, chiTiet }).toEqual(CO_CAO_BAT_THUONG);
  }, 120_000);
});

// Hai số của phép đếm B và nơi cờ cao bất thường hiện: ghi lại từ lần chạy đầu trên bộ mẫu, giữ làm mốc.
const SO_QUA_HAN_RONG = 23;
const SO_CHUA_KHAI_DA_QUA_HAN = 12;
// Trên bộ mẫu chỉ có MỘT ô mang cờ: quý II, Xã Mẫu 07, S12 = 30 (năm xã có số: mức giữa 1, tổng 34; số này vừa gấp hơn
// 10 lần mức giữa vừa chiếm hơn 50% tổng). Quý I không ô nào mang cờ, ở cả ba nơi cờ có thể hiện.
const CO_CAO_BAT_THUONG: unknown = {
  bang: { 'Quý I/2027': [], 'Quý II/2027': ['Xã Mẫu 07 S12=30 (mức giữa 1, tổng 34, 5 đơn vị có số)'] },
  w1: { 'Quý I/2027': [], 'Quý II/2027': ['Xã Mẫu 07 (DA_GUI)'] },
  chiTiet: { 'Quý I/2027': [], 'Quý II/2027': ['Xã Mẫu 07: S12'] },
};
