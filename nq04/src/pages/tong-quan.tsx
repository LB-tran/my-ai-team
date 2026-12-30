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

/** Trang dài: hàng "Đi tới phần" nhảy đến từng khối, tiêu điểm đi theo. */
function CacKhoi({ d }: { d: TongQuan }) {
  const khoi = [
    { id: 'khoi-tinh-hinh', nhan: 'Tình hình báo cáo', noiDung: <TinhHinhBaoCao d={d} /> },
    { id: 'khoi-can-xu-ly', nhan: 'Việc cần xử lý trước', noiDung: <ViecCanXuLyTruoc d={d} /> },
    { id: 'khoi-viec-chung', nhan: `${d.viecChung.length} việc chung`, noiDung: <MuoiViecChung d={d} /> },
    { id: 'khoi-viec-rieng', nhan: 'Việc giao riêng', noiDung: <ViecGiaoRieng d={d} /> },
    { id: 'khoi-tai-san', nhan: 'Dự án, nhà đất', noiDung: <TaiSanToanTinhKhoi d={d} /> },
    { id: 'khoi-xuat', nhan: 'Xuất báo cáo', noiDung: <XuatBaoCao cacKy={d.cacKy} ky={d.ky} /> },
  ];
  return (
    <>
      <nav className="di-toi" aria-label="Đi tới phần">
        <span className="di-toi__nhan">Đi tới phần:</span>
        {khoi.map((k) => (
          <a key={k.id} className="di-toi__muc" href={`#${k.id}`}>
            {k.nhan}
          </a>
        ))}
      </nav>
      {khoi.map((k) => (
        <div key={k.id} id={k.id} tabIndex={-1} className="chong-khoi">
          {k.noiDung}
        </div>
      ))}
    </>
  );
}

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
            <CacKhoi d={d} />
          </>
        )}
      </TaiDuLieu>
    </>
  );
}
