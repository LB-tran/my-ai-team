import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Field } from '@app/lib/api-types';
import { Checkbox, FormField, Input } from '@/components/ui';
import { codeSchema, FormModal, mapSubmitError, requiredText, sortOrderSchema, sortOrderToNumber } from '@/components/admin/common';
import { useCreateField, useUpdateField } from '@/hooks/api/useCatalog';
import { useToast } from '@/hooks/useToast';

const schema = z.object({
  code: codeSchema,
  name: requiredText('tên lĩnh vực', 255),
  sortOrder: sortOrderSchema,
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ['code', 'name', 'sortOrder', 'isActive'] as const;

export function FieldFormModal({ item, onClose }: { item: Field | null; onClose: () => void }) {
  const formId = useId();
  const toast = useToast();
  const create = useCreateField();
  const update = useUpdateField();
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
      sortOrder: String(item?.sortOrder ?? 0),
      isActive: item?.isActive ?? true,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const body = { code: values.code, name: values.name, sortOrder: sortOrderToNumber(values.sortOrder), isActive: values.isActive };
    try {
      if (item) {
        await update.mutateAsync({ id: item.id, body: { ...body, code: body.code === item.code ? undefined : body.code } });
        toast.success('Đã cập nhật lĩnh vực.');
      } else {
        await create.mutateAsync(body);
        toast.success('Đã thêm lĩnh vực.');
      }
      onClose();
    } catch (error) {
      setFormError(mapSubmitError(error, setError, FIELDS, 'code'));
    }
  });

  return (
    <FormModal
      title={item ? 'Sửa lĩnh vực' : 'Thêm lĩnh vực'}
      formId={formId}
      submitting={isSubmitting}
      submitLabel={item ? 'Lưu thay đổi' : 'Thêm mới'}
      formError={formError}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <FormField label="Mã" required error={errors.code?.message} hint="Chữ IN HOA, số, gạch dưới, gạch nối; tối đa 32 ký tự.">
        <Input autoComplete="off" spellCheck={false} {...register('code')} />
      </FormField>
      <FormField label="Tên lĩnh vực" required error={errors.name?.message}>
        <Input autoComplete="off" {...register('name')} />
      </FormField>
      <FormField label="Thứ tự hiển thị" error={errors.sortOrder?.message}>
        <Input inputMode="numeric" autoComplete="off" {...register('sortOrder')} />
      </FormField>
      <Checkbox {...register('isActive')}>Đang hoạt động</Checkbox>
    </FormModal>
  );
}
