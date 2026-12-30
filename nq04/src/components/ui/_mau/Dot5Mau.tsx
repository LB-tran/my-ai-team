/* Phần mẫu của đợt 5 (ARCHITECTURE.md mục 20; GIAO-DIEN.md mục 22). Số giả; đơn vị "Xã Mẫu 01", "Phường Mẫu 02",
   "Sở Mẫu A", "Cơ quan Mẫu B". Không nằm trong bản dựng chính. Số bấm được ở đây là liên kết giả (href="#"). */

import { useState } from "react";
import type { ReactNode } from "react";
import {
  BangSoLieuCacQuy,
  BangSoTongHop,
  BangTungDonVi,
  BieuDoCotQuy,
  ChuThichDamNhat,
  CauSoLieuTongHop,
  ChonKyTongHop,
  DaiLoaiDonVi,
  DieuHuongDonVi,
  KhoiDanhSachDonVi,
  KhoiKhoKhanDeXuat,
  KhoiViecCanXuLyTruoc,
  KhoiXuatBaoCao,
  ThanhTienDo,
  VongTinhHinhBaoCao,
} from "../index";

const QUY = ["Quý I/2027", "Quý II/2027", "Quý III/2027"];

/* Liên kết giả cho mẫu: trang thật dùng Link của React Router với lớp so-bam. */
const lienKet = (khoa: string, chu: string): ReactNode => (
  <a className="so-bam" href={`#${khoa}`}>
    {chu}
  </a>
);

