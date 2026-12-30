/* Trang mẫu: bày đủ thành phần ở mọi trạng thái để chụp ảnh đối chiếu với GIAO-DIEN.md.
   Dữ liệu chỉ là tên mẫu ("Xã Mẫu 01", "Sở Mẫu A") và số giả. Không nằm trong bản dựng chính. */

import { useState } from "react";
import { Dot2Mau } from "./Dot2Mau";
import { Dot3Mau } from "./Dot3Mau";
import { Dot4Mau } from "./Dot4Mau";
import { Dot5Mau } from "./Dot5Mau";
import { Dot6Mau } from "./Dot6Mau";
import {
  KhungTrang,
  TieuDeTrang,
  DongKyHan,
  ThanhMucCon,
  Nut,
  LienKetNut,
  NhomNut,
  OChu,
  OTimKiem,
  OMatKhau,
  OChon,
  OVietTiep,
  HopChon,
  ChuaCoSoLieu,
  NutChonTep,
  NhanTrangThai,
  OMau,
  ThongBao,
  LoiNhacMat,
  BangDuLieu,
  PhanTrang,
  HopXacNhan,
  MatKhauTam,
  DangTai,
  DongRong,
  TrangLoiTai,
  TrangKhongTimThay,
  TrangKhongCoQuyen,
  PhienHetHan,
  KhoiThongTin,
  BuocNhap,
  DongDem,
  HoaVanTrong,
  BoLoc,
} from "../index";

interface DongMau {
  id: string;
  ten: string;
  loai: string;
  soNhap: number;
}

const DONG_MAU: DongMau[] = [
  { id: "1", ten: "Xã Mẫu 01", loai: "Xã, phường", soNhap: 12 },
  { id: "2", ten: "Phường Mẫu 03", loai: "Xã, phường", soNhap: 0 },
  { id: "3", ten: "Sở Mẫu A", loai: "Sở, ngành", soNhap: 3 },
];

