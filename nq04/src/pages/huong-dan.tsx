/* Hướng dẫn sử dụng theo quyền (ARCHITECTURE.md mục 21.8). Nội dung đóng gói lúc dựng, không tải từ đâu. */
import { useToi } from '@app/lib/phien';
import { HienKhoi, tachKhoi, trongDong } from '@/components/huong-dan/markdown';
import { HuongDanTrang, TieuDeTrang } from '@/components/ui';
import type { Quyen } from '@/core/kieu';
import { useTrang } from '@/hooks/use-trang';
import donVi from '../../docs/huong-dan/don-vi.md?raw';
import lanhDao from '../../docs/huong-dan/lanh-dao.md?raw';
import phong2 from '../../docs/huong-dan/phong-2.md?raw';
import quanTri from '../../docs/huong-dan/quan-tri.md?raw';
import saoLuu from '../../docs/huong-dan/sao-luu-phuc-hoi.md?raw';

const BAN: Record<Quyen, string[]> = {
  DON_VI: [donVi],
  THAM_DINH: [phong2],
  LANH_DAO: [lanhDao],
  QUAN_TRI: [quanTri, saoLuu],
};

export function HuongDanPage() {
  useTrang('Hướng dẫn');
  const toi = useToi();
  const khoi = BAN[toi.quyen].flatMap(tachKhoi);
  // Tiêu đề đầu tệp đầu tiên là tên trang; tiêu đề đầu của tệp sau là một phần lớn.
  const dau = khoi[0]?.loai === 'tieu' && khoi[0].cap === 1 ? khoi[0].chu : null;
  const than = dau === null ? khoi : khoi.slice(1);
  const laMuc = (k: (typeof khoi)[number]) => k.loai === 'tieu' && k.cap < 3;

  return (
    <>
      <TieuDeTrang tieu={dau ?? 'Hướng dẫn'} />
      <HuongDanTrang
        mucLuc={than.flatMap((k, i) => (laMuc(k) && k.loai === 'tieu' ? [{ id: `muc-${i}`, nhan: k.chu.replace(/\*\*|`/g, '') }] : []))}
      >
        {than.map((k, i) => {
          if (k.loai !== 'tieu') return <HienKhoi key={i} k={k} nhan={`Bảng ${i}`} />;
          return laMuc(k) ? (
            <h2 key={i} id={`muc-${i}`} tabIndex={-1}>
              {trongDong(k.chu)}
            </h2>
          ) : (
            <h3 key={i}>{trongDong(k.chu)}</h3>
          );
        })}
      </HuongDanTrang>
    </>
  );
}
