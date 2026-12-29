/* Mô-đun này phải được nhập ĐẦU TIÊN trong app/main.tsx: zod mặc định thử `new Function` khi tạo lược đồ,
   CSP `script-src 'self'` chặn và ghi vi phạm. Chỉ nhập `zod` ở đây. */
import { z } from 'zod';

z.config({ jitless: true });
