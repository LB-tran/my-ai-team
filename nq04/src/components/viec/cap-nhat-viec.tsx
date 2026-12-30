/* Phần cập nhật một việc của đơn vị (ARCHITECTURE.md mục 17.3.3). Máy chủ quyết; trang chỉ báo trước. */
import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@app/lib/api-client';
import {
  DaiChiXemViec,
  DongKhoiPhucNhap,
  DongLuuNhap,
  HopXacNhan,
  KhoiCapNhatViec,
  LoiNhacMat,
  Nut,
  ONgay,
  OVietTiep,
  ThongBao,
  DongHuyXacNhan,
} from '@/components/ui';
import type { TinhTrangChonViec } from '@/components/ui';
import type { Ngay, ViecChiTiet } from '@/core/kieu';
import { docNgay, hienNgay, ngayHaiChuSoTrongChu } from '@/core/ngay';
import { TEN_DE_NGHI_VIEC, TEN_TINH_TRANG_VIEC } from '@/core/nhan';
import { CAU_THIEU_BAN_KE_HOACH, duBanKeHoach, kiemDoanVan, kiemGuiHoanThanh, kiemLuuTinhTrang } from '@/core/viec';
import { ChoBanNhap } from '@/components/chung/cho-ban-nhap';
import { useBanNhap } from '@/hooks/use-ban-nhap';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { gioNgay, ngayVN } from './hien-viec';
import { LoiGhi, loiTheoO } from './loi-ghi';
import { MinhChungViec, VAN_BAN_TRONG } from './minh-chung-viec';
import type { VanBanDangGo } from './minh-chung-viec';

interface Bieu {
  chon: TinhTrangChonViec | null;
  ngayXong: string;
  lyDoCham: string;
  ngayDuKien: string;
  lyDoKps: string;
  vanBan: VanBanDangGo;
}

function tuMayChu(v: ViecChiTiet): Bieu {
  return {
    chon:
      v.trangThai === 'CHUA_LAM' || v.trangThai === 'DANG_LAM'
        ? v.trangThai
        : v.trangThai === 'CHO_XAC_NHAN'
          ? v.deNghi
          : v.trangThai,
    ngayXong: v.ngayXongThucTe ? hienNgay(v.ngayXongThucTe) : '',
    lyDoCham: v.lyDoCham ?? '',
    ngayDuKien: v.ngayDuKien ? hienNgay(v.ngayDuKien) : '',
    lyDoKps: v.lyDoKhongPhatSinh ?? '',
    vanBan: VAN_BAN_TRONG,
  };
}

const laChuoi = (v: unknown, mac: string): string => (typeof v === 'string' ? v : mac);
const LUA_CHON: readonly unknown[] = ['CHUA_LAM', 'DANG_LAM', 'HOAN_THANH', 'KHONG_PHAT_SINH'];

/** Bản nháp là dữ liệu cất hộ: chỉ nhận đúng kiểu từng ô. */
function tuBanNhap(d: Record<string, unknown>, mac: Bieu): Bieu {
  const vb = (typeof d.vanBan === 'object' && d.vanBan !== null ? d.vanBan : {}) as Record<string, unknown>;
  return {
    chon: LUA_CHON.includes(d.chon) ? (d.chon as TinhTrangChonViec) : mac.chon,
    ngayXong: laChuoi(d.ngayXong, mac.ngayXong),
    lyDoCham: laChuoi(d.lyDoCham, mac.lyDoCham),
    ngayDuKien: laChuoi(d.ngayDuKien, mac.ngayDuKien),
    lyDoKps: laChuoi(d.lyDoKps, mac.lyDoKps),
    vanBan: { so: laChuoi(vb.so, ''), ngay: laChuoi(vb.ngay, ''), trichYeu: laChuoi(vb.trichYeu, '') },
  };
}

interface Props {
  viec: ViecChiTiet;
  homNay: Ngay;
  onCapNhat: (v: ViecChiTiet) => void;
  onTaiLai: () => void;
}

