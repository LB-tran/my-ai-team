/* Biểu một mục của đơn vị: thêm mới (`/them?loai=`) và xem, sửa (`/:id`). */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { LoiGhi } from '@/components/viec/loi-ghi';
import { BieuMuc } from '@/components/tai-san/bieu-muc';
import type { BieuTaiSan } from '@/components/tai-san/bieu-muc';
import { dongLichSu, GOC_DON_VI, laLoai } from '@/components/tai-san/chung';
import { MinhChungTaiSan } from '@/components/tai-san/minh-chung-tai-san';
import { XemMuc } from '@/components/tai-san/xem-muc';
import { LichSuTaiSan, NhanTinhTrangTaiSan, Nut, ThongBao, ThongBaoTrungTaiSan, TieuDeTrang } from '@/components/ui';
import type { KetQuaLuuTaiSan, LoaiTaiSan, NhacTrung, TaiSanChiTiet, TaiSanCuaDonVi } from '@/core/kieu';
import { TEN_LOAI_TAI_SAN } from '@/core/nhan';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';
import { TrangKhongTimThayPage } from './trang-loi';

interface TrangThaiToi {
  thongBao?: string;
  loaiCu?: LoaiTaiSan;
  coTheTrung?: NhacTrung[];
  coTheTrungConNua?: boolean;
  coTheTrungChuaDoHet?: boolean;
  bieu?: BieuTaiSan;
}

const khoaMuc = (id: number) => ['tai-san', 'muc', id];

/** Đơn vị (tên, loại) và ngày hôm nay theo máy chủ. */
function useCuaToi() {
  return useQuery({
    queryKey: ['tai-san', 'cua-toi', false],
    queryFn: ({ signal }) => api.get<TaiSanCuaDonVi>('/tai-san-cua-toi', { signal }),
  });
}

export function TaiSanDonViThemPage() {
  useTrang('Thêm mục', 'tai-san-them');
  const [tham] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const state = useLocation().state as TrangThaiToi | null;
  const loaiThem = tham.get('loai');
  const loai = laLoai(loaiThem) ? loaiThem : 'NHA_DAT';
  const q = useCuaToi();

  function xong(kq: KetQuaLuuTaiSan) {
    void queryClient.invalidateQueries({ queryKey: ['tai-san'] });
    void navigate(`${GOC_DON_VI}/${kq.muc.id}`, {
      replace: true,
      state: {
        thongBao: `Đã lưu mục ${kq.muc.ma}.`,
        coTheTrung: kq.coTheTrung,
        coTheTrungConNua: kq.coTheTrungConNua,
        coTheTrungChuaDoHet: kq.coTheTrungChuaDoHet,
      } satisfies TrangThaiToi,
    });
  }

  return (
    <>
      <TieuDeTrang tieu="Thêm mục" />
      <Link className="lien-ket-dong" to={GOC_DON_VI}>
        Về danh sách dự án, nhà đất
      </Link>
      <TaiDuLieu q={q}>
        {(d) => (
          <BieuMuc
            key={loai}
            loai={loai}
            donVi={d.donVi}
            homNay={d.homNay}
            banDauThem={state?.bieu}
            loaiCu={state?.loaiCu}
            // Đã xóa nháp loại cũ thì bỏ dấu, để tải lại trang không xóa thêm lần nữa.
            daBoLoaiCu={() => void navigate(`${GOC_DON_VI}/them?loai=${loai}`, { replace: true, state: { bieu: state?.bieu } satisfies TrangThaiToi })}
            onDoiLoai={(moi, bieu) =>
              void navigate(`${GOC_DON_VI}/them?loai=${moi}`, { replace: true, state: { bieu, loaiCu: loai } satisfies TrangThaiToi })
            }
            onLuuXong={xong}
            onTaiLai={() => void q.refetch()}
            minhChung={<p>Lưu mục trước, sau đó thêm minh chứng.</p>}
          />
        )}
      </TaiDuLieu>
    </>
  );
}

export function TaiSanDonViMucPage() {
  const { id = '' } = useParams();
  if (!/^[1-9]\d{0,8}$/.test(id)) return <TrangKhongTimThayPage />;
  return <MotMuc key={id} id={Number(id)} />;
}

