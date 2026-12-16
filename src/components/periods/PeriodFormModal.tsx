import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import type { Period, PeriodType } from '@app/lib/api-types';
import { applyServerErrors } from '@app/lib/form-errors';
import { formatDate, fromDateTimeLocal, labelOf, PERIOD_TYPE_LABELS, periodIndexOptions, toDateTimeLocal } from '@app/lib/format';
import { useTemplates } from '@/hooks/api/useCatalog';
import { useCreatePeriod, useUpdatePeriod } from '@/hooks/api/usePeriods';
import { useToast } from '@/hooks/useToast';
import { Alert, Button, FormField, Input, Modal, Select } from '@/components/ui';

const dateOrEmpty = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Ngày không hợp lệ.');

const schema = z
  .object({
    templateId: z.string(),
    year: z.number({ error: 'Vui lòng nhập năm.' }).int('Năm không hợp lệ.').min(2000, 'Năm từ 2000.').max(2100, 'Năm đến 2100.'),
    index: z.number({ error: 'Vui lòng chọn kỳ.' }).int().min(1),
    dueAt: z.string().min(1, 'Vui lòng chọn hạn nộp.').refine((v) => fromDateTimeLocal(v) !== null, 'Hạn nộp không hợp lệ.'),
    dataFrom: dateOrEmpty,
    dataTo: dateOrEmpty,
  })
  .superRefine((v, ctx) => {
    if (v.dataFrom && v.dataTo && v.dataFrom > v.dataTo) {
      ctx.addIssue({ code: 'custom', path: ['dataTo'], message: 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.' });
    }
  });
type Values = z.infer<typeof schema>;
const FIELDS = ['templateId', 'year', 'index', 'dueAt', 'dataFrom', 'dataTo'] as const;

/** Modal tạo kỳ (không truyền `period`) hoặc sửa hạn nộp / kỳ số liệu (truyền `period`). */
export function PeriodFormModal({ open, onClose, period }: { open: boolean; onClose: () => void; period?: Period }) {
  const editing = !!period;
  const toast = useToast();
  const templates = useTemplates({ isActive: true });
  const create = useCreatePeriod();
  const update = useUpdatePeriod();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      templateId: period?.template.id ?? '',
      year: period?.year ?? new Date().getFullYear(),
      index: period?.index ?? 1,
      dueAt: toDateTimeLocal(period?.dueAt),
      dataFrom: period?.dataFrom ?? '',
      dataTo: period?.dataTo ?? '',
    },
  });

  const templateId = useWatch({ control, name: 'templateId' });
  const periodType: PeriodType | undefined = editing
    ? period.template.periodType
    : templates.data?.find((t) => t.id === templateId)?.periodType;
  const indexOptions = periodType ? periodIndexOptions(periodType) : [];

  // Đổi biểu mẫu (loại kỳ khác) -> chọn lại kỳ hợp lệ.
  useEffect(() => {
    if (editing || indexOptions.length === 0) return;
    if (!indexOptions.some((o) => o.value === getValues('index'))) setValue('index', indexOptions[0]!.value);
  }, [editing, indexOptions, getValues, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    if (!editing && !values.templateId) {
      setError('templateId', { message: 'Vui lòng chọn biểu mẫu.' });
      return;
    }
    const dueAt = fromDateTimeLocal(values.dueAt)!;
    try {
      if (period) {
        await update.mutateAsync({
          id: period.id,
          body: { dueAt, dataFrom: values.dataFrom || null, dataTo: values.dataTo || null },
        });
        toast.success('Đã cập nhật kỳ báo cáo.');
      } else {
        await create.mutateAsync({
          templateId: values.templateId,
          year: values.year,
          index: values.index,
          dueAt,
          dataFrom: values.dataFrom || null,
          dataTo: values.dataTo || null,
        });
        toast.success('Đã tạo kỳ báo cáo (chưa mở).');
      }
      onClose();
    } catch (error) {
      setFormError(applyServerErrors(error, setError, FIELDS));
    }
  });

  return (
    <Modal
      open={open}
      onClose={() => !isSubmitting && onClose()}
      title={editing ? 'Sửa kỳ báo cáo' : 'Tạo kỳ báo cáo'}
      description={editing ? period.name : 'Kỳ mới được tạo ở trạng thái chưa mở.'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button type="submit" form="period-form" loading={isSubmitting}>
            {editing ? 'Lưu thay đổi' : 'Tạo kỳ'}
          </Button>
        </>
      }
    >
      <form id="period-form" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        {editing ? (
          <p className="text-sm text-neutral-700">
            Biểu mẫu: <strong>{period.template.name}</strong> ({labelOf(PERIOD_TYPE_LABELS, period.template.periodType)})
          </p>
        ) : (
          <FormField label="Biểu mẫu" required error={errors.templateId?.message} hint={periodType ? `Loại kỳ: ${labelOf(PERIOD_TYPE_LABELS, periodType)}` : undefined}>
            <Select {...register('templateId')} disabled={templates.isPending}>
              <option value="">{templates.isPending ? 'Đang tải…' : '— Chọn biểu mẫu —'}</option>
              {templates.data?.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({labelOf(PERIOD_TYPE_LABELS, t.periodType)})
                </option>
              ))}
            </Select>
          </FormField>
        )}
        {templates.isError && !editing && <Alert tone="danger">Không tải được danh sách biểu mẫu.</Alert>}
        {!editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Năm" required error={errors.year?.message}>
              <Input type="number" inputMode="numeric" {...register('year', { valueAsNumber: true })} />
            </FormField>
            <FormField label="Kỳ" required error={errors.index?.message}>
              <Select {...register('index', { valueAsNumber: true })} disabled={indexOptions.length === 0}>
                {indexOptions.length === 0 && <option value="">Chọn biểu mẫu trước</option>}
                {indexOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        )}
        <FormField label="Hạn nộp (giờ Việt Nam)" required error={errors.dueAt?.message}>
          <Input type="datetime-local" {...register('dueAt')} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Số liệu từ ngày" error={errors.dataFrom?.message} hint={period?.dataFrom ? `Hiện tại: ${formatDate(period.dataFrom)}` : 'Không bắt buộc'}>
            <Input type="date" {...register('dataFrom')} />
          </FormField>
          <FormField label="Số liệu đến ngày" error={errors.dataTo?.message} hint="Không bắt buộc">
            <Input type="date" {...register('dataTo')} />
          </FormField>
        </div>
      </form>
    </Modal>
  );
}
