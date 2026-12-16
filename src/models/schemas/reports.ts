import { z } from 'zod';
import { REPORT_STATUSES, RETURN_REASON_MAX, RETURN_REASON_MIN } from '@/core/domain';
import { idSchema, intQuery, optString, pageQuery } from './common';

export const reportListQuery = z.strictObject({
  ...pageQuery,
  periodId: idSchema.optional(),
  unitId: idSchema.optional(),
  status: z.enum(REPORT_STATUSES, { error: 'Trạng thái báo cáo không hợp lệ.' }).optional(),
  year: intQuery(2000, 2100, 'Năm').optional(),
});

const version = z.number({ error: 'Phiên bản phải là số nguyên.' }).int('Phiên bản phải là số nguyên.').min(1, 'Phiên bản không hợp lệ.').max(2_000_000_000, 'Phiên bản không hợp lệ.');

export const saveValuesBody = z
  .strictObject({
    version,
    note: optString(4000, 'Thuyết minh'),
    values: z
      .array(
        z.strictObject({
          indicatorId: idSchema,
          value: z.number({ error: 'Số liệu phải là số.' }).finite('Số liệu phải là số hữu hạn.').nullable(),
          note: optString(500, 'Ghi chú'),
        }),
      )
      .max(1000, 'Tối đa 1000 chỉ tiêu.'),
  })
  .superRefine((b, ctx) => {
    const seen = new Set<string>();
    b.values.forEach((v, i) => {
      if (seen.has(v.indicatorId)) ctx.addIssue({ code: 'custom', path: ['values', i, 'indicatorId'], message: 'Chỉ tiêu bị trùng trong danh sách.' });
      seen.add(v.indicatorId);
    });
  });

export const submitBody = z.strictObject({ version });
export const approveBody = z.strictObject({ note: optString(2000, 'Ý kiến') });
export const returnBody = z.strictObject({
  reason: z
    .string({ error: 'Vui lòng nhập lý do trả lại.' })
    .trim()
    .min(RETURN_REASON_MIN, `Lý do trả lại tối thiểu ${RETURN_REASON_MIN} ký tự.`)
    .max(RETURN_REASON_MAX, `Lý do trả lại tối đa ${RETURN_REASON_MAX} ký tự.`),
});
