/* Cấp tài khoản của Ban (ARCHITECTURE.md mục 6.7). Mật khẩu tạm trả về cho trang cha hiện một lần. */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api, ApiError, thongDiepLoi } from '@app/lib/api-client';
import { BaoLoi } from '@/components/chung/bao-loi';
import { Nut, OChon, OChu, ThongBao } from '@/components/ui';
import {
  CAU_TEN_DANG_NHAP_KHONG_HOP_LE,
  chuanHoaTen,
  chuanHoaTenDangNhap,
  HO_TEN_TOI_DA,
  laTenDangNhapHopLe,
} from '@/core/chuan-hoa';
import type { TaiKhoan } from '@/core/kieu';
import { TEN_QUYEN } from '@/core/nhan';
import { useGui } from '@/hooks/use-gui';

const QUYEN_CUA_BAN = ['THAM_DINH', 'LANH_DAO', 'QUAN_TRI'] as const;

const LUOC_DO = z.object({
  tenDangNhap: z
    .string()
    .transform(chuanHoaTenDangNhap)
    .refine(laTenDangNhapHopLe, CAU_TEN_DANG_NHAP_KHONG_HOP_LE),
  hoTen: z
    .string()
    .transform(chuanHoaTen)
    .pipe(z.string().min(1, 'Nhập họ tên.').max(HO_TEN_TOI_DA, `Họ tên dài tối đa ${HO_TEN_TOI_DA} ký tự.`)),
  quyen: z.enum(QUYEN_CUA_BAN, { error: 'Chọn quyền.' }),
});
type Vao = z.input<typeof LUOC_DO>;
type Ra = z.output<typeof LUOC_DO>;

export function FormCapTaiKhoan({
  onXong,
}: {
  onXong: (r: { taiKhoan: TaiKhoan; matKhauTam: string }) => void;
}) {
  const { dangGui, loi, chay } = useGui();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Vao, unknown, Ra>({
    resolver: zodResolver(LUOC_DO),
    defaultValues: { tenDangNhap: '', hoTen: '', quyen: '' as Vao['quyen'] },
  });

  function gui(d: Ra) {
    return chay(async () => {
      try {
        onXong(await api.post<{ taiKhoan: TaiKhoan; matKhauTam: string }>('/quan-tri/tai-khoan', d));
      } catch (e) {
        if (e instanceof ApiError && e.code === 'CONFLICT') {
          setError('tenDangNhap', { message: e.message }, { shouldFocus: true });
          return;
        }
        throw e;
      }
    });
  }

  return (
    <section className="khoi" aria-labelledby="cap-tk">
      <h2 id="cap-tk">Cấp tài khoản của Ban</h2>
      <p>Tài khoản của đơn vị được tạo bằng "Nhập danh sách từ Excel".</p>
      <form className="truong" noValidate onSubmit={handleSubmit(gui)}>
        <OChu
          nhan="Tên đăng nhập"
          goiY="Viết liền, không dấu."
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          loi={errors.tenDangNhap?.message}
          {...register('tenDangNhap')}
        />
        <OChu nhan="Họ tên" autoComplete="off" loi={errors.hoTen?.message} {...register('hoTen')} />
        <OChon nhan="Quyền" loi={errors.quyen?.message} {...register('quyen')}>
          <option value="">Chọn quyền</option>
          {QUYEN_CUA_BAN.map((q) => (
            <option key={q} value={q}>
              {TEN_QUYEN[q]}
            </option>
          ))}
        </OChon>
        <BaoLoi loi={loi} />
        <Nut bien="chinh" type="submit" dangXuLy={dangGui}>
          {dangGui ? 'Đang cấp...' : 'Cấp tài khoản'}
        </Nut>
      </form>
    </section>
  );
}
