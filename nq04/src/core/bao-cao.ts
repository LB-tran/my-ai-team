// Báo cáo quý: sáu số tự tính, kiểm khi lưu nháp, các điều chặn gửi và cảnh báo (ARCHITECTURE.md mục 18.3.2 đến 18.3.5).
// Hàm thuần: máy chủ dùng để quyết định, trình duyệt dùng để báo ngay khi gõ. C7, W1, W3 cần CSDL nên nằm ở service.
import { NGUONG_MAC_DINH, hienGiaTri, nguongCuaO } from './canh-bao';
import type { NguongCanhBao } from './canh-bao';
import { chuanHoaDoanVan, chuanHoaTen } from './chuan-hoa';
import type { ValidationIssue } from './errors';
import type { BaoCaoQuy, BieuSoRieng, ChiTieu, KetQuaKiemTra, MaSoTuTinh, MucKiemTra, Ngay, NhiemVu, OSoLieu, SoTuTinh } from './kieu';
import { CAU_NGAY_SAI, hienNgay, laNgay } from './ngay';
import { DON_TON_TOI_DA, TIEN_NGHIN_TOI_DA, hienSo, hienTienTrieu, laDonTon, laTienNghin } from './so';
import type { KetQuaKiem } from './viec';

export const LY_DO_TRONG_TOI_DA = 500;
export const KET_QUA_VIEC_TOI_DA = 1000;
export const KHO_KHAN_TOI_DA = 1000;
export const SO_BAO_CAO_TOI_DA = 50;
export const NGUOI_LAP_TOI_DA = 100;
export const SDT_TOI_DA = 20;

// ---------- Đơn vị phải báo những gì ----------

/** `tuNgay` là ngày cuối của kỳ đầu tiên phải báo ô này, null: từ đầu. */
export type ChiTieuCoKy = ChiTieu & { tuNgay: Ngay | null };

/** Các ô một đơn vị phải nhập ở kỳ kết thúc ngày `denNgay`. Đơn vị không nhập số thì không có ô nào. */
export const oCuaDonVi = (
  ds: readonly ChiTieuCoKy[],
  donVi: { nhapSo: boolean; bieuSoRieng: BieuSoRieng | null },
  denNgay: Ngay,
): ChiTieuCoKy[] =>
  donVi.nhapSo
    ? ds.filter((c) => (c.bieuSoRieng === null || c.bieuSoRieng === donVi.bieuSoRieng) && (c.tuNgay === null || c.tuNgay <= denNgay))
    : [];

/** Mỗi quý báo việc mỗi quý; riêng quý IV thêm việc mỗi năm (đặc tả mục 8). */
export const viecThuongXuyen = (viec: readonly NhiemVu[], quy: number): NhiemVu[] =>
  viec.filter((v) => v.chuKy === 'MOI_QUY' || (quy === 4 && v.chuKy === 'MOI_NAM'));

// ---------- Sáu số tự tính (18.3.3) ----------

/** Một số đầu quý, tức số cuối quý trước hoặc số liệu nền. */
export interface SoDau {
  giaTri: number | null;
  tamTinhVi: string[];
  chuaTinhDuocVi: string | null;
}
export interface SoDauQuy {
  thuHoi: SoDau;
  don: SoDau;
}

type OCoSo = Pick<OSoLieu, 'giaTri'> & { chiTieu: Pick<ChiTieu, 'ma'> };

/** Một nhóm ba số: đầu quý, cuối quý = đầu + thêm − bớt, tỷ lệ = bớt / (đầu + thêm). */
function tinhNhom(
  o: ReadonlyMap<string, number | null>,
  dau: SoDau,
  kieu: 'TIEN' | 'DEM',
  ma: readonly [MaSoTuTinh, MaSoTuTinh, MaSoTuTinh],
  [maThem, maBot]: readonly [string, string],
): SoTuTinh[] {
  const so = (tamTinhVi: string[], phan: Partial<SoTuTinh>): Omit<SoTuTinh, 'ma' | 'kieu'> => ({
    giaTri: null,
    tyLe: null,
    tamTinhVi,
    chuaTinhDuocVi: null,
    ...phan,
  });
  if (dau.giaTri === null) {
    const chua = so([], { chuaTinhDuocVi: dau.chuaTinhDuocVi ?? 'Chưa có số đầu quý.' });
    return [{ ma: ma[0], kieu, ...chua }, { ma: ma[1], kieu, ...chua }, { ma: ma[2], kieu: 'TY_LE', ...chua }];
  }
  const them = o.get(maThem) ?? null;
  const bot = o.get(maBot) ?? null;
  const tam = [...dau.tamTinhVi, ...(them === null ? [maThem] : []), ...(bot === null ? [maBot] : [])];
  const mau = dau.giaTri + (them ?? 0);
  // Mẫu số âm chỉ có khi báo cáo quý trước còn đang nháp với số chưa đúng.
  const tyLe = mau < 0 ? { chuaTinhDuocVi: 'Số đầu quý nhỏ hơn 0.' } : { tyLe: { tu: bot ?? 0, mau } };
  return [
    { ma: ma[0], kieu, ...so([...dau.tamTinhVi], { giaTri: dau.giaTri }) },
    { ma: ma[1], kieu, ...so(tam, { giaTri: mau - (bot ?? 0) }) },
    { ma: ma[2], kieu: 'TY_LE', ...so([...tam], tyLe) },
  ];
}

