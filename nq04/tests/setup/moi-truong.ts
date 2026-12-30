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
  // Đợt 7 (ARCHITECTURE.md mục 22.2, 22.3, 22.10 điểm 8): máy người chạy có thể đang đặt các biến này trong .env.
  // Trống = mặc định của mã: chế độ Internet TẮT, cả hệ thống nhận 20 lượt tải tệp cùng lúc.
  'CHAY_TREN_INTERNET',
  'TEP_TAI_CUNG_LUC',
]) {
  process.env[ten] = '';
}
// Ba giới hạn số lần gọi của đợt 7 (mục 22.3 điểm 1, 2): bộ test gọi dồn dập từ một địa chỉ và một tài khoản, nên TẮT
// ở đây (giá trị 0; để trống thì mã dùng mặc định 3.000, 600, 100 và các test cũ nhận 429). Mỗi giới hạn có test riêng
// bật lại đúng ngưỡng, kể cả ngưỡng mặc định (tests/dot7-gioi-han.test.ts).
process.env.API_GIOI_HAN_IP = '0';
process.env.API_GIOI_HAN_TAI_KHOAN = '0';
process.env.LOGIN_SAI_GIOI_HAN_IP = '0';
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
