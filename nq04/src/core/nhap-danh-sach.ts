// Kiểm danh sách đơn vị nhập từ Excel (ARCHITECTURE.md mục 6.5). Hàm thuần: không đọc tệp, không CSDL.
import {
  CAU_TEN_DANG_NHAP_KHONG_HOP_LE,
  TEN_DANG_NHAP_TOI_DA,
  TEN_DON_VI_TOI_DA,
  chuanHoaTen,
  chuanHoaTenDangNhap,
  khoaTen,
  laTenDangNhapHopLe,
  taoTenDangNhapTuTen,
} from './chuan-hoa';
import type { BieuSoRieng, DongXemTruoc, LoaiDonVi, XemTruoc } from './kieu';
import { TEN_BIEU_SO_RIENG, TEN_LOAI_DON_VI } from './nhan';

/** Khóa của từng cột và tên cột trong tệp. Cả sáu cột đều bắt buộc có. */
export const COT_DANH_SACH = {
  tenDonVi: 'Tên đơn vị',
  loaiDonVi: 'Loại đơn vị',
  tenDangNhap: 'Tên đăng nhập',
  mucViecRieng: 'Mục việc riêng',
  bieuSoRieng: 'Biểu số riêng',
  capTaiKhoan: 'Cấp tài khoản',
} as const;
export type KhoaCot = keyof typeof COT_DANH_SACH;
export const CAC_COT = Object.keys(COT_DANH_SACH) as KhoaCot[];

/** Một dòng đã đọc từ tệp: chữ gốc đã chuẩn hóa khoảng trắng, ô trống là null. */
export type DongTho = { soDong: number } & Record<KhoaCot, string | null>;

/** Những gì đang có trong hệ thống, chụp tại thời điểm kiểm. */
export interface AnhChupHeThong {
  donVi: {
    ten: string;
    loai: LoaiDonVi;
    mucViecRieng: string[];
    bieuSoRieng: BieuSoRieng | null;
    tenDangNhap: string | null;
  }[];
  /** Mọi tên đăng nhập, kể cả tài khoản của Ban. */
  tenDangNhap: string[];
}

export type MaLoiDong =
  | 'THIEU_TEN'
  | 'TRUNG_TEN_DANG_NHAP'
  | 'SAI_LOAI_DON_VI'
  | 'TEN_DANG_NHAP_KHONG_HOP_LE'
  | 'TRUNG_TEN_DON_VI'
  | 'TEN_QUA_DAI'
  | 'SAI_MUC_VIEC_RIENG'
  | 'SAI_BIEU_SO_RIENG';

/** Dữ liệu đã hiểu nghĩa của một dòng SE_TAO, sẵn sàng ghi CSDL. */
export interface DonViSeTao {
  soDong: number;
  ten: string;
  loai: LoaiDonVi;
  mucViecRieng: string[];
  bieuSoRieng: BieuSoRieng | null;
  tenDangNhap: string;
}

export interface KetQuaKiemTra {
  dong: DongXemTruoc[];
  dem: XemTruoc['dem'];
  seTao: DonViSeTao[];
}

export const GHI_CHU_KHAC_THONG_TIN = 'Khác thông tin đang lưu, hệ thống không tự sửa';

/** So chữ ở các cột có giá trị cố định; cùng cách so với tên đơn vị, và bỏ qua khoảng trắng quanh dấu phẩy. */
function khoaSoChu(s: string): string {
  return khoaTen(s).replace(/\s*,\s*/g, ', ');
}

export const laCoCap = (capTaiKhoan: string | null): boolean => capTaiKhoan !== null && khoaSoChu(capTaiKhoan) === 'có';

function traNhan<T extends string>(nhan: Readonly<Record<T, string>>): (s: string) => T | null {
  const bang = new Map((Object.keys(nhan) as T[]).map((ma) => [khoaSoChu(nhan[ma]), ma]));
  return (s) => bang.get(khoaSoChu(s)) ?? null;
}
const traLoaiDonVi = traNhan(TEN_LOAI_DON_VI);
const traBieuSoRieng = traNhan(TEN_BIEU_SO_RIENG);

/** "IV.7 và IV.1" → ["IV.7", "IV.1"]; null khi có phần không phải IV.1 đến IV.13. */
export function tachMucViecRieng(s: string): string[] | null {
  const ket = new Set<string>();
  for (const phan of chuanHoaTen(s).split(/\s+và\s+|\s*[,;]\s*/iu)) {
    const m = /^IV\s?\.\s?([1-9]|1[0-3])$/i.exec(phan);
    if (!m) return null;
    ket.add(`IV.${m[1]}`);
  }
  return [...ket];
}

