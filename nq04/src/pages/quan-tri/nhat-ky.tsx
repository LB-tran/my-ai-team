import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api } from '@app/lib/api-client';
import { dinhDangNgayGio, dinhDangSo, doiNgayGo } from '@app/lib/dinh-dang';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { ChiTietNhatKy } from '@/components/chung/chi-tiet-nhat-ky';
import { chuDoiTuong } from '@/components/chung/chu-nhat-ky';
import { BangDuLieu, BoLoc, Nut, OChon, OChu, PhanTrang, TieuDeTrang } from '@/components/ui';
import type { MucNhatKy } from '@/core/kieu';
import { CAC_HANH_DONG, TEN_HANH_DONG, TEN_QUYEN } from '@/core/nhan';
import { useTrang } from '@/hooks/use-trang';

const CO_TRANG = 20;

const oNgay = z
  .string()
  .trim()
  .refine((s) => s === '' || doiNgayGo(s) !== null, 'Gõ ngày dạng dd/mm/yyyy, ví dụ 05/01/2027.');

const LUOC_DO = z
  .object({
    hanhDong: z.string(),
    tenDangNhap: z.string().trim().max(50, 'Tên đăng nhập dài tối đa 50 ký tự.'),
    tuNgay: oNgay,
    denNgay: oNgay,
  })
  .superRefine((d, ctx) => {
    const tu = doiNgayGo(d.tuNgay);
    const den = doiNgayGo(d.denNgay);
    if (tu && den && tu > den) {
      ctx.addIssue({ code: 'custom', path: ['denNgay'], message: '"Đến ngày" phải từ "Từ ngày" trở đi.' });
    }
  });
type BoLoc = z.infer<typeof LUOC_DO>;

const RONG: BoLoc = { hanhDong: '', tenDangNhap: '', tuNgay: '', denNgay: '' };

export function NhatKyPage() {
  useTrang('Nhật ký');
  const [loc, setLoc] = useState<BoLoc>(RONG);
  const [trang, setTrang] = useState(1);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BoLoc>({ resolver: zodResolver(LUOC_DO), defaultValues: RONG });

  const q = useQuery({
    queryKey: ['quan-tri', 'nhat-ky', trang, loc],
    queryFn: ({ signal }) =>
      api.getTrang<MucNhatKy>('/quan-tri/nhat-ky', {
        signal,
        query: {
          page: trang,
          pageSize: CO_TRANG,
          hanhDong: loc.hanhDong,
          tenDangNhap: loc.tenDangNhap,
          tuNgay: doiNgayGo(loc.tuNgay) ?? undefined,
          denNgay: doiNgayGo(loc.denNgay) ?? undefined,
        },
      }),
    placeholderData: keepPreviousData,
  });

  function apDung(d: BoLoc) {
    setTrang(1);
    setLoc(d);
    // Cùng bộ lọc thì vẫn tải lại để thấy dòng mới.
    if (JSON.stringify(d) === JSON.stringify(loc) && trang === 1) void q.refetch();
  }

  return (
    <>
      <TieuDeTrang tieu="Nhật ký" />
      <ThanhQuanTri />
      <section className="khoi">
        <form noValidate onSubmit={handleSubmit(apDung)}>
          <BoLoc ariaLabel="Bộ lọc nhật ký">
            <OChu
              nhan="Tên đăng nhập"
              autoCapitalize="none"
              spellCheck={false}
              loi={errors.tenDangNhap?.message}
              {...register('tenDangNhap')}
            />
            <OChon nhan="Hành động" {...register('hanhDong')}>
              <option value="">Tất cả hành động</option>
              {CAC_HANH_DONG.map((h) => (
                <option key={h} value={h}>
                  {TEN_HANH_DONG[h]}
                </option>
              ))}
            </OChon>
            <OChu
              nhan="Từ ngày"
              inputMode="numeric"
              placeholder="dd/mm/yyyy"
              loi={errors.tuNgay?.message}
              {...register('tuNgay')}
            />
            <OChu
              nhan="Đến ngày"
              inputMode="numeric"
              placeholder="dd/mm/yyyy"
              loi={errors.denNgay?.message}
              {...register('denNgay')}
            />
          </BoLoc>
          <div className="nhom-nut">
            <Nut bien="chinh" type="submit" dangXuLy={q.isFetching}>
              Lọc
            </Nut>
            <Nut
              onClick={() => {
                reset(RONG);
                apDung(RONG);
              }}
            >
              Bỏ lọc
            </Nut>
          </div>
        </form>
      </section>
      <section className="khoi">
        <TaiDuLieu q={q}>
          {({ data, meta }) => (
            <>
              <BangDuLieu
                caption={`Nhật ký, mới nhất trước: ${dinhDangSo(meta.total)} dòng`}
                dong={data}
                khoaDong={(d) => String(d.id)}
                rongNoiDung="Không có dòng nhật ký nào phù hợp."
                cot={[
                  { khoa: 'luc', tieu: 'Thời điểm', cotDau: true, hienThi: (d) => dinhDangNgayGio(d.thoiDiem) },
                  { khoa: 'ten', tieu: 'Tên đăng nhập', hienThi: (d) => d.tenDangNhap ?? '–' },
                  { khoa: 'quyen', tieu: 'Quyền', hienThi: (d) => (d.quyen ? TEN_QUYEN[d.quyen] : '–') },
                  { khoa: 'hd', tieu: 'Hành động', hienThi: (d) => d.hanhDongTen },
                  { khoa: 'dt', tieu: 'Đối tượng', hienThi: (d) => chuDoiTuong(d.doiTuong, d.chiTiet) },
                  { khoa: 'ct', tieu: 'Chi tiết', hienThi: (d) => <ChiTietNhatKy chiTiet={d.chiTiet} /> },
                  { khoa: 'ip', tieu: 'Địa chỉ mạng', hienThi: (d) => d.ip ?? '–' },
                ]}
              />
              <PhanTrang trang={trang} tongTrang={Math.max(1, Math.ceil(meta.total / meta.pageSize))} onDoi={setTrang} />
            </>
          )}
        </TaiDuLieu>
      </section>
    </>
  );
}
