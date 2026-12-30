// Quy tắc của danh mục nhiệm vụ, biểu số liệu, ngưỡng cảnh báo và sửa đơn vị (ARCHITECTURE.md mục 21.2 đến 21.6).
// Hàm thuần: máy chủ dùng để quyết định, trình duyệt dùng để báo trước.
import type { NguongCanhBao } from './canh-bao';
import { TEN_DON_VI_TOI_DA, chuanHoaDoanVan, chuanHoaTen, khoaTen } from './chuan-hoa';
import type { ValidationIssue } from './errors';
import type { BieuSoRieng, ChiTieu, ChuKy, KieuChiTieu, KyBaoCao, LoaiDonVi, Ngay, NhiemVu } from './kieu';
import { theoThuTuKy } from './ky';
import { CAU_NGAY_SAI, laNgay } from './ngay';
import { hienSo } from './so';
import type { KetQuaKiem } from './viec';

// ---------- Áp dụng cho kỳ nào (21.2) ----------

export interface HieuLuc {
  /** Ngày cuối của kỳ đầu tiên áp dụng; null: từ đầu. */
  tuNgay: Ngay | null;
  /** Ngày bị ẩn theo giờ Việt Nam; null: không ẩn. */
  anTuNgay: Ngay | null;
}
export type NhiemVuCoKy = NhiemVu & HieuLuc;
export type ChiTieuCoKy = ChiTieu & HieuLuc;

/** Kỳ kết thúc ngày `denNgay` có dùng ô này, việc lặp lại này không. Nơi duy nhất quyết định điều đó. */
export const apDungChoKy = (x: HieuLuc, denNgay: Ngay): boolean =>
  (x.tuNgay === null || x.tuNgay <= denNgay) && (x.anTuNgay === null || denNgay < x.anTuNgay);

/** Phần gửi ra API: hai mốc hiệu lực chỉ dùng trong máy chủ. */
export const boHieuLuc = <T extends HieuLuc>({ tuNgay: _tu, anTuNgay: _an, ...x }: T): Omit<T, keyof HieuLuc> => x;

// ---------- Tám ô hệ thống ----------

/** Số cuối quý = đầu quý + `them` − `bot`. */
export const O_THU_HOI = { them: 'S07', bot: 'S08' } as const;
export const O_DON = { them: 'S09', bot: 'S11' } as const;
/** Ô trước là một phần của ô sau nên không được lớn hơn. */
export const CAP_TRONG_DO = [
  ['S04', 'S03'],
  ['S05', 'S03'],
  ['S10', 'S09'],
] as const;
export const CAC_O_HE_THONG: readonly string[] = [
  ...new Set<string>([...CAP_TRONG_DO.flat(), ...Object.values(O_THU_HOI), ...Object.values(O_DON)]),
].sort();
export const laOHeThong = (ma: string): boolean => CAC_O_HE_THONG.includes(ma);
export const CAU_O_HE_THONG = 'Ô này dùng trong công thức và quy tắc kiểm tra nên không ẩn được và không đổi được mã, kiểu, biểu.';

// ---------- Mã và cách viết thời hạn ----------

const TEN_CHU_KY: Readonly<Record<Exclude<ChuKy, 'KHONG'>, string>> = { MOI_QUY: 'mỗi quý', MOI_NAM: 'mỗi năm' };
const hoaDau = (s: string): string => s.replace(/^./u, (c) => c.toUpperCase());

/** "30/9/2026, sau đó mỗi quý", "Mỗi quý", "31/12/2026": đúng cách viết của danh mục gốc. */
export function ghepThoiHan(hanNgay: Ngay | null, chuKy: ChuKy): string {
  const lap = chuKy === 'KHONG' ? null : TEN_CHU_KY[chuKy];
  if (hanNgay === null) return lap === null ? '' : hoaDau(lap);
  const [nam, thang, ngay] = hanNgay.split('-').map(Number);
  return `${ngay}/${thang}/${nam}${lap === null ? '' : `, sau đó ${lap}`}`;
}

/** Số kế tiếp trong nhóm. `cacMa` phải gồm cả việc đã ẩn, để không bao giờ dùng lại số. */
export function maViecKeTiep(maNhom: string, cacMa: readonly string[]): string {
  const dau = `${maNhom}-`;
  const so = cacMa.flatMap((m) => (m.startsWith(dau) && /^\d+$/.test(m.slice(dau.length)) ? [Number(m.slice(dau.length))] : []));
  return dau + String(Math.max(0, ...so) + 1).padStart(2, '0');
}

