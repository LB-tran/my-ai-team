/* Phần mẫu của đợt 6 (ARCHITECTURE.md mục 21; GIAO-DIEN.md mục 23). Số giả; đơn vị và việc có tên mẫu
   ("Xã Mẫu 01", "Sở Mẫu A", "Việc mẫu 03"). Không nằm trong bản dựng chính. */

import { useState } from "react";
import {
  BangDanhMuc,
  BangTungDonVi,
  BangNhiemVu,
  KhoiNhomDanhMuc,
  KhoiAnhHuong,
  KhoiGoXacNhan,
  ThongBaoCoNguoiSua,
  ThongBaoTuChoiDonVi,
  ThongBaoGioiHan,
  HopChon,
  TrangLoiTai,
  BieuViecQuanTri,
  BieuOSoLieuQuanTri,
  BieuNguongCanhBao,
  BieuDonViQuanTri,
  OChu,
  OChon,
  TinhTrangSaoLuu,
  DaiCanhBaoSaoLuu,
  HuongDanTrang,
  KhoiViecKhongConApDung,
  DaiChiXemViec,
  ThanhMucCon,
  TieuDeTrang,
  ThongBao,
  Nut,
  type GiaTriViec,
  type GiaTriOSo,
  type NguongMuc,
} from "../index";

const KY = [
  { id: "2027-Q1", nhan: "Quý I/2027" },
  { id: "2027-Q2", nhan: "Quý II/2027" },
];

const NGUONG_MAC_DINH: NguongMuc[] = [
  { nhom: "Số cao bất thường", ma: "gap", nhan: "Gấp bao nhiêu lần mức giữa", giaiThich: "Số đơn vị vượt mức này thì bị đánh dấu cao bất thường.", khoang: "2 đến 100", macDinh: "10", gia: "10" },
  { ma: "phan-tram", nhan: "Chiếm bao nhiêu phần trăm tổng", giaiThich: "Một đơn vị chiếm quá tỷ lệ này trong tổng thì được xét.", khoang: "10 đến 100", macDinh: "50", gia: "50" },
  { ma: "so-don-vi", nhan: "Ít nhất bao nhiêu đơn vị có số liệu", giaiThich: "Dưới số này thì chưa xét mức giữa.", khoang: "3 đến 50", macDinh: "5", gia: "5" },
  { ma: "so-tu", nhan: "Số từ bao nhiêu trở lên mới xét", giaiThich: "Số nhỏ hơn không được đánh dấu.", khoang: "1 đến 1.000", macDinh: "10", gia: "10" },
  { nhom: "Tăng giảm so với quý trước", ma: "tang-giam", nhan: "Tăng giảm gấp bao nhiêu lần so với quý trước", giaiThich: "Thay đổi lớn hơn mức này thì được đánh dấu.", khoang: "2 đến 100", macDinh: "5", gia: "5" },
  { ma: "tang-giam-so-tu", nhan: "Số từ bao nhiêu trở lên mới xét tăng giảm", giaiThich: "Số nhỏ hơn không xét tăng giảm.", khoang: "1 đến 1.000", macDinh: "10", gia: "10" },
];

const VIEC_MAU: GiaTriViec = {
  noiDung: "Báo cáo kết quả rà soát số liệu của đơn vị theo mẫu đính kèm.",
  tenRutGon: "Rà soát số liệu",
  thoiHan: "2027-09-30",
  chuKy: "MOI_QUY",
  canNop: "Bản PDF có chữ ký.",
  coPdf: true,
  vanBanMat: false,
  kyBatDau: "2027-Q2",
};

const O_MAU: GiaTriOSo = {
  ma: "S13",
  ten: "Số hồ sơ đã lưu trữ",
  donViTinh: "hồ sơ",
  kieu: "DEM",
  canCu: "Báo cáo theo mẫu của Ban.",
  aiBao: "Văn thư",
  bieu: "CHUNG",
  kyBatDau: "2027-Q2",
};

