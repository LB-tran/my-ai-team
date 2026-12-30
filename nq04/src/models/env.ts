// Đọc và kiểm biến môi trường (ARCHITECTURE.md mục 10.1, 17.8). Chạy được khi không có .env.
import { z } from 'zod';
import { laNgay } from '../core/ngay';
import {
  chongKhoTep,
  CSDL_MAC_DINH,
  namTrongThuMucCam,
  namTrongThuMucCamSaoLuu,
  napTepEnv,
  quyDoiThuMucSaoLuu,
  quyDoiThuMucTep,
  quyDoiUrlCsdl,
  THU_MUC_SAO_LUU_MAC_DINH,
  THU_MUC_TEP_MAC_DINH,
} from './duong-dan';

napTepEnv();

const soNguyen = (macDinh: number, min: number, max: number) =>
  z.coerce
    .number({ error: `phải là số nguyên từ ${min} đến ${max}` })
    .int(`phải là số nguyên từ ${min} đến ${max}`)
    .min(min, `phải từ ${min} trở lên`)
    .max(max, `không được quá ${max}`)
    .default(macDinh);

const schema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'], { error: 'phải là development, test hoặc production' })
    .default('development'),
  HOST: z.string().default('0.0.0.0'),
  PORT: soNguyen(3004, 1, 65535),
  DATABASE_URL: z
    .string()
    .regex(/^file:.+/, 'phải có dạng file:<đường dẫn>')
    .default(CSDL_MAC_DINH)
    .transform(quyDoiUrlCsdl),
  // Danh sách Host được phép, cách nhau dấu phẩy. Mảng rỗng: không giới hạn.
  ALLOWED_HOSTS: z
    .string()
    .default('')
    .transform((v) =>
      v
        .split(',')
        .map((h) => h.trim().toLowerCase())
        .filter((h) => h !== ''),
    ),
  TRUST_PROXY: soNguyen(0, 0, 10),
  // 'auto': gắn Secure khi yêu cầu đi qua HTTPS.
  COOKIE_SECURE: z
    .enum(['auto', 'true', 'false'], { error: 'phải là auto, true hoặc false' })
    .default('auto')
    .transform((v): 'auto' | boolean => (v === 'auto' ? 'auto' : v === 'true')),
  SESSION_IDLE_MINUTES: soNguyen(30, 1, 1440),
  SESSION_ABSOLUTE_HOURS: soNguyen(12, 1, 168),
  LOGIN_MAX_FAILURES: soNguyen(5, 1, 100),
  LOGIN_LOCK_MINUTES: soNguyen(15, 1, 1440),
  LOGIN_RATE_LIMIT: soNguyen(300, 1, 100000),
  // Kho tệp PDF; env.THU_MUC_TEP luôn là đường dẫn tuyệt đối.
  THU_MUC_TEP: z
    .string()
    .default(THU_MUC_TEP_MAC_DINH)
    .transform(quyDoiThuMucTep)
    .refine(
      (v) => !namTrongThuMucCam(v),
      'không được nằm trong thư mục mã hoặc thư mục phục vụ tĩnh của phần mềm: trong thư mục cài đặt nq04 chỉ được dùng du-lieu/. Sửa dòng THU_MUC_TEP trong tệp .env thành ./du-lieu/tep, xóa dòng đó, hoặc trỏ ra một thư mục ngoài nq04.',
    ),
  TEP_MOI_DON_VI_MB: soNguyen(300, 1, 10000),
  TEP_TONG_GB: soNguyen(40, 1, 10000),
  // Sao lưu (mục 21.7); env.THU_MUC_SAO_LUU luôn là đường dẫn tuyệt đối.
  THU_MUC_SAO_LUU: z
    .string()
    .default(THU_MUC_SAO_LUU_MAC_DINH)
    .transform(quyDoiThuMucSaoLuu)
    .refine(
      (v) => !namTrongThuMucCamSaoLuu(v),
      'không được là thư mục cài đặt nq04, cũng không được nằm trong app, dist, docs, mocks, node_modules, prisma, public, scripts, src, tests của nó. Xóa dòng THU_MUC_SAO_LUU trong tệp .env để dùng ./sao-luu, hoặc trỏ ra một thư mục ngoài nq04.',
    ),
  // Giờ tự sao lưu mỗi ngày (0 đến 23); null: tắt. Để trống trong .env là tắt, không đặt thì 1 giờ sáng.
  SAO_LUU_TU_DONG_GIO: z.union([z.literal('').transform(() => null), soNguyen(1, 0, 23)]),
  SAO_LUU_GIU_SO_BAN: soNguyen(30, 1, 365),
  // Ngày giả lập cho bản thử (mục 18.3.7). Ở đây chỉ kiểm dạng.
  NGAY_GIA_LAP: z.string().refine(laNgay, 'phải là ngày có thật dạng yyyy-mm-dd').optional(),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'], { error: 'mức log không hợp lệ' })
    .default('info'),
}).superRefine((v, ctx) => {
  if (chongKhoTep(v.THU_MUC_SAO_LUU, v.THU_MUC_TEP)) {
    ctx.addIssue({
      code: 'custom',
      path: ['THU_MUC_SAO_LUU'],
      message: 'không được trùng, nằm trong hay chứa thư mục kho tệp (THU_MUC_TEP). Chọn một thư mục khác.',
    });
  }
});

// Biến để trống coi như không đặt.
const nguon = Object.fromEntries(
  Object.entries(process.env)
    .map(([k, v]) => [k, v?.trim()] as const)
    // Riêng giờ tự sao lưu: để trống nghĩa là tắt, khác với không đặt.
    .filter(([k, v]) => v !== undefined && (v !== '' || k === 'SAO_LUU_TU_DONG_GIO')),
);

const parsed = schema.safeParse(nguon);
if (!parsed.success) {
  // Chỉ in tên biến và lý do, không in giá trị.
  const loi = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  // Không ném lỗi: để Node không in vết lỗi cho người dùng (mục 18.14).
  console.error(`Cấu hình môi trường không hợp lệ:\n${loi}`);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
} as const;

export type Env = typeof env;
