/* Báo cáo quý ở hàng chờ của Thẩm định và khung chi tiết chỉ xem (ARCHITECTURE.md 18.5, 18.6, 18.6.1;
   GIAO-DIEN.md mục 20.16). Trình bày thuần; nút xác nhận, trả lại, hủy xác nhận do người gọi nối vào.

   Props:
   - DauHieuBaoCao: dauHieu [DauHieuBaoCaoMa] ("W1" | "W2" | "W4" | "NOP_SAU_HAN"). Chữ theo 18.6.1; cảnh báo kiểu canh,
     "Nộp sau hạn" kiểu qua.
   - DongBaoCaoChoXacNhan: donVi, loaiDonVi, soBaoCao (chuỗi hoặc null), ngayKy (dd/mm/yyyy hoặc null), guiLuc,
     dauHieu, coKhoKhan, coDeXuat, onMo(), nhanNut? (mặc định "Mở chi tiết").
   - KhoiBaoCaoChiXem: trangThai (TrangThaiBaoCao, hoặc null nếu chỉ hiện chữ), soBaoCao, ngayKy, nguoiLapHoTen,
     nguoiLapSdt?, khoKhan?, deXuat?, tenTep?, dungLuong?, guiLuc?, xacNhanLuc?, yKienTraLai?, huyXacNhan? {lyDo, ngay},
     dauHieu?, onTaiVe?. Hiện cả khó khăn và đề xuất (chữ người dùng viết, không định dạng).
     Thẩm định, Lãnh đạo, Hồ sơ đơn vị dùng chung khung này; nút xác nhận, trả lại, hủy xác nhận do người gọi thêm bên dưới. */

import type { ReactNode } from "react";
import { NhanTrangBaoCao } from "./nhan-viec";
import type { TrangThaiBaoCao } from "../../core/kieu";
import { NhanTrangThai } from "./nhan-trang-thai";
import type { LoaiNhan } from "./nhan-trang-thai";
import { Nut } from "./nut";
import { DongHuyXacNhan } from "./bao-cao-quy";
import { ThongBao } from "./thong-bao";

export type DauHieuBaoCaoMa = "W1" | "W2" | "W4" | "NOP_SAU_HAN";

const NHAN_DAU_HIEU: Record<DauHieuBaoCaoMa, { loai: LoaiNhan; chu: string }> = {
  W1: { loai: "canh", chu: "Số cao bất thường" },
  W2: { loai: "canh", chu: "Tăng, giảm mạnh so với quý trước" },
  W4: { loai: "canh", chu: "Ký trước ngày cuối quý" },
  NOP_SAU_HAN: { loai: "qua", chu: "Nộp sau hạn" },
};

export function DauHieuBaoCao({ dauHieu }: { dauHieu: DauHieuBaoCaoMa[] }) {
  if (dauHieu.length === 0) return null;
  return (
    <span className="dau-hieu-bc">
      {dauHieu.map((m) => (
        <NhanTrangThai key={m} loai={NHAN_DAU_HIEU[m].loai}>
          {NHAN_DAU_HIEU[m].chu}
        </NhanTrangThai>
      ))}
    </span>
  );
}

export interface DongBaoCaoChoXacNhanProps {
  donVi: string;
  loaiDonVi: string;
  soBaoCao: string | null;
  ngayKy: string | null;
  guiLuc: string | null;
  dauHieu: DauHieuBaoCaoMa[];
  coKhoKhan: boolean;
  coDeXuat: boolean;
  onMo: () => void;
  nhanNut?: string;
}

export function DongBaoCaoChoXacNhan(p: DongBaoCaoChoXacNhanProps) {
  return (
    <li className="dong-bc-cho">
      <div className="dong-bc-cho__thong-tin">
        <p>
          <strong>{p.donVi}</strong> <span className="dong-bc-cho__loai">· {p.loaiDonVi}</span>
        </p>
        <p>
          Số báo cáo: {p.soBaoCao ?? "chưa ghi"} · Ngày ký: {p.ngayKy ?? "chưa ghi"}
        </p>
        {p.guiLuc && <p className="truong__goi-y">Gửi lúc {p.guiLuc}</p>}
        <div className="dong-bc-cho__dau-hieu">
          <DauHieuBaoCao dauHieu={p.dauHieu} />
          {p.coKhoKhan && <NhanTrangThai loai="chua">Có khó khăn, vướng mắc</NhanTrangThai>}
          {p.coDeXuat && <NhanTrangThai loai="chua">Có đề xuất, kiến nghị</NhanTrangThai>}
        </div>
      </div>
      <Nut onClick={p.onMo}>{p.nhanNut ?? "Mở chi tiết"}</Nut>
    </li>
  );
}

