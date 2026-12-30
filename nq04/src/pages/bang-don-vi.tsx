/* Bảng từng đơn vị (ARCHITECTURE.md mục 20.3). Không sắp theo số, không phân trang. */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { chuSo, lienKetDonVi, o, PhamViNhapSo, So, useLienKetSo, useThamSo } from '@/components/tong-hop/chung';
import {
  BangTungDonVi,
  BoLoc,
  ChonKyTongHop,
  ChuThichDamNhat,
  OChon,
  OTimKiem,
} from '@/components/ui';
import { CAC_LOAI_DON_VI, CAC_LOC_BANG_DON_VI } from '@/core/kieu';
import type { BangDonVi, ChiTieu, LocBangDonVi, TinhTrangNop } from '@/core/kieu';
import { tenKy, TEN_LOAI_DON_VI, TEN_TINH_TRANG_NOP } from '@/core/nhan';
import { useTre } from '@/hooks/use-tre';

const TEN_LOC: Record<LocBangDonVi, string> = {
  CAO_BAT_THUONG: 'Có số cao bất thường',
  CHUA_CO_SO_LIEU: 'Còn ô chưa có số liệu',
  CHUA_NOP: 'Chưa nộp báo cáo',
};

/** Đơn vị không có số để hiện: các ô gộp thành một câu. */
const KHONG_SO: Partial<Record<TinhTrangNop, string>> = {
  CHUA_NOP: 'Chưa nộp báo cáo',
  TRA_LAI: 'Báo cáo đang bị trả lại',
};

const tenCot = (c: ChiTieu): string => `${c.ma}. ${c.ten} (${c.donViTinh})`;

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
              <PhamViNhapSo da={d.soDonViDaXacNhan} tong={d.tongSoDonVi} soO={d.cot.length} />
              {dangLoc && <p>Đang lọc. Dòng cộng là của cả tập theo loại đang chọn, không chỉ các dòng đang hiện.</p>}
              {d.dong.length === 0 && <p className="bang-rong">Không có đơn vị nào.</p>}
              <ChuThichDamNhat gon />
              <details className="chu-thich-gon">
                <summary>Tên đầy đủ các cột</summary>
                <ul>
                  {d.cot.map((c) => (
                    <li key={c.ma}>{tenCot(c)}</li>
                  ))}
                </ul>
              </details>
              <BangTungDonVi
                // Màn hình rộng: tiêu đề cột là mã ô cho vừa bảng. Điện thoại: tên đầy đủ.
                cot={d.cot.map((c) => c.ma)}
                cotDayDu={d.cot.map(tenCot)}
                nhanCong="Cộng (báo cáo đã xác nhận)"
                renderLienKet={lienKet}
                renderTen={lienKetDonVi}
                dong={d.dong.map((h) => ({
                  id: h.donVi.id,
                  ten: h.donVi.ten,
                  loai: TEN_LOAI_DON_VI[h.donVi.loai],
                  tinhTrang: TEN_TINH_TRANG_NOP[h.tinhTrang] + (h.nopSauHan ? ', nộp sau hạn' : ''),
                  khongSo: KHONG_SO[h.tinhTrang],
                  o: KHONG_SO[h.tinhTrang]
                    ? []
                    : h.o.map((x, i) => ({ chu: chuSo(x.giaTri, d.cot[i]?.kieu), muc: x.muc, cao: x.caoBatThuong })),
                }))}
                cong={d.cong.map((s, i) => o(s, d.cot[i]?.kieu))}
                ghiChuCong={`Dòng cộng chỉ tính báo cáo đã xác nhận: ${d.soDonViDaXacNhan}/${d.tongSoDonVi} đơn vị.`}
              />
              <p>
                <So so={d.khongNhapSo} /> đơn vị không phải nhập {d.cot.length} số chung.
              </p>
            </>
          )
        }
      </TaiDuLieu>
    </>
  );
}
