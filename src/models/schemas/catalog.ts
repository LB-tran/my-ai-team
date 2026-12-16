import { z } from 'zod';
import { AGGREGATION_METHODS, CHILD_RULES, PERIOD_TYPES, VALUE_TYPES } from '@/core/domain';
import { boolQuery, codeSchema, idSchema, optString, reqString, searchQuery, sortOrderSchema } from './common';

// ---------- Lĩnh vực ----------
export const fieldListQuery = z.strictObject({ isActive: boolQuery.optional() });
export const createFieldBody = z.strictObject({
  code: codeSchema,
  name: reqString(255, 'Tên lĩnh vực'),
  sortOrder: sortOrderSchema.optional(),
  isActive: z.boolean().optional(),
});
export const updateFieldBody = createFieldBody.partial();

// ---------- Chỉ tiêu ----------
export const indicatorListQuery = z.strictObject({
  fieldId: idSchema.optional(),
  search: searchQuery.optional(),
  isActive: boolQuery.optional(),
});
export const createIndicatorBody = z.strictObject({
  code: codeSchema,
  name: reqString(500, 'Tên chỉ tiêu'),
  fieldId: idSchema,
  parentId: idSchema.nullish().transform((v) => v ?? null),
  unitLabel: reqString(50, 'Đơn vị tính'),
  valueType: z.enum(VALUE_TYPES, { error: 'Kiểu giá trị không hợp lệ.' }),
  aggregation: z.enum(AGGREGATION_METHODS, { error: 'Phương thức tổng hợp không hợp lệ.' }),
  childRule: z.enum(CHILD_RULES, { error: 'Quy tắc chỉ tiêu con không hợp lệ.' }),
  cumulative: z.boolean().optional(),
  description: optString(1000, 'Mô tả'),
  sortOrder: sortOrderSchema.optional(),
  isActive: z.boolean().optional(),
});
export const updateIndicatorBody = z.strictObject({
  code: codeSchema.optional(),
  name: reqString(500, 'Tên chỉ tiêu').optional(),
  fieldId: idSchema.optional(),
  parentId: idSchema.nullish(),
  unitLabel: reqString(50, 'Đơn vị tính').optional(),
  valueType: z.enum(VALUE_TYPES, { error: 'Kiểu giá trị không hợp lệ.' }).optional(),
  aggregation: z.enum(AGGREGATION_METHODS, { error: 'Phương thức tổng hợp không hợp lệ.' }).optional(),
  childRule: z.enum(CHILD_RULES, { error: 'Quy tắc chỉ tiêu con không hợp lệ.' }).optional(),
  cumulative: z.boolean().optional(),
  description: optString(1000, 'Mô tả'),
  sortOrder: sortOrderSchema.optional(),
  isActive: z.boolean().optional(),
});

// ---------- Biểu mẫu ----------
export const templateListQuery = z.strictObject({ isActive: boolQuery.optional() });
export const createTemplateBody = z.strictObject({
  code: codeSchema,
  name: reqString(255, 'Tên biểu mẫu'),
  description: optString(1000, 'Mô tả'),
  periodType: z.enum(PERIOD_TYPES, { error: 'Loại kỳ không hợp lệ.' }),
});
export const updateTemplateBody = z.strictObject({
  name: reqString(255, 'Tên biểu mẫu').optional(),
  description: optString(1000, 'Mô tả'),
  isActive: z.boolean().optional(),
});
export const setTemplateIndicatorsBody = z.strictObject({
  items: z
    .array(
      z.strictObject({
        indicatorId: idSchema,
        sortOrder: sortOrderSchema,
        isRequired: z.boolean({ error: 'isRequired phải là true hoặc false.' }),
      }),
    )
    .max(500, 'Tối đa 500 chỉ tiêu.'),
});
export const setTemplateAssignmentsBody = z.strictObject({
  unitTypeIds: z.array(idSchema).max(200, 'Quá nhiều loại đơn vị.'),
  unitIds: z.array(idSchema).max(2000, 'Quá nhiều đơn vị.'),
});
