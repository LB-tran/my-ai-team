// npm run sao-luu (sao-luu.bat): chụp một bản ngay, chạy được cả khi máy chủ đang chạy (ARCHITECTURE.md mục 21.7).
import { isAppError } from '@/core/errors';
import { dongDb, layDb } from '@/models/db';
import type { PrismaClient } from '@/models/db';
import {
  CAU_PHUC_HOI_DO,
  THU_MUC_SAO_LUU_MAC_DINH,
  dangPhucHoiDo,
  quyDoiThuMucSaoLuu,
  thieuTepCsdl,
} from '@/models/duong-dan';
import { env } from '@/models/env';
import { cauHinhSaoLuuTu, taoSaoLuuService } from '@/services/sao-luu-service';
import { coTep, gioVn } from './sao-luu-chung';

// Phục hồi dở thì chưa có gì để chụp: chỉ cách gỡ như các lệnh khác.
if (dangPhucHoiDo(env.DATABASE_URL)) {
  console.error(CAU_PHUC_HOI_DO);
  process.exit(1);
}

try {
  // Mở CSDL chỉ để ghi nhật ký; không mở được thì vẫn chụp, dịch vụ tự báo lỗi nếu tệp hỏng.
  // Không mở khi chưa có tệp: mở sẽ tạo ra một CSDL rỗng.
  let db: PrismaClient | null = null;
  if (!thieuTepCsdl(env.DATABASE_URL)) db = await layDb().catch(() => null);
  console.log('Đang sao lưu. Kho tệp PDF lớn thì có thể mất vài phút ...');
  const kq = await taoSaoLuuService(cauHinhSaoLuuTu(env), { db }).chup({ lyDo: 'lenh' });
  console.log('');
  console.log('ĐÃ SAO LƯU XONG.');
  console.log(`  Thời điểm: ${gioVn(kq.ban.luc)}`);
  console.log(`  Tên bản: ${kq.ban.ten}`);
  console.log(`  Cỡ dữ liệu: ${coTep(kq.ban.kichThuoc)}`);
  console.log(`  Tệp PDF mới chép thêm: ${kq.soTepMoiChep}`);
  console.log(
    env.THU_MUC_SAO_LUU === quyDoiThuMucSaoLuu(THU_MUC_SAO_LUU_MAC_DINH)
      ? '  Nơi lưu: thư mục sao-luu trong thư mục phần mềm.'
      : '  Nơi lưu: thư mục đã đặt ở dòng THU_MUC_SAO_LUU trong tệp .env.',
  );
  if (kq.tepThieu.length > 0) {
    console.log(`CHÚ Ý: ${kq.tepThieu.length} tệp PDF không có bản sao đúng (số tệp: ${kq.tepThieu.slice(0, 20).map((t) => t.tepId).join(', ')}).`);
    console.log('Số liệu vẫn được sao lưu đủ. Báo người hỗ trợ để kiểm tra các tệp này.');
  }
  if (kq.tepKhoHong.length > 0) {
    console.log(`CHÚ Ý: ${kq.tepKhoHong.length} tệp PDF trong kho đang dùng bị hỏng, bản sao lưu vẫn còn bản tốt. Báo người hỗ trợ.`);
  }
  if (!kq.daGhiNhatKy) console.log('Không ghi được nhật ký cho lượt này. Bản sao lưu vẫn dùng được.');
} catch (e) {
  console.error(isAppError(e) ? `SAO LƯU KHÔNG THÀNH CÔNG. ${e.message}` : 'SAO LƯU KHÔNG THÀNH CÔNG. Chụp màn hình này và gửi người hỗ trợ.');
  process.exitCode = 1;
} finally {
  await dongDb().catch(() => undefined);
}
