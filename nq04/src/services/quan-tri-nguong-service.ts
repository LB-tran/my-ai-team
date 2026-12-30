// Quản trị sáu ngưỡng cảnh báo (ARCHITECTURE.md mục 21.5). Cảnh báo tính lại mỗi lần mở trang nên sửa là có hiệu lực ngay.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { NGUONG_MAC_DINH } from '@/core/canh-bao';
import type { NguongCanhBao } from '@/core/canh-bao';
import { cungNguong, kiemNguong } from '@/core/danh-muc';
import { conflict } from '@/core/errors';
import type { NguongQuanTri, VaoSuaNguong } from '@/core/kieu-quan-tri';
import { bayGio } from '@/core/thoi-gian';
import { ghiNhatKy } from './audit-service';
import { docNguong, sangKhoaNguong } from './cau-hinh-service';
import { DA_DOI_NOI_KHAC } from './giao-dich';
import type { Db } from './giao-dich';
import { ghiQuanTri } from './quan-tri-chung';
import { giaTriDat } from './viec-service';

export function taoQuanTriNguongService(db: Db) {
  const traVe = (nguong: NguongCanhBao): NguongQuanTri => ({ nguong, macDinh: NGUONG_MAC_DINH });

  async function doc(nguoi: NguoiThucHien): Promise<NguongQuanTri> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    return traVe(await docNguong(db));
  }

  /** `dangCo`: sáu giá trị trang đã đọc; khác với CSDL thì người khác vừa sửa. */
  const sua = (vao: VaoSuaNguong, nguoi: NguoiThucHien): Promise<NguongQuanTri> =>
    ghiQuanTri(db, nguoi, async (tx) => {
      const cu = await docNguong(tx);
      if (!cungNguong(cu, vao.dangCo)) throw conflict(DA_DOI_NOI_KHAC);
      const moi = giaTriDat(kiemNguong(vao.nguong));
      if (cungNguong(cu, moi)) return traVe(cu);
      const phan = { capNhatLuc: bayGio(), capNhatBoiId: nguoi.taiKhoanId };
      for (const [khoa, giaTri] of sangKhoaNguong(moi)) {
        await tx.cauHinh.upsert({ where: { khoa }, create: { khoa, giaTri, ...phan }, update: { giaTri, ...phan } });
      }
      await ghiNhatKy(tx, { hanhDong: 'cau_hinh.sua', nguoi, doiTuong: 'cau_hinh:nguong', chiTiet: { truoc: cu, sau: moi } });
      return traVe(moi);
    });

  return {
    doc,
    sua,
    veMacDinh: (vao: { dangCo: NguongCanhBao }, nguoi: NguoiThucHien): Promise<NguongQuanTri> =>
      sua({ dangCo: vao.dangCo, nguong: NGUONG_MAC_DINH }, nguoi),
  };
}
export type QuanTriNguongService = ReturnType<typeof taoQuanTriNguongService>;
