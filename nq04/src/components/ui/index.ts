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

/* Đợt 2 (ARCHITECTURE.md mục 17): trình bày thuần, không gọi API. */
export { NhanTinhTrangViec, NhanTrangBaoCao, DauHieuViec } from "./nhan-viec";
export type { NhanTinhTrangVieProps, NhanTrangBaoCaoProps, DauHieuVieProps } from "./nhan-viec";
export { DanhSachViec } from "./viec-danh-sach";
export type { DanhSachViecProps, DongViec, NhomViec } from "./viec-danh-sach";
export { BoCucHaiCot } from "./bo-cuc-hai-cot";
export type { BoCucHaiCotProps } from "./bo-cuc-hai-cot";
export { KhoiCapNhatViec } from "./khoi-cap-nhat-viec";
export type { KhoiCapNhatViecProps, TinhTrangChonViec } from "./khoi-cap-nhat-viec";
export { DanhSachMinhChung, KhoiTepPdf, KhoiThemMinhChung } from "./minh-chung";
export type { DanhSachMinhChungProps, KhoiTepPdfProps, KhoiThemMinhChungProps, MinhChungDong } from "./minh-chung";
export { ONgay, OSoNen } from "./o-ngay-so";
export type { OSoNenProps } from "./o-ngay-so";
export { ThanhThe } from "./thanh-the";
export type { ThanhTheProps, MucThe } from "./thanh-the";
export { KiemTraGui, DaiGuiDinh } from "./kiem-tra-gui";
export type { KiemTraGuiProps, DaiGuiDinhProps, MucKiemTra } from "./kiem-tra-gui";
export { DongKhoiPhucNhap, DongLuuNhap } from "./ban-nhap";
export type { DongKhoiPhucNhapProps, DongLuuNhapProps } from "./ban-nhap";
export { BangNhiemVu } from "./bang-nhiem-vu";
export type { BangNhiemVuProps, NhomNhiemVu, NhiemVuMuc } from "./bang-nhiem-vu";
export { DongChoXacNhan } from "./dong-cho-xac-nhan";
export type { DongChoXacNhanProps } from "./dong-cho-xac-nhan";

/* Đợt 3: báo cáo quý (ARCHITECTURE.md mục 18). Trình bày thuần. */
export { OSoBaoCao, OVietMuc12, KhoiSoTuTinh, KhoiKetQuaViec, KhoiTepBaoCao, KhoiBaoCao, DongHuyXacNhan } from "./bao-cao-quy";
export type { OSoBaoCaoProps, MucTuTinh, ViecBaoCao, KhoiTepBaoCaoProps, KhoiBaoCaoProps } from "./bao-cao-quy";
export { NhanKy, BangKyDonVi, BangKyQuanTri, chuHanNop } from "./ky-bao-cao";
export type { TrangKy, KyDonVi, KyQuanTri, BangKyDonViProps, BangKyQuanTriProps } from "./ky-bao-cao";
export { DauHieuBaoCao, DongBaoCaoChoXacNhan, KhoiBaoCaoChiXem } from "./cho-bao-cao";
export type { DauHieuBaoCaoMa, DongBaoCaoChoXacNhanProps, KhoiBaoCaoChiXemProps } from "./cho-bao-cao";

/* Đợt 4: dự án, nhà đất (ARCHITECTURE.md mục 19). Trình bày thuần. */
export { CAU_NHAC_MUC_12, NhanTinhTrangTaiSan, BonSoTaiSan, DongTaiSan, ChonDiaBan, boDau, KhoiDonViKhongCo, LichSuTaiSan, BangXemTruocTaiSan, ChuyenCheDoTaiSan, DongCoTheTrung, KhoiMucDaGop, DongDaGopVao, DongDemPhan2, SoSanhTaiSan, KhoiBieuTaiSan, ThongBaoTrungTaiSan, BieuMotMucTaiSan, PHUONG_AN_TAI_SAN } from "./tai-san";
export type { TinhTrangTaiSan, DongTaiSanProps, ChonDiaBanProps, KhoiDonViKhongCoProps, LichSuTaiSanProps, BangXemTruocTaiSanProps, ChuyenCheDoTaiSanProps, SoSanhTaiSanProps, BieuMotMucTaiSanProps } from "./tai-san";

/* Đợt 5: tổng hợp của Ban (ARCHITECTURE.md mục 20). Chỉ hiển thị; số bấm được là liên kết do người gọi truyền. */
export { SoLienKet, SoBam, ThanhTienDo, BieuDoCotQuy, DaiLoaiDonVi, BangSoTongHop, BangTungDonVi, ChuThichDamNhat, KhoiDanhSachDonVi, KhoiKhoKhanDeXuat, VongTinhHinhBaoCao, KhoiViecCanXuLyTruoc, CauSoLieuTongHop, ChonKyTongHop, KhoiXuatBaoCao, BangSoLieuCacQuy, DieuHuongDonVi } from "./tong-hop";
export type { MaNhomDem, ThanhTienDoProps, BieuDoCotQuyProps, DaiLoaiDonViProps, BangSoTongHopProps, BangTungDonViProps, KhoiDanhSachDonViProps } from "./tong-hop";

/* Đợt 6: quản trị danh mục, ngưỡng, sao lưu, hướng dẫn (ARCHITECTURE.md mục 21). Trình bày thuần. */
export { BangDanhMuc, KhoiNhomDanhMuc, KhoiAnhHuong, KhoiGoXacNhan, ThongBaoCoNguoiSua, CAU_TU_CHOI_DON_VI, ThongBaoTuChoiDonVi, BieuViecQuanTri, BieuOSoLieuQuanTri, BieuNguongCanhBao, DaiCanhBaoSaoLuu, TinhTrangSaoLuu, HuongDanTrang, KhoiViecKhongConApDung, DaiChiXemViec, BieuDonViQuanTri, ThongBaoGioiHan } from "./quan-tri";
export type { DongDanhMuc, BangDanhMucProps, ChuKyViec, GiaTriViec, BieuViecQuanTriProps, GiaTriOSo, BieuOSoLieuQuanTriProps, NguongMuc, BanSaoLuu, BieuDonViQuanTriProps } from "./quan-tri";
