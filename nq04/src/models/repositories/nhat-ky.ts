// Chỉ đọc. Mới nhất trước.
import { chuanHoaTenDangNhap } from '@/core/chuan-hoa';
import type { MucNhatKy } from '@/core/kieu';
import { NGAY, dauNgayVN } from '@/core/thoi-gian';
import { sangMucNhatKy } from '@/services/mappers';
import type { Prisma, PrismaClient } from '../db';
import type { LocNhatKy } from '../schemas/quan-tri';
import type { Trang } from './phan-trang';

export async function dsNhatKy(db: PrismaClient, loc: LocNhatKy): Promise<Trang<MucNhatKy>> {
  const tu = loc.tuNgay ? dauNgayVN(loc.tuNgay) : null;
  const den = loc.denNgay ? dauNgayVN(loc.denNgay) : null;
  const where: Prisma.NhatKyWhereInput = {
    ...(loc.hanhDong ? { hanhDong: loc.hanhDong } : {}),
    ...(loc.tenDangNhap ? { tenDangNhap: chuanHoaTenDangNhap(loc.tenDangNhap) } : {}),
    ...(tu || den
      ? { thoiDiem: { ...(tu ? { gte: tu } : {}), ...(den ? { lt: new Date(den.getTime() + NGAY) } : {}) } }
      : {}),
  };
  const total = await db.nhatKy.count({ where });
  const dong = await db.nhatKy.findMany({
    where,
    orderBy: [{ thoiDiem: 'desc' }, { id: 'desc' }],
    skip: (loc.page - 1) * loc.pageSize,
    take: loc.pageSize,
  });
  return { data: dong.map(sangMucNhatKy), meta: { page: loc.page, pageSize: loc.pageSize, total } };
}
