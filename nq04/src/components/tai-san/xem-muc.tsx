/* Nội dung một mục ở dạng chỉ xem (đơn vị: mục đã bỏ, đã gộp; người của Ban: mọi mục). */
import { KhoiThongTin, NhanTinhTrangTaiSan } from '@/components/ui';
import { gioNgay } from '@/components/viec/hien-viec';
import type { TaiSanChiTiet } from '@/core/kieu';
import { TEN_LOAI_TAI_SAN, TEN_PHUONG_AN } from '@/core/nhan';
import { ngayHoacTrong, tenDiaBan } from './chung';

export const chuPhuongAn = (m: TaiSanChiTiet): string =>
  m.phuongAn === 'KHAC' && m.phuongAnKhac ? `${TEN_PHUONG_AN.KHAC}: ${m.phuongAnKhac}` : TEN_PHUONG_AN[m.phuongAn];

/** `coDauTrang`: trang đã ghi nhãn tình trạng và loại ngay dưới tiêu đề thì không lặp lại. */
export function XemMuc({ m, coDauTrang = false }: { m: TaiSanChiTiet; coDauTrang?: boolean }) {
  return (
    <>
      {!coDauTrang && (
        <p className="dong-ts__nhan">
          <NhanTinhTrangTaiSan tinhTrang={m.tinhTrang} quaHan={m.quaHanXuLy} daGop={m.daGop} daBo={m.daBo} />
        </p>
      )}
      <KhoiThongTin
        dong={[
          { nhan: 'Mã', giaTri: m.ma },
          ...(coDauTrang ? [] : [{ nhan: 'Loại', giaTri: TEN_LOAI_TAI_SAN[m.loai] }]),
          { nhan: 'Tên', giaTri: m.ten },
          { nhan: 'Địa bàn (xã, phường)', giaTri: tenDiaBan(m).join('; ') },
          { nhan: 'Đơn vị phải xử lý', giaTri: m.donVi.ten },
          { nhan: 'Hiện trạng, nguyên nhân', giaTri: m.hienTrang },
          { nhan: 'Phương án xử lý', giaTri: chuPhuongAn(m) },
          { nhan: 'Hạn xử lý xong', giaTri: ngayHoacTrong(m.hanXuLy) || 'Chưa có hạn xử lý' },
          { nhan: 'Ngày xử lý xong', giaTri: ngayHoacTrong(m.ngayXuLyXong) || 'Chưa xử lý xong' },
          ...(m.lyDoBo ? [{ nhan: 'Lý do bỏ', giaTri: `${m.boLuc ? `${gioNgay(m.boLuc)}. ` : ''}${m.lyDoBo}` }] : []),
        ]}
      />
    </>
  );
}
