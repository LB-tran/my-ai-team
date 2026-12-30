/* So sánh hai mục; Phòng 2 gộp hoặc giữ riêng (ARCHITECTURE.md mục 19.3.8, 19.6.3). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { usePhien } from '@app/lib/phien';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { dongLichSu, GOC_BAN, ngayHoacTrong, tenDiaBan } from '@/components/tai-san/chung';
import { MinhChungTaiSan } from '@/components/tai-san/minh-chung-tai-san';
import { chuPhuongAn } from '@/components/tai-san/xem-muc';
import { LoiGhi } from '@/components/viec/loi-ghi';
import { HopXacNhan, LichSuTaiSan, SoSanhTaiSan, TieuDeTrang } from '@/components/ui';
import type { TaiSanChiTietBan } from '@/core/kieu';
import { TEN_LOAI_TAI_SAN, TEN_TINH_TRANG_TAI_SAN } from '@/core/nhan';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';
import { TrangKhongTimThayPage } from './trang-loi';

const LA_ID = /^[1-9]\d{0,8}$/;

export function TaiSanSoSanhPage() {
  const [tham] = useSearchParams();
  const a = tham.get('a') ?? '';
  const b = tham.get('b') ?? '';
  if (!LA_ID.test(a) || !LA_ID.test(b) || a === b) return <TrangKhongTimThayPage />;
  return <HaiMuc key={`${a}-${b}`} a={Number(a)} b={Number(b)} />;
}

function useMuc(id: number) {
  return useQuery({
    queryKey: ['tai-san-ban', 'muc', id],
    queryFn: ({ signal }) => api.get<TaiSanChiTietBan>(`/tai-san/${id}`, { signal }),
    gcTime: 0,
  });
}

function HaiMuc({ a, b }: { a: number; b: number }) {
  useTrang('So sánh hai mục', 'tai-san-so-sanh');
  const qa = useMuc(a);
  const qb = useMuc(b);
  const khong = (e: unknown) => e instanceof ApiError && e.status === 404;
  if (khong(qa.error) || khong(qb.error)) return <TrangKhongTimThayPage />;
  return (
    <>
      <TieuDeTrang tieu="So sánh hai mục" />
      <Link className="lien-ket-dong" to={`${GOC_BAN}?the=trung`}>
        Về danh sách có thể trùng
      </Link>
      <TaiDuLieu q={qa}>
        {(ma) => (
          <TaiDuLieu q={qb}>
            {(mb) => (
              <NoiDung
                a={ma}
                b={mb}
                taiLai={() => {
                  void qa.refetch();
                  void qb.refetch();
                }}
              />
            )}
          </TaiDuLieu>
        )}
      </TaiDuLieu>
    </>
  );
}

/** Lý do không gộp được `gop` vào `giu`; null khi đủ điều kiện (mục 19.3.8). Máy chủ vẫn kiểm lại. */
function lyDoKhongGop(giu: TaiSanChiTietBan, gop: TaiSanChiTietBan): string | null {
  if (giu.loai !== gop.loai) return 'Hai mục khác loại';
  for (const m of [giu, gop]) {
    if (m.daBo) return `Mục ${m.ma} đã bỏ`;
    if (m.daGop) return `Mục ${m.ma} đã gộp`;
  }
  if (giu.loai === 'NHA_DAT' && giu.diaBan[0]?.id !== gop.diaBan[0]?.id) return 'Nhà, đất ở hai xã, phường khác nhau';
  if (gop.mucDaGop.length > 0) return `${gop.ma} đang nhận mục gộp: hãy giữ ${gop.ma}`;
  return null;
}

