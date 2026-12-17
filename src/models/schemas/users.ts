import { z } from 'zod';
import { ROLES, USERNAME_PATTERN } from '@/core/domain';
import { boolQuery, emailSchema, idSchema, optString, pageQuery, phoneSchema, reqString, searchQuery } from './common';

const role = z.enum(ROLES, { error: 'Vai trò không hợp lệ.' });

export const userListQuery = z.strictObject({
  ...pageQuery,
  search: searchQuery.optional(),
  role: role.optional(),
  unitId: idSchema.optional(),
  isActive: boolQuery.optional(),
});

export const createUserBody = z.strictObject({
  username: z
    .string()
    .trim()
    .transform((v) => v.toLowerCase())
    .pipe(z.string().regex(USERNAME_PATTERN, 'Tên đăng nhập gồm 3–50 ký tự: chữ thường, số, dấu chấm, gạch dưới, gạch nối; bắt đầu bằng chữ hoặc số.')),
  fullName: reqString(150, 'Họ tên'),
  email: emailSchema,
  phone: phoneSchema,
  position: optString(150, 'Chức vụ'),
  role,
  unitId: idSchema.nullish().transform((v) => v ?? null),
});

export const updateUserBody = z.strictObject({
  fullName: reqString(150, 'Họ tên').optional(),
  email: emailSchema,
  phone: phoneSchema,
  position: optString(150, 'Chức vụ'),
  role: role.optional(),
  unitId: idSchema.nullish(),
  isActive: z.boolean({ error: 'isActive phải là true hoặc false.' }).optional(),
});
