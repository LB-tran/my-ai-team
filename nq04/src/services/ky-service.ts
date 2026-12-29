// Kỳ báo cáo: danh sách, tạo kỳ quý, sửa hạn, mở, khóa, mở lại (ARCHITECTURE.md mục 18.3.1).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { conflict, fieldError, invalidState, notFound } from '@/core/errors';
import type { KyBaoCao, Ngay } from '@/core/kieu';
import { BUOC_KY, LY_DO_MO_LAI_TOI_DA, NAM_KY_CUOI, NAM_KY_DAU, laNamKy, laQuy, loiHanNop, ngayCuaQuy, theoThuTuKy } from '@/core/ky';
import type { BuocKy } from '@/core/ky';
import { tenKy } from '@/core/nhan';
import type { HanhDong } from '@/core/nhan';
import { coQuyen } from '@/core/permissions';
import { bayGio } from '@/core/thoi-gian';
import { gonDoanVan } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from './audit-service';
import { giaoDich, laLoiTrungKhoa } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { sangKy } from './mappers';

type DongKy = Prisma.KyBaoCaoGetPayload<object>;
const KHONG_CO_KY = 'Không tìm thấy kỳ báo cáo này.';

const ghiNhatKyKy = (tx: Tx, hanhDong: HanhDong, nguoi: NguoiThucHien | null, k: DongKy, them: Record<string, unknown> = {}) =>
  ghiNhatKy(tx, {
    hanhDong,
    nguoi,
    doiTuong: `ky:${k.id}`,
    chiTiet: { ky: tenKy(k), ...(nguoi ? {} : { nguon: 'may_chu' }), ...them },
  });

async function docKy(tx: Tx, id: number): Promise<DongKy> {
  const k = await tx.kyBaoCao.findUnique({ where: { id } });
  if (!k) throw notFound(KHONG_CO_KY);
  return k;
}

/** Một bước chuyển trạng thái, trong giao dịch của người gọi. `nguoi` null: phần nạp dữ liệu mẫu trên máy chủ. */
export async function chuyenKy(
  tx: Tx,
  id: number,
  buoc: BuocKy,
  nguoi: NguoiThucHien | null,
  them: { lyDoMoLai?: string } = {},
): Promise<DongKy> {
  const k = await docKy(tx, id);
  const { tu, den, cau } = BUOC_KY[buoc];
  // Điều kiện nằm trong lệnh ghi: hai người bấm cùng lúc chỉ một người chuyển được.
  const { count } = await tx.kyBaoCao.updateMany({
    where: { id, trangThai: tu },
    data: { ...them, trangThai: den, capNhatLuc: bayGio() },
  });
  if (count !== 1) throw invalidState(cau);
  await ghiNhatKyKy(tx, `ky.${buoc}`, nguoi, k);
  return { ...k, ...them, trangThai: den };
}

