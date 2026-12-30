// Nhập danh sách đơn vị từ Excel: xem trước rồi mới thực hiện (ARCHITECTURE.md mục 6.5).
import { createHash, randomUUID } from 'node:crypto';
import { sinhVaBam, taoDonViKemTaiKhoan } from '@/auth/account-service';
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { chuanHoaTenDangNhap } from '@/core/chuan-hoa';
import { conflict, fileInvalid, invalidState, notFound } from '@/core/errors';
import type { DongXemTruoc, KetQuaNhap, XemTruoc } from '@/core/kieu';
import { CAC_COT, kiemTraDanhSach } from '@/core/nhap-danh-sach';
import type { AnhChupHeThong, DongTho, KhoaCot } from '@/core/nhap-danh-sach';
import { gioThat } from '@/core/thoi-gian';
import { ghiNhatKy } from './audit-service';
import { docDanhSachDonVi } from './doc-tep-xlsx';
import { giaoDich, laLoiTrungKhoa } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { THOI_HAN_LO, boLoCho, donLoCu, goiLo, huyLo } from './lo-nhap';
import type { LoNhap } from './lo-nhap';
import { docMucViecRieng } from './mappers';
import type { PhieuGiaoService } from './phieu-giao-service';

const KHONG_CO_LO = 'Không tìm thấy lần nhập danh sách này.';
const DA_THAY_DOI = 'Danh sách đã thay đổi so với lúc xem trước. Tải tệp lên lại.';

/** Nội dung cột `duLieu` của lô: kết quả lúc xem trước, để mở lại trang vẫn thấy đúng như lúc đó. */
interface DuLieuLo {
  dong: DongXemTruoc[];
  /** Số các dòng mà tệp để trống tên đăng nhập. Cùng với `dong` là đủ để dựng lại dòng đã đọc, khỏi lưu hai bản. */
  trongTen: number[];
  dem: XemTruoc['dem'];
  dauVet: string;
}
const duLieuCua = (lo: LoNhap): DuLieuLo => lo.duLieu as unknown as DuLieuLo;

const laTrong = (d: DongTho): boolean => d.tenDangNhap === null || chuanHoaTenDangNhap(d.tenDangNhap) === '';

/** Các dòng như lúc đọc từ tệp, tên đăng nhập đã chuẩn hóa. */
function dongDaDoc({ dong, trongTen }: DuLieuLo): DongTho[] {
  const trong = new Set(trongTen);
  return dong.map((d) => ({
    ...(Object.fromEntries(CAC_COT.map((k) => [k, d[k]])) as Record<KhoaCot, string | null>),
    soDong: d.soDong,
    tenDangNhap: trong.has(d.soDong) ? null : d.tenDangNhap,
  }));
}

/** Dấu vết của kết quả kiểm. Xếp thành mảng nên không phụ thuộc thứ tự khóa khi CSDL trả JSON về. */
function dauVetCua(dong: readonly DongXemTruoc[]): string {
  const gon = dong.map((d) => [d.soDong, d.trangThai, d.tenDangNhap, d.tenDangNhapTuTao, d.loi.map((l) => l.ma), d.ghiChu]);
  return createHash('sha256').update(JSON.stringify(gon)).digest('hex');
}

/** Ảnh chụp đơn vị và tên đăng nhập đang có, đầu vào của kiemTraDanhSach. */
export async function chupHeThong(kho: Tx): Promise<AnhChupHeThong> {
  const donVi = await kho.donVi.findMany({
    select: { ten: true, loai: true, mucViecRieng: true, bieuSoRieng: true, taiKhoan: { select: { tenDangNhap: true } } },
  });
  const taiKhoan = await kho.taiKhoan.findMany({ select: { tenDangNhap: true } });
  return {
    donVi: donVi.map((d) => ({
      ten: d.ten,
      loai: d.loai,
      mucViecRieng: docMucViecRieng(d.mucViecRieng),
      bieuSoRieng: d.bieuSoRieng,
      tenDangNhap: d.taiKhoan?.tenDangNhap ?? null,
    })),
    tenDangNhap: taiKhoan.map((t) => t.tenDangNhap),
  };
}

/** Tên tệp chỉ để hiện lại và ghi nhật ký: bỏ đường dẫn và ký tự điều khiển. */
export function lamSachTenTep(s: string): string {
  const ten = s.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').split(/[\\/]/).pop()!.trim();
  if (!/\.xlsx$/i.test(ten)) throw fileInvalid('Chỉ nhận tệp Excel có đuôi .xlsx.');
  return [...ten].slice(-200).join('');
}

