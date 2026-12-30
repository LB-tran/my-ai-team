/* Trang Tổng quan của Ban (ARCHITECTURE.md mục 20.8). */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { useThamSo } from '@/components/tong-hop/chung';
import {
  MuoiViecChung,
  TaiSanToanTinhKhoi,
  TinhHinhBaoCao,
  ViecCanXuLyTruoc,
  ViecGiaoRieng,
} from '@/components/tong-hop/tong-quan-khoi';
import { XuatBaoCao } from '@/components/tong-hop/xuat';
import { CauSoLieuTongHop, ChonKyTongHop, TieuDeTrang } from '@/components/ui';
import type { TongQuan } from '@/core/kieu';
import { tenKy } from '@/core/nhan';
import { useTrang } from '@/hooks/use-trang';

export function TongQuanPage() {
  useTrang('Tổng quan');
  const { dat, soNguyen } = useThamSo();
  const kyId = soNguyen('kyId');
  const q = useQuery({
    queryKey: ['tong-hop', 'tong-quan', kyId ?? null],
    queryFn: ({ signal }) => api.get<TongQuan>('/tong-hop/tong-quan', { query: { kyId }, signal }),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
  return (
    <>
      <TieuDeTrang tieu="Tổng quan" />
      <TaiDuLieu q={q}>
        {(d) => (
          <>
            {d.ky ? (
              <>
                <ChonKyTongHop
                  ky={d.cacKy.map((k) => ({ id: k.id, nhan: tenKy(k) }))}
                  kyChon={d.ky.id}
                  onDoi={(id) => dat({ kyId: String(id) })}
                />
                <CauSoLieuTongHop da={d.soDonViDaXacNhan} tong={d.tongSoDonVi} />
              </>
            ) : (
              <p>Chưa có kỳ báo cáo quý nào.</p>
            )}
            <TinhHinhBaoCao d={d} />
            <ViecCanXuLyTruoc d={d} />
            <MuoiViecChung d={d} />
            <ViecGiaoRieng d={d} />
            <TaiSanToanTinhKhoi d={d} />
            <XuatBaoCao cacKy={d.cacKy} ky={d.ky} />
          </>
        )}
      </TaiDuLieu>
    </>
  );
}
