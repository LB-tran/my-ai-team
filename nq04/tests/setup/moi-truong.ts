// Chạy trước MỖI file test, trước khi nạp mã ứng dụng (src/models/env.ts đọc biến môi trường lúc import).
//
// Đặt mọi biến thành chuỗi rỗng: env.ts coi chuỗi rỗng là "không đặt" nên dùng GIÁ TRỊ MẶC ĐỊNH của mã
// (đúng thứ cần nghiệm thu: 5 lần, 15 phút, 30 phút), còn dotenv thì không ghi đè biến đã có, nên một tệp
// nq04/.env trên máy người chạy không làm lệch kết quả.
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { inject } from 'vitest';

for (const ten of [
  'HOST',
  'PORT',
  'ALLOWED_HOSTS',
  'TRUST_PROXY',
  'COOKIE_SECURE',
  'SESSION_IDLE_MINUTES',
  'SESSION_ABSOLUTE_HOURS',
  'LOGIN_MAX_FAILURES',
  'LOGIN_LOCK_MINUTES',
  'LOGIN_RATE_LIMIT',
  'TEP_MOI_DON_VI_MB',
  'TEP_TONG_GB',
  // Đợt 3 (ARCHITECTURE.md 18.3.7): máy dùng thử có dòng NGAY_GIA_LAP trong .env; test phải chạy theo giờ thật,
  // test nào thử ngày giả lập thì tự đặt biến này cho tiến trình con của nó.
  'NGAY_GIA_LAP',
]) {
  process.env[ten] = '';
}
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
// CSDL mặc định của module env: một tệp tạm riêng, KHÔNG BAO GIỜ là nq04/du-lieu/nq04.db.
process.env.DATABASE_URL = `file:${path.join(inject('thuMucTam'), `mac-dinh-${randomUUID()}.db`)}`;
// Kho tệp PDF (đợt 2, ARCHITECTURE.md mục 17.8): một thư mục tạm riêng cho mỗi file test, KHÔNG BAO GIỜ là nq04/du-lieu/tep.
// Tiến trình con của test (lệnh máy chủ, máy chủ thật) thừa hưởng biến này qua process.env.
process.env.THU_MUC_TEP = path.join(inject('thuMucTam'), `tep-${randomUUID()}`);
// Sao lưu (đợt 6, ARCHITECTURE.md mục 21.7, 21.13): một thư mục tạm riêng cho mỗi file test, KHÔNG BAO GIỜ là nq04/sao-luu.
// Lệnh cập nhật CSDL tự chụp bản "trước cập nhật" khi CSDL đã có dữ liệu: thiếu biến này thì mọi test gọi lệnh đó
// trên CSDL cũ (tiến trình con thừa hưởng process.env) sẽ ghi bản sao lưu vào kho mã (INFO-97 trong AUDIT.md).
process.env.THU_MUC_SAO_LUU = path.join(inject('thuMucTam'), `sao-luu-${randomUUID()}`);
// Lịch tự sao lưu: để trống là TẮT (khác các biến khác: trống không phải là "mặc định"). Test nào thử lịch thì tự đặt.
process.env.SAO_LUU_TU_DONG_GIO = '';
// Trống = dùng mặc định của mã (30 bản), như các biến ở vòng lặp trên.
process.env.SAO_LUU_GIU_SO_BAN = '';
