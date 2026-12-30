// Phần chung của các lệnh quản trị danh mục, ngưỡng, sửa đơn vị (ARCHITECTURE.md mục 21).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { CAU_CHUA_CO_KY, CAU_KY_KHONG_CHON_DUOC, kyBatDauDuoc } from '@/core/danh-muc';
import { fieldError, invalidState } from '@/core/errors';
import type { KyBaoCao, TrangThaiBaoCao } from '@/core/kieu';
import type { KyTomTat } from '@/core/kieu-quan-tri';
import { giaoDichPhienBan } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { sangKy } from './mappers';
import { doiHoiMauChiTrenMau } from './viec-service';

export const DA_GUI: TrangThaiBaoCao[] = ['DA_GUI', 'DA_XAC_NHAN'];

/** Mọi lệnh ghi danh mục: kiểm quyền, rồi chặn tài khoản mẫu vì danh mục là dữ liệu thật. */
export async function ghiQuanTri<T>(db: Db, nguoi: NguoiThucHien, viec: (tx: Tx) => Promise<T>): Promise<T> {
  doiHoiQuyen(nguoi, 'danh_muc.sua');
  return giaoDichPhienBan(db, async (tx) => {
    await doiHoiMauChiTrenMau(tx, nguoi, [{ laMau: false }]);
    return viec(tx);
  });
}

export const docCacKyQuy = async (kho: Tx): Promise<KyBaoCao[]> =>
  (await kho.kyBaoCao.findMany({ where: { loai: 'QUY' }, orderBy: { denNgay: 'asc' } })).map((k) => sangKy(k, false));

export const tomTatKy = (k: KyBaoCao): KyTomTat => ({ id: k.id, ten: k.ten, trangThai: k.trangThai });

/** Kỳ bắt đầu người dùng chọn, hoặc kỳ mặc định khi bỏ trống. `macDinh` undefined: bắt buộc chọn. */
export function chonKyBatDau(cacKy: readonly KyBaoCao[], tuKyId: number | null | undefined, macDinh?: KyBaoCao | null): KyBaoCao {
  const duoc = kyBatDauDuoc(cacKy);
  if (duoc.length === 0) throw invalidState(CAU_CHUA_CO_KY);
  if (tuKyId == null) {
    if (macDinh) return macDinh;
    throw fieldError('tuKyId', 'Chọn kỳ bắt đầu.');
  }
  const ky = duoc.find((k) => k.id === tuKyId);
  if (!ky) throw fieldError('tuKyId', CAU_KY_KHONG_CHON_DUOC);
  return ky;
}

/** Chỉ các trường khác nhau, để nhật ký ghi trước và sau; null khi không đổi gì. */
export function truocSau<T extends object>(cu: T, moi: T): { truoc: Partial<T>; sau: Partial<T> } | null {
  const khoa = (Object.keys(moi) as (keyof T)[]).filter((k) => JSON.stringify(cu[k]) !== JSON.stringify(moi[k]));
  if (khoa.length === 0) return null;
  const lay = (x: T): Partial<T> => Object.fromEntries(khoa.map((k) => [k, x[k]])) as Partial<T>;
  return { truoc: lay(cu), sau: lay(moi) };
}
