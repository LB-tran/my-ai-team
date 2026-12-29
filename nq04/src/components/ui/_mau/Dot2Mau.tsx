/* Phần mẫu của đợt 2 (ARCHITECTURE.md mục 17): danh sách việc, bố cục hai cột, khối cập nhật, minh chứng,
   ô ngày và ô số, thẻ chuyển, kiểm tra trước khi gửi, dải gửi, bản nháp, nhiệm vụ, hàng chờ.
   Dữ liệu chỉ là tên mẫu "Xã Mẫu 01" và số giả. Không nằm trong bản dựng chính. */

import { useState } from "react";
import {
  BoCucHaiCot,
  BangNhiemVu,
  DanhSachMinhChung,
  DanhSachViec,
  DauHieuViec,
  DaiGuiDinh,
  DongChoXacNhan,
  DongKhoiPhucNhap,
  DongLuuNhap,
  KhoiCapNhatViec,
  KhoiTepPdf,
  KhoiThemMinhChung,
  LoiNhacMat,
  KiemTraGui,
  NhanTinhTrangViec,
  NhanTrangBaoCao,
  Nut,
  ONgay,
  OChu,
  OSoNen,
  OVietTiep,
  HopChon,
  ThanhThe,
  type TinhTrangChonViec,
} from "../index";

