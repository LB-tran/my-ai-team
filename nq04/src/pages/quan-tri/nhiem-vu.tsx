/* Quản trị danh mục nhiệm vụ (ARCHITECTURE.md mục 21.3). Máy chủ quyết; trang báo trước ảnh hưởng. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { laNguoiKhacSua, LoiQuanTri } from '@/components/quan-tri/chung';
import { ngayVN } from '@/components/viec/hien-viec';
import { loiTheoO } from '@/components/viec/loi-ghi';
import {
  BangDanhMuc,
  BieuViecQuanTri,
  HopXacNhan,
  KhoiAnhHuong,
  KhoiGoXacNhan,
  KhoiNhomDanhMuc,
  Nut,
  ThongBao,
  ThongBaoCoNguoiSua,
  TieuDeTrang,
} from '@/components/ui';
import type { GiaTriViec } from '@/components/ui';
import { cauQuaHanNgay, cauSoDonViCoViec, kiemNhiemVu } from '@/core/danh-muc';
import type { NoiDungNhiemVu } from '@/core/danh-muc';
import type { DanhMucQuanTri, NhiemVuQuanTri, NhomQuanTri, XemTruocNhiemVu } from '@/core/kieu-quan-tri';
import { docNgay, hienNgay, ngayHaiChuSoTrongChu } from '@/core/ngay';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const KHOA = ['quan-tri', 'nhiem-vu'];

/** `viec` null: đang thêm vào nhóm. */
type DangSua = { nhomId: number; viec: NhiemVuQuanTri | null };

export function NhiemVuQuanTriPage() {
  useTrang('Nhiệm vụ');
  const queryClient = useQueryClient();
  const q = useQuery({
    queryKey: KHOA,
    queryFn: ({ signal }) => api.get<DanhMucQuanTri>('/quan-tri/nhiem-vu', { signal }),
  });
  const [sua, setSua] = useState<DangSua | null>(null);
  const [hoi, setHoi] = useState<{ viec: NhiemVuQuanTri; an: boolean } | null>(null);
  const [nhomMo, setNhomMo] = useState<number | null>(null);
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

  function doiAn() {
    const h = hoi;
    if (!h) return;
    setThongBao(null);
    void ghi
      .chay(async () => {
        try {
          await api.post(`/quan-tri/nhiem-vu/${h.viec.id}/${h.an ? 'an' : 'hien'}`, { phienBan: h.viec.phienBan });
        } catch (e) {
          if (laNguoiKhacSua(e)) await lamMoi();
          throw e;
        }
        xong(h.an ? `Đã ẩn việc ${h.viec.ma}.` : `Đã hiện lại việc ${h.viec.ma}.`);
      })
      .finally(() => setHoi(null));
  }

  function moBieu(d: DangSua) {
    setThongBao(null);
    ghi.xoaLoi();
    setNhomMo(d.nhomId);
    setSua(d);
  }

  return (
    <>
      <TieuDeTrang tieu="Nhiệm vụ" phu={sua ? undefined : 'Bấm vào một nhóm để xem việc, thêm việc, sửa hoặc ẩn việc của nhóm đó.'} />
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
          if (sua) {
            const nhom = d.nhom.find((n) => n.id === sua.nhomId)!;
            const viec = sua.viec && (nhom.nhiemVu.find((v) => v.id === sua.viec!.id) ?? sua.viec);
            return (
              <BieuViec
                key={`${sua.nhomId}:${viec?.id ?? 'moi'}:${viec?.phienBan ?? 0}`}
                nhom={nhom}
                viec={viec}
                kyBatDau={d.kyBatDau}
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
              <p>Ẩn việc, không xóa. Việc đã ẩn không tính từ quý đang diễn ra; số liệu đã khai còn nguyên.</p>
              {d.nhom.map((n) => (
                <KhoiNhomDanhMuc
                  key={n.id}
                  ma={n.ma}
                  ten={n.ghiChu ? `${n.ten} (${n.ghiChu})` : n.ten}
                  soViec={n.nhiemVu.length}
                  mo={nhomMo === n.id}
                >
                  <p>Nhóm này có ở {n.soDonVi} đơn vị.</p>
                  <Nut onClick={() => moBieu({ nhomId: n.id, viec: null })}>Thêm việc vào nhóm {n.ma}</Nut>
                  <BangDanhMuc
                    tieu={`Việc của nhóm ${n.ma}`}
                    cot={['Đơn vị có việc', 'Đơn vị đã khai']}
                    rong="Nhóm chưa có việc nào."
                    dong={n.nhiemVu.map((v) => ({
                      id: String(v.id),
                      ma: v.ma,
                      nhan: v.tenRutGon ?? v.noiDung,
                      phu: `${ngayHaiChuSoTrongChu(v.thoiHanGhi)}${v.tuKy ? `. Tính từ ${v.tuKy.ten}` : ''}`,
                      o: [`${v.soDonViCoViec} đơn vị`, `${v.soDonViDaKhai} đơn vị`],
                      anTuLuc: v.anTuLuc ? ngayVN(v.anTuLuc) : null,
                      onSua: () => moBieu({ nhomId: n.id, viec: v }),
                      onAn: () => setHoi({ viec: v, an: true }),
                      onHien: () => setHoi({ viec: v, an: false }),
                    }))}
                  />
                </KhoiNhomDanhMuc>
              ))}
            </>
          );
        }}
      </TaiDuLieu>
      <HopXacNhan
        mo={hoi !== null}
        tieu={hoi?.an ? `Ẩn việc ${hoi.viec.ma}?` : `Hiện lại việc ${hoi?.viec.ma ?? ''}?`}
        nhanNutNguyHiem={hoi?.an ? 'Ẩn việc' : 'Hiện lại'}
        bienXacNhan={hoi?.an ? 'nguy' : 'chinh'}
        dangXuLy={ghi.dangGui}
        onHuy={() => setHoi(null)}
        onXacNhan={doiAn}
      >
        {hoi?.viec.soDonViDaKhai ?? 0} đơn vị đã khai việc này. Nội dung đã khai được giữ nguyên.
      </HopXacNhan>
    </>
  );
}

