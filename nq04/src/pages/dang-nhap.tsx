import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router';
import { z } from 'zod';
import { ApiError, biGioiHan, thongDiepLoi } from '@app/lib/api-client';
import { duongDanAnToan } from '@app/lib/chuyen-huong';
import type { TrangThaiToiDangNhap } from '@app/lib/chuyen-huong';
import { usePhien } from '@app/lib/phien';
import { ManHinhCho } from '@/components/khung/cong-vao';
import { KhungDangNhap, Nut, OChu, OMatKhau, ThongBao, ThongBaoGioiHan } from '@/components/ui';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';
import { useCoDuLieuMau, useNgayGiaLap } from '@/hooks/use-trang-thai-he-thong';

const LUOC_DO = z.object({
  tenDangNhap: z.string().trim().min(1, 'Nhập tên đăng nhập.').max(50, 'Tên đăng nhập dài tối đa 50 ký tự.'),
  matKhau: z.string().min(1, 'Nhập mật khẩu.').max(128, 'Mật khẩu dài tối đa 128 ký tự.'),
});
type DuLieu = z.infer<typeof LUOC_DO>;

function cauLoi(loi: unknown): string {
  if (loi instanceof ApiError) {
    if (loi.code === 'INVALID_CREDENTIALS') return 'Tên đăng nhập hoặc mật khẩu chưa đúng.';
    // Câu của máy chủ có số phút thì giữ nguyên; câu chung không nói phải chờ bao lâu thì thay bằng câu của trang này.
    if (loi.code === 'RATE_LIMITED' && !/\d+ phút/.test(loi.message)) return 'Đăng nhập quá nhiều lần. Chờ ít phút rồi thử lại.';
  }
  return thongDiepLoi(loi);
}

export function DangNhapPage() {
  const { trangThai, toi, loi: loiPhien, loiGioiHan, dangNhap, taiLai } = usePhien();
  const state = useLocation().state as TrangThaiToiDangNhap | null;
  const coDuLieuMau = useCoDuLieuMau();
  const { dangGui, loi, chay } = useGui();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DuLieu>({ resolver: zodResolver(LUOC_DO), defaultValues: { tenDangNhap: '', matKhau: '' } });

  if (toi) {
    const dich = toi.phaiDoiMatKhau ? '/doi-mat-khau' : (duongDanAnToan(state?.tu) ?? toi.trangDau);
    return <Navigate to={dich} replace />;
  }
  if (trangThai === 'dang-tai') return <ManHinhCho />;

  return (
    <BieuMauDangNhap coDuLieuMau={coDuLieuMau}>
      {state?.thongBao && <ThongBao loai="luu-y">{state.thongBao}</ThongBao>}
      {trangThai === 'loi' &&
        (loiGioiHan ? (
          <ThongBaoGioiHan cau={loiPhien ?? ''} onThuLai={taiLai} />
        ) : (
          <ThongBao loai="loi">
            {loiPhien ?? 'Chưa kết nối được máy chủ.'}{' '}
            <button type="button" className="nut" onClick={taiLai}>
              Thử lại
            </button>
          </ThongBao>
        ))}
      <form
        className="truong"
        noValidate
        onSubmit={handleSubmit((d) => chay(() => dangNhap(d.tenDangNhap, d.matKhau)))}
      >
        <OChu
          nhan="Tên đăng nhập"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          loi={errors.tenDangNhap?.message}
          {...register('tenDangNhap')}
        />
        <OMatKhau nhan="Mật khẩu" loi={errors.matKhau?.message} {...register('matKhau')} />
        {loi !== null && (biGioiHan(loi) ? <ThongBaoGioiHan cau={cauLoi(loi)} /> : <ThongBao loai="loi">{cauLoi(loi)}</ThongBao>)}
        <Nut bien="chinh" type="submit" dangXuLy={dangGui}>
          {dangGui ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Nut>
      </form>
      <p className="nho">Quên mật khẩu? Liên hệ quản trị để được cấp mật khẩu tạm.</p>
    </BieuMauDangNhap>
  );
}

/* Tách riêng để useTrang chỉ chạy khi biểu mẫu đã hiện. */
function BieuMauDangNhap({ coDuLieuMau, children }: { coDuLieuMau: boolean; children: ReactNode }) {
  useTrang('Đăng nhập');
  const ngayGiaLap = useNgayGiaLap();
  return (
    <KhungDangNhap coDuLieuMau={coDuLieuMau} ngayGiaLap={ngayGiaLap}>
      <h1>Đăng nhập</h1>
      {children}
    </KhungDangNhap>
  );
}
