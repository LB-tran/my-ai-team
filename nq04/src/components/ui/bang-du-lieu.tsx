/* Bảng dữ liệu (GIAO-DIEN.md mục 9). Trên điện thoại mỗi dòng thành một khối có nhãn đứng trước
   giá trị (thuộc tính data-nhan, CSS vẽ nhãn). Dòng rỗng hiện "Chưa có dòng nào".

   BangDuLieu<T> props:
   - caption: chú thích bảng (16px, phía trên).
   - cot: [{ khoa, tieu, hienThi(dong), soHoc?, cotDau? }]. soHoc: căn phải, số. cotDau: ô đầu dòng là tiêu đề hàng.
   - dong: T[] (dữ liệu đã lọc và phân trang bởi frontend).
   - khoaDong(dong): khóa duy nhất của dòng.
   - chonDuoc (tùy chọn): { daChon: Set<string>, onDoi(khoa, chon), nhanChon(dong), khoaDong?(dong) } cho cột chọn
     (checkbox). khoaDong trả chuỗi lý do thì ô chọn của dòng đó bị khóa; lý do hiện bằng chữ trong ô (lớp
     o-chon__ly-do) và được đọc bằng trình đọc màn hình (aria-describedby).
   - rongNoiDung (tùy chọn): chữ khi không có dòng, mặc định "Chưa có dòng nào".
   - tfoot (tùy chọn): dòng cộng, ví dụ <tr>...</tr> do frontend truyền vào.

   PhanTrang: trang, tongTrang, onDoi(trang). Hiện "Trước", "Sau" (cao 44px) và "Trang 2/10".

   Ví dụ:
   <BangDuLieu caption="Tài khoản" dong={rows} khoaDong={(r) => r.id}
     cot={[{ khoa: "ten", tieu: "Tên đơn vị", hienThi: (r) => r.ten, cotDau: true }, { khoa: "so", tieu: "Số", hienThi: (r) => r.so, soHoc: true }]} />
   <PhanTrang trang={2} tongTrang={10} onDoi={setTrang} /> */

import { useId } from "react";
import type { ReactNode } from "react";
import { Nut } from "./nut";
import { ghepLop } from "./ghep-lop";

export interface CotBang<T> {
  khoa: string;
  tieu: string;
  hienThi: (dong: T) => ReactNode;
  soHoc?: boolean;
  cotDau?: boolean;
}

/* Mã không có dấu cách (CHUNG-03, VPTU-01) giữ nguyên một dòng: trình duyệt không được ngắt sau dấu gạch ngang (INFO-30). */
function giuMa(noi: ReactNode): ReactNode {
  if (typeof noi === "string" && noi.length <= 24 && !/\s/.test(noi)) {
    return <span className="ma-khong-ngat">{noi}</span>;
  }
  return noi;
}

export interface BangDuLieuProps<T> {
  caption: string;
  cot: CotBang<T>[];
  dong: T[];
  khoaDong: (dong: T) => string;
  rongNoiDung?: string;
  chonDuoc?: {
    daChon: Set<string>;
    onDoi: (khoa: string, chon: boolean) => void;
    nhanChon: (dong: T) => string;
    /* Trả chuỗi lý do thì ô chọn của dòng đó bị khóa; lý do hiện bằng chữ trong ô và được đọc bằng trình đọc màn hình. */
    khoaDong?: (dong: T) => string | null;
  };
  tfoot?: ReactNode;
}

export function BangDuLieu<T>({
  caption,
  cot,
  dong,
  khoaDong,
  rongNoiDung = "Chưa có dòng nào",
  chonDuoc,
  tfoot,
}: BangDuLieuProps<T>) {
  const soCot = cot.length + (chonDuoc ? 1 : 0);
  const idGoc = useId();
  return (
    <div className="bang-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="bang-du-lieu">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {chonDuoc && (
              <th scope="col" className="o-chon">
                Chọn
              </th>
            )}
            {cot.map((c) => (
              <th key={c.khoa} scope="col" className={ghepLop(c.soHoc && "o-so")}>
                {c.tieu}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dong.length === 0 && (
            <tr>
              <td colSpan={soCot} className="bang-rong">
                {rongNoiDung}
              </td>
            </tr>
          )}
          {dong.map((d, i) => {
            const khoa = khoaDong(d);
            const lyDoKhoa = chonDuoc?.khoaDong?.(d) ?? null;
            const idLyDo = `${idGoc}-ly-do-${i}`;
            return (
              <tr key={khoa}>
                {chonDuoc && (
                  <td className="o-chon" data-nhan="Chọn">
                    <label className="o-chon__vung">
                      <input
                        type="checkbox"
                        checked={chonDuoc.daChon.has(khoa)}
                        disabled={lyDoKhoa !== null}
                        onChange={(e) => chonDuoc.onDoi(khoa, e.target.checked)}
                        aria-label={chonDuoc.nhanChon(d)}
                        aria-describedby={lyDoKhoa ? idLyDo : undefined}
                      />
                      {lyDoKhoa && (
                        <span id={idLyDo} className="o-chon__ly-do">
                          {lyDoKhoa}
                        </span>
                      )}
                    </label>
                  </td>
                )}
                {cot.map((c) =>
                  c.cotDau ? (
                    <th key={c.khoa} scope="row">
                      {giuMa(c.hienThi(d))}
                    </th>
                  ) : (
                    <td key={c.khoa} className={ghepLop(c.soHoc && "o-so")} data-nhan={c.tieu}>
                      {c.hienThi(d)}
                    </td>
                  ),
                )}
              </tr>
            );
          })}
        </tbody>
        {tfoot && <tfoot>{tfoot}</tfoot>}
      </table>
    </div>
  );
}

export interface PhanTrangProps {
  trang: number;
  tongTrang: number;
  onDoi: (trang: number) => void;
  nhanTruoc?: string;
  nhanSau?: string;
}

export function PhanTrang({ trang, tongTrang, onDoi, nhanTruoc = "Trước", nhanSau = "Sau" }: PhanTrangProps) {
  return (
    <nav className="phan-trang" aria-label="Phân trang">
      <span className="phan-trang__trang">
        Trang {trang}/{tongTrang}
      </span>
      <div className="phan-trang__nut">
        <Nut disabled={trang <= 1} onClick={() => onDoi(trang - 1)}>
          {nhanTruoc}
        </Nut>
        <Nut disabled={trang >= tongTrang} onClick={() => onDoi(trang + 1)}>
          {nhanSau}
        </Nut>
      </div>
    </nav>
  );
}
