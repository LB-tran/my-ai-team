// Chỉ đọc.
import { boDau, chuanHoaTen } from '@/core/chuan-hoa';
import { CAC_LOAI_DON_VI } from '@/core/kieu';
import type { DonVi } from '@/core/kieu';
import { docNhom } from '@/services/danh-muc-service';
import { kemTaiKhoan, sangDonVi } from '@/services/mappers';
import type { PrismaClient } from '../db';
import type { LocDonVi } from '../schemas/don-vi';
import { catTrang, soChuoi, theoThuTu } from './phan-trang';
import type { Trang } from './phan-trang';

/** Sắp theo loại rồi tên không dấu. `xemTaiKhoan`: true khi người xem là QUAN_TRI. */
export async function dsDonVi(db: PrismaClient, loc: LocDonVi, xemTaiKhoan: boolean): Promise<Trang<DonVi>> {
  const tu = loc.tuKhoa ? boDau(chuanHoaTen(loc.tuKhoa)) : '';
  const tatCa = await db.donVi.findMany({
    where: loc.loai ? { loai: loc.loai } : {},
    select: { id: true, loai: true, tenKhongDau: true },
  });
  const ids = tatCa
    .filter((d) => d.tenKhongDau.includes(tu))
    .sort(
      (a, b) =>
        CAC_LOAI_DON_VI.indexOf(a.loai) - CAC_LOAI_DON_VI.indexOf(b.loai) ||
        soChuoi(a.tenKhongDau, b.tenKhongDau) ||
        a.id - b.id,
    )
    .map((d) => d.id);
  const trang = catTrang(ids, loc.page, loc.pageSize);
  const dong = await db.donVi.findMany({ where: { id: { in: trang } }, include: kemTaiKhoan });
  const nhom = await docNhom(db);
  return {
    data: theoThuTu(trang, dong).map((d) => sangDonVi(d, xemTaiKhoan, nhom)),
    meta: { page: loc.page, pageSize: loc.pageSize, total: ids.length },
  };
}
