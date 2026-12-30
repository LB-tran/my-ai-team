// Ngưỡng cảnh báo lưu trong bảng cau_hinh (ARCHITECTURE.md mục 18.2).
import { NGUONG_MAC_DINH } from '@/core/canh-bao';
import type { NguongCanhBao } from '@/core/canh-bao';
import type { Tx } from './giao-dich';

const KHOA = {
  cao: {
    boiSo: 'nguong.cao.boi_so',
    tyTrong: 'nguong.cao.ty_trong',
    soDonViToiThieu: 'nguong.cao.so_don_vi_toi_thieu',
    giaTriToiThieu: 'nguong.cao.gia_tri_toi_thieu',
  },
  tangGiam: { boiSo: 'nguong.tang_giam.boi_so', giaTriToiThieu: 'nguong.tang_giam.gia_tri_toi_thieu' },
} as const;

/** Sáu dòng của bảng cau_hinh ứng với bộ ngưỡng. */
export const sangKhoaNguong = ({ cao, tangGiam }: NguongCanhBao): [string, number][] => [
  [KHOA.cao.boiSo, cao.boiSo],
  [KHOA.cao.tyTrong, cao.tyTrong],
  [KHOA.cao.soDonViToiThieu, cao.soDonViToiThieu],
  [KHOA.cao.giaTriToiThieu, cao.giaTriToiThieu],
  [KHOA.tangGiam.boiSo, tangGiam.boiSo],
  [KHOA.tangGiam.giaTriToiThieu, tangGiam.giaTriToiThieu],
];

/** Thiếu dòng, hoặc giá trị không phải số dương, thì dùng mặc định: cảnh báo không bao giờ làm hỏng trang báo cáo. */
export async function docNguong(kho: Tx): Promise<NguongCanhBao> {
  // Bảng chỉ có vài dòng.
  const dong = new Map((await kho.cauHinh.findMany()).map((c) => [c.khoa, c.giaTri]));
  const so = (khoa: string, macDinh: number): number => {
    const v = dong.get(khoa);
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : macDinh;
  };
  const { cao, tangGiam } = NGUONG_MAC_DINH;
  return {
    cao: {
      boiSo: so(KHOA.cao.boiSo, cao.boiSo),
      tyTrong: so(KHOA.cao.tyTrong, cao.tyTrong),
      soDonViToiThieu: so(KHOA.cao.soDonViToiThieu, cao.soDonViToiThieu),
      giaTriToiThieu: so(KHOA.cao.giaTriToiThieu, cao.giaTriToiThieu),
    },
    tangGiam: {
      boiSo: so(KHOA.tangGiam.boiSo, tangGiam.boiSo),
      giaTriToiThieu: so(KHOA.tangGiam.giaTriToiThieu, tangGiam.giaTriToiThieu),
    },
  };
}
