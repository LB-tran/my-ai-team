/* Hỏi lại khi rời trang mà còn thứ chỉ có một lần: danh sách giao tài khoản chưa tải, mật khẩu tạm chưa ghi lại. */
import type { Blocker } from 'react-router';
import { HopXacNhan } from '@/components/ui';

export function HopRoiTrang({
  chan,
  coDanhSach = true,
  coMatKhau = false,
}: {
  chan: Blocker;
  coDanhSach?: boolean;
  coMatKhau?: boolean;
}) {
  return (
    <HopXacNhan
      mo={chan.state === 'blocked'}
      tieu={coMatKhau ? 'Rời trang khi chưa ghi lại mật khẩu tạm?' : 'Rời trang khi chưa tải danh sách?'}
      nhanNutNguyHiem="Rời trang"
      onHuy={() => chan.reset?.()}
      onXacNhan={() => chan.proceed?.()}
    >
      {coMatKhau && 'Mật khẩu tạm chỉ hiện một lần. Rời trang là mất và phải đặt lại mật khẩu. '}
      {coDanhSach &&
        'Danh sách giao tài khoản chưa được tải. Rời trang thì không tải lại được, phải đặt lại mật khẩu cho các tài khoản đó. '}
      Bấm "Hủy" để ở lại.
    </HopXacNhan>
  );
}
