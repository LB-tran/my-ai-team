/* Quản trị biểu số liệu (ARCHITECTURE.md mục 21.4). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { laNguoiKhacSua, LoiQuanTri } from '@/components/quan-tri/chung';
import { ngayVN } from '@/components/viec/hien-viec';
import { loiTheoO } from '@/components/viec/loi-ghi';
import { BangDanhMuc, BieuOSoLieuQuanTri, HopXacNhan, KhoiAnhHuong, Nut, ThongBao, ThongBaoCoNguoiSua, TieuDeTrang } from '@/components/ui';
import type { GiaTriOSo } from '@/components/ui';
import { CAU_O_HE_THONG, DON_VI_TINH_TIEN, kiemChiTieu } from '@/core/danh-muc';
import type { NoiDungChiTieu } from '@/core/danh-muc';
import type { BieuSoLieuQuanTri, ChiTieuQuanTri, XemTruocChiTieu } from '@/core/kieu-quan-tri';
import { TEN_BIEU_SO_RIENG } from '@/core/nhan';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const KHOA = ['quan-tri', 'chi-tieu'];
const CAC_BIEU = ['CHUNG', 'CONG_AN', 'VIEN_KIEM_SAT', 'TOA_AN'] as const;

export function BieuSoLieuPage() {
  useTrang('Biểu số liệu');
  const queryClient = useQueryClient();
  const q = useQuery({
    queryKey: KHOA,
    queryFn: ({ signal }) => api.get<BieuSoLieuQuanTri>('/quan-tri/chi-tieu', { signal }),
  });
  // 'moi': đang thêm ô.
  const [sua, setSua] = useState<number | 'moi' | null>(null);
  const [hoi, setHoi] = useState<{ o: ChiTieuQuanTri; an: boolean } | null>(null);
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [biSua, setBiSua] = useState(false);
  const ghi = useGui();
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);
  const lamMoi = () => queryClient.invalidateQueries();

  function xong(cau: string) {
    setBiSua(false);
    setSua(null);
    setThongBao(cau);
    void lamMoi();
  }

  function mo(x: number | 'moi') {
    setThongBao(null);
    ghi.xoaLoi();
    setSua(x);
  }

  function doiAn() {
    const h = hoi;
    if (!h) return;
    setThongBao(null);
    void ghi
      .chay(async () => {
        try {
          await api.post(`/quan-tri/chi-tieu/${h.o.id}/${h.an ? 'an' : 'hien'}`, { phienBan: h.o.phienBan });
        } catch (e) {
          if (laNguoiKhacSua(e)) await lamMoi();
          throw e;
        }
        xong(h.an ? `Đã ẩn ô ${h.o.ma}.` : `Đã hiện lại ô ${h.o.ma}.`);
      })
      .finally(() => setHoi(null));
  }

  return (
    <>
      <TieuDeTrang tieu="Biểu số liệu" />
      <ThanhQuanTri />
      {thongBao && (
        <div ref={oXong} tabIndex={-1}>
          <ThongBao loai="dat">{thongBao}</ThongBao>
        </div>
      )}
      <LoiQuanTri loi={ghi.loi} />
      {biSua && sua !== null && <ThongBaoCoNguoiSua />}
      <TaiDuLieu q={q}>
        {(d) => {
          if (sua !== null) {
            const o = sua === 'moi' ? null : (d.chiTieu.find((c) => c.id === sua) ?? null);
            return (
              <BieuO
                key={`${sua}:${o?.phienBan ?? 0}`}
                o={o}
                d={d}
                onXong={xong}
                onNguoiKhacSua={() => {
                  setBiSua(true);
                  void lamMoi();
                }}
                onHuy={() => {
                  setBiSua(false);
                  setSua(null);
                }}
              />
            );
          }
          return (
            <>
              <p>Ẩn ô, không xóa. Ô mới chỉ tính từ kỳ bắt đầu.</p>
              <Nut bien="chinh" onClick={() => mo('moi')}>
                Thêm ô số liệu
              </Nut>
              {CAC_BIEU.map((b) => {
                const ds = d.chiTieu.filter((c) => (c.bieuSoRieng ?? 'CHUNG') === b);
                const tieu = b === 'CHUNG' ? 'Số chung' : `Số riêng: ${TEN_BIEU_SO_RIENG[b]}`;
                return (
                  <section key={b} className="khoi">
                    <h2>{tieu}</h2>
                    <BangDanhMuc
                      tieu={tieu}
                      cot={['Đơn vị tính', 'Đơn vị có số']}
                      rong="Biểu này chưa có ô nào."
                      dong={ds.map((c) => ({
                        id: String(c.id),
                        ma: c.ma,
                        nhan: c.ten,
                        phu: c.tuKy ? `Tính từ ${c.tuKy.ten}` : undefined,
                        o: [c.donViTinh, `${c.soDonViCoSo} đơn vị`],
                        anTuLuc: c.anTuLuc ? ngayVN(c.anTuLuc) : null,
                        khongAnDuoc: c.laHeThong ? CAU_O_HE_THONG : undefined,
                        onSua: () => mo(c.id),
                        onAn: () => setHoi({ o: c, an: true }),
                        onHien: () => setHoi({ o: c, an: false }),
                      }))}
                    />
                  </section>
                );
              })}
            </>
          );
        }}
      </TaiDuLieu>
      <HopXacNhan
        mo={hoi !== null}
        tieu={hoi?.an ? `Ẩn ô ${hoi.o.ma}?` : `Hiện lại ô ${hoi?.o.ma ?? ''}?`}
        nhanNutNguyHiem={hoi?.an ? 'Ẩn ô' : 'Hiện lại'}
        bienXacNhan={hoi?.an ? 'nguy' : 'chinh'}
        dangXuLy={ghi.dangGui}
        onHuy={() => setHoi(null)}
        onXacNhan={doiAn}
      >
        {hoi?.o.soDonViCoSo ?? 0} đơn vị đã có số ở ô này. Số đã nhập được giữ nguyên.
      </HopXacNhan>
    </>
  );
}

function BieuO({
  o,
  d,
  onXong,
  onNguoiKhacSua,
  onHuy,
}: {
  o: ChiTieuQuanTri | null;
  d: BieuSoLieuQuanTri;
  onXong: (cau: string) => void;
  onNguoiKhacSua: () => void;
  onHuy: () => void;
}) {
  const [gia, setGia] = useState<GiaTriOSo>(() => ({
    ma: o?.ma ?? d.maKeTiep.CHUNG ?? '',
    ten: o?.ten ?? '',
    donViTinh: o?.donViTinh ?? '',
    kieu: o?.kieu ?? 'DEM',
    canCu: o?.canCu ?? '',
    aiBao: o?.aiBao ?? '',
    bieu: o?.bieuSoRieng ?? 'CHUNG',
    kyBatDau: String(d.kyBatDau.macDinhId ?? ''),
  }));
  const [loi, setLoi] = useState<Record<string, string>>({});
  const [anhHuong, setAnhHuong] = useState<XemTruocChiTieu | null>(null);
  const ghi = useGui();
  const oDau = useGiuTieuDiem<HTMLHeadingElement>('mo');
  const oAnhHuong = useGiuTieuDiem<HTMLDivElement>(anhHuong ? `${anhHuong.soDonViPhaiNhap}:${anhHuong.soDonViDaGui}` : null);

  const bieuSoRieng = gia.bieu === 'CHUNG' ? null : gia.bieu;

  function doi<K extends keyof GiaTriOSo>(truong: K, giaTri: GiaTriOSo[K]) {
    setGia((g) => {
      const moi = { ...g, [truong]: giaTri };
      // Ô tiền luôn tính theo triệu đồng.
      if (moi.kieu === 'TIEN') moi.donViTinh = DON_VI_TINH_TIEN;
      // Đổi biểu thì đổi mã gợi ý, nếu người dùng chưa gõ mã riêng.
      if (truong === 'bieu' && g.ma === (d.maKeTiep[g.bieu] ?? '')) moi.ma = d.maKeTiep[moi.bieu] ?? '';
      return moi;
    });
    setAnhHuong(null);
  }

  function docBieu(): NoiDungChiTieu | null {
    const kq = kiemChiTieu({
      ma: gia.ma,
      ten: gia.ten,
      donViTinh: gia.donViTinh,
      kieu: gia.kieu,
      bieuSoRieng,
      canCu: gia.canCu,
      aiBao: gia.aiBao.trim() === '' ? null : gia.aiBao,
    });
    const ra = Object.fromEntries(kq.loi.map((l) => [l.path, l.message]));
    if (!o && gia.kyBatDau === '') ra.tuKyId = 'Chọn kỳ bắt đầu.';
    setLoi(ra);
    return Object.keys(ra).length > 0 ? null : kq.giaTri;
  }

  function guiLen(lenh: () => Promise<void>) {
    void ghi.chay(async () => {
      try {
        await lenh();
      } catch (e) {
        setLoi(loiTheoO(e));
        if (laNguoiKhacSua(e)) onNguoiKhacSua();
        throw e;
      }
    });
  }

  function xemTruoc() {
    ghi.xoaLoi();
    setAnhHuong(null);
    if (!docBieu()) return;
    guiLen(async () =>
      setAnhHuong(
        await api.post<XemTruocChiTieu>('/quan-tri/chi-tieu/xem-truoc', { bieuSoRieng, tuKyId: Number(gia.kyBatDau) }),
      ),
    );
  }

  function luu() {
    const n = docBieu();
    if (!n) return;
    guiLen(async () => {
      const c = o
        ? await api.put<ChiTieuQuanTri>(`/quan-tri/chi-tieu/${o.id}`, { ...n, phienBan: o.phienBan })
        : await api.post<ChiTieuQuanTri>('/quan-tri/chi-tieu', { ...n, tuKyId: Number(gia.kyBatDau) });
      onXong(o ? `Đã lưu ô ${c.ma}.` : `Đã thêm ô ${c.ma}.`);
    });
  }


  return (
    <div className="chong-khoi">
      <h2 ref={oDau} tabIndex={-1}>
        {o ? `Sửa ô ${o.ma}` : 'Thêm ô số liệu'}
      </h2>
      {o?.laHeThong && <ThongBao loai="luu-y">{CAU_O_HE_THONG}</ThongBao>}
      <BieuOSoLieuQuanTri
        gia={gia}
        loi={loi}
        kyChon={[
          ...(d.kyBatDau.macDinhId === null ? [{ id: '', nhan: 'Chọn kỳ' }] : []),
          ...d.kyBatDau.cacKy.map((k) => ({ id: String(k.id), nhan: k.ten })),
        ]}
        laThem={o === null}
        maGoiY={o ? undefined : (d.maKeTiep[gia.bieu] ?? undefined)}
        onDoi={doi}
      />
      {/* Các ô chọn của biểu không hiện được lỗi ngay tại ô. */}
      {Object.entries(loi)
        .filter(([k]) => !['ma', 'ten', 'donViTinh', 'canCu', 'aiBao'].includes(k))
        .map(([k, v]) => (
          <ThongBao key={k} loai="loi">
            {v}
          </ThongBao>
        ))}
      <LoiQuanTri loi={ghi.loi} />
      {o ? (
        <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={luu}>
          Lưu
        </Nut>
      ) : anhHuong ? (
        <div ref={oAnhHuong} tabIndex={-1} className="chong-khoi">
          <KhoiAnhHuong
            dong={[`${anhHuong.soDonViPhaiNhap} đơn vị phải nhập ô này.`]}
            canhBao={anhHuong.cau}
          />
          <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={luu}>
            Lưu
          </Nut>
        </div>
      ) : (
        <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={xemTruoc}>
          Xem trước ảnh hưởng
        </Nut>
      )}
      <Nut onClick={onHuy}>Hủy</Nut>
    </div>
  );
}
