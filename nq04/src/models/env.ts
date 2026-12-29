// Đọc và kiểm biến môi trường (ARCHITECTURE.md mục 10.1). Chạy được khi không có .env.
import { z } from 'zod';
import { CSDL_MAC_DINH, napTepEnv, quyDoiUrlCsdl } from './duong-dan';

napTepEnv();

const soNguyen = (macDinh: number, min: number, max: number) =>
  z.coerce
    .number({ error: `phải là số nguyên từ ${min} đến ${max}` })
    .int(`phải là số nguyên từ ${min} đến ${max}`)
    .min(min, `phải từ ${min} trở lên`)
    .max(max, `không được quá ${max}`)
    .default(macDinh);

const schema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'], { error: 'phải là development, test hoặc production' })
    .default('development'),
  HOST: z.string().default('0.0.0.0'),
  PORT: soNguyen(3004, 1, 65535),
  DATABASE_URL: z
    .string()
    .regex(/^file:.+/, 'phải có dạng file:<đường dẫn>')
    .default(CSDL_MAC_DINH)
    .transform(quyDoiUrlCsdl),
  // Danh sách Host được phép, cách nhau dấu phẩy. Mảng rỗng: không giới hạn.
  ALLOWED_HOSTS: z
    .string()
    .default('')
    .transform((v) =>
      v
        .split(',')
        .map((h) => h.trim().toLowerCase())
        .filter((h) => h !== ''),
    ),
  TRUST_PROXY: soNguyen(0, 0, 10),
  // 'auto': gắn Secure khi yêu cầu đi qua HTTPS.
  COOKIE_SECURE: z
    .enum(['auto', 'true', 'false'], { error: 'phải là auto, true hoặc false' })
    .default('auto')
    .transform((v): 'auto' | boolean => (v === 'auto' ? 'auto' : v === 'true')),
  SESSION_IDLE_MINUTES: soNguyen(30, 1, 1440),
  SESSION_ABSOLUTE_HOURS: soNguyen(12, 1, 168),
  LOGIN_MAX_FAILURES: soNguyen(5, 1, 100),
  LOGIN_LOCK_MINUTES: soNguyen(15, 1, 1440),
  LOGIN_RATE_LIMIT: soNguyen(300, 1, 100000),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'], { error: 'mức log không hợp lệ' })
    .default('info'),
});

// Biến để trống coi như không đặt.
const nguon = Object.fromEntries(
  Object.entries(process.env)
    .map(([k, v]) => [k, v?.trim()] as const)
    .filter(([, v]) => v !== undefined && v !== ''),
);

const parsed = schema.safeParse(nguon);
if (!parsed.success) {
  // Chỉ in tên biến và lý do, không in giá trị.
  const loi = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Cấu hình môi trường không hợp lệ:\n${loi}`);
}

export const env = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
} as const;

export type Env = typeof env;
