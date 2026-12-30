/* Một loại (nhà, đất hoặc dự án) của một đơn vị: bốn số bấm để lọc và danh sách mục. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { BonSoTaiSan, DongTaiSan } from '@/components/ui';
import type { KhoiTaiSan, LoaiTaiSan, TaiSanTomTat } from '@/core/kieu';
import { TEN_LOAI_TAI_SAN } from '@/core/nhan';
import { bonSo, chuaKhai, ngayHoacTrong, tenDiaBan } from './chung';

interface Props {
  loai: LoaiTaiSan;
  khoi: KhoiTaiSan;
  onMo: (m: TaiSanTomTat) => void;
  /** Nút "Thêm mục", ô "Đơn vị không có". */
  children?: ReactNode;
  /** Bấm bốn số để lọc (Hồ sơ đơn vị). Trang của đơn vị: bốn số chỉ để đọc. */
  choLoc?: boolean;
}

export function KhoiLoai({ loai, khoi, onMo, children, choLoc = false }: Props) {
  const [loc, setLoc] = useState('TONG');
  const ds = khoi.muc.filter((m) => loc === 'TONG' || (!m.daGop && m.tinhTrang === loc));
  return (
    <section className="khoi" data-loai={loai} aria-label={`Danh mục ${TEN_LOAI_TAI_SAN[loai]}`}>
      <BonSoTaiSan
        tieu={TEN_LOAI_TAI_SAN[loai]}
        {...bonSo(khoi.dem, chuaKhai(khoi.tinhTrangKhai))}
        dangLoc={choLoc ? loc : undefined}
        onLoc={choLoc ? setLoc : undefined}
      />
      {children}
      {ds.length > 0 ? (
        // Bọc ngoài để danh sách cách nút phía trên theo khoảng cách chung của khối.
        <div>
          <ul>
            {ds.map((m) => (
              <Dong key={m.id} m={m} onMo={() => onMo(m)} />
            ))}
          </ul>
        </div>
      ) : (
        khoi.muc.length > 0 && <p>Không có mục nào ở tình trạng đang chọn.</p>
      )}
    </section>
  );
}

function Dong({ m, onMo }: { m: TaiSanTomTat; onMo: () => void }) {
  return (
    <DongTaiSan
      ma={m.ma}
      ten={m.ten}
      diaBan={tenDiaBan(m)}
      tinhTrang={m.tinhTrang}
      quaHan={m.quaHanXuLy}
      han={ngayHoacTrong(m.hanXuLy) || null}
      daGop={m.daGop}
      daBo={m.daBo}
      gopVaoMa={m.gopVaoMa}
      ghiChuGop={m.daGop && m.gopVaoMa ? `Phòng 2 đã gộp mục này vào ${m.gopVaoMa}.` : null}
      onMo={onMo}
    />
  );
}
