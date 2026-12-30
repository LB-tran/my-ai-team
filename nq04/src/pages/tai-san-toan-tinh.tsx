/* Dự án, nhà đất toàn tỉnh (ARCHITECTURE.md mục 19.6.3). Không xếp hạng: thứ tự theo máy chủ trả. */
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, thongDiepLoi } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { bonSo, GOC_BAN, ngayHoacTrong, taiTepTaiSan, tenDiaBan } from '@/components/tai-san/chung';
import {
  BoLoc,
  BonSoTaiSan,
  ChuyenCheDoTaiSan,
  DongCoTheTrung,
  DongTaiSan,
  Nut,
  OChon,
  OTimKiem,
  PhanTrang,
  ThanhThe,
  ThongBao,
  TieuDeTrang,
} from '@/components/ui';
import type { CapCoTheTrung, TrangCoTheTrung, DemToanTinh, DiaBan, DonVi, NhomTaiSan, TaiSanToanTinh, TrangTaiSan } from '@/core/kieu';
import { CAC_LOAI_TAI_SAN, CAC_TINH_TRANG_TAI_SAN } from '@/core/kieu';
import { TEN_LOAI_DON_VI, TEN_LOAI_TAI_SAN, TEN_TINH_TRANG_TAI_SAN } from '@/core/nhan';
import { CAU_NHIEU_XA } from '@/core/tai-san';
import { useTrang } from '@/hooks/use-trang';
import { useTre } from '@/hooks/use-tre';

const CO_TRANG = 20;
const KHOA_LOC = ['loai', 'tinhTrang', 'quaHan', 'diaBanId', 'donViId', 'loaiDonVi', 'tuKhoa', 'trangThaiMuc'] as const;

async function moiDonVi(signal: AbortSignal): Promise<DonVi[]> {
  const ds: DonVi[] = [];
  for (let page = 1; page <= 20; page++) {
    const t = await api.getTrang<DonVi>('/don-vi', { query: { page, pageSize: 100 }, signal });
    ds.push(...t.data);
    if (ds.length >= t.meta.total || t.data.length === 0) break;
  }
  return ds;
}

export function TaiSanToanTinhPage() {
  useTrang('Dự án, nhà đất toàn tỉnh', 'tai-san-toan-tinh');
  const [tham, setTham] = useSearchParams();
  const the = tham.get('the') === 'trung' ? 'trung' : 'ds';
  const xemTheo = tham.get('xemTheo') === 'don-vi' ? 'don-vi' : 'dia-ban';
  const trang = Math.max(1, Number(tham.get('trang')) || 1);
  const loc: Record<string, string> = Object.fromEntries(KHOA_LOC.flatMap((k) => (tham.get(k) ? [[k, tham.get(k)!]] : [])));

  function dat(doi: Record<string, string | undefined>, giuTrang = false) {
    setTham(
      (cu) => {
        const p = new URLSearchParams(cu);
        for (const [k, v] of Object.entries(doi)) {
          if (v) p.set(k, v);
          else p.delete(k);
        }
        if (!giuTrang) p.delete('trang');
        return p;
      },
      { replace: true },
    );
  }

  const dem = useQuery({
    queryKey: ['tai-san-ban', 'dem'],
    queryFn: ({ signal }) => api.get<TaiSanToanTinh>('/tai-san/dem', { signal }),
  });
  const [trangTrung, setTrangTrung] = useState(1);
  const trung = useQuery({
    queryKey: ['tai-san-ban', 'trung', trangTrung],
    queryFn: ({ signal }) =>
      api.getTrang<CapCoTheTrung>('/tai-san/co-the-trung', {
        query: { page: trangTrung, pageSize: CO_TRANG },
        signal,
      }) as Promise<TrangCoTheTrung>,
  });

  return (
    <>
      <TieuDeTrang tieu="Dự án, nhà đất toàn tỉnh" />
      <TaiDuLieu q={dem}>
        {(d) => (
          <>
            {CAC_LOAI_TAI_SAN.map((l) => (
              <NhomSo
                key={l}
                tieu={TEN_LOAI_TAI_SAN[l]}
                so={l === 'NHA_DAT' ? d.nhaDat : d.duAn}
                dangLoc={loc.loai === l ? (loc.tinhTrang ?? 'TONG') : undefined}
                onLoc={(ma) => dat({ loai: l, tinhTrang: ma === 'TONG' ? undefined : ma, the: undefined })}
              />
            ))}
          </>
        )}
      </TaiDuLieu>
      <ThanhThe
        nhanNhom="Phần xem"
        muc={[
          { ma: 'ds', nhan: 'Danh sách' },
          { ma: 'trung', nhan: trung.data ? `Có thể trùng (${trung.data.meta.total})` : 'Có thể trùng' },
        ]}
        dangChon={the}
        onDoi={(ma) => dat({ the: ma === 'trung' ? ma : undefined })}
      />
      <div id={`noi-dung-${the}`} role="tabpanel" aria-labelledby={`the-${the}`}>
        {the === 'ds' ? (
          <DanhSach
            loc={loc}
            xemTheo={xemTheo}
            trang={trang}
            dat={dat}
            chuaKhai={{
              NHA_DAT: new Set(dem.data?.nhaDat.donViChuaKhai.map((x) => x.id)),
              DU_AN: new Set(dem.data?.duAn.donViChuaKhai.map((x) => x.id)),
            }}
          />
        ) : (
          <TaiDuLieu q={trung}>{(t) => <CoTheTrung t={t} onTrang={setTrangTrung} />}</TaiDuLieu>
        )}
      </div>
    </>
  );
}