export function CapNhatViec({ viec, homNay, onCapNhat, onTaiLai }: Props) {
  const nv = viec.nhiemVu;
  const goc = `/viec-cua-toi/${nv.id}`;
  const sua = viec.duocSua;
  const banDau = tuMayChu(viec);
  const [f, setF] = useState<Bieu>(banDau);
  // Chỉ những ô người dùng đã đụng tới mới giữ giá trị riêng; còn lại theo dữ liệu máy chủ.
  const [daSua, setDaSua] = useState(false);
  const bieu = daSua ? f : banDau;
  const doi = (p: Partial<Bieu>) => {
    setF({ ...bieu, ...p });
    setDaSua(true);
    setThongBao(null);
  };

  const [loiO, setLoiO] = useState<Record<string, string>>({});
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [hoiGui, setHoiGui] = useState<Record<string, unknown> | null>(null);
  const ghi = useGui();
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);
  // Biết chắc máy chủ sẽ từ chối (thiếu bản kế hoạch) thì không hỏi lại; máy chủ vẫn là nơi quyết định.
  const [chanGui, setChanGui] = useState(0);
  const oChan = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chanGui > 0) oChan.current?.focus();
  }, [chanGui]);
  const thieuBanKeHoach = !duBanKeHoach(
    nv,
    viec.minhChung.map((m) => ({ loai: m.loai, coTep: m.tep !== null })),
  );

  const nhap = useBanNhap<Bieu>(`viec:${nv.id}`, {
    bat: sua,
    noiDung: daSua && JSON.stringify(bieu) !== JSON.stringify(banDau) ? bieu : null,
    guiLuc: viec.guiLuc,
    khoiPhuc: (d) => {
      setF(tuBanNhap(d, banDau));
      setDaSua(true);
    },
  });

  const [lanTaiLai, setLanTaiLai] = useState(0);
  /** "Tải lại dữ liệu" sau 409: bỏ nội dung đang sửa và câu báo rồi mới nạp lại, không ghi đè phiên kia. */
  function taiLaiHet() {
    ghi.xoaLoi();
    boNhap();
    setThongBao(null);
    setLanTaiLai((n) => n + 1);
    onTaiLai();
  }

  function boNhap() {
    nhap.xoa();
    setDaSua(false);
    setLoiO({});
  }

  function xong(v: ViecChiTiet, cau: string) {
    nhap.xoa();
    setDaSua(false);
    onCapNhat(v);
    setThongBao(cau);
  }

  function guiLen(viecGhi: () => Promise<ViecChiTiet>, cau: string) {
    void ghi.chay(async () => {
      try {
        xong(await viecGhi(), cau);
      } catch (e) {
        setLoiO(loiTheoO(e));
        // Trạng thái đã đổi ở nơi khác (không phải thiếu bản kế hoạch): đọc lại để khỏi hiện biểu cũ.
        if (e instanceof ApiError && e.code === 'INVALID_STATE' && e.message !== CAU_THIEU_BAN_KE_HOACH) onTaiLai();
        throw e;
      }
    });
  }

  /** Ô ngày để trống là null; gõ sai thì giữ chuỗi để quy tắc chung báo lỗi. */
  const ngayTu = (s: string): Ngay | null => (s.trim() === '' ? null : (docNgay(s) ?? s));
  const datLoi = (ds: { path: string; message: string }[]) => {
    ghi.xoaLoi();
    setThongBao(null);
    setLoiO(Object.fromEntries(ds.map((l) => [l.path, l.message])));
  };

  function luu() {
    if (bieu.chon !== 'CHUA_LAM' && bieu.chon !== 'DANG_LAM') return;
    const kq = kiemLuuTinhTrang(
      {
        trangThai: bieu.chon,
        lyDoCham: viec.daQuaHan ? bieu.lyDoCham : null,
        ngayDuKien: viec.daQuaHan ? ngayTu(bieu.ngayDuKien) : null,
      },
      nv.hanNgay,
      homNay,
    );
    datLoi(kq.loi);
    const giaTri = kq.giaTri;
    if (giaTri) guiLen(() => api.put<ViecChiTiet>(goc, { phienBan: viec.phienBan, ...giaTri }), 'Đã lưu tình trạng.');
  }

  function hoiGuiHoanThanh() {
    const kq = kiemGuiHoanThanh({ ngayXongThucTe: ngayTu(bieu.ngayXong), lyDoCham: bieu.lyDoCham }, nv.hanNgay, homNay);
    datLoi(kq.loi);
    if (!kq.giaTri) return;
    if (thieuBanKeHoach) return setChanGui((n) => n + 1);
    setHoiGui({ deNghi: 'HOAN_THANH', ...kq.giaTri });
  }

  function hoiGuiKhongPhatSinh() {
    const kq = kiemDoanVan('lyDoKhongPhatSinh', bieu.lyDoKps, 'Ghi lý do không phát sinh.');
    datLoi(kq.loi);
    if (kq.giaTri !== null) setHoiGui({ deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh: kq.giaTri });
  }

  function guiXacNhan() {
    const body = hoiGui;
    setHoiGui(null);
    if (body) {
      guiLen(() => api.post<ViecChiTiet>(`${goc}/gui`, { phienBan: viec.phienBan, ...body }), 'Đã gửi Phòng 2 xác nhận.');
    }
  }

  const ngayXong = docNgay(bieu.ngayXong);
  const xongChamHan = !!ngayXong && !!nv.hanNgay && ngayXong > nv.hanNgay;
  const minhChung = (
    <MinhChungViec
      key={lanTaiLai}
      viec={viec}
      chiXem={!sua}
      homNay={homNay}
      vanBan={bieu.vanBan}
      onDoiVanBan={(vanBan) => doi({ vanBan })}
      onCapNhat={(v) => {
        setThongBao(null);
        onCapNhat(v);
      }}
      onTaiLai={taiLaiHet}
    />
  );
  const trongKhoi = sua && bieu.chon === 'HOAN_THANH';

  return (
    <>
      <ChoBanNhap nhap={nhap}>
        {nhap.gioKhoiPhuc && <DongKhoiPhucNhap gioLuu={nhap.gioKhoiPhuc} onBo={boNhap} />}
        {viec.khongConApDung && <DaiChiXemViec />}
        {viec.huyXacNhan && <DongHuyXacNhan ngay={ngayVN(viec.huyXacNhan.luc)} lyDo={viec.huyXacNhan.lyDo} />}
        <KhoiCapNhatViec
          ma={nv.ma}
          noiDung={nv.noiDung}
          hanGoc={nv.hanNgay ? hienNgay(nv.hanNgay) : ngayHaiChuSoTrongChu(nv.thoiHanGhi)}
          canNop={nv.canNop}
          tinhTrang={bieu.chon}
          onDoiTinhTrang={(chon) => {
            doi({ chon });
            setLoiO({});
            ghi.xoaLoi();
          }}
          chiXem={!sua}
          chuTinhTrang={
            viec.tinhTrang === 'CHO_XAC_NHAN' && viec.deNghi
              ? `${TEN_TINH_TRANG_VIEC[viec.tinhTrang]} (đề nghị: ${TEN_DE_NGHI_VIEC[viec.deNghi]})`
              : TEN_TINH_TRANG_VIEC[viec.tinhTrang]
          }
          yKienPhong2={
            viec.yKienTraLai
              ? { ngay: viec.traLaiLuc ? gioNgay(viec.traLaiLuc) : '', noiDung: viec.yKienTraLai }
              : undefined
          }
        >
          {(bieu.chon === 'CHUA_LAM' || bieu.chon === 'DANG_LAM') && (
            <>
              {viec.daQuaHan && (
                <>
                  <ONgay
                    nhan="Ngày dự kiến hoàn thành (bắt buộc)"
                    value={bieu.ngayDuKien}
                    loi={loiO.ngayDuKien}
                    onChange={(e) => doi({ ngayDuKien: e.target.value })}
                  />
                                <OVietTiep
                    nhan="Lý do chậm (bắt buộc)"
                    value={bieu.lyDoCham}
                    loi={loiO.lyDoCham}
                    onChange={(e) => doi({ lyDoCham: e.target.value })}
                  />
                  <LoiNhacMat gon />
                </>
              )}
              <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={luu}>
                Lưu
              </Nut>
            </>
          )}
          {bieu.chon === 'HOAN_THANH' && (
            <>
              <ONgay
                nhan="Ngày xong thực tế"
                value={bieu.ngayXong}
                loi={loiO.ngayXongThucTe}
                onChange={(e) => doi({ ngayXong: e.target.value })}
              />
              {(xongChamHan || loiO.lyDoCham) && (
                <>
                  <OVietTiep
                    nhan="Lý do chậm (bắt buộc)"
                    value={bieu.lyDoCham}
                    loi={loiO.lyDoCham}
                    onChange={(e) => doi({ lyDoCham: e.target.value })}
                  />
                  <LoiNhacMat gon />
                </>
              )}
              {minhChung}
              {viec.minhChung.length === 0 && !nv.batBuocBanPdf && (
                <ThongBao loai="canh">
                  Chưa có minh chứng. Vẫn gửi được, nhưng Phòng 2 chưa xác nhận hoàn thành được.
                </ThongBao>
              )}
              {thieuBanKeHoach && chanGui === 0 && (
                <ThongBao loai="canh">Chưa có bản PDF kế hoạch hoặc dấu gửi theo đường văn bản mật.</ThongBao>
              )}
              {thieuBanKeHoach && chanGui > 0 && (
                <div ref={oChan} tabIndex={-1}>
                  <ThongBao loai="loi">{CAU_THIEU_BAN_KE_HOACH}</ThongBao>
                </div>
              )}
              <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={hoiGuiHoanThanh}>
                Gửi Phòng 2 xác nhận
              </Nut>
            </>
          )}
          {bieu.chon === 'KHONG_PHAT_SINH' && (
            <>
              <OVietTiep
                nhan="Lý do không phát sinh (bắt buộc)"
                value={bieu.lyDoKps}
                loi={loiO.lyDoKhongPhatSinh}
                onChange={(e) => doi({ lyDoKps: e.target.value })}
              />
              <LoiNhacMat gon />
              <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={hoiGuiKhongPhatSinh}>
                Gửi Phòng 2 xác nhận
              </Nut>
            </>
          )}
        </KhoiCapNhatViec>

        {nhap.gioLuu && <DongLuuNhap gioLuu={nhap.gioLuu} />}
        {thongBao && (
          <div ref={oXong} tabIndex={-1}>
            <ThongBao loai="dat">{thongBao}</ThongBao>
          </div>
        )}
        <LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />

        {!trongKhoi && (
          <section className="khoi">
            {!sua && viec.ngayXongThucTe && <p>Ngày xong thực tế: {hienNgay(viec.ngayXongThucTe)}</p>}
            {!sua && viec.lyDoCham && <p>Lý do chậm: {viec.lyDoCham}</p>}
            {!sua && viec.lyDoKhongPhatSinh && <p>Lý do không phát sinh: {viec.lyDoKhongPhatSinh}</p>}
            {minhChung}
          </section>
        )}

        <HopXacNhan
          mo={hoiGui !== null}
          tieu="Gửi Phòng 2 xác nhận?"
          nhanNutNguyHiem="Gửi"
          bienXacNhan="chinh"
          onHuy={() => setHoiGui(null)}
          onXacNhan={guiXacNhan}
        >
          Sau khi gửi, đơn vị chỉ xem được việc này, không sửa và không rút lại được. Phòng 2 trả lại thì mới sửa tiếp.
        </HopXacNhan>
      </ChoBanNhap>
    </>
  );
}
