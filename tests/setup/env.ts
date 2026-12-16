/**
 * setupFiles — chạy trước MỖI file test, trước khi bất kỳ module ứng dụng nào được import.
 * Gán DATABASE_URL = TEST_DATABASE_URL (đã kiểm tra hậu tố `_test`) và NODE_ENV = test.
 */
import { afterAll } from 'vitest';
import { prepareTestEnv } from './test-env';

prepareTestEnv();

afterAll(async () => {
  // Đóng kết nối CSDL của file test (mỗi file có đồ thị module riêng).
  const g = globalThis as unknown as { __bncPrisma?: { $disconnect: () => Promise<void> } };
  if (g.__bncPrisma) {
    await g.__bncPrisma.$disconnect();
    delete g.__bncPrisma;
  }
});
