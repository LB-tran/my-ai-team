import { useId, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { ApiError } from '@app/lib/api-client';
import type { AggregationMethod, ChildRule, Field, Indicator, ValueType } from '@app/lib/api-types';
import {
  AGGREGATION_METHOD_LABELS,
  CHILD_RULE_LABELS,
  labelOf,
  VALUE_TYPE_LABELS,
} from '@app/lib/format';
import {
  codeSchema,
  FormModal,
  mapSubmitError,
  nullIfEmpty,
  optionalText,
  requiredText,
  sortOrderSchema,
  sortOrderToNumber,
} from '@/components/admin/common';
import { Alert, Checkbox, FormField, Input, Select, Textarea } from '@/components/ui';
import { useCreateIndicator, useIndicators, useUpdateIndicator } from '@/hooks/api/useCatalog';
import { useToast } from '@/hooks/useToast';
import { descendantIds, levelOf, MAX_INDICATOR_LEVELS, orderTree, subtreeHeight } from './indicator-tree';

const VALUE_TYPES = Object.keys(VALUE_TYPE_LABELS) as ValueType[];
const AGGREGATIONS = Object.keys(AGGREGATION_METHOD_LABELS) as AggregationMethod[];
const CHILD_RULES = Object.keys(CHILD_RULE_LABELS) as ChildRule[];

const schema = z.object({
  code: codeSchema,
  name: requiredText('tên chỉ tiêu', 500),
  fieldId: z.string().min(1, 'Vui lòng chọn lĩnh vực.'),
  parentId: z.string(),
  unitLabel: requiredText('đơn vị tính', 50),
  valueType: z.enum(VALUE_TYPES),
  aggregation: z.enum(AGGREGATIONS),
  childRule: z.enum(CHILD_RULES),
  cumulative: z.boolean(),
  description: optionalText('hướng dẫn', 1000),
  sortOrder: sortOrderSchema,
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;
const FIELDS = [
  'code',
  'name',
  'fieldId',
  'parentId',
  'unitLabel',
  'valueType',
  'aggregation',
  'childRule',
  'cumulative',
  'description',
  'sortOrder',
  'isActive',
] as const;

type Props = {
  item: Indicator | null;
  fields: Field[];
  /** Lĩnh vực chọn sẵn khi thêm mới (theo bộ lọc đang xem). */
  defaultFieldId?: string;
  onClose: () => void;
};

export function IndicatorFormModal({ item, fields, defaultFieldId, onClose }: Props) {
  const formId = useId();
  const toast = useToast();
  const all = useIndicators();
  const create = useCreateIndicator();
  const update = useUpdateIndicator();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: item?.code ?? '',
      name: item?.name ?? '',
      fieldId: item?.field.id ?? defaultFieldId ?? '',
      parentId: item?.parentId ?? '',
      unitLabel: item?.unitLabel ?? '',
      valueType: item?.valueType ?? 'INTEGER',
      aggregation: item?.aggregation ?? 'SUM',
      childRule: item?.childRule ?? 'NONE',
      cumulative: item?.cumulative ?? true,
      description: item?.description ?? '',
      sortOrder: String(item?.sortOrder ?? 0),
      isActive: item?.isActive ?? true,
    },
  });
  const fieldId = useWatch({ control, name: 'fieldId' });
  const cumulative = useWatch({ control, name: 'cumulative' });
  const fieldRegister = register('fieldId');

  /** Chỉ tiêu cha hợp lệ: cùng lĩnh vực, không phải chính nó/con cháu, không vượt 3 cấp. */
  const parentOptions = useMemo(() => {
    const list = all.data ?? [];
    const excluded = item ? descendantIds(list, item.id) : new Set<string>();
    if (item) excluded.add(item.id);
    const ownHeight = item ? subtreeHeight(list, item.id) : 0;
    const candidates = list.filter((candidate) => {
      if (candidate.field.id !== fieldId || excluded.has(candidate.id)) return false;
      if (candidate.id === item?.parentId) return true; // giữ cha hiện tại
      if (!candidate.isActive) return false;
      return levelOf(list, candidate.id) + 1 + ownHeight <= MAX_INDICATOR_LEVELS;
    });
    return orderTree(candidates);
  }, [all.data, fieldId, item]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const body = {
      code: values.code,
      name: values.name,
      fieldId: values.fieldId,
      parentId: values.parentId === '' ? null : values.parentId,
      unitLabel: values.unitLabel,
      valueType: values.valueType,
      aggregation: values.aggregation,
      childRule: values.childRule,
      cumulative: values.cumulative,
      description: nullIfEmpty(values.description),
      sortOrder: sortOrderToNumber(values.sortOrder),
      isActive: values.isActive,
    };
    try {
      if (item) {
        await update.mutateAsync({ id: item.id, body: { ...body, code: body.code === item.code ? undefined : body.code } });
        toast.success('Đã cập nhật chỉ tiêu.');
      } else {
        await create.mutateAsync(body);
        toast.success('Đã thêm chỉ tiêu.');
      }
      onClose();
    } catch (error) {
      // 409 CONFLICT khi đổi kiểu giá trị của chỉ tiêu đã có số liệu (13.17): gắn vào ô "Kiểu giá trị", không phải ô Mã.
      if (item && values.valueType !== item.valueType && error instanceof ApiError && error.code === 'CONFLICT') {
        setError('valueType', { type: 'server', message: error.message }, { shouldFocus: true });
        setFormError(error.message);
        return;
      }
      setFormError(mapSubmitError(error, setError, FIELDS, 'code'));
    }
  });

  return (
    <FormModal
      title={item ? 'Sửa chỉ tiêu' : 'Thêm chỉ tiêu'}
      size="lg"
      formId={formId}
      submitting={isSubmitting}
      submitLabel={item ? 'Lưu thay đổi' : 'Thêm mới'}
      formError={formError}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      {all.isError && <Alert tone="warning">Không tải được danh sách chỉ tiêu để chọn chỉ tiêu cha. Đóng hộp thoại và thử lại.</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Mã chỉ tiêu" required error={errors.code?.message} hint="Chữ IN HOA, số, _ hoặc -; tối đa 32 ký tự.">
          <Input autoComplete="off" spellCheck={false} {...register('code')} />
        </FormField>
        <FormField label="Lĩnh vực" required error={errors.fieldId?.message}>
          <Select
            {...fieldRegister}
            onChange={(event) => {
              void fieldRegister.onChange(event);
              setValue('parentId', ''); // cha phải cùng lĩnh vực
            }}
          >
            <option value="">— Chọn lĩnh vực —</option>
            {fields
              .filter((field) => field.isActive || field.id === item?.field.id)
              .map((field) => (
                <option key={field.id} value={field.id}>
                  {field.name}
                </option>
              ))}
          </Select>
        </FormField>
      </div>
      <FormField label="Tên chỉ tiêu" required error={errors.name?.message}>
        <Textarea rows={2} {...register('name')} />
      </FormField>
      <FormField
        label="Chỉ tiêu cha"
        error={errors.parentId?.message}
        hint='Chọn nếu đây là chỉ tiêu "trong đó". Chỉ liệt kê chỉ tiêu cùng lĩnh vực; tối đa 3 cấp.'
      >
        <Select {...register('parentId')}>
          <option value="">{fieldId === '' ? 'Chọn lĩnh vực trước' : '— Không có (chỉ tiêu gốc) —'}</option>
          {all.isPending && item?.parentId && <option value={item.parentId}>Chỉ tiêu cha hiện tại (đang tải…)</option>}
          {parentOptions.map(({ item: option, depth }) => (
            <option key={option.id} value={option.id}>
              {'  '.repeat(depth)}
              {depth > 0 ? '↳ ' : ''}
              {option.code} — {option.name}
            </option>
          ))}
        </Select>
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Đơn vị tính" required error={errors.unitLabel?.message} hint="Ví dụ: vụ, người, đơn, triệu đồng.">
          <Input autoComplete="off" {...register('unitLabel')} />
        </FormField>
        <FormField label="Kiểu giá trị" required error={errors.valueType?.message}>
          <Select {...register('valueType')}>
            {VALUE_TYPES.map((value) => (
              <option key={value} value={value}>
                {labelOf(VALUE_TYPE_LABELS, value)}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Phương thức tổng hợp" required error={errors.aggregation?.message}>
          <Select {...register('aggregation')}>
            {AGGREGATIONS.map((value) => (
              <option key={value} value={value}>
                {labelOf(AGGREGATION_METHOD_LABELS, value)}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Quy tắc với chỉ tiêu con" required error={errors.childRule?.message}>
          <Select {...register('childRule')}>
            {CHILD_RULES.map((value) => (
              <option key={value} value={value}>
                {labelOf(CHILD_RULE_LABELS, value)}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <div className="flex flex-col gap-1.5">
        <Checkbox {...register('cumulative')}>Cộng dồn qua các kỳ</Checkbox>
        <p className="text-xs text-neutral-600">
          {cumulative
            ? 'Bật: số phát sinh trong kỳ (vd số vụ khởi tố), được cộng dồn qua các kỳ khi tổng hợp lũy kế.'
            : 'Tắt: số tồn / số tại một thời điểm (vd số đối tượng đang theo dõi), KHÔNG cộng dồn qua các kỳ.'}
        </p>
      </div>
      <FormField label="Hướng dẫn ghi số liệu" error={errors.description?.message}>
        <Textarea rows={3} {...register('description')} />
      </FormField>
      <FormField label="Thứ tự hiển thị" error={errors.sortOrder?.message}>
        <Input inputMode="numeric" autoComplete="off" className="sm:max-w-40" {...register('sortOrder')} />
      </FormField>
      <Checkbox {...register('isActive')}>Đang hoạt động</Checkbox>
    </FormModal>
  );
}
