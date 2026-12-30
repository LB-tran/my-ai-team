// Việc có thời hạn của đơn vị: khai, gửi, minh chứng, xác nhận (ARCHITECTURE.md mục 17.3.3 đến 17.3.5, 17.3.9).
//
// Thứ tự kiểm của mọi lệnh ghi: quyền → phạm vi (404) → phienBan (409) → trạng thái (409) → nội dung (400).
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { conflict, fieldError, invalidState, notFound, validationError } from '@/core/errors';
import { boHieuLuc } from '@/core/danh-muc';
import type { Ngay, NhiemVu, ViecChiTiet, ViecCuaDonVi } from '@/core/kieu';
import type { HanhDong } from '@/core/nhan';
import { homNay } from '@/core/ngay';
import { bayGio } from '@/core/thoi-gian';
import {
  CAU_CHUA_NHAN_BAN_MAT,
  CAU_HAI_NGUOI,
  CAU_THIEU_BAN_KE_HOACH,
  CAU_XAC_NHAN_THIEU_MINH_CHUNG,
  canNhanBanMat,
  duBanKeHoach,
  duocSuaViec,
  kiemDoanVan,
  kiemGuiHoanThanh,
  kiemLuuTinhTrang,
  kiemVanBan,
  loiThemMinhChung,
} from '@/core/viec';
import type { KetQuaKiem } from '@/core/viec';
import type { Prisma } from '@/models/db';
import { ghiNhatKy } from './audit-service';
import { docPhamViDonVi, docViecKhongConApDung } from './danh-muc-service';
import type { PhamViDonVi } from './danh-muc-service';
import { DA_DOI_NOI_KHAC, giaoDichPhienBan, trungKhoaThanhConflict } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { kemMinhChung, sangHuyXacNhan, sangMinhChung, sangViecHienThi, sangViecKhongConApDung, viecXet } from './mappers';
import type { DongViec } from './mappers';
import type { TepGuiLen, TepService } from './tep-service';

const KHONG_CO_VIEC = 'Không tìm thấy việc này.';
const KHONG_CO_MINH_CHUNG = 'Không tìm thấy minh chứng này.';
const KHONG_CON_AP_DUNG = 'Việc này không còn áp dụng với đơn vị nên chỉ xem được, không sửa được.';
const KHONG_SUA_DUOC = 'Việc đang chờ xác nhận hoặc đã được xác nhận nên không sửa được.';

/** Lấy giá trị đã chuẩn hóa, hoặc ném VALIDATION_ERROR kèm đủ các lỗi. */
export function giaTriDat<T>(k: KetQuaKiem<T>): T {
  if (k.giaTri === null) throw validationError(k.loi);
  return k.giaTri;
}

/** Người dùng quyền Đơn vị, chắc chắn có đơn vị. */
export function doiHoiDonVi(
  nguoi: NguoiThucHien,
  quyenHan: 'viec.cua_minh' | 'tai_san.cua_minh' = 'viec.cua_minh',
): NguoiThucHien & { donViId: number } {
  doiHoiQuyen(nguoi, quyenHan);
  if (nguoi.donViId === null) throw notFound('Không tìm thấy đơn vị.');
  return { ...nguoi, donViId: nguoi.donViId };
}

/** Xóa dữ liệu mẫu là xóa cả tài khoản mẫu, nên hồ sơ thật không được mang dấu thẩm định của tài khoản đó. */
export async function doiHoiMauChiTrenMau(tx: Tx, nguoi: NguoiThucHien, donVi: readonly { laMau: boolean }[]): Promise<void> {
  if (donVi.every((d) => d.laMau)) return;
  const { laMau } = await tx.taiKhoan.findUniqueOrThrow({ where: { id: nguoi.taiKhoanId }, select: { laMau: true } });
  if (laMau) throw invalidState('Tài khoản mẫu không thao tác trên dữ liệu thật.');
}

/** Phần ghi chung khi hủy xác nhận việc, số liệu nền, báo cáo quý. Xác nhận lại thì ba cột lý do giữ nguyên. */
export const dataHuyXacNhan = (lyDo: string, nguoi: NguoiThucHien) => ({
  xacNhanLuc: null,
  xacNhanBoiId: null,
  lyDoHuyXacNhan: giaTriDat(kiemDoanVan('lyDo', lyDo, 'Ghi lý do hủy xác nhận.')),
  huyXacNhanLuc: bayGio(),
  huyXacNhanBoiId: nguoi.taiKhoanId,
});

