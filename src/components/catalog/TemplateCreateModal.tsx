import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import type { PeriodType } from '@app/lib/api-types';
import { labelOf, PERIOD_TYPE_LABELS } from '@app/lib/format';
import { codeSchema, FormModal, mapSubmitError, nullIfEmpty, optionalText, requiredText } from '@/components/admin/common';
import { FormField, Input, Select, Textarea } from '@/components/ui';
import { useCreateTemplate } from '@/hooks/api/useCatalog';
import { useToast } from '@/hooks/useToast';

const PERIOD_TYPES = Object.keys(PERIOD_TYPE_LABELS) as PeriodType[];

const schema = z.object({
  code: codeSchema,
  name: requiredText('tên biểu mẫu', 255),
  description: optionalText('mô tả', 1000),
  periodType: z.enum(PERIOD_TYPES, { error: 'Vui lòng chọn loại kỳ báo cáo.' }),
});
type Values = z.infer<typeof schema>;
const FIELDS = ['code', 'name', 'description', 'periodType'] as const;

export function TemplateCreateModal({ onClose }: { onClose: () => void }) {
  const formId = useId();
  const toast = useToast();
  const navigate = useNavigate();
  const create = useCreateTemplate();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { code: '', name: '', description: '', periodType: 'QUARTER' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const created = await create.mutateAsync({
        code: values.code,
        name: values.name,
        description: nullIfEmpty(values.description),
        periodType: values.periodType,
      });
      toast.success('Đã tạo biểu mẫu. Hãy chọn chỉ tiêu và đơn vị báo cáo.');
      onClose();
      void navigate(`/danh-muc/bieu-mau/${created.id}`);
    } catch (error) {
      setFormError(mapSubmitError(error, setError, FIELDS, 'code'));
    }
  });

  return (
    <FormModal
      title="Tạo biểu mẫu"
      formId={formId}
      submitting={isSubmitting}
      submitLabel="Tạo biểu mẫu"
      formError={formError}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <FormField label="Mã biểu mẫu" required error={errors.code?.message} hint="Chữ IN HOA, số, gạch dưới, gạch nối; tối đa 32 ký tự.">
        <Input autoComplete="off" spellCheck={false} {...register('code')} />
      </FormField>
      <FormField label="Tên biểu mẫu" required error={errors.name?.message}>
        <Input autoComplete="off" {...register('name')} />
      </FormField>
      <FormField label="Mô tả" error={errors.description?.message}>
        <Textarea rows={3} {...register('description')} />
      </FormField>
      <FormField
        label="Loại kỳ báo cáo"
        required
        error={errors.periodType?.message}
        hint="Không thể thay đổi sau khi tạo biểu mẫu."
      >
        <Select {...register('periodType')}>
          {PERIOD_TYPES.map((value) => (
            <option key={value} value={value}>
              {labelOf(PERIOD_TYPE_LABELS, value)}
            </option>
          ))}
        </Select>
      </FormField>
    </FormModal>
  );
}
