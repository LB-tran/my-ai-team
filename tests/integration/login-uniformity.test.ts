/**
 * NHÓM 2 — Chống dò tài khoản qua thời gian xử lý (ARCHITECTURE.md mục 8.4):
 * "phản hồi và thời gian xử lý đồng nhất dù tài khoản có tồn tại hay không (luôn chạy verify giả)".
 *
 * Đo thời gian thật dễ nhiễu, nên kiểm tra bằng cách ĐẾM số lần gọi argon2 verify: mọi nhánh thất bại
 * (không tồn tại / sai mật khẩu / bị khóa / bị vô hiệu) phải chạy đúng MỘT lần verify như nhánh thành công.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const argon = vi.hoisted(() => ({ verifyCalls: 0, hashCalls: 0 }));

vi.mock('@node-rs/argon2', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@node-rs/argon2')>();
  return {
    ...mod,
    verify: (...args: Parameters<typeof mod.verify>) => {
      argon.verifyCalls += 1;
      return mod.verify(...args);
    },
    hash: (...args: Parameters<typeof mod.hash>) => {
      argon.hashCalls += 1;
      return mod.hash(...args);
    },
  };
});

import { TEST_PASSWORD, makeUser, prisma, resetDb, seedWorld } from '../helpers/db';
import { login, makeApp } from '../helpers/http';

const app = makeApp();

beforeAll(async () => {
  await resetDb();
  await seedWorld();
  await makeUser('BNC_VIEWER', { username: 'bi.vohieu', isActive: false });
  const locked = await makeUser('BNC_VIEWER', { username: 'bi.khoa' });
  await prisma.user.update({ where: { id: locked.id }, data: { lockedUntil: new Date(Date.now() + 10 * 60_000) } });
  // Làm nóng hash giả (tạo một lần, lười) để không tính vào các phép đếm bên dưới.
  await login(app, 'khong.ton.tai', TEST_PASSWORD);
});

beforeEach(() => {
  argon.verifyCalls = 0;
  argon.hashCalls = 0;
});

describe('Đăng nhập: số lần verify argon2 đồng nhất ở mọi nhánh', () => {
  it('đối chứng: bộ đếm hoạt động — đăng nhập đúng gọi verify đúng 1 lần', async () => {
    const { res } = await login(app, 'quantri.test', TEST_PASSWORD);
    expect(res.status).toBe(200);
    expect(argon.verifyCalls).toBe(1);
  });

  it.each([
    ['tài khoản không tồn tại', 'khong.ton.tai.2', TEST_PASSWORD],
    ['sai mật khẩu', 'quantri.test', 'Sai-Mat-Khau#2026aB'],
    ['tài khoản đang khóa, mật khẩu đúng', 'bi.khoa', TEST_PASSWORD],
    ['tài khoản đang khóa, mật khẩu sai', 'bi.khoa', 'Sai-Mat-Khau#2026aB'],
    ['tài khoản bị vô hiệu, mật khẩu đúng', 'bi.vohieu', TEST_PASSWORD],
    ['tài khoản bị vô hiệu, mật khẩu sai', 'bi.vohieu', 'Sai-Mat-Khau#2026aB'],
  ])('%s → 401 và verify chạy đúng 1 lần, không băm mới', async (_l, username, password) => {
    const { res } = await login(app, username, password);
    expect(res.status).toBe(401);
    expect(argon.verifyCalls).toBe(1);
    expect(argon.hashCalls).toBe(0);
  });

  it('mật khẩu rất dài (256 ký tự, tối đa schema cho phép) không bỏ qua bước verify', async () => {
    const { res } = await login(app, 'quantri.test', `Aa1#${'x'.repeat(252)}`);
    expect(res.status).toBe(401);
    expect(argon.verifyCalls).toBe(1);
  });
});
