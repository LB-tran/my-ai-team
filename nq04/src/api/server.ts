import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { dongDb, layDb } from '@/models/db';
import { CAU_PHUC_HOI_DO, THU_MUC_GOC, dangPhucHoiDo, thieuTepCsdl } from '@/models/duong-dan';
import { env, loiCheDoInternet } from '@/models/env';
import { CAU_CSDL_MOI_HON, migrationConThieu, migrationKhongBiet } from '@/models/migration';
import { ghiKhoaMayChu, goKhoaMayChu } from '@/services/khoa-may-chu';
import { cauHinhSaoLuuTu, taoSaoLuuService } from '@/services/sao-luu-service';
import { taoDichVu } from '@/services/tao-dich-vu';
import { createApp } from './app';
import { createLogger } from './middleware/logger';

const CAU_CHUA_CAP_NHAT =
  'Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';

const CAU_CHUA_CO_CSDL =
  'Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';

async function dungLai(cau: string): Promise<never> {
  console.error(cau);
  await dongDb();
  process.exit(1);
}

// Trước mọi thứ khác: cấu hình thiếu thì không mở gì ra Internet (mục 22.2).
const loiCauHinh = loiCheDoInternet(env);
if (loiCauHinh.length > 0) {
  await dungLai(
    [
      'Chưa mở được hệ thống ở chế độ Internet (CHAY_TREN_INTERNET=1) vì cấu hình chưa đủ:',
      ...loiCauHinh.map((l) => `  - ${l}`),
      'Sửa tệp .env rồi khởi động lại.',
    ].join('\n'),
  );
}
if (env.CHAY_TREN_INTERNET) console.log(`Chế độ Internet: bật. Tên miền cho phép: ${env.ALLOWED_HOSTS.join(', ')}.`);

const logger = createLogger(env.LOG_LEVEL);
// Kiểm trước khi mở: mở tệp chưa có sẽ tạo ra một CSDL rỗng (mục 17.11.20). DATABASE_URL ở đây luôn tuyệt đối.
if (dangPhucHoiDo(env.DATABASE_URL)) await dungLai(CAU_PHUC_HOI_DO);
if (thieuTepCsdl(env.DATABASE_URL)) await dungLai(CAU_CHUA_CO_CSDL);
const db = await layDb();
const dv = taoDichVu(db, env);

// Mã chạy trên CSDL khác bản sẽ lỗi giữa chừng hoặc ghi sai: dừng ngay, không tự migrate (mục 17.11.2, 17.11.20).
if ((await migrationKhongBiet(db)).length > 0) await dungLai(CAU_CSDL_MOI_HON);
if ((await migrationConThieu(db)).length > 0) await dungLai(CAU_CHUA_CAP_NHAT);
if (!(await dv.taiKhoan.daCoQuanTri())) {
  console.log('Chưa có tài khoản quantri. Chạy lệnh cài đặt: npm run cai-dat');
}

const cauHinhSaoLuu = cauHinhSaoLuuTu(env);
const saoLuu = taoSaoLuuService(cauHinhSaoLuu, { db, logger });
const app = createApp({ db, env, dichVu: dv, saoLuu, logger });

// Chiếm cổng TRƯỚC khi dọn tệp tạm: mở nhầm cửa sổ thứ hai thì dừng ở đây, không xóa tệp đang tải của máy chủ đang chạy.
// Yêu cầu tới trong lúc khởi động thì chờ.
let moCua!: () => void;
const sanSang = new Promise<void>((xong) => {
  moCua = xong;
});
const server = createServer((req, res) => void sanSang.then(() => app(req, res)));
// Đường truyền chậm ở xã vẫn tải được tệp 20 MB (mục 22.3).
// Dài hơn hạn 15 phút của một lượt tải (tep-service) để câu báo kịp gửi trước khi máy chủ cắt kết nối.
server.requestTimeout = 17 * 60_000;
server.once('error', (loi: NodeJS.ErrnoException) => {
  console.error(
    loi.code === 'EADDRINUSE'
      ? `Cổng ${env.PORT} đang được dùng. Có thể hệ thống đã chạy ở một cửa sổ khác.`
      : `Không mở được cổng ${env.PORT} (${loi.code ?? loi.message}).`,
  );
  process.exit(1);
});
await new Promise<void>((xong) => server.listen(env.PORT, env.HOST, xong));

