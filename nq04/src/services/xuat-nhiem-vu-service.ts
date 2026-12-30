// Xuất Excel danh mục nhiệm vụ và tình trạng ở từng đơn vị (ARCHITECTURE.md mục 20.6).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { viecThuongXuyen } from '@/core/bao-cao';
import type { NhiemVuCoKy } from '@/core/danh-muc';
import type { KyBaoCao } from '@/core/kieu';
import { tenKyTrongCau } from '@/core/ky';
import { hienNgay } from '@/core/ngay';
import { TEN_LOAI_DON_VI, TEN_NHOM_VIEC, TEN_TINH_TRANG_VIEC, TEN_TRANG_THAI_VIEC } from '@/core/nhan';
import type { BoTinh, ViecAnh } from '@/core/tong-hop';
import { CAC_NHOM_DEM } from '@/core/viec';
import { ghiNhatKy } from './audit-service';
import { nhuong, taoTepExcel } from './bang-tinh';
import type { TepExcel, TrangTinh } from './bang-tinh';
import { giaoDich } from './giao-dich';
import type { Db } from './giao-dich';
import { chupBoTinh, docPhamViXuat } from './tong-hop-service';
import type { KyXuat } from './tong-hop-service';
import { CHUA_CO, dungTrang } from './xuat-so-lieu-service';
import type { OExcel } from './xuat-so-lieu-service';

const NHAC_QUY_IV = 'Nhắc ở quý IV';
/** Việc lặp lại nhưng kỳ này chưa bắt đầu hoặc đã ẩn. */
const KHONG_AP_DUNG = 'Không áp dụng';
const thoiHan = (v: NhiemVuCoKy): string => v.thoiHanGhi + (v.anTuNgay === null ? '' : ` (đã ẩn từ ${hienNgay(v.anTuNgay)})`);
/** Việc còn hạn thì ghi điều đơn vị đã khai: "Chưa làm" hoặc "Đang làm". */
export const tenTinhTrang = (v: ViecAnh): string =>
  v.tinhTrang === 'CON_HAN' && v.trangThai ? TEN_TRANG_THAI_VIEC[v.trangThai] : TEN_TINH_TRANG_VIEC[v.tinhTrang];

async function trangDanhMuc(bo: BoTinh, cacKy: readonly KyBaoCao[]): Promise<TrangTinh> {
  const dong: OExcel[][] = [];
  for (const n of bo.anh.nhom) {
    await nhuong();
    for (const v of n.nhiemVu.filter((x) => bo.viecApDung(x, cacKy))) {
      const so = bo.demViec(v, null);
      dong.push([
        v.ma,
        n.ten,
        v.noiDung,
        thoiHan(v),
        so.tong.giaTri,
        ...(so.nhom ? so.nhom.map((x) => x.so.giaTri) : CAC_NHOM_DEM.map(() => CHUA_CO)),
        ...cacKy.flatMap((k): OExcel[] => {
          const t = bo.demViec(v, k).thuongXuyen;
          if (!t) return v.chuKy === 'KHONG' ? [CHUA_CO, CHUA_CO] : [KHONG_AP_DUNG, KHONG_AP_DUNG];
          return t.nhacOQuyIV ? [NHAC_QUY_IV, NHAC_QUY_IV] : [t.daXacNhan.giaTri, t.daBaoCao.giaTri];
        }),
      ]);
    }
  }
  return dungTrang(bo, {
    ten: 'Danh mục',
    dan: [
      `Danh mục nhiệm vụ. Tình trạng tính đến ngày ${hienNgay(bo.anh.homNay)}.`,
      `Dấu "${CHUA_CO}" ở nhóm tình trạng: việc không có thời hạn. Dấu "${CHUA_CO}" ở cột báo cáo: việc không lặp lại.`,
    ],
    cot: [
      ['Mã', 12],
      ['Nhóm', 34],
      ['Nhiệm vụ', 70],
      ['Thời hạn', 24],
      ['Số đơn vị có việc này', 14],
      ...CAC_NHOM_DEM.map((ma) => [TEN_NHOM_VIEC[ma], 14] as const),
      ...cacKy.flatMap((k) => [[`Đơn vị đã xác nhận báo cáo ${tenKyTrongCau(k)}`, 18] as const, [`Đã báo cáo việc này ${tenKyTrongCau(k)}`, 18] as const]),
    ],
    dong,
  });
}

async function trangTungDonVi(bo: BoTinh, cacKy: readonly KyBaoCao[]): Promise<TrangTinh> {
  const dong: OExcel[][] = [];
  for (const [i, d] of bo.anh.donVi.entries()) {
    if (i % 50 === 49) await nhuong();
    const baoCao = (v: NhiemVuCoKy, k: KyBaoCao): string => {
      if (v.chuKy === 'KHONG') return CHUA_CO;
      if (!bo.apDung(v, [k])) return KHONG_AP_DUNG;
      if (viecThuongXuyen([v], k).length === 0) return NHAC_QUY_IV;
      const b = bo.daXacNhan(k.id, d);
      if (!b) return 'Báo cáo chưa được xác nhận';
      return b.ketQua.has(v.id) ? 'Đã báo cáo' : 'Chưa báo cáo';
    };
    for (const v of d.nhiemVu.filter((x) => bo.viecApDung(x, cacKy))) {
      const x = d.viec.get(v.id);
      dong.push([
        d.donVi.ten,
        TEN_LOAI_DON_VI[d.donVi.loai],
        v.ma,
        v.tenRutGon ?? v.noiDung,
        thoiHan(v),
        x ? tenTinhTrang(x) : CHUA_CO,
        x?.ngayXong ? hienNgay(x.ngayXong) : null,
        x?.lyDoCham ?? null,
        ...cacKy.map((k) => baoCao(v, k)),
      ]);
    }
  }
  return dungTrang(bo, {
    ten: 'Từng đơn vị',
    dan: [
      `Tình trạng nhiệm vụ ở từng đơn vị, tính đến ngày ${hienNgay(bo.anh.homNay)}.`,
      `Dấu "${CHUA_CO}" ở cột tình trạng: việc không có thời hạn. Dấu "${CHUA_CO}" ở cột báo cáo: việc không lặp lại.`,
    ],
    cot: [
      ['Đơn vị', 36],
      ['Loại đơn vị', 22],
      ['Mã việc', 12],
      ['Nhiệm vụ', 60],
      ['Thời hạn', 24],
      ['Tình trạng', 22],
      ['Ngày xong', 14],
      ['Lý do chậm', 50],
      ...cacKy.map((k) => [`Báo cáo ${tenKyTrongCau(k)}`, 24] as const),
    ],
    dong,
  });
}

export function taoXuatNhiemVuService(db: Db) {
  async function xuatExcel(chon: KyXuat, nguoi: NguoiThucHien): Promise<TepExcel> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const bo = await chupBoTinh(db);
    const pv = docPhamViXuat(bo, chon);
    const noiDung = await taoTepExcel([await trangDanhMuc(bo, pv.cacKy), await trangTungDonVi(bo, pv.cacKy)]);
    await giaoDich(db, (tx) => ghiNhatKy(tx, { hanhDong: 'tong_hop.xuat_excel', nguoi, chiTiet: { loaiTep: 'nhiem_vu', ky: pv.ten } }));
    return { tenTep: `danh-muc-nhiem-vu-${pv.duoiTen}.xlsx`, noiDung };
  }
  return { xuatExcel };
}
export type XuatNhiemVuService = ReturnType<typeof taoXuatNhiemVuService>;
