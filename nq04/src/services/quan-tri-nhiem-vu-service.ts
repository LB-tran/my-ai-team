// Quản trị danh mục nhiệm vụ: thêm, sửa, ẩn, hiện lại (ARCHITECTURE.md mục 21.3).
// Quản trị chỉ nhận số đếm đơn vị, không bao giờ nhận nội dung đơn vị đã khai.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import {
  cauDaKhai,
  cauQuaHanNgay,
  cauSoDonViCoViec,
  ghepThoiHan,
  kiemNhiemVu,
  kyBatDauCuaViec,
  kyBatDauDuoc,
  loiXacNhan,
  maViecKeTiep,
} from '@/core/danh-muc';
import type { NoiDungNhiemVu } from '@/core/danh-muc';
import { conflict, fieldError, invalidState, notFound } from '@/core/errors';
import type { DanhMucQuanTri, NhiemVuQuanTri, VaoSuaNhiemVu, VaoThemNhiemVu, XemTruocNhiemVu } from '@/core/kieu-quan-tri';
import { CAU_NGAY_SAI, homNay, laNgay } from '@/core/ngay';
import type { HanhDong } from '@/core/nhan';
import { bayGio } from '@/core/thoi-gian';
import { daQuaHan, duocSuaViec, viecCuaDonVi } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from './audit-service';
import { docNhom } from './danh-muc-service';
import { DA_DOI_NOI_KHAC } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { docMucViecRieng, isoHoacNull, sangNhiemVu } from './mappers';
import { DA_GUI, chonKyBatDau, docCacKyQuy, ghiQuanTri, tomTatKy, truocSau } from './quan-tri-chung';
import { giaTriDat } from './viec-service';

const KHONG_CO_VIEC = 'Không tìm thấy nhiệm vụ này.';
const KHONG_CO_NHOM = 'Không tìm thấy nhóm việc này.';
const CAU_KHONG_DOI_CHU_KY =
  'Đã có báo cáo quý đã gửi ghi kết quả việc này nên không đổi được chu kỳ. Ẩn việc này rồi thêm việc mới với chu kỳ mới.';

type DongNhiemVu = Prisma.NhiemVuGetPayload<{ include: { nhom: true } }>;
type PhanAnhHuong = Pick<NoiDungNhiemVu, 'hanNgay' | 'chuKy' | 'batBuocBanPdf' | 'chiDanhDauMat'>;
/** `nhomId` khi thêm, `id` khi sửa. */
export type VaoXemTruocNhiemVu = PhanAnhHuong & ({ nhomId: number } | { id: number });

/** id nhóm → id các đơn vị được giao nhóm đó. */
async function docDonViTheoNhom(kho: Tx): Promise<Map<number, number[]>> {
  const nhom = (await docNhom(kho)).map((n) => ({ ...n, nhiemVu: [n.id] }));
  const ra = new Map<number, number[]>(nhom.map((n) => [n.id, []]));
  for (const d of await kho.donVi.findMany({ select: { id: true, mucViecRieng: true } })) {
    for (const nhomId of viecCuaDonVi(docMucViecRieng(d.mucViecRieng), nhom)) ra.get(nhomId)!.push(d.id);
  }
  return ra;
}

/** id việc → các đơn vị đã khai tình trạng hoặc đã ghi kết quả trong báo cáo quý. */
async function docDaKhai(kho: Tx, nhiemVuId?: number): Promise<Map<number, Set<number>>> {
  const where = nhiemVuId === undefined ? {} : { nhiemVuId };
  const ra = new Map<number, Set<number>>();
  const them = (viecId: number, donViId: number): void => {
    const s = ra.get(viecId);
    if (s) s.add(donViId);
    else ra.set(viecId, new Set([donViId]));
  };
  for (const v of await kho.viecDonVi.findMany({ where, select: { nhiemVuId: true, donViId: true } })) them(v.nhiemVuId, v.donViId);
  const donViCua = new Map((await kho.baoCaoKy.findMany({ select: { id: true, donViId: true } })).map((b) => [b.id, b.donViId]));
  for (const k of await kho.ketQuaViec.findMany({ where, select: { nhiemVuId: true, baoCaoKyId: true } })) {
    them(k.nhiemVuId, donViCua.get(k.baoCaoKyId)!);
  }
  return ra;
}