function NhomSo({ tieu, so, dangLoc, onLoc }: { tieu: string; so: DemToanTinh; dangLoc?: string; onLoc: (ma: string) => void }) {
  const [mo, setMo] = useState(false);
  const daKhai = so.khai.coMuc + so.khai.khongCo;
  return (
    <div className="khoi">
      <BonSoTaiSan tieu={tieu} {...bonSo(so.dem, daKhai === 0)} dangLoc={dangLoc} onLoc={onLoc} />
      {so.dem.quaHan > 0 && <p>Quá hạn xử lý: {so.dem.quaHan} mục (trong số đã có phương án).</p>}
      <p>
        Tính trên {daKhai} đơn vị đã khai;{' '}
        <Nut aria-expanded={mo} onClick={() => setMo(!mo)} disabled={so.khai.chuaKhai === 0}>
          {so.khai.chuaKhai} đơn vị chưa khai
        </Nut>
        .
      </p>
      {mo && (
        <ul aria-label={`Đơn vị chưa khai ${tieu}`}>
          {so.donViChuaKhai.map((x) => (
            <li key={x.id}>
              <Link className="lien-ket-dong" to={`/don-vi/${x.id}`}>
                {x.ten}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DanhSach({
  loc,
  xemTheo,
  trang,
  dat,
  chuaKhai,
}: {
  loc: Record<string, string>;
  xemTheo: 'dia-ban' | 'don-vi';
  trang: number;
  dat: (doi: Record<string, string | undefined>, giuTrang?: boolean) => void;
  chuaKhai: Record<'NHA_DAT' | 'DU_AN', Set<number>>;
}) {
  const navigate = useNavigate();
  const [tuKhoa, setTuKhoa] = useState(loc.tuKhoa ?? '');
  const tre = useTre(tuKhoa.trim(), 350);
  const tuKhoaTrenDiaChi = loc.tuKhoa ?? '';
  useEffect(() => {
    if (tre !== tuKhoaTrenDiaChi) dat({ tuKhoa: tre || undefined });
    // Chỉ chạy khi người dùng ngừng gõ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tre]);
  const [loiXuat, setLoiXuat] = useState<string | null>(null);
  const ds = useQuery({
    queryKey: ['tai-san-ban', 'trang', loc, xemTheo, trang],
    // Phản hồi là {data, nhom, meta} ở tầng ngoài cùng nên đọc cả phong bì.
    queryFn: async ({ signal }) =>
      (await api.getTrang<never>('/tai-san', {
        query: { ...loc, xemTheo, page: trang, pageSize: CO_TRANG },
        signal,
      })) as unknown as TrangTaiSan,
  });
  const diaBan = useQuery({ queryKey: ['dia-ban'], queryFn: ({ signal }) => api.get<DiaBan[]>('/dia-ban', { signal }) });
  const donVi = useQuery({ queryKey: ['don-vi', 'moi'], queryFn: ({ signal }) => moiDonVi(signal) });

  function xuat() {
    const chuoi = new URLSearchParams(loc).toString();
    taiTepTaiSan(`/tai-san/xuat-excel${chuoi ? `?${chuoi}` : ''}`, 'danh-muc-du-an-nha-dat.xlsx', setLoiXuat);
  }

  const chon = (khoa: string, nhan: string, luaChon: [string, string][], tatCa = 'Tất cả') => (
    <OChon nhan={nhan} value={loc[khoa] ?? ''} onChange={(e) => dat({ [khoa]: e.target.value || undefined })}>
      {tatCa && <option value="">{tatCa}</option>}
      {luaChon.map(([gia, chu]) => (
        <option key={gia} value={gia}>
          {chu}
        </option>
      ))}
    </OChon>
  );

  /** Đơn vị chưa khai một loại thì số của loại đó là "–", không phải 0. */
  const soCua = (n: NhomTaiSan, l: 'NHA_DAT' | 'DU_AN') => {
    const so = l === 'NHA_DAT' ? n.nhaDat.tong : n.duAn.tong;
    return xemTheo === 'don-vi' && so === 0 && chuaKhai[l].has(n.id) ? '–' : String(so);
  };

  return (
    <>
      <ChuyenCheDoTaiSan
        che={xemTheo === 'don-vi' ? 'DON_VI' : 'XA'}
        onDoi={(che) => dat({ xemTheo: che === 'DON_VI' ? 'don-vi' : undefined })}
      />
      {xemTheo === 'dia-ban' && <p>{CAU_NHIEU_XA}</p>}
      <BoLoc ariaLabel="Bộ lọc dự án, nhà đất">
        <OTimKiem nhan="Tìm theo tên hoặc mã" maxLength={200} value={tuKhoa} onChange={(e) => setTuKhoa(e.target.value)} />
        {chon('loai', 'Loại', CAC_LOAI_TAI_SAN.map((l) => [l, TEN_LOAI_TAI_SAN[l]]))}
        {chon('tinhTrang', 'Tình trạng', CAC_TINH_TRANG_TAI_SAN.map((t) => [t, TEN_TINH_TRANG_TAI_SAN[t]]))}
        {chon('quaHan', 'Quá hạn xử lý', [['true', 'Chỉ mục quá hạn']])}
        {chon('diaBanId', 'Xã, phường', (diaBan.data ?? []).map((x) => [String(x.id), x.ten]))}
        {chon('donViId', 'Đơn vị phải xử lý', (donVi.data ?? []).map((x) => [String(x.id), x.ten]))}
        {chon('loaiDonVi', 'Loại đơn vị', Object.entries(TEN_LOAI_DON_VI))}
        {chon('trangThaiMuc', 'Mục đang tính / Đã bỏ / Đã gộp', [['da-bo', 'Đã bỏ'], ['da-gop', 'Đã gộp']], 'Mục đang tính')}
      </BoLoc>
      {(diaBan.isError || donVi.isError) && (
        <ThongBao loai="loi">
          Không tải được danh sách để lọc. {thongDiepLoi(diaBan.error ?? donVi.error)}
        </ThongBao>
      )}
      <Nut onClick={xuat}>Xuất Excel</Nut>
      {loiXuat && <ThongBao loai="loi">{loiXuat}</ThongBao>}
      <TaiDuLieu q={ds}>
        {(t) =>
          t.data.length === 0 ? (
            <p role="status">Không có mục nào đúng bộ lọc.</p>
          ) : (
            <>
              <p role="status">{t.meta.soMuc} mục.</p>
              {t.nhom.map((n) => (
                <section className="khoi" key={n.id} aria-label={n.ten}>
                  <h2>{n.ten}</h2>
                  <p>
                    {TEN_LOAI_TAI_SAN.NHA_DAT}: {soCua(n, 'NHA_DAT')} · {TEN_LOAI_TAI_SAN.DU_AN}: {soCua(n, 'DU_AN')}
                  </p>
                  <ul>
                    {t.data
                      .filter((x) => x.nhomId === n.id)
                      .map(({ muc: m }) => (
                        <DongTaiSan
                          key={m.id}
                          ma={m.ma}
                          ten={m.ten}
                          diaBan={tenDiaBan(m)}
                          donViPhaiXuLy={m.donVi.ten}
                          tinhTrang={m.tinhTrang}
                          quaHan={m.quaHanXuLy}
                          han={ngayHoacTrong(m.hanXuLy) || null}
                          daGop={m.daGop}
                          daBo={m.daBo}
                          gopVaoMa={m.gopVaoMa}
                          onMo={() => void navigate(`${GOC_BAN}/${m.id}`)}
                        />
                      ))}
                  </ul>
                </section>
              ))}
              {t.meta.total > t.meta.pageSize && (
                <PhanTrang
                  trang={t.meta.page}
                  tongTrang={Math.ceil(t.meta.total / t.meta.pageSize)}
                  onDoi={(n) => dat({ trang: n > 1 ? String(n) : undefined }, true)}
                />
              )}
            </>
          )
        }
      </TaiDuLieu>
    </>
  );
}

function CoTheTrung({ t, onTrang }: { t: TrangCoTheTrung; onTrang: (n: number) => void }) {
  const navigate = useNavigate();
  const chuaDoHet = t.meta.chuaDoHet && (
    <ThongBao loai="luu-y">Danh mục rất lớn nên máy mới dò được một phần. Danh sách dưới đây có thể chưa đủ.</ThongBao>
  );
  if (t.meta.total === 0) {
    return (
      <>
        {chuaDoHet}
        <p>Không có cặp nào có thể trùng.</p>
      </>
    );
  }
  const tong = Math.ceil(t.meta.total / t.meta.pageSize);
  return (
    <section className="khoi" aria-label="Các cặp có thể trùng">
      {chuaDoHet}
      {/* Bọc ngoài để danh sách cách dòng lưu ý theo khoảng cách chung của khối. */}
      <div>
        <ul>
          {t.data.map((c) => (
            <DongCoTheTrung
              key={`${c.a.id}-${c.b.id}`}
              a={{ ma: c.a.ma, ten: `${c.a.ten} (${c.a.donVi.ten})` }}
              b={{ ma: c.b.ma, ten: `${c.b.ten} (${c.b.donVi.ten})` }}
              onSoSanh={() => void navigate(`${GOC_BAN}/so-sanh?a=${c.a.id}&b=${c.b.id}`)}
            />
          ))}
        </ul>
      </div>
      {tong > 1 && <PhanTrang trang={t.meta.page} tongTrang={tong} onDoi={onTrang} />}
    </section>
  );
}
