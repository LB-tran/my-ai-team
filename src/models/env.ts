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

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: intFromString(3000, 1, 65535),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL là bắt buộc'),
  TEST_DATABASE_URL: optionalString,
  APP_ORIGIN: z.string().url().default('http://localhost:5173'),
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
  COOKIE_SECURE: data.COOKIE_SECURE ?? data.NODE_ENV === 'production',
  isProduction: data.NODE_ENV === 'production',
  isTest: data.NODE_ENV === 'test',
} as const;

export type Env = typeof env;