export const MAU_MA_O = /^[A-Z]{1,3}[0-9]{1,2}$/;
const DAU_MA_O: Readonly<Record<'CHUNG' | BieuSoRieng, string>> = { CHUNG: 'S', CONG_AN: 'CA', VIEN_KIEM_SAT: 'KS', TOA_AN: 'TA' };

/** Mã gợi ý cho ô mới: "S13", "CA3". Null khi biểu đã dùng hết hai chữ số. */
export function maOKeTiep(bieuSoRieng: BieuSoRieng | null, cacMa: readonly string[]): string | null {
  const dau = DAU_MA_O[bieuSoRieng ?? 'CHUNG'];
  const so = cacMa.flatMap((m) => (m.startsWith(dau) && /^\d{1,2}$/.test(m.slice(dau.length)) ? [Number(m.slice(dau.length))] : []));
  const ke = Math.max(0, ...so) + 1;
  if (ke > 99) return null;
  return dau + (bieuSoRieng === null ? String(ke).padStart(2, '0') : String(ke));
}

// ---------- Kỳ bắt đầu ----------

/** Các kỳ quý chọn được làm kỳ bắt đầu, cũ trước mới sau: chưa khóa, và sau nó không có kỳ nào đã khóa. */
export function kyBatDauDuoc<K extends Pick<KyBaoCao, 'loai' | 'denNgay' | 'trangThai'>>(cacKy: readonly K[]): K[] {
  const quy = cacKy.filter((k) => k.loai === 'QUY').sort(theoThuTuKy);
  return quy.slice(quy.findLastIndex((k) => k.trangThai === 'DA_KHOA') + 1);
}
/** Việc lặp lại: kỳ đang mở mới nhất, không có thì kỳ chưa mở gần nhất. */
export const kyBatDauCuaViec = <K extends Pick<KyBaoCao, 'loai' | 'denNgay' | 'trangThai'>>(cacKy: readonly K[]): K | null => {
  const ds = kyBatDauDuoc(cacKy);
  return ds.filter((k) => k.trangThai === 'DANG_MO').at(-1) ?? ds[0] ?? null;
};
export const CAU_KY_KHONG_CHON_DUOC = 'Không chọn được kỳ này: kỳ đã khóa, hoặc sau kỳ này có kỳ đã khóa.';
export const CAU_CHUA_CO_KY = 'Chưa có kỳ báo cáo nào chọn được. Tạo kỳ báo cáo mới rồi làm lại.';

// ---------- Kiểm nội dung ----------

export const NOI_DUNG_VIEC_TOI_DA = 1000;
export const TEN_RUT_GON_TOI_DA = 60;
export const CAN_NOP_TOI_DA = 300;
export const TEN_O_TOI_DA = 200;
export const DON_VI_TINH_TOI_DA = 30;
export const CAN_CU_TOI_DA = 300;
export const AI_BAO_TOI_DA = 100;
/** Số của ô tiền luôn lưu theo nghìn đồng và hiện theo triệu đồng, nên tên đơn vị tính không được khác đi. */
export const DON_VI_TINH_TIEN = 'Triệu đồng';

export interface NoiDungNhiemVu {
  noiDung: string;
  tenRutGon: string | null;
  hanNgay: Ngay | null;
  chuKy: ChuKy;
  canNop: string;
  batBuocBanPdf: boolean;
  chiDanhDauMat: boolean;
}
export interface NoiDungChiTieu {
  ma: string;
  ten: string;
  donViTinh: string;
  kieu: KieuChiTieu;
  bieuSoRieng: BieuSoRieng | null;
  canCu: string;
  aiBao: string | null;
}

/** Một dòng chữ: bỏ ký tự điều khiển, ký tự vô hình, gộp khoảng trắng và xuống dòng. */
const motDong = (s: string | null | undefined): string => chuanHoaTen(chuanHoaDoanVan(s ?? ''));

function taoKiem() {
  const loi: ValidationIssue[] = [];
  const them = (path: string, message: string): void => void loi.push({ path, message });
  return {
    them,
    chu(path: string, s: string | null | undefined, toiDa: number, cauThieu: string | null): string {
      const gon = motDong(s);
      if (gon === '') {
        if (cauThieu !== null) them(path, cauThieu);
      } else if (gon.length > toiDa) them(path, `Chỉ viết tối đa ${hienSo(toiDa)} ký tự.`);
      return gon;
    },
    ket: <T>(giaTri: T): KetQuaKiem<T> => (loi.length > 0 ? { loi, giaTri: null } : { loi: [], giaTri }),
  };
}

