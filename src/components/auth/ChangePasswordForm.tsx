import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Circle } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { applyServerErrors } from '@app/lib/form-errors';
import { checkPassword, isPasswordValid, PASSWORD_MAX_LENGTH } from '@app/lib/password-policy';
import { useAuth } from '@app/lib/auth-context';
import { useChangePassword } from '@/hooks/api/useAuth';
import { useToast } from '@/hooks/useToast';
import { Alert, Button, FormField, Input } from '@/components/ui';

type Values = { currentPassword: string; newPassword: string; confirmPassword: string };
const FIELDS = ['currentPassword', 'newPassword', 'confirmPassword'] as const;

function buildSchema(username: string) {
  return z
    .object({
      currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại.').max(PASSWORD_MAX_LENGTH, 'Mật khẩu quá dài.'),
      newPassword: z.string().min(1, 'Vui lòng nhập mật khẩu mới.').max(PASSWORD_MAX_LENGTH, `Tối đa ${PASSWORD_MAX_LENGTH} ký tự.`),
      confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu mới.'),
    })
    .superRefine((value, ctx) => {
      if (value.newPassword && !isPasswordValid(checkPassword(value.newPassword, { username, currentPassword: value.currentPassword }))) {
        ctx.addIssue({ code: 'custom', path: ['newPassword'], message: 'Mật khẩu mới chưa đạt đủ các điều kiện bên dưới.' });
      }
      if (value.confirmPassword && value.newPassword !== value.confirmPassword) {
        ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Mật khẩu nhập lại không khớp.' });
      }
    });
}

/** Form đổi mật khẩu dùng chung cho /doi-mat-khau và /tai-khoan. */
export function ChangePasswordForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user } = useAuth();
  const toast = useToast();
  const mutation = useChangePassword();
  const [formError, setFormError] = useState<string | null>(null);
  const username = user?.username ?? '';

  const {
    register,
    handleSubmit,
    control,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(buildSchema(username)),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const [currentPassword, newPassword] = useWatch({ control, name: ['currentPassword', 'newPassword'] });
  const checks = checkPassword(newPassword ?? '', { username, currentPassword });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await mutation.mutateAsync({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.success('Đã đổi mật khẩu thành công.');
      reset();
      onSuccess?.();
    } catch (error) {
      setFormError(applyServerErrors(error, setError, FIELDS));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {formError && <Alert tone="danger">{formError}</Alert>}

      <FormField label="Mật khẩu hiện tại" required error={errors.currentPassword?.message}>
        <Input type="password" autoComplete="current-password" maxLength={PASSWORD_MAX_LENGTH} {...register('currentPassword')} />
      </FormField>

      <FormField label="Mật khẩu mới" required error={errors.newPassword?.message}>
        <Input type="password" autoComplete="new-password" maxLength={PASSWORD_MAX_LENGTH} {...register('newPassword')} />
      </FormField>

      <ul aria-label="Điều kiện mật khẩu" className="flex flex-col gap-1 rounded-md bg-neutral-50 px-3 py-2.5 text-sm">
        {checks.map((check) => (
          <li key={check.id} className={check.ok ? 'flex items-center gap-2 text-success-700' : 'flex items-center gap-2 text-neutral-600'}>
            {check.ok ? <Check aria-hidden="true" className="size-4 shrink-0" /> : <Circle aria-hidden="true" className="size-4 shrink-0" />}
            <span>{check.label}</span>
            <span className="sr-only">{check.ok ? '(đạt)' : '(chưa đạt)'}</span>
          </li>
        ))}
      </ul>

      <FormField label="Nhập lại mật khẩu mới" required error={errors.confirmPassword?.message}>
        <Input type="password" autoComplete="new-password" maxLength={PASSWORD_MAX_LENGTH} {...register('confirmPassword')} />
      </FormField>

      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting}>
          Đổi mật khẩu
        </Button>
      </div>
    </form>
  );
}