/** Ô chưa có số được tính là 0 và mã ô nằm trong `tamTinhVi`. */
export function tinhSoTuTinh(soLieu: readonly OCoSo[], dau: SoDauQuy): SoTuTinh[] {
  const o = new Map(soLieu.map((x) => [x.chiTieu.ma, x.giaTri]));
  return [
    ...tinhNhom(o, dau.thuHoi, 'TIEN', ['THU_HOI_DAU', 'THU_HOI_CUOI', 'TY_LE_THU_HOI'], ['S07', 'S08']),
    ...tinhNhom(o, dau.don, 'DEM', ['DON_DAU', 'DON_CUOI', 'TY_LE_DON'], ['S09', 'S11']),
  ];
}

const laySo = (ds: readonly SoTuTinh[], ma: MaSoTuTinh): SoDau => {
  const s = ds.find((x) => x.ma === ma);
  return s
    ? { giaTri: s.giaTri, tamTinhVi: s.tamTinhVi, chuaTinhDuocVi: s.chuaTinhDuocVi }
    : { giaTri: null, tamTinhVi: [], chuaTinhDuocVi: null };
};

/** Số đầu quý đã có trong `soTuTinh` máy chủ trả về: trình duyệt dùng để tính lại khi người dùng đang gõ. */
export const soDauCua = (soTuTinh: readonly SoTuTinh[]): SoDauQuy => ({
  thuHoi: laySo(soTuTinh, 'THU_HOI_DAU'),
  don: laySo(soTuTinh, 'DON_DAU'),
});

/** Số cuối quý của một báo cáo, để làm số đầu của quý sau. `tenKy`: "quý I/2027". */
export function soDauQuySau(soTuTinh: readonly SoTuTinh[], tenKy: string): SoDauQuy {
  // Mã ô của quý trước phải ghi rõ quý, nếu không người đọc tưởng là ô của quý này.
  const kemQuy = (s: SoDau): SoDau => ({
    ...s,
    tamTinhVi: s.tamTinhVi.map((ma) => (ma.includes(' ') ? ma : `${ma} của ${tenKy}`)),
  });
  return { thuHoi: kemQuy(laySo(soTuTinh, 'THU_HOI_CUOI')), don: kemQuy(laySo(soTuTinh, 'DON_CUOI')) };
}

// ---------- Số báo cáo, số điện thoại ----------

const MAU_SO_BAO_CAO = /^\d{1,6}\s*[-/]\s*(.*)$/u;

/** Có phần số ở đầu, dấu gạch rồi phần ký hiệu chứa ít nhất một chữ cái: "31-BC/ĐU". */
export function laSoBaoCaoDu(s: string): boolean {
  const m = MAU_SO_BAO_CAO.exec(s.trim());
  return m !== null && /\p{L}/u.test(m[1]!);
}

/** "031-BC/ĐU" → "31"; không bắt đầu bằng số → null. */
export function phanSoBaoCao(s: string): string | null {
  const m = /^\d{1,6}(?!\d)/.exec(s.trim());
  return m ? String(Number(m[0])) : null;
}

/** Khóa dò trùng số báo cáo trong một đơn vị: "<phần số>/<năm ký>". */
export function khoaSoBaoCao(soBaoCao: string | null, ngayKy: Ngay | null): string | null {
  const so = soBaoCao === null ? null : phanSoBaoCao(soBaoCao);
  return so === null || !laNgay(ngayKy) ? null : `${so}/${ngayKy.slice(0, 4)}`;
}

/** 9 đến 11 chữ số, cho phép +84 ở đầu; khoảng trắng, dấu chấm, gạch nối được bỏ qua. */
export const laSoDienThoai = (s: string): boolean => /^(\+84)?\d{9,11}$/.test(s.replace(/[\s.\u2010-\u2015-]/gu, ''));

