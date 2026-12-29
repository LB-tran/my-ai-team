/* Nhãn tình trạng của một việc và của một báo cáo (ARCHITECTURE.md 17.3.2 và 17.5; GIAO-DIEN.md mục 11).
   Kiểu lấy từ src/core/kieu.ts; chữ nhãn lấy từ src/core/nhan.ts (một nơi ghi chữ). Màu và ký hiệu chỉ là phần phụ.

   Props:
   - NhanTinhTrangViec: tinhTrang (TinhTrangViec), chuTrangThai? (chữ đã khai, "Chưa làm" hoặc "Đang làm",
     nối vào "Quá hạn" hoặc hiện thay cho "Còn hạn"), deNghi? (DeNghiViec: hiện "đề nghị: ..." khi chờ xác nhận),
     daQuaHan? (khi CHUA_CO_SO_LIEU và đã qua hạn: "Chưa có số liệu, đã qua thời hạn"; kiểu nhãn vẫn là chua).
   - DauHieuViec: thêm xongSauHan? → "Xong sau thời hạn" (kiểu canh), dùng cho việc chờ xác nhận khai xong sau hạn.
   - NhanTrangBaoCao: trang (TrangThaiBaoCao); chuHien? (ghi đè chữ, mặc định theo core);
     daKhoa? (true: hiện "Khóa" cho kỳ đã khóa, thay cho trang; "Khóa" là trạng thái của kỳ, không của báo cáo).
   - DauHieuViec: thieuMinhChung?, biTraLai?, vanBanMat?, nopSauHan? (dấu hiệu đi kèm, mỗi dấu có chữ riêng).

   Ví dụ: <NhanTinhTrangViec tinhTrang="QUA_HAN" chuTrangThai="Đang làm" />
          <NhanTrangBaoCao trang="DA_GUI" />  <NhanTrangBaoCao trang="NHAP" daKhoa /> */

import { NhanTrangThai } from "./nhan-trang-thai";
import type { LoaiNhan } from "./nhan-trang-thai";
import type { DeNghiViec, TinhTrangViec, TrangThaiBaoCao } from "../../core/kieu";
import { TEN_DE_NGHI_VIEC, TEN_TINH_TRANG_VIEC, TEN_TRANG_THAI_BAO_CAO } from "../../core/nhan";

const LOAI_TINH_TRANG: Record<TinhTrangViec, LoaiNhan> = {
  CHUA_CO_SO_LIEU: "chua",
  CON_HAN: "dang",
  QUA_HAN: "qua",
  THIEU_BAN_KE_HOACH: "thieu",
  CHO_XAC_NHAN: "dang",
  HOAN_THANH_DUNG_HAN: "ok",
  HOAN_THANH_CHAM: "ok",
  KHONG_PHAT_SINH: "chua",
};

export interface NhanTinhTrangVieProps {
  tinhTrang: TinhTrangViec;
  chuTrangThai?: string;
  deNghi?: DeNghiViec;
  daQuaHan?: boolean;
}

export function NhanTinhTrangViec({ tinhTrang, chuTrangThai, deNghi, daQuaHan = false }: NhanTinhTrangVieProps) {
  let chu: string = TEN_TINH_TRANG_VIEC[tinhTrang];
  if (tinhTrang === "CHUA_CO_SO_LIEU" && daQuaHan) chu = "Chưa có số liệu, đã qua thời hạn";
  if (tinhTrang === "QUA_HAN" && chuTrangThai) chu = `Quá hạn, ${chuTrangThai.toLocaleLowerCase("vi")}`;
  if (tinhTrang === "CON_HAN" && chuTrangThai) chu = chuTrangThai;
  return (
    <>
      <NhanTrangThai loai={LOAI_TINH_TRANG[tinhTrang]}>{chu}</NhanTrangThai>
      {tinhTrang === "CHO_XAC_NHAN" && deNghi && (
        <span className="nhan-phu">đề nghị: {TEN_DE_NGHI_VIEC[deNghi]}</span>
      )}
    </>
  );
}

const LOAI_BAO_CAO: Record<TrangThaiBaoCao, LoaiNhan> = {
  NHAP: "chua",
  DA_GUI: "dang",
  TRA_LAI: "loi",
  DA_XAC_NHAN: "ok",
};

export interface NhanTrangBaoCaoProps {
  trang: TrangThaiBaoCao;
  chuHien?: string;
  daKhoa?: boolean;
}

export function NhanTrangBaoCao({ trang, chuHien, daKhoa = false }: NhanTrangBaoCaoProps) {
  if (daKhoa) return <NhanTrangThai loai="chua">Khóa</NhanTrangThai>;
  return <NhanTrangThai loai={LOAI_BAO_CAO[trang]}>{chuHien ?? TEN_TRANG_THAI_BAO_CAO[trang]}</NhanTrangThai>;
}

export interface DauHieuVieProps {
  thieuMinhChung?: boolean;
  biTraLai?: boolean;
  vanBanMat?: boolean;
  nopSauHan?: boolean;
  xongSauHan?: boolean;
}

export function DauHieuViec({ thieuMinhChung, biTraLai, vanBanMat, nopSauHan, xongSauHan }: DauHieuVieProps) {
  if (!thieuMinhChung && !biTraLai && !vanBanMat && !nopSauHan && !xongSauHan) return null;
  return (
    <span className="dau-hieu-viec">
      {biTraLai && <NhanTrangThai loai="loi">Phòng 2 trả lại</NhanTrangThai>}
      {thieuMinhChung && <NhanTrangThai loai="canh">Thiếu minh chứng</NhanTrangThai>}
      {nopSauHan && <NhanTrangThai loai="qua">Nộp sau hạn</NhanTrangThai>}
      {xongSauHan && <NhanTrangThai loai="canh">Xong sau thời hạn</NhanTrangThai>}
      {vanBanMat && <NhanTrangThai loai="chua">Gửi theo đường văn bản mật</NhanTrangThai>}
    </span>
  );
}
