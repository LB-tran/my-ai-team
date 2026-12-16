import { z } from 'zod';
import { boolQuery, codeSchema, emailSchema, idSchema, optString, pageQuery, phoneSchema, reqString, searchQuery, sortOrderSchema } from './common';

export const unitTypeListQuery = z.strictObject({ isActive: boolQuery.optional() });
export const createUnitTypeBody = z.strictObject({
  code: codeSchema,
  name: reqString(200, 'Tên loại đơn vị'),
  sortOrder: sortOrderSchema.optional(),
  isActive: z.boolean().optional(),
});
export const updateUnitTypeBody = createUnitTypeBody.partial();

export const unitListQuery = z.strictObject({
  ...pageQuery,
  search: searchQuery.optional(),
  unitTypeId: idSchema.optional(),
  isActive: boolQuery.optional(),
});
export const createUnitBody = z.strictObject({
  code: codeSchema,
  name: reqString(255, 'Tên đơn vị'),
  shortName: optString(100, 'Tên viết tắt'),
  unitTypeId: idSchema,
  email: emailSchema,
  phone: phoneSchema,
  address: optString(255, 'Địa chỉ'),
  sortOrder: sortOrderSchema.optional(),
  isActive: z.boolean().optional(),
});
export const updateUnitBody = createUnitBody.partial();
