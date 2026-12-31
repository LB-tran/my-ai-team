/* Biểu thêm, sửa một mục (ARCHITECTURE.md mục 19.6.1, 19.12 điểm 5): kiểm ngay khi gõ bằng hàm của src/core, lưu nháp
   lên máy chủ, khóa lạc quan theo phienBan. */
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@app/lib/api-client';
import { BaoLoi } from '@/components/chung/bao-loi';
import { LoiGhi, loiTheoO } from '@/components/viec/loi-ghi';
import {
  BieuMotMucTaiSan,
  ChonDiaBan,
  DongKhoiPhucNhap,
  DongLuuNhap,
  HopXacNhan,
  LichSuTaiSan,
  LoiNhacMat,
  OChon,
  OVietTiep,
  ThongBao,
} from '@/components/ui';
import { ChoBanNhap } from '@/components/chung/cho-ban-nhap';
import { khoaNhapTaiSan, khoaNhapTaiSanMoi } from '@/core/ban-nhap';
import type { DiaBan, DonViTomTat, KetQuaLuuTaiSan, LoaiTaiSan, PhuongAnXuLy, TaiSanChiTiet } from '@/core/kieu';
import { docNgay } from '@/core/ngay';
import {
  CAU_XONG_THIEU_MINH_CHUNG,
  kiemBieuTaiSan,
  kiemDiaBan,
  kiemLyDo,
  LY_DO_TOI_DA,
  SO_DIA_BAN_TOI_DA,
  thieuMinhChungKhiXong,
} from '@/core/tai-san';
import { useBanNhap } from '@/hooks/use-ban-nhap';
import { useGui } from '@/hooks/use-gui';
import { dongLichSu, ngayHoacTrong } from './chung';

export interface BieuTaiSan {
  ten: string;
  hienTrang: string;
  phuongAn: PhuongAnXuLy;
  phuongAnKhac: string;
  /** dd/mm/yyyy như người dùng gõ. */
  hanXuLy: string;
  ngayXuLyXong: string;
  diaBanIds: number[];
}

export const BIEU_TRONG: BieuTaiSan = {
  ten: '',
  hienTrang: '',
  phuongAn: 'CHUA_CO',
  phuongAnKhac: '',
  hanXuLy: '',
  ngayXuLyXong: '',
  diaBanIds: [],
};

const tuMuc = (m: TaiSanChiTiet): BieuTaiSan => ({
  ten: m.ten,
  hienTrang: m.hienTrang,
  phuongAn: m.phuongAn,
  phuongAnKhac: m.phuongAnKhac ?? '',
  hanXuLy: ngayHoacTrong(m.hanXuLy),
  ngayXuLyXong: ngayHoacTrong(m.ngayXuLyXong),
  diaBanIds: m.diaBan.map((d) => d.id),
});

function ghepNhap(x: Record<string, unknown>, goc: BieuTaiSan): BieuTaiSan {
  const ra = { ...goc };
  for (const k of ['ten', 'hienTrang', 'phuongAnKhac', 'hanXuLy', 'ngayXuLyXong'] as const) {
    if (typeof x[k] === 'string') ra[k] = x[k];
  }
  if (typeof x.phuongAn === 'string' && ['CHUA_CO', 'CHUYEN_CONG_NANG', 'DIEU_CHUYEN', 'DAU_GIA_THANH_LY', 'KHAC'].includes(x.phuongAn)) {
    ra.phuongAn = x.phuongAn as PhuongAnXuLy;
  }
  if (Array.isArray(x.diaBanIds)) ra.diaBanIds = x.diaBanIds.filter((n): n is number => typeof n === 'number');
  return ra;
}

/** Lần gần nhất nội dung được lưu chính thức (thêm, xóa minh chứng không tính): bản nháp cũ hơn thì bỏ. */
const lucLuuNoiDung = (m: TaiSanChiTiet): string | null =>
  m.lichSu.find((l) => l.hanhDong === 'TAO' || ((l.hanhDong === 'SUA' || l.hanhDong === 'DOI_TINH_TRANG') && !l.ghiChu))?.luc ?? null;