export function kiemNhiemVu(vao: NoiDungNhiemVu, laViecChung: boolean): KetQuaKiem<NoiDungNhiemVu> {
  const k = taoKiem();
  const noiDung = k.chu('noiDung', vao.noiDung, NOI_DUNG_VIEC_TOI_DA, 'Ghi nội dung nhiệm vụ.');
  const tenRutGon = k.chu('tenRutGon', vao.tenRutGon, TEN_RUT_GON_TOI_DA, laViecChung ? 'Việc chung phải có tên rút gọn để hiện ở trang Tổng quan.' : null);
  const canNop = k.chu('canNop', vao.canNop, CAN_NOP_TOI_DA, 'Ghi đơn vị cần nộp gì.');
  if (vao.hanNgay !== null && !laNgay(vao.hanNgay)) k.them('hanNgay', CAU_NGAY_SAI);
  if (vao.hanNgay === null && vao.chuKy === 'KHONG') k.them('hanNgay', 'Phải có thời hạn, hoặc chọn lặp lại mỗi quý, mỗi năm.');
  if (vao.batBuocBanPdf && vao.chiDanhDauMat) {
    k.them('chiDanhDauMat', 'Chỉ chọn một: phải có bản PDF, hoặc chỉ đánh dấu gửi theo đường văn bản mật.');
  }
  return k.ket({ ...vao, noiDung, tenRutGon: tenRutGon || null, canNop });
}

export function kiemChiTieu(vao: NoiDungChiTieu): KetQuaKiem<NoiDungChiTieu> {
  const k = taoKiem();
  const ma = motDong(vao.ma).toUpperCase();
  if (!MAU_MA_O.test(ma)) k.them('ma', 'Mã ô gồm 1 đến 3 chữ cái in hoa không dấu rồi 1 hoặc 2 chữ số, ví dụ S13.');
  const ten = k.chu('ten', vao.ten, TEN_O_TOI_DA, 'Ghi tên ô số liệu.');
  const donViTinh = k.chu('donViTinh', vao.donViTinh, DON_VI_TINH_TOI_DA, 'Ghi đơn vị tính.');
  if (vao.kieu === 'TIEN' && donViTinh !== '' && khoaTen(donViTinh) !== khoaTen(DON_VI_TINH_TIEN)) {
    k.them('donViTinh', 'Ô tiền luôn nhập và hiện theo triệu đồng: ghi "Triệu đồng".');
  }
  const canCu = k.chu('canCu', vao.canCu, CAN_CU_TOI_DA, 'Ghi căn cứ.');
  const aiBao = k.chu('aiBao', vao.aiBao, AI_BAO_TOI_DA, null);
  return k.ket({ ...vao, ma, ten, donViTinh: vao.kieu === 'TIEN' ? DON_VI_TINH_TIEN : donViTinh, canCu, aiBao: aiBao || null });
}

/** Câu báo khi chưa gõ đúng chuỗi xác nhận; null khi đúng. Không phân biệt hoa thường. */
export const loiXacNhan = (goVao: string | null | undefined, can: string): string | null =>
  khoaTen(goVao ?? '') === khoaTen(can) ? null : `Gõ lại "${can}" để xác nhận.`;

// ---------- Câu báo ảnh hưởng ----------

export const cauSoDonViCoViec = (n: number): string => `Việc này sẽ hiện ở ${hienSo(n)} đơn vị.`;
export const cauQuaHanNgay = (n: number): string => `Thời hạn đã qua: ${hienSo(n)} đơn vị sẽ thấy việc này quá hạn ngay.`;
export const cauDaKhai = (n: number): string =>
  `${hienSo(n)} đơn vị đã khai việc này. Tình trạng đúng hạn, quá hạn sẽ tính lại; nội dung đơn vị đã khai giữ nguyên.`;
export const cauDaGuiKyNay = (n: number): string =>
  `${hienSo(n)} đơn vị đã gửi báo cáo kỳ này. Ô mới ở các báo cáo đó là 'chưa có số liệu'; muốn có số thì Phòng 2 trả lại để đơn vị bổ sung.`;

// ---------- Ngưỡng cảnh báo (21.5) ----------

export const GIOI_HAN_NGUONG = {
  cao: {
    boiSo: { tu: 2, den: 100 },
    tyTrong: { tu: 0.1, den: 1 },
    soDonViToiThieu: { tu: 3, den: 50 },
    giaTriToiThieu: { tu: 1, den: 1000 },
  },
  tangGiam: { boiSo: { tu: 2, den: 100 }, giaTriToiThieu: { tu: 1, den: 1000 } },
} as const;