const CHU_KY_BIEU = { KHONG: 'KHONG_LAP', MOI_QUY: 'MOI_QUY', MOI_NAM: 'MOI_NAM' } as const;

/** Tên trường của máy chủ → tên ô của biểu. */
const O_CUA: Record<string, keyof GiaTriViec> = {
  noiDung: 'noiDung',
  tenRutGon: 'tenRutGon',
  hanNgay: 'thoiHan',
  canNop: 'canNop',
  tuKyId: 'kyBatDau',
  batBuocBanPdf: 'coPdf',
  chiDanhDauMat: 'vanBanMat',
};

function BieuViec({
  nhom,
  viec,
  kyBatDau,
  onXong,
  onNguoiKhacSua,
  onHuy,
}: {
  nhom: NhomQuanTri;
  viec: NhiemVuQuanTri | null;
  kyBatDau: DanhMucQuanTri['kyBatDau'];
  onXong: (cau: string) => void;
  onNguoiKhacSua: () => void;
  onHuy: () => void;
}) {
  const [gia, setGia] = useState<GiaTriViec>(() => ({
    noiDung: viec?.noiDung ?? '',
    tenRutGon: viec?.tenRutGon ?? '',
    thoiHan: viec?.hanNgay ? hienNgay(viec.hanNgay) : '',
    chuKy: CHU_KY_BIEU[viec?.chuKy ?? 'KHONG'],
    canNop: viec?.canNop ?? '',
    coPdf: viec?.batBuocBanPdf ?? false,
    vanBanMat: viec?.chiDanhDauMat ?? false,
    kyBatDau: String(kyBatDau.macDinhId ?? ''),
  }));
  const [loi, setLoi] = useState<Record<string, string>>({});
  const [anhHuong, setAnhHuong] = useState<XemTruocNhiemVu | null>(null);
  const [goXacNhan, setGoXacNhan] = useState('');
  const ghi = useGui();
  const oAnhHuong = useGiuTieuDiem<HTMLDivElement>(anhHuong ? anhHuong.ma + anhHuong.cau.join() : null);
  const oDau = useGiuTieuDiem<HTMLHeadingElement>('mo');

  const chuKy = gia.chuKy === 'KHONG_LAP' ? 'KHONG' : gia.chuKy;
  // Sửa mà không đổi chu kỳ thì kỳ bắt đầu giữ nguyên, chỉ hiện để xem.
  const giuKy = viec !== null && chuKy === viec.chuKy;
  const kyChon = giuKy
    ? [{ id: gia.kyBatDau, nhan: viec.tuKy?.ten ?? 'Từ đầu' }]
    : kyBatDau.cacKy.map((k) => ({ id: String(k.id), nhan: k.ten }));
  const tuKyId = chuKy === 'KHONG' || giuKy || gia.kyBatDau === '' ? undefined : Number(gia.kyBatDau);

  /** Nội dung đã kiểm ở trang; null khi còn lỗi. */
  function docBieu(): NoiDungNhiemVu | null {
    const hanNgay = gia.thoiHan.trim() === '' ? null : (docNgay(gia.thoiHan) ?? gia.thoiHan);
    const kq = kiemNhiemVu(
      {
        noiDung: gia.noiDung,
        tenRutGon: gia.tenRutGon.trim() === '' ? null : gia.tenRutGon,
        hanNgay,
        chuKy,
        canNop: gia.canNop,
        batBuocBanPdf: gia.coPdf,
        chiDanhDauMat: gia.vanBanMat,
      },
      nhom.laViecChung,
    );
    setLoi(Object.fromEntries(kq.loi.map((l) => [l.path, l.message])));
    return kq.giaTri;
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
    const n = docBieu();
    if (!n) return;
    const { hanNgay, chuKy, batBuocBanPdf, chiDanhDauMat } = n;
    guiLen(async () => {
      setAnhHuong(
        await api.post<XemTruocNhiemVu>('/quan-tri/nhiem-vu/xem-truoc', {
          hanNgay,
          chuKy,
          batBuocBanPdf,
          chiDanhDauMat,
          ...(viec ? { id: viec.id } : { nhomId: nhom.id }),
        }),
      );
      setGoXacNhan('');
    });
  }

  function luu() {
    const n = docBieu();
    if (!n || !anhHuong) return;
    const xacNhan = anhHuong.canXacNhan ? goXacNhan.trim() : undefined;
    guiLen(async () => {
      const v = viec
        ? await api.put<NhiemVuQuanTri>(`/quan-tri/nhiem-vu/${viec.id}`, { ...n, phienBan: viec.phienBan, tuKyId, xacNhan })
        : await api.post<NhiemVuQuanTri>('/quan-tri/nhiem-vu', { ...n, nhomId: nhom.id, tuKyId, xacNhan });
      onXong(viec ? `Đã lưu việc ${v.ma}.` : `Đã thêm việc ${v.ma}.`);
    });
  }

  const loiBieu = Object.fromEntries(
    Object.entries(loi).flatMap(([k, v]) => (O_CUA[k] ? [[O_CUA[k], v]] : [])),
  ) as Partial<Record<keyof GiaTriViec, string>>;
  const loiKhac = Object.entries(loi).filter(([k]) => !O_CUA[k]);
  const canhBao = anhHuong ? [cauQuaHanNgay(anhHuong.soDonViQuaHanNgay)].filter((c) => anhHuong.cau.includes(c)) : [];
  const dong = anhHuong ? anhHuong.cau.filter((c) => !canhBao.includes(c)) : [];

  return (
    <div className="chong-khoi">
      <h2 ref={oDau} tabIndex={-1}>
        {viec ? `Sửa việc ${viec.ma}` : `Thêm việc vào nhóm ${nhom.ma} (mã ${nhom.maKeTiep})`}
      </h2>
      <BieuViecQuanTri
        gia={gia}
        loi={loiBieu}
        kyChon={kyChon}
        laThem={viec === null}
        thoiHanGhi={anhHuong ? ngayHaiChuSoTrongChu(anhHuong.thoiHanGhi) : undefined}
        onDoi={(truong, giaTri) => {
          setGia((g) => ({ ...g, [truong]: giaTri }));
          // Đổi nội dung thì phần xem trước cũ không còn đúng.
          setAnhHuong(null);
        }}
      />
      {loiKhac.map(([k, v]) => (
        <ThongBao key={k} loai="loi">
          {v}
        </ThongBao>
      ))}
      <LoiQuanTri loi={ghi.loi} />
      {anhHuong && (
        <div ref={oAnhHuong} tabIndex={-1} className="chong-khoi">
          <KhoiAnhHuong
            dong={dong.length > 0 || canhBao.length > 0 ? dong : [viec ? 'Không đổi cách tính của đơn vị nào.' : cauSoDonViCoViec(anhHuong.soDonViCoViec)]}
            canhBao={canhBao}
          />
          {anhHuong.canXacNhan ? (
            <KhoiGoXacNhan
              maCan={anhHuong.ma}
              value={goXacNhan}
              onDoi={setGoXacNhan}
              nhanNut="Lưu"
              dangXuLy={ghi.dangGui}
              onXacNhan={luu}
            />
          ) : (
            <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={luu}>
              Lưu
            </Nut>
          )}
        </div>
      )}
      {!anhHuong && (
        <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={xemTruoc}>
          Xem trước ảnh hưởng
        </Nut>
      )}
      <Nut onClick={onHuy}>Hủy</Nut>
    </div>
  );
}
