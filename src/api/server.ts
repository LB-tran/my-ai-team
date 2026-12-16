import { createApp } from '@/api/app';
import { disconnectDb } from '@/models/db';
import { env } from '@/models/env';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`API đang lắng nghe tại cổng ${env.PORT} (${env.NODE_ENV})`);
});

let shuttingDown = false;
function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Nhận ${signal}, đang tắt máy chủ...`);
  const force = setTimeout(() => process.exit(1), 10_000);
  force.unref();
  server.close(() => {
    disconnectDb()
      .catch((err: unknown) => console.error('Lỗi khi đóng kết nối CSDL', err))
      .finally(() => process.exit(0));
  });
  server.closeIdleConnections();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
