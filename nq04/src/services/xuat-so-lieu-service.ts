// Xuất Excel bảng số liệu từng đơn vị, theo quý hoặc cả năm (ARCHITECTURE.md mục 20.6).
// Mọi số, kể cả dòng cộng, lấy từ bộ tính ở core/tong-hop.ts. Không cộng lại ở đây, không ghi công thức.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { CAC_MA_SO_TU_TINH } from '@/core/kieu';
import type { KieuChiTieu, KyBaoCao, OTuTinhTongHop, SoTuTinh } from '@/core/kieu';
import { tenKyTrongCau } from '@/core/ky';
import { TEN_LOAI_DON_VI, TEN_SO_TU_TINH, TEN_TINH_TRANG_NOP } from '@/core/nhan';
import { bayGio, dinhDangGio, dinhDangNgay } from '@/core/thoi-gian';
import { TEN_DONG_CONG } from '@/core/tong-hop';
import type { BoTinh } from '@/core/tong-hop';
import { ghiNhatKy } from './audit-service';
import { taoTepExcel } from './bang-tinh';
import type { TepExcel, TrangTinh } from './bang-tinh';
import { giaoDich } from './giao-dich';
import type { Db } from './giao-dich';
import { chupBoTinh, docPhamViXuat } from './tong-hop-service';
import type { KyXuat, PhamViXuat } from './tong-hop-service';

export const CAU_MINH_HOA = 'SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO';
export const coDuLieuMau = (bo: BoTinh): boolean => bo.anh.donVi.some((d) => d.donVi.laMau);
/** "tính trên 8/20 đơn vị đã xác nhận" */
export const tinhTren = (d: { soDonViDaXacNhan: number; tongSoDonVi: number }): string =>
  `tính trên ${d.soDonViDaXacNhan}/${d.tongSoDonVi} đơn vị đã xác nhận`;

export const gioNgay = (d: Date): string => `${dinhDangGio(d)} ngày ${dinhDangNgay(d)}`;

export type OExcel = string | number | null;
export const CHUA_CO = '–';
export const CHUA_TINH_DUOC = 'Chưa tính được';
/** Ô tổng không có số: có đơn vị đã xác nhận nhưng thiếu số để tính thì khác với chưa có báo cáo nào được xác nhận. */
export const chuOTrong = (o: Pick<OTuTinhTongHop, 'chuaTinhDuoc'>, chuaCo: string): string => ((o.chuaTinhDuoc.giaTri ?? 0) > 0 ? CHUA_TINH_DUOC : chuaCo);
/** Ô "cuối quý gần nhất" của bản cả năm không có số: cùng quy tắc, xét các đơn vị của ô đó. */
export const chuTrongCuoiNam = (bo: BoTinh, cacKy: readonly KyBaoCao[], ds: BoTinh['donViNhapSo'], chuaCo: string): string =>
  ds.some((d) => cacKy.some((k) => bo.daXacNhan(k.id, d))) ? CHUA_TINH_DUOC : chuaCo;
/** Bản cả năm: truyền kỳ quý gần nhất có trong tệp. */
export const cauPhaiNhap = (bo: BoTinh, ky: KyBaoCao): string => `Chỉ gồm đơn vị phải nhập ${bo.soChungCua([ky]).length} số chung.`;
/** `khongNamTrong`: "tổng", "tỷ lệ" hoặc cả hai. null khi mọi đơn vị đã xác nhận đều tính được. */
export function cauChuaTinhDuoc(bo: BoTinh, ky: KyBaoCao, khongNamTrong: string): string | null {
  const n = bo.soDonViChuaTinhDuoc(ky);
  return n === 0 ? null : `${n} đơn vị đã xác nhận nhưng chưa tính được, không nằm trong ${khongNamTrong}.`;
}
/** Tiền ghi theo triệu đồng như trên trang. */
const oSo = (v: number | null, kieu: KieuChiTieu): OExcel => (v === null ? CHUA_CO : kieu === 'TIEN' ? v / 1000 : v);
/** Phần trăm, một chữ số thập phân. */
export const phanTram = ({ tu, mau }: { tu: number; mau: number }): number => Math.round((tu * 1000) / mau) / 10;
const oTyLe = (t: { tu: number; mau: number } | null): OExcel => (t === null ? CHUA_CO : t.mau === 0 ? 'Không phát sinh' : phanTram(t));