// ---------- Kiểm khi lưu nháp: chỉ kiểu và độ dài (18.3.2) ----------

export interface NoiDungBaoCao {
  soLieu: { ma: string; giaTri: number | null; chuaCoSoLieu: boolean; lyDoTrong: string | null }[];
  ketQuaViec: { nhiemVuId: number; noiDung: string | null }[];
  soBaoCao: string | null;
  ngayKy: Ngay | null;
  khoKhan: string | null;
  deXuat: string | null;
  nguoiLapHoTen: string | null;
  nguoiLapSdt: string | null;
}

/** Câu báo khi giá trị một ô không nhận được; null khi nhận được. */
function loiGiaTri(o: Pick<ChiTieu, 'ma' | 'kieu'>, v: number): string | null {
  if (o.kieu === 'DEM') {
    if (!Number.isInteger(v) || v < 0) return `${o.ma}: ô đếm chỉ nhận số nguyên không âm.`;
    return laDonTon(v) ? null : `${o.ma}: số tối đa là ${hienSo(DON_TON_TOI_DA)}.`;
  }
  if (!Number.isInteger(v) || v < 0) return `${o.ma}: ô tiền chỉ nhận số không âm, tối đa 3 chữ số sau dấu phẩy.`;
  return laTienNghin(v) ? null : `${o.ma}: số tiền tối đa là ${hienTienTrieu(TIEN_NGHIN_TOI_DA)} triệu đồng.`;
}

/** `chiTieu` và `nhiemVuIds`: các ô và các việc thường xuyên của đơn vị ở kỳ này. */
export function kiemLuuBaoCao(
  vao: NoiDungBaoCao,
  chiTieu: readonly Pick<ChiTieu, 'ma' | 'kieu'>[],
  nhiemVuIds: readonly number[],
): KetQuaKiem<NoiDungBaoCao> {
  const loi: ValidationIssue[] = [];
  const gon = (path: string, s: string | null, toiDa: number, motDong = false): string | null => {
    const chu = chuanHoaDoanVan(s ?? '');
    const ket = (motDong ? chuanHoaTen(chu) : chu) || null;
    if (ket !== null && ket.length > toiDa) loi.push({ path, message: `Chỉ viết tối đa ${toiDa} ký tự.` });
    return ket;
  };

  const oTheoMa = new Map(chiTieu.map((c) => [c.ma, c]));
  const daGap = new Set<string>();
  const soLieu = vao.soLieu.map((x) => {
    const path = `soLieu.${x.ma}`;
    const o = oTheoMa.get(x.ma);
    if (!o) loi.push({ path, message: `Biểu của đơn vị ở kỳ này không có ô ${x.ma}.` });
    else if (daGap.has(x.ma)) loi.push({ path, message: `${x.ma}: ô này bị gửi hai lần.` });
    else if (x.giaTri !== null && x.chuaCoSoLieu) {
      loi.push({ path, message: `${x.ma}: đã nhập số thì bỏ chọn 'Chưa có số liệu'.` });
    } else if (x.giaTri !== null) {
      const cau = loiGiaTri(o, x.giaTri);
      if (cau) loi.push({ path, message: cau });
    }
    daGap.add(x.ma);
    return { ...x, lyDoTrong: x.chuaCoSoLieu ? gon(`${path}.lyDoTrong`, x.lyDoTrong, LY_DO_TRONG_TOI_DA) : null };
  });

  const viecDaGap = new Set<number>();
  const ketQuaViec = vao.ketQuaViec.map((k) => {
    const path = `ketQuaViec.${k.nhiemVuId}`;
    if (!nhiemVuIds.includes(k.nhiemVuId)) loi.push({ path, message: 'Có việc không thuộc báo cáo quý này của đơn vị.' });
    else if (viecDaGap.has(k.nhiemVuId)) loi.push({ path, message: 'Có việc bị gửi hai lần.' });
    viecDaGap.add(k.nhiemVuId);
    return { nhiemVuId: k.nhiemVuId, noiDung: gon(path, k.noiDung, KET_QUA_VIEC_TOI_DA) };
  });

  if (vao.ngayKy !== null && !laNgay(vao.ngayKy)) loi.push({ path: 'ngayKy', message: CAU_NGAY_SAI });
  const giaTri: NoiDungBaoCao = {
    soLieu,
    ketQuaViec,
    ngayKy: vao.ngayKy,
    soBaoCao: gon('soBaoCao', vao.soBaoCao, SO_BAO_CAO_TOI_DA, true),
    khoKhan: gon('khoKhan', vao.khoKhan, KHO_KHAN_TOI_DA),
    deXuat: gon('deXuat', vao.deXuat, KHO_KHAN_TOI_DA),
    nguoiLapHoTen: gon('nguoiLapHoTen', vao.nguoiLapHoTen, NGUOI_LAP_TOI_DA, true),
    nguoiLapSdt: gon('nguoiLapSdt', vao.nguoiLapSdt, SDT_TOI_DA, true),
  };
  return loi.length > 0 ? { loi, giaTri: null } : { loi: [], giaTri };
}