export function taoQuanTriNhiemVuService(db: Db) {
  async function doc(kho: Tx): Promise<DanhMucQuanTri> {
    const cacKy = await docCacKyQuy(kho);
    const ky = new Map(cacKy.map((k) => [k.id, tomTatKy(k)]));
    const donVi = await docDonViTheoNhom(kho);
    const daKhai = await docDaKhai(kho);
    const viec = await kho.nhiemVu.findMany({ orderBy: { thuTu: 'asc' } });
    return {
      nhom: (await docNhom(kho)).map((n) => {
        const cua = viec.filter((v) => v.nhomId === n.id);
        const soDonVi = donVi.get(n.id)!.length;
        return {
          ...n,
          soDonVi,
          maKeTiep: maViecKeTiep(n.ma, cua.map((v) => v.ma)),
          nhiemVu: cua.map((v) => ({
            ...sangNhiemVu(v, n),
            tuKy: v.tuKyId === null ? null : (ky.get(v.tuKyId) ?? null),
            anTuLuc: isoHoacNull(v.anTuLuc),
            soDonViCoViec: soDonVi,
            soDonViDaKhai: daKhai.get(v.id)?.size ?? 0,
            phienBan: v.phienBan,
          })),
        };
      }),
      kyBatDau: { cacKy: kyBatDauDuoc(cacKy).map(tomTatKy), macDinhId: kyBatDauCuaViec(cacKy)?.id ?? null },
    };
  }

  async function danhSach(nguoi: NguoiThucHien): Promise<DanhMucQuanTri> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    return doc(db);
  }

  async function docMot(tx: Tx, id: number): Promise<NhiemVuQuanTri> {
    return (await doc(tx)).nhom.flatMap((n) => n.nhiemVu).find((v) => v.id === id)!;
  }

  async function docDong(kho: Tx, id: number): Promise<DongNhiemVu> {
    const v = await kho.nhiemVu.findUnique({ where: { id }, include: { nhom: true } });
    if (!v) throw notFound(KHONG_CO_VIEC);
    return v;
  }

  /** `cu` null: việc sắp thêm vào nhóm. Lệnh ghi và phần xem trước cùng dùng hàm này nên không lệch nhau. */
  async function tinhAnhHuong(kho: Tx, nhom: { id: number; ma: string }, cu: DongNhiemVu | null, moi: PhanAnhHuong): Promise<XemTruocNhiemVu> {
    const donVi = (await docDonViTheoNhom(kho)).get(nhom.id)!;
    const ma =
      cu?.ma ??
      maViecKeTiep(nhom.ma, (await kho.nhiemVu.findMany({ where: { nhomId: nhom.id }, select: { ma: true } })).map((v) => v.ma));
    const soDonViDaKhai = cu ? ((await docDaKhai(kho, cu.id)).get(cu.id)?.size ?? 0) : 0;

    // Việc đang ẩn thì chưa đơn vị nào thấy; việc đã quá hạn từ trước thì không có gì mới.
    const hn = homNay();
    const quaHanMoi = daQuaHan(moi.hanNgay, hn) && !(cu && (cu.anTuLuc !== null || daQuaHan(cu.hanNgay, hn)));
    let soDonViQuaHanNgay = 0;
    if (quaHanMoi) {
      const trangThai = new Map(
        cu ? (await kho.viecDonVi.findMany({ where: { nhiemVuId: cu.id }, select: { donViId: true, trangThai: true } })).map((v) => [v.donViId, v.trangThai]) : [],
      );
      soDonViQuaHanNgay = donVi.filter((id) => duocSuaViec(trangThai.get(id) ?? null)).length;
    }
    const doiCachTinh =
      cu !== null &&
      (cu.hanNgay !== moi.hanNgay || cu.chuKy !== moi.chuKy || cu.batBuocBanPdf !== moi.batBuocBanPdf || cu.chiDanhDauMat !== moi.chiDanhDauMat);
    const anhHuongDaKhai = doiCachTinh && soDonViDaKhai > 0;
    return {
      ma,
      thoiHanGhi: thoiHanMoi(cu, moi),
      soDonViCoViec: donVi.length,
      soDonViQuaHanNgay,
      soDonViDaKhai,
      canXacNhan: quaHanMoi || anhHuongDaKhai,
      cau: [
        ...(cu ? [] : [cauSoDonViCoViec(donVi.length)]),
        ...(quaHanMoi ? [cauQuaHanNgay(soDonViQuaHanNgay)] : []),
        ...(anhHuongDaKhai ? [cauDaKhai(soDonViDaKhai)] : []),
      ],
    };
  }

  /** Không đổi thời hạn, chu kỳ thì giữ nguyên chữ của danh mục gốc: có việc gốc ghi theo cách riêng. */
  const thoiHanMoi = (cu: DongNhiemVu | null, moi: PhanAnhHuong): string =>
    cu && cu.hanNgay === moi.hanNgay && cu.chuKy === moi.chuKy ? cu.thoiHanGhi : ghepThoiHan(moi.hanNgay, moi.chuKy);

  function doiHoiXacNhan(a: XemTruocNhiemVu, xacNhan: string | null | undefined): void {
    const loi = a.canXacNhan ? loiXacNhan(xacNhan, a.ma) : null;
    if (loi) throw fieldError('xacNhan', loi);
  }

  async function docNhomCua(kho: Tx, nhomId: number) {
    const nhom = (await docNhom(kho)).find((n) => n.id === nhomId);
    if (!nhom) throw notFound(KHONG_CO_NHOM);
    return nhom;
  }

  /** Không ghi gì. Chưa cần gõ nội dung việc. */
  async function xemTruoc(vao: VaoXemTruocNhiemVu, nguoi: NguoiThucHien): Promise<XemTruocNhiemVu> {
    doiHoiQuyen(nguoi, 'danh_muc.sua');
    if (vao.hanNgay !== null && !laNgay(vao.hanNgay)) throw fieldError('hanNgay', CAU_NGAY_SAI);
    if ('nhomId' in vao) return tinhAnhHuong(db, await docNhomCua(db, vao.nhomId), null, vao);
    const cu = await docDong(db, vao.id);
    return tinhAnhHuong(db, cu.nhom, cu, vao);
  }

  const ghiNhatKyViec = (tx: Tx, hanhDong: HanhDong, nguoi: NguoiThucHien, id: number, ma: string, them: Record<string, unknown>): Promise<void> =>
    ghiNhatKy(tx, { hanhDong, nguoi, doiTuong: `nhiem_vu:${id}`, chiTiet: { maViec: ma, ...them } });

  const them = (vao: VaoThemNhiemVu, nguoi: NguoiThucHien): Promise<NhiemVuQuanTri> =>
    ghiQuanTri(db, nguoi, async (tx) => {
      const nhom = await docNhomCua(tx, vao.nhomId);
      const noiDung = giaTriDat(kiemNhiemVu(layNoiDung(vao), nhom.laViecChung));
      const cacKy = await docCacKyQuy(tx);
      const tuKy = noiDung.chuKy === 'KHONG' ? null : chonKyBatDau(cacKy, vao.tuKyId, kyBatDauCuaViec(cacKy));
      const anhHuong = await tinhAnhHuong(tx, nhom, null, noiDung);
      doiHoiXacNhan(anhHuong, vao.xacNhan);
      const cuoi = await tx.nhiemVu.aggregate({ where: { nhomId: nhom.id }, _max: { thuTu: true } });
      const luc = bayGio();
      const { ma, thoiHanGhi, soDonViCoViec } = anhHuong;
      const { id } = await tx.nhiemVu.create({
        data: { ...noiDung, ma, thoiHanGhi, nhomId: nhom.id, tuKyId: tuKy?.id ?? null, thuTu: (cuoi._max.thuTu ?? 0) + 1, taoLuc: luc, capNhatLuc: luc },
      });
      await ghiNhatKyViec(tx, 'danh_muc.them_viec', nguoi, id, ma, { ...noiDung, thoiHanGhi, tuKy: tuKy?.ten ?? null, soDonViCoViec });
      return docMot(tx, id);
    });

  async function ghi(tx: Tx, v: DongNhiemVu, data: Prisma.NhiemVuUncheckedUpdateManyInput): Promise<void> {
    const { count } = await tx.nhiemVu.updateMany({
      where: { id: v.id, phienBan: v.phienBan },
      data: { ...data, phienBan: { increment: 1 }, capNhatLuc: bayGio() },
    });
    if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
  }

  /** Không đổi mã, không chuyển nhóm. Không đổi gì thì không ghi, không vào nhật ký. */
  const sua = (id: number, vao: VaoSuaNhiemVu, nguoi: NguoiThucHien): Promise<NhiemVuQuanTri> =>
    ghiQuanTri(db, nguoi, async (tx) => {
      const cu = await docDong(tx, id);
      if (cu.phienBan !== vao.phienBan) throw conflict(DA_DOI_NOI_KHAC);
      const moi = giaTriDat(kiemNhiemVu(layNoiDung(vao), cu.nhom.laViecChung));
      const cacKy = await docCacKyQuy(tx);
      const doiChuKy = moi.chuKy !== cu.chuKy;
      if (doiChuKy && cu.chuKy !== 'KHONG') {
        const daGui = await tx.ketQuaViec.count({ where: { nhiemVuId: id, baoCaoKy: { trangThai: { in: DA_GUI } } } });
        if (daGui > 0) throw invalidState(CAU_KHONG_DOI_CHU_KY);
      }
      // Chu kỳ mới chỉ tính từ kỳ được chọn, để báo cáo các quý trước không thành thiếu.
      let tuKyId = cu.tuKyId;
      if (doiChuKy) tuKyId = moi.chuKy === 'KHONG' ? null : chonKyBatDau(cacKy, vao.tuKyId, kyBatDauCuaViec(cacKy)).id;
      const tenKy = (k: number | null): string | null => cacKy.find((x) => x.id === k)?.ten ?? null;
      const thoiHanGhi = thoiHanMoi(cu, moi);
      const doi = truocSau(
        { ...layNoiDung(cu), thoiHanGhi: cu.thoiHanGhi, tuKy: tenKy(cu.tuKyId) },
        { ...moi, thoiHanGhi, tuKy: tenKy(tuKyId) },
      );
      if (!doi) return docMot(tx, id);
      const anhHuong = await tinhAnhHuong(tx, cu.nhom, cu, moi);
      doiHoiXacNhan(anhHuong, vao.xacNhan);
      await ghi(tx, cu, { ...moi, thoiHanGhi, tuKyId });
      await ghiNhatKyViec(tx, 'danh_muc.sua_viec', nguoi, id, cu.ma, { ...doi, soDonViDaKhai: anhHuong.soDonViDaKhai });
      return docMot(tx, id);
    });

  const datAn = (id: number, an: boolean, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<NhiemVuQuanTri> =>
    ghiQuanTri(db, nguoi, async (tx) => {
      const cu = await docDong(tx, id);
      if (cu.phienBan !== vao.phienBan) throw conflict(DA_DOI_NOI_KHAC);
      if ((cu.anTuLuc !== null) === an) throw invalidState(an ? 'Việc này đã ẩn từ trước.' : 'Việc này đang hiện, không có gì để hiện lại.');
      await ghi(tx, cu, { anTuLuc: an ? bayGio() : null });
      const ket = await docMot(tx, id);
      await ghiNhatKyViec(tx, an ? 'danh_muc.an_viec' : 'danh_muc.hien_viec', nguoi, id, cu.ma, {
        soDonViDaKhai: ket.soDonViDaKhai,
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
    an: (id: number, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<NhiemVuQuanTri> => datAn(id, true, vao, nguoi),
    hien: (id: number, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<NhiemVuQuanTri> => datAn(id, false, vao, nguoi),
  };
}
export type QuanTriNhiemVuService = ReturnType<typeof taoQuanTriNhiemVuService>;

const layNoiDung = (x: NoiDungNhiemVu): NoiDungNhiemVu => ({
  noiDung: x.noiDung,
  tenRutGon: x.tenRutGon,
  hanNgay: x.hanNgay,
  chuKy: x.chuKy,
  canNop: x.canNop,
  batBuocBanPdf: x.batBuocBanPdf,
  chiDanhDauMat: x.chiDanhDauMat,
});
