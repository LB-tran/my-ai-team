// Ngày giả lập của bản thử (ARCHITECTURE.md mục 18.3.7): giờ nghiệp vụ lệch một khoảng cố định so với giờ thật, chỉ khi
// đang có dữ liệu mẫu. Thời hạn bảo mật dùng gioThat() nên không bị ảnh hưởng.
import type { CauHinhXacThuc } from '@/auth/context';
import type { Ngay } from '@/core/kieu';
import { homNay, ngayCua } from '@/core/ngay';
import { datLechDongHo, dauNgayVN, gioThat } from '@/core/thoi-gian';

export function taoDongHoService(cauHinh: Pick<CauHinhXacThuc, 'NGAY_GIA_LAP'>) {
  const ngayDat = cauHinh.NGAY_GIA_LAP ? dauNgayVN(cauHinh.NGAY_GIA_LAP) : null;
  let dangBat = false;

  function tat(): void {
    dangBat = false;
    datLechDongHo(0);
  }

  /** Bật hoặc tắt theo việc có dữ liệu mẫu hay không. Đang bật thì giữ nguyên độ lệch, để đồng hồ chạy liền mạch. */
  function dongBo(coDuLieuMau: boolean): void {
    if (ngayDat === null || dangBat === coDuLieuMau) return;
    if (!coDuLieuMau) {
      tat();
      return;
    }
    // Lệch tròn ngày: giờ trong ngày vẫn là giờ thật.
    datLechDongHo(ngayDat.getTime() - dauNgayVN(ngayCua(gioThat()))!.getTime());
    dangBat = true;
  }

  /** Riêng cho phần nạp dữ liệu mẫu: đưa giờ nghiệp vụ tới đúng một thời điểm. Xong phải gọi tat() rồi dongBo(). */
  function toiMoc(luc: Date): void {
    dangBat = false;
    datLechDongHo(luc.getTime() - gioThat().getTime());
  }

  return {
    dongBo,
    toiMoc,
    tat,
    /** Hôm nay theo đồng hồ giả lập; null khi đang chạy theo ngày thật. */
    ngayGiaLap: (): Ngay | null => (dangBat ? homNay() : null),
    /** Đã đặt NGAY_GIA_LAP mà không có hiệu lực. */
    biBoQua: (): boolean => ngayDat !== null && !dangBat,
  };
}
export type DongHoService = ReturnType<typeof taoDongHoService>;