export function TrangMau() {
  const [moHop, setMoHop] = useState(false);
  const [moMo, setMoMo] = useState(false);
  const [chon, setChon] = useState(false);
  const [daChon, setDaChon] = useState<Set<string>>(new Set());
  const [trang, setTrang] = useState(2);

  return (
    <KhungTrang
      coDuLieuMau
      ngayGiaLap="15/07/2027"
      mucChinh={[
        { nhan: "Tổng quan", href: "#", dangMo: true },
        { nhan: "Chờ xác nhận", href: "#", soDem: 4 },
        { nhan: "Số liệu", href: "#" },
        { nhan: "Bảng đơn vị", href: "#" },
        { nhan: "Khó khăn, đề xuất", href: "#" },
        { nhan: "Hồ sơ đơn vị", href: "#" },
        { nhan: "Hướng dẫn", href: "#" },
      ]}
      hoTen="Cán bộ Mẫu"
      tenQuyen="Thẩm định"
      taiKhoan={<a href="#">Tài khoản</a>}
      renderTenHeThong={({ className, children }) => (
        <a className={className} href="#">
          {children}
        </a>
      )}
      dangXuat={<button type="button" className="nguoi__nut">Đăng xuất</button>}
    >
      <TieuDeTrang
        tieu="Tổng quan"
        phu="Đang xem: Cán bộ Mẫu, quyền Thẩm định."
        hanhDong={<Nut bien="chinh">Xuất báo cáo</Nut>}
      />
      <DongKyHan ky="Kỳ quý II/2027 (01/04/2027 – 30/06/2027)" han="Hạn nộp 10/07/2027, còn 4 ngày" />

      <ThanhMucCon
        muc={[
          { nhan: "Tài khoản", href: "#", dangMo: true },
          { nhan: "Nhập danh sách từ Excel", href: "#" },
          { nhan: "Nhật ký", href: "#" },
          { nhan: "Dữ liệu mẫu", href: "#" },
        ]}
      />

      <section className="khoi" aria-labelledby="mau-nut">
        <h2 id="mau-nut">Nút, liên kết và nhãn trạng thái</h2>
        <NhomNut>
          <Nut bien="chinh">Lưu</Nut>
          <Nut>Lưu nháp</Nut>
          <Nut bien="nguy">Khóa tài khoản</Nut>
          <Nut khoa lyDoKhoa="Còn 3 lỗi phải sửa">Gửi báo cáo</Nut>
          <Nut dangXuLy>Đang lưu</Nut>
          <LienKetNut href="#" bien="phu">
            Nhập danh sách
          </LienKetNut>
        </NhomNut>
        <p>
          Số liệu tổng hợp đang tính trên <a className="so-bam" href="#">11/20</a> đơn vị đã xác nhận.
        </p>
        <NhomNut>
          <NhanTrangThai loai="ok">Hoàn thành</NhanTrangThai>
          <NhanTrangThai loai="dang">Đang làm, còn hạn</NhanTrangThai>
          <NhanTrangThai loai="qua">Quá hạn</NhanTrangThai>
          <NhanTrangThai loai="chua">Chưa có số liệu</NhanTrangThai>
          <NhanTrangThai loai="thieu">Thiếu bản kế hoạch</NhanTrangThai>
          <NhanTrangThai loai="loi">Lỗi chặn gửi</NhanTrangThai>
          <NhanTrangThai loai="canh">Cảnh báo</NhanTrangThai>
        </NhomNut>
        <div className="dong-dem">
          <span className="dong-dem__muc">
            <OMau loai="ok" /> Đã báo cáo
          </span>
          <span className="dong-dem__muc">
            <OMau loai="thieu" /> Chưa báo cáo
          </span>
        </div>
        <DongDem
          muc={[
            { loai: "ok", nhan: "Sẽ tạo", so: 18 },
            { loai: "chua", nhan: "Không cấp", so: 0 },
            { loai: "loi", nhan: "Lỗi", so: 2 },
          ]}
        />
        <HoaVanTrong className="hoa-van hoa-van--vua" />
      </section>

      <section className="khoi" aria-labelledby="mau-bieu">
        <h2 id="mau-bieu">Biểu mẫu</h2>
        <OChu nhan="Số báo cáo" goiY="Ghi đủ ký hiệu, ví dụ: 31-BC/ĐU." loi="Số 31 đã dùng cho báo cáo quý I/2027, ký ngày 08/04/2027." defaultValue="31-BC/ĐU" />
        <OChu nhan="Ngày ký" goiY="Định dạng dd/mm/yyyy." defaultValue="05/07/2027" inputMode="numeric" />
        <OMatKhau nhan="Mật khẩu" goiY="Tối thiểu 10 ký tự." loi="Mật khẩu mới phải có ít nhất 10 ký tự." />
        <OChon nhan="Kỳ báo cáo" goiY="Chọn kỳ hiển thị.">
          <option>Quý II/2027</option>
          <option>Quý I/2027</option>
        </OChon>
        <OTimKiem placeholder="Tìm theo tên, gõ có dấu hay không dấu đều được" />
        <OVietTiep nhan="Khó khăn, vướng mắc" goiY="Không bắt buộc." defaultValue="Một số cơ sở nhà, đất dôi dư chưa có hướng dẫn về thủ tục chuyển công năng." />
        <LoiNhacMat />
        <NutChonTep nhan="Tệp báo cáo đã ký số" accept="application/pdf" goiY="Chỉ nhận PDF, tối đa 20 MB." />
        <HopChon nhan="Đồng ý gửi khi đủ điều kiện" />
        <ChuaCoSoLieu dangChon={chon} onDoi={setChon} lyDoProps={{ defaultValue: "Đang rà soát sổ tiếp dân, sẽ bổ sung trong tháng 7." }} />
        <ThongBao loai="dat">Có tệp báo cáo ký số.</ThongBao>
        <ThongBao loai="luu-y">Lưu nháp lần cuối lúc 09:15 ngày 06/07/2027.</ThongBao>
        <ThongBao loai="canh">S09 tăng 5,5 lần so với quý trước (quý I/2027: 2 đơn; quý này: 11 đơn).</ThongBao>
      </section>

      <section className="khoi" aria-labelledby="mau-bang">
        <h2 id="mau-bang">Bảng và phân trang</h2>
        <BoLoc ariaLabel="Bộ lọc đơn vị (mẫu)">
          <OTimKiem nhan="Tìm đơn vị" placeholder="Tìm theo tên" />
          <OChon nhan="Loại đơn vị">
            <option>Tất cả</option>
            <option>Xã, phường</option>
          </OChon>
          <OChon nhan="Trạng thái báo cáo">
            <option>Tất cả</option>
            <option>Chưa nộp</option>
          </OChon>
        </BoLoc>
        <BangDuLieu
          caption="Tài khoản đơn vị (mẫu)"
          dong={DONG_MAU}
          khoaDong={(d) => d.id}
          chonDuoc={{
            daChon,
            onDoi: (khoa, c) =>
              setDaChon((cu) => {
                const moi = new Set(cu);
                if (c) moi.add(khoa);
                else moi.delete(khoa);
                return moi;
              }),
            nhanChon: (d) => `Chọn ${d.ten}`,
            khoaDong: (d) => (d.id === "3" ? "Không chọn được: tài khoản đang dùng" : null),
          }}
          cot={[
            { khoa: "ten", tieu: "Tên đơn vị", hienThi: (d) => d.ten, cotDau: true },
            { khoa: "loai", tieu: "Loại", hienThi: (d) => d.loai },
            { khoa: "so", tieu: "Số liệu nhập", hienThi: (d) => d.soNhap, soHoc: true },
            {
              khoa: "tt",
              tieu: "Trạng thái",
              hienThi: (d) => <NhanTrangThai loai={d.soNhap > 0 ? "ok" : "chua"}>{d.soNhap > 0 ? "Đã xác nhận" : "Chưa nộp"}</NhanTrangThai>,
            },
            {
              khoa: "viec",
              tieu: "Thao tác",
              hienThi: () => (
                <div className="nhom-nut">
                  <Nut>Khóa</Nut>
                  <Nut>Đặt lại mật khẩu</Nut>
                  <Nut bien="chinh">Xem hồ sơ đơn vị đầy đủ</Nut>
                </div>
              ),
            },
          ]}
          tfoot={
            <tr>
              <td />
              <td>Cộng</td>
              <td />
              <td className="o-so">15</td>
            </tr>
          }
        />
        <BangDuLieu caption="Không có dòng" dong={[]} khoaDong={(d: DongMau) => d.id} cot={[{ khoa: "ten", tieu: "Tên", hienThi: (d: DongMau) => d.ten }]} />
        <PhanTrang trang={trang} tongTrang={10} onDoi={setTrang} />
        <DongRong />
        <DangTai />
        <TrangLoiTai thongDiep="Máy chủ chưa phản hồi. Thử lại sau ít phút." onThuLai={() => undefined} />
      </section>

      <section className="khoi" aria-labelledby="mau-khac">
        <h2 id="mau-khac">Khối thông tin, bước nhập, mật khẩu tạm</h2>
        <KhoiThongTin dong={[{ nhan: "Tên đơn vị", giaTri: "Xã Mẫu 01" }, { nhan: "Loại", giaTri: "Xã, phường" }]} />
        <BuocNhap buoc={[{ nhan: "Chọn tệp" }, { nhan: "Xem trước" }, { nhan: "Tạo tài khoản" }]} buocHienTai={2} />
        <MatKhauTam matKhau="mat-khau-vi-du" tenTaiKhoan="Xã Mẫu 01" />
        <NhomNut>
          <Nut onClick={() => setMoHop(true)} bien="nguy">
            Mở hộp xác nhận
          </Nut>
          <Nut onClick={() => setMoMo(true)}>Mở hộp kiểu chính</Nut>
        </NhomNut>
      </section>

      <HopXacNhan
        mo={moHop}
        tieu="Xóa toàn bộ dữ liệu mẫu?"
        nhanNutNguyHiem="Xóa dữ liệu mẫu"
        cumTuXacNhan="XOA DU LIEU MAU"
        onXacNhan={() => setMoHop(false)}
        onHuy={() => setMoHop(false)}
      >
        Thao tác này xóa mọi dữ liệu mẫu và không hoàn lại được.
      </HopXacNhan>

      <HopXacNhan
        mo={moMo}
        tieu="Mở khóa tài khoản?"
        nhanNutNguyHiem="Mở khóa"
        bienXacNhan="chinh"
        onXacNhan={() => setMoMo(false)}
        onHuy={() => setMoMo(false)}
      >
        Tài khoản sẽ dùng lại được sau khi mở khóa.
      </HopXacNhan>

      <section className="khoi" aria-labelledby="mau-trang">
        <h2 id="mau-trang">Trang trạng thái</h2>
        <TrangKhongTimThay lienKet={<Nut>Về trang chính</Nut>} />
        <TrangKhongCoQuyen lienKet={<Nut>Về trang của bạn</Nut>} />
        <PhienHetHan lienKet={<Nut bien="chinh">Đăng nhập lại</Nut>} />
      </section>

      <Dot2Mau />

      <Dot3Mau />

      <Dot4Mau />

      <Dot5Mau />

      <Dot6Mau />
    </KhungTrang>
  );
}
