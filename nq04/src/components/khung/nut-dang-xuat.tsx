/* Nút "Đăng xuất": hỏi lại khi còn mật khẩu tạm chưa ghi lại hoặc danh sách chưa tải. */
import { useState } from 'react';
import { thongDiepLoi } from '@app/lib/api-client';
import { usePhien } from '@app/lib/phien';
import { BaoLoi } from '@/components/chung/bao-loi';
import { HopXacNhan, Nut, ThongBao } from '@/components/ui';
import { useGui } from '@/hooks/use-gui';

export function NutDangXuat({ kieu = 'khoi-nguoi' }: { kieu?: 'khoi-nguoi' | 'nut' }) {
  const { dangXuat, viecDoDang } = usePhien();
  const { dangGui, loi, chay } = useGui();
  const [hoi, setHoi] = useState(false);

  function bam() {
    if (viecDoDang()) setHoi(true);
    else void chay(() => dangXuat());
  }

  const chu = dangGui ? 'Đang đăng xuất...' : 'Đăng xuất';
  return (
    <>
      {kieu === 'nut' ? (
        <Nut onClick={bam} dangXuLy={dangGui}>
          {chu}
        </Nut>
      ) : (
        <button type="button" className="nguoi__nut" onClick={bam} disabled={dangGui}>
          {chu}
        </button>
      )}
      <BaoLoi loi={loi} truoc="Chưa đăng xuất được. " />
      <HopXacNhan
        mo={hoi}
        tieu="Đăng xuất khi chưa ghi lại mật khẩu?"
        nhanNutNguyHiem="Đăng xuất"
        onHuy={() => setHoi(false)}
        onXacNhan={() => {
          setHoi(false);
          void chay(() => dangXuat());
        }}
      >
        Còn mật khẩu tạm chưa ghi lại hoặc danh sách giao tài khoản chưa tải. Đăng xuất bây giờ thì mất, phải đặt
        lại mật khẩu cho các tài khoản đó.
      </HopXacNhan>
    </>
  );
}
