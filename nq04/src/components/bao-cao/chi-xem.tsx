/* Báo cáo quý chỉ xem: dùng cho đơn vị (đã gửi, đã xác nhận, kỳ khóa) và người của Ban (ARCHITECTURE.md 18.6). */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { api, thongDiepLoi } from '@app/lib/api-client';
import { chuDungLuong } from '@/components/chung/dung-luong';
import { DongHuyXacNhan, KhoiBaoCaoChiXem, KhoiSoTuTinh, KhoiThongTin, NhanTrangThai, ThongBao } from '@/components/ui';
import type { DauHieuBaoCaoMa } from '@/components/ui';
import { gioNgay, ngayVN } from '@/components/viec/hien-viec';
import type { BaoCaoQuy } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';
import { hienGiaTriO, mucTuTinh } from './bieu';

export function ChiXemBaoCao({ d, laBan = false, children }: { d: BaoCaoQuy; laBan?: boolean; children?: ReactNode }) {
  const [loiTai, setLoiTai] = useState<string | null>(null);
  const dauHieu = d.kiemTra.canhBao.flatMap((c): DauHieuBaoCaoMa[] => (c.ma === 'W1' || c.ma === 'W2' || c.ma === 'W4' ? [c.ma] : []));
  const tep = d.tep;

  return (
    <>
      <KhoiBaoCaoChiXem
        trangThai={d.trangThai ?? 'NHAP'}
        soBaoCao={d.soBaoCao}
        ngayKy={d.ngayKy ? hienNgay(d.ngayKy) : null}
        nguoiLapHoTen={d.nguoiLapHoTen}
        nguoiLapSdt={d.nguoiLapSdt}
        khoKhan={d.khoKhan}
        deXuat={d.deXuat}
        tenTep={tep?.tenGoc}
        dungLuong={tep ? chuDungLuong(tep.kichThuoc) : null}
        guiLuc={d.guiLuc ? gioNgay(d.guiLuc) : null}
        yKienTraLai={d.yKienTraLai}
        yKienTraLaiNgay={d.traLaiLuc ? ngayVN(d.traLaiLuc) : null}
        dauHieu={[...new Set([...dauHieu, ...(d.nopSauHan ? (['NOP_SAU_HAN'] as const) : [])])]}
        onTaiVe={
          tep
            ? () => {
                setLoiTai(null);
                api.taiVe(`/tep/${tep.id}`, tep.tenGoc).catch((e: unknown) => setLoiTai(thongDiepLoi(e)));
              }
            : undefined
        }
      >
        {d.huyXacNhan && <DongHuyXacNhan ngay={ngayVN(d.huyXacNhan.luc)} lyDo={d.huyXacNhan.lyDo} />}
        {d.xacNhanLuc && (
          <p>
            Xác nhận lúc {gioNgay(d.xacNhanLuc)}
            {laBan && d.xacNhanBoiTen ? `, ${d.xacNhanBoiTen}` : ''}.
          </p>
        )}
        {loiTai && <ThongBao loai="loi">{loiTai}</ThongBao>}
      </KhoiBaoCaoChiXem>

      {d.soLieu.length > 0 && (
        <>
          <section className="khoi" aria-labelledby="so-da-ghi">
            <h2 id="so-da-ghi">Số liệu trong quý</h2>
            <KhoiThongTin
              dong={d.soLieu.map((s) => ({
                nhan: `${s.chiTieu.ma} ${s.chiTieu.ten} (${s.chiTieu.donViTinh})`,
                giaTri: (
                  <>
                    {s.giaTri !== null
                      ? hienGiaTriO(s.chiTieu.kieu, s.giaTri)
                      : s.chuaCoSoLieu
                        ? `Chưa có số liệu. Lý do: ${s.lyDoTrong ?? 'chưa ghi'}`
                        : 'Chưa nhập'}
                    {s.quyTruoc !== null ? ` (quý trước: ${hienGiaTriO(s.chiTieu.kieu, s.quyTruoc)})` : ''}
                  </>
                ),
              }))}
            />
          </section>
          <KhoiSoTuTinh muc={mucTuTinh(d.soTuTinh)} />
        </>
      )}

      {d.ketQuaViec.length > 0 && (
        <section className="khoi khoi-viec-bc" aria-labelledby="viec-da-ghi">
          <h2 id="viec-da-ghi">Kết quả việc thường xuyên</h2>
          {d.ketQuaViec.map(({ nhiemVu: n, noiDung }) => (
            <div className="viec-bc" key={n.id}>
              <h3 className="viec-bc__tieu">
                <span className="viec-bc__ma">{n.ma}</span> {n.tenRutGon ?? n.noiDung}{' '}
                <NhanTrangThai loai={noiDung ? 'ok' : 'chua'}>{noiDung ? 'Đã báo cáo' : 'Chưa báo cáo'}</NhanTrangThai>
              </h3>
              {noiDung && <p className="bao-cao-chi-xem__chu">{noiDung}</p>}
            </div>
          ))}
        </section>
      )}

      {d.kiemTra.canhBao.length > 0 && (
        <section className="khoi" aria-labelledby="canh-bao-bc">
          <h2 id="canh-bao-bc">Cảnh báo, vẫn gửi được</h2>
          {d.kiemTra.canhBao.map((c, i) => (
            <ThongBao key={i} loai="canh">
              {c.thongBao}
            </ThongBao>
          ))}
        </section>
      )}
    </>
  );
}
