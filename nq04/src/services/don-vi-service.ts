// Đọc một đơn vị, có kiểm phạm vi (ARCHITECTURE.md mục 4).
import type { NguoiThucHien } from '@/auth/context';
import { forbidden, notFound } from '@/core/errors';
import type { DonVi } from '@/core/kieu';
import { coQuyen } from '@/core/permissions';
import { docNhom } from './danh-muc-service';
import type { Db } from './giao-dich';
import { kemTaiKhoan, sangDonVi } from './mappers';

const KHONG_TIM_THAY = 'Không tìm thấy đơn vị.';

export function taoDonViService(db: Db) {
  /** Ngoài phạm vi và không tồn tại cho cùng một kết quả, để không lộ đơn vị đó có thật. */
  async function lay(id: number, nguoi: NguoiThucHien): Promise<DonVi> {
    const laCuaMinh = nguoi.donViId === id && coQuyen(nguoi.quyen, 'don_vi.xem_cua_minh');
    if (!laCuaMinh && !coQuyen(nguoi.quyen, 'don_vi.xem_tat_ca')) throw notFound(KHONG_TIM_THAY);
    const d = await db.donVi.findUnique({ where: { id }, include: kemTaiKhoan });
    if (!d) throw notFound(KHONG_TIM_THAY);
    return sangDonVi(d, laCuaMinh || nguoi.quyen === 'QUAN_TRI', await docNhom(db));
  }

  async function layCuaToi(nguoi: NguoiThucHien): Promise<DonVi> {
    if (!coQuyen(nguoi.quyen, 'don_vi.xem_cua_minh')) throw forbidden();
    if (nguoi.donViId === null) throw notFound(KHONG_TIM_THAY);
    return lay(nguoi.donViId, nguoi);
  }

  return { lay, layCuaToi };
}
export type DonViService = ReturnType<typeof taoDonViService>;
