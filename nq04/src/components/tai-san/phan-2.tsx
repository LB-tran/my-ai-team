/* Phần 2 của số liệu nền: tình trạng khai hai danh mục (mục 19.6.2). */
import { Link } from 'react-router';
import { DongDemPhan2 } from '@/components/ui';
import type { KhaiTaiSan } from '@/core/kieu';
import { TEN_LOAI_TAI_SAN } from '@/core/nhan';
import { GOC_DON_VI } from './chung';

/** `coLienKet`: chỉ trang của đơn vị; đi tới trang khác là liên kết (mục 19.6.2). */
export function Phan2({ phan2, coLienKet = false }: { phan2: KhaiTaiSan; coLienKet?: boolean }) {
  return (
    <div className="khoi" id="phan-2">
      <DongDemPhan2
        loai={(['NHA_DAT', 'DU_AN'] as const).map((l) => {
          const k = l === 'NHA_DAT' ? phan2.nhaDat : phan2.duAn;
          return { ten: TEN_LOAI_TAI_SAN[l], tinh: k.tinhTrangKhai, soMuc: k.soMuc };
        })}
      />
      {coLienKet && (
        <Link className="lien-ket-dong" to={GOC_DON_VI}>
          Mở Dự án, nhà đất của đơn vị
        </Link>
      )}
    </div>
  );
}
