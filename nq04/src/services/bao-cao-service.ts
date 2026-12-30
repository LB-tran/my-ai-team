// Báo cáo quý của đơn vị: nhập, tệp, gửi, xác nhận, hàng chờ (ARCHITECTURE.md mục 18.3.2 đến 18.3.6).
//
// Thứ tự kiểm của mọi lệnh ghi: quyền → phạm vi (404) → phienBan (409) → kỳ, trạng thái (409) → nội dung (400, 422).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import {
  khoaSoBaoCao,
  kiemLuuBaoCao,
  kiemTraBaoCao,
  laKyTruocCuoiQuy,
  laTangGiamManh,
  phanSoBaoCao,
  soDauQuySau,
  tinhSoTuTinh,
} from '@/core/bao-cao';
import type { NoiDungBaoCao, SoDauQuy } from '@/core/bao-cao';
import { canhBaoSoCao, laSoCao, nguongCuaO } from '@/core/canh-bao';
import type { NguongCanhBao } from '@/core/canh-bao';
import { boDau, chuanHoaTen } from '@/core/chuan-hoa';
import { conflict, fieldError, invalidState, kiemTraKhongDat, kyKhongMo, notFound } from '@/core/errors';
import type {
  BaoCaoChoXacNhan,
  BaoCaoQuy,
  BaoCaoQuyTomTat,
  ChuaGuiDuocVi,
  DauHieuBaoCao,
  LoaiDonVi,
  MucKiemTra,
  Ngay,
  NhiemVu,
  TrangThaiBaoCao,
} from '@/core/kieu';
import { cacQuyTruoc, cauKyKhongMo, quyLienTruoc, tenKyTrongCau, theoThuTuKy } from '@/core/ky';
import { hienNgay, homNay, ngayCua } from '@/core/ngay';
import type { HanhDong } from '@/core/nhan';
import { bayGio } from '@/core/thoi-gian';
import { CAU_HAI_NGUOI, kiemDoanVan, phanLoaiDonVi } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { catTrang } from '@/models/repositories/phan-trang';
import type { Trang } from '@/models/repositories/phan-trang';
import { ghiNhatKy } from './audit-service';
import { docNguong } from './cau-hinh-service';
import { docChiTieu, oCuaDonVi } from './chi-tieu-service';
import type { ChiTieuCoKy } from './chi-tieu-service';
import { docNhom, docPhamViDonVi } from './danh-muc-service';
import type { PhamViDonVi } from './danh-muc-service';
import { DA_DOI_NOI_KHAC, giaoDichPhienBan, trungKhoaThanhConflict } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import {
  cotDonViTomTat,
  docMucViecRieng,
  isoHoacNull,
  laNopSauHan,
  sangChiTieu,
  sangDonViTomTat,
  sangHuyXacNhan,
  sangKy,
  sangTien,
} from './mappers';
import { doiHoiQuySauChuaGui } from './so-lieu-nen-service';
import type { TepGuiLen, TepService } from './tep-service';
import { dataHuyXacNhan, doiHoiDonVi, doiHoiMauChiTrenMau, giaTriDat } from './viec-service';

const KHONG_CO_KY = 'Không tìm thấy kỳ báo cáo này.';
const KHONG_CO = 'Không tìm thấy báo cáo này.';
const THAY_TEP_HET_CHO =
  'Dung lượng tệp của đơn vị không đủ để thay tệp. Bấm Xóa tệp để xóa tệp cũ trước rồi tải tệp mới lên.';
const DA_GUI: TrangThaiBaoCao[] = ['DA_GUI', 'DA_XAC_NHAN'];

export type VaoLuuBaoCao = NoiDungBaoCao & { phienBan: number };

export interface LocBaoCaoCho {
  page: number;
  pageSize: number;
  kyId: number;
  loai?: LoaiDonVi | undefined;
  tuKhoa?: string | undefined;
  /** Mặc định DA_GUI. */
  trangThai?: TrangThaiBaoCao | undefined;
  coDauHieu?: boolean | undefined;
}

const kemNoiDung = {
  soLieu: { select: { chiTieuId: true, giaTri: true, lyDoTrong: true } },
  ketQuaViec: { select: { nhiemVuId: true, noiDung: true } },
  tep: { select: { id: true, tenGoc: true, kichThuoc: true, bam: true } },
} as const satisfies Prisma.BaoCaoKyInclude;
type DongBaoCao = Prisma.BaoCaoKyGetPayload<{ include: typeof kemNoiDung }>;
type DongKy = Prisma.KyBaoCaoGetPayload<object>;

const donViDuocSua = (t: TrangThaiBaoCao | null): boolean => t === null || t === 'NHAP' || t === 'TRA_LAI';

/** Mỗi quý báo việc mỗi quý; riêng quý IV thêm việc mỗi năm (đặc tả mục 8). */
const viecThuongXuyen = (viec: readonly NhiemVu[], quy: number): NhiemVu[] =>
  viec.filter((v) => v.chuKy === 'MOI_QUY' || (quy === 4 && v.chuKy === 'MOI_NAM'));

