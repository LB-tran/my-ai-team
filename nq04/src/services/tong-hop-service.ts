// Tổng hợp cho Ban: đọc ảnh chụp trong một giao dịch rồi gọi bộ tính ở core (ARCHITECTURE.md mục 20). Chỉ đọc.
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { viecThuongXuyen } from '@/core/bao-cao';
import { boHieuLuc } from '@/core/danh-muc';
import { fieldError, notFound } from '@/core/errors';
import { CAC_LOAI_TAI_SAN } from '@/core/kieu';
import type {
  BangDonVi,
  DanhSachCuaSo,
  DanhSachKhoKhan,
  DemTaiSan,
  HoSoDonVi,
  KyBaoCao,
  LoaiDonVi,
  LoaiTaiSan,
  LocBangDonVi,
  SoLieuTongHop,
  TinhTrangKhai,
  TongQuan,
  ViecHienThi,
} from '@/core/kieu';
import { tenKyTrongCau, theoThuTuKy } from '@/core/ky';
import { homNay } from '@/core/ngay';
import { demTaiSan, tinhTrangKhai } from '@/core/tai-san';
import { kyMacDinh, tachKhoa, taoBoTinh } from '@/core/tong-hop';
import type { AnhChup, BaoCaoAnh, BoTinh, ViecAnh } from '@/core/tong-hop';
import { phanLoaiDonVi, tinhTrangViec, viecCuaDonVi } from '@/core/viec';
import { docNguong } from './cau-hinh-service';
import { docChiTieu } from './chi-tieu-service';
import { docDanhMuc, docViecKhongConApDung } from './danh-muc-service';
import { giaoDich } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import {
  cotDonViTomTat,
  docMucViecRieng,
  isoHoacNull,
  kemMinhChung,
  laNopSauHan,
  sangDonViTomTat,
  sangKy,
  sangMinhChung,
  sangTien,
  sangViecHienThi,
  sangViecKhongConApDung,
} from './mappers';
import { DANG_TINH, gom, theoDonVi } from './tai-san-service';

const KHONG_CO_KY = 'Không tìm thấy kỳ báo cáo này.';
const MA_KE_HOACH = 'CHUNG-01';

// ---------- Ảnh chụp ----------

type TaiSanDonVi = Record<LoaiTaiSan, { dem: DemTaiSan; khai: TinhTrangKhai }>;

/** Số đếm của mọi đơn vị. Chỉ đọc số đã gộp trong CSDL, không nạp mục nào. */
async function docDemTaiSan(kho: Tx, hn: string): Promise<(donViId: number) => TaiSanDonVi> {
  const khoa = (donViId: number, loai: LoaiTaiSan): string => `${donViId}:${loai}`;
  // Các mục cùng tình trạng, cùng hạn thì như nhau với demTaiSan() nên chỉ cần số lượng.
  const nhom = gom(
    await kho.mucTaiSan.groupBy({
      by: ['donViId', 'loai', 'tinhTrang', 'hanXuLy'],
      where: DANG_TINH,
      _count: { _all: true },
    }),
    (n) => khoa(n.donViId, n.loai),
  );
  // Tình trạng khai tính cả mục đã bị gộp.
  const soMuc = new Map(
    (await kho.mucTaiSan.groupBy({ by: ['donViId', 'loai'], where: { boLuc: null }, _count: { _all: true } })).map((n) => [
      khoa(n.donViId, n.loai),
      n._count._all,
    ]),
  );
  const khongCo = new Set((await kho.khaiKhongCo.findMany({ select: { donViId: true, loai: true } })).map((k) => khoa(k.donViId, k.loai)));
  return (donViId) => {
    const mot = (loai: LoaiTaiSan) => {
      const k = khoa(donViId, loai);
      const muc = (nhom.get(k) ?? []).flatMap((n) =>
        Array.from({ length: n._count._all }, () => ({ tinhTrang: n.tinhTrang, hanXuLy: n.hanXuLy, daBo: false, daGop: false })),
      );
      return { dem: demTaiSan(muc, hn), khai: tinhTrangKhai(soMuc.get(k) ?? 0, khongCo.has(k)) };
    };
    return { NHA_DAT: mot('NHA_DAT'), DU_AN: mot('DU_AN') };
  };
}