export interface KhoiBaoCaoChiXemProps {
  trangThai: TrangThaiBaoCao;
  soBaoCao: string | null;
  ngayKy: string | null;
  nguoiLapHoTen: string | null;
  nguoiLapSdt?: string | null;
  khoKhan?: string | null;
  deXuat?: string | null;
  tenTep?: string | null;
  dungLuong?: string | null;
  guiLuc?: string | null;
  xacNhanLuc?: string | null;
  /* Ý kiến Phòng 2 đã trả lại (hiện thành khối "Ý kiến đã trả lại", cùng kiểu với khối ý kiến trả lại của việc). */
  yKienTraLai?: string | null;
  yKienTraLaiNgay?: string | null;
  huyXacNhan?: { lyDo: string; ngay: string } | null;
  dauHieu?: DauHieuBaoCaoMa[];
  onTaiVe?: () => void;
  children?: ReactNode;
}

export function KhoiBaoCaoChiXem(p: KhoiBaoCaoChiXemProps) {
  return (
    <section className="khoi bao-cao-chi-xem" aria-labelledby="bao-cao-chi-xem-tieu">
      <h2 id="bao-cao-chi-xem-tieu">Báo cáo quý</h2>
      <div className="bao-cao-chi-xem__nhan">
        <NhanTrangBaoCao trang={p.trangThai} />
        {p.dauHieu && <DauHieuBaoCao dauHieu={p.dauHieu} />}
      </div>
      {p.guiLuc && <p className="truong__goi-y">Gửi lúc {p.guiLuc}</p>}
      <dl className="bao-cao-chi-xem__ds">
        <div>
          <dt>Số báo cáo</dt>
          <dd>{p.soBaoCao ?? "chưa ghi"}</dd>
        </div>
        <div>
          <dt>Ngày ký</dt>
          <dd>{p.ngayKy ?? "chưa ghi"}</dd>
        </div>
        <div>
          <dt>Người lập</dt>
          <dd>
            {p.nguoiLapHoTen ?? "chưa ghi"}
            {p.nguoiLapSdt ? ` · ${p.nguoiLapSdt}` : ""}
          </dd>
        </div>
        <div>
          <dt>Tệp đã ký số</dt>
          <dd>
            {p.tenTep ? (
              <>
                <span className="ten-tep">{p.tenTep}</span>
                {p.dungLuong ? ` · ${p.dungLuong}` : ""}
                {p.onTaiVe && (
                  <div className="bao-cao-chi-xem__tai">
                    <Nut onClick={p.onTaiVe}>Tải tệp về</Nut>
                  </div>
                )}
              </>
            ) : (
              "chưa có tệp"
            )}
          </dd>
        </div>
      </dl>
      {p.khoKhan && (
        <>
          <h3>Khó khăn, vướng mắc</h3>
          <p className="bao-cao-chi-xem__chu">{p.khoKhan}</p>
        </>
      )}
      {p.deXuat && (
        <>
          <h3>Đề xuất, kiến nghị</h3>
          <p className="bao-cao-chi-xem__chu">{p.deXuat}</p>
        </>
      )}
      {p.yKienTraLai && (
        <ThongBao loai="loi" nhan="Ý kiến đã trả lại">
          {p.yKienTraLaiNgay ? `Ngày ${p.yKienTraLaiNgay}. ` : ""}
          {p.yKienTraLai}
        </ThongBao>
      )}
      {p.huyXacNhan && <DongHuyXacNhan ngay={p.huyXacNhan.ngay} lyDo={p.huyXacNhan.lyDo} />}
      {p.children}
    </section>
  );
}