export function taoNhapDanhSachService(db: Db, phieuGiao: PhieuGiaoService) {
  /** Lô đang chạy: bấm hai lần liền thì lần sau dừng ngay, khỏi băm mật khẩu thừa. */
  const dangChay = new Set<string>();

  function sangXemTruoc(lo: LoNhap): XemTruoc {
    const { dem, dong } = duLieuCua(lo);
    const trangThai = lo.trangThai as XemTruoc['trangThai'];
    return {
      id: lo.id,
      tenTep: lo.tenTep,
      taoLuc: lo.taoLuc.toISOString(),
      hetHanLuc: lo.hetHanLuc.toISOString(),
      trangThai: trangThai === 'CHO_XAC_NHAN' && lo.hetHanLuc <= gioThat() ? 'HET_HAN' : trangThai,
      dem,
      dong,
    };
  }

  /** Lô của người khác coi như không có. */
  async function layLo(id: string, nguoi: NguoiThucHien): Promise<LoNhap> {
    doiHoiQuyen(nguoi, 'nhap_danh_sach.thuc_hien');
    const lo = await db.loNhap.findUnique({ where: { id } });
    if (!lo || lo.loai !== 'DON_VI' || lo.taoBoiId !== nguoi.taiKhoanId) throw notFound(KHONG_CO_LO);
    return lo;
  }

  function doiHoiConCho(lo: LoNhap): void {
    if (lo.trangThai === 'DA_THUC_HIEN') throw invalidState('Danh sách này đã được tạo tài khoản rồi.');
    if (lo.trangThai !== 'CHO_XAC_NHAN') throw invalidState('Lần nhập danh sách này đã bị hủy. Tải tệp lên lại.');
    if (lo.hetHanLuc <= gioThat()) throw invalidState('Bản xem trước đã quá 30 phút. Tải tệp lên lại.');
  }

  /** `tenTep`: tên gốc, controller đã giải mã URL từ header X-Ten-Tep. */
  async function xemTruoc(vao: { tep: Buffer; tenTep: string }, nguoi: NguoiThucHien): Promise<XemTruoc> {
    doiHoiQuyen(nguoi, 'nhap_danh_sach.thuc_hien');
    const tenTep = lamSachTenTep(vao.tenTep);
    const tho = await docDanhSachDonVi(vao.tep);
    const { dong, dem } = kiemTraDanhSach(tho, await chupHeThong(db));
    const duLieu = goiLo({ dong, dem, trongTen: tho.filter(laTrong).map((d) => d.soDong), dauVet: dauVetCua(dong) } satisfies DuLieuLo);
    const luc = gioThat();
    const lo = await giaoDich(db, async (tx) => {
      await donLoCu(tx);
      await boLoCho(tx, nguoi.taiKhoanId, 'DON_VI');
      return tx.loNhap.create({
        data: {
          id: randomUUID(),
          taoBoiId: nguoi.taiKhoanId,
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

  const lay = async (id: string, nguoi: NguoiThucHien): Promise<XemTruoc> => sangXemTruoc(await layLo(id, nguoi));

  async function thucHien(id: string, nguoi: NguoiThucHien): Promise<KetQuaNhap> {
    const lo = await layLo(id, nguoi);
    doiHoiConCho(lo);
    if (dangChay.has(id)) throw invalidState('Đang tạo tài khoản cho danh sách này. Chờ xong rồi tải danh sách giao.');
    dangChay.add(id);
    try {
      const duLieu = duLieuCua(lo);
      // Lô tạo trước bản cập nhật này còn ở dạng cũ.
      if (!Array.isArray(duLieu.trongTen)) throw conflict(DA_THAY_DOI);
      const tho = dongDaDoc(duLieu);
      const kiemLai = async (kho: Tx) => {
        const kq = kiemTraDanhSach(tho, await chupHeThong(kho));
        if (dauVetCua(kq.dong) !== duLieu.dauVet) throw conflict(DA_THAY_DOI);
        return kq;
      };
      const { dem, seTao } = await kiemLai(db);
      if (dem.loi > 0) throw invalidState(`Danh sách còn ${dem.loi} dòng lỗi. Sửa trong tệp Excel rồi tải lên lại.`);
      if (seTao.length === 0) throw invalidState('Danh sách không có dòng nào cần tạo tài khoản.');

      const cho = phieuGiao.giuCho(nguoi.taiKhoanId);
      try {
        const matKhau = await sinhVaBam(seTao.length);
        await giaoDich(db, async (tx) => {
          const r = await tx.loNhap.updateMany({
            where: { id, trangThai: 'CHO_XAC_NHAN' },
            data: { trangThai: 'DA_THUC_HIEN' },
          });
          if (r.count === 0) throw invalidState('Lần nhập danh sách này không còn chờ xác nhận. Tải tệp lên lại.');
          // Kiểm lần nữa: băm mất vài giây, trong lúc đó dữ liệu có thể vừa đổi.
          await kiemLai(tx);
          await taoDonViKemTaiKhoan(tx, seTao, matKhau, { taoBoiId: nguoi.taiKhoanId, laMau: false });
          await ghiNhatKy(tx, {
            hanhDong: 'nhap_danh_sach.thuc_hien',
            nguoi,
            doiTuong: `lo_nhap:${id}`,
            chiTiet: { tenTep: lo.tenTep, maBamTep: lo.bamTep, soDaTao: seTao.length },
          });
        });
        const phieu = cho.luu(
          seTao.map((d, i) => ({ tenHienThi: d.ten, tenDangNhap: d.tenDangNhap, matKhauTam: matKhau[i]!.matKhauTam })),
        );
        return { daTao: seTao.length, phieu };
      } catch (e) {
        if (laLoiTrungKhoa(e)) throw conflict(DA_THAY_DOI);
        throw e;
      } finally {
        cho.bo();
      }
    } finally {
      dangChay.delete(id);
    }
  }

  /** Hủy lần hai, hoặc hủy lô đã hết hạn: không phải lỗi. */
  async function huy(id: string, nguoi: NguoiThucHien): Promise<void> {
    const lo = await layLo(id, nguoi);
    if (lo.trangThai === 'DA_HUY') return;
    if (!(await giaoDich(db, (tx) => huyLo(tx, id)))) throw invalidState('Danh sách này đã được tạo tài khoản, không hủy được nữa.');
  }

  return { xemTruoc, lay, thucHien, huy };
}
export type NhapDanhSachService = ReturnType<typeof taoNhapDanhSachService>;