type Truong = 'ten' | 'hienTrang' | 'phuongAnKhac' | 'hanXuLy' | 'ngayXuLyXong' | 'diaBanIds';
/** Ô gõ vào làm lộ lỗi của những trường nào. */
const LIEN_QUAN: Partial<Record<keyof BieuTaiSan, Truong[]>> = {
  ten: ['ten'],
  hienTrang: ['hienTrang'],
  phuongAn: ['hanXuLy', 'phuongAnKhac', 'ngayXuLyXong'],
  phuongAnKhac: ['phuongAnKhac'],
  hanXuLy: ['hanXuLy'],
  ngayXuLyXong: ['ngayXuLyXong'],
  diaBanIds: ['diaBanIds'],
};

interface Props {
  loai: LoaiTaiSan;
  donVi: DonViTomTat;
  homNay: string;
  /** Không có: đang thêm mục mới. */
  muc?: TaiSanChiTiet;
  banDauThem?: BieuTaiSan;
  onDoiLoai?: (loai: LoaiTaiSan, bieu: BieuTaiSan) => void;
  /** Loại vừa đổi từ đó sang: bản nháp của nó còn giữ tới khi ghi được sang loại này. */
  loaiCu?: LoaiTaiSan;
  daBoLoaiCu?: () => void;
  onLuuXong: (kq: KetQuaLuuTaiSan) => void;
  onTaiLai: () => void;
  /** Người dùng vừa bấm Lưu hoặc Bỏ mục: trang xóa câu báo thành công của lần trước. */
  onBatDau?: () => void;
  onBo?: (lyDo: string) => Promise<void>;
  /** Khối minh chứng. */
  minhChung: ReactNode;
}

