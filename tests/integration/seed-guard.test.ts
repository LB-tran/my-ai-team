/**
 * QUYẾT ĐỊNH 13.18 (xử lý INFO-06) — `prisma/seed.ts` TỪ CHỐI nạp dữ liệu mẫu ở môi trường thật:
 * `SEED_DEMO_DATA=true` + `NODE_ENV=production` → thoát mã khác 0, KHÔNG ghi gì, trừ khi có thêm
 * `SEED_DEMO_ALLOW_PRODUCTION=true`. Tài khoản quản trị ban đầu không bị ảnh hưởng bởi quy tắc này.
 *
 * Chạy seed thật trong tiến trình con (`tsx prisma/seed.ts`) với môi trường TỐI THIỂU, tường minh:
 *  - DATABASE_URL = CSDL kiểm thử (đã kiểm tra hậu tố `_test`); KHÔNG nạp `.env` (DOTENV_CONFIG_PATH → tệp rỗng);
 *  - không dùng `prisma migrate reset`; dữ liệu được dọn bằng TRUNCATE của bộ test.
 * Không in chuỗi kết nối hay mật khẩu: chỉ khẳng định trên mã thoát, thông báo và số bản ghi.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { TEST_PASSWORD, prisma, resetDb } from '../helpers/db';
import { PROJECT_ROOT, databaseNameOf } from '../setup/test-env';

const TSX = path.join(PROJECT_ROOT, 'node_modules', '.bin', 'tsx');
const EMPTY_ENV = path.join(PROJECT_ROOT, 'tests', 'setup', 'empty.env');
const REFUSAL = 'Từ chối nạp dữ liệu mẫu (SEED_DEMO_DATA=true) khi NODE_ENV=production';

function runSeed(vars: Record<string, string>): { code: number | null; out: string; err: string } {
  const url = process.env.DATABASE_URL ?? '';
  // Chặn cuối: tiến trình con chỉ được trỏ vào CSDL kiểm thử.
  if (!databaseNameOf(url).endsWith('_test')) throw new Error('[seed-guard] TỪ CHỐI: DATABASE_URL không phải CSDL kiểm thử.');
  const r = spawnSync(TSX, ['prisma/seed.ts'], {
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
    timeout: 120_000,
    env: {
      PATH: process.env.PATH ?? '',
      HOME: process.env.HOME ?? '',
      DATABASE_URL: url,
      DOTENV_CONFIG_PATH: EMPTY_ENV,
      DOTENV_CONFIG_QUIET: 'true',
      LOG_LEVEL: 'silent',
      ...vars,
    },
  });
  return { code: r.status, out: r.stdout ?? '', err: r.stderr ?? '' };
}

const ADMIN = { SEED_ADMIN_USERNAME: 'quantri.seed', SEED_ADMIN_PASSWORD: TEST_PASSWORD };
const DEMO = { SEED_DEMO_DATA: 'true', SEED_DEMO_PASSWORD: TEST_PASSWORD };

async function counts() {
  const [users, units, unitTypes, fields, indicators, templates, periods, reports, audits] = await Promise.all([
    prisma.user.count(),
    prisma.unit.count(),
    prisma.unitType.count(),
    prisma.field.count(),
    prisma.indicator.count(),
    prisma.reportTemplate.count(),
    prisma.reportPeriod.count(),
    prisma.report.count(),
    prisma.auditLog.count(),
  ]);
  return { users, units, unitTypes, fields, indicators, templates, periods, reports, audits };
}
const EMPTY = { users: 0, units: 0, unitTypes: 0, fields: 0, indicators: 0, templates: 0, periods: 0, reports: 0, audits: 0 };

beforeEach(async () => {
  await resetDb();
});

describe('13.18 — seed từ chối dữ liệu mẫu khi NODE_ENV=production', () => {
  it.each([
    ['không đặt SEED_DEMO_ALLOW_PRODUCTION', {}],
    ['SEED_DEMO_ALLOW_PRODUCTION=false', { SEED_DEMO_ALLOW_PRODUCTION: 'false' }],
    ['SEED_DEMO_ALLOW_PRODUCTION=0', { SEED_DEMO_ALLOW_PRODUCTION: '0' }],
  ])(
    '%s → thoát mã khác 0 với thông báo từ chối; KHÔNG ghi gì (kể cả tài khoản quản trị)',
    async (_name, extra) => {
      const r = runSeed({ NODE_ENV: 'production', ...ADMIN, ...DEMO, ...extra });
      expect(r.code).not.toBe(0);
      expect(r.code).toBe(1);
      expect(r.err).toContain(REFUSAL);
      expect(r.err).toContain('SEED_DEMO_ALLOW_PRODUCTION=true');
      // Thông báo lỗi không in mật khẩu seed hay chuỗi kết nối.
      for (const text of [r.out, r.err]) {
        expect(text).not.toContain(TEST_PASSWORD);
        expect(text).not.toMatch(/postgres(ql)?:\/\//);
      }
      expect(await counts()).toEqual(EMPTY);
    },
    150_000,
  );

  it(
    'giá trị cờ không hợp lệ (vd "yes", "TRUE") → cấu hình bị từ chối, thoát mã khác 0, không ghi gì (không được hiểu ngầm là "cho phép")',
    async () => {
      for (const value of ['yes', 'TRUE', 'on', ' true']) {
        const r = runSeed({ NODE_ENV: 'production', ...ADMIN, ...DEMO, SEED_DEMO_ALLOW_PRODUCTION: value });
        expect(r.code, JSON.stringify(value)).not.toBe(0);
        expect(`${r.out}${r.err}`).not.toContain(TEST_PASSWORD);
      }
      expect(await counts()).toEqual(EMPTY);
    },
    150_000,
  );

  it(
    'production + SEED_DEMO_DATA tắt: tạo tài khoản quản trị ban đầu (buộc đổi mật khẩu), không có dữ liệu mẫu; chạy lại không tạo thêm',
    async () => {
      const r = runSeed({ NODE_ENV: 'production', ...ADMIN, SEED_DEMO_DATA: 'false' });
      expect(r.code).toBe(0);
      expect(r.err).not.toContain(REFUSAL);
      expect(`${r.out}${r.err}`).not.toContain(TEST_PASSWORD);
      const users = await prisma.user.findMany();
      expect(users).toHaveLength(1);
      expect(users[0]).toMatchObject({ username: 'quantri.seed', role: 'ADMIN', isActive: true, mustChangePassword: true, unitId: null });
      expect(users[0]!.passwordHash.startsWith('$argon2id$')).toBe(true);
      expect(users[0]!.passwordHash).not.toContain(TEST_PASSWORD);
      expect({ ...(await counts()), users: 0, audits: 0 }).toEqual(EMPTY);

      // Sau khi đã có quản trị viên: bật dữ liệu mẫu ở production (không có cờ) vẫn bị từ chối, CSDL giữ nguyên.
      const before = await counts();
      const again = runSeed({ NODE_ENV: 'production', ...ADMIN, ...DEMO });
      expect(again.code).toBe(1);
      expect(again.err).toContain(REFUSAL);
      expect(await counts()).toEqual(before);
      // Chạy lại seed quản trị: không tạo thêm tài khoản, không đổi mật khẩu.
      const rerun = runSeed({ NODE_ENV: 'production', SEED_ADMIN_USERNAME: 'quantri.khac', SEED_ADMIN_PASSWORD: TEST_PASSWORD, SEED_DEMO_DATA: 'false' });
      expect(rerun.code).toBe(0);
      const after = await prisma.user.findMany();
      expect(after).toHaveLength(1);
      expect(after[0]!.passwordHash).toBe(users[0]!.passwordHash);
    },
    200_000,
  );

  it(
    'production thiếu mật khẩu quản trị hoặc mật khẩu yếu → thoát mã khác 0, không tạo tài khoản, không in mật khẩu',
    async () => {
      const missing = runSeed({ NODE_ENV: 'production', SEED_DEMO_DATA: 'false' });
      expect(missing.code).toBe(1);
      const weak = runSeed({ NODE_ENV: 'production', SEED_ADMIN_USERNAME: 'quantri.seed', SEED_ADMIN_PASSWORD: 'matkhauyeu', SEED_DEMO_DATA: 'false' });
      expect(weak.code).toBe(1);
      expect(weak.err).toContain('SEED_ADMIN_PASSWORD không đạt chính sách mật khẩu');
      expect(`${weak.out}${weak.err}`).not.toContain('matkhauyeu');
      expect(await counts()).toEqual(EMPTY);
    },
    150_000,
  );

  it(
    'đối chứng: ngoài production (NODE_ENV=development), SEED_DEMO_DATA=true không bị quy tắc 13.18 chặn',
    async () => {
      const r = runSeed({ NODE_ENV: 'development', ...ADMIN, ...DEMO });
      expect(r.err).not.toContain(REFUSAL);
      expect(r.code).toBe(0);
      const c = await counts();
      expect(c.users).toBeGreaterThan(1);
      expect(c.units).toBeGreaterThan(0);
      expect(c.reports).toBeGreaterThan(0);
      // Mọi tài khoản mẫu đều buộc đổi mật khẩu hoặc dùng mật khẩu lấy từ biến môi trường — không có hash trống.
      const users = await prisma.user.findMany({ select: { passwordHash: true } });
      expect(users.every((u) => u.passwordHash.startsWith('$argon2id$'))).toBe(true);
    },
    300_000,
  );

  it(
    'production + SEED_DEMO_ALLOW_PRODUCTION=true (chủ động cho phép): dữ liệu mẫu được nạp',
    async () => {
      const r = runSeed({ NODE_ENV: 'production', ...ADMIN, ...DEMO, SEED_DEMO_ALLOW_PRODUCTION: 'true' });
      expect(r.err).not.toContain(REFUSAL);
      expect(r.code).toBe(0);
      const c = await counts();
      expect(c.units).toBeGreaterThan(0);
      expect(c.users).toBeGreaterThan(1);
    },
    300_000,
  );
});
