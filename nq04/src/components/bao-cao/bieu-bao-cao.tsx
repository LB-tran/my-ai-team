/* Biểu nhập báo cáo quý của đơn vị (ARCHITECTURE.md mục 18.6; GIAO-DIEN.md mục 20.14). */
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { api, ApiError } from '@app/lib/api-client';
import type { BaoCaoLuu } from '@app/lib/api-types';
import {
  DaiGuiDinh,
  DongHuyXacNhan,
  DongKhoiPhucNhap,
  DongLuuNhap,
  HopXacNhan,
  KhoiBaoCao,
  KhoiKetQuaViec,
  KhoiSoTuTinh,
  KiemTraGui,
  Nut,
  OChu,
  ONgay,
  OSoBaoCao,
  OVietMuc12,
  ThongBao,
} from '@/components/ui';
import { gioNgay, ngayVN } from '@/components/viec/hien-viec';
import { LoiGhi, loiTheoO } from '@/components/viec/loi-ghi';
import { NGUOI_LAP_TOI_DA, SDT_TOI_DA, SO_BAO_CAO_TOI_DA } from '@/core/bao-cao';
import type { BaoCaoQuy, KetQuaKiemTra, ChuaGuiDuocVi, MucKiemTra } from '@/core/kieu';
import { ChoBanNhap } from '@/components/chung/cho-ban-nhap';
import { useBanNhap } from '@/hooks/use-ban-nhap';
import { useChanRoiTrang } from '@/hooks/use-chan-roi-trang';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { bieuTuMayChu, docBieu, ghepBanNhap, hienGiaTriO, mucTuTinh } from './bieu';
import type { Bieu, OGo } from './bieu';
import { dichCua, diToi, kiemBieu } from './kiem-tra';
import { TepBaoCao } from './tep-bao-cao';

interface Props {
  d: BaoCaoQuy;
  khoaTruyVan: readonly unknown[];
  onTaiLai: () => void;
  onDaGui: () => void;
  /** Kỳ vừa bị khóa khi đang nhập; `giuNhap`: nội dung đang gõ đã cất được vào bản nháp. */
  onKyKhoa: (giuNhap: boolean) => void;
}

