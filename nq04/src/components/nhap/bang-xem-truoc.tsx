/* Bước 2: dòng đếm và bảng xem trước đủ mọi dòng (lọc, phân trang tại trình duyệt). */
import { useMemo, useState } from 'react';
import { dinhDangSo } from '@app/lib/dinh-dang';
import { BangDuLieu, DongDem, NhanTrangThai, OChon, PhanTrang } from '@/components/ui';
import type { LoaiNhan } from '@/components/ui';
import type { DongXemTruoc, TrangThaiDong, XemTruoc } from '@/core/kieu';
import { TEN_TRANG_THAI_DONG } from '@/core/nhan';

const CO_TRANG = 50;

const MAU: Record<TrangThaiDong, LoaiNhan> = { SE_TAO: 'ok', DA_CO: 'dang', KHONG_CAP: 'chua', LOI: 'loi' };
const THU_TU: TrangThaiDong[] = ['LOI', 'SE_TAO', 'DA_CO', 'KHONG_CAP'];

function trong(s: string | null): string {
  return s || '–';
}

export function BangXemTruoc({ xem }: { xem: XemTruoc }) {
  const [loc, setLoc] = useState<TrangThaiDong | ''>('');
  const [trang, setTrang] = useState(1);
  const so: Record<TrangThaiDong, number> = {
    SE_TAO: xem.dem.seTao,
    DA_CO: xem.dem.daCo,
    KHONG_CAP: xem.dem.khongCap,
    LOI: xem.dem.loi,
  };

  // Dòng lỗi đứng trước, còn lại giữ thứ tự trong tệp.
  const sapXep = useMemo(
    () =>
      [...xem.dong].sort(
        (a, b) => Number(b.trangThai === 'LOI') - Number(a.trangThai === 'LOI') || a.soDong - b.soDong,
      ),
    [xem.dong],
  );
  const loctheo = loc ? sapXep.filter((d) => d.trangThai === loc) : sapXep;
  const tongTrang = Math.max(1, Math.ceil(loctheo.length / CO_TRANG));
  const hien = loctheo.slice((trang - 1) * CO_TRANG, trang * CO_TRANG);

  return (
    <>
      <p>
        Tệp: <strong>{xem.tenTep}</strong>. Đọc được {dinhDangSo(xem.dem.tongDong)} dòng.
      </p>
      <DongDem
        muc={[
          { loai: 'ok', nhan: TEN_TRANG_THAI_DONG.SE_TAO, so: so.SE_TAO },
          { loai: 'dang', nhan: TEN_TRANG_THAI_DONG.DA_CO, so: so.DA_CO },
          { loai: 'chua', nhan: TEN_TRANG_THAI_DONG.KHONG_CAP, so: so.KHONG_CAP },
          { loai: 'loi', nhan: TEN_TRANG_THAI_DONG.LOI, so: so.LOI },
        ]}
      />
      <OChon
        nhan="Hiện các dòng"
        value={loc}
        onChange={(e) => {
          setLoc(e.target.value as TrangThaiDong | '');
          setTrang(1);
        }}
      >
        <option value="">Tất cả dòng</option>
        {THU_TU.map((t) => (
          <option key={t} value={t}>
            {TEN_TRANG_THAI_DONG[t]} ({dinhDangSo(so[t])})
          </option>
        ))}
      </OChon>
      <BangDuLieu<DongXemTruoc>
        caption={`Xem trước danh sách: ${dinhDangSo(loctheo.length)} dòng`}
        dong={hien}
        khoaDong={(d) => String(d.soDong)}
        rongNoiDung="Không có dòng nào ở trạng thái này."
        cot={[
          { khoa: 'so', tieu: 'Dòng trong tệp', cotDau: true, hienThi: (d) => `Dòng ${d.soDong}` },
          { khoa: 'ten', tieu: 'Tên đơn vị', hienThi: (d) => trong(d.tenDonVi) },
          { khoa: 'loai', tieu: 'Loại', hienThi: (d) => trong(d.loaiDonVi) },
          {
            khoa: 'dn',
            tieu: 'Tên đăng nhập',
            hienThi: (d) => (
              <>
                {trong(d.tenDangNhap)}
                {d.tenDangNhapTuTao && <div className="nho">tự tạo</div>}
              </>
            ),
          },
          { khoa: 'muc', tieu: 'Mục việc riêng', hienThi: (d) => trong(d.mucViecRieng) },
          { khoa: 'bieu', tieu: 'Biểu số riêng', hienThi: (d) => trong(d.bieuSoRieng) },
          {
            khoa: 'tt',
            tieu: 'Trạng thái',
            hienThi: (d) => (
              <>
                <NhanTrangThai loai={MAU[d.trangThai]}>{TEN_TRANG_THAI_DONG[d.trangThai]}</NhanTrangThai>
                {d.loi.map((l) => (
                  <div key={l.ma}>{l.thongBao}</div>
                ))}
                {d.ghiChu.map((g) => (
                  <div key={g} className="nho">
                    {g}
                  </div>
                ))}
              </>
            ),
          },
        ]}
      />
      <PhanTrang trang={trang} tongTrang={tongTrang} onDoi={setTrang} />
    </>
  );
}
