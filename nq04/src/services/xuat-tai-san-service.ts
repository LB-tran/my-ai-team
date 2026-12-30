// Xuất Excel danh mục dự án, nhà đất cho Ban (ARCHITECTURE.md mục 19.3.10).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { invalidState } from '@/core/errors';
import { hienNgay, homNay } from '@/core/ngay';
import { TEN_LOAI_TAI_SAN, TEN_PHUONG_AN, TEN_TINH_TRANG_TAI_SAN } from '@/core/nhan';
import { quaHanXuLy } from '@/core/tai-san';
import { soChuoi } from '@/models/repositories/phan-trang';
import { ghiNhatKy } from './audit-service';
import { taoTepExcel } from './bang-tinh';
import type { TepExcel } from './bang-tinh';
import { giaoDich } from './giao-dich';
import type { Db } from './giao-dich';
import { cotDonViTomTat } from './mappers';
import { dieuKienLoc, khopTuKhoa, theoThuTuXuat } from './tai-san-service';
import type { LocTaiSan } from './tai-san-service';

export const SO_DONG_XUAT_TOI_DA = 20_000;

/** Cột và bề rộng. */
const COT = [
  ['Mã', 11],
  ['Loại', 18],
  ['Tên', 40],
  ['Địa bàn (xã, phường)', 30],
  ['Đơn vị phải xử lý', 30],
  ['Hiện trạng, nguyên nhân', 60],
  ['Phương án xử lý', 28],
  ['Hạn xử lý xong', 14],
  ['Ngày xử lý xong', 14],
  ['Tình trạng', 20],
  ['Quá hạn xử lý', 12],
] as const;

export function taoXuatTaiSanService(db: Db) {
  /** Theo bộ lọc đang chọn; mỗi mục đúng một dòng dù nằm trên nhiều xã. */
  async function xuatExcel(loc: LocTaiSan, nguoi: NguoiThucHien): Promise<TepExcel> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const hn = homNay();
    const where = dieuKienLoc(loc, hn);
    // Đọc cột nhẹ trước: quá trần thì từ chối mà không phải nạp hết nội dung vào bộ nhớ.
    const khop = (await db.mucTaiSan.findMany({ where, select: { id: true, ma: true, ten: true } })).filter(khopTuKhoa(loc.tuKhoa));
    if (khop.length > SO_DONG_XUAT_TOI_DA) {
      const [so, tran] = [khop.length, SO_DONG_XUAT_TOI_DA].map((n) => n.toLocaleString('vi-VN'));
      throw invalidState(`Có ${so} mục, quá ${tran} dòng của một tệp. Chọn thêm bộ lọc rồi xuất lại.`);
    }
    const chon = new Set(khop.map((m) => m.id));
    const muc = (
      await db.mucTaiSan.findMany({
        where,
        select: {
          id: true,
          ma: true,
          loai: true,
          ten: true,
          hienTrang: true,
          phuongAn: true,
          phuongAnKhac: true,
          hanXuLy: true,
          ngayXuLyXong: true,
          tinhTrang: true,
          donVi: { select: cotDonViTomTat },
          diaBan: { select: { diaBan: { select: { ten: true } } } },
        },
      })
    )
      .filter((m) => chon.has(m.id))
      .sort(theoThuTuXuat);

    const coMau = (await db.donVi.count({ where: { laMau: true } })) > 0;
    const dauTrang = coMau ? [['Số liệu minh họa']] : [];
    const noiDung = await taoTepExcel([
      {
        ten: 'Danh mục',
        rong: COT.map(([, rong]) => rong),
        dam: [...dauTrang.keys(), dauTrang.length],
        dong: [
          ...dauTrang,
          COT.map(([ten]) => ten),
          ...muc.map((m) => [
            m.ma,
            TEN_LOAI_TAI_SAN[m.loai],
            m.ten,
            m.diaBan.map((d) => d.diaBan.ten).sort(soChuoi).join('; '),
            m.donVi.ten,
            m.hienTrang,
            m.phuongAn === 'KHAC' && m.phuongAnKhac ? `${TEN_PHUONG_AN.KHAC}: ${m.phuongAnKhac}` : TEN_PHUONG_AN[m.phuongAn],
            m.hanXuLy && hienNgay(m.hanXuLy),
            m.ngayXuLyXong && hienNgay(m.ngayXuLyXong),
            TEN_TINH_TRANG_TAI_SAN[m.tinhTrang],
            quaHanXuLy(m, hn) ? 'Có' : null,
          ]),
        ],
      },
    ]);
    await giaoDich(db, (tx) => ghiNhatKy(tx, { hanhDong: 'tai_san.xuat_excel', nguoi, chiTiet: { soMuc: muc.length } }));
    return { tenTep: `danh-muc-du-an-nha-dat-${hn}.xlsx`, noiDung };
  }

  return { xuatExcel };
}
export type XuatTaiSanService = ReturnType<typeof taoXuatTaiSanService>;
