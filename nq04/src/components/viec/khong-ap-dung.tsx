/* "Việc không còn áp dụng" (ARCHITECTURE.md mục 21.3): khối thu gọn, chỉ đọc. */
import { useState } from 'react';
import { Link } from 'react-router';
import { KhoiViecKhongConApDung, Nut } from '@/components/ui';
import type { ViecHienThi } from '@/core/kieu';
import { TEN_TINH_TRANG_VIEC } from '@/core/nhan';
import { ViecCuaBan } from './ban-viec';

function dong(v: ViecHienThi) {
  return {
    id: String(v.nhiemVu.id),
    ma: v.nhiemVu.ma,
    ten: v.nhiemVu.tenRutGon ?? v.nhiemVu.noiDung,
    lyDo: `Đã khai: ${TEN_TINH_TRANG_VIEC[v.tinhTrang]}.`,
  };
}

export function KhongConApDungCuaDonVi({ ds }: { ds: ViecHienThi[] }) {
  return (
    <KhoiViecKhongConApDung
      dong={ds.map((v) => ({
        ...dong(v),
        xem: (
          <Link className="lien-ket-dong" to={`/viec-cua-don-vi/${v.nhiemVu.id}`}>
            Xem {v.nhiemVu.ma}
          </Link>
        ),
      }))}
    />
  );
}

export function KhongConApDungCuaBan({ donViId, ds }: { donViId: number; ds: ViecHienThi[] }) {
  const [chon, setChon] = useState<number | null>(null);
  return (
    <>
      <KhoiViecKhongConApDung
        dong={ds.map((v) => ({
          ...dong(v),
          xem: <Nut onClick={() => setChon(v.nhiemVu.id)}>Xem {v.nhiemVu.ma}</Nut>,
        }))}
      />
      {chon !== null && (
        <>
          <ViecCuaBan key={chon} donViId={donViId} nhiemVuId={chon} duyet={false} />
          <Nut onClick={() => setChon(null)}>Đóng chi tiết việc</Nut>
        </>
      )}
    </>
  );
}
