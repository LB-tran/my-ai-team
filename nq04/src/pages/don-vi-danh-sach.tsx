import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api } from '@app/lib/api-client';
import { dinhDangSo } from '@app/lib/dinh-dang';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { BangDuLieu, BoLoc, OChon, OTimKiem, PhanTrang, TieuDeTrang } from '@/components/ui';
import { CAC_LOAI_DON_VI } from '@/core/kieu';
import type { DonVi } from '@/core/kieu';
import { TEN_BIEU_SO_RIENG, TEN_LOAI_DON_VI } from '@/core/nhan';
import { useTrang } from '@/hooks/use-trang';
import { useTre } from '@/hooks/use-tre';

const CO_TRANG = 20;

export function DanhSachDonViPage() {
  useTrang('Hồ sơ đơn vị');
  // Bộ lọc nằm trên địa chỉ để bấm "Quay lại" từ hồ sơ vẫn còn.
  const [ts, setTs] = useSearchParams();
  const loai = CAC_LOAI_DON_VI.find((l) => l === ts.get('loai')) ?? '';
  const trang = Math.max(1, Math.trunc(Number(ts.get('trang'))) || 1);
  const [tim, setTim] = useState(() => ts.get('tim') ?? '');
  const timTre = useTre(tim.trim());

  function doi(moi: Record<string, string>) {
    setTs(
      (cu) => {
        const p = new URLSearchParams(cu);
        for (const [k, v] of Object.entries(moi)) {
          if (v) p.set(k, v);
          else p.delete(k);
        }
        return p;
      },
      { replace: true },
    );
  }

  const timTrenDiaChi = ts.get('tim') ?? '';
  useEffect(() => {
    if (timTre !== timTrenDiaChi) doi({ tim: timTre, trang: '' });
    // Chỉ chạy khi người dùng ngừng gõ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timTre]);

  const q = useQuery({
    queryKey: ['don-vi', 'danh-sach', trang, loai, timTrenDiaChi],
    queryFn: ({ signal }) =>
      api.getTrang<DonVi>('/don-vi', {
        signal,
        query: { page: trang, pageSize: CO_TRANG, loai, tuKhoa: timTrenDiaChi },
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <TieuDeTrang tieu="Hồ sơ đơn vị" />
      <section className="khoi">
        <BoLoc ariaLabel="Bộ lọc đơn vị">
          <OTimKiem
            nhan="Tìm theo tên đơn vị"
            placeholder="Không cần gõ dấu"
            maxLength={100}
            value={tim}
            onChange={(e) => setTim(e.target.value)}
          />
          <OChon nhan="Loại đơn vị" value={loai} onChange={(e) => doi({ loai: e.target.value, trang: '' })}>
            <option value="">Tất cả loại</option>
            {CAC_LOAI_DON_VI.map((l) => (
              <option key={l} value={l}>
                {TEN_LOAI_DON_VI[l]}
              </option>
            ))}
          </OChon>
        </BoLoc>
        <TaiDuLieu q={q}>
          {({ data, meta }) => (
            <>
              <BangDuLieu
                caption={`Danh sách đơn vị: ${dinhDangSo(meta.total)} đơn vị`}
                dong={data}
                khoaDong={(d) => String(d.id)}
                rongNoiDung="Không có đơn vị nào phù hợp."
                cot={[
                  {
                    khoa: 'ten',
                    tieu: 'Tên đơn vị',
                    cotDau: true,
                    hienThi: (d) => (
                      <Link className="lien-ket-dong" to={`/don-vi/${d.id}`}>
                        {d.ten}
                      </Link>
                    ),
                  },
                  { khoa: 'loai', tieu: 'Loại', hienThi: (d) => TEN_LOAI_DON_VI[d.loai] },
                  { khoa: 'muc', tieu: 'Mục việc riêng', hienThi: (d) => d.mucViecRieng.join(', ') || 'Không có' },
                  {
                    khoa: 'bieu',
                    tieu: 'Biểu số riêng',
                    hienThi: (d) => (d.bieuSoRieng ? TEN_BIEU_SO_RIENG[d.bieuSoRieng] : 'Không có'),
                  },
                ]}
              />
              <PhanTrang
                trang={trang}
                tongTrang={Math.max(1, Math.ceil(meta.total / meta.pageSize))}
                onDoi={(t) => doi({ trang: t > 1 ? String(t) : '' })}
              />
            </>
          )}
        </TaiDuLieu>
      </section>
    </>
  );
}
