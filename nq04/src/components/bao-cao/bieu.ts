/* Chuyển giữa dữ liệu máy chủ và chữ trong biểu báo cáo quý (ARCHITECTURE.md mục 18.3, 18.5). Không gọi API. */
import type { MucTuTinh } from '@/components/ui';
import { kiemLuuBaoCao } from '@/core/bao-cao';
import type { NoiDungBaoCao } from '@/core/bao-cao';
import type { BaoCaoQuy, KieuChiTieu, MaSoTuTinh, Ngay, SoTuTinh } from '@/core/kieu';
import { CAU_NGAY_SAI, docNgay, hienNgay } from '@/core/ngay';
import { docSoDem, docTienTrieu, hienSo, hienTienTrieu } from '@/core/so';

export interface OGo {
  giaTri: string;
  chua: boolean;
  lyDo: string;
}

/** Toàn bộ nội dung biểu đúng như người dùng đang gõ; cũng là nội dung của bản nháp tự lưu. */
export interface Bieu {
  so: Record<string, OGo>;
  viec: Record<string, string>;
  soBaoCao: string;
  ngayKy: string;
  khoKhan: string;
  deXuat: string;
  nguoiLapHoTen: string;
  nguoiLapSdt: string;
}

const CAC_O_CHU = ['soBaoCao', 'ngayKy', 'khoKhan', 'deXuat', 'nguoiLapHoTen', 'nguoiLapSdt'] as const;

export const hienGiaTriO = (kieu: KieuChiTieu, n: number): string => (kieu === 'TIEN' ? hienTienTrieu(n) : hienSo(n));

export function bieuTuMayChu(d: BaoCaoQuy): Bieu {
  return {
    so: Object.fromEntries(
      d.soLieu.map((s) => [
        s.chiTieu.ma,
        {
          giaTri: s.giaTri === null ? '' : hienGiaTriO(s.chiTieu.kieu, s.giaTri),
          chua: s.chuaCoSoLieu,
          lyDo: s.lyDoTrong ?? '',
        },
      ]),
    ),
    viec: Object.fromEntries(d.ketQuaViec.map((k) => [String(k.nhiemVu.id), k.noiDung ?? ''])),
    soBaoCao: d.soBaoCao ?? '',
    ngayKy: d.ngayKy ? hienNgay(d.ngayKy) : '',
    khoKhan: d.khoKhan ?? '',
    deXuat: d.deXuat ?? '',
    nguoiLapHoTen: d.nguoiLapHoTen ?? '',
    nguoiLapSdt: d.nguoiLapSdt ?? '',
  };
}

const laDoiTuong = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const chu = (x: unknown, macDinh: string): string => (typeof x === 'string' ? x : macDinh);

/** Điền bản nháp lên biểu đang có; ô hoặc việc không còn trong biểu thì bỏ. */
export function ghepBanNhap(goc: Bieu, nhap: Record<string, unknown>): Bieu {
  const so = laDoiTuong(nhap.so) ? nhap.so : {};
  const viec = laDoiTuong(nhap.viec) ? nhap.viec : {};
  const ra: Bieu = {
    ...goc,
    so: Object.fromEntries(
      Object.entries(goc.so).map(([ma, o]) => {
        const x = so[ma];
        if (!laDoiTuong(x)) return [ma, o];
        return [ma, { giaTri: chu(x.giaTri, o.giaTri), chua: x.chua === true, lyDo: chu(x.lyDo, o.lyDo) }];
      }),
    ),
    viec: Object.fromEntries(Object.entries(goc.viec).map(([id, v]) => [id, chu(viec[id], v)])),
  };
  for (const khoa of CAC_O_CHU) ra[khoa] = chu(nhap[khoa], goc[khoa]);
  return ra;
}

export interface KetQuaDocBieu {
  /** Nội dung gửi lên: đủ mọi ô, mọi việc. */
  gui: NoiDungBaoCao;
  /** Ô gõ sai dạng hoặc quá dài, theo đường dẫn như máy chủ ("soLieu.S01", "ngayKy"). Còn thì không gửi lệnh lưu. */
  saiDang: Record<string, string>;
}

