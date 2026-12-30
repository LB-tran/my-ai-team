// Quản trị biểu số liệu quý: thêm, sửa, ẩn, hiện lại ô số (ARCHITECTURE.md mục 21.4).
// Quản trị chỉ nhận số đếm đơn vị, không bao giờ nhận số liệu của đơn vị.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { CAU_O_HE_THONG, cauDaGuiKyNay, kiemChiTieu, kyBatDauDuoc, laOHeThong, maOKeTiep } from '@/core/danh-muc';
import type { NoiDungChiTieu } from '@/core/danh-muc';
import { conflict, fieldError, invalidState, notFound } from '@/core/errors';
import type { BieuSoRieng } from '@/core/kieu';
import type { BieuSoLieuQuanTri, ChiTieuQuanTri, VaoSuaChiTieu, VaoThemChiTieu, XemTruocChiTieu } from '@/core/kieu-quan-tri';
import type { HanhDong } from '@/core/nhan';
import { bayGio } from '@/core/thoi-gian';
import { phanLoaiDonVi } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from './audit-service';
import { docNhom } from './danh-muc-service';
import { DA_DOI_NOI_KHAC } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { docMucViecRieng, isoHoacNull, sangChiTieu } from './mappers';
import { DA_GUI, chonKyBatDau, docCacKyQuy, ghiQuanTri, tomTatKy, truocSau } from './quan-tri-chung';
import { giaTriDat } from './viec-service';

const KHONG_CO_O = 'Không tìm thấy ô số liệu này.';
const CAU_DA_CO_SO = 'Ô này đã có số liệu nên không đổi được mã, kiểu, biểu. Ẩn ô này rồi thêm ô mới.';

type DongChiTieu = Prisma.ChiTieuGetPayload<object>;

const layNoiDung = (x: NoiDungChiTieu): NoiDungChiTieu => ({
  ma: x.ma,
  ten: x.ten,
  donViTinh: x.donViTinh,
  kieu: x.kieu,
  bieuSoRieng: x.bieuSoRieng,
  canCu: x.canCu,
  aiBao: x.aiBao,
});

