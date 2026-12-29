import { useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { BangNhiemVu, DongRong, TieuDeTrang } from '@/components/ui';
import type { DanhMucNhiemVu } from '@/core/kieu';
import { ngayHaiChuSoTrongChu } from '@/core/ngay';
import { useTrang } from '@/hooks/use-trang';

export function NhiemVuPage() {
  useTrang('Danh mục nhiệm vụ');
  const q = useQuery({
    queryKey: ['nhiem-vu'],
    queryFn: ({ signal }) => api.get<DanhMucNhiemVu>('/nhiem-vu', { signal }),
  });
  return (
    <>
      <TieuDeTrang tieu="Danh mục nhiệm vụ" />
      <TaiDuLieu q={q}>
        {(d) =>
          d.nhom.length === 0 ? (
            <DongRong noiDung="Chưa có danh mục nhiệm vụ." />
          ) : (
            <BangNhiemVu
              nhom={d.nhom.map((n) => ({
                ten: n.ghiChu ? `${n.ten} (${n.ghiChu})` : n.ten,
                viec: n.nhiemVu.map((v) => ({ ma: v.ma, noiDung: v.noiDung, thoiHan: ngayHaiChuSoTrongChu(v.thoiHanGhi), canNop: v.canNop })),
              }))}
            />
          )
        }
      </TaiDuLieu>
    </>
  );
}
