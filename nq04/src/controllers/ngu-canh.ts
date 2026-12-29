// Những thứ controller cần, do createApp truyền vào (để test thay CSDL và cấu hình).
import type { CauHinhXacThuc } from '@/auth/context';
import type { PrismaClient } from '@/models/db';
import type { DichVu } from '@/services/tao-dich-vu';

export interface NguCanhUngDung {
  db: PrismaClient;
  dv: DichVu;
  env: CauHinhXacThuc;
}
