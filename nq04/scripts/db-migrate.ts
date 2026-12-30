// npm run db:migrate: prisma migrate deploy, báo lỗi bằng tiếng Việt (bước 3 của cai-dat.bat).
import { capNhatCsdl } from './cap-nhat-csdl';
import { chayLenh } from './chung';

let daDoi = false;
await chayLenh(
  async () => {
    console.log(daDoi ? 'Đã cập nhật cơ sở dữ liệu.' : 'Cơ sở dữ liệu đã đúng bản, không cần cập nhật.');
  },
  async () => {
    daDoi = await capNhatCsdl();
  },
);
