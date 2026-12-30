/* Số liệu nền (ARCHITECTURE.md mục 17.3.6; GIAO-DIEN.md mục 20.10). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { Phan2 } from '@/components/tai-san/phan-2';
import {
  DaiGuiDinh,
  DanhSachViec,
  DauHieuViec,
  DongHuyXacNhan,
  DongKhoiPhucNhap,
  DongKyHan,
  DongLuuNhap,
  HopXacNhan,
  KhoiThongTin,
  KiemTraGui,
  NhanTrangBaoCao,
  Nut,
  OChu,
  ThongBao,
  TieuDeTrang,
} from '@/components/ui';
import { ChoBanNhap } from '@/components/chung/cho-ban-nhap';
import { dongViec, gioNgay, ngayVN } from '@/components/viec/hien-viec';
import { LoiGhi, loiTheoO } from '@/components/viec/loi-ghi';
import type { Ngay, SoLieuNen, ViecCuaDonVi } from '@/core/kieu';
import { hienNgay } from '@/core/ngay';
import { tenKy } from '@/core/nhan';
import { docSoDem, docTienTrieu, hienSo, hienTienTrieu } from '@/core/so';
import { useBanNhap } from '@/hooks/use-ban-nhap';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const KHOA = ['so-lieu-nen', 'cua-toi'];

export function SoLieuNenPage() {
  useTrang('Số liệu nền');
  const q = useQuery({
    queryKey: KHOA,
    queryFn: ({ signal }) => api.get<SoLieuNen>('/so-lieu-nen/cua-toi', { signal }),
    gcTime: 0,
  });
  return (
    <>
      <TieuDeTrang tieu="Số liệu nền" />
      <TaiDuLieu q={q}>{(d) => <NoiDung d={d} taiLai={() => void q.refetch()} />}</TaiDuLieu>
    </>
  );
}

function conLai(homNay: Ngay, han: Ngay): string {
  const n = Math.round((Date.parse(han) - Date.parse(homNay)) / 86_400_000);
  if (n === 0) return 'hạn nộp là hôm nay';
  return n > 0 ? `còn ${n} ngày` : `đã quá ${-n} ngày`;
}

interface Bieu {
  tien: string;
  don: string;
}

function NoiDung({ d, taiLai }: { d: SoLieuNen; taiLai: () => void }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const banDau: Bieu = {
    tien: d.conPhaiThuHoiNghin === null ? '' : hienTienTrieu(d.conPhaiThuHoiNghin),
    don: d.donTon === null ? '' : hienSo(d.donTon),
  };
  const [sua, setSua] = useState<Bieu | null>(null);
  const bieu = sua ?? banDau;
  const thayDoi = bieu.tien !== banDau.tien || bieu.don !== banDau.don;
  const [loiO, setLoiO] = useState<Record<string, string>>({});
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [hoi, setHoi] = useState(false);
  const ghi = useGui();
  // Ngày hôm nay theo máy chủ (không theo đồng hồ máy người dùng).
  const homNay = useQuery({
    queryKey: ['viec', 'cua-toi'],
    queryFn: ({ signal }) => api.get<ViecCuaDonVi>('/viec-cua-toi', { signal }),
  }).data?.homNay;
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);

  const nhap = useBanNhap<Bieu>('so-lieu-nen', {
    bat: d.duocSua && d.nhapSo,
    noiDung: thayDoi ? bieu : null,
    guiLuc: d.guiLuc,
    khoiPhuc: (x) =>
      setSua({
        tien: typeof x.tien === 'string' ? x.tien : banDau.tien,
        don: typeof x.don === 'string' ? x.don : banDau.don,
      }),
  });

  function doi(p: Partial<Bieu>) {
    setSua({ ...bieu, ...p });
    setThongBao(null);
  }

  /** Hai số đã đọc; null khi có ô gõ sai (lỗi hiện tại ô). */
  function docHaiSo() {
    const tien = docTienTrieu(bieu.tien);
    const don = docSoDem(bieu.don);
    setLoiO({
      ...(tien.ok ? {} : { conPhaiThuHoiNghin: tien.thongBao }),
      ...(don.ok ? {} : { donTon: don.thongBao }),
    });
    return tien.ok && don.ok ? { conPhaiThuHoiNghin: tien.giaTri, donTon: don.giaTri } : null;
  }

  function nhan(moi: SoLieuNen) {
    queryClient.setQueryData(KHOA, moi);
    nhap.xoa();
    setSua(null);
  }

  const luuNhap = (so: object, phienBan: number) =>
    api.put<SoLieuNen>('/so-lieu-nen/cua-toi', { phienBan, ...so });

  function luu() {
    const so = docHaiSo();
    if (!so) return;
    void ghi.chay(async () => {
      try {
        nhan(await luuNhap(so, d.phienBan));
        setThongBao('Đã lưu nháp số liệu.');
      } catch (e) {
        setLoiO(loiTheoO(e));
        throw e;
      }
    });
  }

  function gui() {
    setHoi(false);
    const so = d.nhapSo ? docHaiSo() : {};
    if (!so) return;
    void ghi.chay(async () => {
      let phienBan = d.phienBan;
      if (d.nhapSo && thayDoi) {
        const daLuu = await luuNhap(so, phienBan);
        nhan(daLuu);
        phienBan = daLuu.phienBan;
      }
      try {
        nhan(await api.post<SoLieuNen>('/so-lieu-nen/cua-toi/gui', { phienBan }));
        setThongBao('Đã gửi số liệu nền.');
      } catch (e) {
        // Người khác vừa sửa (409 CONFLICT) thì chờ người dùng bấm "Tải lại dữ liệu", không tự làm tiếp.
        // Bị giới hạn (429) thì không gọi thêm ngay.
        if (!(e instanceof ApiError && (e.code === 'CONFLICT' || e.status === 429))) taiLai();
        throw e;
      }
    });
  }

  const taiLaiHet = () => {
    ghi.xoaLoi();
    setLoiO({});
    nhap.xoa();
    setSua(null);
    taiLai();
  };

  return (
    <>
      <ChoBanNhap nhap={nhap}>
        <DongKyHan ky={tenKy(d.ky)} han={`Hạn nộp ${hienNgay(d.ky.hanNop)}${homNay ? `, ${conLai(homNay, d.ky.hanNop)}` : ''}`} />
        <p>
          <NhanTrangBaoCao trang={d.trangThai ?? 'NHAP'} daKhoa={d.daKhoa} />
          <DauHieuViec nopSauHan={d.nopSauHan} />
        </p>
        {d.guiLuc && <p>Gửi lúc {gioNgay(d.guiLuc)}.</p>}
        {d.yKienTraLai && (
          <ThongBao loai="loi" nhan="Phòng 2 trả lại">
            {d.traLaiLuc ? `Ngày ${gioNgay(d.traLaiLuc)}. ` : ''}
            {d.yKienTraLai}
          </ThongBao>
        )}
        {d.huyXacNhan && <DongHuyXacNhan ngay={ngayVN(d.huyXacNhan.luc)} lyDo={d.huyXacNhan.lyDo} />}
        {nhap.gioKhoiPhuc && (
          <DongKhoiPhucNhap
            gioLuu={nhap.gioKhoiPhuc}
            onBo={() => {
              nhap.xoa();
              setSua(null);
              setLoiO({});
            }}
          />
        )}

        <section className="khoi" aria-labelledby="phan-1">
          <h2 id="phan-1">Phần 1. Việc có thời hạn trong năm {d.ky.nam}</h2>
          <p>Bấm vào một việc để cập nhật. Mỗi việc gửi xác nhận riêng.</p>
          <DanhSachViec
            nhom={[{ tieu: 'Việc trong năm', viec: d.viecNam2026.map(dongViec) }]}
            onChon={(ma) => {
              const v = d.viecNam2026.find((x) => x.nhiemVu.ma === ma);
              if (v) void navigate(`/viec-cua-don-vi/${v.nhiemVu.id}`);
            }}
            rongChu="Đơn vị không có việc nào trong phần này."
          />
        </section>

        <Phan2 phan2={d.phan2} coLienKet />

        {d.nhapSo && (
          <section className="khoi" aria-labelledby="phan-3">
            <h2 id="phan-3">Phần 3. Hai số đến {hienNgay(d.ky.denNgay)}</h2>
            {d.duocSua ? (
              <>
                <p>Ô để trống nghĩa là chưa có số liệu. Không còn khoản nào, đơn nào thì nhập 0.</p>
                <OChu
                  id="nen-tien"
                  nhan="Số tiền còn phải thu hồi (triệu đồng)"
                  goiY="Ví dụ: 1.234,5"
                  inputMode="decimal"
                  value={bieu.tien}
                  loi={loiO.conPhaiThuHoiNghin}
                  onChange={(e) => doi({ tien: e.target.value })}
                />
                <OChu
                  id="nen-don"
                  nhan="Số đơn còn tồn (đơn)"
                  goiY="Ví dụ: 12"
                  inputMode="numeric"
                  value={bieu.don}
                  loi={loiO.donTon}
                  onChange={(e) => doi({ don: e.target.value })}
                />
                {nhap.gioLuu && <DongLuuNhap gioLuu={nhap.gioLuu} />}
              </>
            ) : (
              <KhoiThongTin
                dong={[
                  {
                    nhan: 'Số tiền còn phải thu hồi (triệu đồng)',
                    giaTri: d.conPhaiThuHoiNghin === null ? 'Chưa có số liệu' : banDau.tien,
                  },
                  { nhan: 'Số đơn còn tồn', giaTri: d.donTon === null ? 'Chưa có số liệu' : banDau.don },
                ]}
              />
            )}
          </section>
        )}

        {thongBao && (
          <div ref={oXong} tabIndex={-1}>
            <ThongBao loai="dat">{thongBao}</ThongBao>
          </div>
        )}
        <LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />

        {d.duocSua && (
          <>
            <KiemTraGui
              loi={d.thieu.map((t) => ({
                noiDung: t.thongBao,
                lien:
                  t.ma === 'THIEU_SO_TIEN'
                    ? { nhan: 'Đi tới ô số tiền', href: '#nen-tien' }
                    : t.ma === 'THIEU_DON_TON'
                      ? { nhan: 'Đi tới ô số đơn', href: '#nen-don' }
                      : t.ma.startsWith('CHUA_KHAI_')
                        ? { nhan: 'Đi tới phần 2', href: '#phan-2' }
                        : { nhan: 'Đi tới phần 1', href: '#phan-1' },
              }))}
              canh={thayDoi ? [{ noiDung: "Có nội dung chưa lưu. Bấm 'Lưu nháp' để kiểm tra lại." }] : []}
              dat={d.thieu.length === 0 ? [{ noiDung: 'Đã đủ điều kiện gửi.' }] : []}
            />
            <DaiGuiDinh
              tomTat={d.thieu.length > 0 ? `${d.thieu.length} mục còn thiếu` : 'Đủ điều kiện gửi'}
              nutLuu={
                d.nhapSo ? (
                  <Nut dangXuLy={ghi.dangGui} onClick={luu}>
                    Lưu nháp
                  </Nut>
                ) : undefined
              }
              nutGui={
                <Nut
                  bien="chinh"
                  dangXuLy={ghi.dangGui}
                  khoa={d.thieu.length > 0}
                  lyDoKhoa={d.thieu.length > 0 ? 'Còn mục chưa đạt' : undefined}
                  onClick={() => {
                    if (!d.nhapSo || docHaiSo()) setHoi(true);
                  }}
                >
                  Gửi số liệu nền
                </Nut>
              }
            />
          </>
        )}
        <HopXacNhan
          mo={hoi}
          tieu="Gửi số liệu nền?"
          nhanNutNguyHiem="Gửi số liệu nền"
          bienXacNhan="chinh"
          onHuy={() => setHoi(false)}
          onXacNhan={gui}
        >
          {d.nhapSo
            ? 'Sau khi gửi, không sửa được hai số cho tới khi Phòng 2 trả lại.'
            : 'Sau khi gửi, không sửa được phần đã khai cho tới khi Phòng 2 trả lại.'}
        </HopXacNhan>
      </ChoBanNhap>
    </>
  );
}
