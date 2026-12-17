/**
 * QUYẾT ĐỊNH 28 (ARCHITECTURE.md mục 13.B — phần còn lại của INFO-09): khi `NODE_ENV=production`,
 * `src/models/env.ts` TỪ CHỐI khởi động nếu `DATABASE_URL` còn chứa giá trị giữ chỗ `DOI_MAT_KHAU`;
 * thông báo bằng tiếng Việt và KHÔNG in chuỗi kết nối.
 *
 * Hai lớp kiểm:
 *  - trong tiến trình: nạp lại module `@/models/env` với biến môi trường giả lập;
 *  - tiến trình con: chạy điểm vào thật của máy chủ (`src/api/server.ts`) và của seed (`prisma/seed.ts`) bằng tsx,
 *    với chuỗi kết nối GIẢ trỏ tới tên miền `.invalid` (không thể kết nối tới CSDL nào), môi trường tối thiểu.
 * Các chuỗi kết nối trong tệp này đều là giá trị giả dùng để dò rò rỉ, không phải bí mật.
 *
 * QUY ƯỚC (sửa ở lần 4): tệp này KHÔNG được chứa chuỗi kết nối viết liền mà phần mật khẩu là một giá trị cụ thể.
 * Mọi chuỗi kết nối giả phải được ghép lúc chạy từ các hằng có tên (phần mật khẩu trong mã nguồn luôn là một biểu
 * thức nội suy), để bộ rà tĩnh `static-analysis.test.ts` — vốn coi mọi chuỗi kết nối có mật khẩu không phải giá trị
 * giữ chỗ là rò rỉ — không phải nới mẫu vì dữ liệu test. Ở lần 3 tệp này từng có một chuỗi giả mang mật khẩu một ký
 * tự; nó làm đỏ bộ rà tĩnh ngay khi tệp được commit.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROJECT_ROOT } from '../setup/test-env';

const PLACEHOLDER = 'DOI_MAT_KHAU';
const MESSAGE = 'Cấu hình môi trường không hợp lệ: DATABASE_URL còn giá trị giữ chỗ DOI_MAT_KHAU. Hãy đặt mật khẩu CSDL thật trước khi chạy ở chế độ production.';
/** Các mảnh của chuỗi kết nối giả — không mảnh nào được xuất hiện trong thông báo hay đầu ra. */
const FAKE = { user: 'nguoidung_do_ro_ri', host: 'csdl-do-ro-ri.invalid', db: 'tencsdl_do_ro_ri' };
/** Mật khẩu giả cho chuỗi kết nối ghép lúc chạy (thuộc dạng `mat-khau-…` mà bộ rà tĩnh coi là giá trị giữ chỗ). */
const FAKE_PASSWORD = 'mat-khau-gia';
const fakeUrl = (password: string) => `postgresql://${FAKE.user}:${password}@${FAKE.host}:5432/${FAKE.db}?schema=public`;
/** Chuỗi kết nối giả với tên người dùng tùy chọn — dùng khi giá trị giữ chỗ nằm ngoài phần mật khẩu. */
const fakeUrlWithUser = (user: string, password: string) => `postgresql://${user}:${password}@${FAKE.host}:5432/${FAKE.db}`;
const LEAKS = ['postgresql://', FAKE.user, FAKE.host, FAKE.db, ':5432', 'schema=public', FAKE_PASSWORD];

async function loadEnv(vars: Record<string, string>): Promise<typeof import('@/models/env')> {
  for (const [k, v] of Object.entries(vars)) vi.stubEnv(k, v);
  vi.resetModules();
  return import('@/models/env');
}
async function loadError(vars: Record<string, string>): Promise<Error> {
  try {
    await loadEnv(vars);
  } catch (e) {
    return e as Error;
  }
  throw new Error('env.ts đã nạp thành công trong khi phải từ chối');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  // Môi trường của bộ test phải được trả lại nguyên vẹn sau mỗi ca.
  expect(process.env.NODE_ENV).toBe('test');
  expect(process.env.DATABASE_URL ?? '').not.toContain(FAKE.host);
});

