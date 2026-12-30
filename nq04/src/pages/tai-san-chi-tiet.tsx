/* Chi tiết một mục cho người của Ban (ARCHITECTURE.md mục 19.6.3); Phòng 2 hủy gộp, bỏ quyết định giữ riêng. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { usePhien } from '@app/lib/phien';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { dongLichSu, GOC_BAN } from '@/components/tai-san/chung';
import { MinhChungTaiSan } from '@/components/tai-san/minh-chung-tai-san';
import { XemMuc } from '@/components/tai-san/xem-muc';
import { LoiGhi } from '@/components/viec/loi-ghi';
import { DongDaGopVao, HopXacNhan, KhoiMucDaGop, LichSuTaiSan, LoiNhacMat, Nut, OVietTiep, ThongBao, TieuDeTrang, soVi } from '@/components/ui';
import type { TaiSanChiTietBan, TaiSanTomTat } from '@/core/kieu';
import { kiemLyDo, LY_DO_TOI_DA } from '@/core/tai-san';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';
import { TrangKhongTimThayPage } from './trang-loi';

export function TaiSanChiTietPage() {
  const { id = '' } = useParams();
  if (!/^[1-9]\d{0,8}$/.test(id)) return <TrangKhongTimThayPage />;
  return <ChiTiet key={id} id={Number(id)} />;
}

function ChiTiet({ id }: { id: number }) {
  const q = useQuery({
    queryKey: ['tai-san-ban', 'muc', id],
    queryFn: ({ signal }) => api.get<TaiSanChiTietBan>(`/tai-san/${id}`, { signal }),
    gcTime: 0,
  });
  const state = useLocation().state as { thongBao?: string } | null;
  const [thongBao, setThongBao] = useState<string | null>(state?.thongBao ?? null);
  useTrang(q.data ? `Mục ${q.data.ma}` : 'Mục dự án, nhà đất', 'tai-san-chi-tiet');
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);

  if (q.error instanceof ApiError && q.error.status === 404) return <TrangKhongTimThayPage />;
  return (
    <>
      <TieuDeTrang tieu={q.data ? `Mục ${q.data.ma}` : 'Mục dự án, nhà đất'} />
      <Link className="lien-ket-dong" to={GOC_BAN}>
        Về danh mục toàn tỉnh
      </Link>
      {thongBao && (
        <div ref={oXong} tabIndex={-1}>
          <ThongBao loai="dat">{thongBao}</ThongBao>
        </div>
      )}
      <TaiDuLieu q={q}>{(m) => <NoiDung m={m} onXong={setThongBao} taiLai={() => void q.refetch()} />}</TaiDuLieu>
    </>
  );
}

function NoiDung({
  m,
  onXong,
  taiLai,
}: {
  m: TaiSanChiTietBan;
  /** null: xóa câu báo thành công của lần trước. */
  onXong: (cau: string | null) => void;
  taiLai: () => void;
}) {
  const { coQuyenHan } = usePhien();
  const duyet = coQuyenHan('tham_dinh.thuc_hien');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const ghi = useGui();
  const giuRieng = useGui();
  const [hoi, setHoi] = useState(false);
  const [lyDo, setLyDo] = useState('');
  const [loiLyDo, setLoiLyDo] = useState<string | null>(null);

  async function lamMoi(cau: string) {
    await queryClient.invalidateQueries({ queryKey: ['tai-san-ban'] });
    onXong(cau);
  }

  function huyGop() {
    const kq = kiemLyDo(lyDo, 'Ghi lý do hủy gộp.');
    setLoiLyDo(kq.loi[0]?.message ?? null);
    if (!kq.giaTri) return;
    const giaTri = kq.giaTri;
    setHoi(false);
    onXong(null);
    giuRieng.xoaLoi();
    void ghi.chay(async () => {
      await api.post(`/tham-dinh/tai-san/${m.id}/huy-gop`, { phienBan: m.phienBan, lyDo: giaTri });
      await lamMoi('Đã hủy gộp.');
    });
  }

  const boGiuRieng = (kia: TaiSanTomTat) => {
    onXong(null);
    ghi.xoaLoi();
    void giuRieng.chay(async () => {
      await api.xoa('/tham-dinh/tai-san/giu-rieng', { body: { aId: m.id, bId: kia.id } });
      await lamMoi(`Đã bỏ quyết định giữ riêng với ${kia.ma}.`);
    });
  };

  const soSanh = (kia: TaiSanTomTat) => void navigate(`${GOC_BAN}/so-sanh?a=${m.id}&b=${kia.id}`);

  return (
    <>
      <section className="khoi" aria-label="Nội dung mục">
        {m.daGop && m.gopVaoMa && (
          <>
            <DongDaGopVao
              maGiu={m.gopVaoMa}
              onHuyGop={
                duyet
                  ? () => {
                      setLyDo('');
                      setLoiLyDo(null);
                      onXong(null);
                      setHoi(true);
                    }
                  : undefined
              }
            />
            {m.gopVaoId !== null && <Link to={`${GOC_BAN}/${m.gopVaoId}`}>Mở mục {m.gopVaoMa}</Link>}
          </>
        )}
        <LoiGhi loi={ghi.loi} onTaiLai={taiLai} />
        <XemMuc m={m} />
        <h2>Minh chứng</h2>
        <MinhChungTaiSan mucId={m.id} minhChung={m.minhChung} />
        <LichSuTaiSan tienTo={`muc-${m.id}`} dong={dongLichSu(m.lichSu)} />
      </section>
      <KhoiMucDaGop
        tienTo={`muc-${m.id}`}
        dong={m.mucDaGop.map((g) => ({
          ma: g.ma,
          ten: g.ten,
          donViKhai: g.donVi.ten,
          noiDung: <XemMuc m={g} />,
          minhChung: <MinhChungTaiSan mucId={g.id} minhChung={g.minhChung} />,
          lichSu: <LichSuTaiSan tienTo={`muc-${g.id}`} capTieuDe={4} dong={dongLichSu(g.lichSu)} />,
        }))}
      />
      {m.coTheTrung.length > 0 && (
        <section className="khoi" aria-labelledby="co-the-trung">
          <h2 id="co-the-trung">Có thể trùng với</h2>
          {/* Bọc ngoài để ghi chú phía dưới cách danh sách theo khoảng cách chung của khối. */}
          <div>
            <ul>
              {m.coTheTrung.map((x) => (
                <li key={x.id}>
                  <p>
                    <Link to={`${GOC_BAN}/${x.id}`}>{x.ma}</Link> {x.ten} ({x.donVi.ten})
                  </p>
                  <Nut onClick={() => soSanh(x)}>So sánh</Nut>
                </li>
              ))}
            </ul>
          </div>
          {m.coTheTrungTong > m.coTheTrung.length && (
            <ThongBao loai="luu-y">
              Chỉ hiện {m.coTheTrung.length} mục đầu trong {soVi(m.coTheTrungTong)} mục có thể trùng. Xem đủ ở thẻ "Có thể
              trùng" của trang Dự án, nhà đất toàn tỉnh.
            </ThongBao>
          )}
          {m.coTheTrungChuaDoHet && (
            <ThongBao loai="luu-y">
              Danh mục rất lớn nên máy mới dò được một phần. Danh sách trên đây có thể chưa đủ.
            </ThongBao>
          )}
        </section>
      )}
      {m.coTheTrung.length === 0 && m.coTheTrungChuaDoHet && (
        <ThongBao loai="luu-y">
          Danh mục rất lớn nên máy mới dò được một phần. Danh sách trên đây có thể chưa đủ.
        </ThongBao>
      )}
      {m.giuRiengVoi.length > 0 && (
        <section className="khoi" aria-labelledby="giu-rieng">
          <h2 id="giu-rieng">Đã giữ riêng với</h2>
          <LoiGhi loi={giuRieng.loi} onTaiLai={taiLai} />
          <ul>
            {m.giuRiengVoi.map((x) => (
              <li key={x.id}>
                <p>
                  <Link to={`${GOC_BAN}/${x.id}`}>{x.ma}</Link> {x.ten} ({x.donVi.ten})
                </p>
                {duyet && (
                  <Nut dangXuLy={giuRieng.dangGui} onClick={() => boGiuRieng(x)}>
                    Bỏ quyết định giữ riêng
                  </Nut>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <HopXacNhan mo={hoi} tieu="Hủy gộp?" nhanNutNguyHiem="Hủy gộp" onHuy={() => setHoi(false)} onXacNhan={huyGop}>
        <OVietTiep
          nhan="Lý do hủy gộp (bắt buộc)"
          toiDa={LY_DO_TOI_DA}
          value={lyDo}
          loi={loiLyDo ?? undefined}
          onChange={(e) => setLyDo(e.target.value)}
        />
        <LoiNhacMat gon />
      </HopXacNhan>
    </>
  );
}