const giaTriTheoO = (b: Pick<DongBaoCao, 'soLieu'> | undefined): Map<number, number | null> =>
  new Map(b?.soLieu.map((s) => [s.chiTieuId, sangTien(s.giaTri)]));

/** Mọi thứ về một báo cáo mà các quy tắc cần, đọc một lần. */
interface NguCanhBaoCao {
  phamVi: PhamViDonVi;
  ky: DongKy;
  quyTruoc: DongKy | null;
  baoCao: DongBaoCao | null;
  /** Báo cáo của chính đơn vị, theo id của kỳ. */
  theoKy: ReadonlyMap<number, DongBaoCao>;
  cacKy: ReadonlyMap<number, DongKy>;
  o: ChiTieuCoKy[];
  viec: NhiemVu[];
  dau: SoDauQuy;
  trangThaiNen: TrangThaiBaoCao | null;
}

export function taoBaoCaoService(db: Db, tep: TepService) {
  // ---------- Đọc ----------

  /** Mọi kỳ quý đã từng mở. Kỳ chưa mở coi như không có. */
  const docCacKy = (kho: Tx): Promise<DongKy[]> => kho.kyBaoCao.findMany({ where: { loai: 'QUY', trangThai: { not: 'CHUA_MO' } } });

  async function docNguCanh(kho: Tx, donViId: number, kyId: number): Promise<NguCanhBaoCao> {
    const phamVi = await docPhamViDonVi(kho, donViId);
    const cacKy = await docCacKy(kho);
    const ky = cacKy.find((k) => k.id === kyId);
    if (!ky) throw notFound(KHONG_CO_KY);
    const chiTieu = await docChiTieu(kho);
    const theoKy = new Map(
      (await kho.baoCaoKy.findMany({ where: { donViId }, include: kemNoiDung })).map((b) => [b.kyId, b]),
    );
    const nen = await kho.soLieuNen.findUnique({
      where: { donViId },
      select: { trangThai: true, conPhaiThuHoi: true, donTon: true },
    });

    // Số tồn chuyển lần lượt qua từng quý, từ số liệu nền. Không lưu nên sửa quý trước thì quý sau tự theo.
    const soDau = (giaTri: number | null, cau: string) => ({ giaTri, tamTinhVi: [], chuaTinhDuocVi: giaTri === null ? cau : null });
    let dau: SoDauQuy = {
      thuHoi: soDau(sangTien(nen?.conPhaiThuHoi ?? null), 'Số liệu nền của đơn vị chưa có số tiền còn phải thu hồi.'),
      don: soDau(nen?.donTon ?? null, 'Số liệu nền của đơn vị chưa có số đơn còn tồn.'),
    };
    for (const k of cacQuyTruoc(ky, cacKy)) {
      const b = theoKy.get(k.id);
      const cau = `Đơn vị chưa có báo cáo ${tenKyTrongCau(k)}.`;
      if (!b) {
        dau = { thuHoi: soDau(null, cau), don: soDau(null, cau) };
        continue;
      }
      const co = giaTriTheoO(b);
      const soLieu = chiTieu.map((c) => ({ chiTieu: c, giaTri: co.get(c.id) ?? null }));
      dau = soDauQuySau(tinhSoTuTinh(soLieu, dau), tenKyTrongCau(k));
    }
    return {
      phamVi,
      ky,
      quyTruoc: quyLienTruoc(ky, cacKy),
      baoCao: theoKy.get(kyId) ?? null,
      theoKy,
      cacKy: new Map(cacKy.map((k) => [k.id, k])),
      o: oCuaDonVi(chiTieu, phamVi, ky.denNgay),
      viec: viecThuongXuyen(phamVi.viec, ky.quy),
      dau,
      trangThaiNen: nen?.trangThai ?? null,
    };
  }

  /** C7: chỉ so với báo cáo đã từng gửi ở kỳ khác của CHÍNH đơn vị này. */
  function loiTrung({ baoCao: b, theoKy, cacKy }: NguCanhBaoCao): MucKiemTra[] {
    if (!b) return [];
    const khoa = khoaSoBaoCao(b.soBaoCao, b.ngayKy);
    const loi: MucKiemTra[] = [];
    for (const x of theoKy.values()) {
      const kyX = cacKy.get(x.kyId);
      if (x.id === b.id || x.khoaSoBaoCao === null || !kyX) continue;
      const ten = tenKyTrongCau(kyX);
      if (khoa !== null && khoa === x.khoaSoBaoCao) {
        // Báo cáo kia bị trả lại và đang sửa dở thì ngày ký hiện tại có thể không còn là ngày của số này.
        const ngay = x.ngayKy !== null && khoaSoBaoCao(x.soBaoCao, x.ngayKy) === khoa ? `, ký ngày ${hienNgay(x.ngayKy)}` : '';
        loi.push({ ma: 'C7', o: 'soBaoCao', thongBao: `Số ${phanSoBaoCao(b.soBaoCao!)} đã dùng cho báo cáo ${ten}${ngay}.` });
      }
      if (b.tep && x.tep && b.tep.bam === x.tep.bam) {
        loi.push({ ma: 'C7', o: 'tep', thongBao: `Tệp này giống hệt tệp đã gửi ở báo cáo ${ten}. Chọn đúng tệp báo cáo của kỳ này.` });
      }
    }
    return loi;
  }

  /**
   * W1, CHỈ gọi khi người xem là Ban: đơn vị thấy W1 bật hay tắt thì đổi số trong bản nháp mà dò được tổng của các đơn vị
   * cùng loại (mục 18.15 điểm 14). Chỉ đọc số của đơn vị khác khi có ô đủ lớn để phải xét.
   */
  async function canhBaoCao(kho: Tx, nc: NguCanhBaoCao, giaTri: Map<number, number | null>, nguong: NguongCanhBao): Promise<MucKiemTra[]> {
    const canXet = nc.o.filter((c) => (giaTri.get(c.id) ?? 0) >= nguongCuaO(c.kieu, nguong.cao.giaTriToiThieu));
    if (canXet.length === 0) return [];
    const dong = await kho.soLieu.findMany({
      where: {
        chiTieuId: { in: canXet.map((c) => c.id) },
        giaTri: { not: null },
        baoCaoKy: {
          kyId: nc.ky.id,
          trangThai: { in: DA_GUI },
          donViId: { not: nc.phamVi.donVi.id },
          donVi: { loai: nc.phamVi.donVi.loai },
        },
      },
      select: { chiTieuId: true, giaTri: true },
    });
    return canXet.flatMap((c) => {
      const v = giaTri.get(c.id)!;
      const khac = dong.filter((d) => d.chiTieuId === c.id).map((d) => Number(d.giaTri));
      return laSoCao(v, c.kieu, khac, nguong.cao) ? [canhBaoSoCao(v, c)] : [];
    });
  }

  /** W3: việc gửi xác nhận hoàn thành mà không có minh chứng nào. */
  async function canhBaoThieuMinhChung(kho: Tx, { phamVi }: NguCanhBaoCao): Promise<MucKiemTra[]> {
    const ds = await kho.viecDonVi.findMany({
      where: { donViId: phamVi.donVi.id, trangThai: 'CHO_XAC_NHAN', deNghi: 'HOAN_THANH', minhChung: { none: {} } },
      select: { nhiemVuId: true },
    });
    const co = new Set(ds.map((v) => v.nhiemVuId));
    const ma = phamVi.viec.filter((v) => v.hanNgay !== null && co.has(v.id)).map((v) => v.ma);
    if (ma.length === 0) return [];
    return [{ ma: 'W3', o: null, thongBao: `Còn ${ma.length} việc khai hoàn thành nhưng thiếu minh chứng: ${ma.join(', ')}.` }];
  }

  /** Điều kiện ngoài 8 điều chặn (mục 18.3.4). Đã gửi rồi thì không còn gì để báo. */
  function chuaGuiDuocVi(nc: NguCanhBaoCao, coSoDau: boolean): ChuaGuiDuocVi[] {
    if (!donViDuocSua(nc.baoCao?.trangThai ?? null)) return [];
    const ds: ChuaGuiDuocVi[] = [];
    const cauKy = cauKyKhongMo(nc.ky);
    if (cauKy) ds.push({ ma: 'KY', thongBao: cauKy });
    if (nc.trangThaiNen !== 'DA_XAC_NHAN') {
      ds.push({ ma: 'SO_LIEU_NEN', thongBao: 'Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận.' });
    }
    const truoc = nc.quyTruoc;
    if (truoc && nc.theoKy.get(truoc.id)?.trangThai !== 'DA_XAC_NHAN') {
      const cau = `Chưa gửi được vì báo cáo ${tenKyTrongCau(truoc)} của đơn vị chưa được xác nhận.`;
      ds.push({
        ma: 'QUY_TRUOC',
        thongBao: truoc.trangThai === 'DA_KHOA' ? `${cau} Kỳ đó đã khóa: liên hệ Phòng 2 để được mở lại kỳ.` : cau,
      });
    }
    // Đơn vị chuyển từ không nhập số sang nhập số sau khi số liệu nền đã chốt: chưa có số để nối.
    if (ds.length === 0 && !coSoDau) {
      ds.push({ ma: 'SO_LIEU_NEN', thongBao: 'Chưa gửi được vì số liệu nền của đơn vị chưa có đủ số. Liên hệ Phòng 2.' });
    }
    return ds;
  }

  async function sangBaoCao(kho: Tx, nc: NguCanhBaoCao, choBan: boolean): Promise<BaoCaoQuy> {
    const { phamVi, ky, baoCao: b } = nc;
    const nguong = await docNguong(kho);
    const hn = homNay();
    const trangThai = b?.trangThai ?? null;
    const giaTri = giaTriTheoO(b ?? undefined);
    const lyDo = new Map(b?.soLieu.map((s) => [s.chiTieuId, s.lyDoTrong]));
    const truoc = giaTriTheoO(nc.quyTruoc ? nc.theoKy.get(nc.quyTruoc.id) : undefined);
    const soLieu = nc.o.map((c) => {
      const v = giaTri.get(c.id) ?? null;
      return {
        chiTieu: sangChiTieu(c),
        giaTri: v,
        chuaCoSoLieu: v === null && giaTri.has(c.id),
        lyDoTrong: lyDo.get(c.id) ?? null,
        quyTruoc: truoc.get(c.id) ?? null,
      };
    });
    const soTuTinh = phamVi.nhapSo ? tinhSoTuTinh(soLieu, nc.dau) : [];
    const ketQua = new Map(b?.ketQuaViec.map((k) => [k.nhiemVuId, k.noiDung]));
    const thuan = kiemTraBaoCao(
      {
        ky,
        soLieu,
        soTuTinh,
        soBaoCao: b?.soBaoCao ?? null,
        ngayKy: b?.ngayKy ?? null,
        nguoiLapHoTen: b?.nguoiLapHoTen ?? null,
        nguoiLapSdt: b?.nguoiLapSdt ?? null,
        coTep: Boolean(b?.tep),
        ngayGui: b?.guiLuc && !donViDuocSua(trangThai) ? ngayCua(b.guiLuc) : hn,
      },
      nguong,
    );
    const canhBao = [
      ...(choBan ? await canhBaoCao(kho, nc, giaTri, nguong) : []),
      ...thuan.canhBao,
      ...(await canhBaoThieuMinhChung(kho, nc)),
    ];
    const nguoiXacNhan =
      choBan && b?.xacNhanBoiId
        ? await kho.taiKhoan.findUnique({ where: { id: b.xacNhanBoiId }, select: { hoTen: true, tenDangNhap: true } })
        : null;
    return {
      id: b?.id ?? null,
      donVi: phamVi.donVi,
      ky: sangKy(ky, choBan),
      homNay: hn,
      trangThai,
      nhapSo: phamVi.nhapSo,
      laDonViCuaBan: phamVi.laDonViCuaBan,
      duocSua: ky.trangThai === 'DANG_MO' && donViDuocSua(trangThai),
      soLieu,
      soTuTinh,
      ketQuaViec: nc.viec.map((nhiemVu) => ({ nhiemVu, noiDung: ketQua.get(nhiemVu.id) ?? null })),
      soBaoCao: b?.soBaoCao ?? null,
      ngayKy: b?.ngayKy ?? null,
      khoKhan: b?.khoKhan ?? null,
      deXuat: b?.deXuat ?? null,
      nguoiLapHoTen: b?.nguoiLapHoTen ?? null,
      nguoiLapSdt: b?.nguoiLapSdt ?? null,
      tep: b?.tep ? { id: b.tep.id, tenGoc: b.tep.tenGoc, kichThuoc: b.tep.kichThuoc } : null,
      kiemTra: { loi: [...thuan.loi, ...loiTrung(nc)], canhBao },
      chuaGuiDuocVi: chuaGuiDuocVi(nc, soTuTinh.every((s) => s.chuaTinhDuocVi === null)),
      nopSauHan: laNopSauHan(b?.guiLuc ?? null, ky.hanNop),
      yKienTraLai: b?.yKienTraLai ?? null,
      traLaiLuc: isoHoacNull(b?.traLaiLuc ?? null),
      huyXacNhan: sangHuyXacNhan(b),
      guiLuc: isoHoacNull(b?.guiLuc ?? null),
      xacNhanLuc: isoHoacNull(b?.xacNhanLuc ?? null),
      xacNhanBoiTen: nguoiXacNhan && (nguoiXacNhan.hoTen ?? nguoiXacNhan.tenDangNhap),
      phienBan: b?.phienBan ?? 0,
    };
  }

  const doc = async (kho: Tx, donViId: number, kyId: number, choBan: boolean): Promise<BaoCaoQuy> =>
    sangBaoCao(kho, await docNguCanh(kho, donViId, kyId), choBan);

  async function dsTomTat(donViId: number, choBan: boolean): Promise<BaoCaoQuyTomTat[]> {
    if ((await db.donVi.count({ where: { id: donViId } })) === 0) throw notFound('Không tìm thấy đơn vị.');
    const cacKy = (await docCacKy(db)).sort(theoThuTuKy).reverse();
    const co = new Map(
      (
        await db.baoCaoKy.findMany({ where: { donViId }, select: { id: true, kyId: true, trangThai: true, guiLuc: true } })
      ).map((b) => [b.kyId, b]),
    );
    return cacKy.map((k) => {
      const b = co.get(k.id);
      return {
        ky: sangKy(k, choBan),
        id: b?.id ?? null,
        trangThai: b?.trangThai ?? null,
        guiLuc: isoHoacNull(b?.guiLuc ?? null),
        nopSauHan: laNopSauHan(b?.guiLuc ?? null, k.hanNop),
        duocSua: k.trangThai === 'DANG_MO' && donViDuocSua(b?.trangThai ?? null),
      };
    });
  }

  const dsCuaToi = async (nguoi: NguoiThucHien): Promise<BaoCaoQuyTomTat[]> => dsTomTat(doiHoiDonVi(nguoi).donViId, false);
  const cuaToi = async (kyId: number, nguoi: NguoiThucHien): Promise<BaoCaoQuy> => doc(db, doiHoiDonVi(nguoi).donViId, kyId, false);

  async function dsCuaDonVi(donViId: number, nguoi: NguoiThucHien): Promise<BaoCaoQuyTomTat[]> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return dsTomTat(donViId, true);
  }

  async function cuaDonVi(donViId: number, kyId: number, nguoi: NguoiThucHien): Promise<BaoCaoQuy> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return doc(db, donViId, kyId, true);
  }

  // ---------- Ghi ----------

  function doiHoiPhienBan(b: DongBaoCao | null, phienBan: number): void {
    if ((b?.phienBan ?? 0) !== phienBan) throw conflict(DA_DOI_NOI_KHAC);
  }

  function doiHoiKyMo(ky: DongKy): void {
    const cau = cauKyKhongMo(ky);
    if (cau) throw kyKhongMo(cau);
  }

  function doiHoiDonViSuaDuoc({ ky, baoCao }: NguCanhBaoCao): void {
    doiHoiKyMo(ky);
    if (!donViDuocSua(baoCao?.trangThai ?? null)) {
      throw invalidState('Báo cáo đã gửi nên không sửa được. Cần sửa thì đề nghị Phòng 2 trả lại.');
    }
  }

  /** Đọc và kiểm đủ điều kiện đơn vị được sửa. Dùng cả trước khi nhận tệp lẫn trong giao dịch ghi. */
  async function docDeSua(kho: Tx, donViId: number, kyId: number, phienBan: number): Promise<NguCanhBaoCao> {
    const nc = await docNguCanh(kho, donViId, kyId);
    doiHoiPhienBan(nc.baoCao, phienBan);
    doiHoiDonViSuaDuoc(nc);
    return nc;
  }

  async function ghi(tx: Tx, b: Pick<DongBaoCao, 'id' | 'phienBan'>, data: Prisma.BaoCaoKyUncheckedUpdateManyInput): Promise<void> {
    const { count } = await tx.baoCaoKy.updateMany({
      where: { id: b.id, phienBan: b.phienBan },
      data: { ...data, phienBan: { increment: 1 }, capNhatLuc: bayGio() },
    });
    if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
  }

  /** Ghi bản đã có, hoặc tạo bản nháp đầu tiên. Trả id của báo cáo. */
  async function ghiHoacTao(
    tx: Tx,
    { baoCao, phamVi, ky }: NguCanhBaoCao,
    data: Partial<Omit<Prisma.BaoCaoKyUncheckedCreateInput, 'donViId' | 'kyId' | 'trangThai' | 'soLieu' | 'ketQuaViec'>>,
  ): Promise<number> {
    if (baoCao) {
      await ghi(tx, baoCao, data);
      return baoCao.id;
    }
    const luc = bayGio();
    const khoa = { donViId: phamVi.donVi.id, kyId: ky.id };
    const dau = { trangThai: 'NHAP', phienBan: 1, taoLuc: luc, capNhatLuc: luc } as const;
    return (await tx.baoCaoKy.create({ data: { ...data, ...khoa, ...dau } })).id;
  }

  const ghiNhatKyBaoCao = (
    tx: Tx,
    hanhDong: HanhDong,
    nguoi: NguoiThucHien,
    id: number,
    { phamVi, ky }: NguCanhBaoCao,
    them: Record<string, unknown> = {},
  ): Promise<void> =>
    ghiNhatKy(tx, {
      hanhDong,
      nguoi,
      doiTuong: `bao_cao_quy:${id}`,
      chiTiet: { maDonVi: phamVi.donVi.id, tenDonVi: phamVi.donVi.ten, ky: tenKyTrongCau(ky), ...them },
    });

  // ---------- Đơn vị nhập và gửi ----------

  /** Lưu nháp: thay toàn bộ nội dung bằng `vao` (ô, việc không có trong `vao` thành trống). Không đổi trạng thái. */
  async function luu(kyId: number, vao: VaoLuuBaoCao, nguoi: NguoiThucHien): Promise<BaoCaoQuy> {
    const { donViId } = doiHoiDonVi(nguoi);
    return giaoDichPhienBan(db, async (tx) => {
      const nc = await docDeSua(tx, donViId, kyId, vao.phienBan);
      const { soLieu, ketQuaViec, ...chung } = giaTriDat(
        kiemLuuBaoCao(vao, nc.o, nc.viec.map((v) => v.id)),
      );
      const id = await ghiHoacTao(tx, nc, chung);
      const luc = { taoLuc: bayGio(), capNhatLuc: bayGio() };

      // Chỉ thay ô, việc đang hiện: ô quản trị đã ẩn giữ nguyên số cũ.
      const idTheoMa = new Map(nc.o.map((c) => [c.ma, c.id]));
      await tx.soLieu.deleteMany({ where: { baoCaoKyId: id, chiTieuId: { in: [...idTheoMa.values()] } } });
      await tx.soLieu.createMany({
        data: soLieu
          .filter((s) => s.giaTri !== null || s.chuaCoSoLieu)
          .map((s) => ({
            baoCaoKyId: id,
            chiTieuId: idTheoMa.get(s.ma)!,
            giaTri: s.giaTri === null ? null : BigInt(s.giaTri),
            lyDoTrong: s.lyDoTrong,
            ...luc,
          })),
      });
      await tx.ketQuaViec.deleteMany({ where: { baoCaoKyId: id, nhiemVuId: { in: nc.viec.map((v) => v.id) } } });
      await tx.ketQuaViec.createMany({
        data: ketQuaViec.flatMap(({ nhiemVuId, noiDung }) => (noiDung === null ? [] : [{ baoCaoKyId: id, nhiemVuId, noiDung, ...luc }])),
      });
      return doc(tx, donViId, kyId, false);
    });
  }

  /** Gắn hoặc thay tệp báo cáo đã ký số. Mọi điều kiện được kiểm TRƯỚC khi đọc `vao.luong`, rồi kiểm lại lúc ghi. */
  async function ganTep(kyId: number, vao: TepGuiLen & { phienBan: number }, nguoi: NguoiThucHien): Promise<BaoCaoQuy> {
    const nguoiDonVi = doiHoiDonVi(nguoi);
    const { donViId } = nguoiDonVi;
    const { baoCao: truoc } = await docDeSua(db, donViId, kyId, vao.phienBan);
    const cauHetCho = truoc?.tep ? THAY_TEP_HET_CHO : undefined;
    const ganVao = async (tx: Tx, tepId: number) => {
      const nc = await docDeSua(tx, donViId, kyId, vao.phienBan);
      await ghiHoacTao(tx, nc, { tepId });
      const cu = nc.baoCao?.tepId ?? null;
      const maLuu = cu === null ? [] : [await tep.xoaDong(tx, cu, nguoi)];
      return { ket: await doc(tx, donViId, kyId, false), maLuu };
    };
    const { ket, maLuu } = await tep.nhan(vao, nguoiDonVi, ganVao, cauHetCho).catch(trungKhoaThanhConflict);
    await tep.xoaTrenDia(maLuu);
    return ket;
  }

  async function xoaTep(kyId: number, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<BaoCaoQuy> {
    const { donViId } = doiHoiDonVi(nguoi);
    const { ket, maLuu } = await giaoDichPhienBan(db, async (tx) => {
      const nc = await docDeSua(tx, donViId, kyId, vao.phienBan);
      const tepId = nc.baoCao?.tepId ?? null;
      if (tepId === null) throw notFound('Báo cáo này chưa có tệp.');
      await ghi(tx, nc.baoCao!, { tepId: null });
      const maLuu = await tep.xoaDong(tx, tepId, nguoi);
      return { ket: await doc(tx, donViId, kyId, false), maLuu };
    });
    await tep.xoaTrenDia([maLuu]);
    return ket;
  }

  /** Còn thiếu gì → KIEM_TRA_KHONG_DAT (422), `details` là { loi, canhBao, chuaGuiDuocVi }. */
  async function gui(kyId: number, vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<BaoCaoQuy> {
    const { donViId } = doiHoiDonVi(nguoi);
    return giaoDichPhienBan(db, async (tx) => {
      const nc = await docDeSua(tx, donViId, kyId, vao.phienBan);
      const { kiemTra, chuaGuiDuocVi } = await sangBaoCao(tx, nc, false);
      const b = nc.baoCao;
      if (!b || kiemTra.loi.length + chuaGuiDuocVi.length > 0) {
        throw kiemTraKhongDat({ ...kiemTra, chuaGuiDuocVi }, chuaGuiDuocVi[0]?.thongBao);
      }
      const luc = bayGio();
      await ghi(tx, b, {
        trangThai: 'DA_GUI',
        khoaSoBaoCao: khoaSoBaoCao(b.soBaoCao, b.ngayKy),
        guiLuc: luc,
        guiBoiId: nguoi.taiKhoanId,
        yKienTraLai: null,
        traLaiLuc: null,
        traLaiBoiId: null,
      });
      await ghiNhatKyBaoCao(tx, 'bao_cao.gui', nguoi, b.id, nc, { nopSauHan: laNopSauHan(luc, nc.ky.hanNop) });
      return doc(tx, donViId, kyId, false);
    });
  }

  // ---------- Phòng 2 ----------

  async function thamDinh(
    id: number,
    phienBan: number,
    nguoi: NguoiThucHien,
    hanhDong: HanhDong,
    /** Trạng thái phải có, và câu báo khi không đúng. */
    tu: { trangThai: TrangThaiBaoCao; cau: string },
    xuLy: (nc: NguCanhBaoCao & { baoCao: DongBaoCao }, tx: Tx) => Promise<Prisma.BaoCaoKyUncheckedUpdateManyInput>,
  ): Promise<BaoCaoQuy> {
    doiHoiQuyen(nguoi, 'tham_dinh.thuc_hien');
    return giaoDichPhienBan(db, async (tx) => {
      const dong = await tx.baoCaoKy.findUnique({ where: { id }, select: { donViId: true, kyId: true } });
      if (!dong) throw notFound(KHONG_CO);
      const nc = await docNguCanh(tx, dong.donViId, dong.kyId);
      const baoCao = nc.baoCao!;
      doiHoiPhienBan(baoCao, phienBan);
      await doiHoiMauChiTrenMau(tx, nguoi, [nc.phamVi.donVi]);
      doiHoiKyMo(nc.ky);
      if (baoCao.trangThai !== tu.trangThai) throw invalidState(tu.cau);
      await ghi(tx, baoCao, await xuLy({ ...nc, baoCao }, tx));
      const camKet = hanhDong === 'bao_cao.xac_nhan' && nc.phamVi.laDonViCuaBan;
      await ghiNhatKyBaoCao(tx, hanhDong, nguoi, id, nc, camKet ? { camKetKhacNguoiNhap: true } : {});
      return doc(tx, dong.donViId, dong.kyId, true);
    });
  }

  const PHAI_DA_GUI = { trangThai: 'DA_GUI', cau: 'Báo cáo này không ở trạng thái đã gửi.' } as const;
  const tenDeSo = (s: string | null): string => boDau(chuanHoaTen(s ?? ''));

  const xacNhan = (
    id: number,
    vao: { phienBan: number; camKetKhacNguoiNhap?: boolean | undefined },
    nguoi: NguoiThucHien,
  ): Promise<BaoCaoQuy> =>
    thamDinh(id, vao.phienBan, nguoi, 'bao_cao.xac_nhan', PHAI_DA_GUI, async ({ phamVi, baoCao }, tx) => {
      if (phamVi.laDonViCuaBan) {
        const t = await tx.taiKhoan.findUnique({ where: { id: nguoi.taiKhoanId }, select: { hoTen: true } });
        if (tenDeSo(t?.hoTen ?? null) === tenDeSo(baoCao.nguoiLapHoTen)) throw invalidState(CAU_HAI_NGUOI);
        if (vao.camKetKhacNguoiNhap !== true) throw fieldError('camKetKhacNguoiNhap', CAU_HAI_NGUOI);
      }
      return { trangThai: 'DA_XAC_NHAN', xacNhanLuc: bayGio(), xacNhanBoiId: nguoi.taiKhoanId };
    });

  const traLai = (id: number, vao: { phienBan: number; yKien: string }, nguoi: NguoiThucHien): Promise<BaoCaoQuy> =>
    thamDinh(id, vao.phienBan, nguoi, 'bao_cao.tra_lai', PHAI_DA_GUI, async () => ({
      trangThai: 'TRA_LAI',
      yKienTraLai: giaTriDat(kiemDoanVan('yKien', vao.yKien, 'Ghi ý kiến để đơn vị biết cần sửa gì.')),
      traLaiLuc: bayGio(),
      traLaiBoiId: nguoi.taiKhoanId,
    }));

  const huyXacNhan = (id: number, vao: { phienBan: number; lyDo: string }, nguoi: NguoiThucHien): Promise<BaoCaoQuy> =>
    thamDinh(
      id,
      vao.phienBan,
      nguoi,
      'bao_cao.huy_xac_nhan',
      { trangThai: 'DA_XAC_NHAN', cau: 'Báo cáo này chưa được xác nhận nên không có gì để hủy.' },
      async ({ phamVi, ky }, tx) => {
        await doiHoiQuySauChuaGui(tx, phamVi.donVi.id, ky.denNgay);
        return { trangThai: 'DA_GUI', ...dataHuyXacNhan(vao.lyDo, nguoi) };
      },
    );

  // ---------- Hàng chờ ----------

  /** Số báo cáo Phòng 2 còn phải xử lý. Kỳ đã khóa thì không xác nhận được nên không đếm. */
  async function demCho(nguoi: NguoiThucHien): Promise<number> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return db.baoCaoKy.count({ where: { trangThai: 'DA_GUI', ky: { loai: 'QUY', trangThai: 'DANG_MO' } } });
  }

  /** Cho `GET /api/tham-dinh/bao-cao-quy`: một kỳ, gửi trước đứng trước, chưa gửi xếp cuối. */
  async function dsCho(loc: LocBaoCaoCho, nguoi: NguoiThucHien): Promise<Trang<BaoCaoChoXacNhan>> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const cacKy = await docCacKy(db);
    const ky = cacKy.find((k) => k.id === loc.kyId);
    if (!ky) throw notFound(KHONG_CO_KY);
    const tu = loc.tuKhoa ? boDau(chuanHoaTen(loc.tuKhoa)) : '';
    const dong = (
      await db.baoCaoKy.findMany({
        where: { kyId: ky.id, trangThai: loc.trangThai ?? 'DA_GUI', ...(loc.loai ? { donVi: { loai: loc.loai } } : {}) },
        select: {
          id: true,
          donViId: true,
          trangThai: true,
          soBaoCao: true,
          ngayKy: true,
          guiLuc: true,
          khoKhan: true,
          deXuat: true,
          soLieu: kemNoiDung.soLieu,
          donVi: { select: { ...cotDonViTomTat, tenKhongDau: true, mucViecRieng: true, bieuSoRieng: true } },
        },
      })
    )
      .filter((b) => b.donVi.tenKhongDau.includes(tu))
      .sort((a, b) => (a.guiLuc?.getTime() ?? Infinity) - (b.guiLuc?.getTime() ?? Infinity) || a.id - b.id);

    const nhom = await docNhom(db);
    const xet = dong.map((b) => ({ ...b, ...phanLoaiDonVi(docMucViecRieng(b.donVi.mucViecRieng), nhom) }));
    // Không lọc theo dấu hiệu thì chỉ tính dấu hiệu cho trang đang xem.
    const canTinh = loc.coDauHieu === undefined ? catTrang(xet, loc.page, loc.pageSize) : xet;
    const dauHieu = await tinhDauHieu(canTinh, ky, quyLienTruoc(ky, cacKy));
    const qua = canTinh
      .map((b, i) => ({ b, dauHieu: dauHieu[i]! }))
      .filter((x) => loc.coDauHieu === undefined || (x.dauHieu.length > 0) === loc.coDauHieu);
    const trang = loc.coDauHieu === undefined ? qua : catTrang(qua, loc.page, loc.pageSize);
    return {
      data: trang.map(({ b, dauHieu }) => ({
        id: b.id,
        donVi: { ...sangDonViTomTat(b.donVi), laDonViCuaBan: b.laDonViCuaBan },
        ky: sangKy(ky, true),
        trangThai: b.trangThai,
        soBaoCao: b.soBaoCao,
        ngayKy: b.ngayKy,
        guiLuc: isoHoacNull(b.guiLuc),
        dauHieu,
        coKhoKhan: b.khoKhan !== null,
        coDeXuat: b.deXuat !== null,
      })),
      meta: { page: loc.page, pageSize: loc.pageSize, total: loc.coDauHieu === undefined ? xet.length : qua.length },
    };
  }

  type DongXetDauHieu = Pick<DongBaoCao, 'id' | 'donViId' | 'ngayKy' | 'guiLuc' | 'soLieu'> & {
    donVi: { loai: LoaiDonVi; bieuSoRieng: PhamViDonVi['bieuSoRieng'] };
    nhapSo: boolean;
  };

  /** Dấu hiệu của nhiều báo cáo cùng kỳ, đọc CSDL một lượt. Cùng hàm core với trang chi tiết nên không lệch nhau. */
  async function tinhDauHieu(ds: readonly DongXetDauHieu[], ky: DongKy, truoc: DongKy | null): Promise<DauHieuBaoCao[][]> {
    if (ds.length === 0) return [];
    const nguong = await docNguong(db);
    const chiTieu = await docChiTieu(db);
    // Số cùng ô của các đơn vị cùng loại đã gửi.
    const cungLoai = new Map<string, { baoCaoKyId: number; giaTri: number }[]>();
    for (const s of await db.soLieu.findMany({
      where: { giaTri: { not: null }, baoCaoKy: { kyId: ky.id, trangThai: { in: DA_GUI } } },
      select: { chiTieuId: true, giaTri: true, baoCaoKyId: true, baoCaoKy: { select: { donVi: { select: { loai: true } } } } },
    })) {
      const khoa = `${s.baoCaoKy.donVi.loai}:${s.chiTieuId}`;
      const co = cungLoai.get(khoa) ?? [];
      co.push({ baoCaoKyId: s.baoCaoKyId, giaTri: Number(s.giaTri) });
      cungLoai.set(khoa, co);
    }
    const quyTruoc = new Map(
      truoc === null
        ? []
        : (
            await db.baoCaoKy.findMany({
              where: { kyId: truoc.id, donViId: { in: ds.map((b) => b.donViId) } },
              select: { donViId: true, soLieu: kemNoiDung.soLieu },
            })
          ).map((b) => [b.donViId, giaTriTheoO(b)] as const),
    );
    return ds.map((b) => {
      const giaTri = giaTriTheoO(b);
      const o = oCuaDonVi(chiTieu, { nhapSo: b.nhapSo, bieuSoRieng: b.donVi.bieuSoRieng }, ky.denNgay);
      const co = (dieuKien: (c: ChiTieuCoKy, v: number | null) => boolean): boolean => o.some((c) => dieuKien(c, giaTri.get(c.id) ?? null));
      const khac = (c: ChiTieuCoKy): number[] =>
        (cungLoai.get(`${b.donVi.loai}:${c.id}`) ?? []).filter((x) => x.baoCaoKyId !== b.id).map((x) => x.giaTri);
      const canXet = (c: ChiTieuCoKy, v: number | null): boolean => v !== null && v >= nguongCuaO(c.kieu, nguong.cao.giaTriToiThieu);
      const ket: DauHieuBaoCao[] = [];
      if (co((c, v) => canXet(c, v) && laSoCao(v, c.kieu, khac(c), nguong.cao))) ket.push('W1');
      const truocCua = quyTruoc.get(b.donViId);
      if (co((c, v) => laTangGiamManh({ giaTri: v, quyTruoc: truocCua?.get(c.id) ?? null, chiTieu: c }, nguong.tangGiam))) ket.push('W2');
      if (laKyTruocCuoiQuy(b.ngayKy, ky)) ket.push('W4');
      if (laNopSauHan(b.guiLuc, ky.hanNop)) ket.push('NOP_SAU_HAN');
      return ket;
    });
  }

  return {
    dsCuaToi,
    cuaToi,
    dsCuaDonVi,
    cuaDonVi,
    luu,
    ganTep,
    xoaTep,
    gui,
    xacNhan,
    traLai,
    huyXacNhan,
    demCho,
    dsCho,
  };
}
export type BaoCaoService = ReturnType<typeof taoBaoCaoService>;
