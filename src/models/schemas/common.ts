/**
 * Thành phần zod dùng chung cho mọi schema đầu vào.
 * Quy ước (ARCHITECTURE.md 7.1): object strict, trim, chuỗi tùy chọn rỗng → null,
 * giới hạn độ dài theo cột CSDL, query được ép kiểu an toàn.
 */
import { z } from 'zod';
import { MAX_PAGE_SIZE } from '@/core/domain';

export const ID_MAX = 40;

export const idSchema = z.string().trim().min(1, 'Mã định danh không được để trống.').max(ID_MAX, 'Mã định danh quá dài.');

/** Chuỗi bắt buộc: trim, 1..max. */
export const reqString = (max: number, label = 'Giá trị') =>
  z.string().trim().min(1, `${label} không được để trống.`).max(max, `${label} tối đa ${max} ký tự.`);

/** Chuỗi tùy chọn: undefined giữ nguyên (PATCH), null/rỗng → null. */
export const optString = (max: number, label = 'Giá trị') =>
  z
    .string()
    .trim()
    .max(max, `${label} tối đa ${max} ký tự.`)
    .nullish()
    .transform((v): string | null | undefined => (v === undefined ? undefined : v === null || v === '' ? null : v));

/** Mã: HOA/số/gạch dưới/gạch nối, ≤ 32. Tự chuyển chữ thường thành HOA. */
export const codeSchema = z
  .string()
  .trim()
  .min(1, 'Mã không được để trống.')
  .max(32, 'Mã tối đa 32 ký tự.')
  .transform((v) => v.toUpperCase())
  .pipe(z.string().regex(/^[A-Z0-9_-]+$/, 'Mã chỉ gồm chữ không dấu, số, gạch dưới và gạch nối.'));

export const sortOrderSchema = z.number({ error: 'Thứ tự phải là số nguyên.' }).int('Thứ tự phải là số nguyên.').min(0, 'Thứ tự không được âm.').max(1_000_000, 'Thứ tự quá lớn.');

export const emailSchema = optString(255, 'Email').refine((v) => v == null || z.email().safeParse(v).success, 'Email không hợp lệ.');
export const phoneSchema = optString(30, 'Số điện thoại').refine((v) => v == null || /^[0-9+().\-\s]{3,30}$/.test(v), 'Số điện thoại không hợp lệ.');

// ---------- Query (mọi giá trị là chuỗi) ----------

export const boolQuery = z
  .enum(['true', 'false'], { error: 'Giá trị phải là true hoặc false.' })
  .transform((v) => v === 'true');

export const intQuery = (min: number, max: number, label = 'Giá trị') =>
  z
    .string()
    .regex(/^-?\d{1,9}$/, `${label} phải là số nguyên.`)
    .transform(Number)
    .pipe(z.number().int().min(min, `${label} tối thiểu là ${min}.`).max(max, `${label} tối đa là ${max}.`));

export const searchQuery = z.string().trim().max(100, 'Từ khóa tối đa 100 ký tự.');

export const pageQuery = {
  page: intQuery(1, 1_000_000, 'Trang').optional(),
  pageSize: intQuery(1, MAX_PAGE_SIZE, 'Kích thước trang').optional(),
};

export const idParams = z.strictObject({ id: idSchema });

// ---------- Ngày giờ ----------
const VN_OFFSET = '+07:00';

export function isRealDate(y: number, m: number, d: number): boolean {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** 'YYYY-MM-DD' hợp lệ. */
export const dateOnlySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày phải có định dạng YYYY-MM-DD.')
  .refine((v) => isRealDate(Number(v.slice(0, 4)), Number(v.slice(5, 7)), Number(v.slice(8, 10))), 'Ngày không hợp lệ.');

/**
 * Thời điểm ISO 8601 đầy đủ (có múi giờ) hoặc 'YYYY-MM-DD'.
 * Chỉ có ngày: coi là cuối ngày (23:59:59) theo giờ Việt Nam (UTC+7) khi `endOfDay`, ngược lại đầu ngày.
 */
export const instantSchema = (endOfDay: boolean) =>
  z
    .string()
    .trim()
    .transform((v, ctx) => {
      let s = v;
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        if (!isRealDate(Number(v.slice(0, 4)), Number(v.slice(5, 7)), Number(v.slice(8, 10)))) {
          ctx.addIssue({ code: 'custom', message: 'Ngày không hợp lệ.' });
          return z.NEVER;
        }
        s = `${v}T${endOfDay ? '23:59:59' : '00:00:00'}${VN_OFFSET}`;
      } else if (!z.iso.datetime({ offset: true }).safeParse(v).success) {
        ctx.addIssue({ code: 'custom', message: 'Thời điểm phải theo định dạng ISO 8601 (vd 2026-12-31T17:00:00Z).' });
        return z.NEVER;
      }
      const d = new Date(s);
      if (Number.isNaN(d.getTime())) {
        ctx.addIssue({ code: 'custom', message: 'Thời điểm không hợp lệ.' });
        return z.NEVER;
      }
      return d;
    });

/** Body rỗng hoặc `{}` cho các POST không có dữ liệu. */
export const emptyBody = z.strictObject({});
