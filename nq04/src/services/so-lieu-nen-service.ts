// Số liệu nền của đơn vị (ARCHITECTURE.md mục 17.3.6, 17.3.9, 18.3.6, 19.3.5).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { conflict, fieldError, invalidState, notFound } from '@/core/errors';
import type { Ngay, SoLieuNen, TrangThaiBaoCao } from '@/core/kieu';
import { tenKyTrongCau } from '@/core/ky';
import type { HanhDong } from '@/core/nhan';
import { homNay } from '@/core/ngay';
import { DON_TON_TOI_DA, TIEN_NGHIN_TOI_DA, hienSo, hienTienTrieu, laDonTon, laTienNghin } from '@/core/so';
import { bayGio } from '@/core/thoi-gian';
import { CAU_HAI_NGUOI, dieuKienGuiSoLieuNen, kiemDoanVan } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from './audit-service';
import { docPhamViDonVi } from './danh-muc-service';
import { DA_DOI_NOI_KHAC, giaoDichPhienBan } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { isoHoacNull, kemMinhChung, laNopSauHan, sangHuyXacNhan, sangKy, sangTien, sangViecHienThi } from './mappers';
import { docKhaiTaiSan } from './tai-san-service';
import { dataHuyXacNhan, doiHoiDonVi, doiHoiMauChiTrenMau, giaTriDat } from './viec-service';

const KHONG_CO = 'Không tìm thấy số liệu nền này.';

export interface VaoLuuSoLieuNen {
  phienBan: number;
  conPhaiThuHoiNghin: number | null;
  donTon: number | null;
}

type DuLieuGhi = { trangThai: TrangThaiBaoCao } & Prisma.SoLieuNenUncheckedUpdateManyInput;

/**
 * Chuỗi số tồn (mục 18.3.6): số đã chốt mà báo cáo quý sau đang dựa vào thì không hủy xác nhận được.
 * `sauNgay`: ngày cuối kỳ của báo cáo định hủy; null là số liệu nền, tức xét mọi báo cáo quý.
 */
export async function doiHoiQuySauChuaGui(tx: Tx, donViId: number, sauNgay: Ngay | null): Promise<void> {
  const sau = await tx.baoCaoKy.findFirst({
    where: {
      donViId,
      trangThai: { in: ['DA_GUI', 'DA_XAC_NHAN'] },
      ky: { loai: 'QUY', ...(sauNgay === null ? {} : { denNgay: { gt: sauNgay } }) },
    },
    select: { trangThai: true, ky: true },
    orderBy: { ky: { denNgay: 'asc' } },
  });
  if (!sau) return;
  const ten = tenKyTrongCau(sau.ky);
  throw invalidState(
    sau.trangThai === 'DA_GUI'
      ? `Không hủy xác nhận được vì đơn vị đã gửi báo cáo ${ten} dựa trên số này. Trả lại báo cáo đó trước.`
      : `Không hủy xác nhận được vì báo cáo ${ten} của đơn vị đã được xác nhận dựa trên số này. Hủy xác nhận rồi trả lại báo cáo đó trước.`,
  );
}

const donViDuocSua = (t: TrangThaiBaoCao | null): boolean => t === null || t === 'NHAP' || t === 'TRA_LAI';

