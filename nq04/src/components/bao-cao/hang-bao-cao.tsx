/* Thẻ "Báo cáo quý" của trang Chờ xác nhận (ARCHITECTURE.md 18.5, 18.6). */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { BoLoc, DongBaoCaoChoXacNhan, DongRong, HopChon, OChon, OTimKiem, PhanTrang } from '@/components/ui';
import { gioNgay } from '@/components/viec/hien-viec';
import { CAC_LOAI_DON_VI } from '@/core/kieu';
import type { BaoCaoChoXacNhan, KyBaoCao } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';
import { TEN_LOAI_DON_VI, TEN_TRANG_THAI_BAO_CAO, tenKy } from '@/core/nhan';
import { useTre } from '@/hooks/use-tre';

const CO_TRANG = 20;
const CAC_TRANG_THAI = ['DA_GUI', 'DA_XAC_NHAN', 'TRA_LAI'] as const;

export interface LocBaoCao {
  kyId: number | null;
  loai: string;
  tim: string;
  trangThai: string;
  coDauHieu: boolean;
  trang: number;
}
export const LOC_BAN_DAU: LocBaoCao = { kyId: null, loai: '', tim: '', trangThai: 'DA_GUI', coDauHieu: false, trang: 1 };

export function HangBaoCao({
  loc,
  onLoc,
  onMo,
}: {
  loc: LocBaoCao;
  onLoc: (l: LocBaoCao) => void;
  onMo: (donViId: number, kyId: number) => void;
}) {
  const ky = useQuery({
    queryKey: ['ky'],
    queryFn: ({ signal }) => api.get<KyBaoCao[]>('/ky', { signal }),
  });
  return (
    <TaiDuLieu q={ky}>
      {(ds) => {
        const quy = ds.filter((k) => k.loai === 'QUY' && k.trangThai !== 'CHUA_MO').reverse();
        const chon = quy.find((k) => k.id === loc.kyId) ?? quy.find((k) => k.trangThai === 'DANG_MO') ?? quy[0];
        if (!chon) return <DongRong noiDung="Chưa có kỳ báo cáo quý nào được mở." />;
        return <DanhSach quy={quy} kyId={chon.id} loc={loc} onLoc={onLoc} onMo={(donViId) => onMo(donViId, chon.id)} />;
      }}
    </TaiDuLieu>
  );
}

function DanhSach({
  quy,
  kyId,
  loc,
  onLoc,
  onMo,
}: {
  quy: KyBaoCao[];
  kyId: number;
  loc: LocBaoCao;
  onLoc: (l: LocBaoCao) => void;
  onMo: (donViId: number) => void;
}) {
  const tuKhoa = useTre(loc.tim.trim());
  const query = {
    page: loc.trang,
    pageSize: CO_TRANG,
    kyId,
    loai: loc.loai,
    tuKhoa,
    trangThai: loc.trangThai,
    coDauHieu: loc.coDauHieu ? 'true' : '',
  };
  const q = useQuery({
    queryKey: ['tham-dinh', 'bao-cao-quy', query],
    queryFn: ({ signal }) => api.getTrang<BaoCaoChoXacNhan>('/tham-dinh/bao-cao-quy', { signal, query }),
    placeholderData: keepPreviousData,
  });
  const doi = (p: Partial<LocBaoCao>) => onLoc({ ...loc, trang: 1, ...p });

  return (
    <>
      <BoLoc ariaLabel="Bộ lọc báo cáo quý">
        <OChon nhan="Kỳ báo cáo" value={String(kyId)} onChange={(e) => doi({ kyId: Number(e.target.value) })}>
          {quy.map((k) => (
            <option key={k.id} value={k.id}>
              {tenKy(k)}
              {k.trangThai === 'DA_KHOA' ? ' (đã khóa)' : ''}
            </option>
          ))}
        </OChon>
        <OChon nhan="Trạng thái" value={loc.trangThai} onChange={(e) => doi({ trangThai: e.target.value })}>
          {CAC_TRANG_THAI.map((t) => (
            <option key={t} value={t}>
              {TEN_TRANG_THAI_BAO_CAO[t]}
            </option>
          ))}
        </OChon>
        <OTimKiem nhan="Tìm theo tên đơn vị" maxLength={100} value={loc.tim} onChange={(e) => doi({ tim: e.target.value })} />
        <OChon nhan="Loại đơn vị" value={loc.loai} onChange={(e) => doi({ loai: e.target.value })}>
          <option value="">Tất cả loại</option>
          {CAC_LOAI_DON_VI.map((x) => (
            <option key={x} value={x}>
              {TEN_LOAI_DON_VI[x]}
            </option>
          ))}
        </OChon>
        <HopChon nhan="Có dấu hiệu" checked={loc.coDauHieu} onChange={(e) => doi({ coDauHieu: e.target.checked })} />
      </BoLoc>
      <TaiDuLieu q={q}>
        {({ data, meta }) =>
          data.length === 0 ? (
            <DongRong noiDung="Không có báo cáo quý nào khớp bộ lọc." />
          ) : (
            <>
              <ul>
                {data.map((c) => (
                  <DongBaoCaoChoXacNhan
                    key={c.id}
                    donVi={c.donVi.ten}
                    loaiDonVi={TEN_LOAI_DON_VI[c.donVi.loai]}
                    soBaoCao={c.soBaoCao}
                    ngayKy={c.ngayKy ? hienNgay(c.ngayKy) : null}
                    guiLuc={c.guiLuc ? gioNgay(c.guiLuc) : null}
                    dauHieu={c.dauHieu}
                    coKhoKhan={c.coKhoKhan}
                    coDeXuat={c.coDeXuat}
                    onMo={() => onMo(c.donVi.id)}
                  />
                ))}
              </ul>
              <PhanTrang
                trang={meta.page}
                tongTrang={Math.max(1, Math.ceil(meta.total / meta.pageSize))}
                onDoi={(trang) => onLoc({ ...loc, trang })}
              />
            </>
          )
        }
      </TaiDuLieu>
    </>
  );
}