// ---------- Kiểm trước khi gửi (18.3.4) và W2, W4 (18.3.5) ----------

type OXet = Omit<OSoLieu, 'chiTieu'> & { chiTieu: Pick<ChiTieu, 'ma' | 'kieu' | 'donViTinh'> };

/** Lấy thẳng từ `BaoCaoQuy`, thay các trường người dùng đang gõ. */
export interface BaoCaoXet
  extends Pick<BaoCaoQuy, 'soTuTinh' | 'soBaoCao' | 'ngayKy' | 'nguoiLapHoTen' | 'nguoiLapSdt'> {
  ky: { tuNgay: Ngay | null; denNgay: Ngay };
  soLieu: readonly OXet[];
  coTep: boolean;
  /** Ngày gửi; chưa gửi thì là hôm nay. */
  ngayGui: Ngay;
}

/** Tăng hoặc giảm mạnh so với quý liền trước. Quý trước bằng 0 hoặc chưa có số thì không xét. */
export function laTangGiamManh(
  o: Pick<OSoLieu, 'giaTri' | 'quyTruoc'> & { chiTieu: Pick<ChiTieu, 'kieu'> },
  nguong: NguongCanhBao['tangGiam'] = NGUONG_MAC_DINH.tangGiam,
): boolean {
  const { giaTri: nay, quyTruoc: truoc } = o;
  if (nay === null || truoc === null || truoc <= 0 || nay < 0 || nay === truoc) return false;
  if (Math.max(nay, truoc) < nguongCuaO(o.chiTieu.kieu, nguong.giaTriToiThieu)) return false;
  return nay > truoc ? nay >= nguong.boiSo * truoc : truoc >= nguong.boiSo * nay;
}

/** Ký trong kỳ nhưng trước ngày cuối quý. Ký trước cả ngày đầu kỳ thì đã là lỗi C8. */
export const laKyTruocCuoiQuy = (ngayKy: Ngay | null, ky: BaoCaoXet['ky']): boolean =>
  ngayKy !== null && laNgay(ngayKy) && ngayKy < ky.denNgay && (ky.tuNgay === null || ngayKy >= ky.tuNgay);

const CAP_TRONG_DO = [
  ['S04', 'S03'],
  ['S05', 'S03'],
  ['S10', 'S09'],
] as const;

/** Mục C3 của một nhóm số tồn. */
function loiCuoiQuy(
  x: BaoCaoXet,
  ten: string,
  kieu: 'TIEN' | 'DEM',
  [maDau, maCuoi]: readonly [MaSoTuTinh, MaSoTuTinh],
  [maThem, maBot]: readonly [string, string],
): MucKiemTra[] {
  const cuoi = x.soTuTinh.find((s) => s.ma === maCuoi)?.giaTri ?? null;
  const dau = x.soTuTinh.find((s) => s.ma === maDau)?.giaTri ?? null;
  if (cuoi === null || dau === null || cuoi >= 0) return [];
  const so = (n: number): string => (n < 0 ? '\u2212' : '') + (kieu === 'TIEN' ? hienTienTrieu(Math.abs(n)) : hienSo(Math.abs(n)));
  const o = (ma: string): string => `${ma} ${so(x.soLieu.find((s) => s.chiTieu.ma === ma)?.giaTri ?? 0)}`;
  const duoi = kieu === 'TIEN' ? ' triệu đồng' : '';
  return [
    { ma: 'C3', o: maBot, thongBao: `${ten} nhỏ hơn 0: đầu quý ${so(dau)} + ${o(maThem)} \u2212 ${o(maBot)} = ${so(cuoi)}${duoi}.` },
  ];
}