export function taoSoLieuNenService(db: Db) {
  /** Toàn bộ trang số liệu nền của một đơn vị, kể cả khi chưa lưu lần nào. */
  async function doc(kho: Tx, donViId: number, choBan: boolean): Promise<SoLieuNen> {
    const phamVi = await docPhamViDonVi(kho, donViId);
    const s = await kho.soLieuNen.findUnique({ where: { donViId }, include: { ky: true } });
    const ky = s?.ky ?? (await kho.kyBaoCao.findFirst({ where: { loai: 'SO_LIEU_NEN' }, orderBy: { nam: 'desc' } }));
    if (!ky) throw invalidState('Chưa có kỳ số liệu nền. Báo quản trị.');

    const nhiemVu = phamVi.viec.filter((n) => n.hanNgay !== null && n.hanNgay <= ky.denNgay);
    const daKhai = new Map(
      (
        await kho.viecDonVi.findMany({ where: { donViId, nhiemVuId: { in: nhiemVu.map((n) => n.id) } }, include: kemMinhChung })
      ).map((v) => [v.nhiemVuId, v]),
    );
    const { phan2, chuaKhai } = await docKhaiTaiSan(kho, donViId);
    const hn = homNay();
    const viecNam2026 = nhiemVu.map((n) => sangViecHienThi(n, daKhai.get(n.id) ?? null, hn));
    const trangThai = s?.trangThai ?? null;
    const conPhaiThuHoiNghin = sangTien(s?.conPhaiThuHoi ?? null);
    const donTon = s?.donTon ?? null;
    return {
      id: s?.id ?? null,
      donVi: phamVi.donVi,
      ky: sangKy(ky, choBan),
      trangThai,
      daKhoa: ky.trangThai === 'DA_KHOA',
      nhapSo: phamVi.nhapSo,
      laDonViCuaBan: phamVi.laDonViCuaBan,
      duocSua: ky.trangThai === 'DANG_MO' && donViDuocSua(trangThai),
      conPhaiThuHoiNghin,
      donTon,
      viecNam2026,
      // Gửi rồi thì không còn điều kiện nào để báo.
      thieu: donViDuocSua(trangThai)
        ? dieuKienGuiSoLieuNen({
            nam: ky.nam,
            nhapSo: phamVi.nhapSo,
            viec: viecNam2026.map((v) => ({ ...v, ma: v.nhiemVu.ma })),
            conPhaiThuHoiNghin,
            donTon,
            taiSanChuaKhai: chuaKhai,
          })
        : [],
      phan2,
      nopSauHan: laNopSauHan(s?.guiLuc ?? null, ky.hanNop),
      yKienTraLai: s?.yKienTraLai ?? null,
      traLaiLuc: isoHoacNull(s?.traLaiLuc ?? null),
      guiLuc: isoHoacNull(s?.guiLuc ?? null),
      xacNhanLuc: isoHoacNull(s?.xacNhanLuc ?? null),
      huyXacNhan: sangHuyXacNhan(s),
      phienBan: s?.phienBan ?? 0,
    };
  }

  const cuaToi = async (nguoi: NguoiThucHien): Promise<SoLieuNen> => doc(db, doiHoiDonVi(nguoi).donViId, false);

  async function cuaDonVi(donViId: number, nguoi: NguoiThucHien): Promise<SoLieuNen> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return doc(db, donViId, true);
  }

  // ---------- Ghi ----------

  const giaoDichNen = <T>(viec: (tx: Tx) => Promise<T>): Promise<T> => giaoDichPhienBan(db, viec);

  function doiHoiPhienBan(s: SoLieuNen, phienBan: number): void {
    if (s.phienBan !== phienBan) throw conflict(DA_DOI_NOI_KHAC);
  }

  function doiHoiDonViSuaDuoc(s: SoLieuNen): void {
    if (s.daKhoa) throw invalidState('Kỳ số liệu nền đã khóa nên không sửa được.');
    if (s.ky.trangThai !== 'DANG_MO') throw invalidState('Kỳ số liệu nền chưa mở.');
    if (!s.duocSua) throw invalidState('Số liệu nền đã gửi nên không sửa được. Cần sửa thì đề nghị Phòng 2 trả lại.');
  }

  async function ghi(tx: Tx, s: SoLieuNen, data: Omit<Prisma.SoLieuNenUncheckedCreateInput, 'donViId' | 'kyId'>): Promise<number> {
    const luc = bayGio();
    if (s.id === null) {
      const khoa = { donViId: s.donVi.id, kyId: s.ky.id };
      return (await tx.soLieuNen.create({ data: { ...data, ...khoa, phienBan: 1, taoLuc: luc, capNhatLuc: luc } })).id;
    }
    const { count } = await tx.soLieuNen.updateMany({
      where: { id: s.id, phienBan: s.phienBan },
      data: { ...data, phienBan: { increment: 1 }, capNhatLuc: luc },
    });
    if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
    return s.id;
  }

  const ghiNhatKyNen = (
    tx: Tx,
    hanhDong: HanhDong,
    nguoi: NguoiThucHien,
    id: number,
    s: SoLieuNen,
    them: Record<string, unknown> = {},
  ): Promise<void> =>
    ghiNhatKy(tx, {
      hanhDong,
      nguoi,
      doiTuong: `so_lieu_nen:${id}`,
      chiTiet: { maDonVi: s.donVi.id, tenDonVi: s.donVi.ten, ...them },
    });

  /** Lưu nháp hai số; nhận ô trống. Bị trả lại mà lưu thì vẫn là "Trả lại" cho tới khi gửi. */
  async function luu(vao: VaoLuuSoLieuNen, nguoi: NguoiThucHien): Promise<SoLieuNen> {
    const { donViId } = doiHoiDonVi(nguoi);
    return giaoDichNen(async (tx) => {
      const s = await doc(tx, donViId, false);
      doiHoiPhienBan(s, vao.phienBan);
      doiHoiDonViSuaDuoc(s);
      const { conPhaiThuHoiNghin: tien, donTon } = vao;
      if (!s.nhapSo && (tien !== null || donTon !== null)) {
        throw fieldError(tien !== null ? 'conPhaiThuHoiNghin' : 'donTon', 'Đơn vị này không phải nhập số.');
      }
      if (tien !== null && !laTienNghin(tien)) {
        throw fieldError('conPhaiThuHoiNghin', `Số tiền phải từ 0 đến ${hienTienTrieu(TIEN_NGHIN_TOI_DA)} triệu đồng.`);
      }
      if (donTon !== null && !laDonTon(donTon)) {
        throw fieldError('donTon', `Số đơn còn tồn phải là số nguyên từ 0 đến ${hienSo(DON_TON_TOI_DA)}.`);
      }
      await ghi(tx, s, { trangThai: s.trangThai ?? 'NHAP', conPhaiThuHoi: tien === null ? null : BigInt(tien), donTon });
      return doc(tx, donViId, false);
    });
  }

  /** Thiếu điều kiện → INVALID_STATE, `details.thieu` là danh sách cần bổ sung. */
  async function gui(vao: { phienBan: number }, nguoi: NguoiThucHien): Promise<SoLieuNen> {
    const { donViId } = doiHoiDonVi(nguoi);
    return giaoDichNen(async (tx) => {
      const s = await doc(tx, donViId, false);
      doiHoiPhienBan(s, vao.phienBan);
      doiHoiDonViSuaDuoc(s);
      if (s.thieu.length > 0) {
        throw invalidState(`Chưa gửi được số liệu nền. ${s.thieu.map((t) => t.thongBao).join(' ')}`, { thieu: s.thieu });
      }
      const luc = bayGio();
      const id = await ghi(tx, s, {
        trangThai: 'DA_GUI',
        guiLuc: luc,
        guiBoiId: nguoi.taiKhoanId,
        yKienTraLai: null,
        traLaiLuc: null,
        traLaiBoiId: null,
      });
      await ghiNhatKyNen(tx, 'so_lieu_nen.gui', nguoi, id, s, { nopSauHan: laNopSauHan(luc, s.ky.hanNop) });
      return doc(tx, donViId, false);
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
    xuLy: (s: SoLieuNen, tx: Tx) => DuLieuGhi | Promise<DuLieuGhi>,
  ): Promise<SoLieuNen> {
    doiHoiQuyen(nguoi, 'tham_dinh.thuc_hien');
    return giaoDichNen(async (tx) => {
      const dong = await tx.soLieuNen.findUnique({ where: { id }, select: { donViId: true } });
      if (!dong) throw notFound(KHONG_CO);
      const s = await doc(tx, dong.donViId, true);
      doiHoiPhienBan(s, phienBan);
      await doiHoiMauChiTrenMau(tx, nguoi, [s.donVi]);
      if (s.daKhoa) throw invalidState('Kỳ số liệu nền đã khóa nên không đổi được.');
      if (s.trangThai !== tu.trangThai) throw invalidState(tu.cau);
      const data = await xuLy(s, tx);
      const { count } = await tx.soLieuNen.updateMany({
        where: { id, phienBan },
        data: { ...data, phienBan: { increment: 1 }, capNhatLuc: bayGio() },
      });
      if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
      const camKet = hanhDong === 'so_lieu_nen.xac_nhan' && s.laDonViCuaBan;
      await ghiNhatKyNen(tx, hanhDong, nguoi, id, s, camKet ? { camKetKhacNguoiNhap: true } : {});
      return doc(tx, dong.donViId, true);
    });
  }

  const DA_GUI = { trangThai: 'DA_GUI', cau: 'Số liệu nền này không ở trạng thái đã gửi.' } as const;

  /** Không tự xác nhận các việc ở phần 1. */
  const xacNhan = (
    id: number,
    vao: { phienBan: number; camKetKhacNguoiNhap?: boolean },
    nguoi: NguoiThucHien,
  ): Promise<SoLieuNen> =>
    thamDinh(id, vao.phienBan, nguoi, 'so_lieu_nen.xac_nhan', DA_GUI, (s) => {
      if (s.laDonViCuaBan && vao.camKetKhacNguoiNhap !== true) throw fieldError('camKetKhacNguoiNhap', CAU_HAI_NGUOI);
      return { trangThai: 'DA_XAC_NHAN', xacNhanLuc: bayGio(), xacNhanBoiId: nguoi.taiKhoanId };
    });

  const traLai = (id: number, vao: { phienBan: number; yKien: string }, nguoi: NguoiThucHien): Promise<SoLieuNen> =>
    thamDinh(id, vao.phienBan, nguoi, 'so_lieu_nen.tra_lai', DA_GUI, () => ({
      trangThai: 'TRA_LAI',
      yKienTraLai: giaTriDat(kiemDoanVan('yKien', vao.yKien, 'Ghi ý kiến để đơn vị biết cần sửa gì.')),
      traLaiLuc: bayGio(),
      traLaiBoiId: nguoi.taiKhoanId,
    }));

  const huyXacNhan = (id: number, vao: { phienBan: number; lyDo: string }, nguoi: NguoiThucHien): Promise<SoLieuNen> =>
    thamDinh(
      id,
      vao.phienBan,
      nguoi,
      'so_lieu_nen.huy_xac_nhan',
      { trangThai: 'DA_XAC_NHAN', cau: 'Số liệu nền này chưa được xác nhận nên không có gì để hủy.' },
      async (s, tx) => {
        await doiHoiQuySauChuaGui(tx, s.donVi.id, null);
        return { trangThai: 'DA_GUI', ...dataHuyXacNhan(vao.lyDo, nguoi) };
      },
    );

  return { cuaToi, cuaDonVi, luu, gui, xacNhan, traLai, huyXacNhan };
}
export type SoLieuNenService = ReturnType<typeof taoSoLieuNenService>;
