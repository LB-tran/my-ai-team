/* Khối thông báo (GIAO-DIEN.md mục 8.7, 12). Ba mức có chữ và ký hiệu riêng, cộng mức lưu ý.
   Lỗi có role="alert"; các mức khác có role="status".

   Props:
   - loai: "dat" | "loi" | "canh" | "luu-y". Nhãn mặc định: "Đạt", "Lỗi", "Cảnh báo", "Lưu ý".
   - nhan (tùy chọn): đổi nhãn, ví dụ "Vẫn gửi được" đi kèm cảnh báo.
   - id: gắn với aria-describedby của ô liên quan.
   - children: câu nói rõ sai ở đâu.

   Ví dụ: <ThongBao loai="loi" id="err-S05">S05 (3 người) lớn hơn S03 (2 người).</ThongBao>

   LoiNhacMat: lời nhắc bắt buộc mục 12 của đặc tả, chép nguyên văn; đặt cạnh nút tải tệp,
   ô viết kết quả, ô khó khăn, lý do chậm, lý do không phát sinh, ý kiến trả lại, lý do hủy xác nhận.
   Props: gon? (true: khoảng cách hẹp, dùng ngay dưới ô viết trong khối hẹp). Ví dụ: <LoiNhacMat gon /> */

import type { ReactNode } from "react";

export type LoaiThongBao = "dat" | "loi" | "canh" | "luu-y";

const NHAN_MAC_DINH: Record<LoaiThongBao, string> = {
  dat: "Đạt",
  loi: "Lỗi",
  canh: "Cảnh báo",
  "luu-y": "Lưu ý",
};

export interface ThongBaoProps {
  loai: LoaiThongBao;
  nhan?: string;
  id?: string;
  children: ReactNode;
}

export function ThongBao({ loai, nhan, id, children }: ThongBaoProps) {
  return (
    <div id={id} className={`thong-bao thong-bao--${loai}`} role={loai === "loi" ? "alert" : "status"}>
      <span className="thong-bao__dau">
        <span className="thong-bao__nhan">{nhan ?? NHAN_MAC_DINH[loai]}</span>
      </span>
      <span className="thong-bao__noi-dung">{children}</span>
    </div>
  );
}

export const CAU_NHAC_MAT =
  "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo.";

export interface LoiNhacMatProps {
  gon?: boolean;
}

/* gon: cùng chữ, khoảng cách hẹp để đặt ngay dưới ô viết trong khối hẹp (INFO-28). */
export function LoiNhacMat({ gon = false }: LoiNhacMatProps) {
  return <p className={gon ? "loi-nhac-mat loi-nhac-mat--gon" : "loi-nhac-mat"}>{CAU_NHAC_MAT}</p>;
}