/** `tyTrong` là tỷ lệ 0 đến 1; trang nhập theo phần trăm nguyên. Các ngưỡng khác là số nguyên. */
export function kiemNguong(vao: NguongCanhBao): KetQuaKiem<NguongCanhBao> {
  const k = taoKiem();
  const nguyen = (path: string, v: number, { tu, den }: { tu: number; den: number }): number => {
    if (!Number.isInteger(v) || v < tu || v > den) k.them(path, `Nhập số nguyên từ ${hienSo(tu)} đến ${hienSo(den)}.`);
    return v;
  };
  const { cao, tangGiam } = GIOI_HAN_NGUONG;
  // 0,29 × 100 không ra đúng 29 trong số thực của máy, nên làm tròn rồi so.
  const phanTram = Math.round(vao.cao.tyTrong * 100);
  if (!(phanTram >= cao.tyTrong.tu * 100 && phanTram <= cao.tyTrong.den * 100) || Math.abs(vao.cao.tyTrong * 100 - phanTram) > 1e-6) {
    k.them('cao.tyTrong', 'Nhập số nguyên từ 10 đến 100 phần trăm.');
  }
  return k.ket({
    cao: {
      boiSo: nguyen('cao.boiSo', vao.cao.boiSo, cao.boiSo),
      tyTrong: phanTram / 100,
      soDonViToiThieu: nguyen('cao.soDonViToiThieu', vao.cao.soDonViToiThieu, cao.soDonViToiThieu),
      giaTriToiThieu: nguyen('cao.giaTriToiThieu', vao.cao.giaTriToiThieu, cao.giaTriToiThieu),
    },
    tangGiam: {
      boiSo: nguyen('tangGiam.boiSo', vao.tangGiam.boiSo, tangGiam.boiSo),
      giaTriToiThieu: nguyen('tangGiam.giaTriToiThieu', vao.tangGiam.giaTriToiThieu, tangGiam.giaTriToiThieu),
    },
  });
}

export const cungNguong = (a: NguongCanhBao, b: NguongCanhBao): boolean =>
  a.cao.boiSo === b.cao.boiSo &&
  a.cao.tyTrong === b.cao.tyTrong &&
  a.cao.soDonViToiThieu === b.cao.soDonViToiThieu &&
  a.cao.giaTriToiThieu === b.cao.giaTriToiThieu &&
  a.tangGiam.boiSo === b.tangGiam.boiSo &&
  a.tangGiam.giaTriToiThieu === b.tangGiam.giaTriToiThieu;

// ---------- Sửa đơn vị (21.6) ----------

export interface NoiDungDonVi {
  ten: string;
  loai: LoaiDonVi;
  mucViecRieng: string[];
  bieuSoRieng: BieuSoRieng | null;
}

export const CAU_DOI_LOAI =
  'Số liệu của đơn vị ở mọi kỳ, kể cả kỳ đã khóa, sẽ chuyển sang loại mới trong các bảng tổng hợp. Tổng toàn tỉnh không đổi.';
export const CAU_KHONG_DOI_DUOC_PHAN_NAY =
  'Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được phần này. Cần đổi thì báo người hỗ trợ.';

/** Cùng quy tắc với tệp danh sách đơn vị. `cacMuc`: mục của các nhóm việc riêng trong danh mục. */
export function kiemDonVi(vao: NoiDungDonVi, cacMuc: readonly string[]): KetQuaKiem<NoiDungDonVi> {
  const k = taoKiem();
  const ten = motDong(vao.ten);
  if (ten === '') k.them('ten', 'Ghi tên đơn vị.');
  else if ([...ten].length > TEN_DON_VI_TOI_DA) k.them('ten', `Tên đơn vị dài hơn ${TEN_DON_VI_TOI_DA} ký tự.`);
  const mucViecRieng = [...new Set(vao.mucViecRieng)];
  const laRieng = vao.loai === 'CO_QUAN_RIENG';
  if (mucViecRieng.some((m) => !cacMuc.includes(m))) k.them('mucViecRieng', 'Có mục việc riêng không thuộc danh mục.');
  else if (laRieng && mucViecRieng.length === 0) k.them('mucViecRieng', 'Cơ quan có việc riêng phải chọn ít nhất một mục việc riêng.');
  else if (!laRieng && mucViecRieng.length > 0) k.them('mucViecRieng', 'Chỉ loại "Cơ quan có việc riêng" mới có mục việc riêng.');
  if (!laRieng && vao.bieuSoRieng !== null) k.them('bieuSoRieng', 'Chỉ loại "Cơ quan có việc riêng" mới có biểu số riêng.');
  return k.ket({ ten, loai: vao.loai, mucViecRieng, bieuSoRieng: vao.bieuSoRieng });
}
