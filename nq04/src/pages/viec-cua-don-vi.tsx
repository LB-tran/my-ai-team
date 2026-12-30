import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { BangDuLieu, BoCucHaiCot, DanhSachViec, ThanhThe, TieuDeTrang } from '@/components/ui';
import { CapNhatViec } from '@/components/viec/cap-nhat-viec';
import { theoNhom } from '@/components/viec/hien-viec';
import { KhongConApDungCuaDonVi } from '@/components/viec/khong-ap-dung';
import type { NhiemVu, Ngay, ViecChiTiet, ViecCuaDonVi } from '@/core/kieu';
import { useDsBaoCao } from '@/hooks/use-bao-cao';
import { useTrang } from '@/hooks/use-trang';

export function ViecCuaDonViPage() {
  useTrang('Việc của đơn vị', '/viec-cua-don-vi');
  const { nhiemVuId } = useParams();
  const navigate = useNavigate();
  const [loc, setLoc] = useState('tat-ca');
  const q = useQuery({
    queryKey: ['viec', 'cua-toi'],
    queryFn: ({ signal }) => api.get<ViecCuaDonVi>('/viec-cua-toi', { signal }),
  });
  const id = nhiemVuId && /^[1-9]\d{0,8}$/.test(nhiemVuId) ? Number(nhiemVuId) : null;

  // Chọn việc thì đưa tiêu điểm tới phần cập nhật, để bàn phím và điện thoại đi đúng chỗ.
  const vung = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (id === null) return;
    vung.current?.focus({ preventScroll: true });
    vung.current?.scrollIntoView({ block: 'nearest' });
  }, [id]);

  return (
    <>
      <TieuDeTrang tieu="Việc của đơn vị" />
      <TaiDuLieu q={q}>
        {(d) => {
          const coRieng =
            d.coThoiHan.some((v) => !v.nhiemVu.laViecChung) ||
            [...d.moiQuy, ...d.moiNam].some((n) => !n.laViecChung);
          const hop = (n: NhiemVu) => loc === 'tat-ca' || n.laViecChung === (loc === 'chung');
          const hienCo = d.coThoiHan.filter((v) => hop(v.nhiemVu));
          return (
            <BoCucHaiCot
              dangXemCapNhat={nhiemVuId !== undefined}
              onQuayLai={() => void navigate('/viec-cua-don-vi')}
              danhSach={
                <>
                  {coRieng && (
                    <ThanhThe
                      nhanNhom="Lọc việc"
                      dangChon={loc}
                      onDoi={setLoc}
                      muc={[
                        { ma: 'tat-ca', nhan: 'Tất cả' },
                        { ma: 'chung', nhan: 'Việc chung' },
                        { ma: 'rieng', nhan: 'Việc riêng' },
                      ]}
                    />
                  )}
                  <div id={`noi-dung-${loc}`}>
                    <DanhSachViec
                      nhom={theoNhom(hienCo)}
                      maChon={d.coThoiHan.find((v) => v.nhiemVu.id === id)?.nhiemVu.ma}
                      onChon={(ma) => {
                        const v = d.coThoiHan.find((x) => x.nhiemVu.ma === ma);
                        if (v) void navigate(`/viec-cua-don-vi/${v.nhiemVu.id}`);
                      }}
                      rongChu="Đơn vị không có việc có thời hạn trong mục này."
                    />
                    <BangLapLai
                      tieu="Việc mỗi quý"
                      cau={<LienKetBaoCao />}
                      viec={d.moiQuy.filter(hop)}
                    />
                    <BangLapLai
                      tieu="Việc mỗi năm"
                      cau={
                        <>
                          Việc mỗi năm nhắc ở quý IV. <LienKetBaoCao />
                        </>
                      }
                      viec={d.moiNam.filter(hop)}
                    />
                    <KhongConApDungCuaDonVi ds={d.khongConApDung} />
                  </div>
                </>
              }
              capNhat={
                <div ref={vung} tabIndex={-1}>
                  {nhiemVuId === undefined ? (
                    <p>Chọn một việc trong danh sách để cập nhật.</p>
                  ) : id === null || ![...d.coThoiHan, ...d.khongConApDung].some((v) => v.nhiemVu.id === id) ? (
                    <p>Không tìm thấy việc này trong danh sách việc của đơn vị.</p>
                  ) : (
                    <MotViec key={id} id={id} homNay={d.homNay} />
                  )}
                </div>
              }
            />
          );
        }}
      </TaiDuLieu>
    </>
  );
}

/** Liên kết tới kỳ quý đang mở (cuối mục 18.6.1). */
function LienKetBaoCao() {
  const q = useDsBaoCao();
  if (q.isError) return <Link to="/bao-cao-quy">Ghi kết quả trong Báo cáo quý</Link>;
  if (!q.data) return <span>Đang tải…</span>;
  const mo = q.data.find((k) => k.ky.trangThai === 'DANG_MO');
  return mo ? (
    <Link className="lien-ket-dong" to={`/bao-cao-quy/${mo.ky.id}`}>
      Ghi kết quả trong Báo cáo quý
    </Link>
  ) : (
    <span>Chưa có kỳ báo cáo quý nào đang mở.</span>
  );
}

function BangLapLai({ tieu, cau, viec }: { tieu: string; cau: ReactNode; viec: NhiemVu[] }) {
  if (viec.length === 0) return null;
  return (
    <section>
      <h2>{tieu}</h2>
      <p>{cau}</p>
      <BangDuLieu
        caption={`${tieu}: ${viec.length} việc, chỉ xem`}
        dong={viec}
        khoaDong={(n) => String(n.id)}
        cot={[
          { khoa: 'ma', tieu: 'Mã', hienThi: (n) => n.ma, cotDau: true },
          { khoa: 'noiDung', tieu: 'Nội dung', hienThi: (n) => n.tenRutGon ?? n.noiDung },
        ]}
      />
    </section>
  );
}

function MotViec({ id, homNay }: { id: number; homNay: Ngay }) {
  const queryClient = useQueryClient();
  const khoa = ['viec', 'mot', id];
  const q = useQuery({
    queryKey: khoa,
    queryFn: ({ signal }) => api.get<ViecChiTiet>(`/viec-cua-toi/${id}`, { signal }),
    // Luôn đọc bản mới khi mở, để phienBan gửi đi đúng với nội dung đang xem.
    gcTime: 0,
  });
  return (
    <TaiDuLieu q={q}>
      {(v) => (
        <CapNhatViec
          viec={v}
          homNay={homNay}
          onCapNhat={(moi) => {
            queryClient.setQueryData(khoa, moi);
            void queryClient.invalidateQueries({ queryKey: ['viec', 'cua-toi'] });
            void queryClient.invalidateQueries({ queryKey: ['so-lieu-nen'] });
          }}
          onTaiLai={() => {
            void q.refetch();
            void queryClient.invalidateQueries({ queryKey: ['viec', 'cua-toi'] });
          }}
        />
      )}
    </TaiDuLieu>
  );
}