/** Các điều chặn C1 đến C6, C8 và cảnh báo W2, W4. Đơn vị không nhập số thì `soLieu` rỗng và chỉ còn C5, C6, C8, W4. */
export function kiemTraBaoCao(x: BaoCaoXet, nguong: NguongCanhBao = NGUONG_MAC_DINH): KetQuaKiemTra {
  const loi: MucKiemTra[] = [];
  const canhBao: MucKiemTra[] = [];
  const them = (ma: MucKiemTra['ma'], o: string, thongBao: string): void => void loi.push({ ma, o, thongBao });

  const dung = new Map<string, OXet & { giaTri: number }>();
  for (const s of x.soLieu) {
    const { ma } = s.chiTieu;
    if (s.giaTri === null) {
      // Chuẩn hóa như lúc lưu: lý do chỉ gồm khoảng trắng là chưa ghi.
      if (s.chuaCoSoLieu && chuanHoaDoanVan(s.lyDoTrong ?? '')) continue;
      const cau = s.chuaCoSoLieu
        ? `${ma} đang chọn 'Chưa có số liệu' nhưng chưa ghi lý do.`
        : `${ma} đang để trống. Nhập số (kể cả 0) hoặc chọn 'Chưa có số liệu' và ghi lý do.`;
      them('C4', ma, cau);
      continue;
    }
    const cau = loiGiaTri(s.chiTieu, s.giaTri);
    if (cau) them('C1', ma, cau);
    else dung.set(ma, { ...s, giaTri: s.giaTri });
  }
  for (const [trong, tong] of CAP_TRONG_DO) {
    const [a, b] = [dung.get(trong), dung.get(tong)];
    if (a && b && a.giaTri > b.giaTri) {
      const cau = `${trong} (${hienGiaTri(a.giaTri, a.chiTieu)}) lớn hơn ${tong} (${hienGiaTri(b.giaTri, b.chiTieu)}).`;
      them('C2', trong, cau);
    }
  }
  loi.push(
    ...loiCuoiQuy(x, 'Còn phải thu hồi cuối quý', 'TIEN', ['THU_HOI_DAU', 'THU_HOI_CUOI'], ['S07', 'S08']),
    ...loiCuoiQuy(x, 'Đơn tồn cuối quý', 'DEM', ['DON_DAU', 'DON_CUOI'], ['S09', 'S11']),
  );

  if (!x.coTep) them('C5', 'tep', 'Chưa có tệp báo cáo đã ký số (PDF).');
  if (!x.nguoiLapHoTen?.trim()) them('C5', 'nguoiLapHoTen', 'Chưa ghi họ tên người lập.');
  if (!x.nguoiLapSdt?.trim()) them('C5', 'nguoiLapSdt', 'Chưa ghi số điện thoại người lập.');
  else if (!laSoDienThoai(x.nguoiLapSdt)) {
    them('C5', 'nguoiLapSdt', 'Số điện thoại người lập chưa đúng: cần từ 9 đến 11 chữ số.');
  }

  if (!x.soBaoCao?.trim()) them('C6', 'soBaoCao', 'Chưa ghi số báo cáo.');
  else if (!laSoBaoCaoDu(x.soBaoCao)) them('C6', 'soBaoCao', 'Số báo cáo phải ghi đủ ký hiệu, ví dụ "31-BC/ĐU".');

  if (!x.ngayKy) them('C6', 'ngayKy', 'Chưa ghi ngày ký báo cáo.');
  else if (!laNgay(x.ngayKy)) them('C6', 'ngayKy', CAU_NGAY_SAI);
  else if (x.ky.tuNgay !== null && x.ngayKy < x.ky.tuNgay) {
    them('C8', 'ngayKy', `Ngày ký ${hienNgay(x.ngayKy)} trước ngày đầu kỳ ${hienNgay(x.ky.tuNgay)}.`);
  } else if (x.ngayKy > x.ngayGui) {
    them('C8', 'ngayKy', `Ngày ký ${hienNgay(x.ngayKy)} sau ngày gửi ${hienNgay(x.ngayGui)}.`);
  }

  for (const [ma, s] of dung) {
    if (!laTangGiamManh(s, nguong.tangGiam)) continue;
    const truoc = s.quyTruoc!;
    const chieu = s.giaTri > truoc ? 'tăng' : 'giảm';
    canhBao.push({
      ma: 'W2',
      o: ma,
      thongBao: `${ma} ${chieu} mạnh so với quý trước: từ ${hienGiaTri(truoc, s.chiTieu)} thành ${hienGiaTri(s.giaTri, s.chiTieu)}. Kiểm tra lại số này.`,
    });
  }
  if (laKyTruocCuoiQuy(x.ngayKy, x.ky)) {
    canhBao.push({ ma: 'W4', o: 'ngayKy', thongBao: 'Báo cáo ký trước ngày cuối quý: số liệu có thể chưa đủ cả quý.' });
  }
  return { loi, canhBao };
}