export function taoQuanTriChiTieuService(db: Db) {
  async function doc(kho: Tx): Promise<BieuSoLieuQuanTri> {
    const cacKy = await docCacKyQuy(kho);
    const ky = new Map(cacKy.map((k) => [k.id, tomTatKy(k)]));
    const ds = await kho.chiTieu.findMany({ orderBy: { thuTu: 'asc' } });
    const baoCao = await kho.baoCaoKy.findMany({ select: { id: true, donViId: true, kyId: true, trangThai: true } });
    const donViCua = new Map(baoCao.map((b) => [b.id, b.donViId]));
    // Có dòng mà giá trị trống là "chưa có số liệu" kèm lý do: vẫn là dữ liệu đơn vị đã nhập.
    const coDong = new Set<number>();
    const coSo = new Map<number, Set<number>>();
    for (const s of await kho.soLieu.groupBy({ by: ['chiTieuId', 'baoCaoKyId'], _count: { giaTri: true } })) {
      coDong.add(s.chiTieuId);
      if (s._count.giaTri === 0) continue;
      const cua = coSo.get(s.chiTieuId) ?? new Set<number>();
      coSo.set(s.chiTieuId, cua.add(donViCua.get(s.baoCaoKyId)!));
    }
    const cacMa = ds.map((c) => c.ma);
    const ma = (b: BieuSoRieng | null): string | null => maOKeTiep(b, cacMa);
    const batDau = kyBatDauDuoc(cacKy);
    const daCoGui = new Set(baoCao.filter((b) => DA_GUI.includes(b.trangThai)).map((b) => b.kyId));
    return {
      chiTieu: ds.map((c) => {
        const laHeThong = laOHeThong(c.ma);
        return {
          ...sangChiTieu(c),
          tuKy: c.tuKyId === null ? null : (ky.get(c.tuKyId) ?? null),
          anTuLuc: isoHoacNull(c.anTuLuc),
          laHeThong,
          soDonViCoSo: coSo.get(c.id)?.size ?? 0,
          suaDuocMaKieuBieu: !laHeThong && !coDong.has(c.id),
          phienBan: c.phienBan,
        };
      }),
      maKeTiep: { CHUNG: ma(null), CONG_AN: ma('CONG_AN'), VIEN_KIEM_SAT: ma('VIEN_KIEM_SAT'), TOA_AN: ma('TOA_AN') },
      kyBatDau: { cacKy: batDau.map(tomTatKy), macDinhId: batDau.find((k) => !daCoGui.has(k.id))?.id ?? null },
    };
  }

  async function danhSach(nguoi: NguoiThucHien): Promise<BieuSoLieuQuanTri> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    return doc(db);
  }

  const docMot = async (tx: Tx, id: number): Promise<ChiTieuQuanTri> => (await doc(tx)).chiTieu.find((c) => c.id === id)!;

  async function docDong(tx: Tx, id: number): Promise<DongChiTieu> {
    const c = await tx.chiTieu.findUnique({ where: { id } });
    if (!c) throw notFound(KHONG_CO_O);
    return c;
  }

  async function tinhAnhHuong(kho: Tx, bieuSoRieng: BieuSoRieng | null, kyId: number): Promise<XemTruocChiTieu> {
    const nhom = await docNhom(kho);
    const phaiNhap = (await kho.donVi.findMany({ select: { id: true, mucViecRieng: true, bieuSoRieng: true } })).filter(
      (d) => phanLoaiDonVi(docMucViecRieng(d.mucViecRieng), nhom).nhapSo && (bieuSoRieng === null || d.bieuSoRieng === bieuSoRieng),
    );
    const daGui = new Set(
      (await kho.baoCaoKy.findMany({ where: { kyId, trangThai: { in: DA_GUI } }, select: { donViId: true } })).map((b) => b.donViId),
    );
    const soDonViDaGui = phaiNhap.filter((d) => daGui.has(d.id)).length;
    return { soDonViPhaiNhap: phaiNhap.length, soDonViDaGui, cau: soDonViDaGui > 0 ? [cauDaGuiKyNay(soDonViDaGui)] : [] };
  }

  /** Không ghi gì. Ảnh hưởng của ô mới theo biểu và kỳ bắt đầu đang chọn. */
  async function xemTruoc(vao: { bieuSoRieng: BieuSoRieng | null; tuKyId: number }, nguoi: NguoiThucHien): Promise<XemTruocChiTieu> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    const ky = chonKyBatDau(await docCacKyQuy(db), vao.tuKyId);
    return tinhAnhHuong(db, vao.bieuSoRieng, ky.id);
  }

  async function doiHoiMaMoi(tx: Tx, ma: string): Promise<void> {
    if ((await tx.chiTieu.count({ where: { ma } })) > 0) throw fieldError('ma', `Mã ${ma} đã có, kể cả khi ô đó đang ẩn. Chọn mã khác.`);
  }

  const ghiNhatKyO = (tx: Tx, hanhDong: HanhDong, nguoi: NguoiThucHien, id: number, ma: string, them: Record<string, unknown>): Promise<void> =>
    ghiNhatKy(tx, { hanhDong, nguoi, doiTuong: `chi_tieu:${id}`, chiTiet: { maO: ma, ...them } });

  const them = (vao: VaoThemChiTieu, nguoi: NguoiThucHien): Promise<ChiTieuQuanTri> =>
    ghiQuanTri(db, nguoi, async (tx) => {
      const noiDung = giaTriDat(kiemChiTieu(layNoiDung(vao)));
      await doiHoiMaMoi(tx, noiDung.ma);
      const ky = chonKyBatDau(await docCacKyQuy(tx), vao.tuKyId);
      const { soDonViDaGui } = await tinhAnhHuong(tx, noiDung.bieuSoRieng, ky.id);
      const cuoi = await tx.chiTieu.aggregate({ _max: { thuTu: true } });
      const luc = bayGio();
      const { id } = await tx.chiTieu.create({
        data: { ...noiDung, tuKyId: ky.id, thuTu: (cuoi._max.thuTu ?? 0) + 1, taoLuc: luc, capNhatLuc: luc },
      });
      await ghiNhatKyO(tx, 'danh_muc.them_o', nguoi, id, noiDung.ma, { ...noiDung, tuKy: ky.ten, soDonViDaGui });
      return docMot(tx, id);
    });

  async function ghi(tx: Tx, c: DongChiTieu, data: Prisma.ChiTieuUncheckedUpdateManyInput): Promise<void> {
    const { count } = await tx.chiTieu.updateMany({
      where: { id: c.id, phienBan: c.phienBan },
      data: { ...data, phienBan: { increment: 1 }, capNhatLuc: bayGio() },
    });
    if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
  }

  /** Không đổi kỳ bắt đầu. Không đổi gì thì không ghi, không vào nhật ký. */
  const sua = (id: number, vao: VaoSuaChiTieu, nguoi: NguoiThucHien): Promise<ChiTieuQuanTri> =>
    ghiQuanTri(db, nguoi, async (tx) => {
      const cu = await docDong(tx, id);
      if (cu.phienBan !== vao.phienBan) throw conflict(DA_DOI_NOI_KHAC);
      const moi = giaTriDat(kiemChiTieu(layNoiDung(vao)));
      if (moi.ma !== cu.ma || moi.kieu !== cu.kieu || moi.bieuSoRieng !== cu.bieuSoRieng) {
        if (laOHeThong(cu.ma)) throw invalidState(CAU_O_HE_THONG);
        if ((await tx.soLieu.count({ where: { chiTieuId: id } })) > 0) throw invalidState(CAU_DA_CO_SO);
      }
      if (moi.ma !== cu.ma) await doiHoiMaMoi(tx, moi.ma);
      const doi = truocSau(layNoiDung(cu), moi);
      if (doi) {
        await ghi(tx, cu, moi);
        await ghiNhatKyO(tx, 'danh_muc.sua_o', nguoi, id, cu.ma, doi);
      }
      return docMot(tx, id);
    });

  const datAn = (id: number, an: boolean, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<ChiTieuQuanTri> =>
    ghiQuanTri(db, nguoi, async (tx) => {
      const cu = await docDong(tx, id);
      if (cu.phienBan !== vao.phienBan) throw conflict(DA_DOI_NOI_KHAC);
      if (an && laOHeThong(cu.ma)) throw invalidState(CAU_O_HE_THONG);
      if ((cu.anTuLuc !== null) === an) throw invalidState(an ? 'Ô này đã ẩn từ trước.' : 'Ô này đang hiện, không có gì để hiện lại.');
      await ghi(tx, cu, { anTuLuc: an ? bayGio() : null });
      const ket = await docMot(tx, id);
      await ghiNhatKyO(tx, an ? 'danh_muc.an_o' : 'danh_muc.hien_o', nguoi, id, cu.ma, {
        soDonViCoSo: ket.soDonViCoSo,
        truoc: { anTuLuc: isoHoacNull(cu.anTuLuc) },
        sau: { anTuLuc: ket.anTuLuc },
      });
      return ket;
    });

  return {
    danhSach,
    xemTruoc,
    them,
    sua,
    an: (id: number, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<ChiTieuQuanTri> => datAn(id, true, vao, nguoi),
    hien: (id: number, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<ChiTieuQuanTri> => datAn(id, false, vao, nguoi),
  };
}
export type QuanTriChiTieuService = ReturnType<typeof taoQuanTriChiTieuService>;
