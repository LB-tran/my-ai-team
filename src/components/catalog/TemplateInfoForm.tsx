import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { TemplateDetail } from '@app/lib/api-types';
import { formatNumber, labelOf, PERIOD_TYPE_LABELS } from '@app/lib/format';
import { mapSubmitError, nullIfEmpty, optionalText, requiredText } from '@/components/admin/common';
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, Checkbox, FormField, Input, Textarea } from '@/components/ui';
import { useUpdateTemplate } from '@/hooks/api/useCatalog';
import { useToast } from '@/hooks/useToast';

const schema = z.object({
  name: requiredText('tên biểu mẫu', 255),
  description: optionalText('mô tả', 1000),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ['name', 'description', 'isActive'] as const;

type Props = {
  template: TemplateDetail;
  readOnly: boolean;
  onDirtyChange: (dirty: boolean) => void;
};

export function TemplateInfoForm({ template, readOnly, onDirtyChange }: Props) {
  const toast = useToast();
  const update = useUpdateTemplate();
  const [formError, setFormError] = useState<string | null>(null);
  const saved = useMemo<Values>(
    () => ({ name: template.name, description: template.description ?? '', isActive: template.isActive }),
    [template.name, template.description, template.isActive],
  );
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Values>({ resolver: zodResolver(schema), values: saved, resetOptions: { keepDirtyValues: true } });

  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await update.mutateAsync({
        id: template.id,
        body: { name: values.name, description: nullIfEmpty(values.description), isActive: values.isActive },
      });
      reset({ name: values.name, description: values.description, isActive: values.isActive });
      toast.success('Đã lưu thông tin biểu mẫu.');
    } catch (error) {
      setFormError(mapSubmitError(error, setError, FIELDS));
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin chung</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {formError && <Alert tone="danger">{formError}</Alert>}
          <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-neutral-600">Mã biểu mẫu</dt>
              <dd className="font-mono">{template.code}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-600">Loại kỳ báo cáo (không đổi được)</dt>
              <dd>{labelOf(PERIOD_TYPE_LABELS, template.periodType)}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-600">Số chỉ tiêu · số đơn vị hiệu lực</dt>
              <dd>
                {formatNumber(template.indicatorCount)} · {formatNumber(template.unitCount)}
              </dd>
            </div>
          </dl>
          <FormField label="Tên biểu mẫu" required={!readOnly} error={errors.name?.message}>
            <Input autoComplete="off" readOnly={readOnly} {...register('name')} />
          </FormField>
          <FormField label="Mô tả" error={errors.description?.message}>
            <Textarea rows={2} readOnly={readOnly} {...register('description')} />
          </FormField>
          <Checkbox disabled={readOnly} {...register('isActive')}>
            Đang hoạt động
          </Checkbox>
          {!readOnly && (
            <div className="flex flex-wrap gap-2">
              <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                Lưu thông tin
              </Button>
              <Button
                variant="ghost"
                disabled={!isDirty || isSubmitting}
                onClick={() => {
                  reset(saved);
                  setFormError(null);
                }}
              >
                Hoàn tác
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
