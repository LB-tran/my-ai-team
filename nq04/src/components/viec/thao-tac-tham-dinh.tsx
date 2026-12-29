/* Ba thao tác của Thẩm định, dùng chung cho việc và số liệu nền. Mỗi thao tác hỏi lại trước khi gửi. */
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { HopChon, HopXacNhan, LoiNhacMat, NhomNut, Nut, OVietTiep, ThongBao } from '@/components/ui';
import { CAU_CHUA_NHAN_BAN_MAT, CAU_HAI_NGUOI, kiemDoanVan } from '@/core/viec';
import { useGui } from '@/hooks/use-gui';
import { LoiGhi, loiTheoO } from './loi-ghi';

type Loai = 'xac-nhan' | 'tra-lai' | 'huy-xac-nhan';

const HOP: Record<Loai, { tieu: string; nut: string; cau: string; xong: string }> = {
  'xac-nhan': { tieu: 'Xác nhận?', nut: 'Xác nhận', cau: 'Nội dung đơn vị gửi sẽ được ghi là đã xác nhận.', xong: 'Đã xác nhận.' },
  'tra-lai': { tieu: 'Trả lại cho đơn vị?', nut: 'Trả lại', cau: 'Đơn vị sẽ thấy ý kiến và sửa rồi gửi lại.', xong: 'Đã trả lại.' },
  'huy-xac-nhan': { tieu: 'Hủy xác nhận?', nut: 'Hủy xác nhận', cau: 'Nội dung trở về trạng thái chờ xác nhận.', xong: 'Đã hủy xác nhận.' },
};

interface Props<T> {
  /** Nói rõ đang thẩm định cái gì. */
  tieu: string;
  goc: string;
  phienBan: number;
  choXacNhan: boolean;
  daXacNhan: boolean;
  canBanMat?: boolean;
  canCamKet: boolean;
  lyDoKhoa?: string | null;
  onXong: (moi: T, cau: string) => void;
  onTaiLai: () => void;
}

export function ThaoTacThamDinh<T>({
  tieu,
  goc,
  phienBan,
  choXacNhan,
  daXacNhan,
  canBanMat = false,
  canCamKet,
  lyDoKhoa,
  onXong,
  onTaiLai,
}: Props<T>) {
  const [banMat, setBanMat] = useState(false);
  const [camKet, setCamKet] = useState(false);
  const [yKien, setYKien] = useState('');
  const [lyDo, setLyDo] = useState('');
  const [loiO, setLoiO] = useState<Record<string, string>>({});
  const [hoi, setHoi] = useState<{ loai: Loai; body: object } | null>(null);
  const ghi = useGui();

  /** "Tải lại dữ liệu" sau 409: bỏ nội dung đang nhập và câu báo rồi mới nạp lại. */
  function taiLaiHet() {
    ghi.xoaLoi();
    setLoiO({});
    setBanMat(false);
    setCamKet(false);
    setYKien('');
    setLyDo('');
    onTaiLai();
  }

  if (!choXacNhan && !daXacNhan) return null;

  function hoiXacNhan() {
    const loi: Record<string, string> = {};
    if (canBanMat && !banMat) loi.daNhanBanMat = CAU_CHUA_NHAN_BAN_MAT;
    if (canCamKet && !camKet) loi.camKetKhacNguoiNhap = CAU_HAI_NGUOI;
    setLoiO(loi);
    if (Object.keys(loi).length > 0) return;
    setHoi({
      loai: 'xac-nhan',
      body: { ...(canBanMat ? { daNhanBanMat: true } : {}), ...(canCamKet ? { camKetKhacNguoiNhap: true } : {}) },
    });
  }

  function hoiVoiChu(loai: 'tra-lai' | 'huy-xac-nhan') {
    const [o, chu, cau] =
      loai === 'tra-lai' ? (['yKien', yKien, 'Ghi ý kiến trả lại.'] as const) : (['lyDo', lyDo, 'Ghi lý do hủy xác nhận.'] as const);
    const kq = kiemDoanVan(o, chu, cau);
    setLoiO(Object.fromEntries(kq.loi.map((l) => [l.path, l.message])));
    if (kq.giaTri !== null) setHoi({ loai, body: { [o]: kq.giaTri } });
  }

  function gui() {
    const h = hoi;
    if (!h) return;
    void ghi
      .chay(async () => {
        try {
          onXong(await api.post<T>(`${goc}/${h.loai}`, { phienBan, ...h.body }), HOP[h.loai].xong);
        } catch (e) {
          setLoiO(loiTheoO(e));
          throw e;
        }
      })
      .finally(() => setHoi(null));
  }

  return (
    <section className="khoi" aria-label={tieu}>
      <h2>{tieu}</h2>
      {choXacNhan && (
        <>
          {canBanMat && (
            <HopChon nhan="Đã nhận bản theo đường văn bản mật" checked={banMat} onChange={(e) => setBanMat(e.target.checked)} />
          )}
          {loiO.daNhanBanMat && <ThongBao loai="loi">{loiO.daNhanBanMat}</ThongBao>}
          {canCamKet && (
            <HopChon
              nhan="Tôi không phải là người đã nhập nội dung này"
              checked={camKet}
              onChange={(e) => setCamKet(e.target.checked)}
            />
          )}
          {loiO.camKetKhacNguoiNhap && <ThongBao loai="loi">{loiO.camKetKhacNguoiNhap}</ThongBao>}
          {lyDoKhoa && <ThongBao loai="luu-y">{lyDoKhoa}</ThongBao>}
          <NhomNut>
            <Nut bien="chinh" khoa={!!lyDoKhoa} dangXuLy={ghi.dangGui} onClick={hoiXacNhan}>
              Xác nhận
            </Nut>
          </NhomNut>
          <OVietTiep
            nhan="Ý kiến trả lại (bắt buộc khi trả lại)"
            value={yKien}
            loi={loiO.yKien}
            onChange={(e) => setYKien(e.target.value)}
          />
          <LoiNhacMat gon />
          <NhomNut>
            <Nut bien="nguy" dangXuLy={ghi.dangGui} onClick={() => hoiVoiChu('tra-lai')}>
              Trả lại
            </Nut>
          </NhomNut>
        </>
      )}
      {daXacNhan && (
        <>
          <OVietTiep
            nhan="Lý do hủy xác nhận (bắt buộc)"
            value={lyDo}
            loi={loiO.lyDo}
            onChange={(e) => setLyDo(e.target.value)}
          />
          <LoiNhacMat gon />
          <NhomNut>
            <Nut bien="nguy" dangXuLy={ghi.dangGui} onClick={() => hoiVoiChu('huy-xac-nhan')}>
              Hủy xác nhận
            </Nut>
          </NhomNut>
        </>
      )}
      <LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />
      <HopXacNhan
        mo={hoi !== null}
        tieu={hoi ? HOP[hoi.loai].tieu : ''}
        nhanNutNguyHiem={hoi ? HOP[hoi.loai].nut : ''}
        bienXacNhan={hoi?.loai === 'xac-nhan' ? 'chinh' : 'nguy'}
        dangXuLy={ghi.dangGui}
        onHuy={() => setHoi(null)}
        onXacNhan={gui}
      >
        {hoi ? HOP[hoi.loai].cau : ''}
      </HopXacNhan>
    </section>
  );
}
