/**
 * Nạp `.env` và chuẩn bị biến môi trường cho kiểm thử. Dùng chung cho global-setup và setup từng file.
 *
 * An toàn dữ liệu: TỪ CHỐI chạy nếu `TEST_DATABASE_URL` thiếu hoặc tên CSDL không kết thúc bằng `_test`,
 * để bộ test (có TRUNCATE) không bao giờ đụng tới CSDL phát triển/thật.
 *
 * File này KHÔNG import bất kỳ module nào của ứng dụng.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Tên CSDL (phần path) của một chuỗi kết nối PostgreSQL. */
export function databaseNameOf(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('[tests] TEST_DATABASE_URL không phải URL hợp lệ.');
  }
  if (!/^postgres(ql)?:$/.test(parsed.protocol)) throw new Error('[tests] TEST_DATABASE_URL phải là chuỗi kết nối PostgreSQL.');
  return decodeURIComponent(parsed.pathname.replace(/^\//, ''));
}

/**
 * Trả về chuỗi kết nối CSDL kiểm thử đã được kiểm tra, đồng thời gán vào process.env:
 * DATABASE_URL = TEST_DATABASE_URL, NODE_ENV = test và các ngưỡng bảo mật cố định cho test.
 */
export function prepareTestEnv(): string {
  const envFile = path.join(PROJECT_ROOT, '.env');
  // Chỉ đọc tệp, KHÔNG ghi đè biến đã có sẵn trong môi trường.
  const fromFile = fs.existsSync(envFile) ? dotenv.parse(fs.readFileSync(envFile)) : {};
  const testUrl = process.env.TEST_DATABASE_URL ?? fromFile.TEST_DATABASE_URL;
  if (!testUrl || testUrl.trim() === '') {
    throw new Error('[tests] Thiếu TEST_DATABASE_URL (đặt trong .env). Không chạy test trên CSDL khác.');
  }
  const dbName = databaseNameOf(testUrl);
  if (!dbName.endsWith('_test')) {
    throw new Error(`[tests] TỪ CHỐI CHẠY: tên CSDL trong TEST_DATABASE_URL ("${dbName}") không kết thúc bằng "_test".`);
  }

  process.env.TEST_DATABASE_URL = testUrl;
  process.env.DATABASE_URL = testUrl;
  process.env.NODE_ENV = 'test';
  // `src/models/env.ts` có `import 'dotenv/config'`: trỏ dotenv vào tệp rỗng để các biến khác trong .env của
  // máy phát triển (COOKIE_SECURE, ngưỡng khóa, mật khẩu seed…) không ảnh hưởng kết quả test.
  process.env.DOTENV_CONFIG_PATH = path.join(PROJECT_ROOT, 'tests', 'setup', 'empty.env');
  process.env.DOTENV_CONFIG_QUIET = 'true';

  // Ngưỡng cố định để test tái lập được, không phụ thuộc .env của từng máy (không phải bí mật).
  process.env.APP_ORIGIN = 'http://localhost:5173';
  process.env.TRUST_PROXY = '0';
  process.env.SESSION_IDLE_MINUTES = '30';
  process.env.SESSION_ABSOLUTE_HOURS = '8';
  process.env.LOGIN_MAX_FAILURES = '5';
  process.env.LOGIN_LOCK_MINUTES = '15';
  process.env.LOG_LEVEL = 'silent';
  delete process.env.COOKIE_SECURE;
  // Không để biến seed (mật khẩu thật trong .env của máy phát triển) lọt vào tiến trình test.
  delete process.env.SEED_ADMIN_USERNAME;
  delete process.env.SEED_ADMIN_PASSWORD;
  delete process.env.SEED_DEMO_PASSWORD;
  process.env.SEED_DEMO_DATA = 'false';
  return testUrl;
}
