import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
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
  const vung = useRef<HTMLDivElement>(null);

  // Neo `#nhom-<mã nhóm>`: bảng không nhận id từ ngoài nên gắn sau khi dựng, rồi đưa tới nhóm.
  useEffect(() => {
    const cacNhom = vung.current?.querySelectorAll('.bang-nhiem-vu__nhom');
    if (!cacNhom || !q.data) return;
    q.data.nhom.forEach((n, i) => cacNhom[i]?.setAttribute('id', `nhom-${n.ma}`));
    if (!hash.startsWith('#nhom-')) return;
    const dich = document.getElementById(hash.slice(1));
    const tieu = dich?.querySelector('h2');
    if (!dich || !tieu) return;
    tieu.setAttribute('tabindex', '-1');
    // Sau nhịp đưa lên đầu trang của `useTrang`.
    const hen = setTimeout(() => {
      tieu.focus({ preventScroll: true });
      dich.scrollIntoView();
    }, 60);
    return () => clearTimeout(hen);
  }, [q.data, hash]);

  return (
    <div ref={vung}>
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
              nhom={d.nhom.map((n) => ({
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
