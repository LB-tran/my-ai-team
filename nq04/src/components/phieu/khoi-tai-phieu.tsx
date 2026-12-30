/* Tải danh sách giao tài khoản: chỉ một lần (ARCHITECTURE.md mục 6.6).
   Token chỉ được truyền qua props từ trạng thái của trang; không lưu ở đâu khác. */
import { useState } from 'react';
import { api, ApiError, thongDiepLoi } from '@app/lib/api-client';
import { BaoLoi } from '@/components/chung/bao-loi';
import { Nut, ThongBao } from '@/components/ui';
import { useGui } from '@/hooks/use-gui';

export function KhoiTaiPhieu({ token, onKetThuc }: { token: string; onKetThuc: () => void }) {
  const { dangGui, loi, chay } = useGui();
  const [daTai, setDaTai] = useState(false);
  const khongCon = loi instanceof ApiError && loi.code === 'GONE';

  function tai() {
    void chay(async () => {
      try {
        await api.taiTep(`/quan-tri/phieu-giao/${encodeURIComponent(token)}/tai`, 'phieu-giao-tai-khoan.docx');
      } catch (e) {
        if (e instanceof ApiError && e.code === 'GONE') onKetThuc();
        throw e;
      }
      setDaTai(true);
      onKetThuc();
    });
  }

  return (
    <>
      <div className="nhom-nut">
        <Nut bien="chinh" onClick={tai} dangXuLy={dangGui} disabled={daTai || khongCon}>
          {dangGui ? 'Đang tải...' : daTai ? 'Đã tải danh sách' : 'Tải danh sách giao tài khoản'}
        </Nut>
        <p>Chỉ tải được một lần. Mật khẩu tạm không hiện lại.</p>
      </div>
      {daTai && <ThongBao loai="dat">Đã tải. Cất tệp ở nơi an toàn và giao đúng người.</ThongBao>}
      <BaoLoi loi={loi} />
    </>
  );
}
