import { z } from 'zod';
import { PERIOD_STATUSES } from '@/core/domain';
import { dateOnlySchema, idSchema, instantSchema, intQuery, pageQuery } from './common';

export const periodListQuery = z.strictObject({
  ...pageQuery,
  templateId: idSchema.optional(),
  year: intQuery(2000, 2100, 'Năm').optional(),
  status: z.enum(PERIOD_STATUSES, { error: 'Trạng thái kỳ không hợp lệ.' }).optional(),
});

const nullableDate = dateOnlySchema.nullish();

export const createPeriodBody = z.strictObject({
  templateId: idSchema,
  year: z.number({ error: 'Năm phải là số nguyên.' }).int('Năm phải là số nguyên.').min(2000, 'Năm từ 2000 đến 2100.').max(2100, 'Năm từ 2000 đến 2100.'),
  index: z.number({ error: 'Thứ tự kỳ phải là số nguyên.' }).int('Thứ tự kỳ phải là số nguyên.').min(1, 'Thứ tự kỳ tối thiểu là 1.').max(12, 'Thứ tự kỳ tối đa là 12.'),
  dueAt: instantSchema(true),
  dataFrom: nullableDate,
  dataTo: nullableDate,
});

export const updatePeriodBody = z.strictObject({
  dueAt: instantSchema(true).optional(),
  dataFrom: nullableDate,
  dataTo: nullableDate,
});
