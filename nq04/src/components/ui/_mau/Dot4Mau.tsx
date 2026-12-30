/* Phần mẫu của đợt 4 (ARCHITECTURE.md mục 19; GIAO-DIEN.md mục 21). Dữ liệu giả: "Trụ sở cũ Mẫu 01",
   "Dự án Mẫu 03", "Xã Mẫu 01". Không nằm trong bản dựng chính. */

import { useState } from "react";
import {
  BangXemTruocTaiSan,
  BieuMotMucTaiSan,
  BonSoTaiSan,
  ChonDiaBan,
  ChuyenCheDoTaiSan,
  DongCoTheTrung,
  DongDaGopVao,
  DongDemPhan2,
  DongTaiSan,
  KhoiDonViKhongCo,
  KhoiMucDaGop,
  LichSuTaiSan,
  SoSanhTaiSan,
  ThongBaoTrungTaiSan,
  Nut,
} from "../index";

const XA = [
  { id: 1, ten: "Xã Mẫu 01" },
  { id: 2, ten: "Xã Mẫu 02" },
  { id: 3, ten: "Phường Mẫu 03" },
  { id: 4, ten: "Xã Mẫu 04" },
];

export function Dot4Mau() {
  const [che, setChe] = useState<"XA" | "DON_VI">("XA");
  const [loc, setLoc] = useState("TONG");
  const [diaBan, setDiaBan] = useState<number[]>([1]);
  const [tim, setTim] = useState("");
  const [ten, setTen] = useState("Trụ sở cũ Mẫu 01");
  const [hienTrang, setHienTrang] = useState("Nhà cấp 4 đã bỏ không sử dụng từ năm 2019.");
  const [phuongAn, setPhuongAn] = useState("CHUA_CO");
  const [hanXuLy, setHanXuLy] = useState("");
  const [ngayXong, setNgayXong] = useState("");
  const [chonGiu, setChonGiu] = useState("A");
  const [khongCo, setKhongCo] = useState(false);

  return (
    <>
      <section className="khoi" aria-labelledby="dot4-tong">
        <h2 id="dot4-tong">Dự án, nhà đất của đơn vị</h2>
        <BonSoTaiSan tieu="Nhà, đất dôi dư" tong={1} chuaCoPhuongAn={1} daCoPhuongAn={0} xongXuLy={0} dangLoc={loc} onLoc={setLoc} />
        <BonSoTaiSan tieu="Dự án, công trình tồn đọng" tong={null} chuaCoPhuongAn={null} daCoPhuongAn={null} xongXuLy={null} />
        <KhoiDonViKhongCo loai="dự án, công trình tồn đọng" trangThai="CHUA_KHAI" onDoi={() => undefined} />
        <ul className="dong-ts-ds">
          <DongTaiSan ma="ND-0001" ten="Trụ sở cũ Mẫu 01" diaBan={["Xã Mẫu 01"]} tinhTrang="CHUA_CO_PHUONG_AN" ghiChuGop="Phòng 2 đã gộp mục này vào DA-0002." onMo={() => undefined} />
          <DongTaiSan ma="DA-0002" ten="Dự án Mẫu 03" diaBan={["Xã Mẫu 01", "Xã Mẫu 02"]} tinhTrang="DA_CO_PHUONG_AN" quaHan han="10/06/2027" onMo={() => undefined} />
        </ul>
      </section>

      <section className="khoi" aria-labelledby="dot4-bieu">
        <h2 id="dot4-bieu">Biểu một mục</h2>
        <BieuMotMucTaiSan
          loaiMuc="NHA_DAT"
          ten={ten}
          onDoiTen={setTen}
          diaBan={<ChonDiaBan nhieu tuyChon={XA} chon={diaBan} onDoi={setDiaBan} tenTim={tim} onTim={setTim} diaBanDoGop={[2]} />}
          donViPhaiXuLy="Xã Mẫu 01"
          hienTrang={hienTrang}
          onDoiHienTrang={setHienTrang}
          phuongAn={phuongAn}
          onDoiPhuongAn={setPhuongAn}
          phuongAnKhac=""
          onDoiPhuongAnKhac={() => undefined}
          hanXuLy={hanXuLy}
          onDoiHanXuLy={setHanXuLy}
          ngayXuLyXong={ngayXong}
          onDoiNgayXuLyXong={setNgayXong}
          minhChung={<p>Chưa có minh chứng nào.</p>}
          loi={{ ngayXuLyXong: "Ngày xử lý xong không được sau hôm nay (15/07/2027)." }}
          onLuu={() => undefined}
          onBoMuc={() => undefined}
          lichSu={
            <LichSuTaiSan
              dong={[{ luc: "09:15 08/07/2027", nguoi: "Xã Mẫu 01", viec: "Thêm mục", tuTinhTrang: "", denTinhTrang: "Chưa có phương án" }]}
              tienTo="mau-mot-muc"
            />
          }
        />
        <p>
          <Nut onClick={() => setKhongCo(!khongCo)}>Đánh dấu không có</Nut>
        </p>
        <KhoiDonViKhongCo loai="nhà, đất dôi dư" trangThai={khongCo ? "KHONG_CO" : "CHUA_KHAI"} onDoi={setKhongCo} />
      </section>

      <section className="khoi" aria-labelledby="dot4-tinh">
        <h2 id="dot4-tinh">Dự án, nhà đất toàn tỉnh</h2>
        <ChuyenCheDoTaiSan che={che} onDoi={setChe} />
        <BonSoTaiSan tieu="Nhà, đất dôi dư" tong={12} chuaCoPhuongAn={5} daCoPhuongAn={4} xongXuLy={3} dangLoc={loc} onLoc={setLoc} />
        <p className="truong__goi-y">Tính trên 18 đơn vị đã khai; 5 đơn vị chưa khai.</p>
        <p className="truong__goi-y">
          Dự án nằm trên nhiều xã hiện ở từng xã nhưng chỉ tính một lần trong tổng của tỉnh.
        </p>
        <ThongBaoTrungTaiSan ten="Trụ sở cũ Mẫu 01" maTrung="ND-0003" />
        <ul className="dong-ts-ds">
          <DongCoTheTrung a={{ ma: "DA-0002", ten: "Dự án Mẫu 03" }} b={{ ma: "DA-0007", ten: "Dự án Mẫu 03 (bản khác)" }} onSoSanh={() => undefined} />
        </ul>
        <DongDemPhan2 loai={[{ ten: "Nhà, đất dôi dư", tinh: "CO_MUC", soMuc: 3 }, { ten: "Dự án, công trình tồn đọng", tinh: "KHONG_CO" }]} onMo={() => undefined} />
      </section>

      <section className="khoi" aria-labelledby="dot4-so-sanh">
        <SoSanhTaiSan
          tieuA="DA-0002"
          tieuB="DA-0007"
          truong={[
            { nhan: "Tên", a: "Dự án Mẫu 03", b: "Dự án Mẫu 03 (bản khác)", khac: true },
            { nhan: "Địa bàn", a: "Xã Mẫu 01", b: "Xã Mẫu 01", khac: false },
            { nhan: "Phương án", a: "Chưa có phương án", b: "Điều chuyển", khac: true },
          ]}
          chonGiu={{ gia: chonGiu, onDoi: setChonGiu, luaChon: [{ gia: "A", nhan: "DA-0002 Dự án Mẫu 03" }, { gia: "B", nhan: "DA-0007 Dự án Mẫu 03 (bản khác)" }] }}
          coGop={false}
          lyDoKhongGop="Hai mục phải cùng loại và chưa bị gộp."
          onGiuRieng={() => undefined}
          anTieuDe
        />
        <KhoiMucDaGop
          dong={[{ ma: "DA-0007", ten: "Dự án Mẫu 03 (bản khác)", donViKhai: "Xã Mẫu 02", noiDung: <p>Hiện trạng mẫu.</p>, minhChung: <p>Chưa có minh chứng nào.</p>, lichSu: <p>Lịch sử mẫu.</p> }]}
          tienTo="mau-da-gop"
          capTieuDe={3}
        />
        <DongDaGopVao maGiu="DA-0002" onHuyGop={() => undefined} />
      </section>

      <section className="khoi" aria-labelledby="dot4-xem-truoc">
        <h2 id="dot4-xem-truoc">Nhập từ Excel</h2>
        <BangXemTruocTaiSan
          tomTat="Sẽ thêm 1 mục. 1 dòng lỗi, phải sửa tệp rồi tải lại."
          coLoi
          dong={[
            { dong: 2, loai: "Nhà, đất", ten: "Trụ sở cũ Mẫu 01", diaBan: "Xã Mẫu 01", phuongAn: "Chưa có phương án", han: "", ketQua: { loai: "ok", chu: "Sẽ thêm" } },
            { dong: 3, loai: "Dự án", ten: "", diaBan: "Xã Mẫu 02", phuongAn: "Đấu giá, thanh lý", han: "30/09/2027", ketQua: { loai: "loi", chu: "Lỗi: thiếu tên mục" } },
          ]}
          onThem={() => undefined}
          dangThem={false}
          nhanNut="Thêm 1 mục vào danh mục"
          lyDoKhoa="Còn 1 dòng lỗi phải sửa"
        />
      </section>
    </>
  );
}