/** Đọc phẳng từng bảng rồi ghép ở đây: đọc lồng quan hệ chậm hơn nhiều lần ở 192 đơn vị. */
export async function docAnhChup(kho: Tx): Promise<AnhChup> {
  const hn = homNay();
  const nhom = await docDanhMuc(kho);
  const chiTieu = await docChiTieu(kho);
  const cacKy = (await kho.kyBaoCao.findMany({ where: { trangThai: { not: 'CHUA_MO' } } })).sort(theoThuTuKy);
  const kyQuy = cacKy.filter((k) => k.loai === 'QUY');
  const kyNen = cacKy.find((k) => k.loai === 'SO_LIEU_NEN') ?? null;
  const hanNop = new Map(cacKy.map((k) => [k.id, k.hanNop]));

  const nen = new Map(
    (
      await kho.soLieuNen.findMany({
        select: { donViId: true, kyId: true, trangThai: true, conPhaiThuHoi: true, donTon: true, guiLuc: true },
      })
    ).map((s) => [
      s.donViId,
      {
        trangThai: s.trangThai,
        conPhaiThuHoi: sangTien(s.conPhaiThuHoi),
        donTon: s.donTon,
        nopSauHan: laNopSauHan(s.guiLuc, hanNop.get(s.kyId) ?? ''),
      },
    ]),
  );

  const maO = new Map(chiTieu.map((c) => [c.id, c.ma]));
  const soTheoBaoCao = new Map<number, Map<string, number | null>>();
  for (const s of await kho.soLieu.findMany({ select: { baoCaoKyId: true, chiTieuId: true, giaTri: true } })) {
    const ma = maO.get(s.chiTieuId);
    if (ma === undefined) continue;
    let so = soTheoBaoCao.get(s.baoCaoKyId);
    if (!so) soTheoBaoCao.set(s.baoCaoKyId, (so = new Map<string, number | null>()));
    so.set(ma, sangTien(s.giaTri));
  }
  const ketQua = new Map<number, Set<number>>();
  for (const k of await kho.ketQuaViec.findMany({ select: { baoCaoKyId: true, nhiemVuId: true } })) {
    let ds = ketQua.get(k.baoCaoKyId);
    if (!ds) ketQua.set(k.baoCaoKyId, (ds = new Set<number>()));
    ds.add(k.nhiemVuId);
  }
  const baoCao = (
    await kho.baoCaoKy.findMany({
      select: { id: true, kyId: true, donViId: true, trangThai: true, guiLuc: true, khoKhan: true, deXuat: true },
    })
  ).flatMap((b): BaoCaoAnh[] => {
    const han = hanNop.get(b.kyId);
    if (han === undefined) return [];
    return [
      {
        kyId: b.kyId,
        donViId: b.donViId,
        trangThai: b.trangThai,
        nopSauHan: laNopSauHan(b.guiLuc, han),
        so: soTheoBaoCao.get(b.id) ?? new Map<string, number | null>(),
        ketQua: ketQua.get(b.id) ?? new Set<number>(),
        khoKhan: b.khoKhan,
        deXuat: b.deXuat,
      },
    ];
  });

  const minhChung = gom(
    await kho.minhChung.findMany({ where: { viecDonViId: { not: null } }, select: { viecDonViId: true, loai: true, tepId: true } }),
    (m) => m.viecDonViId!,
  );
  const viecTheoDonVi = gom(
    await kho.viecDonVi.findMany({
      select: {
        id: true,
        nhiemVuId: true,
        donViId: true,
        trangThai: true,
        deNghi: true,
        ngayXongThucTe: true,
        lyDoCham: true,
        ngayDuKien: true,
        yKienTraLai: true,
      },
    }),
    (v) => v.donViId,
  );
  const taiSanCua = await docDemTaiSan(kho, hn);
  const donVi = (
    await kho.donVi.findMany({
      select: { ...cotDonViTomTat, tenKhongDau: true, mucViecRieng: true, bieuSoRieng: true, taiKhoan: { select: { id: true } } },
    })
  ).sort(theoDonVi);

  return {
    homNay: hn,
    nhom,
    chiTieu,
    ky: kyQuy.map((k) => sangKy(k, true)),
    kyNen: kyNen && sangKy(kyNen, true),
    baoCao,
    nguong: await docNguong(kho),
    donVi: donVi.map((d) => {
      const muc = docMucViecRieng(d.mucViecRieng);
      const nhiemVu = viecCuaDonVi(muc, nhom);
      const daKhai = new Map((viecTheoDonVi.get(d.id) ?? []).map((v) => [v.nhiemVuId, v]));
      const viec = new Map<number, ViecAnh>();
      for (const n of nhiemVu) {
        if (n.hanNgay === null) continue;
        const v = daKhai.get(n.id);
        const xet = v && { ...v, minhChung: (minhChung.get(v.id) ?? []).map((m) => ({ loai: m.loai, coTep: m.tepId !== null })) };
        viec.set(n.id, {
          tinhTrang: tinhTrangViec(n, xet ?? null, hn),
          trangThai: v?.trangThai ?? null,
          ngayXong: v?.ngayXongThucTe ?? null,
          lyDoCham: v?.lyDoCham ?? null,
        });
      }
      return {
        donVi: sangDonViTomTat(d),
        tenKhongDau: d.tenKhongDau,
        bieuSoRieng: d.bieuSoRieng,
        ...phanLoaiDonVi(muc, nhom),
        coTaiKhoan: d.taiKhoan !== null,
        nhiemVu,
        viec,
        nen: nen.get(d.id) ?? null,
        taiSan: taiSanCua(d.id),
      };
    }),
  };
}

