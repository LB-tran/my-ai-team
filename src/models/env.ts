import 'dotenv/config';
import { z } from 'zod';

const boolFromString = z
  .enum(['true', 'false', '1', '0'])
  .transform((v) => v === 'true' || v === '1');

const intFromString = (def: number, min: number, max: number) =>
  z.coerce.number().int().min(min).max(max).default(def);

const optionalString = z
  .string()
  .optional()
  .transform((v) => (v === undefined || v.trim() === '' ? undefined : v));

// Quyết định 45(a): tên máy là tên DNS viết thường (nhãn a-z0-9-, 1-63 ký tự, không đầu/cuối '-') hoặc IPv6 trong ngoặc vuông.
const DNS_LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
function isValidHostname(host: string): boolean {
  if (host.startsWith('[') && host.endsWith(']')) return /^\[[0-9a-f:.]+\]$/.test(host);
  return host.length <= 253 && host.split('.').every((l) => DNS_LABEL.test(l));
}

// Quyết định 43: APP_ORIGIN là danh sách origin phân tách bằng dấu phẩy (tối đa 5, loại trùng, giữ thứ tự).
const originList = z
  .string()
  .default('http://localhost:5173')
  .transform((raw, ctx) => {
    const out: string[] = [];
    const items = raw.split(',').map((x) => x.trim());
    for (const [i, item] of items.entries()) {
      let ok = false;
      try {
        const u = new URL(item);
        ok = (u.protocol === 'http:' || u.protocol === 'https:') && item === u.origin && isValidHostname(u.hostname);
      } catch {
        ok = false;
      }
      if (!ok) {
        ctx.addIssue({
          code: 'custom',
          message: `phần tử thứ ${i + 1} không hợp lệ (không in lại giá trị); mỗi origin phải có dạng scheme://máy[:cổng] (http/https), không đường dẫn, không dấu "/" cuối, không ký tự đại diện, viết thường (ví dụ https://app.example.com), các origin cách nhau bằng dấu phẩy`,
        });
        return z.NEVER;
      }
      if (!out.includes(item)) out.push(item);
    }
    if (out.length > 5) {
      ctx.addIssue({ code: 'custom', message: `tối đa 5 origin (đang có ${out.length})` });
      return z.NEVER;
    }
    return out;
  });

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: intFromString(3000, 1, 65535),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL là bắt buộc'),
  TEST_DATABASE_URL: optionalString,
  APP_ORIGIN: originList,
  TRUST_PROXY: intFromString(0, 0, 10),
  COOKIE_SECURE: boolFromString.optional(),
  SESSION_IDLE_MINUTES: intFromString(30, 1, 1440),
  SESSION_ABSOLUTE_HOURS: intFromString(8, 1, 168),
  LOGIN_MAX_FAILURES: intFromString(5, 1, 100),
  LOGIN_LOCK_MINUTES: intFromString(15, 1, 1440),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  SEED_ADMIN_USERNAME: optionalString,
  SEED_ADMIN_PASSWORD: optionalString,
  SEED_DEMO_DATA: boolFromString.default(false),
  SEED_DEMO_PASSWORD: optionalString,
  SEED_DEMO_ALLOW_PRODUCTION: boolFromString.default(false),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Cấu hình môi trường không hợp lệ:\n${issues}`);
}

const data = parsed.data;

// Quyết định 13.28: không khởi động production với chuỗi giữ chỗ trong cấu hình (không in chuỗi kết nối).
if (data.NODE_ENV === 'production' && data.DATABASE_URL.includes('DOI_MAT_KHAU')) {
  throw new Error('Cấu hình môi trường không hợp lệ: DATABASE_URL còn giá trị giữ chỗ DOI_MAT_KHAU. Hãy đặt mật khẩu CSDL thật trước khi chạy ở chế độ production.');
}

export const env = {
  ...data,
  APP_ORIGINS: data.APP_ORIGIN as readonly string[],
  APP_ORIGIN: data.APP_ORIGIN[0] as string,
  COOKIE_SECURE: data.COOKIE_SECURE ?? data.NODE_ENV === 'production',
  isProduction: data.NODE_ENV === 'production',
  isTest: data.NODE_ENV === 'test',
} as const;

export type Env = typeof env;
