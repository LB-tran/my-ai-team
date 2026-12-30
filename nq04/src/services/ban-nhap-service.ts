// Nội dung đang nhập dở, tự lưu (ARCHITECTURE.md mục 17.3.10, 17.11.7, 19.12). Máy chủ không hiểu nội dung, chỉ cất và trả lại
// cho đúng tài khoản đã gửi.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { kyCuaKhoa, laKhoaBanNhap, laKhoaTaiSanMoi, nhiemVuCuaKhoa, taiSanCuaKhoa } from '@/core/ban-nhap';
import { fieldError, notFound, payloadTooLarge } from '@/core/errors';
import type { BanNhap } from '@/core/kieu';
import { coQuyen } from '@/core/permissions';
import { bayGio } from '@/core/thoi-gian';
import type { Prisma } from '@/models/db';
import { docPhamViDonVi } from './danh-muc-service';
import { giaoDich } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { sangBanNhap } from './mappers';

export const BAN_NHAP_TOI_DA_BYTE = 64 * 1024;
const DO_SAU_TOI_DA = 5;
const SO_BAN_TOI_DA = 30;

/** Tầng ngoài cùng là 1. Dừng ngay khi quá sâu nên không tràn ngăn xếp. */
function kiemCay(v: unknown, tang: number): void {
  if (typeof v === 'string') {
    if (v.includes('\0')) throw fieldError('duLieu', 'Bản nháp có ký tự không hợp lệ.');
    return;
  }
  if (typeof v !== 'object' || v === null) return;
  if (tang > DO_SAU_TOI_DA) throw fieldError('duLieu', `Bản nháp lồng quá ${DO_SAU_TOI_DA} tầng.`);
  for (const [k, x] of Object.entries(v)) {
    kiemCay(k, tang);
    kiemCay(x, tang + 1);
  }
}

/** Mục phải của đơn vị người gọi và còn sửa được. Mọi trường hợp khác cùng một câu, để không lộ mục có tồn tại hay không. */
async function doiHoiMucSuaDuoc(kho: Tx, id: number, nguoi: NguoiThucHien): Promise<void> {
  const { donViId } = nguoi;
  const co = donViId !== null && (await kho.mucTaiSan.count({ where: { id, donViId, boLuc: null, gopVaoId: null } })) > 0;
  if (!co) throw notFound('Không tìm thấy mục này.');
}

export function taoBanNhapService(db: Db) {
  /** Khóa đúng dạng, và việc (kỳ báo cáo quý, mục dự án, nhà đất) trong khóa phải là của đơn vị mình; ngoài phạm vi coi như không có. */
  async function doiHoiKhoa(khoa: string, nguoi: NguoiThucHien): Promise<void> {
    if (!laKhoaBanNhap(khoa)) throw fieldError('khoa', 'Mã bản nháp không hợp lệ.');
    const mucId = taiSanCuaKhoa(khoa);
    if (mucId !== null || laKhoaTaiSanMoi(khoa)) {
      doiHoiQuyen(nguoi, 'tai_san.cua_minh');
      if (mucId !== null) await doiHoiMucSuaDuoc(db, mucId, nguoi);
      return;
    }
    const laDonVi = nguoi.donViId !== null && coQuyen(nguoi.quyen, 'viec.cua_minh');
    const kyId = kyCuaKhoa(khoa);
    if (kyId !== null) {
      const co = laDonVi && (await db.kyBaoCao.count({ where: { id: kyId, loai: 'QUY', trangThai: { not: 'CHUA_MO' } } })) > 0;
      if (!co) throw notFound('Không tìm thấy kỳ báo cáo này.');
      return;
    }
    const nhiemVuId = nhiemVuCuaKhoa(khoa);
    if (nhiemVuId === null) return;
    const viec = laDonVi ? (await docPhamViDonVi(db, nguoi.donViId!)).viec : [];
    if (!viec.some((v) => v.id === nhiemVuId && v.hanNgay !== null)) throw notFound('Không tìm thấy việc này.');
  }

  async function lay(khoa: string, nguoi: NguoiThucHien): Promise<BanNhap> {
    await doiHoiKhoa(khoa, nguoi);
    const b = await db.banNhap.findUnique({ where: { taiKhoanId_khoa: { taiKhoanId: nguoi.taiKhoanId, khoa } } });
    if (!b) throw notFound('Không có bản nháp.');
    return sangBanNhap(b);
  }

  async function luu(khoa: string, duLieu: unknown, nguoi: NguoiThucHien): Promise<BanNhap> {
    await doiHoiKhoa(khoa, nguoi);
    if (typeof duLieu !== 'object' || duLieu === null || Array.isArray(duLieu)) {
      throw fieldError('duLieu', 'Bản nháp phải là một đối tượng.');
    }
    kiemCay(duLieu, 1);
    if (Buffer.byteLength(JSON.stringify(duLieu)) > BAN_NHAP_TOI_DA_BYTE) throw payloadTooLarge('Bản nháp vượt quá 64 KB.');
    const { taiKhoanId } = nguoi;
    const noiDung = { duLieu: duLieu as Prisma.InputJsonObject, capNhatLuc: bayGio() };
    const mucId = taiSanCuaKhoa(khoa);
    return giaoDich(db, async (tx) => {
      // Mục vừa bị bỏ hoặc bị gộp thì nháp đã xóa; không được ghi lại.
      if (mucId !== null) await doiHoiMucSuaDuoc(tx, mucId, nguoi);
      const b = await tx.banNhap.upsert({
        where: { taiKhoanId_khoa: { taiKhoanId, khoa } },
        create: { taiKhoanId, khoa, ...noiDung },
        update: noiDung,
      });
      const thua = await tx.banNhap.findMany({
        where: { taiKhoanId, id: { not: b.id } },
        orderBy: [{ capNhatLuc: 'desc' }, { id: 'desc' }],
        skip: SO_BAN_TOI_DA - 1,
        select: { id: true },
      });
      if (thua.length > 0) await tx.banNhap.deleteMany({ where: { id: { in: thua.map((t) => t.id) } } });
      return sangBanNhap(b);
    });
  }

  /** Không có thì thôi: xóa hai lần vẫn thành công. */
  async function xoa(khoa: string, nguoi: NguoiThucHien): Promise<void> {
    await doiHoiKhoa(khoa, nguoi);
    await giaoDich(db, (tx) => tx.banNhap.deleteMany({ where: { taiKhoanId: nguoi.taiKhoanId, khoa } }));
  }

  return { lay, luu, xoa };
}
export type BanNhapService = ReturnType<typeof taoBanNhapService>;