export function Dot5Mau() {
  const [ky, setKy] = useState(2);
  return (
    <>
      <section className="khoi" aria-labelledby="dot5-tong">
        <h2 id="dot5-tong">Tổng quan quý II/2027</h2>
        <ChonKyTongHop ky={[{ id: 1, nhan: "Quý I/2027" }, { id: 2, nhan: "Quý II/2027" }]} kyChon={ky} onDoi={setKy} />
        <VongTinhHinhBaoCao
          giua="11/20"
          renderLienKet={lienKet}
          doan={[
            { ma: "DA_XAC_NHAN", nhan: "Đã xác nhận", so: 11, khoa: "bc:2:DA_XAC_NHAN" },
            { ma: "DA_GUI", nhan: "Đã gửi, chờ xác nhận", so: 3, khoa: "bc:2:DA_GUI" },
            { ma: "TRA_LAI", nhan: "Trả lại", so: 0, khoa: "bc:2:TRA_LAI" },
            { ma: "CHUA_NOP", nhan: "Chưa nộp", so: 6, khoa: "bc:2:CHUA_NOP" },
          ]}
        />
        <CauSoLieuTongHop da={11} tong={20} />
        <ThanhTienDo
          tieu="Việc chung quý II/2027"
          tong={10}
          renderLienKet={lienKet}
          nhom={[
            { ma: "HOAN_THANH", nhan: "Hoàn thành", so: 2, khoa: "viec:HOAN_THANH" },
            { ma: "DANG_LAM_CON_HAN", nhan: "Đang làm, còn hạn", so: 3, khoa: "viec:DANG_LAM" },
            { ma: "QUA_HAN", nhan: "Quá hạn", so: 1, khoa: "viec:QUA_HAN" },
            { ma: "CHUA_CO_SO_LIEU", nhan: "Chưa có số liệu", so: 2, khoa: "viec:CHUA" },
            { ma: "THIEU_BAN_KE_HOACH", nhan: "Thiếu bản kế hoạch", so: 1, khoa: "viec:THIEU" },
            { ma: "CHO_XAC_NHAN", nhan: "Chờ xác nhận", so: 0, khoa: "viec:CHO" },
            { ma: "KHONG_PHAT_SINH", nhan: "Không phát sinh", so: 1, khoa: "viec:KPS" },
          ]}
        />
        <ThanhTienDo
          tieu="Việc mỗi quý"
          kieu="HAI_DOAN"
          renderLienKet={lienKet}
          nhom={[
            { ma: "DA_BAO_CAO", nhan: "Đã báo cáo", so: 8, khoa: "viec:CHUNG-03:DA" },
            { ma: "CHUA_BAO_CAO", nhan: "Chưa báo cáo hoặc báo cáo chưa được xác nhận", so: 4, khoa: "viec:CHUNG-03:CHUA" },
          ]}
          cau="Đã báo cáo 8/11 đơn vị đã xác nhận báo cáo; 12 đơn vị có việc này."
        />
        <ThanhTienDo tieu="Việc mỗi năm" kieu="NHAC_QUY_IV" nhom={[]} />
        <DaiLoaiDonVi
          renderLienKet={lienKet}
          loai={[
            { ten: "Xã, phường", gia: 1250.5, chu: "1.250,5", khoa: "so:12:S01:XA", dongPhu: "Tính trên 5/12 đơn vị đã xác nhận" },
            { ten: "Sở, ngành", gia: 3, chu: "3", khoa: "so:12:S01:SO", dongPhu: "Tính trên 2/5 đơn vị đã xác nhận" },
            { ten: "Cơ quan có việc riêng", gia: null, chu: null, dongPhu: null },
          ]}
        />
        <BieuDoCotQuy
          renderLienKet={lienKet}
          quy={[
            { nhan: "Quý I/2027", gia: 1000, chu: "1.000", khoa: "so:12:S01:Q1" },
            { nhan: "Quý II/2027", gia: 1203, chu: "1.203", khoa: "so:12:S01:Q2" },
            { nhan: "Quý III/2027", gia: null, chu: null },
          ]}
          cauSoSanh="Tăng 203 so với quý I/2027."
        />
        <BangSoTongHop
          tieu="Số tình hình theo loại đơn vị"
          renderLienKet={lienKet}
          cot={["Xã, phường", "Sở, ngành"]}
          dong={[
            { nhan: "Đã xác nhận", o: [{ chu: "11", khoa: "bc:2:DA_XAC_NHAN:XA_PHUONG" }, { chu: "3", khoa: "bc:2:DA_XAC_NHAN:SO_NGANH" }] },
            { nhan: "Chưa nộp", o: [{ chu: "2", khoa: "bc:2:CHUA_NOP:XA_PHUONG" }, { chu: null, nhanRong: "Không phát sinh" }] },
          ]}
          cong={[{ chu: "13", khoa: "tong:bc:2" }, { chu: "3" }]}
        />
        <BangSoTongHop
          tieu="Mẫu gọn trên điện thoại (nhãn dài)"
          renderLienKet={lienKet}
          cot={["Xã, phường", "Sở, ngành"]}
          gonTrenDienThoai
          nhanCong="Cộng"
          dong={[
            { nhan: "Chưa báo cáo hoặc báo cáo chưa được xác nhận", tomTat: "12 đơn vị, 7 chưa nộp", o: [{ chu: "7", khoa: "bc:3:CHUA:XA_PHUONG" }, { chu: "0", khoa: "bc:3:CHUA:SO_NGANH" }] },
            { nhan: "Đã gửi, chờ xác nhận", tomTat: "3 đơn vị", o: [{ chu: "2", khoa: "bc:3:GUI:XA_PHUONG" }, { chu: null, nhanRong: "Không phát sinh" }] },
          ]}
          cong={[{ chu: "9", khoa: "tong:bc:3" }, { chu: "0" }]}
        />
      </section>

      <KhoiXuatBaoCao
        ky={[{ id: 1, nhan: "Quý I/2027" }, { id: 2, nhan: "Quý II/2027" }, { id: 3, nhan: "Cả năm 2027" }]}
        kyChon={ky}
        onDoiKy={setKy}
        onXuat={() => undefined}
      />

      <section className="khoi" aria-labelledby="dot5-bang">
        <h2 id="dot5-bang">Bảng từng đơn vị</h2>
        <ChuThichDamNhat gon />
        <BangTungDonVi
          cot={["S01", "S02"]}
          cotDayDu={["S01. Cuộc kiểm tra, giám sát", "S02. Báo cáo tiến độ"]}
          renderLienKet={lienKet}
          renderTen={(id, ten) => <a href={`#don-vi-${id}`}>{ten}</a>}
          dong={[
            { id: 1, ten: "Xã Mẫu 01", loai: "Xã, phường", o: [{ chu: "1.250,5", muc: 3, cao: false, khoa: "so:12:S01:1" }, { chu: "0", muc: 0, cao: false, khoa: "so:12:S02:1" }], tinhTrang: "Đã xác nhận" },
            { id: 2, ten: "Phường Mẫu 02", loai: "Xã, phường", o: [{ chu: "320,0", muc: 1, cao: false, khoa: "so:12:S01:2" }, { chu: null, muc: 0, cao: false }], tinhTrang: "Đã gửi, chờ xác nhận" },
            { id: 3, ten: "Sở Mẫu A", loai: "Sở, ngành", o: [{ chu: "9.000,0", muc: 2, cao: true, khoa: "so:12:S01:3" }, { chu: "2", muc: 2, cao: false, khoa: "so:12:S02:3" }], tinhTrang: "Đã xác nhận" },
            { id: 4, ten: "Cơ quan Mẫu B", loai: "Sở, ngành", o: [], tinhTrang: "Chưa nộp", khongSo: "Chưa nộp báo cáo" },
          ]}
          cong={[{ chu: "10.570,5", khoa: "tong:12:S01" }, { chu: "2", khoa: "tong:12:S02" }]}
          ghiChuCong="Dòng cộng chỉ tính báo cáo đã xác nhận: 11/20 đơn vị."
          ghiChu={"Bảng sắp theo loại đơn vị rồi theo tên. Đơn vị chưa khai hiện dấu gạch ngang."}
        />
      </section>

      <KhoiDanhSachDonVi
        tieu="Đơn vị có ô cao bất thường"
        con="1"
        cot={["Số"]}
        cong={["1"]}
        dong={[{ id: 3, ten: "Sở Mẫu A", loai: "Sở, ngành", phan: "9.000,0", tenLienKet: <a href="#don-vi-3">Sở Mẫu A</a> }]}
        quayLai={<a className="so-bam" href="#tong-hop">Quay lại</a>}
      />

      <KhoiViecCanXuLyTruoc
        renderLienKet={lienKet}
        dong={[
          { nhan: "Quá hạn xử lý", so: 4, cau: "Đơn vị có việc quá hạn chưa xong." },
          { nhan: "Thiếu bản kế hoạch", so: 1, cau: "Việc chung CHUNG-01 chưa có bản kế hoạch." },
        ]}
      />

      <KhoiKhoKhanDeXuat
        dong={[
          { id: 1, ten: "Xã Mẫu 01", loai: "Xã, phường", tinhTrang: "Đã xác nhận", khoKhan: "Thiếu cán bộ.\nCần tập huấn.", deXuat: "Đề nghị hỗ trợ." },
        ]}
      />

      <section className="khoi" aria-labelledby="dot5-quy">
        <h2 id="dot5-quy">Hồ sơ đơn vị: số liệu các quý</h2>
        <DieuHuongDonVi ten="Xã Mẫu 01" onTruoc={() => undefined} onSau={() => undefined} />
        <BangSoLieuCacQuy
          quy={QUY}
          hang={[{ nhan: "S01", cac: ["1.000,0", "1.203,0", null], tuDauNam: "2.203,0", mucGiua: "1.100,0", tinhDen: "quý II/2027" }]}
          ghiChu="Mức giữa tính trên các đơn vị cùng loại đã có báo cáo được xác nhận trong năm; chỉ để tham khảo."
        />
      </section>
    </>
  );
}
