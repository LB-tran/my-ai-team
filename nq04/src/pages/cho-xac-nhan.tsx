/* Hàng chờ của Thẩm định (ARCHITECTURE.md mục 17.6; GIAO-DIEN.md mục 20.11). Thứ tự: gửi trước đứng trước. */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '@app/lib/api-client';
import { BaoCaoCuaBan } from '@/components/bao-cao/ban-bao-cao';
import { HangBaoCao, LOC_BAN_DAU } from '@/components/bao-cao/hang-bao-cao';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import {
  BoLoc,
  DauHieuViec,
  DongChoXacNhan,
  DongRong,
  Nut,
  OChon,
  OTimKiem,
  PhanTrang,
  ThanhThe,
  TieuDeTrang,
} from '@/components/ui';
import { SoLieuCuaBan } from '@/components/viec/ban-so-lieu';
import { ViecCuaBan } from '@/components/viec/ban-viec';
import { gioNgay, xongSauHan } from '@/components/viec/hien-viec';
import { CAC_LOAI_DON_VI } from '@/core/kieu';
import type { SoLieuNenTomTat, ViecChoXacNhan } from '@/core/kieu';
import { TEN_DE_NGHI_VIEC, TEN_LOAI_DON_VI } from '@/core/nhan';
import { useDemCho } from '@/hooks/use-dem-cho';
import { useTrang } from '@/hooks/use-trang';
import { useTre } from '@/hooks/use-tre';

const CO_TRANG = 20;
const so = (s: string | null): number | null => (s && /^[1-9]\d{0,8}$/.test(s) ? Number(s) : null);

export function ChoXacNhanPage() {
  useTrang('Chờ xác nhận');
  const [ts, setTs] = useSearchParams();
  const theTs = ts.get('the');
  const the = theTs === 'so-lieu' || theTs === 'bao-cao' ? theTs : 'viec';
  const kyId = so(ts.get('ky'));
  // Bộ lọc giữ ở trang, để mở chi tiết rồi quay về vẫn như cũ.
  const [locBaoCao, setLocBaoCao] = useState(LOC_BAN_DAU);
  const donViId = so(ts.get('donVi'));
  const nhiemVuId = so(ts.get('nhiemVu'));
  const dem = useDemCho(true);
  const [loai, setLoai] = useState('');
  const [tim, setTim] = useState('');
  const [trang, setTrang] = useState(1);
  const tuKhoa = useTre(tim.trim());

  const moDanhSach = () => setTs(the === 'viec' ? {} : { the });

  if (donViId !== null) {
    return (
      <>
        <TieuDeTrang tieu="Chờ xác nhận" />
        <Nut onClick={moDanhSach}>Về danh sách chờ</Nut>
        {the === 'bao-cao' && kyId !== null ? (
          <BaoCaoCuaBan key={`${donViId}-${kyId}`} donViId={donViId} kyId={kyId} duyet lienKetHoSo />
        ) : nhiemVuId !== null ? (
          <ViecCuaBan key={`${donViId}-${nhiemVuId}`} donViId={donViId} nhiemVuId={nhiemVuId} duyet />
        ) : (
          <SoLieuCuaBan
            key={donViId}
            donViId={donViId}
            duyet
            onChonViec={(id) => setTs({ the, donVi: String(donViId), nhiemVu: String(id) })}
          />
        )}
      </>
    );
  }

  return (
    <>
      <TieuDeTrang tieu="Chờ xác nhận" />
      <ThanhThe
        nhanNhom="Loại nội dung chờ"
        dangChon={the}
        onDoi={(ma) => {
          setTrang(1);
          setTs(ma === 'viec' ? {} : { the: ma });
        }}
        muc={[
          { ma: 'viec', nhan: 'Việc có thời hạn', soDem: dem.data?.viec },
          { ma: 'so-lieu', nhan: 'Số liệu nền', soDem: dem.data?.soLieuNen },
          { ma: 'bao-cao', nhan: 'Báo cáo quý', soDem: dem.data?.baoCaoQuy },
        ]}
      />
      <section className="khoi" id={`noi-dung-${the}`} role="tabpanel" aria-labelledby={`the-${the}`}>
        {the === 'bao-cao' ? (
          <HangBaoCao
            loc={locBaoCao}
            onLoc={setLocBaoCao}
            onMo={(donVi, ky) => setTs({ the, donVi: String(donVi), ky: String(ky) })}
          />
        ) : (
          <>
        <BoLoc ariaLabel="Bộ lọc hàng chờ">
          <OTimKiem
            nhan="Tìm theo tên đơn vị"
            maxLength={100}
            value={tim}
            onChange={(e) => {
              setTim(e.target.value);
              setTrang(1);
            }}
          />
          <OChon
            nhan="Loại đơn vị"
            value={loai}
            onChange={(e) => {
              setLoai(e.target.value);
              setTrang(1);
            }}
          >
            <option value="">Tất cả loại</option>
            {CAC_LOAI_DON_VI.map((x) => (
              <option key={x} value={x}>
                {TEN_LOAI_DON_VI[x]}
              </option>
            ))}
          </OChon>
        </BoLoc>
        {the === 'viec' ? (
          <HangViec
            query={{ page: trang, pageSize: CO_TRANG, loai, tuKhoa }}
            onTrang={setTrang}
            onMo={(c) => setTs({ donVi: String(c.donVi.id), nhiemVu: String(c.viec.nhiemVu.id) })}
          />
        ) : (
          <HangSoLieu
            query={{ page: trang, pageSize: CO_TRANG, loai, tuKhoa }}
            onTrang={setTrang}
            onMo={(c) => setTs({ the, donVi: String(c.donVi.id) })}
          />
        )}
          </>
        )}
      </section>
    </>
  );
}

