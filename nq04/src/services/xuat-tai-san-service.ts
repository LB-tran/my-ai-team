// Xuất Excel danh mục dự án, nhà đất cho Ban (ARCHITECTURE.md mục 19.3.10).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { invalidState } from '@/core/errors';
import { CAC_LOAI_TAI_SAN } from '@/core/kieu';
import { hienNgay, homNay } from '@/core/ngay';
import { TEN_LOAI_TAI_SAN, TEN_PHUONG_AN, TEN_TINH_TRANG_TAI_SAN } from '@/core/nhan';
import { quaHanXuLy } from '@/core/tai-san';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from './audit-service';
import { nhuong, taoTepExcel } from './bang-tinh';
import type { TepExcel } from './bang-tinh';
import { giaoDich } from './giao-dich';
import type { Db } from './giao-dich';
import { dieuKienLoc, docBangDonVi, docDiaBanCuaMuc, khopTuKhoa, xepTheoMa } from './tai-san-service';
import type { LocTaiSan } from './tai-san-service';

export const SO_DONG_XUAT_TOI_DA = 20_000;
/** Mỗi lượt đọc bấy nhiêu mục rồi nhường máy chủ trả lời người khác. */
const MOI_LUOT = 2000;

const cotXuat = {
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
  donViId: true,
} as const satisfies Prisma.MucTaiSanSelect;
type MucXuat = Prisma.MucTaiSanGetPayload<{ select: typeof cotXuat }>;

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
    const doc: MucXuat[] = [];
    for (let sau = 0; ; ) {
      const luot = await db.mucTaiSan.findMany({ where: { AND: [where, { id: { gt: sau } }] }, select: cotXuat, orderBy: { id: 'asc' }, take: MOI_LUOT });
      for (const m of luot) if (chon.has(m.id)) doc.push(m);
      if (luot.length < MOI_LUOT) break;
      sau = luot.at(-1)!.id;
      await nhuong();
    }
    // Loại, loại đơn vị, tên đơn vị, mã.
    const bang = await docBangDonVi(db);
    const hang = new Map(bang.theoThuTu.map((d, i) => [d.id, i]));
    const tenDonVi = new Map(bang.theoThuTu.map((d) => [d.id, d.ten]));
    const muc = xepTheoMa(doc).sort(
      (a, b) => CAC_LOAI_TAI_SAN.indexOf(a.loai) - CAC_LOAI_TAI_SAN.indexOf(b.loai) || hang.get(a.donViId)! - hang.get(b.donViId)!,
    );
    const diaBanCua = await docDiaBanCuaMuc(db, muc.map((m) => m.id));
    await nhuong();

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
            bang.sapDiaBan(diaBanCua.get(m.id)).map((d) => d.ten).join('; '),
            tenDonVi.get(m.donViId)!,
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