export function BieuMuc({ loai, donVi, homNay, muc, banDauThem, onDoiLoai, loaiCu, daBoLoaiCu, onLuuXong, onTaiLai, onBatDau, onBo, minhChung }: Props) {
  const goc = muc ? tuMuc(muc) : BIEU_TRONG;
  const [sua, setSua] = useState<BieuTaiSan | null>(muc ? null : (banDauThem ?? null));
  const bieu = sua ?? goc;
  const thayDoi = JSON.stringify(bieu) !== JSON.stringify(goc);
  const [cham, setCham] = useState<ReadonlySet<Truong>>(new Set());
  const [daThuLuu, setDaThuLuu] = useState(false);
  const [loiMayChu, setLoiMayChu] = useState<Record<string, string>>({});
  const [tim, setTim] = useState('');
  const [hoiBo, setHoiBo] = useState(false);
  const [lyDo, setLyDo] = useState('');
  const [loiLyDo, setLoiLyDo] = useState<string | null>(null);
  const ghi = useGui();
  const laXa = donVi.loai === 'XA_PHUONG';
  // Địa bàn do Phòng 2 gộp thêm: đơn vị không gỡ được, luôn gửi kèm (mục 19.12 điểm 3).
  const idGop = muc?.diaBanDoGop ?? [];
  const giuDiaBanGop = (ids: number[]) => [...new Set([...ids, ...idGop])];
  const diaBanIds = giuDiaBanGop(bieu.diaBanIds);
  const diaBan = useQuery({
    queryKey: ['dia-ban'],
    queryFn: ({ signal }) => api.get<DiaBan[]>('/dia-ban', { signal }),
    enabled: !laXa,
  });

  const nhap = useBanNhap<BieuTaiSan>(muc ? khoaNhapTaiSan(muc.id) : khoaNhapTaiSanMoi(loai), {
    bat: muc ? muc.duocSua : true,
    noiDung: thayDoi ? bieu : null,
    guiLuc: muc ? lucLuuNoiDung(muc) : null,
    khoiPhuc: (x) => setSua(ghepNhap(x, goc)),
    khoaCu: loaiCu ? khoaNhapTaiSanMoi(loaiCu) : undefined,
    daBoKhoaCu: daBoLoaiCu,
  });

  function doi<K extends keyof BieuTaiSan>(k: K, v: BieuTaiSan[K]) {
    setSua({ ...bieu, [k]: v });
    setCham((cu) => new Set([...cu, ...(LIEN_QUAN[k] ?? [])]));
    setLoiMayChu({});
  }

  // Ngày gõ sai dạng thì đưa nguyên chữ vào để hàm kiểm nói đúng câu.
  const ngay = (s: string): string | null => (s.trim() === '' ? null : (docNgay(s) ?? s.trim()));
  const kiem = kiemBieuTaiSan(
    {
      ten: bieu.ten,
      hienTrang: bieu.hienTrang,
      phuongAn: bieu.phuongAn,
      phuongAnKhac: bieu.phuongAn === 'KHAC' ? bieu.phuongAnKhac : null,
      hanXuLy: ngay(bieu.hanXuLy),
      ngayXuLyXong: ngay(bieu.ngayXuLyXong),
    },
    homNay,
  );
  const kiemXa = laXa ? null : kiemDiaBan(loai, donVi, diaBanIds);
  const thieuMinhChung =
    kiem.giaTri !== null && thieuMinhChungKhiXong(kiem.giaTri.ngayXuLyXong, muc?.minhChung.length ?? 0);
  const loiKiem: Record<string, string> = Object.fromEntries(
    [...kiem.loi, ...(kiemXa?.loi ?? [])].map((l) => [l.path, l.message]),
  );
  const hien = (t: Truong): string | undefined =>
    loiMayChu[t] ?? (daThuLuu || muc !== undefined || cham.has(t) ? loiKiem[t] : undefined);

  function luu() {
    onBatDau?.();
    ghi.xoaLoi();
    setDaThuLuu(true);
    if (!kiem.giaTri || (kiemXa && !kiemXa.giaTri) || thieuMinhChung) {
      // Đợi lỗi hiện ra rồi đưa tiêu điểm tới ô sai đầu tiên.
      setTimeout(() => document.querySelector<HTMLElement>('.bieu-ts [aria-invalid="true"]')?.focus(), 0);
      return;
    }
    const g = kiem.giaTri;
    const than = {
      ten: g.ten,
      hienTrang: g.hienTrang,
      phuongAn: g.phuongAn,
      ...(g.phuongAnKhac ? { phuongAnKhac: g.phuongAnKhac } : {}),
      ...(g.hanXuLy ? { hanXuLy: g.hanXuLy } : {}),
      ...(g.ngayXuLyXong ? { ngayXuLyXong: g.ngayXuLyXong } : {}),
      ...(laXa ? {} : { diaBanIds }),
    };
    void ghi.chay(async () => {
      try {
        const kq = muc
          ? await api.put<KetQuaLuuTaiSan>(`/tai-san-cua-toi/${muc.id}`, { phienBan: muc.phienBan, ...than })
          : await api.post<KetQuaLuuTaiSan>('/tai-san-cua-toi', { loai, ...than });
        nhap.xoa();
        setSua(null);
        setCham(new Set());
        setDaThuLuu(false);
        onLuuXong(kq);
      } catch (e) {
        const theoO = loiTheoO(e);
        setLoiMayChu(theoO);
        // Máy chủ từ chối ở một ô: đưa người dùng tới ô đó, vì ô có thể ở xa nút Lưu.
        if (Object.keys(theoO).length > 0) {
          setTimeout(() => {
            const o = theoO.diaBanIds
              ? document.getElementById('ts-dia-ban')
              : document.querySelector<HTMLElement>('.bieu-ts [aria-invalid="true"]');
            o?.scrollIntoView({ block: 'center' });
            o?.focus({ preventScroll: true });
          }, 0);
        }
        throw e;
      }
    });
  }

  function boMuc() {
    const kq = kiemLyDo(lyDo, 'Ghi lý do bỏ.');
    setLoiLyDo(kq.loi[0]?.message ?? null);
    if (!kq.giaTri) return;
    const giaTri = kq.giaTri;
    setHoiBo(false);
    onBatDau?.();
    void ghi.chay(async () => {
      // Hẹn lưu nháp đang chờ phải hủy trước: mục đã bỏ thì máy chủ không nhận nháp nữa.
      nhap.quen();
      await onBo!(giaTri);
    });
  }

  const taiLaiHet = () => {
    ghi.xoaLoi();
    setLoiMayChu({});
    nhap.xoa();
    setSua(null);
    onTaiLai();
  };

  const oDiaBan = (
    <div id="ts-dia-ban" tabIndex={-1}>
      {laXa ? (
        <>
          <p>
            Địa bàn (xã, phường):{' '}
            {muc && idGop.length > 0
              ? muc.diaBan.map((d) => (idGop.includes(d.id) ? `${d.ten} (thêm khi gộp)` : d.ten)).join('; ')
              : donVi.ten}
          </p>
          {idGop.length > 0 && <p>Địa bàn thêm khi gộp chỉ bỏ được khi Phòng 2 hủy gộp.</p>}
        </>
      ) : (
        <>
          <BaoLoi loi={diaBan.error} truoc="Không tải được danh sách xã, phường. " />
          {diaBan.isPending && <p role="status">Đang tải danh sách xã, phường...</p>}
          {diaBan.data && (
            <ChonDiaBan
              nhieu={loai === 'DU_AN'}
              tuyChon={diaBan.data}
              chon={diaBanIds}
              onDoi={(ids) => doi('diaBanIds', giuDiaBanGop(ids))}
              tenTim={tim}
              onTim={setTim}
              toiDa={SO_DIA_BAN_TOI_DA}
              diaBanDoGop={idGop}
            />
          )}
        </>
      )}
      {hien('diaBanIds') && <ThongBao loai="loi">{hien('diaBanIds')}</ThongBao>}
    </div>
  );

  return (
    <section className="khoi" aria-label="Nội dung mục">
      <ChoBanNhap nhap={nhap}>
        {nhap.gioKhoiPhuc && (
          <DongKhoiPhucNhap
            gioLuu={nhap.gioKhoiPhuc}
            onBo={() => {
              nhap.xoa();
              setSua(null);
              setCham(new Set());
            }}
          />
        )}
        {onDoiLoai && (
          <OChon nhan="Loại" value={loai} onChange={(e) => {
            // Không xóa bản nháp ở đây: biểu của loại mới ghi được rồi mới xóa.
            onDoiLoai(e.target.value as LoaiTaiSan, { ...bieu, diaBanIds: [] });
          }}>
            <option value="NHA_DAT">Nhà, đất dôi dư</option>
            <option value="DU_AN">Dự án, công trình tồn đọng</option>
          </OChon>
        )}
        <BieuMotMucTaiSan
          loaiMuc={loai}
          ten={bieu.ten}
          onDoiTen={(v) => doi('ten', v)}
          diaBan={oDiaBan}
          donViPhaiXuLy={donVi.ten}
          hienTrang={bieu.hienTrang}
          onDoiHienTrang={(v) => doi('hienTrang', v)}
          phuongAn={bieu.phuongAn}
          onDoiPhuongAn={(v) => doi('phuongAn', v as PhuongAnXuLy)}
          phuongAnKhac={bieu.phuongAnKhac}
          onDoiPhuongAnKhac={(v) => doi('phuongAnKhac', v)}
          hanXuLy={bieu.hanXuLy}
          onDoiHanXuLy={(v) => doi('hanXuLy', v)}
          ngayXuLyXong={bieu.ngayXuLyXong}
          onDoiNgayXuLyXong={(v) => doi('ngayXuLyXong', v)}
          minhChung={minhChung}
          loi={{
            ten: hien('ten'),
            hienTrang: hien('hienTrang'),
            phuongAnKhac: hien('phuongAnKhac'),
            hanXuLy: hien('hanXuLy'),
            ngayXuLyXong: hien('ngayXuLyXong'),
            minhChung:
              thieuMinhChung && (daThuLuu || cham.has('ngayXuLyXong'))
                ? `${CAU_XONG_THIEU_MINH_CHUNG}${muc ? '' : ' Lưu mục khi chưa ghi ngày xử lý xong, thêm minh chứng, rồi ghi ngày.'}`
                : undefined,
          }}
          onLuu={luu}
          onBoMuc={
            onBo
              ? () => {
                  setLyDo('');
                  setLoiLyDo(null);
                  onBatDau?.();
                  setHoiBo(true);
                }
              : undefined
          }
        />
        {ghi.dangGui && <p role="status">Đang lưu...</p>}
        {nhap.gioLuu && thayDoi && <DongLuuNhap gioLuu={nhap.gioLuu} />}
        <LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />
        {muc && <LichSuTaiSan tienTo={`muc-${muc.id}`} dong={dongLichSu(muc.lichSu)} />}
        <HopXacNhan mo={hoiBo} tieu="Bỏ mục này?" nhanNutNguyHiem="Bỏ mục này" onHuy={() => setHoiBo(false)} onXacNhan={boMuc}>
          <p>Mục bị ẩn khỏi danh sách và không được tính. Khôi phục được.</p>
          <OVietTiep
            nhan="Lý do bỏ (bắt buộc)"
            toiDa={LY_DO_TOI_DA}
            value={lyDo}
            loi={loiLyDo ?? undefined}
            onChange={(e) => setLyDo(e.target.value)}
          />
          <LoiNhacMat gon />
        </HopXacNhan>
      </ChoBanNhap>
    </section>
  );
}
