import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Unit } from '@app/lib/api-types';
import { Alert, Checkbox, FormField, Input, Select, Textarea } from '@/components/ui';
import { useCreateUnit, useUnitTypes, useUpdateUnit } from '@/hooks/api/useUnits';
import { useToast } from '@/hooks/useToast';
import {
  codeSchema,
  FormModal,
  mapSubmitError,
  nullIfEmpty,
  optionalEmailSchema,
  optionalText,
  requiredText,
  sortOrderSchema,
  sortOrderToNumber,
} from './common';

const schema = z.object({
  code: codeSchema,
  name: requiredText('tên đơn vị', 255),
  shortName: optionalText('tên ngắn', 100),
  unitTypeId: z.string().min(1, 'Vui lòng chọn loại đơn vị.'),
  email: optionalEmailSchema,
  phone: optionalText('số điện thoại', 30),
  address: optionalText('địa chỉ', 255),
  sortOrder: sortOrderSchema,
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ['code', 'name', 'shortName', 'unitTypeId', 'email', 'phone', 'address', 'sortOrder', 'isActive'] as const;

export function UnitFormModal({ item, onClose }: { item: Unit | null; onClose: () => void }) {
  const formId = useId();
  const toast = useToast();
  const types = useUnitTypes();
  const create = useCreateUnit();
  const update = useUpdateUnit();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: item?.code ?? '',
      name: item?.name ?? '',
      shortName: item?.shortName ?? '',
      unitTypeId: item?.unitType.id ?? '',
      email: item?.email ?? '',
      phone: item?.phone ?? '',
      address: item?.address ?? '',
      sortOrder: String(item?.sortOrder ?? 0),
      isActive: item?.isActive ?? true,
    },
  });

  const typeOptions: Array<{ id: string; name: string; isActive: boolean }> = (types.data ?? []).filter(
    (type) => type.isActive || type.id === item?.unitType.id,
  );
  // Loại đang gắn luôn có trong danh sách (kể cả khi danh sách chưa tải xong).
  if (item && !typeOptions.some((type) => type.id === item.unitType.id)) {
    typeOptions.unshift({ id: item.unitType.id, name: item.unitType.name, isActive: true });
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const body = {
      code: values.code,
      name: values.name,
      shortName: nullIfEmpty(values.shortName),
      unitTypeId: values.unitTypeId,
      email: nullIfEmpty(values.email),
      phone: nullIfEmpty(values.phone),
      address: nullIfEmpty(values.address),
      sortOrder: sortOrderToNumber(values.sortOrder),
      isActive: values.isActive,
    };
    try {
      if (item) {
        await update.mutateAsync({ id: item.id, body: { ...body, code: body.code === item.code ? undefined : body.code } });
        toast.success('Đã cập nhật đơn vị.');
      } else {
        await create.mutateAsync(body);
        toast.success('Đã thêm đơn vị.');
      }
      onClose();
    } catch (error) {
      setFormError(mapSubmitError(error, setError, FIELDS, 'code'));
    }
  });

  return (
    <FormModal
      title={item ? 'Sửa đơn vị' : 'Thêm đơn vị'}
      size="lg"
      formId={formId}
      submitting={isSubmitting}
      submitLabel={item ? 'Lưu thay đổi' : 'Thêm mới'}
      formError={formError}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      {types.isError && <Alert tone="warning">Không tải được danh sách loại đơn vị. Đóng hộp thoại và thử lại.</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Mã đơn vị" required error={errors.code?.message} hint="Chữ IN HOA, số, _ hoặc -; tối đa 32 ký tự.">
          <Input autoComplete="off" spellCheck={false} {...register('code')} />
        </FormField>
        <FormField label="Loại đơn vị" required error={errors.unitTypeId?.message}>
          <Select {...register('unitTypeId')}>
            <option value="">{types.isPending ? 'Đang tải…' : '— Chọn loại đơn vị —'}</option>
            {typeOptions.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
                {type.isActive ? '' : ' (ngừng hoạt động)'}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <FormField label="Tên đơn vị" required error={errors.name?.message}>
        <Input autoComplete="off" {...register('name')} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Tên ngắn" error={errors.shortName?.message}>
          <Input autoComplete="off" {...register('shortName')} />
        </FormField>
        <FormField label="Thứ tự hiển thị" error={errors.sortOrder?.message}>
          <Input inputMode="numeric" autoComplete="off" {...register('sortOrder')} />
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="off" {...register('email')} />
        </FormField>
        <FormField label="Điện thoại" error={errors.phone?.message}>
          <Input type="tel" autoComplete="off" {...register('phone')} />
        </FormField>
      </div>
      <FormField label="Địa chỉ" error={errors.address?.message}>
        <Textarea rows={2} {...register('address')} />
      </FormField>
      <Checkbox {...register('isActive')}>Đang hoạt động</Checkbox>
    </FormModal>
  );
}
