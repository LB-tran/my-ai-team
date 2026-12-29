// Chỉ đọc.
import { boDau, chuanHoaTen } from '@/core/chuan-hoa';
import { CAC_LOAI_DON_VI, CAC_QUYEN } from '@/core/kieu';
import type { TaiKhoan } from '@/core/kieu';
import { cotTaiKhoan, dieuKienTrangThai, sangTaiKhoan } from '@/services/mappers';
import type { Prisma, PrismaClient } from '../db';
import type { LocTaiKhoan } from '../schemas/tai-khoan';
import { catTrang, soChuoi, theoThuTu } from './phan-trang';
import type { Trang } from './phan-trang';

/** Sắp theo quyền, loại đơn vị, tên đơn vị hoặc họ tên. */
export async function dsTaiKhoan(db: PrismaClient, loc: LocTaiKhoan): Promise<Trang<TaiKhoan>> {
  const dieuKien: Prisma.TaiKhoanWhereInput[] = [];
  if (loc.quyen) dieuKien.push({ quyen: loc.quyen });
  if (loc.loaiDonVi) dieuKien.push({ donVi: { loai: loc.loaiDonVi } });
  if (loc.trangThai) dieuKien.push(dieuKienTrangThai(loc.trangThai));

  const tatCa = await db.taiKhoan.findMany({
    where: { AND: dieuKien },
    select: {
      id: true,
      tenDangNhap: true,
      quyen: true,
      hoTen: true,
      donVi: { select: { loai: true, tenKhongDau: true } },
    },
  });
  const tu = loc.tuKhoa ? boDau(chuanHoaTen(loc.tuKhoa)) : '';
  const thuLoai = (t: (typeof tatCa)[number]) => (t.donVi ? CAC_LOAI_DON_VI.indexOf(t.donVi.loai) : -1);
  const ids = tatCa
    .map((t) => ({ ...t, ten: t.donVi?.tenKhongDau ?? boDau(t.hoTen ?? '') }))
    .filter((t) => t.ten.includes(tu) || boDau(t.tenDangNhap).includes(tu))
    .sort(
      (a, b) =>
        CAC_QUYEN.indexOf(a.quyen) - CAC_QUYEN.indexOf(b.quyen) ||
        thuLoai(a) - thuLoai(b) ||
        soChuoi(a.ten, b.ten) ||
        soChuoi(a.tenDangNhap, b.tenDangNhap),
    )
    .map((t) => t.id);
  const trang = catTrang(ids, loc.page, loc.pageSize);
  const dong = await db.taiKhoan.findMany({ where: { id: { in: trang } }, select: cotTaiKhoan });
  return {
    data: theoThuTu(trang, dong).map((t) => sangTaiKhoan(t)),
    meta: { page: loc.page, pageSize: loc.pageSize, total: ids.length },
  };
}
