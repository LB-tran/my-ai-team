/* Minh chứng của một việc: xem, tải về; đơn vị thêm, xóa, tải PDF khi việc còn sửa được (mục 17.3.4, 17.3.7). */
import { useRef, useState } from 'react';
import { api, ApiError, taiTepLen, thongDiepLoi } from '@app/lib/api-client';
import { chuDungLuong } from '@/components/chung/dung-luong';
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
} from '@/components/ui';
import type { Ngay, ViecChiTiet } from '@/core/kieu';
import { docNgay, hienNgay } from '@/core/ngay';
import { kiemVanBan, loiThemMinhChung, TRICH_YEU_TOI_DA } from '@/core/viec';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { LoiGhi, loiTheoO } from './loi-ghi';

const TEP_TOI_DA = 20 * 1024 * 1024;

export interface VanBanDangGo {
  so: string;
  ngay: string;
  trichYeu: string;
}
export const VAN_BAN_TRONG: VanBanDangGo = { so: '', ngay: '', trichYeu: '' };

/** Cắt tên gốc còn tối đa 200 ký tự (giữ đuôi .pdf) rồi mới mã hóa. */
function maHoaTenPdf(ten: string): string {
  const goc = Array.from(ten.replace(/\.pdf$/i, '').replace(/\p{Surrogate}/gu, ''));
  return encodeURIComponent(`${goc.slice(0, 196).join('')}.pdf`);
}

interface Props {
  viec: ViecChiTiet;
  chiXem: boolean;
  homNay?: Ngay;
  vanBan?: VanBanDangGo;
  onDoiVanBan?: (v: VanBanDangGo) => void;
  onCapNhat?: (v: ViecChiTiet) => void;
  onTaiLai: () => void;
}

