/* Xuất tập trung các thành phần giao diện dùng chung (trình bày thuần: không gọi API, không router).
   Kiểu giao diện nhập một lần ở app/main.tsx: import "@/styles/index.css". */

export { ghepLop, soVi } from "./ghep-lop";
export { HoaVanTrong } from "./hoa-van-trong";
export type { HoaVanTrongProps } from "./hoa-van-trong";
export { DaiMinhHoa, HuyHieu } from "./dai-minh-hoa";
export { KhungTrang } from "./khung-trang";
export type { KhungTrangProps, MucChinh } from "./khung-trang";
export { KhungDangNhap } from "./khung-dang-nhap";
export type { KhungDangNhapProps } from "./khung-dang-nhap";
export { TieuDeTrang, DongKyHan, ThanhMucCon } from "./tieu-de-trang";
export type { TieuDeTrangProps, DongKyHanProps, ThanhMucConProps, MucCon } from "./tieu-de-trang";
export { Nut, LienKetNut, NhomNut } from "./nut";
export type { NutProps, LienKetNutProps, NhomNutProps, BienNut } from "./nut";
export { OChu, OTimKiem, OMatKhau, OChon, OVietTiep, HopChon, ChuaCoSoLieu, NutChonTep } from "./bieu-mau";
export type {
  OChuProps,
  OMatKhauProps,
  OChonProps,
  OVietTiepProps,
  HopChonProps,
  ChuaCoSoLieuProps,
  NutChonTepProps,
} from "./bieu-mau";
export { NhanTrangThai, OMau } from "./nhan-trang-thai";
export type { NhanTrangThaiProps, LoaiNhan } from "./nhan-trang-thai";
export { ThongBao, LoiNhacMat, CAU_NHAC_MAT } from "./thong-bao";
export type { ThongBaoProps, LoaiThongBao } from "./thong-bao";
export { BangDuLieu, PhanTrang } from "./bang-du-lieu";
export { BoLoc } from "./bo-loc";
export type { BoLocProps } from "./bo-loc";
export type { BangDuLieuProps, CotBang, PhanTrangProps } from "./bang-du-lieu";
export { HopXacNhan } from "./hop-xac-nhan";
export type { HopXacNhanProps } from "./hop-xac-nhan";
export { MatKhauTam } from "./mat-khau-tam";
export type { MatKhauTamProps } from "./mat-khau-tam";
export {
  DangTai,
  DongRong,
  TrangLoiTai,
  TrangKhongTimThay,
  TrangKhongCoQuyen,
  PhienHetHan,
} from "./trang-trang-thai";
export { KhoiThongTin, BuocNhap, DongDem } from "./thong-tin";
export type { KhoiThongTinProps, BuocNhapProps, DongDemProps } from "./thong-tin";
