// Nhập hàng loạt dự án, nhà đất từ Excel: tải mẫu, xem trước, thực hiện (ARCHITECTURE.md mục 19.3.9).
// Mọi câu báo cho đơn vị chỉ dựa trên tệp, danh sách xã, phường và các mục của chính đơn vị.
import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { NguoiThucHien } from '@/auth/context';
import { conflict, invalidState, notFound } from '@/core/errors';
import { CAC_LOAI_TAI_SAN, CAC_PHUONG_AN } from '@/core/kieu';
import type { XemTruocTaiSan } from '@/core/kieu';
import { homNay } from '@/core/ngay';
import { TEN_LOAI_TAI_SAN, TEN_PHUONG_AN } from '@/core/nhan';
import {
  CAC_COT_TAI_SAN,
  COT_TAI_SAN,
  DAU_VI_DU,
  GHI_CHU_NHAP_EXCEL,
  HIEN_TRANG_TOI_DA,
  PHUONG_AN_KHAC_TOI_DA,
  SO_DIA_BAN_TOI_DA,
  SO_DONG_EXCEL_TOI_DA,
  TEN_MUC_TOI_DA,
  TRANG_DANH_MUC,
  kiemBieuTaiSan,
  kiemDiaBan,
  kiemTepTaiSan,
  thieuMinhChungKhiXong,
} from '@/core/tai-san';
import type { KhoaCotTaiSan } from '@/core/tai-san';
import { gioThat } from '@/core/thoi-gian';
import { ghiNhatKy } from './audit-service';
import { taoTepExcel } from './bang-tinh';
import type { TepExcel } from './bang-tinh';
import { docDanhMucTaiSan } from './doc-tep-xlsx';
import { giaoDich } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { THOI_HAN_LO, boLoCho, donLoCu, goiLo, huyLo } from './lo-nhap';
import type { LoNhap } from './lo-nhap';
import { cotDonViTomTat } from './mappers';
import { lamSachTenTep } from './nhap-danh-sach-service';
import { docDiaBanChon, docMucSoTen, docNguoiGhi, ghiMucMoi, giaoDichCapMa, kiemSoMuc } from './tai-san-service';
import type { MucMoi } from './tai-san-service';
import { doiHoiDonVi } from './viec-service';

const LOAI_LO = 'TAI_SAN';
const KHONG_CO_LO = 'Không tìm thấy lần nhập này.';
const DA_THAY_DOI = 'Dữ liệu đã thay đổi so với lúc xem trước. Tải tệp lên lại.';

/** Cột `duLieu` của lô: kết quả lúc xem trước, không có dòng thô. */
interface DuLieuLo {
  /** Các mục đã kiểm, sẵn sàng ghi. Trống khi tệp còn dòng lỗi. */
  muc: MucMoi[];
  dong: XemTruocTaiSan['dong'];
  dem: XemTruocTaiSan['dem'];
  chuaDoHet: boolean;
  vuotSoMuc: string | null;
}
const duLieuCua = (lo: LoNhap): DuLieuLo => lo.duLieu as unknown as DuLieuLo;

/** Hình dạng nội dung lô, kiểm lại lúc thực hiện. `muc` xét riêng bằng khuonMuc, sau khi đã biết tệp không còn dòng lỗi. */
const khuonLo = z.object({ dem: z.object({ loi: z.int().min(0), seTao: z.int().min(0) }), muc: z.unknown().optional() });
/** Một mục đúng như xemTruoc() ghi vào lô: đủ mọi trường. Quy tắc nghiệp vụ do kiemBieuTaiSan() và kiemDiaBan() xét. */
const khuonMuc = z.array(
  z.strictObject({
    loai: z.enum(CAC_LOAI_TAI_SAN),
    ten: z.string(),
    hienTrang: z.string(),
    phuongAn: z.enum(CAC_PHUONG_AN),
    phuongAnKhac: z.string().nullable(),
    hanXuLy: z.string().nullable(),
    ngayXuLyXong: z.string().nullable(),
    diaBanIds: z.array(z.int()),
  }),
);

