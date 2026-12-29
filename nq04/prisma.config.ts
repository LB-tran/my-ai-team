import { defineConfig } from 'prisma/config';
import { chuanBiCsdl, CSDL_MAC_DINH, napTepEnv } from './src/models/duong-dan';

napTepEnv();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Cùng cách tính đường dẫn với lúc chạy ứng dụng (tính từ nq04/).
  datasource: { url: chuanBiCsdl(process.env.DATABASE_URL?.trim() || CSDL_MAC_DINH) },
});