export function Dot6Mau() {
  const [viec, setViec] = useState<GiaTriViec>(VIEC_MAU);
  const [oSo, setOSo] = useState<GiaTriOSo>(O_MAU);
  const [nguong, setNguong] = useState<NguongMuc[]>(NGUONG_MAC_DINH);
  const [goXacNhan, setGoXacNhan] = useState("");
  const [donVi, setDonVi] = useState({ ten: "Xã Mẫu 01", loai: "XA", bieu: "CHUNG", nhom: ["NHOM-A"] });

  return (
    <>
      <section className="khoi" aria-labelledby="dot6-nhiem-vu">
        <TieuDeTrang tieu="Nhiệm vụ" phu="Danh mục nhiệm vụ. Ẩn việc, không xóa." />
        <ThanhMucCon
          muc={[
            { nhan: "Tài khoản", href: "#" },
            { nhan: "Đơn vị", href: "#" },
            { nhan: "Nhập danh sách từ Excel", href: "#" },
            { nhan: "Kỳ báo cáo", href: "#" },
            { nhan: "Nhiệm vụ", href: "#", dangMo: true },
            { nhan: "Biểu số liệu", href: "#" },
            { nhan: "Ngưỡng cảnh báo", href: "#" },
            { nhan: "Sao lưu", href: "#" },
            { nhan: "Nhật ký", href: "#" },
          ]}
        />
        <h2 id="dot6-nhiem-vu">Việc theo nhóm</h2>
        <KhoiNhomDanhMuc ma="CHUNG" ten="Việc chung" soViec={11} mo>
          <BangDanhMuc
            tieu="Việc chung"
            cot={["Đơn vị có việc", "Đơn vị đã khai"]}
            dong={[
              {
                id: "c03",
                ma: "CHUNG-03",
                nhan: "Rà soát số liệu",
                phu: "Hạn 30/09/2027, sau đó mỗi quý",
                o: ["22 đơn vị", "7 đơn vị"],
                onSua: () => undefined,
                onAn: () => undefined,
              },
              {
                id: "c05",
                ma: "CHUNG-05",
                nhan: "Việc đã ẩn từ đầu quý",
                phu: "Mỗi quý",
                o: ["22 đơn vị", "9 đơn vị"],
                anTuLuc: "01/07/2027",
                onSua: () => undefined,
                onHien: () => undefined,
              },
            ]}
          />
        </KhoiNhomDanhMuc>
        <KhoiNhomDanhMuc ma="XA" ten="Xã, phường" soViec={6}>
          <BangDanhMuc
            tieu="Việc của xã, phường"
            cot={["Đơn vị có việc", "Đơn vị đã khai"]}
            dong={[
              {
                id: "x01",
                ma: "XA-01",
                nhan: "Báo cáo tình hình đất đai",
                phu: "Mỗi năm",
                o: ["11 đơn vị", "4 đơn vị"],
                onSua: () => undefined,
                onAn: () => undefined,
              },
            ]}
          />
        </KhoiNhomDanhMuc>
        <KhoiNhomDanhMuc ma="SO" ten="Sở, ngành" soViec={4}>
          <DongRongMau />
        </KhoiNhomDanhMuc>

        <h2 id="dot6-them-viec">Thêm việc hoặc sửa việc</h2>
        <BieuViecQuanTri
          gia={viec}
          laThem={false}
          thoiHanGhi="30/9/2027, sau đó mỗi quý"
          kyChon={KY}
          onDoi={(truong, giaTri) => setViec((v) => ({ ...v, [truong]: giaTri }))}
          loi={viec.tenRutGon.length > 60 ? { tenRutGon: "Tên rút gọn dài quá 60 ký tự." } : {}}
        />
        <KhoiAnhHuong
          dong={["Việc này sẽ hiện ở 22 đơn vị.", "Đơn vị đã khai việc này 7 lần trước đó sẽ không bị đổi số."]}
          canhBao={["Thời hạn đã qua: 9 đơn vị sẽ thấy việc này quá hạn ngay."]}
        />
        <KhoiGoXacNhan
          maCan="CHUNG-03"
          value={goXacNhan}
          onDoi={setGoXacNhan}
          nhanNut="Lưu việc"
          onXacNhan={() => undefined}
        />
        <ThongBaoCoNguoiSua />
        <ThongBaoGioiHan cau="Thao tác quá nhanh. Chờ khoảng 1 phút rồi thử lại." onThuLai={() => undefined} />
        <TrangLoiTai gioiHan thongDiep="Thao tác quá nhanh. Chờ khoảng 1 phút rồi thử lại." onThuLai={() => undefined} />
      </section>

      <section className="khoi" aria-labelledby="dot6-bieu">
        <h2 id="dot6-bieu">Biểu số liệu</h2>
        <BieuOSoLieuQuanTri
          gia={oSo}
          laThem
          maGoiY="S13"
          kyChon={KY}
          onDoi={(truong, giaTri) => setOSo((o) => ({ ...o, [truong]: giaTri }))}
          canhBaoKy="2 đơn vị đã gửi báo cáo kỳ này. Ô mới ở các báo cáo đó là 'chưa có số liệu'; muốn có số thì Phòng 2 trả lại để đơn vị bổ sung."
        />
        <BangDanhMuc
          tieu="Biểu số liệu"
          cot={["Đơn vị đã có số"]}
          dong={[
            { id: "s03", ma: "S03", nhan: "Số hồ sơ đã nộp", o: ["22 đơn vị"], khongAnDuoc: "Ô này dùng trong công thức tổng hợp." },
            { id: "s12", ma: "S12", nhan: "Số tiền đã thu", phu: "Tiền, hai chữ số lẻ", o: ["9 đơn vị"], onAn: () => undefined, onSua: () => undefined },
          ]}
        />
      </section>

      <section className="khoi" aria-labelledby="dot6-nguong">
        <BieuNguongCanhBao
          nguong={nguong}
          onDoi={(ma, gia) => setNguong((ds) => ds.map((n) => (n.ma === ma ? { ...n, gia } : n)))}
          onVeMacDinh={() => setNguong(NGUONG_MAC_DINH)}
          nutLuu={<Nut bien="chinh">Lưu ngưỡng</Nut>}
        />
      </section>

      <section className="khoi" aria-labelledby="dot6-don-vi">
        <h2 id="dot6-don-vi">Sửa đơn vị</h2>
        <BieuDonViQuanTri
          ten={donVi.ten}
          loai={donVi.loai}
          cacLoai={[
            { ma: "XA", nhan: "Xã, phường" },
            { ma: "SO", nhan: "Sở, ngành" },
            { ma: "CO_QUAN", nhan: "Cơ quan có việc riêng" },
          ]}
          nhomRieng={[
            { ma: "NHOM-A", nhan: "Mục việc riêng A" },
            { ma: "NHOM-B", nhan: "Mục việc riêng B" },
          ]}
          chonNhom={donVi.nhom}
          khoaNhom={{ "NHOM-A": "Mục này đã có kết quả trong báo cáo đã gửi, không bỏ được." }}
          khoaLoai="Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi loại."
          khoaBieu="Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được phần này. Cần đổi thì báo người hỗ trợ."
          bieu={donVi.bieu}
          cacBieu={[
            { ma: "CHUNG", nhan: "Số chung" },
            { ma: "CONG_AN", nhan: "Số riêng: Công an" },
          ]}
          onDoiTen={(ten) => setDonVi((d) => ({ ...d, ten }))}
          onDoiLoai={(loai) => setDonVi((d) => ({ ...d, loai }))}
          onDoiNhom={(ma, chon) => setDonVi((d) => ({ ...d, nhom: chon ? [...d.nhom, ma] : d.nhom.filter((x) => x !== ma) }))}
          onDoiBieu={(bieu) => setDonVi((d) => ({ ...d, bieu }))}
        />
        <KhoiAnhHuong
          dong={["Đơn vị sẽ có thêm 3 việc chung.", "Việc đã khai 2 việc sẽ thành không còn áp dụng."]}
          canhBao={["Đổi loại đơn vị: số của đơn vị ở mọi kỳ chuyển sang loại mới trong bảng tổng hợp."]}
        />
        <KhoiGoXacNhan maCan="Xã Mẫu 01" value={goXacNhan} onDoi={setGoXacNhan} nhanNut="Lưu đơn vị" onXacNhan={() => undefined} />
        <ThongBaoTuChoiDonVi />
      </section>

      <section className="khoi" aria-labelledby="dot6-nv-thu-gon">
        <h2 id="dot6-nv-thu-gon">Nhiệm vụ (khối thu gọn)</h2>
        <BangNhiemVu
          thuGon
          nhom={[{ ma: "CHUNG", ten: "Việc chung", viec: [{ ma: "CHUNG-01", noiDung: "a".repeat(130), thoiHan: "Mỗi quý", canNop: "Bản PDF" }, { ma: "CHUNG-02", noiDung: "Việc thường", thoiHan: "Mỗi năm" }] }]}
        />
      </section>
      {[12, 13, 16, 18, 24].map((n) => {
        const cot = Array.from({ length: n }, (_, i) => `S${String(i + 1).padStart(2, "0")}`);
        return (
          <section className="khoi" aria-labelledby={`dot6-cot-${n}`} key={n}>
            <h2 id={`dot6-cot-${n}`}>Bảng từng đơn vị, {n} ô</h2>
            <BangTungDonVi
              cot={cot}
              renderLienKet={(khoa, chu) => <a href="#so">{chu}</a>}
              dong={[
                { id: 1, ten: "Xã Mẫu 01", loai: "Xã, phường", o: cot.map((_, i) => ({ chu: i === 0 ? "1.234,5" : "0", muc: (i % 4) as 0 | 1 | 2 | 3, cao: false, khoa: `k:${i}` })), tinhTrang: "Đã xác nhận" },
                { id: 2, ten: "Phường Mẫu 02 với một tên đơn vị khá dài", loai: "Xã, phường", o: cot.map((_, i) => ({ chu: null, muc: 0 as const, cao: false })), tinhTrang: "Đã gửi, chờ xác nhận" },
                { id: 3, ten: "Cơ quan Mẫu B", loai: "Sở, ngành", o: [], tinhTrang: "Chưa nộp", khongSo: "Chưa nộp báo cáo" },
              ]}
              cong={cot.map((_, i) => ({ chu: i === 0 ? "10.570,5" : "2", khoa: `t:${i}` }))}
              ghiChuCong="Dòng cộng chỉ tính báo cáo đã xác nhận."
            />
          </section>
        );
      })}

      <section className="khoi" aria-labelledby="dot6-tam-khoa">
        <h2 id="dot6-tam-khoa">Biểu tạm khóa (chưa đọc được bản nháp)</h2>
        <div inert>
          <ThongBaoGioiHan cau="Chưa đọc được bản nháp. Biểu tạm khóa; thử lại sau ít phút." onThuLai={() => undefined} />
          <OChu nhan="Tên người nhập" value="Nguyễn Mẫu" onChange={() => undefined} />
          <OChon nhan="Kỳ" value="2027-Q2" onChange={() => undefined}>
            <option value="2027-Q2">Quý II/2027</option>
          </OChon>
          <HopChon nhan="Đồng ý gửi" checked onChange={() => undefined} />
          <div className="nhom-nut"><Nut bien="chinh">Lưu nháp</Nut><Nut>Hủy</Nut></div>
        </div>
      </section>

      <section className="khoi" aria-labelledby="dot6-sao-luu">
        <DaiCanhBaoSaoLuu soNgay={2} />
        <TinhTrangSaoLuu
          lanGanNhat="14/07/2027 lúc 01:00"
          canhBao={false}
          dangChay={false}
          onSaoLuuNgay={() => undefined}
          ban={[
            { gio: "14/07/2027 01:00", co: "12,4 MB", ketQua: "THANH_CONG" },
            { gio: "13/07/2027 01:00", co: "12,3 MB", ketQua: "THANH_CONG", pdfThieu: 2 },
          ]}
        />
      </section>

      <section className="khoi" aria-labelledby="dot6-huong-dan">
        <HuongDanTrang
          mucLuc={[
            { id: "buoc-1", nhan: "Bước 1: đăng nhập" },
            { id: "buoc-2", nhan: "Bước 2: nhập số liệu" },
          ]}
        >
          <h2 id="buoc-1">Bước 1: đăng nhập</h2>
          <p>Vào địa chỉ của đơn vị, nhập tên đăng nhập và mật khẩu được cấp.</p>
          <ol>
            <li>Mở trình duyệt.</li>
            <li>Nhập tên đăng nhập, rồi mật khẩu.</li>
          </ol>
          <h3>Nếu quên mật khẩu</h3>
          <p>
            <strong>Liên hệ người hỗ trợ</strong> để được cấp mật khẩu tạm.
          </p>
          <ul>
            <li>Không gửi mật khẩu qua thư điện tử.</li>
          </ul>
          <h2 id="buoc-2">Bước 2: nhập số liệu</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Ô</th>
                <th scope="col">Đơn vị tính</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>S01</td>
                <td>Hồ sơ</td>
              </tr>
            </tbody>
          </table>
        </HuongDanTrang>
      </section>

      <section className="khoi" aria-labelledby="dot6-khong-ap-dung">
        <h2 id="dot6-khong-ap-dung">Việc của đơn vị</h2>
        <DaiChiXemViec />
        <KhoiViecKhongConApDung
          dong={[{ id: "h1", ma: "CHUNG-07", ten: "Việc đã ẩn từ quý I", lyDo: "Ẩn từ 01/04/2027." }]}
        />
        <ThongBaoTuChoiDonVi />
        <ThongBao loai="dat" nhan="Đạt">
          Đã lưu.
        </ThongBao>
      </section>
    </>
  );
}

function DongRongMau() {
  return <p className="bang-rong">Không có việc nào trong nhóm này.</p>;
}