/** Một trang có các dòng dẫn ở trên, dòng tiêu đề cột in đậm và các dòng cộng in đậm. */
export function dungTrang(
  bo: BoTinh,
  t: { ten: string; dan: string[]; cot: readonly (readonly [string, number])[]; dong: OExcel[][]; dongDam?: readonly number[] },
): TrangTinh {
  const dan = [...(coDuLieuMau(bo) ? [CAU_MINH_HOA] : []), ...t.dan].map((d) => [d]);
  const dau = dan.length + 1;
  return {
    ten: t.ten,
    rong: t.cot.map(([, rong]) => rong),
    dam: [...dan.keys(), dan.length, ...(t.dongDam ?? []).map((i) => dau + i)],
    dong: [...dan, t.cot.map(([ten]) => ten), ...t.dong],
  };
}

const COT_DON_VI = [
  ['Đơn vị', 36],
  ['Loại đơn vị', 22],
] as const;
const tenCotO = (c: { ma: string; ten: string; donViTinh: string }): readonly [string, number] => [`${c.ma}. ${c.ten} (${c.donViTinh.toLowerCase()})`, 18];

function trangQuy(bo: BoTinh, ky: KyBaoCao, ten: string): TrangTinh {
  const b = bo.bangDonVi(ky);
  return dungTrang(bo, {
    ten,
    dan: [`Bảng số liệu từng đơn vị, ${tenKyTrongCau(ky)}`, `Dòng cộng ${tinhTren(b)}`],
    cot: [...COT_DON_VI, ...b.cot.map(tenCotO), ['Tình trạng báo cáo', 24]],
    dong: [
      ...b.dong.map((d) => [
        d.donVi.ten,
        TEN_LOAI_DON_VI[d.donVi.loai],
        ...d.o.map((o, i) => oSo(o.giaTri, b.cot[i]!.kieu)),
        TEN_TINH_TRANG_NOP[d.tinhTrang],
      ]),
      [TEN_DONG_CONG, null, ...b.cong.map((o, i) => oSo(o.giaTri, b.cot[i]!.kieu)), null],
    ],
    dongDam: [b.dong.length],
  });
}

function trangCaNam(bo: BoTinh, { nam, cacKy }: PhamViXuat): TrangTinh {
  const cot = bo.soChungCua(cacKy);
  const den = bo.tinhDen(nam);
  const so = (ma: string): number | null => bo.so(`nam:${nam}:${ma}:TAT_CA`).giaTri;
  const oCuoi = (v: number | null, kieu: KieuChiTieu, ds: BoTinh['donViNhapSo']): OExcel => (v === null ? chuTrongCuoiNam(bo, cacKy, ds, CHUA_CO) : oSo(v, kieu));
  return dungTrang(bo, {
    ten: 'Cả năm',
    dan: [
      `Bảng số liệu từng đơn vị, năm ${nam}${den ? `, tính đến ${den}` : ''}`,
      'Chỉ cộng các quý đã xác nhận. Còn phải thu hồi và đơn tồn là số cuối quý gần nhất đã xác nhận, không cộng dồn.',
    ],
    cot: [
      ...COT_DON_VI,
      ...cot.map(tenCotO),
      ['Còn phải thu hồi cuối quý gần nhất (triệu đồng)', 20],
      ['Đơn tồn cuối quý gần nhất (đơn)', 18],
      ['Số quý đã xác nhận', 14],
    ],
    dong: [
      ...bo.donViNhapSo.map((d) => [
        d.donVi.ten,
        TEN_LOAI_DON_VI[d.donVi.loai],
        ...cot.map((c) => oSo(bo.tuDauNam(d, nam, c.ma), c.kieu)),
        oCuoi(bo.tuDauNam(d, nam, 'THU_HOI_CUOI'), 'TIEN', [d]),
        oCuoi(bo.tuDauNam(d, nam, 'DON_CUOI'), 'DEM', [d]),
        cacKy.filter((k) => bo.daXacNhan(k.id, d)).length,
      ]),
      [
        TEN_DONG_CONG,
        null,
        ...cot.map((c) => oSo(so(c.ma), c.kieu)),
        oCuoi(so('THU_HOI_CUOI'), 'TIEN', bo.donViNhapSo),
        oCuoi(so('DON_CUOI'), 'DEM', bo.donViNhapSo),
        null,
      ],
    ],
    dongDam: [bo.donViNhapSo.length],
  });
}