// Tệp khóa để lệnh phục hồi biết máy chủ đang chạy. Ghi không được thì vẫn chạy: lệnh đó còn thử cổng.
process.on('exit', () => goKhoaMayChu(cauHinhSaoLuu.tepCsdl));
try {
  const { mayChuKhac } = await ghiKhoaMayChu(cauHinhSaoLuu.tepCsdl, { cong: env.PORT });
  if (mayChuKhac !== null) {
    const cau = `CHÚ Ý: một máy chủ khác (cổng ${mayChuKhac.cong}) đang dùng cùng cơ sở dữ liệu này. Chỉ nên mở một.`;
    logger.warn(cau);
    console.log(cau);
  }
} catch (err) {
  logger.error({ err }, 'Không ghi được tệp khóa máy chủ');
}

const kd = await dv.khoiDong();
if (kd.tep.soTepTamDaXoa > 0) logger.info({ soTep: kd.tep.soTepTamDaXoa }, 'Đã xóa tệp tạm còn sót');
if (kd.tep.tepMoCoi.length > 0) {
  logger.warn({ soTep: kd.tep.tepMoCoi.length, tep: kd.tep.tepMoCoi.slice(0, 20) }, 'Có tệp trong kho không còn dữ liệu đi kèm');
}
if (kd.canhBaoNgayGiaLap !== null) logger.warn(kd.canhBaoNgayGiaLap);
moCua();
const dungSaoLuu = saoLuu.batLich({ gio: env.SAO_LUU_TU_DONG_GIO });
inDiaChi();

function inDiaChi(): void {
  const moiGiaoDien = env.HOST === '0.0.0.0' || env.HOST === '::';
  const may = moiGiaoDien
    ? Object.values(networkInterfaces())
        .flatMap((ds) => ds ?? [])
        .filter((d) => d.family === 'IPv4' && !d.internal)
        .map((d) => d.address)
    : [];
  console.log('');
  if (env.CHAY_TREN_INTERNET) {
    // Chế độ Internet từ chối mọi Host ngoài danh sách: in địa chỉ trên máy này là chỉ vào chỗ không vào được.
    console.log('Hệ thống đã chạy ở chế độ Internet. Phần mềm chỉ nhận yêu cầu gửi tới địa chỉ sau, qua lớp HTTPS đứng trước:');
    for (const muc of env.ALLOWED_HOSTS) console.log(`  https://${muc}`);
    const nhanTrenMay = env.ALLOWED_HOSTS.some((muc) => muc === 'localhost' || muc === `localhost:${env.PORT}`);
    console.log(
      nhanTrenMay
        ? 'Mọi địa chỉ khác đều bị từ chối.'
        : `Mọi địa chỉ khác đều bị từ chối, kể cả http://localhost:${env.PORT} mở ngay trên máy này.`,
    );
  } else {
    console.log('Hệ thống đã chạy. Mở trình duyệt và vào địa chỉ:');
    console.log(`  Trên máy này:  http://${moiGiaoDien ? 'localhost' : env.HOST}:${env.PORT}`);
    for (const ip of may) console.log(`  Máy khác trong mạng nội bộ:  http://${ip}:${env.PORT}`);
  }
  if (!existsSync(path.join(THU_MUC_GOC, 'dist', 'client', 'index.html'))) {
    console.log('Chưa dựng giao diện, chỉ có API. Chạy: npm run build');
  }
  // Dòng log ở trên là JSON; người quản trị cần đọc được cảnh báo ngay trên màn hình.
  if (kd.canhBaoNgayGiaLap !== null) console.log(kd.canhBaoNgayGiaLap);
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
  // Dừng lịch sao lưu và lượt đang chụp ngay, không đợi các kết nối đóng hết.
  const daDungSaoLuu = dungSaoLuu().catch((err: unknown) => logger.error({ err }, 'Lỗi khi dừng sao lưu'));
  // Ngừng nhận kết nối mới; yêu cầu đang dở được chờ một lúc rồi mới cắt.
  server.close(() => {
    daDungSaoLuu
      .then(dongDb)
      .catch((err: unknown) => logger.error({ err }, 'Lỗi khi đóng cơ sở dữ liệu'))
      .finally(() => {
        goKhoaMayChu(cauHinhSaoLuu.tepCsdl);
        process.exit(0);
      });
  });
  server.closeIdleConnections();
  setTimeout(() => server.closeAllConnections(), CHO_KET_NOI_MS).unref();
}
// SIGHUP: đóng cửa sổ dòng lệnh. SIGBREAK: Ctrl+Break, chỉ Windows có (hệ khác đăng ký cũng không lỗi).
// Hai tín hiệu liên tiếp chỉ chạy một lần nhờ cờ dangTat.
for (const tinHieu of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK'] as const) process.on(tinHieu, tat);
