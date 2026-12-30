/* Minh chứng của một mục dự án, nhà đất: xem, tải; đơn vị thêm, xóa khi mục còn sửa được (mục 19.3.4). */
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { api, ApiError, biGioiHan, taiTepLen, thongDiepLoi } from '@app/lib/api-client';
import { BaoLoi } from '@/components/chung/bao-loi';
import { chuDungLuong } from '@/components/chung/dung-luong';
import { loiTepPdf, maHoaTenPdf } from '@/components/chung/tep-pdf';
import { LoiGhi, loiTheoO } from '@/components/viec/loi-ghi';
import {
  DanhSachMinhChung,
  HopXacNhan,
  KhoiTepPdf,
  KhoiThemMinhChung,
  Nut,
  OChu,
  ONgay,
  OVietTiep,
  ThongBao,
  ThongBaoGioiHan,
} from '@/components/ui';
import type { MinhChung, TaiSanChiTiet } from '@/core/kieu';
import { docNgay, hienNgay } from '@/core/ngay';
import { loiThemMinhChungTaiSan } from '@/core/tai-san';
import { kiemVanBan, TRICH_YEU_TOI_DA } from '@/core/viec';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { taiTepTaiSan } from './chung';

const TRONG = { so: '', ngay: '', trichYeu: '' };

interface Props {
  mucId: number;
  minhChung: MinhChung[];
  /** Không truyền: chỉ xem. */
  sua?: {
    homNay: string;
    /** Người dùng vừa bấm thêm hoặc xóa minh chứng. */
    onBatDau: () => void;
    onCapNhat: (m: TaiSanChiTiet) => void;
    onTaiLai: () => void;
  };
}

