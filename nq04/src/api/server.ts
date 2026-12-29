import { existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { dongDb, layDb } from '@/models/db';
import { THU_MUC_GOC } from '@/models/duong-dan';
import { env } from '@/models/env';
import { taoDichVu } from '@/services/tao-dich-vu';
import { createApp } from './app';
import { createLogger } from './middleware/logger';

const logger = createLogger(env.LOG_LEVEL);
const db = await layDb();
const dv = taoDichVu(db, env);

try {
  if (!(await dv.taiKhoan.daCoQuanTri())) {
    console.log('Chưa có tài khoản quantri. Chạy lệnh cài đặt: npm run cai-dat');
  }
} catch (e) {
  if ((e as { code?: unknown }).code !== 'P2021') throw e;
  console.error('Cơ sở dữ liệu chưa được cài đặt. Chạy lệnh: npm run cai-dat');
  process.exit(1);
}
await dv.xacThuc.khoiDong();

const app = createApp({ db, env, dichVu: dv, logger });

const server = app.listen(env.PORT, env.HOST, (loi?: Error) => {
  if (loi) {
    const ma = (loi as NodeJS.ErrnoException).code;
    console.error(
      ma === 'EADDRINUSE'
        ? `Cổng ${env.PORT} đang được dùng. Có thể hệ thống đã chạy ở một cửa sổ khác.`
        : `Không mở được cổng ${env.PORT} (${ma ?? loi.message}).`,
    );
    process.exit(1);
  }
  inDiaChi();
});

function inDiaChi(): void {
  const moiGiaoDien = env.HOST === '0.0.0.0' || env.HOST === '::';
  const may = moiGiaoDien
    ? Object.values(networkInterfaces())
        .flatMap((ds) => ds ?? [])
        .filter((d) => d.family === 'IPv4' && !d.internal)
        .map((d) => d.address)
    : [];
  console.log('');
  console.log('Hệ thống đã chạy. Mở trình duyệt và vào địa chỉ:');
  console.log(`  Trên máy này:  http://${moiGiaoDien ? 'localhost' : env.HOST}:${env.PORT}`);
  for (const ip of may) console.log(`  Máy khác trong mạng nội bộ:  http://${ip}:${env.PORT}`);
  if (!existsSync(path.join(THU_MUC_GOC, 'dist', 'client', 'index.html'))) {
    console.log('Chưa dựng giao diện, chỉ có API. Chạy: npm run build');
  }
  console.log('Đóng cửa sổ này hoặc bấm Ctrl+C để tắt hệ thống.');
  console.log('');
}

// Tắt chủ động không phải lỗi: luôn thoát mã 0 để chay.bat không báo lỗi khởi động.
// Đóng cửa sổ trên Windows: hệ điều hành kết thúc hẳn sau khoảng 10 giây, nên tổng thời gian tắt phải ngắn hơn.
const CHO_KET_NOI_MS = 3_000;
const CHO_TOI_DA_MS = 6_000;
// Cửa sổ đã đóng thì việc ghi ra màn hình có thể lỗi: bỏ qua để vẫn đóng được CSDL.
process.stdout.on('error', () => {});
process.stderr.on('error', () => {});

let dangTat = false;
function tat(): void {
  if (dangTat) return;
  dangTat = true;
  console.log('Đang tắt hệ thống...');
  // Chốt chặn cuối nếu việc đóng bị treo.
  setTimeout(() => process.exit(0), CHO_TOI_DA_MS).unref();
  // Ngừng nhận kết nối mới; yêu cầu đang dở được chờ một lúc rồi mới cắt.
  server.close(() => {
    dongDb()
      .catch((err: unknown) => logger.error({ err }, 'Lỗi khi đóng cơ sở dữ liệu'))
      .finally(() => process.exit(0));
  });
  server.closeIdleConnections();
  setTimeout(() => server.closeAllConnections(), CHO_KET_NOI_MS).unref();
}
// SIGHUP: đóng cửa sổ dòng lệnh. SIGBREAK: Ctrl+Break, chỉ Windows có (hệ khác đăng ký cũng không lỗi).
// Hai tín hiệu liên tiếp chỉ chạy một lần nhờ cờ dangTat.
for (const tinHieu of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK'] as const) process.on(tinHieu, tat);