function trangTuTinh(bo: BoTinh, cacKy: readonly KyBaoCao[]): TrangTinh {
  const oTuTinh = (s: SoTuTinh | null): OExcel => {
    if (s === null) return CHUA_CO;
    if (s.chuaTinhDuocVi !== null) return CHUA_TINH_DUOC;
    return s.kieu === 'TY_LE' ? oTyLe(s.tyLe) : oSo(s.giaTri, s.kieu);
  };
  const dong: OExcel[][] = [];
  const dongDam: number[] = [];
  for (const ky of cacKy) {
    for (const d of bo.donViNhapSo) {
      const b = bo.baoCaoCua(ky.id, d);
      const t = bo.tinhTrangNop(b);
      const hien = t === 'DA_GUI' || t === 'DA_XAC_NHAN';
      const cac = CAC_MA_SO_TU_TINH.map((ma) => (hien ? bo.tuTinh(d, ky.id, ma) : null));
      const tam = [...new Set(cac.flatMap((s) => (s && s.chuaTinhDuocVi === null ? s.tamTinhVi : [])))];
      const chua = [...new Set(cac.flatMap((s) => s?.chuaTinhDuocVi ?? []))];
      dong.push([
        ky.ten,
        d.donVi.ten,
        TEN_LOAI_DON_VI[d.donVi.loai],
        ...cac.map(oTuTinh),
        TEN_TINH_TRANG_NOP[t],
        [...(tam.length > 0 ? [`Tạm tính, chưa có số: ${tam.join(', ')}.`] : []), ...chua].join(' ') || null,
      ]);
    }
    const tong = bo.soTuTinh(ky).map((s) => s.toanTinh);
    dongDam.push(dong.length);
    dong.push([
      ky.ten,
      TEN_DONG_CONG,
      null,
      ...tong.map((o, i) => {
        const v = CAC_MA_SO_TU_TINH[i]!.startsWith('TY_LE') ? oTyLe(o.tyLe.tyLe) : oSo(o.so.giaTri, i < 3 ? 'TIEN' : 'DEM');
        return v === CHUA_CO ? chuOTrong(o, CHUA_CO) : v;
      }),
      null,
      [tong.some((o) => o.tamTinh) ? 'Tạm tính.' : null, cauChuaTinhDuoc(bo, ky, 'tổng')].filter((c) => c !== null).join(' ') || null,
    ]);
  }
  return dungTrang(bo, {
    ten: 'Số tự tính',
    dan: ['Các số hệ thống tự tính từ số liệu nền và báo cáo quý'],
    cot: [
      ['Kỳ', 14],
      ...COT_DON_VI,
      ...CAC_MA_SO_TU_TINH.map((ma, i) => [`${TEN_SO_TU_TINH[ma]} (${ma.startsWith('TY_LE') ? '%' : i < 3 ? 'triệu đồng' : 'đơn'})`, 18] as const),
      ['Tình trạng báo cáo', 24],
      ['Ghi chú', 50],
    ],
    dong,
    dongDam,
  });
}

