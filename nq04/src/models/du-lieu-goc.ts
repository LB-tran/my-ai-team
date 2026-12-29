// Dữ liệu gốc của báo cáo quý (ARCHITECTURE.md mục 18.2): 20 chỉ tiêu, bốn kỳ quý 2027, ngưỡng cảnh báo.
import { z } from 'zod';
import chiTieuGoc from '../../prisma/du-lieu-goc/chi-tieu.json';
import type { PrismaClient } from './db';

const chu = z.string().trim().min(1);
const tepChiTieu = z.strictObject({
  chiTieu: z
    .array(
      z.strictObject({
        ma: z.string().regex(/^(S\d{2}|(CA|KS|TA)\d)$/),
        ten: chu,
        donViTinh: chu,
        kieu: z.enum(['DEM', 'TIEN']),
        bieuSoRieng: z.enum(['CONG_AN', 'VIEN_KIEM_SAT', 'TOA_AN']).nullable(),
        canCu: chu,
        aiBao: chu.nullable(),
      }),
    )
    .min(1)
    .refine((ds) => new Set(ds.map((c) => c.ma)).size === ds.length),
});

// hanNop = ngày 10 của tháng sau quý; đều ở trạng thái chưa mở.
export const KY_QUY_GOC = (
  [
    [1, '2027-01-01', '2027-03-31', '2027-04-10'],
    [2, '2027-04-01', '2027-06-30', '2027-07-10'],
    [3, '2027-07-01', '2027-09-30', '2027-10-10'],
    [4, '2027-10-01', '2027-12-31', '2028-01-10'],
  ] as const
).map(([quy, tuNgay, denNgay, hanNop]) => ({
  loai: 'QUY' as const,
  nam: 2027,
  quy,
  tuNgay,
  denNgay,
  hanNop,
  trangThai: 'CHUA_MO' as const,
}));

export const CAU_HINH_GOC = [
  { khoa: 'nguong.cao.boi_so', giaTri: 10 },
  { khoa: 'nguong.cao.ty_trong', giaTri: 0.5 },
  { khoa: 'nguong.cao.so_don_vi_toi_thieu', giaTri: 5 },
  { khoa: 'nguong.cao.gia_tri_toi_thieu', giaTri: 10 },
  { khoa: 'nguong.tang_giam.boi_so', giaTri: 5 },
  { khoa: 'nguong.tang_giam.gia_tri_toi_thieu', giaTri: 10 },
];

export interface KetQuaNapDot3 {
  soChiTieu: number;
  soKy: number;
  soCauHinh: number;
}

/**
 * Chỉ nạp phần nào đang trống (chỉ tiêu; kỳ quý; cấu hình), trong một giao dịch: gọi lại không nhân đôi,
 * không ghi đè số đã sửa. Trả số dòng thêm trong lần này.
 */
export function napDuLieuGocDot3(db: PrismaClient): Promise<KetQuaNapDot3> {
  const { chiTieu } = tepChiTieu.parse(chiTieuGoc);
  return db.$transaction(
    async (tx) => {
      const ket = { soChiTieu: 0, soKy: 0, soCauHinh: 0 };
      if ((await tx.chiTieu.count()) === 0) {
        ket.soChiTieu = (await tx.chiTieu.createMany({ data: chiTieu.map((c, i) => ({ ...c, thuTu: i + 1 })) })).count;
      }
      if ((await tx.kyBaoCao.count({ where: { loai: 'QUY' } })) === 0) {
        ket.soKy = (await tx.kyBaoCao.createMany({ data: KY_QUY_GOC })).count;
      }
      if ((await tx.cauHinh.count()) === 0) {
        ket.soCauHinh = (await tx.cauHinh.createMany({ data: CAU_HINH_GOC })).count;
      }
      return ket;
    },
    { maxWait: 20_000, timeout: 60_000 },
  );
}
