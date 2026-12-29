/* Dải "Số liệu minh họa" (GIAO-DIEN.md mục 6, điểm 6; mục 14 của đặc tả).
   Chỉ hiện khi hệ thống còn dữ liệu mẫu. Khung trang và khung đăng nhập tự gọi khi có prop coDuLieuMau.

   Ví dụ: <DaiMinhHoa /> */

export interface DaiMinhHoaProps {
  /* Ngày giả lập đã định dạng dd/mm/yyyy (ARCHITECTURE.md 18.3.7; 18.15 điểm 8). */
  ngayGiaLap?: string;
}

export function DaiMinhHoa({ ngayGiaLap }: DaiMinhHoaProps) {
  return (
    <p className="dai-minh-hoa" role="note">
      <strong>Số liệu minh họa.</strong>
      {ngayGiaLap ? ` Ngày giả lập: ${ngayGiaLap}.` : ""} Đây là dữ liệu mẫu của bản dùng thử, không phải số liệu thật.
    </p>
  );
}

/* Ô huy hiệu chờ Ban cung cấp (GIAO-DIEN.md mục 6.1). Không vẽ huy hiệu nào. */
export function HuyHieu() {
  return <div className="hieu">Chỗ đặt huy hiệu (chờ Ban cung cấp)</div>;
}
