// Biểu số liệu quý: 12 số chung và số riêng của ba cơ quan (ARCHITECTURE.md mục 18.2, 18.3.2).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import type { ChiTieuCoKy } from '@/core/danh-muc';
import type { ChiTieu } from '@/core/kieu';
import { docNgayCuoiKy } from './danh-muc-service';
import type { Db, Tx } from './giao-dich';
import { sangChiTieu, sangHieuLuc } from './mappers';

/** Mọi ô, kể cả ô đã ẩn, kèm hiệu lực: ai dùng phải tự lọc theo kỳ (oCuaDonVi, apDungChoKy). */
export async function docChiTieu(kho: Tx): Promise<ChiTieuCoKy[]> {
  const ds = await kho.chiTieu.findMany({ orderBy: { thuTu: 'asc' } });
  const ngay = await docNgayCuoiKy(kho, ds);
  // Số chung đứng trước số riêng, kể cả ô chung thêm sau.
  return ds
    .map((c) => ({ ...sangChiTieu(c), ...sangHieuLuc(c, ngay) }))
    .sort((a, b) => Number(a.bieuSoRieng !== null) - Number(b.bieuSoRieng !== null));
}

export function taoChiTieuService(db: Db) {
  return {
    /** Cho `GET /api/chi-tieu`: các ô đang dùng. */
    async lay(nguoi: NguoiThucHien): Promise<ChiTieu[]> {
      doiHoiQuyen(nguoi, 'danh_muc.xem');
      return (await docChiTieu(db)).filter((c) => c.anTuNgay === null).map(sangChiTieu);
    },
  };
}
export type ChiTieuService = ReturnType<typeof taoChiTieuService>;
