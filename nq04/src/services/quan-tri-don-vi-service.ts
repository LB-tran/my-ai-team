// Quản trị sửa tên, loại, mục việc riêng, biểu số riêng của đơn vị (ARCHITECTURE.md mục 21.6).
// Chỉ trả số đếm về việc đơn vị đã khai, không trả nội dung.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { boDau, chuanHoaTen, khoaTen } from '@/core/chuan-hoa';
import { CAU_DOI_LOAI, CAU_KHONG_DOI_DUOC_PHAN_NAY, kiemDonVi, loiXacNhan } from '@/core/danh-muc';
import type { NoiDungDonVi } from '@/core/danh-muc';
import { conflict, fieldError, invalidState, notFound } from '@/core/errors';
import type { DonViDeSua, VaoSuaDonVi, XemTruocDonVi } from '@/core/kieu-quan-tri';
import { TEN_LOAI_DON_VI } from '@/core/nhan';
import { bayGio } from '@/core/thoi-gian';
import { phanLoaiDonVi, viecCuaDonVi } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from './audit-service';
import { docDanhMuc, docNhom } from './danh-muc-service';
import { DA_DOI_NOI_KHAC, giaoDich, giaoDichPhienBan } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { docMucViecRieng, ghiMucViecRieng } from './mappers';
import { DA_GUI, truocSau } from './quan-tri-chung';
import { doiHoiMauChiTrenMau, giaTriDat } from './viec-service';

type DongDonVi = Prisma.DonViGetPayload<object>;

const layNoiDung = (d: DongDonVi): NoiDungDonVi => ({
  ten: d.ten,
  loai: d.loai,
  mucViecRieng: docMucViecRieng(d.mucViecRieng),
  bieuSoRieng: d.bieuSoRieng,
});
const cungMuc = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((x) => b.includes(x));

/** INFO-94: cột tìm kiếm lưu theo bộ chuẩn hóa cũ. Chỉ sửa cột này, không đổi `ten`. Trả số đơn vị đã sửa. */
export const tinhLaiTenKhongDau = (db: Db): Promise<number> =>
  giaoDich(db, async (tx) => {
    const lech = (await tx.donVi.findMany({ select: { id: true, ten: true, tenKhongDau: true, capNhatLuc: true } })).filter(
      (d) => d.tenKhongDau !== boDau(d.ten),
    );
    // Giữ `capNhatLuc`: không ai sửa đơn vị này.
    for (const d of lech) await tx.donVi.update({ where: { id: d.id }, data: { tenKhongDau: boDau(d.ten), capNhatLuc: d.capNhatLuc } });
    return lech.length;
  });

