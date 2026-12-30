import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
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
  const { hash, state } = useLocation();
  const tu = (state as { tu?: unknown } | null)?.tu;
  // Neo `#nhom-<mã nhóm>`: mở khối và đưa tới nhóm, sau nhịp đưa lên đầu trang của `useTrang`.
  useEffect(() => {
    if (!q.data || !hash.startsWith('#nhom-')) return;
    const hen = setTimeout(() => {
      const nhom = document.getElementById(hash.slice(1));
      if (!(nhom instanceof HTMLDetailsElement)) return;
      nhom.open = true;
      nhom.querySelector('summary')?.focus({ preventScroll: true });
      nhom.scrollIntoView();
    }, 60);
    return () => clearTimeout(hen);
  }, [q.data, hash]);

  return (
    <div>
      <TieuDeTrang tieu="Danh mục nhiệm vụ" />
      {typeof tu === 'string' && tu.startsWith('/') && (
        <p>
          <Link className="lien-ket-dong" to={tu}>
            Quay lại
          </Link>
        </p>
      )}
      <TaiDuLieu q={q}>
        {(d) =>
          d.nhom.length === 0 ? (
            <DongRong noiDung="Chưa có danh mục nhiệm vụ." />
          ) : (
            <BangNhiemVu
              thuGon
              nhom={d.nhom.map((n) => ({
                ma: n.ma,
                ten: n.ghiChu ? `${n.ten} (${n.ghiChu})` : n.ten,
                viec: n.nhiemVu.map((v) => ({ ma: v.ma, noiDung: v.noiDung, thoiHan: ngayHaiChuSoTrongChu(v.thoiHanGhi), canNop: v.canNop })),
              }))}
            />
          )
        }
      </TaiDuLieu>
    </div>
  );
}