function trangRieng(bo: BoTinh, pv: PhamViXuat): TrangTinh {
  const dong: OExcel[][] = [];
  for (const d of bo.donViNhapSo) {
    for (const c of bo.anh.chiTieu) {
      if (c.bieuSoRieng === null || c.bieuSoRieng !== d.bieuSoRieng) continue;
      const dau = [d.donVi.ten, `${c.ma}. ${c.ten}`, c.donViTinh];
      const cacKy = pv.cacKy.filter((k) => bo.apDung(c, [k]));
      if (cacKy.length === 0) continue;
      for (const ky of cacKy) {
        const b = bo.baoCaoCua(ky.id, d);
        const t = bo.tinhTrangNop(b);
        const hien = t === 'DA_GUI' || t === 'DA_XAC_NHAN';
        dong.push([...dau, ky.ten, oSo(hien ? (b!.so.get(c.ma) ?? null) : null, c.kieu), TEN_TINH_TRANG_NOP[t]]);
      }
      if (!pv.ky) dong.push([...dau, `Từ đầu năm ${pv.nam}`, oSo(bo.tuDauNam(d, pv.nam, c.ma), c.kieu), 'Chỉ cộng các quý đã xác nhận']);
    }
  }
  return dungTrang(bo, {
    ten: 'Số riêng',
    dan: ['Số riêng của Công an, Viện Kiểm sát, Tòa án'],
    cot: [
      ['Đơn vị', 36],
      ['Số liệu', 60],
      ['Đơn vị tính', 14],
      ['Kỳ', 20],
      ['Số', 16],
      ['Tình trạng báo cáo', 30],
    ],
    dong,
  });
}

function trangGhiChu(bo: BoTinh, pv: PhamViXuat): TrangTinh {
  return dungTrang(bo, {
    ten: 'Ghi chú',
    dan: ['Ghi chú'],
    cot: [
      ['Mục', 28],
      ['Nội dung', 90],
    ],
    dong: [
      ['Kỳ', pv.ten],
      ['Giờ xuất', gioNgay(bayGio())],
      ...pv.cacKy.map((k) => [k.ten, `Số tổng hợp ${tinhTren(bo.dau(k, true))}. ${cauPhaiNhap(bo, k)}`]),
      ['Dòng cộng', 'Chỉ cộng báo cáo đã xác nhận. Báo cáo đã gửi, chờ xác nhận vẫn hiện số ở dòng của đơn vị nhưng không vào dòng cộng.'],
      [`Dấu "${CHUA_CO}"`, 'Chưa có số liệu, hoặc đơn vị chưa nộp báo cáo, hoặc báo cáo đang bị trả lại (xem cột tình trạng). Khác với số 0.'],
      ['Đơn vị tiền', 'Triệu đồng.'],
      ['Thứ tự', 'Theo loại đơn vị rồi theo tên đơn vị.'],
    ],
  });
}

export function taoXuatSoLieuService(db: Db) {
  async function xuatExcel(chon: KyXuat, nguoi: NguoiThucHien): Promise<TepExcel> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const bo = await chupBoTinh(db);
    const pv = docPhamViXuat(bo, chon);
    const noiDung = await taoTepExcel([
      ...(pv.ky ? [trangQuy(bo, pv.ky, 'Số liệu')] : [trangCaNam(bo, pv), ...pv.cacKy.map((k) => trangQuy(bo, k, k.ten.split('/')[0]!))]),
      trangTuTinh(bo, pv.cacKy),
      trangRieng(bo, pv),
      trangGhiChu(bo, pv),
    ]);
    await giaoDich(db, (tx) => ghiNhatKy(tx, { hanhDong: 'tong_hop.xuat_excel', nguoi, chiTiet: { loaiTep: 'so_lieu', ky: pv.ten } }));
    return { tenTep: `so-lieu-tung-don-vi-${pv.duoiTen}.xlsx`, noiDung };
  }
  return { xuatExcel };
}
export type XuatSoLieuService = ReturnType<typeof taoXuatSoLieuService>;
