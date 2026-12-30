/* Phần dùng chung của các trang tổng hợp (ARCHITECTURE.md mục 20). Trình duyệt không cộng, không sắp: chỉ định dạng. */
import type { ReactNode } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { CauSoLieuTongHop } from '@/components/ui';
import type { SoBam } from '@/core/kieu';
import { hienSo, hienTienTrieu } from '@/core/so';

/** Số của máy chủ thành chữ. Tiền là nghìn đồng, hiện theo triệu đồng. */
export const chuSo = (n: number | null, kieu: string = 'DEM'): string | null =>
  n === null ? null : kieu === 'TIEN' ? hienTienTrieu(n) : hienSo(n);

export const phanTram = (p: { tu: number; mau: number }): string =>
  p.mau === 0 ? 'Không phát sinh' : `${(Math.round((p.tu * 1000) / p.mau) / 10).toFixed(1).replace('.', ',')}%`;

/** Một ô của bảng, biểu đồ: chữ và khóa để bấm. */
export const o = (s: SoBam, kieu?: string) => ({ chu: chuSo(s.giaTri, kieu), khoa: s.khoa });

export const duongDanhSach = (khoa: string): string => `/tong-hop/danh-sach?khoa=${encodeURIComponent(khoa)}`;

/** Số bấm được: liên kết sang danh sách đơn vị; nhớ trang đang xem để "Quay lại". */
export function useLienKetSo(): (khoa: string, chu: string) => ReactNode {
  const { pathname, search } = useLocation();
  return (khoa, chu) => (
    <Link className="so-bam" to={duongDanhSach(khoa)} state={{ tu: pathname + search }}>
      {chu}
    </Link>
  );
}

/** Một số bấm được đứng trong câu. */
export function So({ so }: { so: SoBam }) {
  const lienKet = useLienKetSo();
  const chu = chuSo(so.giaTri);
  if (chu === null) return <span className="so-chua">–</span>;
  return <>{so.khoa ? lienKet(so.khoa, chu) : chu}</>;
}

/** Câu phạm vi của trang tính trên đơn vị phải nhập số (mục 20.14 điểm 3). `soO`: số ô chung do máy chủ trả. */
export function PhamViNhapSo({ da, tong, soO }: { da: number; tong: number; soO: number }) {
  return (
    <div>
      <CauSoLieuTongHop da={da} tong={tong} />
      <p>Chỉ tính các đơn vị phải nhập {soO} số chung.</p>
    </div>
  );
}

export const lienKetDonVi = (id: number, ten: string): ReactNode => <Link to={`/don-vi/${id}`}>{ten}</Link>;

/** Kỳ, bộ lọc, ô tìm nằm trên địa chỉ trang. */
export function useThamSo() {
  const [tham, setTham] = useSearchParams();
  function dat(doi: Record<string, string | undefined>) {
    setTham(
      (cu) => {
        const p = new URLSearchParams(cu);
        for (const [k, v] of Object.entries(doi)) {
          if (v) p.set(k, v);
          else p.delete(k);
        }
        return p;
      },
      { replace: true },
    );
  }
  const soNguyen = (khoa: string): string | undefined => {
    const v = tham.get(khoa);
    return v && /^[1-9]\d{0,8}$/.test(v) ? v : undefined;
  };
  return { tham, dat, soNguyen };
}
