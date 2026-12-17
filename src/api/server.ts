import { warmUpAuth } from '@/auth/auth-service';
import { purgeExpiredSessions } from '@/auth/session';
import { disconnectDb } from '@/models/db';
import { env } from '@/models/env';
import { createApp } from './app';
import { createLogger } from './middleware/logger';

const logger = createLogger();
if (env.APP_ORIGINS.length > 1) {
  logger.warn(
    { origins: env.APP_ORIGINS },
    'APP_ORIGIN có nhiều origin; chỉ nên dùng cho bản thử, triển khai thật dùng đúng một origin (quyết định 43)',
  );
}
const app = createApp({ logger });

await warmUpAuth();

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'API đang lắng nghe');
});

// Dọn phiên hết hạn định kỳ (mỗi giờ, và một lần ngay khi khởi động).
async function purge(): Promise<void> {
  try {
    const n = await purgeExpiredSessions();
    if (n > 0) logger.info({ purged: n }, 'Đã dọn phiên hết hạn');
  } catch (err) {
    logger.error({ err }, 'Lỗi khi dọn phiên hết hạn');
  }
}
void purge();
const purgeTimer = setInterval(() => void purge(), 60 * 60_000);
purgeTimer.unref();

let shuttingDown = false;
function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, 'Đang tắt máy chủ');
  clearInterval(purgeTimer);
  const force = setTimeout(() => process.exit(1), 10_000);
  force.unref();
  server.close(() => {
    disconnectDb()
      .catch((err: unknown) => logger.error({ err }, 'Lỗi khi đóng kết nối CSDL'))
      .finally(() => process.exit(0));
  });
  server.closeIdleConnections();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