export function MinhChungTaiSan({ mucId, minhChung, sua }: Props) {
  const goc = `/tai-san-cua-toi/${mucId}/minh-chung`;
  const ghi = useGui();
  const [vanBan, setVanBan] = useState(TRONG);
  const [loiO, setLoiO] = useState<Record<string, string>>({});
  const [loiTaiVe, setLoiTaiVe] = useState<unknown>(null);
  const [xoaId, setXoaId] = useState<number | null>(null);
  const [dangTai, setDangTai] = useState<{ ten: string; dungLuong: string; phanTram: number } | null>(null);
  const [loiTai, setLoiTai] = useState<{ cau: string; xungDot: boolean; cho?: boolean } | null>(null);
  const huyTai = useRef<AbortController | null>(null);
  const [daDung, setDaDung] = useState(false);
  const oMinhChung = useGiuTieuDiem<HTMLDivElement>(daDung ? `${minhChung.length}:${dangTai?.ten ?? ''}` : null);
  const loiThem = loiThemMinhChungTaiSan('TEP', minhChung);

  function themVanBan() {
    sua!.onBatDau();
    const ngay = docNgay(vanBan.ngay);
    const kq = kiemVanBan({ soVanBan: vanBan.so, ngayVanBan: ngay ?? '', trichYeu: vanBan.trichYeu }, sua!.homNay);
    setLoiO(Object.fromEntries(kq.loi.map((l) => [l.path, l.message])));
    if (!kq.giaTri) return;
    const giaTri = kq.giaTri;
    setDaDung(true);
    void ghi.chay(async () => {
      try {
        sua!.onCapNhat(await api.post<TaiSanChiTiet>(goc, { loai: 'VAN_BAN', ...giaTri }));
        setVanBan(TRONG);
      } catch (e) {
        setLoiO(loiTheoO(e));
        throw e;
      }
    });
  }

  // Khối này nằm trong biểu một mục: phím Enter ở ô văn bản không được lưu cả biểu.
  function chanEnter(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault();
  }

  function chonTep(tep: File) {
    sua!.onBatDau();
    setLoiTai(null);
    setDaDung(true);
    const sai = loiTepPdf(tep);
    if (sai) return setLoiTai({ cau: sai, xungDot: false });
    const bo = new AbortController();
    huyTai.current = bo;
    const thongTin = { ten: tep.name, dungLuong: chuDungLuong(tep.size) };
    setDangTai({ ...thongTin, phanTram: 0 });
    taiTepLen<TaiSanChiTiet>('PUT', `${goc}/tep`, tep, maHoaTenPdf(tep.name), {
      onTienDo: (phanTram) => setDangTai({ ...thongTin, phanTram }),
      signal: bo.signal,
    })
      .then((m) => sua!.onCapNhat(m))
      .catch((e: unknown) => {
        if (e instanceof DOMException) return;
        setLoiTai({ cau: thongDiepLoi(e), xungDot: e instanceof ApiError && e.code === 'CONFLICT', cho: biGioiHan(e) });
      })
      .finally(() => setDangTai(null));
  }

  function xoa() {
    const id = xoaId;
    if (id === null) return;
    sua!.onBatDau();
    setDaDung(true);
    void ghi
      .chay(async () => sua!.onCapNhat(await api.xoa<TaiSanChiTiet>(`${goc}/${id}`)))
      .finally(() => setXoaId(null));
  }

  return (
    <div ref={oMinhChung} tabIndex={-1} id={sua ? 'ts-minh-chung' : undefined} onKeyDown={chanEnter}>
      <DanhSachMinhChung
        chiXem={!sua}
        dong={minhChung.map((m) => ({
          id: String(m.id),
          loai: m.loai,
          soVanBan: m.soVanBan ?? undefined,
          ngayVanBan: m.ngayVanBan ? hienNgay(m.ngayVanBan) : undefined,
          trichYeu: m.trichYeu ?? undefined,
          tenTep: m.tep?.tenGoc,
          dungLuong: m.tep ? chuDungLuong(m.tep.kichThuoc) : undefined,
        }))}
        onTai={(id) => {
          const tep = minhChung.find((m) => String(m.id) === id)?.tep;
          if (tep) taiTepTaiSan(`/tep/${tep.id}`, tep.tenGoc, setLoiTaiVe);
        }}
        onXoa={sua ? (id) => setXoaId(Number(id)) : undefined}
      />
      <BaoLoi loi={loiTaiVe} />
      {sua && (
        <>
          {loiTai?.xungDot && <Nut onClick={sua.onTaiLai}>Tải lại dữ liệu</Nut>}
          <LoiGhi loi={ghi.loi} onTaiLai={sua.onTaiLai} />
          {loiThem ? (
            <ThongBao loai="luu-y">{loiThem}</ThongBao>
          ) : (
            <>
              <KhoiThemMinhChung>
                <OChu
                  id="ts-van-ban-so"
                  nhan="Số văn bản"
                  goiY="Ví dụ: 15-KH/ĐU"
                  maxLength={50}
                  value={vanBan.so}
                  loi={loiO.soVanBan}
                  onChange={(e) => setVanBan({ ...vanBan, so: e.target.value })}
                />
                <ONgay
                  id="ts-van-ban-ngay"
                  nhan="Ngày văn bản"
                  value={vanBan.ngay}
                  loi={loiO.ngayVanBan}
                  onChange={(e) => setVanBan({ ...vanBan, ngay: e.target.value })}
                />
                <OVietTiep
                  id="ts-van-ban-trich-yeu"
                  nhan="Trích yếu (không bắt buộc)"
                  toiDa={TRICH_YEU_TOI_DA}
                  value={vanBan.trichYeu}
                  loi={loiO.trichYeu}
                  onChange={(e) => setVanBan({ ...vanBan, trichYeu: e.target.value })}
                />
                <Nut dangXuLy={ghi.dangGui} onClick={themVanBan}>
                  Thêm văn bản
                </Nut>
              </KhoiThemMinhChung>
              {loiThemMinhChungTaiSan('VAN_BAN_MAT', minhChung) === null && (
                <Nut
                  dangXuLy={ghi.dangGui}
                  onClick={() => {
                    sua.onBatDau();
                    setDaDung(true);
                    void ghi.chay(async () => sua.onCapNhat(await api.post<TaiSanChiTiet>(goc, { loai: 'VAN_BAN_MAT' })));
                  }}
                >
                  Đánh dấu "Gửi theo đường văn bản mật"
                </Nut>
              )}
              <div className="chong-khoi">
                <KhoiTepPdf
                  idTep="ts-tep-pdf"
                  dangTaiLen={dangTai !== null}
                  tenTep={dangTai?.ten}
                  dungLuong={dangTai?.dungLuong}
                  tienTrinh={dangTai?.phanTram}
                  loi={loiTai?.cho ? undefined : loiTai?.cau}
                  onChon={chonTep}
                  onHuy={() => huyTai.current?.abort()}
                />
                {loiTai?.cho && <ThongBaoGioiHan cau={loiTai.cau} />}
              </div>
            </>
          )}
          <HopXacNhan
            mo={xoaId !== null}
            tieu="Xóa minh chứng?"
            nhanNutNguyHiem="Xóa minh chứng"
            dangXuLy={ghi.dangGui}
            onHuy={() => setXoaId(null)}
            onXacNhan={xoa}
          >
            Minh chứng và tệp kèm theo (nếu có) sẽ bị xóa, không lấy lại được.
          </HopXacNhan>
        </>
      )}
    </div>
  );
}