export function MinhChungViec({ viec, chiXem, homNay, vanBan = VAN_BAN_TRONG, onDoiVanBan, onCapNhat, onTaiLai }: Props) {
  const nv = viec.nhiemVu;
  const goc = `/viec-cua-toi/${nv.id}`;
  const ghi = useGui();
  const [loiO, setLoiO] = useState<Record<string, string>>({});
  const [loiTaiVe, setLoiTaiVe] = useState<string | null>(null);
  const [xoaId, setXoaId] = useState<number | null>(null);
  // dongId: đang gắn vào dòng văn bản đã ghi; null: đang tải tệp làm minh chứng mới.
  const [dangTai, setDangTai] = useState<{ dongId: string | null; ten: string; dungLuong: string; phanTram: number } | null>(
    null,
  );
  const [loiTai, setLoiTai] = useState<{ dongId: string | null; cau: string; xungDot: boolean } | null>(null);
  const huyTai = useRef<AbortController | null>(null);

  // Sau thao tác, nút vừa bấm có thể biến mất: giữ tiêu điểm trong phần minh chứng. Không giành tiêu điểm lúc mở việc.
  const [daDung, setDaDung] = useState(false);
  const tieuDe = useGiuTieuDiem<HTMLHeadingElement>(
    daDung ? `${viec.minhChung.length}:${viec.phienBan}:${dangTai?.ten ?? ''}:${loiTai?.cau ?? ''}` : null,
  );
  const loaiDaCo = viec.minhChung;
  const duMuoi = loaiDaCo.length >= 10;

  function ghiXong(v: ViecChiTiet) {
    onCapNhat?.(v);
  }

  function themVanBan() {
    const ngay = docNgay(vanBan.ngay);
    const kq = kiemVanBan({ soVanBan: vanBan.so, ngayVanBan: ngay ?? '', trichYeu: vanBan.trichYeu }, homNay ?? '9999-12-31');
    setLoiO(Object.fromEntries(kq.loi.map((l) => [l.path, l.message])));
    if (!kq.giaTri) return;
    const giaTri = kq.giaTri;
    void ghi.chay(async () => {
      try {
        ghiXong(await api.post<ViecChiTiet>(`${goc}/minh-chung`, { loai: 'VAN_BAN', ...giaTri }));
        onDoiVanBan?.(VAN_BAN_TRONG);
      } catch (e) {
        setLoiO(loiTheoO(e));
        throw e;
      }
    });
  }

  function chonTep(tep: File, dongId: string | null) {
    const baoLoi = (cau: string, xungDot = false) => setLoiTai({ dongId, cau, xungDot });
    setLoiTai(null);
    setDaDung(true);
    if (!/\.pdf$/i.test(tep.name)) return baoLoi('Chỉ nhận tệp PDF (đuôi .pdf).');
    if (tep.size > TEP_TOI_DA) return baoLoi('Tệp vượt quá 20 MB.');
    if (tep.size === 0) return baoLoi('Tệp đang trống.');
    const [method, path] =
      dongId === null
        ? (['POST', `${goc}/minh-chung/tep`] as const)
        : (['PUT', `/minh-chung/${dongId}/tep`] as const);
    const bo = new AbortController();
    huyTai.current = bo;
    const thongTin = { dongId, ten: tep.name, dungLuong: chuDungLuong(tep.size) };
    setDangTai({ ...thongTin, phanTram: 0 });
    taiTepLen<ViecChiTiet>(method, path, tep, maHoaTenPdf(tep.name), {
      onTienDo: (phanTram) => setDangTai({ ...thongTin, phanTram }),
      signal: bo.signal,
    })
      .then(ghiXong)
      .catch((e: unknown) => {
        if (e instanceof DOMException) return;
        baoLoi(thongDiepLoi(e), e instanceof ApiError && e.code === 'CONFLICT');
      })
      .finally(() => setDangTai(null));
  }

  function taiVe(tepId: number, tenGoc: string) {
    setLoiTaiVe(null);
    api.taiVe(`/tep/${tepId}`, tenGoc).catch((e: unknown) => setLoiTaiVe(thongDiepLoi(e)));
  }

  function xoaMinhChung() {
    const id = xoaId;
    if (id === null) return;
    setDaDung(true);
    void ghi
      .chay(async () => ghiXong(await api.xoa<ViecChiTiet>(`/minh-chung/${id}`)))
      .finally(() => setXoaId(null));
  }

  return (
    <>
      <h3 ref={tieuDe} tabIndex={-1}>
        Minh chứng
      </h3>
      <DanhSachMinhChung
        chiXem={chiXem}
        dong={viec.minhChung.map((m) => ({
          id: String(m.id),
          loai: m.loai,
          soVanBan: m.soVanBan ?? undefined,
          ngayVanBan: m.ngayVanBan ? hienNgay(m.ngayVanBan) : undefined,
          trichYeu: m.trichYeu ?? undefined,
          tenTep: m.tep?.tenGoc,
          dungLuong: m.tep ? chuDungLuong(m.tep.kichThuoc) : undefined,
          dangGan:
            dangTai?.dongId === String(m.id)
              ? { tenTep: dangTai.ten, dungLuong: dangTai.dungLuong, tienTrinh: dangTai.phanTram }
              : undefined,
        }))}
        // Mỗi tài khoản chỉ tải một tệp một lúc: đang tải thì không mời gắn thêm.
        onGanTep={dangTai || nv.chiDanhDauMat ? undefined : (id, tep) => chonTep(tep, id)}
        onHuyGan={() => huyTai.current?.abort()}
        onTai={(id) => {
          const tep = viec.minhChung.find((m) => String(m.id) === id)?.tep;
          if (tep) taiVe(tep.id, tep.tenGoc);
        }}
        onXoa={(id) => setXoaId(Number(id))}
      />
      {loiTai && loiTai.dongId !== null && <ThongBao loai="loi">{loiTai.cau}</ThongBao>}
      {loiTai?.xungDot && <Nut onClick={onTaiLai}>Tải lại dữ liệu</Nut>}
      {loiTaiVe && <ThongBao loai="loi">{loiTaiVe}</ThongBao>}
      <LoiGhi loi={ghi.loi} onTaiLai={onTaiLai} />

      {!chiXem && (
        <>
          {duMuoi && <ThongBao loai="luu-y">{loiThemMinhChung(nv, 'VAN_BAN_MAT', loaiDaCo)}</ThongBao>}
          {!duMuoi && !nv.chiDanhDauMat && (
            <KhoiThemMinhChung>
              <OChu
                nhan="Số văn bản"
                goiY="Ví dụ: 15-KH/ĐU"
                maxLength={50}
                value={vanBan.so}
                loi={loiO.soVanBan}
                onChange={(e) => onDoiVanBan?.({ ...vanBan, so: e.target.value })}
              />
              <ONgay
                nhan="Ngày văn bản"
                value={vanBan.ngay}
                loi={loiO.ngayVanBan}
                onChange={(e) => onDoiVanBan?.({ ...vanBan, ngay: e.target.value })}
              />
              <OVietTiep
                nhan="Trích yếu (không bắt buộc)"
                toiDa={TRICH_YEU_TOI_DA}
                value={vanBan.trichYeu}
                loi={loiO.trichYeu}
                onChange={(e) => onDoiVanBan?.({ ...vanBan, trichYeu: e.target.value })}
              />
              <Nut dangXuLy={ghi.dangGui} onClick={themVanBan}>
                Thêm văn bản
              </Nut>
            </KhoiThemMinhChung>
          )}
          {!duMuoi && loiThemMinhChung(nv, 'VAN_BAN_MAT', loaiDaCo) === null && (
            <Nut
              dangXuLy={ghi.dangGui}
              onClick={() =>
                void ghi.chay(async () =>
                  ghiXong(await api.post<ViecChiTiet>(`${goc}/minh-chung`, { loai: 'VAN_BAN_MAT' })),
                )
              }
            >
              Đánh dấu "Gửi theo đường văn bản mật"
            </Nut>
          )}
          {!nv.chiDanhDauMat && !duMuoi && (dangTai === null || dangTai.dongId === null) && (
            <KhoiTepPdf
              idTep={`tep-pdf-${nv.id}`}
              batBuoc={nv.batBuocBanPdf}
              dangTaiLen={dangTai !== null}
              tenTep={dangTai?.ten}
              dungLuong={dangTai?.dungLuong}
              tienTrinh={dangTai?.phanTram}
              loi={loiTai?.dongId === null ? loiTai.cau : undefined}
              onChon={(tep) => chonTep(tep, null)}
              onHuy={() => huyTai.current?.abort()}
            />
          )}
        </>
      )}
      <HopXacNhan
        mo={xoaId !== null}
        tieu="Xóa minh chứng?"
        nhanNutNguyHiem="Xóa minh chứng"
        dangXuLy={ghi.dangGui}
        onHuy={() => setXoaId(null)}
        onXacNhan={xoaMinhChung}
      >
        Minh chứng và tệp kèm theo (nếu có) sẽ bị xóa, không lấy lại được.
      </HopXacNhan>
    </>
  );
}
