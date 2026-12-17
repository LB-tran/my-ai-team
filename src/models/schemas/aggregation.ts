import { z } from 'zod';
import { AGGREGATION_GROUP_BYS, AGGREGATION_INCLUDES, TREND_MAX_LIMIT } from '@/core/domain';
import { idSchema, instantSchema, intQuery, pageQuery } from './common';

const include = z.enum(AGGREGATION_INCLUDES, { error: 'Giá trị include không hợp lệ.' });
const groupBy = z.enum(AGGREGATION_GROUP_BYS, { error: 'Giá trị groupBy không hợp lệ.' });

export const periodAggregationQuery = z.strictObject({
  include: include.optional(),
  groupBy: groupBy.optional(),
  unitTypeId: idSchema.optional(),
});
export const periodExportQuery = z.strictObject({ include: include.optional(), unitTypeId: idSchema.optional() });

const rangeShape = {
  templateId: idSchema,
  year: intQuery(2000, 2100, 'Năm'),
  fromIndex: intQuery(1, 12, 'Kỳ bắt đầu'),
  toIndex: intQuery(1, 12, 'Kỳ kết thúc'),
  include: include.optional(),
  groupBy: groupBy.optional(),
  unitTypeId: idSchema.optional(),
};
const rangeCheck = (q: { fromIndex: number; toIndex: number }, ctx: z.RefinementCtx): void => {
  if (q.fromIndex > q.toIndex) ctx.addIssue({ code: 'custom', path: ['toIndex'], message: 'Kỳ kết thúc phải lớn hơn hoặc bằng kỳ bắt đầu.' });
};
export const rangeAggregationQuery = z.strictObject(rangeShape).superRefine(rangeCheck);

export const trendQuery = z.strictObject({
  templateId: idSchema,
  indicatorId: idSchema,
  limit: intQuery(1, TREND_MAX_LIMIT, 'Số kỳ').optional(),
  include: include.optional(),
});

export const periodIdParams = z.strictObject({ periodId: idSchema });

export const auditLogListQuery = z
  .strictObject({
    ...pageQuery,
    actorId: idSchema.optional(),
    action: z.string().trim().min(1).max(64, 'Mã hành động tối đa 64 ký tự.').optional(),
    from: instantSchema(false).optional(),
    to: instantSchema(true).optional(),
  })
  .superRefine((q, ctx) => {
    if (q.from && q.to && q.from.getTime() > q.to.getTime()) ctx.addIssue({ code: 'custom', path: ['to'], message: 'Thời điểm kết thúc phải sau thời điểm bắt đầu.' });
  });