export function taoNhapTaiSanService(db: Db) {
  const donViCua = (nguoi: NguoiThucHien) => doiHoiDonVi(nguoi, 'tai_san.cua_minh');

  /** Đơn vị và các xã, phường đơn vị được ghi trong tệp. */
  async function docNoiKhai(kho: Tx, donViId: number) {
    const donVi = await kho.donVi.findUniqueOrThrow({ where: { id: donViId }, select: cotDonViTomTat });
    return { donVi, diaBan: donVi.loai === 'XA_PHUONG' ? [] : await docDiaBanChon(kho, donVi) };
  }

  function sangXemTruoc(lo: LoNhap): XemTruocTaiSan {
    const { dem, dong, vuotSoMuc = null, chuaDoHet = false } = duLieuCua(lo);
    const trangThai = lo.trangThai as XemTruocTaiSan['trangThai'];
    return {
      id: lo.id,
      tenTep: lo.tenTep,
      taoLuc: lo.taoLuc.toISOString(),
      hetHanLuc: lo.hetHanLuc.toISOString(),
      trangThai: trangThai === 'CHO_XAC_NHAN' && lo.hetHanLuc <= gioThat() ? 'HET_HAN' : trangThai,
      dem,
      chuaDoHet,
      vuotSoMuc,
      dong,
    };
  }

  /** Lô của tài khoản khác, hoặc lô danh sách đơn vị, coi như không có. */
  async function layLo(id: string, nguoi: NguoiThucHien & { donViId: number }): Promise<LoNhap> {
    const lo = await db.loNhap.findUnique({ where: { id } });
    if (!lo || lo.loai !== LOAI_LO || lo.taoBoiId !== nguoi.taiKhoanId || lo.donViId !== nguoi.donViId) throw notFound(KHONG_CO_LO);
    return lo;
  }

  // ---------- Tệp mẫu ----------

  async function tepMau(nguoi: NguoiThucHien): Promise<TepExcel> {
    const { donViId } = donViCua(nguoi);
    const donVi = await db.donVi.findUniqueOrThrow({ where: { id: donViId }, select: cotDonViTomTat });
    const laXa = donVi.loai === 'XA_PHUONG';
    const xa = laXa ? [] : (await docDiaBanChon(db, donVi)).map((d) => d.ten);
    const viDu: Record<KhoaCotTaiSan, string | null>[] = [
      {
        loai: TEN_LOAI_TAI_SAN.NHA_DAT,
        ten: `Trụ sở cũ Mẫu ${DAU_VI_DU}`,
        diaBan: laXa ? null : (xa[0] ?? null),
        hienTrang: 'Bỏ trống từ khi chuyển sang trụ sở mới (mẫu).',
        phuongAn: TEN_PHUONG_AN.CHUA_CO,
        phuongAnKhac: null,
        hanXuLy: null,
      },
      {
        loai: TEN_LOAI_TAI_SAN.DU_AN,
        ten: `Dự án Mẫu ${DAU_VI_DU}`,
        diaBan: laXa ? donVi.ten : xa.slice(0, 2).join('; ') || null,
        hienTrang: 'Dừng thi công do thiếu vốn (mẫu).',
        phuongAn: TEN_PHUONG_AN.CHUYEN_CONG_NANG,
        phuongAnKhac: null,
        hanXuLy: '31/12/2027',
      },
    ];
    const huongDan: [string, string][] = [
      ['Cột', 'Cách ghi'],
      [COT_TAI_SAN.loai, `Bắt buộc. Ghi một trong hai: ${CAC_LOAI_TAI_SAN.map((l) => TEN_LOAI_TAI_SAN[l]).join(' | ')}.`],
      [COT_TAI_SAN.ten, `Bắt buộc. Tối đa ${TEN_MUC_TOI_DA} ký tự.`],
      [
        COT_TAI_SAN.diaBan,
        laXa
          ? 'Để trống, hoặc ghi đúng tên đơn vị mình.'
          : `Bắt buộc. Chép đúng tên từ trang "Xã, phường". Nhà, đất ghi một tên. Dự án ghi tối đa ${SO_DIA_BAN_TOI_DA} tên, ngăn nhau bằng dấu chấm phẩy (;).`,
      ],
      [
        COT_TAI_SAN.hienTrang,
        `Bắt buộc. Tối đa ${HIEN_TRANG_TOI_DA.toLocaleString('vi-VN')} ký tự. Không ghi nội dung mật.`,
      ],
      [COT_TAI_SAN.phuongAn, `Bắt buộc. Ghi một trong các phương án: ${CAC_PHUONG_AN.map((p) => TEN_PHUONG_AN[p]).join(' | ')}.`],
      [COT_TAI_SAN.phuongAnKhac, `Chỉ ghi khi chọn ${TEN_PHUONG_AN.KHAC}. Tối đa ${PHUONG_AN_KHAC_TOI_DA} ký tự.`],
      [COT_TAI_SAN.hanXuLy, 'Bắt buộc khi đã có phương án; để trống khi chưa có. Ghi ngày/tháng/năm, ví dụ 31/12/2027.'],
      ['Số dòng', `Mỗi mục một dòng, tối đa ${SO_DONG_EXCEL_TOI_DA} dòng một tệp.`],
      ['Dòng ví dụ', `Dòng còn chữ "${DAU_VI_DU}" ở cột Tên bị bỏ qua. Xóa hai dòng ví dụ, hoặc sửa thành mục của đơn vị.`],
      ['Mục đã xử lý xong', 'Không nhập được qua Excel vì cần minh chứng. Nhập ở mức đã có phương án, rồi mở từng mục để thêm minh chứng và ngày xử lý xong.'],
    ];
    const noiDung = await taoTepExcel([
      {
        ten: TRANG_DANH_MUC,
        rong: [28, 44, 32, 60, 24, 30, 16],
        dam: [0],
        dong: [CAC_COT_TAI_SAN.map((k) => COT_TAI_SAN[k]), ...viDu.map((d) => CAC_COT_TAI_SAN.map((k) => d[k]))],
      },
      { ten: 'Hướng dẫn', rong: [28, 100], dam: [0], dong: huongDan },
      ...(laXa ? [] : [{ ten: 'Xã, phường', rong: [44], dam: [0], dong: [['Tên xã, phường'], ...xa.map((t) => [t])] }]),
    ]);
    return { tenTep: 'mau-danh-muc-du-an-nha-dat.xlsx', noiDung };
  }

  // ---------- Hai bước ----------

  /** `tenTep`: tên gốc, controller đã giải mã URL từ header X-Ten-Tep. */
  async function xemTruoc(vao: { tep: Buffer; tenTep: string }, nguoi: NguoiThucHien): Promise<XemTruocTaiSan> {
    const { donViId, taiKhoanId } = donViCua(nguoi);
    const tenTep = lamSachTenTep(vao.tenTep);
    const tho = await docDanhMucTaiSan(vao.tep);
    const kq = kiemTepTaiSan(tho, {
      ...(await docNoiKhai(db, donViId)),
      mucDaCo: await docMucSoTen(db, { donViId }),
      homNay: homNay(),
    });
    const duLieu = goiLo({
      muc: kq.dem.loi > 0 ? [] : kq.seTao.map(({ soDong: _bo, ...m }) => m),
      dong: kq.dong,
      dem: kq.dem,
      chuaDoHet: kq.chuaDoHet,
      vuotSoMuc: await kiemSoMuc(db, donViId, kq.seTao.length),
    } satisfies DuLieuLo);
    const luc = gioThat();
    const lo = await giaoDich(db, async (tx) => {
      await donLoCu(tx);
      await boLoCho(tx, taiKhoanId, LOAI_LO);
      return tx.loNhap.create({
        data: {
          id: randomUUID(),
          loai: LOAI_LO,
          donViId,
          taoBoiId: taiKhoanId,
          taoLuc: luc,
          hetHanLuc: new Date(luc.getTime() + THOI_HAN_LO),
          tenTep,
          bamTep: createHash('sha256').update(vao.tep).digest('hex'),
          duLieu,
          trangThai: 'CHO_XAC_NHAN',
        },
      });
    });
    return sangXemTruoc(lo);
  }

  const lay = async (id: string, nguoi: NguoiThucHien): Promise<XemTruocTaiSan> => sangXemTruoc(await layLo(id, donViCua(nguoi)));

  async function thucHien(id: string, nguoi: NguoiThucHien): Promise<{ daThem: number }> {
    const nguoiDonVi = donViCua(nguoi);
    const { donViId } = nguoiDonVi;
    const lo = await layLo(id, nguoiDonVi);
    if (lo.trangThai === 'DA_THUC_HIEN') throw invalidState('Các mục trong tệp này đã được thêm rồi.');
    if (lo.trangThai !== 'CHO_XAC_NHAN') throw invalidState('Lần nhập này đã bị hủy. Tải tệp lên lại.');
    if (lo.hetHanLuc <= gioThat()) throw invalidState('Bản xem trước đã quá 30 phút. Tải tệp lên lại.');
    const noiDungLo = khuonLo.safeParse(lo.duLieu);
    if (!noiDungLo.success) throw conflict(DA_THAY_DOI);
    const { dem } = noiDungLo.data;
    if (dem.loi > 0) throw invalidState(`Tệp còn ${dem.loi} dòng lỗi. Sửa trong tệp Excel rồi tải lên lại.`);
    if (dem.seTao === 0) throw invalidState('Tệp không có mục nào để thêm.');
    const mucLo = khuonMuc.safeParse(noiDungLo.data.muc);
    if (!mucLo.success || mucLo.data.length !== dem.seTao) throw conflict(DA_THAY_DOI);
    return giaoDichCapMa(db, async (tx) => {
      // Giành lô trước: bấm hai lần liền thì lần sau dừng ở đây.
      const { count } = await tx.loNhap.updateMany({ where: { id, trangThai: 'CHO_XAC_NHAN' }, data: { trangThai: 'DA_THUC_HIEN' } });
      if (count === 0) throw invalidState('Lần nhập này không còn chờ xác nhận. Tải tệp lên lại.');
      // Loại đơn vị hay danh sách xã, phường có thể vừa đổi.
      const { donVi, diaBan } = await docNoiKhai(tx, donViId);
      const duocGhi = new Set(donVi.loai === 'XA_PHUONG' ? [donViId] : diaBan.map((d) => d.id));
      const hn = homNay();
      // Ghi giá trị mà phép kiểm trả về, như đường thêm từng mục; không ghi thẳng nội dung của lô.
      const muc = mucLo.data.map((m): MucMoi => {
        const noiDung = kiemBieuTaiSan(m, hn).giaTri;
        const diaBanIds = kiemDiaBan(m.loai, donVi, m.diaBanIds).giaTri;
        // Mục mới chưa thể có minh chứng.
        if (noiDung === null || thieuMinhChungKhiXong(noiDung.ngayXuLyXong, 0)) throw conflict(DA_THAY_DOI);
        if (diaBanIds === null || !diaBanIds.every((d) => duocGhi.has(d))) throw conflict(DA_THAY_DOI);
        return { ...noiDung, loai: m.loai, diaBanIds };
      });
      const vuot = await kiemSoMuc(tx, donViId, muc.length);
      if (vuot) throw invalidState(vuot);
      await ghiMucMoi(tx, donVi, muc, await docNguoiGhi(tx, nguoi), GHI_CHU_NHAP_EXCEL);
      await ghiNhatKy(tx, {
        hanhDong: 'tai_san.nhap_excel',
        nguoi,
        doiTuong: `lo_nhap:${id}`,
        chiTiet: { maDonVi: donViId, soMuc: muc.length },
      });
      return { daThem: muc.length };
    });
  }

  /** Hủy lần hai, hoặc hủy lô đã hết hạn: không phải lỗi. */
  async function huy(id: string, nguoi: NguoiThucHien): Promise<void> {
    const lo = await layLo(id, donViCua(nguoi));
    if (lo.trangThai === 'DA_HUY') return;
    if (!(await giaoDich(db, (tx) => huyLo(tx, id)))) throw invalidState('Các mục trong tệp này đã được thêm, không hủy được nữa.');
  }

  return { tepMau, xemTruoc, lay, thucHien, huy };
}
export type NhapTaiSanService = ReturnType<typeof taoNhapTaiSanService>;
