/**
 * globalSetup — chạy MỘT lần trước toàn bộ bộ test.
 * 1) Kiểm tra TEST_DATABASE_URL (tên CSDL phải kết thúc bằng `_test`).
 * 2) `prisma migrate deploy` lên CSDL kiểm thử (chỉ áp dụng migration còn thiếu — KHÔNG reset).
 *
 * Tuyệt đối không dùng `prisma migrate reset`; dữ liệu được làm sạch bằng TRUNCATE trong từng file test.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PROJECT_ROOT, databaseNameOf, prepareTestEnv } from './test-env';

export default function globalSetup(): void {
  const testUrl = prepareTestEnv();
  const prismaBin = path.join(PROJECT_ROOT, 'node_modules', '.bin', process.platform === 'win32' ? 'prisma.cmd' : 'prisma');
  try {
    execFileSync(prismaBin, ['migrate', 'deploy'], {
      cwd: PROJECT_ROOT,
      // prisma.config.ts đọc DATABASE_URL; dotenv không ghi đè biến đã có.
      env: { ...process.env, DATABASE_URL: testUrl },
      stdio: 'pipe',
      timeout: 120_000,
    });
  } catch (e) {
    const err = e as { stdout?: Buffer; stderr?: Buffer; message?: string };
    const out = `${err.stdout?.toString() ?? ''}\n${err.stderr?.toString() ?? ''}`.trim();
    // Không in chuỗi kết nối (có mật khẩu) ra log.
    throw new Error(`[tests] prisma migrate deploy thất bại trên CSDL "${databaseNameOf(testUrl)}":\n${out.replaceAll(testUrl, '<TEST_DATABASE_URL>')}`);
  }
}
