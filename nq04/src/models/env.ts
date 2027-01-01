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
  // Không đặt: 0.0.0.0, riêng chế độ Internet là 127.0.0.1 (mục 22.2).
  HOST: z.string().optional(),
  CHAY_TREN_INTERNET: z
    .enum(['0', '1'], { error: 'phải là 0 (tắt) hoặc 1 (bật)' })
    .default('0')
    .transform((v) => v === '1'),
  // Số yêu cầu tối đa mỗi 5 phút; 0 là tắt.
  API_GIOI_HAN_IP: soNguyen(3000, 0, 1_000_000),
  API_GIOI_HAN_TAI_KHOAN: soNguyen(600, 0, 1_000_000),
  // Số lần đăng nhập SAI tối đa mỗi 15 phút cho một địa chỉ mạng; 0 là tắt.
  LOGIN_SAI_GIOI_HAN_IP: soNguyen(100, 0, 100_000),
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
  // Số lượt tải tệp PDF cùng lúc của cả hệ thống (mỗi tài khoản vẫn chỉ một).
  TEP_TAI_CUNG_LUC: soNguyen(20, 1, 200),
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

const { CHAY_TREN_INTERNET: internet, HOST, COOKIE_SECURE } = parsed.data;

export const env = {
  ...parsed.data,
  HOST: HOST ?? (internet ? '127.0.0.1' : '0.0.0.0'),
  // Chế độ Internet: cookie luôn có Secure. Đặt 'false' thì giữ để máy chủ từ chối chạy.
  COOKIE_SECURE: internet && COOKIE_SECURE === 'auto' ? true : COOKIE_SECURE,
  isProduction: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
} as const;

export type Env = typeof env;

// Một nhãn của tên máy: chữ, số, gạch ngang; không mở đầu và không kết thúc bằng gạch ngang.
const NHAN = '[a-z0-9](?:[a-z0-9-]*[a-z0-9])?';
const DANG_MUC_HOST = new RegExp(`^${NHAN}(?:\\.${NHAN})*(?::([1-9][0-9]{0,4}))?$`);

/** Đúng dạng "tên" hoặc "tên:cổng", cổng từ 1 đến 65535 và không có số 0 đứng đầu. */
function dungDangMucHost(muc: string): boolean {
  const khop = DANG_MUC_HOST.exec(muc);
  return khop !== null && Number(khop[1] ?? 1) <= 65535;
}

/**
 * Những chỗ cấu hình chưa đủ an toàn để mở ra Internet (mục 22.2); rỗng khi được chạy hoặc chế độ Internet đang tắt.
 * Chỉ máy chủ gọi: các lệnh cài đặt, sao lưu, đặt lại mật khẩu vẫn chạy được khi cấu hình còn thiếu.
 */
export function loiCheDoInternet(
  c: Pick<Env, 'CHAY_TREN_INTERNET' | 'ALLOWED_HOSTS' | 'TRUST_PROXY' | 'COOKIE_SECURE' | 'HOST'>,
): string[] {
  if (!c.CHAY_TREN_INTERNET) return [];
  const loi: string[] = [];
  if (c.ALLOWED_HOSTS.length === 0) {
    loi.push('ALLOWED_HOSTS đang để trống. Ghi tên miền mà người dùng gõ, ví dụ ALLOWED_HOSTS=nq04.vi-du.vn');
  }
  // Mục ghi kèm http://, dấu / hay dấu * không bao giờ khớp tiêu đề Host: máy chủ sẽ từ chối chính tên đúng.
  for (const muc of c.ALLOWED_HOSTS) {
    if (!dungDangMucHost(muc)) {
      // Mục có thể chứa xuống dòng hay ký tự điều khiển: chỉ in ASCII in được để khung báo không vỡ.
      const inLai = muc.slice(0, 80).replace(/[^\x20-\x7e]/g, '?');
      loi.push(
        `ALLOWED_HOSTS có mục ghi sai dạng: "${inLai}". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn`,
      );
    } else if (muc.endsWith(':443')) {
      // Ở cổng mặc định, tiêu đề Host không mang cổng: mục "ten:443" sẽ từ chối chính tên đúng.
      loi.push(`ALLOWED_HOSTS có mục ghi kèm cổng 443: "${muc.slice(0, 80)}". Bỏ phần :443, chỉ ghi tên miền. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn`);
    }
  }
  if (c.TRUST_PROXY === 0) {
    loi.push(
      'TRUST_PROXY đang là 0. Ở chế độ Internet luôn có một lớp chuyển tiếp đứng trước: đặt TRUST_PROXY bằng số lớp đó (thường là 1). Nếu lớp đứng trước không chuyển địa chỉ mạng thật của người dùng thì vẫn đặt TRUST_PROXY=1 và đặt thêm API_GIOI_HAN_IP=0, LOGIN_SAI_GIOI_HAN_IP=0. Giới hạn số lần gọi đăng nhập theo địa chỉ mạng (LOGIN_RATE_LIMIT, mặc định 300 lần mỗi 15 phút) vẫn còn và không đặt về 0 được.',
    );
  }
  if (c.COOKIE_SECURE === false) loi.push('COOKIE_SECURE đang là false. Xóa dòng COOKIE_SECURE trong tệp .env.');
  if (c.HOST !== '127.0.0.1' && c.HOST !== '::1') {
    loi.push('HOST đang cho máy khác vào thẳng cổng của phần mềm. Xóa dòng HOST trong tệp .env, hoặc ghi HOST=127.0.0.1');
  }
  return loi;
}