type Query = { page: number; pageSize: number; loai: string; tuKhoa: string };
const tongTrang = (m: { total: number; pageSize: number }) => Math.max(1, Math.ceil(m.total / m.pageSize));

function HangViec({ query, onTrang, onMo }: { query: Query; onTrang: (t: number) => void; onMo: (c: ViecChoXacNhan) => void }) {
  const q = useQuery({
    queryKey: ['tham-dinh', 'viec', query],
    queryFn: ({ signal }) => api.getTrang<ViecChoXacNhan>('/tham-dinh/viec', { signal, query }),
    placeholderData: keepPreviousData,
  });
  return (
    <TaiDuLieu q={q}>
      {({ data, meta }) =>
        data.length === 0 ? (
          <DongRong noiDung="Không có việc nào đang chờ." />
        ) : (
          <>
            <ul>
              {data.map((c) => (
                <DongChoXacNhan
                  key={`${c.donVi.id}-${c.viec.nhiemVu.id}`}
                  donVi={c.donVi.ten}
                  loaiDonVi={TEN_LOAI_DON_VI[c.donVi.loai]}
                  noiDung={`${c.viec.nhiemVu.ma}: ${c.viec.nhiemVu.tenRutGon ?? c.viec.nhiemVu.noiDung}${
                    c.viec.deNghi ? ` (đề nghị: ${TEN_DE_NGHI_VIEC[c.viec.deNghi]})` : ''
                  }`}
                  thoiDiemGui={c.viec.guiLuc ? gioNgay(c.viec.guiLuc) : '–'}
                  dauHieu={
                    c.viec.thieuMinhChung || xongSauHan(c.viec) ? (
                      <DauHieuViec thieuMinhChung={c.viec.thieuMinhChung} xongSauHan={xongSauHan(c.viec)} />
                    ) : undefined
                  }
                  onMo={() => onMo(c)}
                />
              ))}
            </ul>
            <PhanTrang trang={meta.page} tongTrang={tongTrang(meta)} onDoi={onTrang} />
          </>
        )
      }
    </TaiDuLieu>
  );
}

function HangSoLieu({ query, onTrang, onMo }: { query: Query; onTrang: (t: number) => void; onMo: (c: SoLieuNenTomTat) => void }) {
  const q = useQuery({
    queryKey: ['tham-dinh', 'so-lieu-nen', query],
    queryFn: ({ signal }) => api.getTrang<SoLieuNenTomTat>('/tham-dinh/so-lieu-nen', { signal, query }),
    placeholderData: keepPreviousData,
  });
  return (
    <TaiDuLieu q={q}>
      {({ data, meta }) =>
        data.length === 0 ? (
          <DongRong noiDung="Không có số liệu nền nào đang chờ." />
        ) : (
          <>
            <ul>
              {data.map((c) => (
                <DongChoXacNhan
                  key={c.id}
                  donVi={c.donVi.ten}
                  loaiDonVi={TEN_LOAI_DON_VI[c.donVi.loai]}
                  noiDung="Số liệu nền"
                  thoiDiemGui={c.guiLuc ? gioNgay(c.guiLuc) : '–'}
                  dauHieu={c.nopSauHan ? <DauHieuViec nopSauHan /> : undefined}
                  onMo={() => onMo(c)}
                />
              ))}
            </ul>
            <PhanTrang trang={meta.page} tongTrang={tongTrang(meta)} onDoi={onTrang} />
          </>
        )
      }
    </TaiDuLieu>
  );
}
