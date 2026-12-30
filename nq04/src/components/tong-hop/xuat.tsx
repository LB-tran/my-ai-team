/* Khối "Xuất báo cáo" (mục 20.6, 20.7): chọn một quý hoặc cả năm. */
import { useState } from 'react';
import { api, thongDiepLoi } from '@app/lib/api-client';
import { KhoiXuatBaoCao, Nut, ThongBao } from '@/components/ui';
import type { KyBaoCao } from '@/core/kieu';
import { tenKy } from '@/core/nhan';

const TEP = {
  'excel-so-lieu': ['/xuat/so-lieu.xlsx', 'bang-so-lieu.xlsx'],
  'excel-nhiem-vu': ['/xuat/nhiem-vu.xlsx', 'danh-muc-nhiem-vu.xlsx'],
  'excel-dan-nha-dat': ['/tai-san/xuat-excel', 'du-an-nha-dat.xlsx'],
  word: ['/xuat/bao-cao.docx', 'du-thao-bao-cao.docx'],
} as const;

export function XuatBaoCao({ cacKy, ky }: { cacKy: KyBaoCao[]; ky: KyBaoCao | null }) {
  // Số dương là mã kỳ quý; số âm là "cả năm".
  const [chon, setChon] = useState<number | null>(null);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);

  const luaChon = [
    ...cacKy.map((k) => ({ id: k.id, nhan: tenKy(k) })),
    ...[...new Set(cacKy.map((k) => k.nam))].map((nam) => ({ id: -nam, nhan: `Cả năm ${nam}` })),
  ];
  const kyChon = luaChon.some((l) => l.id === chon) ? chon! : (ky?.id ?? luaChon[0]?.id ?? 0);

  function xuat(loai: keyof typeof TEP) {
    const [duong, ten] = TEP[loai];
    const thamSo = loai === 'excel-dan-nha-dat' ? '' : kyChon > 0 ? `?kyId=${kyChon}` : `?nam=${-kyChon}`;
    setDang(true);
    setLoi(null);
    // Đường dẫn là hằng ở trên cộng mã kỳ hoặc năm dạng số.
    void api.taiVe(`${duong}${thamSo}`, ten)
      .catch((e: unknown) => setLoi(thongDiepLoi(e)))
      .finally(() => setDang(false));
  }

  return (
    <>
      {luaChon.length > 0 ? (
        <KhoiXuatBaoCao ky={luaChon} kyChon={kyChon} onDoiKy={setChon} onXuat={xuat} dangXuat={dang} />
      ) : (
        <section className="khoi" aria-labelledby="xuat-bc-tieu">
          <h2 id="xuat-bc-tieu">Xuất báo cáo</h2>
          <Nut dangXuLy={dang} onClick={() => xuat('excel-dan-nha-dat')}>
            Danh mục dự án, nhà đất (Excel)
          </Nut>
        </section>
      )}
      {dang && <p role="status">Đang xuất tệp. Xin chờ.</p>}
      {loi && <ThongBao loai="loi">{loi}</ThongBao>}
    </>
  );
}
