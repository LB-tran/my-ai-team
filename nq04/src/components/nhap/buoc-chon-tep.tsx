/* Bước 1: chọn tệp Excel, kiểm đuôi và kích thước, gửi tệp thô để xem trước. */
import { useState } from 'react';
import { api, thongDiepLoi } from '@app/lib/api-client';
import { BaoLoi } from '@/components/chung/bao-loi';
import { LoiNhacMat, Nut, NutChonTep, ThongBao } from '@/components/ui';
import type { XemTruoc } from '@/core/kieu';
import { useGui } from '@/hooks/use-gui';
import { loiTep, maHoaTenTep } from './ten-tep';

const KIEU_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function BuocChonTep({ onXong }: { onXong: (x: XemTruoc) => void }) {
  const [tep, setTep] = useState<File | null>(null);
  const { dangGui, loi, chay, xoaLoi } = useGui();
  const loiChon = tep ? loiTep(tep) : null;

  function gui() {
    if (!tep || loiChon) return;
    void chay(async () => {
      onXong(
        await api.guiTep<XemTruoc>('/quan-tri/nhap-danh-sach/xem-truoc', tep, {
          'Content-Type': KIEU_XLSX,
          'X-Ten-Tep': maHoaTenTep(tep.name),
        }),
      );
    });
  }

  return (
    <section className="khoi" aria-labelledby="chon-tep">
      <h2 id="chon-tep">Chọn tệp Excel</h2>
      <p>Hệ thống đọc sáu cột theo đúng tên ở dòng đầu:</p>
      <p>
        <strong>
          Tên đơn vị · Loại đơn vị · Tên đăng nhập · Mục việc riêng · Biểu số riêng · Cấp tài khoản
        </strong>
      </p>
      <p>Không ghi mật khẩu vào file này.</p>
      <NutChonTep
        nhan="Tệp danh sách đơn vị"
        nhanNut="Chọn tệp Excel"
        accept={`.xlsx,${KIEU_XLSX}`}
        goiY="Tệp .xlsx, không quá 2 MB."
        loi={loiChon ?? undefined}
        onChange={(e) => {
          xoaLoi();
          setTep(e.target.files?.[0] ?? null);
        }}
      />
      <LoiNhacMat />
      <BaoLoi loi={loi} />
      <Nut
        bien="chinh"
        onClick={gui}
        disabled={!tep || loiChon !== null}
        dangXuLy={dangGui}
      >
        {dangGui ? 'Đang đọc tệp...' : 'Xem trước'}
      </Nut>
    </section>
  );
}
