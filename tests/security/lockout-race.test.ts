/**
 * SEC-005 (phát hiện ở kiểm toán lần 2) — ngưỡng khóa tài khoản bị vượt bằng loạt yêu cầu SONG SONG (TOCTOU).
 * ĐÃ SỬA ở lần 3 theo quyết định 26 (ARCHITECTURE.md mục 13.B): `login` và `changePassword` GIỮ CHỖ lượt thử
 * bằng một lệnh ghi có điều kiện TRƯỚC khi xác minh mật khẩu (src/auth/auth-service.ts — `reserveAttempt`).
 * Các test dưới đây là test HỒI QUY (đã xanh); khẳng định giữ nguyên như khi còn đỏ, chỉ siết thêm thời điểm gửi
 * lần đoán đúng (xem `waitForBurstInFlight`). Test riêng cho thiết kế giữ chỗ nằm ở lockout-reservation.test.ts.
 *
 * Lỗi cũ (lần 2): cả `login` lẫn `changePassword` đều (1) đọc trạng thái khóa, (2) xác minh mật khẩu (chậm, argon2),
 * (3) rồi mới cộng bộ đếm / khóa. Mọi yêu cầu tới trong khoảng (1)→(3) của các yêu cầu khác đều thấy "chưa khóa":
 *  - `login`: lần đoán ĐÚNG nằm trong loạt vẫn tạo được phiên dù trước nó đã có nhiều hơn ngưỡng lần đoán sai;
 *  - `changePassword`: phản hồi của lần đoán đúng KHÁC phản hồi của lần đoán sai (lỗi ở `newPassword` hoặc thông
 *    báo "tạm khóa" thay vì "không đúng") → kẻ có phiên bị đánh cắp dò ra mật khẩu hiện tại.
 *
 * Cách làm cho test TẤT ĐỊNH và công bằng với mọi cách sửa hợp lý:
 *  - Mọi lần xác minh argon2 (đúng lẫn sai, như nhau) được làm chậm thêm một khoảng cố định để cửa sổ đua tranh
 *    đủ rộng trên mọi máy; không ưu tiên yêu cầu nào.
 *  - Lần đoán ĐÚNG chỉ được gửi SAU KHI đã có ≥ 10 lần xác minh bắt đầu, hoặc (với thiết kế không xác minh cho
 *    yêu cầu vượt ngưỡng) sau khi đủ LOGIN_MAX_FAILURES lần xác minh mật khẩu SAI trên hash thật đang chạy — tức nó
 *    chắc chắn không nằm trong 5 lần thử đầu tiên. Hệ thống đúng phải từ chối nó và không để lộ rằng nó đúng.
 *  - Kết quả đo ở thời gian thực (không làm chậm) được ghi trong AUDIT.md, mục SEC-005.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

const argon = vi.hoisted(() => ({ started: 0, startedReal: 0, targetHash: '', delayMs: 0 }));

vi.mock('@node-rs/argon2', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@node-rs/argon2')>();
  return {
    ...mod,
    verify: async (...args: Parameters<typeof mod.verify>) => {
      argon.started += 1;
      if (argon.targetHash !== '' && String(args[0]) === argon.targetHash) argon.startedReal += 1;
      if (argon.delayMs > 0) await new Promise((r) => setTimeout(r, argon.delayMs));
      return mod.verify(...args);
    },
  };
});

import type { Response } from 'supertest';
import { createApp } from '@/api/app';
import { env } from '@/models/env';
import { TEST_PASSWORD, TEST_PASSWORD_2, makeUser, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess } from '../helpers/db';
import { NO_STATIC, call, errorCode, login, makeApp } from '../helpers/http';

const app = makeApp();
const WRONG = 'Sai-Mat-Khau#2026aB';
const VERIFY_DELAY_MS = 300;
const BURST = 19; // số lần đoán sai gửi song song (cùng lần đoán đúng = 20, vừa bằng ngưỡng mặc định theo IP)

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Chờ tới khi điều kiện đúng hoặc hết thời gian (không ném lỗi: thiết kế tuần tự hóa có thể không đạt). */
async function waitFor(cond: () => boolean, timeoutMs: number): Promise<void> {
  const t0 = Date.now();
  while (!cond() && Date.now() - t0 < timeoutMs) await sleep(5);
}
const shape = (res: Response) => JSON.stringify({ status: res.status, body: res.body as unknown });
/**
 * Chờ tới khi loạt đoán sai chắc chắn đã chiếm hết các lượt đầu: ≥ 10 lần xác minh đã bắt đầu, HOẶC đủ
 * LOGIN_MAX_FAILURES lần xác minh trên hash thật của nạn nhân đang chạy (toàn là mật khẩu sai của loạt).
 */