/** Mọi số của một phản hồi, một tệp nằm trong cùng một thời điểm. */
export const chupBoTinh = (db: Db): Promise<BoTinh> => giaoDich(db, async (tx) => taoBoTinh(await docAnhChup(tx)));

// ---------- Chọn kỳ của tệp xuất ----------

/** Đúng một trong hai. */
export type KyXuat = { kyId: number } | { nam: number };
export interface PhamViXuat {
  /** Null khi xuất cả năm. */
  ky: KyBaoCao | null;
  nam: number;
  /** Một quý, hoặc mọi quý đã mở của năm. */
  cacKy: KyBaoCao[];
  /** "Quý I/2027", "Năm 2027". */
  ten: string;
  /** "quy-1-2027", "nam-2027": phần cuối tên tệp. */
  duoiTen: string;
}
export function docPhamViXuat(bo: BoTinh, chon: KyXuat): PhamViXuat {
  if ('nam' in chon) {
    const cacKy = bo.kyCuaNam(chon.nam);
    if (cacKy.length === 0) throw notFound('Năm này chưa có kỳ báo cáo quý nào.');
    return { ky: null, nam: chon.nam, cacKy, ten: `Năm ${chon.nam}`, duoiTen: `nam-${chon.nam}` };
  }
  const ky = bo.kyTheoId(chon.kyId);
  if (!ky) throw notFound(KHONG_CO_KY);
  return { ky, nam: ky.nam, cacKy: [ky], ten: ky.ten, duoiTen: `quy-${ky.quy}-${ky.nam}` };
}

// ---------- Dịch vụ ----------

export interface LocBang {
  kyId?: number | undefined;
  loai?: LoaiDonVi | undefined;
  loc?: LocBangDonVi | undefined;
  /** Tên đơn vị, có dấu hoặc không dấu. */
  tim?: string | undefined;
}

