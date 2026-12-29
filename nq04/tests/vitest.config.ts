// Cấu hình Vitest của nq04. Chạy: `npm test` (đứng trong nq04/).
//
// - globalSetup: tạo MỘT CSDL khuôn từ migration (prisma migrate deploy) trong thư mục tạm của hệ điều hành.
// - setupFiles : chạy trước mỗi file test, TRƯỚC khi nạp bất kỳ mã ứng dụng nào: đặt biến môi trường.
// - Mỗi file test chép CSDL khuôn thành một CSDL riêng (tests/helpers/csdl.ts). Không dùng nq04/du-lieu.
// - Không để lại tệp nào trong kho: mọi thứ nằm trong thư mục tạm và bị xóa khi chạy xong.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export default defineConfig({
  root: goc,
  resolve: {
    alias: [
      { find: /^@app\//, replacement: `${path.join(goc, 'app')}/` },
      { find: /^@\//, replacement: `${path.join(goc, 'src')}/` },
    ],
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/setup/khuon-csdl.ts'],
    setupFiles: ['tests/setup/moi-truong.ts'],
    // Băm argon2 và SQLite đều nặng CPU: chạy lần lượt cho kết quả ổn định trên máy yếu.
    fileParallelism: false,
    maxWorkers: 1,
    isolate: true,
    testTimeout: 60_000,
    hookTimeout: 120_000,
    sequence: { shuffle: false, concurrent: false },
    restoreMocks: true,
    unstubEnvs: true,
  },
});
