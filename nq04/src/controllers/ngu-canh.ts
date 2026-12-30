// Những thứ controller cần, do createApp truyền vào (để test thay CSDL và cấu hình).
import type { RequestHandler } from 'express';
import type { Env } from '@/models/env';
import type { CauHinhXacThuc } from '@/auth/context';
import type { PrismaClient } from '@/models/db';
import type { SaoLuuService } from '@/services/sao-luu-service';
import type { DichVu } from '@/services/tao-dich-vu';

export interface NguCanhUngDung {
  db: PrismaClient;
  dv: DichVu;
  env: CauHinhXacThuc & Pick<Env, 'API_GIOI_HAN_TAI_KHOAN'>;
  /** Một đối tượng cho cả tiến trình: giữ lượt đang chạy và lỗi gần nhất. */
  saoLuu: SaoLuuService;
  /** Chặn chung của mọi tuyến nhận tệp (mục 22.3). */
  chanTaiLen: RequestHandler;
}
