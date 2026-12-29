/* Gắn dữ liệu việc vào các thành phần trình bày dùng chung. */
import { dinhDangNgayGio } from '@app/lib/dinh-dang';
import { DauHieuViec, NhanTinhTrangViec } from '@/components/ui';
import type { DongViec, NhomViec } from '@/components/ui';
import type { NhomHienThi, ViecHienThi } from '@/core/kieu';
import { hienNgay, ngayCua, ngayHaiChuSoTrongChu } from '@/core/ngay';
import { TEN_TRANG_THAI_VIEC } from '@/core/nhan';

const TEN_NHOM: Record<NhomHienThi, string> = {
  CAN_XU_LY: 'Cần xử lý trước',
  CO_THOI_HAN: 'Việc có thời hạn',
  DA_HOAN_THANH: 'Đã hoàn thành',
};

export function NhanViec({ v }: { v: ViecHienThi }) {
  return (
    <NhanTinhTrangViec
      tinhTrang={v.tinhTrang}
      chuTrangThai={v.trangThai ? TEN_TRANG_THAI_VIEC[v.trangThai] : undefined}
      deNghi={v.deNghi ?? undefined}
      daQuaHan={v.daQuaHan}
    />
  );
}

/** Đang chờ xác nhận mà ngày xong đơn vị khai sau thời hạn. Đã xác nhận thì nhãn tình trạng tự nói. */
export const xongSauHan = (v: ViecHienThi): boolean =>
  v.tinhTrang === 'CHO_XAC_NHAN' &&
  v.deNghi === 'HOAN_THANH' &&
  !!v.ngayXongThucTe &&
  !!v.nhiemVu.hanNgay &&
  v.ngayXongThucTe > v.nhiemVu.hanNgay;

export function dongViec(v: ViecHienThi): DongViec {
  return {
    ma: v.nhiemVu.ma,
    noiDung: v.nhiemVu.tenRutGon ?? v.nhiemVu.noiDung,
    thoiHan: ngayHaiChuSoTrongChu(v.nhiemVu.thoiHanGhi),
    nhan: <NhanViec v={v} />,
    dauHieu: (
      <DauHieuViec thieuMinhChung={v.thieuMinhChung} biTraLai={v.biTraLai} xongSauHan={xongSauHan(v)} />
    ),
    viecChung: v.nhiemVu.laViecChung,
    tenNhomRieng: v.nhiemVu.laViecChung ? undefined : 'Việc riêng',
  };
}

export function theoNhom(ds: ViecHienThi[]): NhomViec[] {
  return (['CAN_XU_LY', 'CO_THOI_HAN', 'DA_HOAN_THANH'] as const).map((n) => ({
    tieu: TEN_NHOM[n],
    viec: ds.filter((v) => v.nhomHienThi === n).map(dongViec),
  }));
}

export const gioNgay = (iso: string): string => dinhDangNgayGio(iso).split(' ').reverse().join(' ');

/** Ngày (giờ Việt Nam) của một thời điểm, "dd/mm/yyyy". */
export const ngayVN = (iso: string): string => hienNgay(ngayCua(new Date(iso)));