function NoiDung({ a, b, taiLai }: { a: TaiSanChiTietBan; b: TaiSanChiTietBan; taiLai: () => void }) {
  const { coQuyenHan } = usePhien();
  const duyet = coQuyenHan('tham_dinh.thuc_hien');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const ghi = useGui();
  const [chon, setChon] = useState('');
  const [hoi, setHoi] = useState<'gop' | 'giu' | null>(null);
  const giu = chon === String(a.id) ? a : chon === String(b.id) ? b : null;
  const gop = giu === a ? b : a;
  // Chưa chọn: hai chiều đều không gộp được thì nói lý do thật, không thì nhắc chọn.
  const chieuXuoi = lyDoKhongGop(a, b);
  const lyDo = giu ? lyDoKhongGop(giu, gop) : chieuXuoi && lyDoKhongGop(b, a) ? chieuXuoi : 'Chọn mục giữ lại';

  const truong = (nhan: string, lay: (m: TaiSanChiTietBan) => string) => ({
    nhan,
    a: lay(a),
    b: lay(b),
    khac: lay(a) !== lay(b),
  });
  const chuMinhChung = (m: TaiSanChiTietBan) =>
    m.minhChung.map((c) => `${c.loai}|${c.soVanBan ?? ''}|${c.ngayVanBan ?? ''}|${c.tep?.tenGoc ?? ''}`).join(';');

  function thucHien() {
    const viec = hoi;
    setHoi(null);
    if (viec === 'gop' && giu) {
      void ghi.chay(async () => {
        await api.post('/tham-dinh/tai-san/gop', {
          giuId: giu.id,
          gopId: gop.id,
          phienBanGiu: giu.phienBan,
          phienBanGop: gop.phienBan,
        });
        queryClient.removeQueries({ queryKey: ['tai-san-ban'], type: 'inactive' });
        void queryClient.invalidateQueries({ queryKey: ['tai-san-ban'], refetchType: 'none' });
        void navigate(`${GOC_BAN}/${giu.id}`, { replace: true, state: { thongBao: `Đã gộp ${gop.ma} vào ${giu.ma}.` } });
      });
    } else if (viec === 'giu') {
      void ghi.chay(async () => {
        await api.post('/tham-dinh/tai-san/giu-rieng', { aId: a.id, bId: b.id });
        void queryClient.invalidateQueries({ queryKey: ['tai-san-ban'], refetchType: 'none' });
        void navigate(`${GOC_BAN}/${a.id}`, { replace: true, state: { thongBao: `Đã giữ riêng ${a.ma} và ${b.ma}.` } });
      });
    }
  }

  return (
    <>
      <SoSanhTaiSan
        anTieuDe
        tieuA={a.ma}
        tieuB={b.ma}
        truong={[
          truong('Loại', (m) => TEN_LOAI_TAI_SAN[m.loai]),
          truong('Tên', (m) => m.ten),
          truong('Địa bàn (xã, phường)', (m) => tenDiaBan(m).join('; ')),
          truong('Đơn vị phải xử lý', (m) => m.donVi.ten),
          truong('Hiện trạng, nguyên nhân', (m) => m.hienTrang),
          truong('Phương án xử lý', chuPhuongAn),
          truong('Hạn xử lý xong', (m) => ngayHoacTrong(m.hanXuLy) || 'Chưa có'),
          truong('Ngày xử lý xong', (m) => ngayHoacTrong(m.ngayXuLyXong) || 'Chưa có'),
          truong('Tình trạng', (m) => TEN_TINH_TRANG_TAI_SAN[m.tinhTrang]),
          {
            nhan: 'Minh chứng',
            a: <MinhChungTaiSan mucId={a.id} minhChung={a.minhChung} />,
            b: <MinhChungTaiSan mucId={b.id} minhChung={b.minhChung} />,
            khac: chuMinhChung(a) !== chuMinhChung(b),
          },
          {
            nhan: 'Lịch sử',
            a: <LichSuTaiSan tienTo={`so-sanh-a`} dong={dongLichSu(a.lichSu)} />,
            b: <LichSuTaiSan tienTo={`so-sanh-b`} dong={dongLichSu(b.lichSu)} />,
            khac: false,
          },
        ]}
        chonGiu={
          duyet
            ? { gia: chon, onDoi: setChon, luaChon: [a, b].map((m) => ({ gia: String(m.id), nhan: `${m.ma} · ${m.ten}` })) }
            : undefined
        }
        coGop={duyet ? lyDo === null : undefined}
        lyDoKhongGop={lyDo ?? undefined}
        onGop={() => setHoi('gop')}
        onGiuRieng={() => setHoi('giu')}
      />
      {/* Đặt ngay dưới hai nút: trang dài, lỗi ở đầu trang thì người bấm không thấy. */}
      <LoiGhi loi={ghi.loi} onTaiLai={taiLai} />
      <HopXacNhan
        mo={hoi !== null}
        tieu={hoi === 'gop' ? 'Gộp hai mục?' : 'Giữ riêng hai mục?'}
        nhanNutNguyHiem={hoi === 'gop' ? 'Gộp hai mục' : 'Giữ riêng'}
        bienXacNhan="chinh"
        onHuy={() => setHoi(null)}
        onXacNhan={thucHien}
      >
        {hoi === 'gop' && giu
          ? `Mục ${gop.ma} sẽ gộp vào ${giu.ma}. Không mục nào bị xóa; lịch sử của cả hai được giữ. Hủy gộp được.`
          : 'Hai mục sẽ không còn bị cảnh báo có thể trùng.'}
      </HopXacNhan>
    </>
  );
}