function MotMuc({ id }: { id: number }) {
  const queryClient = useQueryClient();
  const state = useLocation().state as TrangThaiToi | null;
  const q = useQuery({
    queryKey: khoaMuc(id),
    queryFn: ({ signal }) => api.get<TaiSanChiTiet>(`/tai-san-cua-toi/${id}`, { signal }),
    gcTime: 0,
  });
  const cuaToi = useCuaToi();
  const [thongBao, setThongBao] = useState<string | null>(state?.thongBao ?? null);
  // Các câu nhắc trùng và dòng "còn nữa" đi cùng nhau: đặt và xóa một lượt.
  const [trung, setTrung] = useState<{ cau: NhacTrung[]; conNua: boolean; chuaDoHet: boolean }>({
    cau: state?.coTheTrung ?? [],
    conNua: state?.coTheTrungConNua ?? false,
    chuaDoHet: state?.coTheTrungChuaDoHet ?? false,
  });
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);
  const khoiPhuc = useGui();
  useTrang(q.data ? `Mục ${q.data.ma}` : 'Mục dự án, nhà đất', 'tai-san-muc');

  if (q.error instanceof ApiError && q.error.status === 404) return <TrangKhongTimThayPage />;

  function capNhat(m: TaiSanChiTiet) {
    queryClient.setQueryData(khoaMuc(id), m);
    void queryClient.invalidateQueries({ queryKey: ['tai-san', 'cua-toi'] });
  }
  function luuXong(kq: KetQuaLuuTaiSan, cau: string) {
    capNhat(kq.muc);
    setTrung({ cau: kq.coTheTrung, conNua: kq.coTheTrungConNua, chuaDoHet: kq.coTheTrungChuaDoHet });
    setThongBao(cau);
  }
  const taiLai = () => {
    setThongBao(null);
    void q.refetch();
  };

  return (
    <>
      <TieuDeTrang tieu={q.data ? `Mục ${q.data.ma}` : 'Mục dự án, nhà đất'} />
      {q.data && (
        <>
          <p className="dong-ts__nhan">
            <NhanTinhTrangTaiSan
              tinhTrang={q.data.tinhTrang}
              quaHan={q.data.quaHanXuLy}
              daGop={q.data.daGop}
              daBo={q.data.daBo}
            />
          </p>
          <p>Loại: {TEN_LOAI_TAI_SAN[q.data.loai]}</p>
        </>
      )}
      <Link className="lien-ket-dong" to={GOC_DON_VI}>
        Về danh sách dự án, nhà đất
      </Link>
      {thongBao && (
        <div ref={oXong} tabIndex={-1}>
          <ThongBao loai="dat">{thongBao}</ThongBao>
        </div>
      )}
      {trung.cau.map((t) => (
        <ThongBaoTrungTaiSan key={t.id} ten={t.ten} maTrung={t.ma} />
      ))}
      {trung.conNua && (
        <ThongBao loai="luu-y">
          Còn những mục khác có tên gần giống. Xem lại danh sách đã khai để không khai hai lần.
        </ThongBao>
      )}
      {trung.cau.length === 0 && trung.chuaDoHet && (
        <ThongBao loai="luu-y">
          Danh mục của đơn vị rất lớn nên máy chưa so hết. Xem lại danh sách đã khai để không khai hai lần.
        </ThongBao>
      )}
      <TaiDuLieu q={q}>
        {(m) =>
          m.duocSua ? (
            <TaiDuLieu q={cuaToi}>
              {(d) => (
                <BieuMuc
                  loai={m.loai}
                  donVi={d.donVi}
                  homNay={d.homNay}
                  muc={m}
                  onLuuXong={(kq) => luuXong(kq, 'Đã lưu.')}
                  onTaiLai={taiLai}
                  onBatDau={() => setThongBao(null)}
                  onBo={async (lyDo) => {
                    capNhat(await api.post<TaiSanChiTiet>(`/tai-san-cua-toi/${id}/bo`, { phienBan: m.phienBan, lyDo }));
                    setTrung({ cau: [], conNua: false, chuaDoHet: false });
                    setThongBao('Đã bỏ mục.');
                  }}
                  minhChung={
                    <MinhChungTaiSan
                      mucId={m.id}
                      minhChung={m.minhChung}
                      sua={{
                        homNay: d.homNay,
                        onBatDau: () => setThongBao(null),
                        onCapNhat: capNhat,
                        onTaiLai: taiLai,
                      }}
                    />
                  }
                />
              )}
            </TaiDuLieu>
          ) : (
            <section className="khoi" aria-label="Nội dung mục">
              {m.daGop && <ThongBao loai="luu-y">Phòng 2 đã gộp mục này vào {m.gopVaoMa}.</ThongBao>}
              {m.gopVaoId !== null && <Link to={`${GOC_DON_VI}/${m.gopVaoId}`}>Mở mục {m.gopVaoMa}</Link>}
              {m.daBo && <ThongBao loai="luu-y">Mục bị ẩn khỏi danh sách và không được tính. Khôi phục được.</ThongBao>}
              <XemMuc m={m} coDauTrang />
              <h2>Minh chứng</h2>
              <MinhChungTaiSan mucId={m.id} minhChung={m.minhChung} />
              {m.daBo && (
                <Nut
                  bien="chinh"
                  dangXuLy={khoiPhuc.dangGui}
                  onClick={() => {
                    setThongBao(null);
                    void khoiPhuc.chay(async () =>
                      luuXong(
                        await api.post<KetQuaLuuTaiSan>(`/tai-san-cua-toi/${id}/khoi-phuc`, { phienBan: m.phienBan }),
                        'Đã khôi phục mục.',
                      ),
                    );
                  }}
                >
                  Khôi phục
                </Nut>
              )}
              <LoiGhi loi={khoiPhuc.loi} onTaiLai={taiLai} />
              <LichSuTaiSan tienTo={`muc-${m.id}`} dong={dongLichSu(m.lichSu)} />
            </section>
          )
        }
      </TaiDuLieu>
    </>
  );
}
