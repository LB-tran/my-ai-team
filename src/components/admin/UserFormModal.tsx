import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import type { CreateUserBody, Role, UpdateUserBody, User } from '@app/lib/api-types';
import { labelOf, ROLE_LABELS } from '@app/lib/format';
import { Alert, FormField, Input, Select } from '@/components/ui';
import { useCreateUser, useUpdateUser } from '@/hooks/api/useUsers';
import { useUnitOptions } from '@/hooks/api/useUnits';
import { useToast } from '@/hooks/useToast';
import { FormModal, mapSubmitError, nullIfEmpty, optionalEmailSchema, optionalText, requiredText } from './common';

export const ROLES: Role[] = ['ADMIN', 'BNC_OFFICER', 'BNC_VIEWER', 'UNIT_USER'];

const schema = z
  .object({
    username: z.string().trim(),
    fullName: requiredText('họ và tên', 150),
    email: optionalEmailSchema,
    phone: optionalText('số điện thoại', 30),
    position: optionalText('chức vụ', 150),
    role: z.enum(ROLES, { error: 'Vui lòng chọn vai trò.' }),
    unitId: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.role === 'UNIT_USER' && value.unitId === '') {
      ctx.addIssue({ code: 'custom', path: ['unitId'], message: 'Cán bộ đơn vị bắt buộc phải chọn đơn vị.' });
    }
  });
type Values = z.infer<typeof schema>;
const FIELDS = ['username', 'fullName', 'email', 'phone', 'position', 'role', 'unitId'] as const;

const USERNAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;

type Props = {
  /** null = tạo mới. */
  item: User | null;
  /** Id người đang đăng nhập (không cho tự đổi vai trò). */
  currentUserId: string;
  onClose: () => void;
  /** Gọi sau khi TẠO thành công với mật khẩu tạm (chỉ có ở lần tạo này). */
  onCreated: (user: User, temporaryPassword: string) => void;
};

export function UserFormModal({ item, currentUserId, onClose, onCreated }: Props) {
  const formId = useId();
  const toast = useToast();
  const units = useUnitOptions({ isActive: true });
  const create = useCreateUser();
  const update = useUpdateUser();
  const [formError, setFormError] = useState<string | null>(null);
  const isSelf = item?.id === currentUserId;

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: item?.username ?? '',
      fullName: item?.fullName ?? '',
      email: item?.email ?? '',
      phone: item?.phone ?? '',
      position: item?.position ?? '',
      role: item?.role ?? 'UNIT_USER',
      unitId: item?.unit?.id ?? '',
    },
  });
  const role = useWatch({ control, name: 'role' });

  // Đơn vị đang gắn (có thể đã ngừng hoạt động) luôn có trong danh sách chọn.
  const unitOptions = [...(units.data ?? [])];
  if (item?.unit && !unitOptions.some((unit) => unit.id === item.unit?.id)) {
    unitOptions.unshift({ id: item.unit.id, code: item.unit.code, name: item.unit.name } as (typeof unitOptions)[number]);
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    if (!item) {
      const name = values.username.trim();
      if (name.length < 3 || name.length > 50 || !USERNAME_PATTERN.test(name)) {
        setError(
          'username',
          { type: 'validate', message: 'Tên đăng nhập 3–50 ký tự, bắt đầu bằng chữ hoặc số, chỉ gồm chữ, số, dấu chấm, gạch dưới, gạch nối.' },
          { shouldFocus: true },
        );
        return;
      }
    }
    try {
      if (item) {
        const body: UpdateUserBody = {
          fullName: values.fullName,
          email: nullIfEmpty(values.email),
          phone: nullIfEmpty(values.phone),
          position: nullIfEmpty(values.position),
        };
        if (!isSelf) {
          body.role = values.role;
          // Ràng buộc CSDL: đúng UNIT_USER mới có đơn vị -> đổi sang vai trò khác thì gửi unitId = null.
          body.unitId = values.role === 'UNIT_USER' ? values.unitId : null;
        }
        await update.mutateAsync({ id: item.id, body });
        toast.success('Đã cập nhật tài khoản.');
        onClose();
      } else {
        const body: CreateUserBody = {
          username: values.username.trim(),
          fullName: values.fullName,
          email: nullIfEmpty(values.email),
          phone: nullIfEmpty(values.phone),
          position: nullIfEmpty(values.position),
          role: values.role,
          ...(values.role === 'UNIT_USER' ? { unitId: values.unitId } : {}),
        };
        const result = await create.mutateAsync(body);
        const password = result.temporaryPassword;
        create.reset();
        onCreated(result.user, password);
      }
    } catch (error) {
      setFormError(mapSubmitError(error, setError, FIELDS, item ? undefined : 'username'));
    }
  });

  return (
    <FormModal
      title={item ? `Sửa tài khoản ${item.username}` : 'Tạo tài khoản'}
      description={item ? undefined : 'Hệ thống sinh mật khẩu tạm; người dùng phải đổi mật khẩu ở lần đăng nhập đầu tiên.'}
      size="lg"
      formId={formId}
      submitting={isSubmitting}
      submitLabel={item ? 'Lưu thay đổi' : 'Tạo tài khoản'}
      formError={formError}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Tên đăng nhập" required={!item} error={errors.username?.message} hint={item ? undefined : 'Lưu dưới dạng chữ thường.'}>
          <Input autoComplete="off" autoCapitalize="none" spellCheck={false} readOnly={!!item} className={item ? 'bg-neutral-100 text-neutral-600' : undefined} {...register('username')} />
        </FormField>
        <FormField label="Họ và tên" required error={errors.fullName?.message}>
          <Input autoComplete="off" {...register('fullName')} />
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="off" {...register('email')} />
        </FormField>
        <FormField label="Điện thoại" error={errors.phone?.message}>
          <Input type="tel" autoComplete="off" {...register('phone')} />
        </FormField>
        <FormField label="Chức vụ" error={errors.position?.message}>
          <Input autoComplete="off" {...register('position')} />
        </FormField>
        <FormField
          label="Vai trò"
          required
          error={errors.role?.message}
          hint={isSelf ? 'Bạn không thể tự đổi vai trò của chính mình.' : undefined}
        >
          {isSelf ? (
            <Input readOnly value={labelOf(ROLE_LABELS, item?.role ?? '')} className="bg-neutral-100 text-neutral-600" />
          ) : (
            <Select {...register('role')}>
              {ROLES.map((value) => (
                <option key={value} value={value}>
                  {labelOf(ROLE_LABELS, value)}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>
      {role === 'UNIT_USER' && (
        <FormField label="Đơn vị" required error={errors.unitId?.message} hint="Cán bộ đơn vị chỉ nhập và gửi báo cáo của đơn vị này.">
          <Select {...register('unitId')}>
            <option value="">{units.isPending ? 'Đang tải…' : '— Chọn đơn vị —'}</option>
            {unitOptions.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </Select>
        </FormField>
      )}
      {units.isError && role === 'UNIT_USER' && (
        <Alert tone="warning">Không tải được danh sách đơn vị. Đóng hộp thoại và thử lại.</Alert>
      )}
      {item && !isSelf && (
        <p className="text-xs text-neutral-600">Đổi vai trò hoặc đơn vị sẽ đăng xuất người dùng khỏi mọi phiên đang đăng nhập.</p>
      )}
    </FormModal>
  );
}
