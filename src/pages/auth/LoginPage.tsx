import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { useAuth } from '@app/lib/auth-context';
import { applyServerErrors } from '@app/lib/form-errors';
import { safeRedirectPath } from '@app/lib/safe-redirect';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Alert, AuthLayout, Button, FormField, Input, LoadingBlock } from '@/components/ui';

const schema = z.object({
  username: z.string().trim().min(1, 'Vui lòng nhập tên đăng nhập.').max(64, 'Tên đăng nhập quá dài.'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.').max(128, 'Mật khẩu quá dài.'),
});
type Values = z.infer<typeof schema>;

export default function LoginPage() {
  usePageTitle('Đăng nhập');
  const { status, user, login } = useAuth();
  const [params] = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { username: '', password: '' } });

  if (status === 'authenticated' && user) {
    const target = user.mustChangePassword ? '/doi-mat-khau' : (safeRedirectPath(params.get('redirect')) ?? '/');
    return <Navigate to={target} replace />;
  }
  if (status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-50">
        <LoadingBlock label="Đang kiểm tra phiên đăng nhập…" />
      </div>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login({ username: values.username.trim(), password: values.password });
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['username', 'password']));
    }
  });

  return (
    <AuthLayout title="Đăng nhập" subtitle="Nhập tài khoản được cấp để vào hệ thống.">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <FormField label="Tên đăng nhập" required error={errors.username?.message}>
          <Input autoComplete="username" autoCapitalize="none" spellCheck={false} {...register('username')} />
        </FormField>
        <FormField label="Mật khẩu" required error={errors.password?.message}>
          <Input type="password" autoComplete="current-password" {...register('password')} />
        </FormField>
        <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
          Đăng nhập
        </Button>
      </form>
    </AuthLayout>
  );
}
