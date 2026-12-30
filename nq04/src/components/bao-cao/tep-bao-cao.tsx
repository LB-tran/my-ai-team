/* Tệp báo cáo đã ký số: tải lên có phần trăm và nút hủy, thay, xóa, tải về (ARCHITECTURE.md mục 18.5). */
import { useEffect, useRef, useState } from 'react';
import { api, ApiError, biGioiHan, taiTepLen, thongDiepLoi } from '@app/lib/api-client';
import { chuDungLuong } from '@/components/chung/dung-luong';
import { loiTepPdf, maHoaTenPdf } from '@/components/chung/tep-pdf';
import { HopXacNhan, KhoiTepBaoCao, Nut, ThongBaoGioiHan } from '@/components/ui';
import type { BaoCaoQuy } from '@/core/kieu';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';

interface Props {
  d: BaoCaoQuy;
  /** Đang lưu hoặc gửi biểu: chưa nhận tệp, để hai lệnh không đụng phiên bản. */
  ban: boolean;
  onCapNhat: (moi: BaoCaoQuy) => void;
  onDangTai: (co: boolean) => void;
  onTaiLai: () => void;
  onKyKhoa: () => void;
}

export function TepBaoCao({ d, ban, onCapNhat, onDangTai, onTaiLai, onKyKhoa }: Props) {
  const goc = `/bao-cao-quy/cua-toi/${d.ky.id}/tep`;
  const [dangTai, setDangTai] = useState<{ ten: string; dungLuong: string; phanTram: number } | null>(null);
  const [loi, setLoi] = useState<{ cau: string; xungDot: boolean; cho?: boolean } | null>(null);
  const [hoiXoa, setHoiXoa] = useState(false);
  const [lan, setLan] = useState(0);
  const huy = useRef<AbortController | null>(null);
  const xoaGhi = useGui();
  const vung = useGiuTieuDiem<HTMLDivElement>(lan === 0 ? null : `${lan}:${dangTai ? 'tai' : (d.tep?.id ?? 'trong')}`);

  // Rời trang khi đang tải thì hủy lượt tải.
  useEffect(() => () => huy.current?.abort(), []);

  function baoLoi(e: unknown) {
    setLoi({ cau: thongDiepLoi(e), xungDot: e instanceof ApiError && e.code === 'CONFLICT', cho: biGioiHan(e) });
    if (e instanceof ApiError && e.code === 'KY_KHONG_MO') onKyKhoa();
  }

  function chon(tep: File) {
    setLoi(null);
    setLan((n) => n + 1);
    const sai = loiTepPdf(tep);
    if (sai) return setLoi({ cau: sai, xungDot: false });
    if (ban) return setLoi({ cau: 'Đang lưu báo cáo. Chờ xong rồi chọn tệp lại.', xungDot: false });
    const bo = new AbortController();
    huy.current = bo;
    const thongTin = { ten: tep.name, dungLuong: chuDungLuong(tep.size) };
    setDangTai({ ...thongTin, phanTram: 0 });
    onDangTai(true);
    taiTepLen<BaoCaoQuy>('PUT', goc, tep, maHoaTenPdf(tep.name), {
      onTienDo: (phanTram) => setDangTai({ ...thongTin, phanTram }),
      signal: bo.signal,
      headers: { 'X-Phien-Ban': String(d.phienBan) },
    })
      .then(onCapNhat)
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) baoLoi(e);
      })
      .finally(() => {
        setDangTai(null);
        onDangTai(false);
      });
  }

  function taiVe() {
    if (!d.tep) return;
    setLoi(null);
    api.taiVe(`/tep/${d.tep.id}`, d.tep.tenGoc).catch(baoLoi);
  }

  function xoa() {
    setLan((n) => n + 1);
    setLoi(null);
    void xoaGhi.chay(async () => {
      try {
        onCapNhat(await api.xoa<BaoCaoQuy>(goc, { body: { phienBan: d.phienBan } }));
      } catch (e) {
        baoLoi(e);
      } finally {
        setHoiXoa(false);
      }
    });
  }

  return (
    <div ref={vung} tabIndex={-1} className="chong-khoi">
      <KhoiTepBaoCao
        idTep="tep-bao-cao"
        tenTep={dangTai ? dangTai.ten : d.tep?.tenGoc}
        dungLuong={dangTai ? dangTai.dungLuong : d.tep ? chuDungLuong(d.tep.kichThuoc) : undefined}
        dangTaiLen={dangTai !== null}
        tienTrinh={dangTai?.phanTram}
        loi={loi?.cho ? undefined : loi?.cau}
        onChon={chon}
        onHuy={() => huy.current?.abort()}
        onTaiVe={taiVe}
        onXoa={() => setHoiXoa(true)}
      />
      {loi?.cho && <ThongBaoGioiHan cau={loi.cau} />}
      {loi?.xungDot && (
        <Nut
          onClick={() => {
            setLoi(null);
            onTaiLai();
          }}
        >
          Tải lại dữ liệu
        </Nut>
      )}
      <HopXacNhan
        mo={hoiXoa}
        tieu="Xóa tệp báo cáo?"
        nhanNutNguyHiem="Xóa tệp"
        dangXuLy={xoaGhi.dangGui}
        onHuy={() => setHoiXoa(false)}
        onXacNhan={xoa}
      >
        Tệp bị xóa khỏi báo cáo. Muốn gửi thì phải tải lại tệp đã ký số.
      </HopXacNhan>
    </div>
  );
}