describe('28 — env.ts từ chối cấu hình production còn giá trị giữ chỗ', () => {
  it.each([
    ['dạng của docker-compose (mật khẩu = DOI_MAT_KHAU)', fakeUrl(PLACEHOLDER)],
    ['dạng trong .env.example', `postgresql://bnc:${PLACEHOLDER}@localhost:5432/bnc`],
    ['giá trị giữ chỗ chỉ là một phần của mật khẩu', fakeUrl(`${PLACEHOLDER}_2026`)],
    ['giá trị giữ chỗ nằm ở vị trí khác trong chuỗi (tên người dùng), mật khẩu là giá trị khác', fakeUrlWithUser(PLACEHOLDER, FAKE_PASSWORD)],
  ])('NODE_ENV=production, %s → ném lỗi đúng thông báo, không in chuỗi kết nối', async (_name, url) => {
    const err = await loadError({ NODE_ENV: 'production', DATABASE_URL: url });
    expect(err.message).toBe(MESSAGE);
    for (const leak of LEAKS) expect(err.message).not.toContain(leak);
    expect(String(err.stack)).not.toContain(FAKE.host);
    // Thông báo bằng tiếng Việt, nêu đúng tên biến và giá trị giữ chỗ để người vận hành biết sửa gì.
    expect(err.message).toMatch(/DATABASE_URL/);
    expect(err.message).toMatch(/DOI_MAT_KHAU/);
  });

  it('NODE_ENV=production với chuỗi kết nối KHÔNG còn giá trị giữ chỗ → nạp bình thường (isProduction, COOKIE_SECURE mặc định bật)', async () => {
    const { env } = await loadEnv({ NODE_ENV: 'production', DATABASE_URL: fakeUrl('Mat-Khau-That#2026-kiem-thu') });
    expect(env.isProduction).toBe(true);
    expect(env.NODE_ENV).toBe('production');
    expect(env.COOKIE_SECURE).toBe(true);
  });

  it.each(['development', 'test'])('NODE_ENV=%s với giá trị giữ chỗ → KHÔNG từ chối (chỉ chặn ở production, đúng quyết định 28)', async (mode) => {
    const { env } = await loadEnv({ NODE_ENV: mode, DATABASE_URL: fakeUrl(PLACEHOLDER) });
    expect(env.isProduction).toBe(false);
    expect(env.DATABASE_URL).toContain(PLACEHOLDER);
  });

  it('không đặt NODE_ENV (mặc định development) với giá trị giữ chỗ → không từ chối; Compose luôn đặt NODE_ENV=production nên luồng triển khai vẫn bị chặn', async () => {
    vi.stubEnv('NODE_ENV', '');
    delete process.env.NODE_ENV;
    const { env } = await loadEnv({ DATABASE_URL: fakeUrl(PLACEHOLDER) });
    expect(env.NODE_ENV).toBe('development');
  });

  it('lỗi kiểm tra biến môi trường khác (trước bước 28) cũng không in giá trị của DATABASE_URL hay của biến sai', async () => {
    const err = await loadError({ NODE_ENV: 'production', DATABASE_URL: fakeUrl('BI_MAT_DO_RO_RI_9911'), LOGIN_MAX_FAILURES: 'khong-phai-so', APP_ORIGIN: 'khong-phai-url-7733' });
    expect(err.message).toMatch(/^Cấu hình môi trường không hợp lệ:/);
    expect(err.message).toContain('LOGIN_MAX_FAILURES');
    expect(err.message).toContain('APP_ORIGIN');
    for (const leak of [...LEAKS, 'BI_MAT_DO_RO_RI_9911', 'khong-phai-url-7733']) expect(err.message).not.toContain(leak);
  });

  it('thiếu DATABASE_URL ở production → lỗi "bắt buộc" của bước kiểm tra chung, không phải thông báo giữ chỗ', async () => {
    const err = await loadError({ NODE_ENV: 'production', DATABASE_URL: '' });
    expect(err.message).toContain('DATABASE_URL');
    expect(err.message).not.toBe(MESSAGE);
  });
});

describe('28 — điểm vào thật từ chối khởi động (tiến trình con, không kết nối CSDL nào)', () => {
  const TSX = path.join(PROJECT_ROOT, 'node_modules', '.bin', 'tsx');
  const EMPTY_ENV = path.join(PROJECT_ROOT, 'tests', 'setup', 'empty.env');

  function run(entry: string, vars: Record<string, string>): { code: number | null; signal: NodeJS.Signals | null; output: string } {
    const r = spawnSync(TSX, [entry], {
      cwd: PROJECT_ROOT,
      encoding: 'utf8',
      timeout: 45_000,
      env: {
        PATH: process.env.PATH ?? '',
        HOME: process.env.HOME ?? '',
        DOTENV_CONFIG_PATH: EMPTY_ENV,
        DOTENV_CONFIG_QUIET: 'true',
        PORT: '39471',
        ...vars,
      },
    });
    return { code: r.status, signal: r.signal, output: `${r.stdout ?? ''}\n${r.stderr ?? ''}` };
  }

  it.each([
    ['máy chủ ứng dụng (src/api/server.ts)', 'src/api/server.ts', {}],
    ['seed (prisma/seed.ts)', 'prisma/seed.ts', { SEED_ADMIN_USERNAME: 'quantri.seed', SEED_ADMIN_PASSWORD: 'Kiem-Thu#2026xY' }],
  ] as Array<[string, string, Record<string, string>]>)(
    '%s với NODE_ENV=production và DATABASE_URL còn DOI_MAT_KHAU → thoát mã khác 0, nêu lý do, không in chuỗi kết nối',
    (_name, entry, extra) => {
      const r = run(entry, { NODE_ENV: 'production', DATABASE_URL: fakeUrl(PLACEHOLDER), ...extra });
      // Thoát ngay (không bị giết vì quá thời gian = không có máy chủ nào được dựng lên rồi treo).
      expect(r.signal).toBeNull();
      expect(r.code).not.toBeNull();
      expect(r.code).not.toBe(0);
      expect(r.output).toContain('DATABASE_URL còn giá trị giữ chỗ DOI_MAT_KHAU');
      for (const leak of LEAKS) expect(r.output, `đầu ra chứa "${leak}"`).not.toContain(leak);
      expect(r.output).not.toContain('Kiem-Thu#2026xY');
      expect(r.output).not.toContain('API đang lắng nghe');
    },
    60_000,
  );
});