const cungTap = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((x) => b.includes(x));

/** Gom số dòng theo khóa để nêu đúng dòng nào trùng với dòng nào. */
function gomDong(dong: readonly DongTho[], khoa: (d: DongTho) => string | null): Map<string, number[]> {
  const m = new Map<string, number[]>();
  for (const d of dong) {
    const k = khoa(d);
    if (k === null) continue;
    const ds = m.get(k);
    if (ds) ds.push(d.soDong);
    else m.set(k, [d.soDong]);
  }
  return m;
}

function cauDongKhac(ds: readonly number[] | undefined, soDong: number): string | null {
  const khac = (ds ?? []).filter((n) => n !== soDong);
  if (khac.length === 0) return null;
  // Nhiều dòng trùng thì nêu vài dòng đầu, tránh câu dài và tránh kết quả phình theo bình phương.
  const duoi = khac.length > 5 ? ` và ${khac.length - 5} dòng khác` : '';
  return khac.slice(0, 5).join(', ') + duoi;
}

export function kiemTraDanhSach(dongTho: readonly DongTho[], heThong: AnhChupHeThong): KetQuaKiemTra {
  const donViTheoTen = new Map(heThong.donVi.map((d) => [khoaTen(d.ten), d]));
  const tenDangNhapHeThong = new Set(heThong.tenDangNhap.map(chuanHoaTenDangNhap));

  const tenGhiSan = (d: DongTho): string | null => {
    const s = d.tenDangNhap === null ? '' : chuanHoaTenDangNhap(d.tenDangNhap);
    return s === '' ? null : s;
  };
  const tenCuaDong = (d: DongTho): string | null => {
    const s = d.tenDonVi === null ? '' : khoaTen(d.tenDonVi);
    return s === '' ? null : s;
  };
  const dongTheoTenDangNhap = gomDong(dongTho, tenGhiSan);
  const dongTheoTen = gomDong(dongTho, tenCuaDong);

  // Tên tự tạo phải tránh mọi tên ghi sẵn trong tệp, kể cả ở dòng đứng sau.
  const daDung = new Set([...tenDangNhapHeThong, ...dongTheoTenDangNhap.keys()]);
  const seTao: DonViSeTao[] = [];

  // Duyệt một lượt theo thứ tự dòng là đủ: tên ghi sẵn đã nằm hết trong `daDung` từ trước.
  const dong = dongTho.map((d): DongXemTruoc => {
    const ghiSan = tenGhiSan(d);
    const ra: DongXemTruoc = { ...d, tenDangNhap: ghiSan, tenDangNhapTuTao: false, trangThai: 'LOI', loi: [], ghiChu: [] };
    const them = (ma: MaLoiDong, thongBao: string): void => void ra.loi.push({ ma, thongBao });

    if (!laCoCap(d.capTaiKhoan)) {
      ra.trangThai = 'KHONG_CAP';
      return ra;
    }

    const khoa = tenCuaDong(d);
    const ten = khoa === null ? null : chuanHoaTen(d.tenDonVi as string);
    const loai = d.loaiDonVi === null ? null : traLoaiDonVi(d.loaiDonVi);
    const muc = d.mucViecRieng === null ? [] : tachMucViecRieng(d.mucViecRieng);
    const bieuSo = d.bieuSoRieng === null ? null : traBieuSoRieng(d.bieuSoRieng);

    const dangCo = khoa === null ? undefined : donViTheoTen.get(khoa);
    if (dangCo && dangCo.tenDangNhap !== null && (ghiSan === null || ghiSan === dangCo.tenDangNhap)) {
      ra.trangThai = 'DA_CO';
      ra.tenDangNhap = dangCo.tenDangNhap;
      const giong =
        loai === dangCo.loai &&
        muc !== null &&
        cungTap(muc, dangCo.mucViecRieng) &&
        (d.bieuSoRieng === null) === (dangCo.bieuSoRieng === null) &&
        bieuSo === dangCo.bieuSoRieng;
      if (!giong) ra.ghiChu.push(GHI_CHU_KHAC_THONG_TIN);
      return ra;
    }

    // Tên đơn vị
    if (ten === null || khoa === null) {
      them('THIEU_TEN', 'Thiếu tên đơn vị.');
    } else {
      if ([...ten].length > TEN_DON_VI_TOI_DA) them('TEN_QUA_DAI', `Tên đơn vị dài hơn ${TEN_DON_VI_TOI_DA} ký tự.`);
      const dongKhac = cauDongKhac(dongTheoTen.get(khoa), d.soDong);
      if (dongKhac) them('TRUNG_TEN_DON_VI', `Tên đơn vị trùng với dòng ${dongKhac} trong tệp.`);
      if (dangCo) {
        them(
          'TRUNG_TEN_DON_VI',
          dangCo.tenDangNhap === null
            ? 'Đơn vị này đã có trong hệ thống nhưng chưa có tài khoản.'
            : `Đơn vị này đã có trong hệ thống với tên đăng nhập khác (${dangCo.tenDangNhap}).`,
        );
      }
    }

    // Loại đơn vị
    if (loai === null) {
      them(
        'SAI_LOAI_DON_VI',
        d.loaiDonVi === null
          ? 'Thiếu loại đơn vị.'
          : 'Loại đơn vị phải là một trong: "Xã, phường", "Sở, ngành", "Cơ quan có việc riêng".',
      );
    }

    // Tên đăng nhập
    if (ghiSan !== null) {
      if (!laTenDangNhapHopLe(ghiSan)) {
        them('TEN_DANG_NHAP_KHONG_HOP_LE', CAU_TEN_DANG_NHAP_KHONG_HOP_LE);
      } else {
        const dongKhac = cauDongKhac(dongTheoTenDangNhap.get(ghiSan), d.soDong);
        if (dongKhac) them('TRUNG_TEN_DANG_NHAP', `Tên đăng nhập trùng với dòng ${dongKhac} trong tệp.`);
        if (tenDangNhapHeThong.has(ghiSan)) {
          them('TRUNG_TEN_DANG_NHAP', 'Tên đăng nhập đã thuộc về một tài khoản khác trong hệ thống.');
        }
      }
    } else if (ten !== null) {
      const goc = taoTenDangNhapTuTen(ten);
      if (goc === null) {
        them('TEN_DANG_NHAP_KHONG_HOP_LE', 'Không tự tạo được tên đăng nhập từ tên đơn vị này. Ghi tên đăng nhập vào tệp.');
      } else {
        let thu = goc;
        for (let n = 2; daDung.has(thu); n++) {
          const duoi = String(n);
          thu = goc.slice(0, TEN_DANG_NHAP_TOI_DA - duoi.length) + duoi;
        }
        daDung.add(thu);
        ra.tenDangNhap = thu;
        ra.tenDangNhapTuTao = true;
      }
    }

    // Mục việc riêng, biểu số riêng. Loại đã sai thì không xét điều kiện theo loại, tránh báo lỗi dây chuyền.
    if (muc === null) {
      them('SAI_MUC_VIEC_RIENG', 'Mục việc riêng phải là các mục từ IV.1 đến IV.13, ngăn nhau bằng "và", dấu phẩy hoặc dấu chấm phẩy.');
    } else if (loai === 'CO_QUAN_RIENG' && muc.length === 0) {
      them('SAI_MUC_VIEC_RIENG', 'Cơ quan có việc riêng phải ghi mục việc riêng.');
    } else if (loai !== null && loai !== 'CO_QUAN_RIENG' && muc.length > 0) {
      them('SAI_MUC_VIEC_RIENG', 'Chỉ loại "Cơ quan có việc riêng" mới được ghi mục việc riêng.');
    }
    if (d.bieuSoRieng !== null) {
      if (bieuSo === null) {
        them('SAI_BIEU_SO_RIENG', 'Biểu số riêng phải là một trong: "Công an", "Viện Kiểm sát", "Tòa án", hoặc để trống.');
      } else if (loai !== null && loai !== 'CO_QUAN_RIENG') {
        them('SAI_BIEU_SO_RIENG', 'Chỉ loại "Cơ quan có việc riêng" mới được ghi biểu số riêng.');
      }
    }

    if (ra.loi.length === 0 && ten !== null && loai !== null && muc !== null && ra.tenDangNhap !== null) {
      ra.trangThai = 'SE_TAO';
      seTao.push({ soDong: d.soDong, ten, loai, mucViecRieng: muc, bieuSoRieng: bieuSo, tenDangNhap: ra.tenDangNhap });
    }
    return ra;
  });

  const dem = { tongDong: dong.length, seTao: 0, daCo: 0, khongCap: 0, loi: 0 };
  for (const d of dong) {
    if (d.trangThai === 'SE_TAO') dem.seTao++;
    else if (d.trangThai === 'DA_CO') dem.daCo++;
    else if (d.trangThai === 'KHONG_CAP') dem.khongCap++;
    else dem.loi++;
  }
  return { dong, dem, seTao };
}