export function docBieu(bieu: Bieu, d: BaoCaoQuy): KetQuaDocBieu {
  const saiDang: Record<string, string> = {};
  const soLieu = d.soLieu.map((s) => {
    const { ma, kieu } = s.chiTieu;
    const o = bieu.so[ma] ?? { giaTri: '', chua: false, lyDo: '' };
    let giaTri: number | null = null;
    if (!o.chua) {
      const kq = kieu === 'TIEN' ? docTienTrieu(o.giaTri) : docSoDem(o.giaTri);
      if (kq.ok) giaTri = kq.giaTri;
      else saiDang[`soLieu.${ma}`] = kq.thongBao;
    }
    return { ma, giaTri, chuaCoSoLieu: o.chua, lyDoTrong: o.chua ? o.lyDo || null : null };
  });
  const ngayKy = docNgay(bieu.ngayKy);
  if (bieu.ngayKy.trim() !== '' && ngayKy === null) saiDang.ngayKy = CAU_NGAY_SAI;
  const gui: NoiDungBaoCao = {
    soLieu,
    ketQuaViec: d.ketQuaViec.map((k) => ({ nhiemVuId: k.nhiemVu.id, noiDung: bieu.viec[String(k.nhiemVu.id)] || null })),
    soBaoCao: bieu.soBaoCao || null,
    ngayKy,
    khoKhan: bieu.khoKhan || null,
    deXuat: bieu.deXuat || null,
    nguoiLapHoTen: bieu.nguoiLapHoTen || null,
    nguoiLapSdt: bieu.nguoiLapSdt || null,
  };
  const kiem = kiemLuuBaoCao(
    gui,
    d.soLieu.map((s) => s.chiTieu),
    d.ketQuaViec.map((k) => k.nhiemVu.id),
  );
  for (const l of kiem.loi) saiDang[l.path] ??= l.message;
  return { gui, saiDang };
}

/* ---------- Số tự tính ---------- */

const TEN_SO_TU_TINH: Record<MaSoTuTinh, string> = {
  THU_HOI_DAU: 'Còn phải thu hồi đầu quý',
  THU_HOI_CUOI: 'Còn phải thu hồi cuối quý',
  TY_LE_THU_HOI: 'Tỷ lệ thu hồi',
  DON_DAU: 'Đơn tồn đầu quý',
  DON_CUOI: 'Đơn tồn cuối quý',
  TY_LE_DON: 'Tỷ lệ giải quyết đơn',
};

export function hienSoTuTinh(s: SoTuTinh): string | null {
  if (s.giaTri === null) return null;
  const am = s.giaTri < 0 ? '\u2212' : '';
  const n = Math.abs(s.giaTri);
  return s.kieu === 'TIEN' ? `${am}${hienTienTrieu(n)} triệu đồng` : `${am}${hienSo(n)} đơn`;
}

const phanTram = (tu: number, mau: number): string => `${(Math.round((tu * 1000) / mau) / 10).toFixed(1).replace('.', ',')}%`;

export function mucTuTinh(ds: readonly SoTuTinh[]): MucTuTinh[] {
  return ds.map((s) => ({
    ten: TEN_SO_TU_TINH[s.ma],
    giaTri: hienSoTuTinh(s),
    tyLe: s.tyLe && s.tyLe.mau !== 0 ? phanTram(s.tyLe.tu, s.tyLe.mau) : null,
    khongPhatSinh: s.tyLe?.mau === 0,
    chuaTinhDuocVi: s.chuaTinhDuocVi,
    tamTinhVi: s.tamTinhVi,
  }));
}

/** Số ngày từ hôm nay (theo máy chủ) tới hạn; âm là đã quá. */
export const conNgay = (homNay: Ngay, han: Ngay): number => Math.round((Date.parse(han) - Date.parse(homNay)) / 86_400_000);
