/* Khó khăn, đề xuất của các đơn vị (ARCHITECTURE.md mục 20.5). Chữ đơn vị viết hiện như chữ thường. */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { lienKetDonVi, useThamSo } from '@/components/tong-hop/chung';
import { ChonKyTongHop, KhoiKhoKhanDeXuat, OChon } from '@/components/ui';
import { CAC_LOAI_DON_VI } from '@/core/kieu';
import type { DanhSachKhoKhan } from '@/core/kieu';
import { tenKy, TEN_LOAI_DON_VI, TEN_TINH_TRANG_NOP } from '@/core/nhan';

export function KhoKhanDeXuatPage() {
  const { tham, dat, soNguyen } = useThamSo();
  const kyId = soNguyen('kyId');
  const loai = CAC_LOAI_DON_VI.find((l) => l === tham.get('loai'));
  const q = useQuery({
    queryKey: ['tong-hop', 'kho-khan', kyId ?? null, loai ?? null],
    queryFn: ({ signal }) => api.get<DanhSachKhoKhan>('/tong-hop/kho-khan-de-xuat', { query: { kyId, loai }, signal }),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
  return (
    <TaiDuLieu q={q}>
      {(d) =>
        !d.ky ? (
          <p>Chưa có kỳ báo cáo quý nào.</p>
        ) : (
          <>
            <ChonKyTongHop
              ky={d.cacKy.map((k) => ({ id: k.id, nhan: tenKy(k) }))}
              kyChon={d.ky.id}
              onDoi={(id) => dat({ kyId: String(id) })}
            />
            <OChon nhan="Loại đơn vị" value={loai ?? ''} onChange={(e) => dat({ loai: e.target.value })}>
              <option value="">Tất cả đơn vị</option>
              {CAC_LOAI_DON_VI.map((l) => (
                <option key={l} value={l}>
                  {TEN_LOAI_DON_VI[l]}
                </option>
              ))}
            </OChon>
            <KhoiKhoKhanDeXuat
              dong={d.dong.map((h) => ({
                id: h.donVi.id,
                ten: h.donVi.ten,
                tenLienKet: lienKetDonVi(h.donVi.id, h.donVi.ten),
                loai: TEN_LOAI_DON_VI[h.donVi.loai],
                tinhTrang: TEN_TINH_TRANG_NOP[h.tinhTrang],
                khoKhan: h.khoKhan,
                deXuat: h.deXuat,
              }))}
            />
          </>
        )
      }
    </TaiDuLieu>
  );
}