export function taoQuanTriDonViService(db: Db) {
  async function docDong(kho: Tx, id: number): Promise<DongDonVi> {
    const d = await kho.donVi.findUnique({ where: { id } });
    if (!d) throw notFound('Không tìm thấy đơn vị.');
    return d;
  }

  async function docChot(kho: Tx, donViId: number): Promise<{ daGui: boolean; daXacNhan: boolean }> {
    const dieuKien = { donViId, trangThai: { in: DA_GUI } };
    const ds = [
      ...(await kho.baoCaoKy.findMany({ where: dieuKien, select: { trangThai: true } })),
      ...(await kho.soLieuNen.findMany({ where: dieuKien, select: { trangThai: true } })),
    ];
    return { daGui: ds.length > 0, daXacNhan: ds.some((x) => x.trangThai === 'DA_XAC_NHAN') };
  }

  /** Mục đang có của đơn vị mà báo cáo đã chốt có kết quả, kể cả của việc nay đã ẩn: bỏ mục là báo cáo đó mất nội dung. */
  async function docMucKhoa(kho: Tx, d: DongDonVi): Promise<string[]> {
    const nhom = await kho.nhomNhiemVu.findMany({
      where: {
        laViecChung: false,
        nhiemVu: { some: { ketQuaViec: { some: { baoCaoKy: { donViId: d.id, trangThai: { in: DA_GUI } } } } } },
      },
      select: { muc: true },
    });
    return docMucViecRieng(d.mucViecRieng).filter((m) => nhom.some((n) => n.muc === m));
  }

  async function sangDeSua(kho: Tx, d: DongDonVi): Promise<DonViDeSua> {
    return {
      id: d.id,
      ...layNoiDung(d),
      laMau: d.laMau,
      tenCanLamSach: chuanHoaTen(d.ten) !== d.ten,
      khoaPhanSoLieu: (await docChot(kho, d.id)).daGui,
      mucViecRiengKhoa: await docMucKhoa(kho, d),
      phienBan: d.phienBan,
    };
  }

  async function doc(id: number, nguoi: NguoiThucHien): Promise<DonViDeSua> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    return sangDeSua(db, await docDong(db, id));
  }

  /** Lệnh ghi và phần xem trước cùng dùng hàm này nên không lệch nhau. */
  async function tinh(kho: Tx, d: DongDonVi, vao: NoiDungDonVi): Promise<{ moi: NoiDungDonVi; anhHuong: XemTruocDonVi }> {
    const danhMuc = await docDanhMuc(kho);
    const cacMuc = (await docNhom(kho)).filter((n) => !n.laViecChung).map((n) => n.muc);
    const cu = layNoiDung(d);
    const kiem = giaTriDat(kiemDonVi(vao, cacMuc));
    // Cùng tập mục thì giữ thứ tự đang lưu, để không thành một thay đổi giả.
    const moi = { ...kiem, mucViecRieng: cungMuc(kiem.mucViecRieng, cu.mucViecRieng) ? cu.mucViecRieng : kiem.mucViecRieng };
    const khoa = khoaTen(moi.ten);
    if ((await kho.donVi.findMany({ where: { id: { not: d.id } }, select: { ten: true } })).some((x) => khoaTen(x.ten) === khoa)) {
      throw fieldError('ten', 'Đã có đơn vị khác mang tên này.');
    }

    const viec = (muc: readonly string[]) => viecCuaDonVi(muc, danhMuc).filter((v) => v.anTuNgay === null);
    const [viecCu, viecMoi] = [viec(cu.mucViecRieng), viec(moi.mucViecRieng)];
    const idCu = new Set(viecCu.map((v) => v.id));
    const idMoi = new Set(viecMoi.map((v) => v.id));
    const bot = [...idCu].filter((x) => !idMoi.has(x));
    const cuaDonVi = { nhiemVuId: { in: bot } };
    const daKhaiBiBot = new Set(
      [
        ...(await kho.viecDonVi.findMany({ where: { donViId: d.id, ...cuaDonVi }, select: { nhiemVuId: true } })),
        ...(await kho.ketQuaViec.findMany({ where: { baoCaoKy: { donViId: d.id }, ...cuaDonVi }, select: { nhiemVuId: true } })),
      ].map((v) => v.nhiemVuId),
    ).size;

    const nhapSo = (muc: readonly string[]): boolean => phanLoaiDonVi(muc, danhMuc).nhapSo;
    const doi = <T>(tu: T, den: T): { tu: T; den: T } | null => (tu === den ? null : { tu, den });
    const doiLoai = doi(cu.loai, moi.loai);
    const doiNhapSo = doi(nhapSo(cu.mucViecRieng), nhapSo(moi.mucViecRieng));
    const doiBieuSoRieng = doi(cu.bieuSoRieng, moi.bieuSoRieng);
    const { daGui, daXacNhan } = await docChot(kho, d.id);
    const mucViecRiengKhoa = (await docMucKhoa(kho, d)).filter((m) => !moi.mucViecRieng.includes(m));
    return {
      moi,
      anhHuong: {
        soViecThem: viecMoi.filter((v) => !idCu.has(v.id)).length,
        soViecBot: bot.length,
        soViecDaKhaiBiBot: daKhaiBiBot,
        doiLoai,
        doiNhapSo,
        doiBieuSoRieng,
        mucViecRiengKhoa,
        khongLuuDuocVi: mucViecRiengKhoa.length > 0 || (daGui && (doiNhapSo || doiBieuSoRieng)) ? CAU_KHONG_DOI_DUOC_PHAN_NAY : null,
        canXacNhan: daKhaiBiBot > 0 || (doiLoai !== null && daXacNhan),
        chuoiXacNhan: chuanHoaTen(d.ten),
        cau: [
          ...(doiLoai ? [`Loại đơn vị đổi từ "${TEN_LOAI_DON_VI[doiLoai.tu]}" thành "${TEN_LOAI_DON_VI[doiLoai.den]}". ${CAU_DOI_LOAI}`] : []),
          ...(daKhaiBiBot > 0 ? [`${daKhaiBiBot} việc đơn vị đã khai sẽ thành "không còn áp dụng": chỉ xem được, không tính vào đâu.`] : []),
        ],
      },
    };
  }

  /** Không ghi gì. Nội dung sai thì báo lỗi y như khi lưu. */
  async function xemTruoc(id: number, vao: NoiDungDonVi, nguoi: NguoiThucHien): Promise<XemTruocDonVi> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    return (await tinh(db, await docDong(db, id), vao)).anhHuong;
  }

  /** Không đổi `laMau`, không đổi tên đăng nhập. Không đổi gì thì không ghi, không vào nhật ký. */
  async function sua(id: number, vao: VaoSuaDonVi, nguoi: NguoiThucHien): Promise<DonViDeSua> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    return giaoDichPhienBan(db, async (tx) => {
      const d = await docDong(tx, id);
      if (d.phienBan !== vao.phienBan) throw conflict(DA_DOI_NOI_KHAC);
      await doiHoiMauChiTrenMau(tx, nguoi, [d]);
      const { moi, anhHuong } = await tinh(tx, d, vao);
      if (anhHuong.khongLuuDuocVi) throw invalidState(anhHuong.khongLuuDuocVi);
      const doi = truocSau(layNoiDung(d), moi);
      if (!doi) return sangDeSua(tx, d);
      const loi = anhHuong.canXacNhan ? loiXacNhan(vao.xacNhan, anhHuong.chuoiXacNhan) : null;
      if (loi) throw fieldError('xacNhan', loi);
      const { count } = await tx.donVi.updateMany({
        where: { id, phienBan: d.phienBan },
        data: {
          ten: moi.ten,
          tenKhongDau: boDau(moi.ten),
          loai: moi.loai,
          mucViecRieng: ghiMucViecRieng(moi.mucViecRieng),
          bieuSoRieng: moi.bieuSoRieng,
          phienBan: { increment: 1 },
          capNhatLuc: bayGio(),
        },
      });
      if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
      const { soViecThem, soViecBot, soViecDaKhaiBiBot } = anhHuong;
      await ghiNhatKy(tx, {
        hanhDong: 'don_vi.sua',
        nguoi,
        doiTuong: `don_vi:${id}`,
        chiTiet: { maDonVi: id, tenDonVi: moi.ten, ...doi, soViecThem, soViecBot, soViecDaKhaiBiBot },
      });
      return sangDeSua(tx, await docDong(tx, id));
    });
  }

  return { doc, xemTruoc, sua };
}
export type QuanTriDonViService = ReturnType<typeof taoQuanTriDonViService>;