export function taoKyService(db: Db) {
  /** Cho `GET /api/ky`: cũ trước mới sau; chỉ người quản lý kỳ thấy kỳ chưa mở. */
  async function danhSach(nguoi: NguoiThucHien): Promise<KyBaoCao[]> {
    doiHoiQuyen(nguoi, 'ky.xem');
    const quanLy = coQuyen(nguoi.quyen, 'ky.quan_ly');
    const xemLyDo = quanLy || coQuyen(nguoi.quyen, 'du_lieu.xem_tat_ca');
    const ds = await db.kyBaoCao.findMany({ where: quanLy ? {} : { trangThai: { not: 'CHUA_MO' } } });
    return ds.sort(theoThuTuKy).map((k) => sangKy(k, xemLyDo));
  }

  async function tao(vao: { nam: number; quy: number; hanNop?: Ngay | undefined }, nguoi: NguoiThucHien): Promise<KyBaoCao> {
    doiHoiQuyen(nguoi, 'ky.quan_ly');
    const { nam, quy } = vao;
    if (!laNamKy(nam)) throw fieldError('nam', `Năm phải từ ${NAM_KY_DAU} đến ${NAM_KY_CUOI}.`);
    if (!laQuy(quy)) throw fieldError('quy', 'Quý phải từ 1 đến 4.');
    const macDinh = ngayCuaQuy(nam, quy);
    const loi = vao.hanNop === undefined ? null : loiHanNop(vao.hanNop, macDinh.denNgay);
    if (loi) throw fieldError('hanNop', loi);
    const luc = bayGio();
    try {
      return await giaoDich(db, async (tx) => {
        const k = await tx.kyBaoCao.create({
          data: {
            ...macDinh,
            ...(vao.hanNop === undefined ? {} : { hanNop: vao.hanNop }),
            loai: 'QUY',
            nam,
            quy,
            trangThai: 'CHUA_MO',
            taoLuc: luc,
            capNhatLuc: luc,
          },
        });
        await ghiNhatKyKy(tx, 'ky.tao', nguoi, k, { hanNop: k.hanNop });
        return sangKy(k, true);
      });
    } catch (e) {
      throw laLoiTrungKhoa(e) ? conflict(`${tenKy({ loai: 'QUY', nam, quy, denNgay: macDinh.denNgay })} đã có trong danh sách.`) : e;
    }
  }

  async function suaHan(id: number, vao: { hanNop: Ngay }, nguoi: NguoiThucHien): Promise<KyBaoCao> {
    doiHoiQuyen(nguoi, 'ky.quan_ly');
    return giaoDich(db, async (tx) => {
      const k = await docKy(tx, id);
      if (k.trangThai === 'DA_KHOA') throw invalidState('Kỳ này đã khóa nên không sửa hạn nộp được. Mở lại kỳ trước.');
      const loi = loiHanNop(vao.hanNop, k.denNgay);
      if (loi) throw fieldError('hanNop', loi);
      if (vao.hanNop === k.hanNop) return sangKy(k, true);
      const moi = await tx.kyBaoCao.update({ where: { id }, data: { hanNop: vao.hanNop, capNhatLuc: bayGio() } });
      await ghiNhatKyKy(tx, 'ky.sua_han', nguoi, moi, { hanNopCu: k.hanNop, hanNop: moi.hanNop });
      return sangKy(moi, true);
    });
  }

  async function chuyen(id: number, buoc: BuocKy, nguoi: NguoiThucHien, lyDo?: string): Promise<KyBaoCao> {
    doiHoiQuyen(nguoi, 'ky.quan_ly');
    return giaoDich(db, async (tx) => {
      const k = await docKy(tx, id);
      if (k.trangThai !== BUOC_KY[buoc].tu) throw invalidState(BUOC_KY[buoc].cau);
      if (buoc !== 'mo_lai') return sangKy(await chuyenKy(tx, id, buoc, nguoi), true);
      const lyDoMoLai = gonDoanVan(lyDo);
      if (lyDoMoLai === null) throw fieldError('lyDo', 'Ghi lý do mở lại kỳ.');
      if (lyDoMoLai.length > LY_DO_MO_LAI_TOI_DA) throw fieldError('lyDo', `Chỉ viết tối đa ${LY_DO_MO_LAI_TOI_DA} ký tự.`);
      return sangKy(await chuyenKy(tx, id, buoc, nguoi, { lyDoMoLai }), true);
    });
  }

  return {
    danhSach,
    tao,
    suaHan,
    mo: (id: number, nguoi: NguoiThucHien): Promise<KyBaoCao> => chuyen(id, 'mo', nguoi),
    khoa: (id: number, nguoi: NguoiThucHien): Promise<KyBaoCao> => chuyen(id, 'khoa', nguoi),
    /** Lý do lưu ở kỳ, không vào nhật ký. */
    moLai: (id: number, vao: { lyDo: string }, nguoi: NguoiThucHien): Promise<KyBaoCao> => chuyen(id, 'mo_lai', nguoi, vao.lyDo),
  };
}
export type KyService = ReturnType<typeof taoKyService>;