export function Dot2Mau() {
  const [maChon, setMaChon] = useState<string>("CHUNG-03");
  const [tinhTrang, setTinhTrang] = useState<TinhTrangChonViec | null>("DANG_LAM");
  const [dangXemCapNhat, setDangXemCapNhat] = useState(false);
  const [tab, setTab] = useState("viec");
  const [tepDangTai, setTepDangTai] = useState(false);

  const nhom = [
    {
      tieu: "Cần xử lý trước",
      viec: [
        { ma: "CHUNG-02", noiDung: "Rà soát, xử lý công trình, dự án chậm tiến độ, tồn đọng.", thoiHan: "30/06/2027", nhan: <NhanTinhTrangViec tinhTrang="QUA_HAN" chuTrangThai="Đang làm" />, dauHieu: <DauHieuViec biTraLai /> },
        { ma: "CHUNG-03", noiDung: "Sửa đổi, hoàn thiện quy chế, quy định, định mức chi tiêu công.", thoiHan: "31/07/2027", nhan: <NhanTinhTrangViec tinhTrang="CON_HAN" chuTrangThai="Đang làm" />, dauHieu: <DauHieuViec thieuMinhChung /> },
      ],
    },
    {
      tieu: "Việc có thời hạn",
      viec: [
        { ma: "CHUNG-01", noiDung: "Nghiên cứu, học tập, quán triệt; xây dựng kế hoạch thực hiện.", thoiHan: "31/05/2027", nhan: <NhanTinhTrangViec tinhTrang="THIEU_BAN_KE_HOACH" />, viecChung: true },
        { ma: "CHUNG-09", noiDung: "Giải quyết kiến nghị, phản ánh, khiếu nại, tố cáo.", thoiHan: "31/12/2027", nhan: <NhanTinhTrangViec tinhTrang="CHO_XAC_NHAN" deNghi="HOAN_THANH" /> },
        { ma: "IV.3", noiDung: "Việc riêng của cơ quan (mẫu).", thoiHan: "30/09/2027", nhan: <NhanTinhTrangViec tinhTrang="CHUA_CO_SO_LIEU" daQuaHan />, tenNhomRieng: "Nhóm việc riêng (mẫu)" },
      ],
    },
    {
      tieu: "Đã hoàn thành",
      viec: [
        { ma: "CHUNG-05", noiDung: "Rà soát, sửa đổi hoặc kiến nghị sửa đổi văn bản quy phạm pháp luật.", thoiHan: "30/04/2027", nhan: <NhanTinhTrangViec tinhTrang="HOAN_THANH_CHAM" /> },
        { ma: "CHUNG-06", noiDung: "Thường xuyên giám sát hoạt động của đội ngũ cán bộ cơ sở.", thoiHan: "31/03/2027", nhan: <NhanTinhTrangViec tinhTrang="KHONG_PHAT_SINH" /> },
      ],
    },
  ];

  const danhSach = (
    <>
      <div className="thanh-the-goi">
        <ThanhThe
          nhanNhom="Lọc việc"
          muc={[
            { ma: "viec", nhan: "Tất cả", soDem: 7 },
            { ma: "chung", nhan: "Việc chung", soDem: 4 },
            { ma: "rieng", nhan: "Việc riêng", soDem: 3 },
          ]}
          dangChon={tab}
          onDoi={setTab}
        />
      </div>
      <DanhSachViec nhom={nhom} maChon={maChon} onChon={(m) => { setMaChon(m); setDangXemCapNhat(true); }} />
    </>
  );

  const capNhat = (
    <KhoiCapNhatViec
      ma="CHUNG-03"
      noiDung="Sửa đổi, hoàn thiện quy chế, quy định, định mức chi tiêu công; quy định về công khai, giải trình, chuyển đổi vị trí công tác."
      hanGoc="31/07/2027"
      canNop="Bản PDF kế hoạch hoặc đánh dấu văn bản mật"
      tinhTrang={tinhTrang}
      onDoiTinhTrang={setTinhTrang}
      yKienPhong2={{ ngay: "15/06/2027", noiDung: "Bổ sung bản PDF kế hoạch trước khi gửi xác nhận." }}
    >
      {tinhTrang === "DANG_LAM" && (
        <>
          <ONgay nhan="Ngày dự kiến hoàn thành" />
          <OVietTiep nhan="Lý do chậm (bắt buộc khi quá hạn)" goiY="Nêu rõ vì sao chưa xong." />
          <LoiNhacMat gon />
        </>
      )}
      {tinhTrang === "HOAN_THANH" && (
        <>
          <ONgay nhan="Ngày xong thực tế" />
          <KhoiThemMinhChung>
            <OChu nhan="Số văn bản" goiY="Ví dụ: 15-KH/ĐU" />
            <ONgay nhan="Ngày văn bản" />
            <OVietTiep nhan="Trích yếu" toiDa={300} />
            <HopChon nhan="Gửi theo đường văn bản mật" />
          </KhoiThemMinhChung>
          <DanhSachMinhChung
            dong={[
              { id: "a", loai: "VAN_BAN", soVanBan: "15-KH/ĐU", ngayVanBan: "20/06/2027", trichYeu: "Kế hoạch thực hiện (mẫu)" },
              { id: "c", loai: "VAN_BAN", soVanBan: "16-KH/ĐU", ngayVanBan: "22/06/2027", trichYeu: "Văn bản chưa có tệp (mẫu)", dangGan: undefined },
              { id: "b", loai: "TEP", tenTep: "ke-hoach-mau.pdf", dungLuong: "1,8 MB" },
            ]}
            onTai={() => undefined}
            onXoa={() => undefined}
            onGanTep={() => undefined}
          />
          <KhoiTepPdf batBuoc tenTep="ke-hoach-mau.pdf" dungLuong="1,8 MB" dangTaiLen={tepDangTai} tienTrinh={40} onChon={() => setTepDangTai(true)} onHuy={() => setTepDangTai(false)} />
          <KhoiTepPdf tenTep="bao-cao-mau.pdf" dungLuong="0,9 MB" onChon={() => undefined} />
        </>
      )}
      {tinhTrang === "KHONG_PHAT_SINH" && (
        <>
          <OVietTiep nhan="Lý do không phát sinh (bắt buộc)" />
          <LoiNhacMat gon />
        </>
      )}
    </KhoiCapNhatViec>
  );

  return (
    <>
      <section className="khoi" aria-labelledby="dot2-viec">
        <h2 id="dot2-viec">Việc của đơn vị</h2>
        <BoCucHaiCot
          danhSach={danhSach}
          capNhat={capNhat}
          dangXemCapNhat={dangXemCapNhat}
          onQuayLai={() => setDangXemCapNhat(false)}
        />
      </section>

      <section className="khoi" aria-labelledby="dot2-chi-xem">
        <h2 id="dot2-chi-xem">Chỉ xem khi chờ xác nhận</h2>
        <KhoiCapNhatViec ma="CHUNG-09" noiDung="Giải quyết kiến nghị, phản ánh, khiếu nại, tố cáo." hanGoc="31/12/2027" chiXem tinhTrang="HOAN_THANH" chuTinhTrang="Chờ xác nhận, đề nghị: hoàn thành" />
        <DongChoXacNhan donVi="Xã Mẫu 01" loaiDonVi="Xã, phường" noiDung="Số liệu nền, Việc CHUNG-09" thoiDiemGui="09:15 06/07/2027" dauHieu={<DauHieuViec vanBanMat nopSauHan xongSauHan />} onMo={() => undefined} />
      </section>

      <section className="khoi" aria-labelledby="dot2-so">
        <h2 id="dot2-so">Số liệu nền, ô ngày và ô số</h2>
        <OSoNen ten="Số tiền còn phải thu hồi" donVi="Triệu đồng" nhan="Số (triệu đồng)" />
        <OSoNen ten="Số đơn còn tồn" donVi="Đơn" nhan="Số (đơn)" canh="Số cao bất thường so với quý trước." />
        <ONgay nhan="Ngày gửi" />
        <DongLuuNhap gioLuu="09:15" />
        <DongKhoiPhucNhap gioLuu="09:15 06/07/2027" onBo={() => undefined} />
        <div className="nhom-nut">
          <NhanTrangBaoCao trang="NHAP" />
          <NhanTrangBaoCao trang="DA_GUI" />
          <NhanTrangBaoCao trang="TRA_LAI" />
          <NhanTrangBaoCao trang="DA_XAC_NHAN" />
          <NhanTrangBaoCao trang="DA_XAC_NHAN" daKhoa />
        </div>
      </section>

      <section className="khoi" aria-labelledby="dot2-gui">
        <h2 id="dot2-gui">Kiểm tra trước khi gửi</h2>
        <KiemTraGui
          loi={[{ noiDung: "S05 (3 người) lớn hơn S03 (2 người).", lien: { nhan: "Đi tới S05", href: "#S05" } }]}
          canh={[{ noiDung: "S09 tăng 5,5 lần so với quý trước. Vẫn gửi được.", lien: { nhan: "Đi tới S09", href: "#S09" } }]}
          dat={[{ noiDung: "Có tệp báo cáo ký số." }]}
        />
        <DaiGuiDinh tomTat={<>1 lỗi · 1 cảnh báo</>} nutLuu={<Nut>Lưu nháp</Nut>} nutGui={<Nut bien="chinh" khoa lyDoKhoa="Còn 1 lỗi phải sửa">Gửi báo cáo</Nut>} />
      </section>

      <section className="khoi" aria-labelledby="dot2-nhiem-vu">
        <h2 id="dot2-nhiem-vu">Danh mục nhiệm vụ (mẫu)</h2>
        <BangNhiemVu
          nhom={[
            { ten: "Nghiên cứu, học tập, quán triệt; xây dựng chương trình hoặc kế hoạch thực hiện NQ 04 và CTr 27, triển khai đến chi bộ, cơ sở", viec: [{ ma: "CHUNG-01", noiDung: "Quán triệt, xây dựng kế hoạch thực hiện (mẫu).", thoiHan: "Trước 31/05/2027", canNop: "Bản PDF kế hoạch" }] },
            { ten: "Nhóm việc riêng (mẫu)", viec: [{ ma: "IV.3", noiDung: "Việc riêng của cơ quan (mẫu).", thoiHan: "Mỗi quý" }] },
          ]}
        />
      </section>
    </>
  );
}
