// Biểu số liệu quý: 12 số chung và số riêng của ba cơ quan (ARCHITECTURE.md mục 18.2, 18.3.2).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import type { ChiTieu, Ngay } from '@/core/kieu';
import type { PhamViDonVi } from './danh-muc-service';
import type { Db, Tx } from './giao-dich';
import { sangChiTieu } from './mappers';

/** Chỉ tiêu chưa ẩn; `tuNgay` là ngày cuối của kỳ đầu tiên phải báo ô này, null: từ đầu. */
export type ChiTieuCoKy = ChiTieu & { tuNgay: Ngay | null };

export async function docChiTieu(kho: Tx): Promise<ChiTieuCoKy[]> {
  const ds = await kho.chiTieu.findMany({ where: { anTuLuc: null }, orderBy: { thuTu: 'asc' } });
  const kyIds = [...new Set(ds.flatMap((c) => c.tuKyId ?? []))];
  const ky = kyIds.length === 0 ? [] : await kho.kyBaoCao.findMany({ where: { id: { in: kyIds } }, select: { id: true, denNgay: true } });
  const ngay = new Map(ky.map((k) => [k.id, k.denNgay]));
  return ds.map((c) => ({ ...sangChiTieu(c), tuNgay: c.tuKyId === null ? null : (ngay.get(c.tuKyId) ?? null) }));
}

/** Các ô một đơn vị phải nhập ở kỳ kết thúc ngày `denNgay`. Đơn vị không nhập số thì không có ô nào. */
export const oCuaDonVi = (
  ds: readonly ChiTieuCoKy[],
  donVi: Pick<PhamViDonVi, 'nhapSo' | 'bieuSoRieng'>,
  denNgay: Ngay,
): ChiTieuCoKy[] =>
  donVi.nhapSo
    ? ds.filter((c) => (c.bieuSoRieng === null || c.bieuSoRieng === donVi.bieuSoRieng) && (c.tuNgay === null || c.tuNgay <= denNgay))
    : [];

export function taoChiTieuService(db: Db) {
  return {
    /** Cho `GET /api/chi-tieu`. */
    async lay(nguoi: NguoiThucHien): Promise<ChiTieu[]> {
      doiHoiQuyen(nguoi, 'danh_muc.xem');
      return (await docChiTieu(db)).map(sangChiTieu);
    },
  };
}
export type ChiTieuService = ReturnType<typeof taoChiTieuService>;