async function waitForBurstInFlight(): Promise<void> {
  await waitFor(() => argon.started >= 10 || argon.startedReal >= env.LOGIN_MAX_FAILURES, 5000);
}

beforeAll(async () => {
  await resetDb();
  await seedWorld();
  // Làm nóng hash giả của nhánh "tài khoản không tồn tại".
  await login(app, 'khong.ton.tai', TEST_PASSWORD);
});

afterEach(() => {
  argon.delayMs = 0;
  argon.started = 0;
  argon.startedReal = 0;
  argon.targetHash = '';
});

describe('[SEC-005 — đã sửa, hồi quy 26] Ngưỡng khóa tài khoản phải đúng cả khi các yêu cầu tới SONG SONG', () => {
  it('đối chứng (tuần tự): sau 5 lần sai liên tiếp, lần thứ 6 với mật khẩu ĐÚNG bị từ chối', async () => {
    expect(env.LOGIN_MAX_FAILURES).toBe(5);
    const u = await makeUser('BNC_VIEWER');
    for (let i = 0; i < 5; i++) expect((await login(app, u.username, `${WRONG}${i}`)).res.status).toBe(401);
    const sixth = await login(app, u.username, TEST_PASSWORD);
    expect(sixth.res.status).toBe(401);
    expect(await prisma.session.count({ where: { userId: u.id } })).toBe(0);
  });

  it(
    'đăng nhập (ngưỡng theo IP mặc định): lần đoán ĐÚNG gửi sau khi ≥ 10 lần đoán sai đang được xử lý không được tạo phiên',
    async () => {
      // Ứng dụng với giới hạn tần suất MẶC ĐỊNH (20 lần không thành công / 15 phút / IP): cả loạt 20 yêu cầu
      // từ MỘT địa chỉ đều lọt qua bộ giới hạn theo IP → chỉ còn ngưỡng khóa theo tài khoản bảo vệ.
      const strict = createApp({ logging: false, staticDir: NO_STATIC });
      const u = await makeUser('BNC_VIEWER');
      argon.started = 0;
      argon.startedReal = 0;
      argon.targetHash = u.passwordHash;
      argon.delayMs = VERIFY_DELAY_MS;

      const wrong = Array.from({ length: BURST }, (_, i) => login(strict, u.username, `${WRONG}${i}`));
      await waitForBurstInFlight();
      // Lần đoán đúng được gửi khi loạt sai còn đang được xử lý (chưa yêu cầu nào trả lời).
      expect(argon.started).toBeGreaterThanOrEqual(env.LOGIN_MAX_FAILURES);
      const guess = await login(strict, u.username, TEST_PASSWORD);
      const others = await Promise.all(wrong);

      for (const o of others) expect(o.res.status).toBe(401);
      // Lần đoán đúng là lần thử thứ ≥ 11 trong cùng cửa sổ khóa → phải bị từ chối như mọi lần sai.
      expect(guess.res.status, 'lần đoán đúng thứ ≥ 11 trong loạt song song vẫn đăng nhập được').toBe(401);
      expect(errorCode(guess.res)).toBe('INVALID_CREDENTIALS');
      expect(guess.res.body).toEqual(others[0]!.res.body);
      expect(guess.sess).toBeNull();
      expect(await prisma.session.count({ where: { userId: u.id } }), 'đã có phiên được tạo cho kẻ tấn công').toBe(0);
      const row = await prisma.user.findUniqueOrThrow({ where: { id: u.id } });
      expect(row.lockedUntil).not.toBeNull();
      expect(row.lockedUntil!.getTime()).toBeGreaterThan(Date.now());
    },
    90_000,
  );

  const changePw = async (sess: Sess, currentPassword: string, newPassword: string): Promise<Response> => await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword, newPassword } });

  /** Phản hồi của lần đoán đúng không được tiết lộ rằng nó đúng. */
  function expectIndistinguishable(guess: Response, others: Response[]): void {
    const wrongShapes = new Set(others.map(shape));
    // Chấp nhận: giống hệt phản hồi của ít nhất một lần đoán sai trong loạt, HOẶC 401 do phiên đã bị thu hồi.
    const revealsNothing = wrongShapes.has(shape(guess)) || (guess.status === 401 && errorCode(guess) === 'UNAUTHENTICATED');
    expect(revealsNothing, `phản hồi của lần đoán đúng khác mọi lần đoán sai: ${guess.status} ${JSON.stringify(guess.body)}`).toBe(true);
  }

  it(
    'đổi mật khẩu (phiên bị đánh cắp), dò bằng mật khẩu mới KHÔNG đạt chính sách: lần đoán đúng thứ ≥ 11 không được lộ qua lỗi ở newPassword',
    async () => {
      const u = await makeUser('BNC_VIEWER');
      const stolen = await sessionFor(u);
      argon.started = 0;
      argon.startedReal = 0;
      argon.targetHash = u.passwordHash;
      argon.delayMs = VERIFY_DELAY_MS;

      // Kẻ tấn công dùng mật khẩu mới yếu để không làm đổi mật khẩu (tránh bị phát hiện), chỉ quan sát lỗi trả về.
      const wrong = Array.from({ length: BURST }, (_, i) => changePw(stolen, `${WRONG}${i}`, 'yeu'));
      await waitForBurstInFlight();
      expect(argon.startedReal).toBeGreaterThanOrEqual(env.LOGIN_MAX_FAILURES);
      const guess = await changePw(stolen, TEST_PASSWORD, 'yeu');
      const others = await Promise.all(wrong);

      expect(guess.status).not.toBe(204);
      const paths = ((guess.body as { error?: { details?: Array<{ path: string }> } }).error?.details ?? []).map((d) => d.path);
      expect(paths, 'lỗi ở newPassword chứng tỏ currentPassword đã được xác nhận là ĐÚNG').not.toContain('newPassword');
      expectIndistinguishable(guess, others);
      expect((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).passwordHash).toBe(u.passwordHash);
    },
    90_000,
  );

  it(
    'đổi mật khẩu (phiên bị đánh cắp), mật khẩu mới hợp lệ: lần đoán đúng thứ ≥ 11 không đổi được mật khẩu và không nhận phản hồi khác lần đoán sai',
    async () => {
      const u = await makeUser('BNC_VIEWER');
      const stolen = await sessionFor(u);
      argon.started = 0;
      argon.startedReal = 0;
      argon.targetHash = u.passwordHash;
      argon.delayMs = VERIFY_DELAY_MS;

      const wrong = Array.from({ length: BURST }, (_, i) => changePw(stolen, `${WRONG}${i}`, TEST_PASSWORD_2));
      await waitForBurstInFlight();
      expect(argon.startedReal).toBeGreaterThanOrEqual(env.LOGIN_MAX_FAILURES);
      const guess = await changePw(stolen, TEST_PASSWORD, TEST_PASSWORD_2);
      const others = await Promise.all(wrong);

      // Mật khẩu không bị đổi.
      expect(guess.status).not.toBe(204);
      expect((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).passwordHash).toBe(u.passwordHash);
      expect(await prisma.auditLog.count({ where: { action: 'auth.password.change', entityId: u.id } })).toBe(0);
      // Phản hồi của lần đoán đúng phải không phân biệt được với lần đoán sai (điểm còn hở ở lần 2).
      expectIndistinguishable(guess, others);
    },
    90_000,
  );
});