export function BieuBaoCao({ d, khoaTruyVan, onTaiLai, onDaGui, onKyKhoa }: Props) {
  const queryClient = useQueryClient();
  const banDau = bieuTuMayChu(d);
  const [sua, setSua] = useState<Bieu | null>(null);
  const bieu = sua ?? banDau;
  const thayDoi = JSON.stringify(bieu) !== JSON.stringify(banDau);
  const [loiMayChu, setLoiMayChu] = useState<Record<string, string>>({});
  const [daBamDiToi, setDaBamDiToi] = useState(false);
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [canhGui, setCanhGui] = useState<string | null>(null);
  const [hoi, setHoi] = useState(false);
  const [dangTaiTep, setDangTaiTep] = useState(false);
  const ghi = useGui();
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);
  // Biểu mới nhất, để biết người dùng có gõ tiếp trong lúc đang lưu không.
  const moiNhat = useRef(sua);
  moiNhat.current = sua;

  const nhap = useBanNhap<Bieu>(`bao-cao:${d.ky.id}`, {
    bat: d.duocSua,
    noiDung: thayDoi ? bieu : null,
    guiLuc: d.guiLuc,
    khoiPhuc: (x) => setSua(ghepBanNhap(banDau, x)),
  });
  // Nội dung gõ dở đã có bản nháp; chỉ chặn rời trang khi đang tải tệp.
  const chan = useChanRoiTrang(dangTaiTep);

  const doc = docBieu(bieu, d);
  const kiem = kiemBieu(d, bieu, banDau, doc);
  const chuaGui = d.chuaGuiDuocVi;

  function doi(p: Partial<Bieu>) {
    setSua({ ...bieu, ...p });
    setLoiMayChu({});
    setThongBao(null);
    setCanhGui(null);
  }
  function doiO(ma: string, p: Partial<OGo>) {
    doi({ so: { ...bieu.so, [ma]: { ...bieu.so[ma]!, ...p } } });
  }

  function capNhat(moi: BaoCaoQuy) {
    queryClient.setQueryData(khoaTruyVan, moi);
    void queryClient.invalidateQueries({ queryKey: ['bao-cao', 'ds'] });
  }

  const duong = `/bao-cao-quy/cua-toi/${d.ky.id}`;

  async function guiLenNhap(): Promise<BaoCaoQuy> {
    const dangSua = moiNhat.current;
    const than: BaoCaoLuu = { phienBan: d.phienBan, ...doc.gui };
    const moi = await api.put<BaoCaoQuy>(duong, than);
    capNhat(moi);
    if (moiNhat.current === dangSua) {
      nhap.xoa();
      setSua(null);
    }
    return moi;
  }

  /** Ô sai dạng: không gửi lệnh lưu, đưa tới ô đầu tiên. */
  function chanSaiDang(): boolean {
    const dau = Object.keys(doc.saiDang)[0];
    if (dau === undefined) return false;
    setCanhGui('Chưa lưu được: còn ô ghi chưa đúng. Sửa ô báo lỗi rồi lưu lại. Nội dung đang gõ vẫn giữ trong bản nháp.');
    const dich = dichCua(dau, bieu);
    if (dich) diToi(dich.id);
    return true;
  }

  /** Cất nội dung đang gõ trước, rồi mới nạp lại để biểu chuyển sang chỉ xem. */
  async function kyBiKhoa() {
    onKyKhoa(await nhap.luuNgay());
  }

  async function xuLyLoi(e: unknown) {
    setLoiMayChu(loiTheoO(e));
    if (!(e instanceof ApiError)) return;
    if (e.code === 'KIEM_TRA_KHONG_DAT') {
      const ct = e.details as (KetQuaKiemTra & { chuaGuiDuocVi: ChuaGuiDuocVi[] }) | undefined;
      if (ct?.loi) {
        queryClient.setQueryData<BaoCaoQuy>(khoaTruyVan, (cu) =>
          cu ? { ...cu, kiemTra: { loi: ct.loi, canhBao: ct.canhBao }, chuaGuiDuocVi: ct.chuaGuiDuocVi } : cu,
        );
      }
      setTimeout(() => diToi('kiem-tra-gui-tieu'), 50);
    }
    if (e.code === 'KY_KHONG_MO') await kyBiKhoa();
  }

  function luu() {
    setCanhGui(null);
    setThongBao(null);
    if (chanSaiDang()) return;
    void ghi.chay(async () => {
      try {
        await guiLenNhap();
        setThongBao('Đã lưu nháp báo cáo.');
      } catch (e) {
        await xuLyLoi(e);
        throw e;
      }
    });
  }

  function gui() {
    setHoi(false);
    void ghi.chay(async () => {
      try {
        let phienBan = d.phienBan;
        if (thayDoi || d.id === null) {
          const daLuu = await guiLenNhap();
          phienBan = daLuu.phienBan;
          // C7 và các điều kiện ngoài chỉ máy chủ biết: có thì dừng, khung kiểm tra đã hiện.
          if (daLuu.kiemTra.loi.length + daLuu.chuaGuiDuocVi.length > 0) {
            setCanhGui('Đã lưu nháp nhưng chưa gửi được. Xem khung "Kiểm tra trước khi gửi".');
            setTimeout(() => diToi('kiem-tra-gui-tieu'), 50);
            return;
          }
        }
        capNhat(await api.post<BaoCaoQuy>(`${duong}/gui`, { phienBan }));
        onDaGui();
        nhap.xoa();
        setSua(null);
      } catch (e) {
        await xuLyLoi(e);
        throw e;
      }
    });
  }

  /** "Tải lại dữ liệu" sau 409: bỏ nội dung đang sửa và bản nháp rồi mới nạp lại. */
  function taiLaiHet() {
    ghi.xoaLoi();
    setLoiMayChu({});
    setDaBamDiToi(false);
    setCanhGui(null);
    setThongBao(null);
    nhap.xoa();
    setSua(null);
    onTaiLai();
  }

  // Lỗi dạng số, lỗi mâu thuẫn hiện ngay; "để trống", "chưa ghi" hiện ở ô khi đã lưu lần đầu hoặc đã bấm "Đi tới".
  const hienHet = d.id !== null || daBamDiToi;
  const loiTaiO = (o: string, coChu: boolean): string | undefined => {
    const may = loiMayChu[o] ?? loiMayChu[`soLieu.${o}`] ?? doc.saiDang[o] ?? doc.saiDang[`soLieu.${o}`];
    if (may) return may;
    const l = kiem.loi.find((x) => x.o === o);
    if (!l) return undefined;
    return hienHet || coChu || l.ma === 'C2' || l.ma === 'C3' || l.ma === 'C7' ? l.thongBao : undefined;
  };
  const canhTaiO = (o: string): string | undefined =>
    kiem.canhBao
      .filter((x) => x.o === o)
      .map((x) => x.thongBao)
      .join(' ') || undefined;
  const loiLyDo = (ma: string) => doc.saiDang[`soLieu.${ma}.lyDoTrong`] ?? loiMayChu[`soLieu.${ma}.lyDoTrong`];

  const theoLien = (m: MucKiemTra) => {
    const dich = dichCua(m.o, bieu);
    return { noiDung: m.thongBao, lien: dich ? { nhan: dich.nhan, href: `#${dich.id}` } : undefined };
  };
  // "Đi tới ..." đưa tiêu điểm vào ô, không đổi địa chỉ trang.
  function bamLienKet(e: MouseEvent<HTMLDivElement>) {
    const a = (e.target as HTMLElement).closest('a.di-toi');
    const href = a?.getAttribute('href');
    if (!href?.startsWith('#')) return;
    e.preventDefault();
    setDaBamDiToi(true);
    diToi(href.slice(1));
  }

  const coLoi = (...ma: string[]) => kiem.loi.some((l) => ma.includes(l.ma));
  const dat: { noiDung: string }[] = [
    ...(d.nhapSo && !coLoi('C1', 'C4') ? [{ noiDung: 'Mọi ô số đã có số hoặc có lý do.' }] : []),
    ...(d.nhapSo && !coLoi('C1', 'C2', 'C3', 'C4') ? [{ noiDung: 'Các số không mâu thuẫn nhau.' }] : []),
    ...(!coLoi('C5') ? [{ noiDung: 'Đã có tệp ký số, họ tên và số điện thoại người lập.' }] : []),
    ...(!coLoi('C6', 'C7', 'C8') ? [{ noiDung: 'Số báo cáo và ngày ký đúng.' }] : []),
  ];

  const lyDoKhoa =
    kiem.loi.length > 0
      ? `Còn ${kiem.loi.length} lỗi phải sửa`
      : chuaGui.length > 0
        ? 'Còn mục chưa đạt'
        : dangTaiTep
          ? 'Đang tải tệp lên'
          : undefined;

  return (
    <>
      <ChoBanNhap nhap={nhap}>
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
              setLoiMayChu({});
              setCanhGui(null);
            }}
          />
        )}

        {d.soLieu.length > 0 && (
          <>
            <section className="khoi" aria-labelledby="phan-so">
              <h2 id="phan-so">Số liệu trong quý</h2>
              {d.soLieu.map(({ chiTieu: c, quyTruoc }) => {
                const o = bieu.so[c.ma]!;
                return (
                  <OSoBaoCao
                    key={c.ma}
                    id={`so-${c.ma}`}
                    ma={c.ma}
                    ten={c.ten}
                    donViTinh={c.donViTinh}
                    canCu={c.canCu}
                    aiBao={c.aiBao}
                    kieu={c.kieu}
                    giaTri={o.giaTri}
                    onDoiGiaTri={(v) => doiO(c.ma, { giaTri: v })}
                    chuaCoSoLieu={o.chua}
                    onDoiChuaCoSoLieu={(chua) => doiO(c.ma, { chua })}
                    lyDoTrong={o.lyDo}
                    onDoiLyDoTrong={(lyDo) => doiO(c.ma, { lyDo })}
                    quyTruoc={quyTruoc === null ? null : hienGiaTriO(c.kieu, quyTruoc)}
                    loi={loiLyDo(c.ma) ?? loiTaiO(c.ma, o.giaTri.trim() !== '' || o.lyDo !== '')}
                    canh={canhTaiO(c.ma)}
                  />
                );
              })}
            </section>
            <KhoiSoTuTinh muc={mucTuTinh(kiem.soTuTinh)} />
          </>
        )}

        {d.ketQuaViec.length > 0 ? (
          <KhoiKetQuaViec
            viec={d.ketQuaViec.map(({ nhiemVu: n }) => {
              const id = String(n.id);
              return {
                ma: n.ma,
                ten: n.tenRutGon ?? n.noiDung,
                noiDung: bieu.viec[id] ?? '',
                onDoi: (v: string) => doi({ viec: { ...bieu.viec, [id]: v } }),
                loi: doc.saiDang[`ketQuaViec.${id}`] ?? loiMayChu[`ketQuaViec.${id}`],
              };
            })}
          />
        ) : (
          <KhoiBaoCao id="ket-qua-viec" tieu="Kết quả việc thường xuyên">
            <p>Đơn vị không có việc thường xuyên trong quý này.</p>
          </KhoiBaoCao>
        )}

        <KhoiBaoCao id="phan-kho-khan" tieu="Khó khăn, vướng mắc">
          <OVietMuc12
            nhan="Khó khăn, vướng mắc"
            toiDa={1000}
            value={bieu.khoKhan}
            loi={doc.saiDang.khoKhan ?? loiMayChu.khoKhan}
            onChange={(e) => doi({ khoKhan: e.target.value })}
          />
        </KhoiBaoCao>
        <KhoiBaoCao id="phan-de-xuat" tieu="Đề xuất, kiến nghị">
          <OVietMuc12
            nhan="Đề xuất, kiến nghị"
            toiDa={1000}
            value={bieu.deXuat}
            loi={doc.saiDang.deXuat ?? loiMayChu.deXuat}
            onChange={(e) => doi({ deXuat: e.target.value })}
          />
        </KhoiBaoCao>

        <KhoiBaoCao id="phan-so-bc" tieu="Số báo cáo và ngày ký">
          <OChu
            id="bc-so"
            nhan="Số báo cáo"
            goiY="Ghi đủ ký hiệu, ví dụ: 31-BC/ĐU."
            maxLength={SO_BAO_CAO_TOI_DA}
            value={bieu.soBaoCao}
            loi={loiTaiO('soBaoCao', bieu.soBaoCao.trim() !== '')}
            onChange={(e) => doi({ soBaoCao: e.target.value })}
          />
          <ONgay
            id="bc-ngay"
            nhan="Ngày ký"
            value={bieu.ngayKy}
            loi={loiTaiO('ngayKy', bieu.ngayKy.trim() !== '')}
            canh={canhTaiO('ngayKy')}
            onChange={(e) => doi({ ngayKy: e.target.value })}
          />
        </KhoiBaoCao>

        <KhoiBaoCao id="phan-nguoi-lap" tieu="Người lập">
          <OChu
            id="bc-ho-ten"
            nhan="Họ tên người lập"
            maxLength={NGUOI_LAP_TOI_DA}
            value={bieu.nguoiLapHoTen}
            loi={loiTaiO('nguoiLapHoTen', bieu.nguoiLapHoTen.trim() !== '')}
            onChange={(e) => doi({ nguoiLapHoTen: e.target.value })}
          />
          <OChu
            id="bc-sdt"
            nhan="Số điện thoại"
            type="tel"
            maxLength={SDT_TOI_DA}
            value={bieu.nguoiLapSdt}
            loi={loiTaiO('nguoiLapSdt', bieu.nguoiLapSdt.trim() !== '')}
            onChange={(e) => doi({ nguoiLapSdt: e.target.value })}
          />
        </KhoiBaoCao>

        <KhoiBaoCao id="phan-tep" tieu="Tệp báo cáo đã ký số">
          <TepBaoCao
            d={d}
            ban={ghi.dangGui}
            onCapNhat={capNhat}
            onDangTai={setDangTaiTep}
            onTaiLai={taiLaiHet}
            onKyKhoa={() => void kyBiKhoa()}
          />
        </KhoiBaoCao>

        <div onClick={bamLienKet}>
          <KiemTraGui
            loi={kiem.loi.map(theoLien)}
            canh={kiem.canhBao.map(theoLien)}
            chuaGui={chuaGui.map((x) => ({ noiDung: x.thongBao }))}
            dat={dat}
            coNoiDungChuaLuu={thayDoi}
          />
        </div>

        {nhap.gioLuu && <DongLuuNhap gioLuu={nhap.gioLuu} />}
        {thongBao && (
          <div ref={oXong} tabIndex={-1}>
            <ThongBao loai="dat">{thongBao}</ThongBao>
          </div>
        )}
        {canhGui && <ThongBao loai="loi">{canhGui}</ThongBao>}
        <LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />

        <DaiGuiDinh
          tomTat={`${kiem.loi.length} lỗi · ${kiem.canhBao.length} cảnh báo${chuaGui.length > 0 ? ' · chưa gửi được' : ''}`}
          nutLuu={
            <Nut dangXuLy={ghi.dangGui} khoa={dangTaiTep} onClick={luu}>
              Lưu nháp
            </Nut>
          }
          nutGui={
            <Nut
              bien="chinh"
              dangXuLy={ghi.dangGui}
              khoa={lyDoKhoa !== undefined}
              lyDoKhoa={lyDoKhoa}
              onClick={() => {
                setCanhGui(null);
                setThongBao(null);
                setHoi(true);
              }}
            >
              Gửi Phòng 2 xác nhận
            </Nut>
          }
        />
        <HopXacNhan
          mo={hoi}
          tieu="Gửi Phòng 2 xác nhận?"
          nhanNutNguyHiem="Gửi Phòng 2 xác nhận"
          bienXacNhan="chinh"
          onHuy={() => setHoi(false)}
          onXacNhan={gui}
        >
          Sau khi gửi, không sửa được báo cáo cho tới khi Phòng 2 trả lại.
          {kiem.canhBao.length > 0 ? ` Báo cáo có ${kiem.canhBao.length} cảnh báo, vẫn gửi được.` : ''}
        </HopXacNhan>
        <HopXacNhan
          mo={chan.state === 'blocked'}
          tieu="Đang tải tệp lên. Rời trang?"
          nhanNutNguyHiem="Rời trang"
          onHuy={() => chan.reset?.()}
          onXacNhan={() => chan.proceed?.()}
        >
          Rời trang thì lượt tải tệp bị hủy.
        </HopXacNhan>
      </ChoBanNhap>
    </>
  );
}
