/* Sửa đơn vị (ARCHITECTURE.md mục 21.6, 21.14 điểm 6). Chỉ Quản trị; không hiện số liệu của đơn vị. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { laNguoiKhacSua, LoiQuanTri } from '@/components/quan-tri/chung';
import { loiTheoO } from '@/components/viec/loi-ghi';
import {
  BieuDonViQuanTri,
  KhoiAnhHuong,
  KhoiGoXacNhan,
  Nut,
  ThongBao,
  ThongBaoCoNguoiSua,
  ThongBaoTuChoiDonVi,
  TieuDeTrang,
} from '@/components/ui';
import { CAU_KHONG_DOI_DUOC_PHAN_NAY, kiemDonVi } from '@/core/danh-muc';
import type { NoiDungDonVi } from '@/core/danh-muc';
import type { BieuSoRieng, DanhMucNhiemVu, LoaiDonVi } from '@/core/kieu';
import type { DonViDeSua, XemTruocDonVi } from '@/core/kieu-quan-tri';
import { TEN_BIEU_SO_RIENG, TEN_LOAI_DON_VI } from '@/core/nhan';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';
import { TrangKhongTimThayPage } from '../trang-loi';

export function DonViSuaPage() {
  const { id = '' } = useParams();
  if (!/^[1-9]\d{0,8}$/.test(id)) return <TrangKhongTimThayPage />;
  return <Trang key={id} id={id} />;
}

function Trang({ id }: { id: string }) {
  useTrang('Sửa đơn vị');
  const q = useQuery({
    queryKey: ['quan-tri', 'don-vi', id],
    queryFn: ({ signal }) => api.get<DonViDeSua>(`/quan-tri/don-vi/${id}`, { signal }),
    gcTime: 0,
  });
  const danhMuc = useQuery({
    queryKey: ['nhiem-vu'],
    queryFn: ({ signal }) => api.get<DanhMucNhiemVu>('/nhiem-vu', { signal }),
  });
  // Giữ ở đây: biểu dựng lại khi bản ghi đổi phiên bản, thông báo không được mất theo.
  const [ketQua, setKetQua] = useState<'da-luu' | 'nguoi-khac-sua' | null>(null);
  const oKetQua = useGiuTieuDiem<HTMLDivElement>(ketQua);
  if (q.error instanceof ApiError && q.error.status === 404) return <TrangKhongTimThayPage />;
  return (
    <>
      <TieuDeTrang tieu="Sửa đơn vị" />
      <ThanhQuanTri />
      <p>
        <Link className="lien-ket-dong" to={`/don-vi/${id}`}>
          Về hồ sơ đơn vị
        </Link>
      </p>
      {ketQua && (
        <div ref={oKetQua} tabIndex={-1}>
          {ketQua === 'da-luu' ? <ThongBao loai="dat">Đã lưu đơn vị.</ThongBao> : <ThongBaoCoNguoiSua />}
        </div>
      )}
      <TaiDuLieu q={danhMuc}>
        {(dm) => <TaiDuLieu q={q}>{(d) => <Bieu key={d.phienBan} d={d} danhMuc={dm} onKetQua={setKetQua} />}</TaiDuLieu>}
      </TaiDuLieu>
    </>
  );
}

function Bieu({
  d,
  danhMuc,
  onKetQua,
}: {
  d: DonViDeSua;
  danhMuc: DanhMucNhiemVu;
  onKetQua: (k: 'da-luu' | 'nguoi-khac-sua' | null) => void;
}) {
  const queryClient = useQueryClient();
  const [gia, setGia] = useState<NoiDungDonVi>({
    ten: d.ten,
    loai: d.loai,
    mucViecRieng: d.mucViecRieng,
    bieuSoRieng: d.bieuSoRieng,
  });
  const [loi, setLoi] = useState<Record<string, string>>({});
  const [anhHuong, setAnhHuong] = useState<XemTruocDonVi | null>(null);
  const [goXacNhan, setGoXacNhan] = useState('');
  const ghi = useGui();
  const oAnhHuong = useGiuTieuDiem<HTMLDivElement>(anhHuong ? JSON.stringify(anhHuong) : null);

  const nhomRieng = danhMuc.nhom.filter((n) => !n.laViecChung);

  function doi(p: Partial<NoiDungDonVi>) {
    setGia((g) => ({ ...g, ...p }));
    setAnhHuong(null);
    onKetQua(null);
  }

  function docBieu(): NoiDungDonVi | null {
    const kq = kiemDonVi(
      gia,
      nhomRieng.map((n) => n.muc),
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
        if (laNguoiKhacSua(e)) {
          onKetQua('nguoi-khac-sua');
          await queryClient.invalidateQueries({ queryKey: ['quan-tri', 'don-vi'] });
        }
        throw e;
      }
    });
  }

  function xemTruoc() {
    ghi.xoaLoi();
    setAnhHuong(null);
    onKetQua(null);
    const n = docBieu();
    if (!n) return;
    guiLen(async () => {
      setAnhHuong(await api.post<XemTruocDonVi>(`/quan-tri/don-vi/${d.id}/xem-truoc-sua`, n));
      setGoXacNhan('');
    });
  }

  function luu() {
    const n = docBieu();
    if (!n || !anhHuong) return;
    const xacNhan = anhHuong.canXacNhan ? goXacNhan.trim() : undefined;
    guiLen(async () => {
      await api.put(`/quan-tri/don-vi/${d.id}`, { ...n, phienBan: d.phienBan, xacNhan });
      setAnhHuong(null);
      onKetQua('da-luu');
      await queryClient.invalidateQueries();
    });
  }

  // Đã có báo cáo gửi hoặc xác nhận: biểu số riêng chỉ còn lựa chọn đang lưu.
  const bieuDangLuu = d.bieuSoRieng ?? '';
  const cacBieu = [
    { ma: '', nhan: 'Không có' },
    ...(Object.keys(TEN_BIEU_SO_RIENG) as BieuSoRieng[]).map((ma) => ({ ma: ma as string, nhan: TEN_BIEU_SO_RIENG[ma] })),
  ].filter((b) => !d.khoaPhanSoLieu || b.ma === bieuDangLuu);

  const dong = anhHuong
    ? [
        `Số việc sẽ thêm: ${anhHuong.soViecThem}.`,
        `Số việc sẽ bớt: ${anhHuong.soViecBot}.`,
        ...(anhHuong.doiBieuSoRieng ? ['Biểu số riêng của đơn vị sẽ đổi.'] : []),
        ...anhHuong.cau,
      ]
    : [];

  return (
    <div className="chong-khoi">
      {d.tenCanLamSach && (
        <ThongBao loai="canh">Tên đang lưu có ký tự vô hình hoặc khoảng trắng thừa. Lưu lại là sạch.</ThongBao>
      )}
      {d.khoaPhanSoLieu && (
        <ThongBao loai="luu-y">
          Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được biểu số riêng, và không đổi được việc đơn vị có
          phải nhập số chung hay không.
        </ThongBao>
      )}
      {d.mucViecRiengKhoa.length > 0 && (
        <ThongBao loai="luu-y">
          Không bỏ được mục {d.mucViecRiengKhoa.join(', ')} và không đổi được loại đơn vị, vì báo cáo quý đã gửi hoặc đã
          xác nhận có kết quả việc của nhóm này.
        </ThongBao>
      )}
      <BieuDonViQuanTri
        ten={gia.ten}
        loai={gia.loai}
        cacLoai={(Object.keys(TEN_LOAI_DON_VI) as LoaiDonVi[])
          .filter((ma) => d.mucViecRiengKhoa.length === 0 || ma === d.loai)
          .map((ma) => ({ ma, nhan: TEN_LOAI_DON_VI[ma] }))}
        nhomRieng={nhomRieng.map((n) => ({ ma: n.muc, nhan: `${n.muc}. ${n.ten}` }))}
        chonNhom={gia.mucViecRieng}
        bieu={gia.bieuSoRieng ?? ''}
        cacBieu={cacBieu}
        loi={{ ten: loi.ten, loai: loi.loai }}
        onDoiTen={(ten) => doi({ ten })}
        onDoiLoai={(loai) =>
          doi(
            loai === 'CO_QUAN_RIENG'
              ? { loai }
              : // Chỉ cơ quan có việc riêng mới có mục việc riêng và biểu số riêng.
                { loai: loai as LoaiDonVi, mucViecRieng: [], bieuSoRieng: null },
          )
        }
        onDoiNhom={(muc, chon) =>
          (chon || !d.mucViecRiengKhoa.includes(muc)) &&
          doi({ mucViecRieng: chon ? [...gia.mucViecRieng, muc] : gia.mucViecRieng.filter((m) => m !== muc) })
        }
        onDoiBieu={(b) => doi({ bieuSoRieng: b === '' ? null : (b as BieuSoRieng) })}
      />
      {[loi.mucViecRieng, loi.bieuSoRieng].filter(Boolean).map((c) => (
        <ThongBao key={c} loai="loi">
          {c}
        </ThongBao>
      ))}
      {ghi.loi instanceof ApiError && ghi.loi.message === CAU_KHONG_DOI_DUOC_PHAN_NAY ? (
        <ThongBaoTuChoiDonVi />
      ) : (
        <LoiQuanTri loi={ghi.loi} />
      )}
      {anhHuong ? (
        <div ref={oAnhHuong} tabIndex={-1} className="chong-khoi">
          <KhoiAnhHuong dong={dong} />
          {anhHuong.khongLuuDuocVi ? (
            <ThongBaoTuChoiDonVi />
          ) : anhHuong.canXacNhan ? (
            <KhoiGoXacNhan
              maCan={anhHuong.chuoiXacNhan}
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
      ) : (
        <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={xemTruoc}>
          Xem trước ảnh hưởng
        </Nut>
      )}
    </div>
  );
}
