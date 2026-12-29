/* Chọn kỳ báo cáo quý của đơn vị (ARCHITECTURE.md 18.6; GIAO-DIEN.md mục 20.14). */
import { useNavigate } from 'react-router';
import { conNgay } from '@/components/bao-cao/bieu';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { BangKyDonVi, TieuDeTrang } from '@/components/ui';
import { hienNgay } from '@/core/ngay';
import { tenKy } from '@/core/nhan';
import { useDsBaoCao, useHomNay } from '@/hooks/use-bao-cao';
import { useTrang } from '@/hooks/use-trang';

export function BaoCaoQuyPage() {
  useTrang('Báo cáo quý');
  const navigate = useNavigate();
  const q = useDsBaoCao();
  const homNay = useHomNay();
  return (
    <>
      <TieuDeTrang tieu="Báo cáo quý" />
      <TaiDuLieu q={homNay}>
        {(ngay) => (
          <TaiDuLieu q={q}>
            {(ds) => (
          <BangKyDonVi
            ky={ds.map((k) => ({
              id: k.ky.id,
              ten: tenKy(k.ky),
              hanNop: hienNgay(k.ky.hanNop),
              conNgay: conNgay(ngay, k.ky.hanNop),
              trangThaiKy: k.ky.trangThai,
              baoCao: k.trangThai,
              nopSauHan: k.nopSauHan,
            }))}
            onMo={(id) => void navigate(`/bao-cao-quy/${id}`)}
          />
            )}
          </TaiDuLieu>
        )}
      </TaiDuLieu>
    </>
  );
}
