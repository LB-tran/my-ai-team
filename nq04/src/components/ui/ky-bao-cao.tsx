/* Kỳ báo cáo quý (ARCHITECTURE.md 18.3.1, 18.6, 18.6.1; GIAO-DIEN.md mục 20.14, 20.15).
   Trình bày thuần. Hộp thoại "Tạo kỳ quý", "Sửa hạn nộp", "Mở lại kỳ" dựng bằng HopXacNhan
   (bienXacNhan="chinh", children là các ô của hộp); người gọi kiểm lý do bắt buộc trước khi gửi.

   Props:
   - NhanKy: trang ("CHUA_MO" | "DANG_MO" | "DA_KHOA"). Chữ: "Chưa mở", "Đang mở", "Đã khóa".
   - BangKyDonVi: ky [KyDonVi], onMo(id). KyDonVi: id, ten ("Quý I/2027"), hanNop (dd/mm/yyyy), conNgay (số âm: đã quá),
     trangThaiKy (NhanKy), baoCao (TrangThaiBaoCao | null: null hiện "Chưa có báo cáo"), nopSauHan?.
     Hạn: "Hạn nộp 10/04/2027, còn N ngày" hoặc "Hạn nộp 10/04/2027, đã quá N ngày".
   - BangKyQuanTri: ky [KyQuanTri], onTaoKy?, onSuaHan(id), onMo(id), onKhoa(id), onMoLai(id).
     KyQuanTri: id, ten, hanNop, trangThai. Nút theo trạng thái: "Chưa mở" → "Mở kỳ"; "Đang mở" → "Sửa hạn nộp", "Khóa kỳ";
     "Đã khóa" → "Mở lại kỳ". Số liệu nền không có nút "Mở kỳ" (không tạo thêm kỳ). */

import type { TrangThaiBaoCao } from "../../core/kieu";
import { NhanTrangBaoCao } from "./nhan-viec";
import { NhanTrangThai } from "./nhan-trang-thai";
import type { LoaiNhan } from "./nhan-trang-thai";
import { Nut } from "./nut";
import { ghepLop } from "./ghep-lop";

export type TrangKy = "CHUA_MO" | "DANG_MO" | "DA_KHOA";

const NHAN_KY: Record<TrangKy, { loai: LoaiNhan; chu: string }> = {
  CHUA_MO: { loai: "chua", chu: "Chưa mở" },
  DANG_MO: { loai: "dang", chu: "Đang mở" },
  DA_KHOA: { loai: "chua", chu: "Đã khóa" },
};

export function NhanKy({ trang }: { trang: TrangKy }) {
  return <NhanTrangThai loai={NHAN_KY[trang].loai}>{NHAN_KY[trang].chu}</NhanTrangThai>;
}

export function chuHanNop(hanNop: string, conNgay: number): string {
  return conNgay >= 0
    ? `Hạn nộp ${hanNop}, còn ${conNgay} ngày`
    : `Hạn nộp ${hanNop}, đã quá ${-conNgay} ngày`;
}

export interface KyDonVi {
  id: number;
  ten: string;
  hanNop: string;
  conNgay: number;
  trangThaiKy: TrangKy;
  baoCao: TrangThaiBaoCao | null;
  nopSauHan?: boolean;
}

export interface BangKyDonViProps {
  ky: KyDonVi[];
  onMo: (id: number) => void;
}

export function BangKyDonVi({ ky, onMo }: BangKyDonViProps) {
  if (ky.length === 0) return <p className="bang-rong">Chưa có kỳ báo cáo quý nào.</p>;
  return (
    <ul className="ky-bc">
      {ky.map((k) => (
        <li className="ky-bc__dong" key={k.id}>
          <div className="ky-bc__noi-dung">
            <p className="ky-bc__ten">{k.ten}</p>
            <p className="ky-bc__han">{chuHanNop(k.hanNop, k.conNgay)}</p>
            <div className="ky-bc__nhan">
              <NhanKy trang={k.trangThaiKy} />
              {k.baoCao ? (
                <NhanTrangBaoCao trang={k.baoCao} />
              ) : (
                <NhanTrangThai loai="chua">Chưa có báo cáo</NhanTrangThai>
              )}
              {k.nopSauHan && <NhanTrangThai loai="qua">Nộp sau hạn</NhanTrangThai>}
            </div>
          </div>
          <Nut onClick={() => onMo(k.id)}>Mở báo cáo</Nut>
        </li>
      ))}
    </ul>
  );
}

export interface KyQuanTri {
  id: number;
  ten: string;
  hanNop: string;
  trangThai: TrangKy;
  /* Đợt 6 lượt 3: kỳ số liệu nền (không phải quý). Không có thì nhận biết theo tên "Số liệu nền…". */
  laNen?: boolean;
}

export interface BangKyQuanTriProps {
  ky: KyQuanTri[];
  onTaoKy?: () => void;
  onSuaHan: (id: number) => void;
  onMo: (id: number) => void;
  onKhoa: (id: number) => void;
  onMoLai: (id: number) => void;
}

export function BangKyQuanTri({ ky, onTaoKy, onSuaHan, onMo, onKhoa, onMoLai }: BangKyQuanTriProps) {
  return (
    <div className="ky-qt">
      {onTaoKy && (
        <div className="ky-qt__thanh">
          <Nut bien="chinh" onClick={onTaoKy}>
            Tạo kỳ quý
          </Nut>
        </div>
      )}
      {ky.length === 0 ? (
        <p className="bang-rong">Chưa có kỳ báo cáo quý nào.</p>
      ) : (
        <ul className="ky-qt__ds">
          {ky.map((k) => {
            const laNen = k.laNen ?? /^số liệu nền/i.test(k.ten);
            return (
              <li className={ghepLop("ky-qt__dong", laNen && "ky-qt__dong--nen")} key={k.id}>
                <div className="ky-qt__noi-dung">
                  {laNen && <p className="ky-qt__loai">Số liệu nền</p>}
                  <p className="ky-qt__ten">{k.ten}</p>
                  <p className="ky-qt__han">Hạn nộp {k.hanNop}</p>
                  <NhanKy trang={k.trangThai} />
                </div>
                <div className="ky-qt__nut">
                  {k.trangThai === "CHUA_MO" && (
                    <Nut onClick={() => onMo(k.id)} aria-label={`Mở kỳ ${k.ten}`}>
                      Mở kỳ
                    </Nut>
                  )}
                  {k.trangThai === "DANG_MO" && (
                    <>
                      <Nut onClick={() => onSuaHan(k.id)} aria-label={`Sửa hạn nộp kỳ ${k.ten}`}>
                        Sửa hạn nộp
                      </Nut>
                      <Nut bien="nguy" onClick={() => onKhoa(k.id)} aria-label={`Khóa kỳ ${k.ten}`}>
                        Khóa kỳ
                      </Nut>
                    </>
                  )}
                  {k.trangThai === "DA_KHOA" && (
                    <Nut onClick={() => onMoLai(k.id)} aria-label={`Mở lại kỳ ${k.ten}`}>
                      Mở lại kỳ
                    </Nut>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
