/**
 * Cấu hình Vitest — chạy từ thư mục gốc: `npm test` (= vitest run --config tests/vitest.config.ts).
 *
 * - Mọi file test dùng CHUNG một CSDL kiểm thử (`TEST_DATABASE_URL`, tên phải kết thúc bằng `_test`)
 *   nên các file chạy TUẦN TỰ (`fileParallelism: false`, một worker).
 * - `globalSetup`  : chạy một lần — kiểm tra CSDL kiểm thử và `prisma migrate deploy`.
 * - `setupFiles`   : chạy trước MỖI file test, trước khi module ứng dụng nào được import —
 *                    gán DATABASE_URL = TEST_DATABASE_URL, NODE_ENV = test.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export default defineConfig({
  root,
  resolve: {
    alias: [
      { find: /^@app\//, replacement: `${path.join(root, 'app')}/` },
      { find: /^@\//, replacement: `${path.join(root, 'src')}/` },
    ],
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/setup/global-setup.ts'],
    setupFiles: ['tests/setup/env.ts'],
    fileParallelism: false,
    maxWorkers: 1,
    isolate: true,
    testTimeout: 30_000,
    hookTimeout: 60_000,
    // Thứ tự cố định để kết quả tái lập được.
    sequence: { shuffle: false, concurrent: false },
    restoreMocks: true,
    unstubEnvs: true,
  },
});
