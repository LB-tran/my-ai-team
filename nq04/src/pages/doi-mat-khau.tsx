import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { api, ApiError, thongDiepLoi } from '@app/lib/api-client';
import { usePhien, useToi } from '@app/lib/phien';
import { BaoLoi } from '@/components/chung/bao-loi';
import { KhungUngDung } from '@/components/khung/khung-ung-dung';
import { NutDangXuat } from '@/components/khung/nut-dang-xuat';
import { KhungDangNhap, Nut, OMatKhau, ThongBao } from '@/components/ui';
import type { PhienThongTin } from '@/core/kieu';
import { kiemTraMatKhauMoi, MAT_KHAU_TOI_THIEU } from '@/core/mat-khau';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';
import { useCoDuLieuMau, useNgayGiaLap } from '@/hooks/use-trang-thai-he-thong';

function luocDo(tenDangNhap: string) {
  return z
    .object({
      matKhauHienTai: z.string().min(1, 'Nhập mật khẩu hiện tại.').max(128, 'Mật khẩu dài tối đa 128 ký tự.'),
      matKhauMoi: z.string(),
      nhapLai: z.string().min(1, 'Nhập lại mật khẩu mới.'),
    })
    .superRefine((d, ctx) => {
      const [loi] = kiemTraMatKhauMoi(d.matKhauMoi, { tenDangNhap, matKhauHienTai: d.matKhauHienTai });
      if (loi) ctx.addIssue({ code: 'custom', path: ['matKhauMoi'], message: loi.thongBao });
      if (d.nhapLai && d.nhapLai !== d.matKhauMoi) {
        ctx.addIssue({ code: 'custom', path: ['nhapLai'], message: 'Hai ô mật khẩu mới không giống nhau.' });
      }
    });
}
type DuLieu = z.infer<ReturnType<typeof luocDo>>;

const RONG: DuLieu = { matKhauHienTai: '', matKhauMoi: '', nhapLai: '' };

export function DoiMatKhauPage() {
  const toi = useToi();
  const coDuLieuMau = useCoDuLieuMau();
  const ngayGiaLap = useNgayGiaLap();
  useTrang('Đổi mật khẩu');
  const batBuoc = toi.phaiDoiMatKhau;

  if (batBuoc) {
    return (
      <KhungDangNhap coDuLieuMau={coDuLieuMau} ngayGiaLap={ngayGiaLap}>
        <h1>Đổi mật khẩu</h1>
        <ThongBao loai="luu-y">
          Đây là lần đăng nhập đầu hoặc mật khẩu vừa được cấp lại. Anh/chị đặt mật khẩu mới để tiếp tục.
        </ThongBao>
        <BieuMau batBuoc />
        <NutDangXuat kieu="nut" />
      </KhungDangNhap>
    );
  }
  return (
    <KhungUngDung>
      <div className="dang-nhap-chinh">
        <div className="khoi-dang-nhap">
          <h1>Đổi mật khẩu</h1>
          <BieuMau batBuoc={false} />
        </div>
      </div>
    </KhungUngDung>
  );
}

function BieuMau({ batBuoc }: { batBuoc: boolean }) {
  const toi = useToi();
  const { apDung } = usePhien();
  const navigate = useNavigate();
  const { dangGui, loi, chay } = useGui();
  const [xong, setXong] = useState(false);
  const resolver = useMemo(() => zodResolver(luocDo(toi.tenDangNhap)), [toi.tenDangNhap]);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<DuLieu>({ resolver, defaultValues: RONG });

  function gui(d: DuLieu) {
    setXong(false);
    return chay(async () => {
      try {
        const phien = await api.post<PhienThongTin>('/auth/change-password', {
          matKhauHienTai: d.matKhauHienTai,
          matKhauMoi: d.matKhauMoi,
        });
        apDung(phien);
        reset(RONG);
        if (batBuoc) await navigate(phien.toi.trangDau, { replace: true });
        else setXong(true);
      } catch (e) {
        if (e instanceof ApiError && e.code === 'VALIDATION_ERROR' && Array.isArray(e.details)) {
          let daGan = false;
          for (const x of e.details as { path?: unknown; message?: unknown }[]) {
            const truong = Array.isArray(x.path) ? x.path.join('.') : x.path;
            if ((truong === 'matKhauHienTai' || truong === 'matKhauMoi') && typeof x.message === 'string') {
              setError(truong, { message: x.message }, { shouldFocus: true });
              daGan = true;
            }
          }
          if (daGan) return;
        }
        throw e;
      }
    });
  }

  return (
    <form className="truong" noValidate onSubmit={handleSubmit(gui)}>
      <OMatKhau nhan="Mật khẩu hiện tại" loi={errors.matKhauHienTai?.message} {...register('matKhauHienTai')} />
      <OMatKhau
        nhan="Mật khẩu mới"
        autoComplete="new-password"
        goiY={`Tối thiểu ${MAT_KHAU_TOI_THIEU} ký tự.`}
        loi={errors.matKhauMoi?.message}
        {...register('matKhauMoi')}
      />
      <OMatKhau
        nhan="Nhập lại mật khẩu mới"
        autoComplete="new-password"
        loi={errors.nhapLai?.message}
        {...register('nhapLai')}
      />
      <BaoLoi loi={loi} />
      {xong && <ThongBao loai="dat">Đã đổi mật khẩu.</ThongBao>}
      <Nut bien="chinh" type="submit" dangXuLy={dangGui}>
        {dangGui ? 'Đang lưu...' : 'Đổi mật khẩu'}
      </Nut>
    </form>
  );
}