export function taoTongHopService(db: Db) {
  /** Không nêu kỳ thì lấy kỳ mặc định; null khi chưa có kỳ báo cáo quý nào. */
  function chonKy(bo: BoTinh, kyId: number | undefined): KyBaoCao | null {
    if (kyId === undefined) return kyMacDinh(bo.anh.ky);
    const ky = bo.kyTheoId(kyId);
    if (!ky) throw notFound(KHONG_CO_KY);
    return ky;
  }

  async function chup(nguoi: NguoiThucHien): Promise<BoTinh> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return chupBoTinh(db);
  }

  async function tongQuan(loc: { kyId?: number | undefined }, nguoi: NguoiThucHien): Promise<TongQuan> {
    const bo = await chup(nguoi);
    return bo.tongQuan(chonKy(bo, loc.kyId));
  }

  /** `chiTieu`: mã một trong các số chung của kỳ; bỏ trống thì là số đầu tiên. */
  async function soLieu(loc: { kyId?: number | undefined; chiTieu?: string | undefined }, nguoi: NguoiThucHien): Promise<SoLieuTongHop> {
    const bo = await chup(nguoi);
    const ky = chonKy(bo, loc.kyId);
    const ket = bo.soLieu(ky, loc.chiTieu);
    if (!ket) {
      // Ô có thật nhưng thêm sau, hoặc đã ẩn từ trước kỳ này.
      const o = bo.anh.chiTieu.find((c) => c.ma === loc.chiTieu && c.bieuSoRieng === null);
      throw notFound(o && ky ? `Biểu số liệu ${tenKyTrongCau(ky)} không có ô ${o.ma}.` : 'Không tìm thấy số liệu này.');
    }
    return ket;
  }

  async function bangDonVi(loc: LocBang, nguoi: NguoiThucHien): Promise<BangDonVi> {
    const bo = await chup(nguoi);
    return bo.bangDonVi(chonKy(bo, loc.kyId), {
      ...(loc.loai && { loai: loc.loai }),
      ...(loc.loc && { loc: loc.loc }),
      ...(loc.tim && { tim: loc.tim }),
    });
  }

  /** Các đơn vị tạo nên một con số. Sai mẫu → 400; đúng mẫu mà không ứng với số nào → 404. */
  async function donViCuaSo(khoa: string, nguoi: NguoiThucHien): Promise<DanhSachCuaSo> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    if (!tachKhoa(khoa)) throw fieldError('khoa', 'Địa chỉ của con số này không đúng. Mở lại từ trang tổng hợp.');
    const ket = (await chup(nguoi)).moKhoa(khoa);
    // Không có số thì trang cũng không phát ra khóa này.
    if (!ket || (ket.giaTri === null && ket.tyLe === null)) throw notFound('Con số này chưa có số liệu.');
    return { khoa, ...ket };
  }

  async function khoKhanDeXuat(loc: { kyId?: number | undefined; loai?: LoaiDonVi | undefined }, nguoi: NguoiThucHien): Promise<DanhSachKhoKhan> {
    const bo = await chup(nguoi);
    return bo.khoKhan(chonKy(bo, loc.kyId), loc.loai);
  }

  /** Phần dành cho người của Ban ở trang hồ sơ. Không bao giờ gửi cho đơn vị hay Quản trị. */
  async function hoSo(donViId: number, loc: { nam?: number | undefined }, nguoi: NguoiThucHien): Promise<HoSoDonVi> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return giaoDich(db, async (tx) => {
      const bo = taoBoTinh(await docAnhChup(tx));
      const { anh } = bo;
      const viTri = anh.donVi.findIndex((d) => d.donVi.id === donViId);
      const d = anh.donVi[viTri];
      if (!d) throw notFound('Không tìm thấy đơn vị.');
      const cacNam = [...new Set(anh.ky.map((k) => k.nam))].reverse();
      if (loc.nam !== undefined && !cacNam.includes(loc.nam)) throw notFound('Năm này chưa có kỳ báo cáo quý nào.');
      const nam = loc.nam ?? kyMacDinh(anh.ky)?.nam ?? null;
      const cacKy = nam === null ? [] : bo.kyCuaNam(nam);

      const daKhai = new Map((await tx.viecDonVi.findMany({ where: { donViId }, include: kemMinhChung })).map((v) => [v.nhiemVuId, v]));
      const hienViec = (laChung: boolean): ViecHienThi[] =>
        d.nhiemVu
          .filter((n) => n.hanNgay !== null && n.laViecChung === laChung)
          .map((n) => sangViecHienThi(n, daKhai.get(n.id) ?? null, anh.homNay));
      const viecChung = hienViec(true);
      const keHoach = viecChung.find((v) => v.nhiemVu.ma === MA_KE_HOACH);
      const baoCao = new Map(
        (
          await tx.baoCaoKy.findMany({
            where: { donViId, kyId: { in: cacKy.map((k) => k.id) } },
            select: {
              kyId: true,
              trangThai: true,
              soBaoCao: true,
              ngayKy: true,
              guiLuc: true,
              khoKhan: true,
              deXuat: true,
              tep: { select: { id: true, tenGoc: true, kichThuoc: true } },
            },
          })
        ).map((b) => [b.kyId, b]),
      );
      const ke = (i: number): HoSoDonVi['truoc'] => {
        const x = anh.donVi[i]?.donVi;
        return x ? { id: x.id, ten: x.ten } : null;
      };
      return {
        donVi: { ...d.donVi, nhapSo: d.nhapSo, laDonViCuaBan: d.laDonViCuaBan, bieuSoRieng: d.bieuSoRieng },
        homNay: anh.homNay,
        nam,
        cacNam,
        keHoach: keHoach ? { viec: keHoach, minhChung: daKhai.get(keHoach.nhiemVu.id)?.minhChung.map(sangMinhChung) ?? [] } : null,
        cacQuy: cacKy.map((ky) => {
          const b = baoCao.get(ky.id);
          return {
            ky,
            trangThai: b?.trangThai ?? null,
            soBaoCao: b?.soBaoCao ?? null,
            ngayKy: b?.ngayKy ?? null,
            guiLuc: isoHoacNull(b?.guiLuc ?? null),
            nopSauHan: laNopSauHan(b?.guiLuc ?? null, ky.hanNop),
            tep: b?.tep ?? null,
            khoKhan: b?.khoKhan ?? null,
            deXuat: b?.deXuat ?? null,
          };
        }),
        soLieu: nam === null ? null : bo.soLieuHoSo(d, nam),
        viecChung,
        viecRieng: hienViec(false),
        khongConApDung: (await docViecKhongConApDung(tx, { viec: d.nhiemVu }, [...daKhai.values()])).map((n) =>
          sangViecKhongConApDung(n, daKhai.get(n.id)!, anh.homNay),
        ),
        viecThuongXuyen: d.nhiemVu
          .filter((n) => n.chuKy !== 'KHONG' && bo.apDung(n, cacKy))
          .map((nhiemVu) => ({
            nhiemVu: boHieuLuc(nhiemVu),
            cac: cacKy.map((k) => (viecThuongXuyen([nhiemVu], k).length === 0 ? null : (bo.baoCaoCua(k.id, d)?.ketQua.has(nhiemVu.id) ?? false))),
          })),
        taiSan: CAC_LOAI_TAI_SAN.map((loai) => ({ loai, tinhTrangKhai: d.taiSan[loai].khai, dem: d.taiSan[loai].dem })),
        truoc: viTri > 0 ? ke(viTri - 1) : null,
        sau: ke(viTri + 1),
      };
    });
  }

  return { tongQuan, soLieu, bangDonVi, donViCuaSo, khoKhanDeXuat, hoSo };
}
export type TongHopService = ReturnType<typeof taoTongHopService>;
