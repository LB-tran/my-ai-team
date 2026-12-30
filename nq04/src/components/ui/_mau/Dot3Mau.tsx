/* Phần mẫu của đợt 3 (ARCHITECTURE.md mục 18; GIAO-DIEN.md mục 20.14 đến 20.16). Dữ liệu giả, tên "Xã Mẫu 01".
   Không nằm trong bản dựng chính. */

import { useState } from "react";
import {
  BangKyDonVi,
  BangKyQuanTri,
  DaiGuiDinh,
  DongBaoCaoChoXacNhan,
  DongHuyXacNhan,
  KhoiBaoCao,
  KhoiBaoCaoChiXem,
  KhoiKetQuaViec,
  KhoiSoTuTinh,
  KhoiTepBaoCao,
  KiemTraGui,
  Nut,
  OChu,
  OSoBaoCao,
  OVietMuc12,
  ONgay,
} from "../index";

export function Dot3Mau() {
  const [giaTri, setGiaTri] = useState("1.250,5");
  const [chuaCo, setChuaCo] = useState(false);
  const [lyDo, setLyDo] = useState("");
  const [khoKhan, setKhoKhan] = useState("");
  const [viec, setViec] = useState(["Đã tổ chức 4 buổi học tập.", ""]);
  const [tep, setTep] = useState<string | null>("bao-cao-mau.pdf");
  const [dangTai, setDangTai] = useState(false);
  const [soBc, setSoBc] = useState("31-BC/ĐU");

  return (
    <>
      <section className="khoi" aria-labelledby="dot3-chon-ky">
        <h2 id="dot3-chon-ky">Báo cáo quý</h2>
        <BangKyDonVi
          ky={[
            { id: 1, ten: "Quý II/2027", hanNop: "10/07/2027", conNgay: 4, trangThaiKy: "DANG_MO", baoCao: "NHAP" },
            { id: 2, ten: "Quý I/2027", hanNop: "10/04/2027", conNgay: -80, trangThaiKy: "DA_KHOA", baoCao: "DA_XAC_NHAN" },
          ]}
          onMo={() => undefined}
        />
      </section>

      <section className="khoi" aria-labelledby="dot3-so">
        <h2 id="dot3-so">Số liệu trong quý</h2>
        <OSoBaoCao
          id="so-s01"
          ma="S01"
          ten="Số tiền còn phải thu hồi"
          donViTinh="Triệu đồng"
          canCu="Ý 6"
          aiBao="Đơn vị"
          kieu="TIEN"
          giaTri={giaTri}
          onDoiGiaTri={setGiaTri}
          chuaCoSoLieu={chuaCo}
          onDoiChuaCoSoLieu={setChuaCo}
          lyDoTrong={lyDo}
          onDoiLyDoTrong={setLyDo}
          quyTruoc="1.200,0"
        />
        <OSoBaoCao
          id="so-s05"
          ma="S05"
          ten="Số người bị xử lý kỷ luật"
          donViTinh="Người"
          canCu="Ý 7"
          kieu="DEM"
          giaTri="0"
          onDoiGiaTri={() => undefined}
          chuaCoSoLieu={false}
          onDoiChuaCoSoLieu={() => undefined}
          lyDoTrong=""
          onDoiLyDoTrong={() => undefined}
          quyTruoc={null}
          canh="Số cao bất thường so với đơn vị cùng loại."
        />
      </section>

      <KhoiSoTuTinh
        muc={[
          { ten: "Còn phải thu hồi đầu quý", giaTri: "1.200,0" },
          { ten: "Còn phải thu hồi cuối quý", giaTri: "1.250,5", tamTinhVi: chuaCo ? ["S07"] : [] },
          { ten: "Tỷ lệ thu hồi", tyLe: "0,0%" },
          { ten: "Đơn tồn đầu quý", chuaTinhDuocVi: "Chưa có số đơn tồn của quý trước để tính." },
          { ten: "Đơn tồn cuối quý", giaTri: "3" },
          { ten: "Tỷ lệ giải quyết đơn", khongPhatSinh: true },
        ]}
      />

      <KhoiKetQuaViec
        viec={[
          { ma: "CHUNG-01", ten: "Quán triệt, xây dựng kế hoạch thực hiện", noiDung: viec[0] ?? "", onDoi: (v) => setViec([v, viec[1] ?? ""]) },
          { ma: "CHUNG-03", ten: "Sửa đổi quy chế, quy định, định mức", noiDung: viec[1] ?? "", onDoi: (v) => setViec([viec[0] ?? "", v]) },
        ]}
      />

      <section className="khoi" aria-labelledby="dot3-kho-khan">
        <h2 id="dot3-kho-khan">Khó khăn, vướng mắc</h2>
        <OVietMuc12 nhan="Khó khăn, vướng mắc" value={khoKhan} onChange={(e) => setKhoKhan(e.target.value)} toiDa={1000} />
        <OVietMuc12 nhan="Đề xuất, kiến nghị" value="" onChange={() => undefined} toiDa={1000} />
      </section>

      <KhoiBaoCao id="dot3-so-bc" tieu="Số báo cáo và ngày ký">
        <OChu nhan="Số báo cáo" goiY="Ghi đủ ký hiệu, ví dụ: 31-BC/ĐU." value={soBc} onChange={(e) => setSoBc(e.target.value)} />
        <ONgay nhan="Ngày ký" value="08/07/2027" onChange={() => undefined} />
      </KhoiBaoCao>

      <KhoiBaoCao id="dot3-nguoi-lap" tieu="Người lập">
        <OChu nhan="Họ tên người lập" value="Nguyễn Văn Mẫu" onChange={() => undefined} />
        <OChu nhan="Số điện thoại" value="0900 000 000" onChange={() => undefined} />
      </KhoiBaoCao>

      <KhoiBaoCao id="dot3-tep" tieu="Tệp báo cáo đã ký số">
        <KhoiTepBaoCao
          idTep="tep-bao-cao-mau"
          tenTep={tep}
          dungLuong="1,8 MB"
          dangTaiLen={dangTai}
          tienTrinh={40}
          onChon={() => setTep("bao-cao-moi.pdf")}
          onHuy={() => setDangTai(false)}
          onTaiVe={() => undefined}
          onXoa={() => setTep(null)}
        />
      </KhoiBaoCao>

      <KiemTraGui
        loi={[{ noiDung: "S05 (3 người) lớn hơn S03 (2 người).", lien: { nhan: "Đi tới S05", href: "#so-s05" } }]}
        canh={[{ noiDung: "S05 cao bất thường so với đơn vị cùng loại.", lien: { nhan: "Đi tới S05", href: "#so-s05" } }]}
        dat={[{ noiDung: "Có tệp báo cáo ký số." }]}
        chuaGui={[{ noiDung: "Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận." }]}
        coNoiDungChuaLuu
      />
      <DaiGuiDinh
        tomTat={<>1 lỗi · 1 cảnh báo</>}
        nutLuu={<Nut>Lưu nháp</Nut>}
        nutGui={<Nut bien="chinh" khoa lyDoKhoa="Còn 1 lỗi phải sửa">Gửi Phòng 2 xác nhận</Nut>}
      />

      <section className="khoi" aria-labelledby="dot3-quan-tri">
        <h2 id="dot3-quan-tri">Kỳ báo cáo (Quản trị)</h2>
        <BangKyQuanTri
          ky={[
            { id: 1, ten: "Quý II/2027", hanNop: "10/07/2027", trangThai: "DANG_MO" },
            { id: 2, ten: "Quý III/2027", hanNop: "10/10/2027", trangThai: "CHUA_MO" },
            { id: 3, ten: "Quý I/2027", hanNop: "10/04/2027", trangThai: "DA_KHOA" },
            { id: 4, ten: "Số liệu nền đến 31/12/2026", hanNop: "10/01/2027", trangThai: "DANG_MO" },
          ]}
          onTaoKy={() => undefined}
          onSuaHan={() => undefined}
          onMo={() => undefined}
          onKhoa={() => undefined}
          onMoLai={() => undefined}
        />
      </section>

      <section className="khoi" aria-labelledby="dot3-chi-xem">
        <h2 id="dot3-chi-xem">Báo cáo chỉ xem</h2>
        <KhoiBaoCaoChiXem
          trangThai="DA_GUI"
          soBaoCao="31-BC/ĐU"
          ngayKy="08/07/2027"
          nguoiLapHoTen="Nguyễn Văn Mẫu"
          nguoiLapSdt="0900 000 000"
          khoKhan={"Thiếu cán bộ phụ trách.\nCần thêm thời gian tập huấn."}
          deXuat="Đề nghị hỗ trợ tập huấn."
          tenTep="bao-cao-mau.pdf"
          dungLuong="1,8 MB"
          guiLuc="09:15 08/07/2027"
          huyXacNhan={{ lyDo: "Thiếu minh chứng S05.", ngay: "09/07/2027" }}
        />
        <DongHuyXacNhan ngay="09/07/2027" lyDo="Thiếu minh chứng S05." />
        <ul className="ky-bc">
          <DongBaoCaoChoXacNhan
            donVi="Xã Mẫu 01"
            loaiDonVi="Xã, phường"
            soBaoCao="31-BC/ĐU"
            ngayKy="08/07/2027"
            guiLuc="09:15 08/07/2027"
            dauHieu={["W1", "NOP_SAU_HAN"]}
            coKhoKhan
            coDeXuat={false}
            onMo={() => undefined}
          />
        </ul>
      </section>
    </>
  );
}