export type VaoLuuViec = { phienBan: number; trangThai: 'CHUA_LAM' | 'DANG_LAM'; lyDoCham: string | null; ngayDuKien: Ngay | null };
export type VaoGuiViec =
  | { phienBan: number; deNghi: 'HOAN_THANH'; ngayXongThucTe: Ngay; lyDoCham: string | null }
  | { phienBan: number; deNghi: 'KHONG_PHAT_SINH'; lyDoKhongPhatSinh: string };
export type VaoMinhChung =
  | { loai: 'VAN_BAN'; soVanBan: string; ngayVanBan: Ngay; trichYeu: string | null }
  | { loai: 'VAN_BAN_MAT' };

/** Một việc trong phạm vi của một đơn vị, và bản ghi đã khai nếu có. */
interface NguCanhViec {
  phamVi: PhamViDonVi;
  nhiemVu: NhiemVu;
  viec: DongViec | null;
}

export function taoViecService(db: Db, tep: TepService) {
  // ---------- Đọc ----------

  /** Để đọc: việc ngoài phạm vi mà đơn vị đã khai thì vẫn trả, kèm `khongConApDung`. */
  async function docViecDeXem(kho: Tx, donViId: number, nhiemVuId: number): Promise<NguCanhViec & { khongConApDung: boolean }> {
    const phamVi = await docPhamViDonVi(kho, donViId);
    const viec = await kho.viecDonVi.findUnique({
      where: { nhiemVuId_donViId: { nhiemVuId, donViId } },
      include: kemMinhChung,
    });
    const nhiemVu = phamVi.viec.find((v) => v.id === nhiemVuId && v.hanNgay !== null);
    if (nhiemVu) return { phamVi, nhiemVu, viec, khongConApDung: false };
    const [cu] = viec ? await docViecKhongConApDung(kho, phamVi, [viec]) : [];
    if (!cu) throw notFound(KHONG_CO_VIEC);
    return { phamVi, nhiemVu: cu, viec, khongConApDung: true };
  }

  /** Để ghi. */
  async function docViec(kho: Tx, donViId: number, nhiemVuId: number): Promise<NguCanhViec> {
    const { khongConApDung, ...nc } = await docViecDeXem(kho, donViId, nhiemVuId);
    if (khongConApDung) throw invalidState(KHONG_CON_AP_DUNG);
    return nc;
  }

  /** Bản ghi theo id của ViecDonVi, cho người của Ban. */
  async function docViecTheoId(kho: Tx, id: number): Promise<NguCanhViec & { viec: DongViec }> {
    const v = await kho.viecDonVi.findUnique({ where: { id }, select: { donViId: true, nhiemVuId: true } });
    if (!v) throw notFound(KHONG_CO_VIEC);
    const nc = await docViec(kho, v.donViId, v.nhiemVuId);
    if (!nc.viec) throw notFound(KHONG_CO_VIEC);
    return { ...nc, viec: nc.viec };
  }

  async function chiTiet(kho: Tx, donViId: number, nhiemVuId: number, choBan: boolean): Promise<ViecChiTiet> {
    const { phamVi, nhiemVu, viec, khongConApDung } = await docViecDeXem(kho, donViId, nhiemVuId);
    const nguoiXacNhan =
      choBan && viec?.xacNhanBoiId
        ? await kho.taiKhoan.findUnique({ where: { id: viec.xacNhanBoiId }, select: { hoTen: true, tenDangNhap: true } })
        : null;
    return {
      ...(khongConApDung ? sangViecKhongConApDung(nhiemVu, viec!, homNay()) : sangViecHienThi(nhiemVu, viec, homNay())),
      khongConApDung,
      donVi: phamVi.donVi,
      minhChung: viec?.minhChung.map(sangMinhChung) ?? [],
      duocSua: !khongConApDung && duocSuaViec(viec?.trangThai ?? null),
      laDonViCuaBan: phamVi.laDonViCuaBan,
      xacNhanBoiTen: nguoiXacNhan && (nguoiXacNhan.hoTen ?? nguoiXacNhan.tenDangNhap),
      huyXacNhan: sangHuyXacNhan(viec),
    };
  }

  async function danhSach(donViId: number): Promise<ViecCuaDonVi> {
    const { donVi, nhapSo, laDonViCuaBan, viec } = await docPhamViDonVi(db, donViId);
    const daKhai = new Map(
      (await db.viecDonVi.findMany({ where: { donViId }, include: kemMinhChung })).map((v) => [v.nhiemVuId, v]),
    );
    const hn = homNay();
    const lapLai = (chuKy: NhiemVu['chuKy']): NhiemVu[] => viec.filter((n) => n.chuKy === chuKy && n.anTuNgay === null).map(boHieuLuc);
    return {
      donVi,
      homNay: hn,
      nhapSo,
      laDonViCuaBan,
      coThoiHan: viec.filter((n) => n.hanNgay !== null).map((n) => sangViecHienThi(n, daKhai.get(n.id) ?? null, hn)),
      moiQuy: lapLai('MOI_QUY'),
      moiNam: lapLai('MOI_NAM'),
      khongConApDung: (await docViecKhongConApDung(db, { viec }, [...daKhai.values()])).map((n) =>
        sangViecKhongConApDung(n, daKhai.get(n.id)!, hn),
      ),
    };
  }

  async function cuaToi(nguoi: NguoiThucHien): Promise<ViecCuaDonVi> {
    return danhSach(doiHoiDonVi(nguoi).donViId);
  }

  async function motCuaToi(nhiemVuId: number, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    return chiTiet(db, doiHoiDonVi(nguoi).donViId, nhiemVuId, false);
  }

  async function cuaDonVi(donViId: number, nguoi: NguoiThucHien): Promise<ViecCuaDonVi> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return danhSach(donViId);
  }

  async function motCuaDonVi(donViId: number, nhiemVuId: number, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    return chiTiet(db, donViId, nhiemVuId, true);
  }

  // ---------- Ghi ----------

  /** Ghi có điều kiện theo phienBan: bản ghi đã đổi kể từ lúc đọc thì không ghi gì. */
  async function ghi(tx: Tx, viec: { id: number; phienBan: number }, data: Prisma.ViecDonViUncheckedUpdateManyInput): Promise<void> {
    const { count } = await tx.viecDonVi.updateMany({
      where: { id: viec.id, phienBan: viec.phienBan },
      data: { ...data, phienBan: { increment: 1 }, capNhatLuc: bayGio() },
    });
    if (count !== 1) throw conflict(DA_DOI_NOI_KHAC);
  }

  /** Ghi bản đã có, hoặc tạo bản ghi đầu tiên. Trả id của ViecDonVi. */
  async function ghiHoacTao(
    tx: Tx,
    nc: NguCanhViec,
    data: Omit<Prisma.ViecDonViUncheckedCreateInput, 'nhiemVuId' | 'donViId'>,
  ): Promise<number> {
    if (nc.viec) {
      await ghi(tx, nc.viec, data);
      return nc.viec.id;
    }
    const luc = bayGio();
    const khoa = { nhiemVuId: nc.nhiemVu.id, donViId: nc.phamVi.donVi.id };
    return (await tx.viecDonVi.create({ data: { ...data, ...khoa, phienBan: 1, taoLuc: luc, capNhatLuc: luc } })).id;
  }

  const giaoDichViec = <T>(viec: (tx: Tx) => Promise<T>): Promise<T> => giaoDichPhienBan(db, viec);

  function doiHoiPhienBan(viec: DongViec | null, phienBan: number): void {
    if ((viec?.phienBan ?? 0) !== phienBan) throw conflict(DA_DOI_NOI_KHAC);
  }

  function doiHoiDuocSua(viec: DongViec | null): void {
    if (!duocSuaViec(viec?.trangThai ?? null)) throw invalidState(KHONG_SUA_DUOC);
  }

  const ghiNhatKyViec = (
    tx: Tx,
    hanhDong: HanhDong,
    nguoi: NguoiThucHien,
    id: number,
    nc: NguCanhViec,
    them: Record<string, unknown> = {},
  ): Promise<void> =>
    ghiNhatKy(tx, {
      hanhDong,
      nguoi,
      doiTuong: `viec:${id}`,
      chiTiet: { maViec: nc.nhiemVu.ma, maDonVi: nc.phamVi.donVi.id, tenDonVi: nc.phamVi.donVi.ten, ...them },
    });

  // ---------- Đơn vị khai và gửi ----------

  async function luuTinhTrang(nhiemVuId: number, vao: VaoLuuViec, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    const { donViId } = doiHoiDonVi(nguoi);
    return giaoDichViec(async (tx) => {
      const nc = await docViec(tx, donViId, nhiemVuId);
      doiHoiPhienBan(nc.viec, vao.phienBan);
      doiHoiDuocSua(nc.viec);
      await ghiHoacTao(tx, nc, giaTriDat(kiemLuuTinhTrang(vao, nc.nhiemVu.hanNgay, homNay())));
      return chiTiet(tx, donViId, nhiemVuId, false);
    });
  }

  async function gui(nhiemVuId: number, vao: VaoGuiViec, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    const { donViId } = doiHoiDonVi(nguoi);
    return giaoDichViec(async (tx) => {
      const nc = await docViec(tx, donViId, nhiemVuId);
      const minhChung = nc.viec ? viecXet(nc.viec).minhChung : [];
      doiHoiPhienBan(nc.viec, vao.phienBan);
      doiHoiDuocSua(nc.viec);
      let noiDung;
      if (vao.deNghi === 'HOAN_THANH') {
        noiDung = { ...giaTriDat(kiemGuiHoanThanh(vao, nc.nhiemVu.hanNgay, homNay())), lyDoKhongPhatSinh: null };
        if (!duBanKeHoach(nc.nhiemVu, minhChung)) throw invalidState(CAU_THIEU_BAN_KE_HOACH);
      } else {
        const lyDo = giaTriDat(kiemDoanVan('lyDoKhongPhatSinh', vao.lyDoKhongPhatSinh, 'Ghi lý do không phát sinh.'));
        noiDung = { lyDoKhongPhatSinh: lyDo, ngayXongThucTe: null };
      }
      const id = await ghiHoacTao(tx, nc, {
        ...noiDung,
        trangThai: 'CHO_XAC_NHAN',
        deNghi: vao.deNghi,
        guiLuc: bayGio(),
        guiBoiId: nguoi.taiKhoanId,
        yKienTraLai: null,
        traLaiLuc: null,
        traLaiBoiId: null,
      });
      await ghiNhatKyViec(tx, 'viec.gui', nguoi, id, nc, { deNghi: vao.deNghi, soMinhChung: minhChung.length });
      return chiTiet(tx, donViId, nhiemVuId, false);
    });
  }

  // ---------- Minh chứng ----------

  function doiHoiThemDuoc(nc: NguCanhViec, loai: 'VAN_BAN' | 'TEP' | 'VAN_BAN_MAT'): void {
    doiHoiDuocSua(nc.viec);
    const loi = loiThemMinhChung(nc.nhiemVu, loai, nc.viec?.minhChung ?? []);
    if (loi) throw invalidState(loi);
  }

  /** Tăng phienBan; chưa khai việc thì tạo bản ghi "Đang làm". */
  const chamVaoViec = (tx: Tx, nc: NguCanhViec): Promise<number> =>
    ghiHoacTao(tx, nc, { trangThai: nc.viec?.trangThai ?? 'DANG_LAM' });

  async function themMinhChung(nhiemVuId: number, vao: VaoMinhChung, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    const { donViId } = doiHoiDonVi(nguoi);
    return giaoDichViec(async (tx) => {
      const nc = await docViec(tx, donViId, nhiemVuId);
      doiHoiThemDuoc(nc, vao.loai);
      const noiDung = vao.loai === 'VAN_BAN' ? giaTriDat(kiemVanBan(vao, homNay())) : {};
      const viecDonViId = await chamVaoViec(tx, nc);
      await tx.minhChung.create({
        data: { ...noiDung, loai: vao.loai, viecDonViId, taoBoiId: nguoi.taiKhoanId, taoLuc: bayGio() },
      });
      return chiTiet(tx, donViId, nhiemVuId, false);
    });
  }

  /** Minh chứng chỉ gồm một tệp PDF. Mọi điều kiện được kiểm TRƯỚC khi đọc `vao.luong`, rồi kiểm lại lúc ghi. */
  async function themTep(nhiemVuId: number, vao: TepGuiLen, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    const nguoiDonVi = doiHoiDonVi(nguoi);
    const { donViId } = nguoiDonVi;
    doiHoiThemDuoc(await docViec(db, donViId, nhiemVuId), 'TEP');
    return tep
      .nhan(vao, nguoiDonVi, async (tx, tepId) => {
        const nc = await docViec(tx, donViId, nhiemVuId);
        doiHoiThemDuoc(nc, 'TEP');
        const viecDonViId = await chamVaoViec(tx, nc);
        await tx.minhChung.create({ data: { loai: 'TEP', tepId, viecDonViId, taoBoiId: nguoi.taiKhoanId, taoLuc: bayGio() } });
        return chiTiet(tx, donViId, nhiemVuId, false);
      })
      .catch(trungKhoaThanhConflict);
  }

  /** Minh chứng của chính đơn vị; của đơn vị khác thì coi như không có. */
  async function docMinhChung(kho: Tx, id: number, donViId: number) {
    const m = await kho.minhChung.findUnique({
      where: { id },
      select: { loai: true, tepId: true, viecDonVi: { select: { donViId: true, nhiemVuId: true } } },
    });
    if (!m?.viecDonVi || m.viecDonVi.donViId !== donViId) throw notFound(KHONG_CO_MINH_CHUNG);
    return { loai: m.loai, tepId: m.tepId, nc: await docViec(kho, donViId, m.viecDonVi.nhiemVuId) };
  }

  /** Gắn tệp PDF vào minh chứng "Văn bản" chưa có tệp. */
  async function ganTep(minhChungId: number, vao: TepGuiLen, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    const nguoiDonVi = doiHoiDonVi(nguoi);
    const { donViId } = nguoiDonVi;
    const docVaKiem = async (kho: Tx): Promise<NguCanhViec> => {
      const { loai, tepId, nc } = await docMinhChung(kho, minhChungId, donViId);
      doiHoiDuocSua(nc.viec);
      if (loai !== 'VAN_BAN') throw invalidState('Chỉ gắn được tệp vào minh chứng là văn bản có số, ngày.');
      if (tepId !== null) throw invalidState('Minh chứng này đã có tệp. Xóa minh chứng rồi thêm lại nếu cần thay tệp.');
      return nc;
    };
    await docVaKiem(db);
    return tep.nhan(vao, nguoiDonVi, async (tx, tepId) => {
      const nc = await docVaKiem(tx);
      await chamVaoViec(tx, nc);
      await tx.minhChung.update({ where: { id: minhChungId }, data: { tepId } });
      return chiTiet(tx, donViId, nc.nhiemVu.id, false);
    });
  }

  async function xoaMinhChung(minhChungId: number, nguoi: NguoiThucHien): Promise<ViecChiTiet> {
    const { donViId } = doiHoiDonVi(nguoi);
    const { ket, maLuu } = await giaoDichViec(async (tx) => {
      const { tepId, nc } = await docMinhChung(tx, minhChungId, donViId);
      doiHoiDuocSua(nc.viec);
      await chamVaoViec(tx, nc);
      await tx.minhChung.delete({ where: { id: minhChungId } });
      const maLuu = tepId === null ? [] : [await tep.xoaDong(tx, tepId, nguoi)];
      return { ket: await chiTiet(tx, donViId, nc.nhiemVu.id, false), maLuu };
    });
    await tep.xoaTrenDia(maLuu);
    return ket;
  }

  // ---------- Phòng 2 ----------

  /** Phần chung của ba thao tác: quyền, tìm việc, phienBan, trạng thái, rồi ghi và ghi nhật ký. */
  async function thamDinh(
    id: number,
    phienBan: number,
    nguoi: NguoiThucHien,
    hanhDong: HanhDong,
    xuLy: (nc: NguCanhViec & { viec: DongViec }) => {
      data: Prisma.ViecDonViUncheckedUpdateManyInput;
      nhatKy?: Record<string, unknown>;
    },
  ): Promise<ViecChiTiet> {
    doiHoiQuyen(nguoi, 'tham_dinh.thuc_hien');
    return giaoDichViec(async (tx) => {
      const nc = await docViecTheoId(tx, id);
      doiHoiPhienBan(nc.viec, phienBan);
      await doiHoiMauChiTrenMau(tx, nguoi, [nc.phamVi.donVi]);
      const { data, nhatKy } = xuLy(nc);
      await ghi(tx, nc.viec, data);
      await ghiNhatKyViec(tx, hanhDong, nguoi, id, nc, { deNghi: nc.viec.deNghi, ...nhatKy });
      return chiTiet(tx, nc.phamVi.donVi.id, nc.nhiemVu.id, true);
    });
  }

  function doiHoiChoXacNhan(viec: DongViec): void {
    if (viec.trangThai !== 'CHO_XAC_NHAN') throw invalidState('Việc này không ở trạng thái chờ xác nhận.');
  }

  const xacNhan = (
    id: number,
    vao: { phienBan: number; daNhanBanMat?: boolean; camKetKhacNguoiNhap?: boolean },
    nguoi: NguoiThucHien,
  ): Promise<ViecChiTiet> =>
    thamDinh(id, vao.phienBan, nguoi, 'viec.xac_nhan', ({ phamVi, nhiemVu, viec }) => {
      doiHoiChoXacNhan(viec);
      const { minhChung } = viecXet(viec);
      const hoanThanh = viec.deNghi === 'HOAN_THANH';
      if (hoanThanh && minhChung.length === 0) throw invalidState(CAU_XAC_NHAN_THIEU_MINH_CHUNG);
      const quaBanMat = hoanThanh && canNhanBanMat(nhiemVu, minhChung);
      if (quaBanMat && vao.daNhanBanMat !== true) throw fieldError('daNhanBanMat', CAU_CHUA_NHAN_BAN_MAT);
      if (phamVi.laDonViCuaBan && vao.camKetKhacNguoiNhap !== true) throw fieldError('camKetKhacNguoiNhap', CAU_HAI_NGUOI);
      return {
        data: {
          trangThai: hoanThanh ? 'HOAN_THANH' : 'KHONG_PHAT_SINH',
          xacNhanLuc: bayGio(),
          xacNhanBoiId: nguoi.taiKhoanId,
          daNhanBanMat: quaBanMat,
        },
        nhatKy: {
          ...(quaBanMat ? { daNhanBanMat: true } : {}),
          ...(phamVi.laDonViCuaBan ? { camKetKhacNguoiNhap: true } : {}),
        },
      };
    });

  /** Về "Đang làm", giữ nguyên mọi nội dung đơn vị đã khai để sửa rồi gửi lại. */
  const traLai = (id: number, vao: { phienBan: number; yKien: string }, nguoi: NguoiThucHien): Promise<ViecChiTiet> =>
    thamDinh(id, vao.phienBan, nguoi, 'viec.tra_lai', ({ viec }) => {
      doiHoiChoXacNhan(viec);
      const yKienTraLai = giaTriDat(kiemDoanVan('yKien', vao.yKien, 'Ghi ý kiến để đơn vị biết cần sửa gì.'));
      return {
        data: { trangThai: 'DANG_LAM', deNghi: null, yKienTraLai, traLaiLuc: bayGio(), traLaiBoiId: nguoi.taiKhoanId },
      };
    });

  /** Lý do lưu ở bản ghi việc (mục 18.13); nhật ký chỉ ghi là có hủy. */
  const huyXacNhan = (id: number, vao: { phienBan: number; lyDo: string }, nguoi: NguoiThucHien): Promise<ViecChiTiet> =>
    thamDinh(id, vao.phienBan, nguoi, 'viec.huy_xac_nhan', ({ viec }) => {
      if (viec.trangThai !== 'HOAN_THANH' && viec.trangThai !== 'KHONG_PHAT_SINH') {
        throw invalidState('Việc này chưa được xác nhận nên không có gì để hủy.');
      }
      const huy = dataHuyXacNhan(vao.lyDo, nguoi);
      return { data: { ...huy, trangThai: 'CHO_XAC_NHAN', daNhanBanMat: false } };
    });

  return {
    cuaToi,
    motCuaToi,
    cuaDonVi,
    motCuaDonVi,
    luuTinhTrang,
    gui,
    themMinhChung,
    themTep,
    ganTep,
    xoaMinhChung,
    xacNhan,
    traLai,
    huyXacNhan,
  };
}
export type ViecService = ReturnType<typeof taoViecService>;
