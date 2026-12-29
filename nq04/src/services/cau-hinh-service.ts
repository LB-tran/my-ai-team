// Ngưỡng cảnh báo lưu trong bảng cau_hinh (ARCHITECTURE.md mục 18.2).
import { NGUONG_MAC_DINH } from '@/core/canh-bao';
import type { NguongCanhBao } from '@/core/canh-bao';
import type { Tx } from './giao-dich';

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
      boiSo: so('nguong.cao.boi_so', cao.boiSo),
      tyTrong: so('nguong.cao.ty_trong', cao.tyTrong),
      soDonViToiThieu: so('nguong.cao.so_don_vi_toi_thieu', cao.soDonViToiThieu),
      giaTriToiThieu: so('nguong.cao.gia_tri_toi_thieu', cao.giaTriToiThieu),
    },
    tangGiam: {
      boiSo: so('nguong.tang_giam.boi_so', tangGiam.boiSo),
      giaTriToiThieu: so('nguong.tang_giam.gia_tri_toi_thieu', tangGiam.giaTriToiThieu),
    },
  };
}
