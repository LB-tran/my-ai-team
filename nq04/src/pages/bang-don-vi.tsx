/* Bảng từng đơn vị (ARCHITECTURE.md mục 20.3). Không sắp theo số, không phân trang. */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { chuSo, lienKetDonVi, o, So, useLienKetSo, useThamSo } from '@/components/tong-hop/chung';
import {
  BangTungDonVi,
  BoLoc,
  CauSoLieuTongHop,
  ChonKyTongHop,
  ChuThichDamNhat,
  OChon,
  OTimKiem,
} from '@/components/ui';
import { CAC_LOAI_DON_VI, CAC_LOC_BANG_DON_VI } from '@/core/kieu';
import type { BangDonVi, LocBangDonVi } from '@/core/kieu';
import { tenKy, TEN_LOAI_DON_VI, TEN_TINH_TRANG_NOP } from '@/core/nhan';
import { useTre } from '@/hooks/use-tre';

const TEN_LOC: Record<LocBangDonVi, string> = {
  CAO_BAT_THUONG: 'Có số cao bất thường',
  CHUA_CO_SO_LIEU: 'Còn ô chưa có số liệu',
  CHUA_NOP: 'Chưa nộp báo cáo',
};

export function BangDonViPage() {
  const { tham, dat, soNguyen } = useThamSo();
  const lienKet = useLienKetSo();
  const kyId = soNguyen('kyId');
  const loai = CAC_LOAI_DON_VI.find((l) => l === tham.get('loai'));
  const loc = CAC_LOC_BANG_DON_VI.find((l) => l === tham.get('loc'));
  const timTrenDiaChi = (tham.get('tim') ?? '').slice(0, 100);
  const [tim, setTim] = useState(timTrenDiaChi);
  const tre = useTre(tim.trim(), 350);
  useEffect(() => {
    if (tre !== timTrenDiaChi) dat({ tim: tre || undefined });
    // Chỉ chạy khi người dùng ngừng gõ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tre]);

  const q = useQuery({
    queryKey: ['tong-hop', 'bang-don-vi', kyId ?? null, loai ?? null, loc ?? null, timTrenDiaChi],
    queryFn: ({ signal }) =>
      api.get<BangDonVi>('/tong-hop/bang-don-vi', {
        query: { kyId, loai, loc, tim: timTrenDiaChi || undefined },
        signal,
      }),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
  const dangLoc = Boolean(loc || timTrenDiaChi);

  // Ô lọc đứng ngoài phần tải để không mất con trỏ khi đang gõ.
  return (
    <>
      {q.data?.ky && (
        <ChonKyTongHop
          ky={q.data.cacKy.map((k) => ({ id: k.id, nhan: tenKy(k) }))}
          kyChon={q.data.ky.id}
          onDoi={(id) => dat({ kyId: String(id) })}
        />
      )}
      <BoLoc ariaLabel="Lọc bảng từng đơn vị">
        <OTimKiem nhan="Tìm theo tên đơn vị" maxLength={100} value={tim} onChange={(e) => setTim(e.target.value)} />
        <OChon nhan="Loại đơn vị" value={loai ?? ''} onChange={(e) => dat({ loai: e.target.value })}>
          <option value="">Tất cả đơn vị</option>
          {CAC_LOAI_DON_VI.map((l) => (
            <option key={l} value={l}>
              {TEN_LOAI_DON_VI[l]}
            </option>
          ))}
        </OChon>
        <OChon nhan="Chỉ xem" value={loc ?? ''} onChange={(e) => dat({ loc: e.target.value })}>
          <option value="">Mọi đơn vị</option>
          {CAC_LOC_BANG_DON_VI.map((l) => (
            <option key={l} value={l}>
              {TEN_LOC[l]}
            </option>
          ))}
        </OChon>
      </BoLoc>
      <TaiDuLieu q={q}>
        {(d) =>
          !d.ky ? (
            <p>Chưa có kỳ báo cáo quý nào.</p>
          ) : (
            <>
              <CauSoLieuTongHop da={d.soDonViDaXacNhan} tong={d.tongSoDonVi} />
              {dangLoc && <p>Đang lọc. Dòng cộng là của cả tập theo loại đang chọn, không chỉ các dòng đang hiện.</p>}
              {d.dong.length === 0 && <p className="bang-rong">Không có đơn vị nào.</p>}
              <section aria-labelledby="y-nghia-cot">
                <h2 id="y-nghia-cot">Ý nghĩa các cột</h2>
                <ul>
                  {d.cot.map((c) => (
                    <li key={c.ma}>
                      {c.ma}: {c.ten} ({c.donViTinh})
                    </li>
                  ))}
                </ul>
              </section>
              <ChuThichDamNhat />
              <BangTungDonVi
                // Tiêu đề cột là mã ô để 12 cột vừa màn hình; tên đầy đủ ở danh sách ngay trên bảng.
                cot={d.cot.map((c) => c.ma)}
                renderLienKet={lienKet}
                renderTen={lienKetDonVi}
                dong={d.dong.map((h) => ({
                  id: h.donVi.id,
                  ten: h.donVi.ten,
                  loai: TEN_LOAI_DON_VI[h.donVi.loai],
                  tinhTrang: TEN_TINH_TRANG_NOP[h.tinhTrang] + (h.nopSauHan ? ', nộp sau hạn' : ''),
                  o: h.o.map((x, i) => ({ chu: chuSo(x.giaTri, d.cot[i]?.kieu), muc: x.muc, cao: x.caoBatThuong })),
                }))}
                cong={d.cong.map((s, i) => o(s, d.cot[i]?.kieu))}
                ghiChuCong={`Dòng cộng chỉ tính báo cáo đã xác nhận: ${d.soDonViDaXacNhan}/${d.tongSoDonVi} đơn vị.`}
              />
              <p>
                <So so={d.khongNhapSo} /> đơn vị không phải nhập 12 số chung.
              </p>
            </>
          )
        }
      </TaiDuLieu>
    </>
  );
}
