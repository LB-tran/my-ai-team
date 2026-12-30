/* Kỳ báo cáo của Quản trị: tạo kỳ quý, sửa hạn, mở, khóa, mở lại (ARCHITECTURE.md 18.3.1; GIAO-DIEN.md mục 20.15). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import type { TaoKyGui } from '@app/lib/api-types';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { LoiGhi, loiTheoO } from '@/components/viec/loi-ghi';
import { BangKyQuanTri, HopXacNhan, OChon, OChu, ONgay, OVietMuc12, ThongBao, TieuDeTrang } from '@/components/ui';
import type { KyBaoCao } from '@/core/kieu';
import { LY_DO_MO_LAI_TOI_DA, NAM_KY_CUOI, NAM_KY_DAU, laNamKy, loiHanNop, ngayCuaQuy, tenKyTrongCau, theoThuTuKy } from '@/core/ky';
import { docNgay, hienNgay } from '@/core/ngay';
import { tenKy } from '@/core/nhan';
import { kiemDoanVan } from '@/core/viec';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const SO_LA_MA = ['I', 'II', 'III', 'IV'];
const KHOA = ['ky'];

type Hop = { loai: 'tao' } | { loai: 'sua-han' | 'mo' | 'khoa' | 'mo-lai'; ky: KyBaoCao };

export function KyBaoCaoPage() {
  useTrang('Kỳ báo cáo');
  const queryClient = useQueryClient();
  const q = useQuery({ queryKey: KHOA, queryFn: ({ signal }) => api.get<KyBaoCao[]>('/ky', { signal }) });
  const [hop, setHop] = useState<Hop | null>(null);
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [nam, setNam] = useState(String(NAM_KY_DAU));
  const [quy, setQuy] = useState(1);
  // null: chưa sửa, dùng hạn mặc định (ngày 10 tháng sau quý) hoặc hạn hiện có.
  const [han, setHan] = useState<string | null>(null);
  const [lyDo, setLyDo] = useState('');
  const [loiO, setLoiO] = useState<Record<string, string>>({});
  const ghi = useGui();
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);

  const hanMacDinh = laNamKy(Number(nam)) ? hienNgay(ngayCuaQuy(Number(nam), quy).hanNop) : '';
  const hanDangGo = han ?? (hop?.loai === 'sua-han' ? hienNgay(hop.ky.hanNop) : hanMacDinh);

  function mo(h: Hop) {
    setHop(h);
    setHan(null);
    setLyDo('');
    setLoiO({});
    setThongBao(null);
    ghi.xoaLoi();
  }
  const dong = () => {
    setHop(null);
    setLoiO({});
    ghi.xoaLoi();
  };

  function thucHien(lenh: () => Promise<KyBaoCao>, cau: (k: KyBaoCao) => string) {
    void ghi.chay(async () => {
      try {
        const k = await lenh();
        setHop(null);
        setThongBao(cau(k));
        await queryClient.invalidateQueries({ queryKey: KHOA });
      } catch (e) {
        setLoiO(loiTheoO(e));
        throw e;
      }
    });
  }

  function xacNhan() {
    if (!hop) return;
    setLoiO({});
    if (hop.loai === 'tao') {
      const n = Number(nam);
      if (!/^\d{4}$/.test(nam.trim()) || !laNamKy(n)) return setLoiO({ nam: `Năm từ ${NAM_KY_DAU} đến ${NAM_KY_CUOI}.` });
      const hanNop = docNgay(hanDangGo);
      const sai = loiHanNop(hanNop, ngayCuaQuy(n, quy).denNgay);
      if (sai) return setLoiO({ hanNop: sai });
      const than: TaoKyGui = { nam: n, quy, hanNop: hanNop! };
      return thucHien(
        () => api.post<KyBaoCao>('/quan-tri/ky', than),
        (k) => `Đã tạo ${tenKyTrongCau(k)}. Kỳ đang ở trạng thái chưa mở.`,
      );
    }
    const { ky } = hop;
    const goc = `/quan-tri/ky/${ky.id}`;
    if (hop.loai === 'sua-han') {
      const hanNop = docNgay(hanDangGo);
      const sai = loiHanNop(hanNop, ky.denNgay);
      if (sai) return setLoiO({ hanNop: sai });
      return thucHien(
        () => api.put<KyBaoCao>(goc, { hanNop }),
        (k) => `Đã sửa hạn nộp ${tenKyTrongCau(k)} thành ${hienNgay(k.hanNop)}.`,
      );
    }
    if (hop.loai === 'mo-lai') {
      const kq = kiemDoanVan('lyDo', lyDo, 'Ghi lý do mở lại.');
      if (kq.giaTri === null) return setLoiO(Object.fromEntries(kq.loi.map((l) => [l.path, l.message])));
      if (kq.giaTri.length > LY_DO_MO_LAI_TOI_DA) return setLoiO({ lyDo: `Chỉ viết tối đa ${LY_DO_MO_LAI_TOI_DA} ký tự.` });
      return thucHien(
        () => api.post<KyBaoCao>(`${goc}/mo-lai`, { lyDo: kq.giaTri }),
        (k) => `Đã mở lại ${tenKyTrongCau(k)}.`,
      );
    }
    const loai = hop.loai;
    thucHien(
      () => api.post<KyBaoCao>(`${goc}/${loai}`),
      (k) => `Đã ${loai === 'mo' ? 'mở' : 'khóa'} ${tenKyTrongCau(k)}.`,
    );
  }

  /** Còn kỳ quý đứng trước chưa mở thì nhắc khi mở kỳ (18.15 điểm 11). */
  function canhMo(ky: KyBaoCao, ds: KyBaoCao[]): string | null {
    const truoc = ds
      .filter((k) => k.loai === 'QUY' && k.trangThai === 'CHUA_MO' && k.denNgay < ky.denNgay)
      .sort(theoThuTuKy)
      .at(-1);
    if (!truoc || ky.loai !== 'QUY') return null;
    return `${tenKy(truoc)} chưa mở. Mở ${tenKyTrongCau(ky)} trước thì số tồn đầu quý ${SO_LA_MA[ky.quy - 1]} lấy từ quý gần nhất đã mở.`;
  }

  /** Tiêu đề hộp là câu hỏi có tên kỳ, để không nhầm số liệu nền với kỳ quý. */
  const cauHoi = (loai: Exclude<Hop['loai'], 'tao'>, ky: KyBaoCao): string =>
    loai === 'sua-han' ? `Sửa hạn nộp kỳ ${tenKy(ky)}` : `${tieuHop[loai][0]} ${tenKy(ky)}?`;

  const tieuHop: Record<Hop['loai'], [string, string]> = {
    tao: ['Tạo kỳ quý', 'Tạo kỳ quý'],
    'sua-han': ['Sửa hạn nộp', 'Sửa hạn nộp'],
    mo: ['Mở kỳ', 'Mở kỳ'],
    khoa: ['Khóa kỳ', 'Khóa kỳ'],
    'mo-lai': ['Mở lại kỳ', 'Mở lại kỳ'],
  };

  return (
    <>
      <TieuDeTrang tieu="Kỳ báo cáo" />
      <ThanhQuanTri />
      {thongBao && (
        <div ref={oXong} tabIndex={-1}>
          <ThongBao loai="dat">{thongBao}</ThongBao>
        </div>
      )}
      <TaiDuLieu q={q}>
        {(ds) => {
          const tim = (id: number) => ds.find((k) => k.id === id)!;
          const canh = hop?.loai === 'mo' ? canhMo(hop.ky, ds) : null;
          return (
            <>
              <BangKyQuanTri
                ky={ds.map((k) => ({ id: k.id, ten: tenKy(k), hanNop: hienNgay(k.hanNop), trangThai: k.trangThai, laNen: k.loai === 'SO_LIEU_NEN' }))}
                onTaoKy={() => mo({ loai: 'tao' })}
                onSuaHan={(id) => mo({ loai: 'sua-han', ky: tim(id) })}
                onMo={(id) => mo({ loai: 'mo', ky: tim(id) })}
                onKhoa={(id) => mo({ loai: 'khoa', ky: tim(id) })}
                onMoLai={(id) => mo({ loai: 'mo-lai', ky: tim(id) })}
              />
              <HopXacNhan
                mo={hop !== null}
                tieu={!hop ? '' : hop.loai === 'tao' ? tieuHop.tao[0] : cauHoi(hop.loai, hop.ky)}
                nhanNutNguyHiem={hop ? tieuHop[hop.loai][1] : ''}
                bienXacNhan={hop?.loai === 'khoa' ? 'nguy' : 'chinh'}
                dangXuLy={ghi.dangGui}
                onHuy={dong}
                onXacNhan={xacNhan}
              >
                {hop?.loai === 'tao' && (
                  <>
                    <OChu
                      nhan="Năm"
                      inputMode="numeric"
                      maxLength={4}
                      value={nam}
                      loi={loiO.nam}
                      onChange={(e) => setNam(e.target.value)}
                    />
                    <OChon nhan="Quý" value={String(quy)} onChange={(e) => setQuy(Number(e.target.value))}>
                      {SO_LA_MA.map((s, i) => (
                        <option key={s} value={i + 1}>
                          Quý {s}
                        </option>
                      ))}
                    </OChon>
                  </>
                )}
                {(hop?.loai === 'tao' || hop?.loai === 'sua-han') && (
                  <ONgay nhan="Hạn nộp" value={hanDangGo} loi={loiO.hanNop} onChange={(e) => setHan(e.target.value)} />
                )}
                {hop?.loai === 'mo' && (
                  <>
                    <p>Đơn vị bắt đầu nhập và gửi báo cáo của {tenKyTrongCau(hop.ky)}.</p>
                    {canh && <ThongBao loai="canh">{canh}</ThongBao>}
                  </>
                )}
                {hop?.loai === 'khoa' && (
                  <>
                    <p>Khóa {tenKyTrongCau(hop.ky)} rồi thì không ai sửa, gửi hay xác nhận được gì thuộc kỳ này.</p>
                    {hop.ky.loai === 'SO_LIEU_NEN' && (
                      <ThongBao loai="canh">
                        Đây là kỳ số liệu nền, không phải kỳ quý. Khóa kỳ này thì đơn vị không sửa được số liệu nền.
                      </ThongBao>
                    )}
                  </>
                )}
                {hop?.loai === 'mo-lai' && (
                  <p>
                    Mở lại {tenKyTrongCau(hop.ky)} để sửa, gửi và xác nhận được trở lại.
                    {hop.ky.loai === 'SO_LIEU_NEN' && ' Đây là kỳ số liệu nền, không phải kỳ quý.'}
                  </p>
                )}
                {hop?.loai === 'mo-lai' && (
                  <OVietMuc12
                    nhan="Lý do mở lại (bắt buộc)"
                    toiDa={LY_DO_MO_LAI_TOI_DA}
                    value={lyDo}
                    loi={loiO.lyDo}
                    onChange={(e) => setLyDo(e.target.value)}
                  />
                )}
                <LoiGhi
                  loi={ghi.loi}
                  onTaiLai={() => {
                    dong();
                    void q.refetch();
                  }}
                />
              </HopXacNhan>
            </>
          );
        }}
      </TaiDuLieu>
    </>
  );
}
