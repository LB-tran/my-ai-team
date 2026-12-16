/**
 * QUYẾT ĐỊNH 13.15 (xử lý SEC-003) — khóa tài khoản áp dụng cho cả endpoint đổi mật khẩu.
 *  - Đang khóa (`lockedUntil > now`): từ chối NGAY, không xác minh mật khẩu, không đổi bộ đếm.
 *  - Lần sai làm KÍCH HOẠT khóa: thu hồi MỌI phiên (kể cả phiên hiện tại); lần đó vẫn 400, request sau 401.
 *  - Thao tác thất bại không ghi nhật ký; không thêm mã hành động mới.
 *  - Chỉ hết thời gian khóa hoặc quản trị viên đặt lại mật khẩu mới mở khóa.
 *
 * Đếm số lần gọi argon2 để khẳng định "không xác minh mật khẩu khi đang khóa".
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

import { AUDIT_ACTIONS } from '@/core/domain';
import { TEST_PASSWORD, TEST_PASSWORD_2, makeUser, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, login, makeApp, setCookies } from '../helpers/http';

const app = makeApp();
let w: World;
let sAdmin: Sess;
const WRONG = 'Sai-Mat-Khau#2026aB';
const LOCKED_MESSAGE = 'Tài khoản đang tạm khóa do nhập sai mật khẩu nhiều lần. Vui lòng thử lại sau.';
const WRONG_MESSAGE = 'Mật khẩu hiện tại không đúng.';

type ErrBody = { error: { code: string; message: string; details?: Array<{ path: string; message: string }> } };
const changePw = (sess: Sess, currentPassword: string, newPassword = TEST_PASSWORD_2) => call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword, newPassword } });
const userRow = (id: string) => prisma.user.findUniqueOrThrow({ where: { id } });
const liveSessions = (userId: string) => prisma.session.count({ where: { userId, revokedAt: null } });

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);
});

beforeEach(() => {
  argon.verifyCalls = 0;
  argon.hashCalls = 0;
});

// ---------------------------------------------------------------------------------------------
describe('13.15 — đang khóa thì từ chối ngay, không xác minh mật khẩu', () => {
  it('khóa do đăng nhập sai: đổi mật khẩu với mật khẩu ĐÚNG → 400 tại currentPassword, 0 lần verify, CSDL và nhật ký không đổi', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    for (let i = 0; i < 5; i++) expect((await login(app, u.username, `${WRONG}${i}`)).res.status).toBe(401);
    const before = await userRow(u.id);
    expect(before.lockedUntil!.getTime()).toBeGreaterThan(Date.now());
    const auditsBefore = await prisma.auditLog.count();
    argon.verifyCalls = 0;
    argon.hashCalls = 0;

    const res = await changePw(sess, TEST_PASSWORD);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: LOCKED_MESSAGE, details: [{ path: 'currentPassword', message: LOCKED_MESSAGE }] } });
    expect(argon.verifyCalls).toBe(0);
    expect(argon.hashCalls).toBe(0);
    const after = await userRow(u.id);
    expect(after.passwordHash).toBe(before.passwordHash);
    expect(after.failedLoginCount).toBe(before.failedLoginCount);
    expect(after.lockedUntil).toEqual(before.lockedUntil);
    expect(after.passwordChangedAt).toEqual(before.passwordChangedAt);
    expect(await prisma.auditLog.count()).toBe(auditsBefore);
    // Khóa do ĐĂNG NHẬP sai không thu hồi phiên đang mở (chỉ lần sai ở đổi mật khẩu mới thu hồi).
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(200);
  });

  it('đang khóa: mật khẩu sai cũng bị từ chối y hệt (không phân biệt đúng/sai), không cộng bộ đếm, không kéo dài khóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    const lockedUntil = new Date(Date.now() + 10 * 60_000);
    await prisma.user.update({ where: { id: u.id }, data: { lockedUntil, failedLoginCount: 2 } });
    const right = await changePw(sess, TEST_PASSWORD);
    const wrong = await changePw(sess, WRONG);
    const weakNew = await changePw(sess, TEST_PASSWORD, 'yeu');
    for (const res of [right, wrong, weakNew]) {
      expect(res.status).toBe(400);
      expect(res.body).toEqual(right.body);
      expect((res.body as ErrBody).error.message).toBe(LOCKED_MESSAGE);
    }
    expect(argon.verifyCalls).toBe(0);
    const after = await userRow(u.id);
    expect(after.failedLoginCount).toBe(2);
    expect(after.lockedUntil).toEqual(lockedUntil);
    expect(after.passwordHash).toBe(u.passwordHash);
    expect(await liveSessions(u.id)).toBe(1);
  });

  it('hết thời gian khóa → đổi mật khẩu được; thành công xóa bộ đếm và mốc khóa, ghi đúng 1 nhật ký', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() - 1000), failedLoginCount: 3 } });
    const audits = await prisma.auditLog.count();
    const res = await changePw(sess, TEST_PASSWORD);
    expect(res.status).toBe(204);
    const after = await userRow(u.id);
    expect(after.passwordHash).not.toBe(u.passwordHash);
    expect(after.failedLoginCount).toBe(0);
    expect(after.lockedUntil).toBeNull();
    expect(await prisma.auditLog.count()).toBe(audits + 1);
    expect((await login(app, u.username, TEST_PASSWORD_2)).res.status).toBe(200);
  });

  it('tài khoản buộc đổi mật khẩu (mustChangePassword) đang khóa cũng bị từ chối, không bị lộ qua mã lỗi khác', async () => {
    const u = await makeUser('BNC_VIEWER', { mustChangePassword: true });
    const sess = await sessionFor(u);
    await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() + 60_000) } });
    const res = await changePw(sess, TEST_PASSWORD);
    expect(res.status).toBe(400);
    expect((res.body as ErrBody).error.message).toBe(LOCKED_MESSAGE);
    expect((await userRow(u.id)).mustChangePassword).toBe(true);
    expect(argon.verifyCalls).toBe(0);
  });
});

// ---------------------------------------------------------------------------------------------
describe('13.15 — lần sai kích hoạt khóa thu hồi MỌI phiên', () => {
  it('4 lần sai: mỗi lần 400 "không đúng", bộ đếm tăng dần, phiên còn nguyên; lần 5: vẫn 400, khóa, thu hồi mọi phiên; request sau 401 và cookie bị xóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    const other = await sessionFor(u); // phiên thứ hai của cùng người dùng (thiết bị khác)
    const bystander = await sessionFor(w.viewer); // người dùng khác
    const audits = await prisma.auditLog.count();

    for (let i = 1; i <= 4; i++) {
      const res = await changePw(sess, `${WRONG}${i}`);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: WRONG_MESSAGE, details: [{ path: 'currentPassword', message: WRONG_MESSAGE }] } });
      const row = await userRow(u.id);
      expect(row.failedLoginCount).toBe(i);
      expect(row.lockedUntil).toBeNull();
      expect(await liveSessions(u.id)).toBe(2);
    }
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(200);

    const fifth = await changePw(sess, `${WRONG}5`);
    expect(fifth.status).toBe(400);
    expect((fifth.body as ErrBody).error.message).toBe(WRONG_MESSAGE);
    const locked = await userRow(u.id);
    expect(locked.lockedUntil!.getTime()).toBeGreaterThan(Date.now() + 14 * 60_000);
    expect(locked.lockedUntil!.getTime()).toBeLessThanOrEqual(Date.now() + 15 * 60_000 + 1000);
    expect(locked.failedLoginCount).toBe(0);
    expect(locked.passwordHash).toBe(u.passwordHash);
    expect(locked.isActive).toBe(true);
    expect(await liveSessions(u.id)).toBe(0);

    // Phiên hiện tại và phiên ở thiết bị khác đều mất hiệu lực; cookie bị xóa.
    for (const s of [sess, other]) {
      const me = await call(app, 'GET', '/api/auth/me', { sess: s });
      expect(me.status).toBe(401);
      expect(errorCode(me)).toBe('UNAUTHENTICATED');
      expect(setCookies(me).some((c) => c.startsWith('bnc_sid=;'))).toBe(true);
    }
    // Lần thử thứ 6 (đoán đúng) bằng phiên đã bị thu hồi: 401, mật khẩu không đổi.
    const sixth = await changePw(sess, TEST_PASSWORD);
    expect(sixth.status).toBe(401);
    expect((await userRow(u.id)).passwordHash).toBe(u.passwordHash);
    // Người dùng khác không bị ảnh hưởng.
    expect((await call(app, 'GET', '/api/auth/me', { sess: bystander })).status).toBe(200);
    // Toàn bộ chuỗi thất bại không ghi bản ghi nhật ký nào.
    expect(await prisma.auditLog.count()).toBe(audits);
    // Tài khoản đang khóa: đăng nhập bằng mật khẩu đúng cũng bị từ chối.
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(401);
  });

  it('bộ đếm dùng chung với đăng nhập: 3 lần đăng nhập sai + 2 lần sai ở đổi mật khẩu → khóa và thu hồi phiên', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    for (let i = 0; i < 3; i++) expect((await login(app, u.username, `${WRONG}${i}`)).res.status).toBe(401);
    expect((await changePw(sess, `${WRONG}a`)).status).toBe(400);
    expect((await userRow(u.id)).failedLoginCount).toBe(4);
    expect(await liveSessions(u.id)).toBe(1);
    expect((await changePw(sess, `${WRONG}b`)).status).toBe(400);
    expect((await userRow(u.id)).lockedUntil).not.toBeNull();
    expect(await liveSessions(u.id)).toBe(0);
  });

  it('đổi mật khẩu thành công trước ngưỡng đặt lại bộ đếm: 4 sai + 1 đúng + 4 sai → chưa khóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    for (let i = 0; i < 4; i++) expect((await changePw(sess, `${WRONG}${i}`)).status).toBe(400);
    expect((await changePw(sess, TEST_PASSWORD)).status).toBe(204);
    expect((await userRow(u.id)).failedLoginCount).toBe(0);
    for (let i = 0; i < 4; i++) expect((await changePw(sess, `${WRONG}${i}`, 'Mat-Khau#2028qQ7')).status).toBe(400);
    const row = await userRow(u.id);
    expect(row.failedLoginCount).toBe(4);
    expect(row.lockedUntil).toBeNull();
    expect((await call(app, 'GET', '/api/auth/me', { sess })).status).toBe(200);
  });

  it('mật khẩu mới không đạt chính sách (mật khẩu hiện tại đúng) KHÔNG tính là lần sai', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    for (let i = 0; i < 7; i++) {
      const res = await changePw(sess, TEST_PASSWORD, 'yeu');
      expect(res.status).toBe(400);
      expect((res.body as ErrBody).error.details!.every((d) => d.path === 'newPassword')).toBe(true);
    }
    const row = await userRow(u.id);
    expect(row.failedLoginCount).toBe(0);
    expect(row.lockedUntil).toBeNull();
    expect(await liveSessions(u.id)).toBe(1);
  });

  it('quản trị viên đặt lại mật khẩu → mở khóa: đăng nhập bằng mật khẩu tạm và đổi mật khẩu được', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    for (let i = 0; i < 5; i++) await changePw(sess, `${WRONG}${i}`);
    expect((await userRow(u.id)).lockedUntil).not.toBeNull();
    const reset = await call(app, 'POST', `/api/users/${u.id}/reset-password`, { sess: sAdmin, body: {} });
    expect(reset.status).toBe(200);
    const temp = (reset.body as { data: { temporaryPassword: string } }).data.temporaryPassword;
    const row = await userRow(u.id);
    expect(row.lockedUntil).toBeNull();
    expect(row.failedLoginCount).toBe(0);
    const { res, sess: fresh } = await login(app, u.username, temp);
    expect(res.status).toBe(200);
    expect((await call(app, 'POST', '/api/auth/change-password', { sess: fresh, body: { currentPassword: temp, newPassword: TEST_PASSWORD_2 } })).status).toBe(204);
  });

  it('quản trị viên mở khóa (POST /users/:id/unlock) → người dùng đăng nhập lại và đổi mật khẩu được; phiên đã thu hồi KHÔNG sống lại', async () => {
    const u = await makeUser('BNC_VIEWER');
    const stolen = await sessionFor(u);
    for (let i = 0; i < 5; i++) await changePw(stolen, `${WRONG}${i}`);
    expect((await userRow(u.id)).lockedUntil).not.toBeNull();
    const unlock = await call(app, 'POST', `/api/users/${u.id}/unlock`, { sess: sAdmin, body: {} });
    expect(unlock.status).toBe(200);
    expect((await userRow(u.id)).lockedUntil).toBeNull();
    // Phiên bị đánh cắp đã bị thu hồi khi khóa: mở khóa không khôi phục nó.
    expect((await call(app, 'GET', '/api/auth/me', { sess: stolen })).status).toBe(401);
    expect((await changePw(stolen, TEST_PASSWORD)).status).toBe(401);
    const { res, sess } = await login(app, u.username, TEST_PASSWORD);
    expect(res.status).toBe(200);
    expect((await changePw(sess!, TEST_PASSWORD)).status).toBe(204);
  });

  it('người dùng khác (kể cả quản trị viên) không bị ảnh hưởng khi một tài khoản bị khóa qua đổi mật khẩu; không có cách tự mở khóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    for (let i = 0; i < 5; i++) await changePw(sess, `${WRONG}${i}`);
    // Tự mở khóa bằng phiên mới (giả sử kẻ tấn công còn một phiên khác): không có quyền quản trị → 403.
    const other = await sessionFor(u);
    const self = await call(app, 'POST', `/api/users/${u.id}/unlock`, { sess: other, body: {} });
    expect(self.status).toBe(403);
    expect((await userRow(u.id)).lockedUntil).not.toBeNull();
    expect((await call(app, 'GET', '/api/auth/me', { sess: sAdmin })).status).toBe(200);
    expect((await userRow(w.admin.id)).lockedUntil).toBeNull();
  });

  it('danh sách mã hành động nhật ký không có mã mới cho việc khóa/từ chối ở đổi mật khẩu', () => {
    expect(AUDIT_ACTIONS.filter((a) => a.startsWith('auth.'))).toEqual(['auth.login.success', 'auth.login.failure', 'auth.logout', 'auth.password.change']);
  });
});

// ---------------------------------------------------------------------------------------------
describe('13.15 — bước ghi cuối là compare-and-set (đua tranh)', () => {
  it('4 yêu cầu sai + 1 yêu cầu đúng đồng thời trên bộ đếm đang ở 1: không bao giờ vừa khóa vừa đổi được mật khẩu', async () => {
    for (let round = 0; round < 3; round++) {
      const u = await makeUser('BNC_VIEWER');
      const sess = await sessionFor(u);
      expect((await changePw(sess, `${WRONG}x`)).status).toBe(400); // bộ đếm = 1
      const results = await Promise.all([changePw(sess, `${WRONG}1`), changePw(sess, `${WRONG}2`), changePw(sess, `${WRONG}3`), changePw(sess, `${WRONG}4`), changePw(sess, TEST_PASSWORD)]);
      const row = await userRow(u.id);
      const changed = row.passwordHash !== u.passwordHash;
      const lockedNow = !!row.lockedUntil && row.lockedUntil.getTime() > Date.now();
      // Bất biến: không thể đồng thời "đổi được mật khẩu" và "đang khóa do các lần sai trong cùng loạt".
      expect(changed && lockedNow).toBe(false);
      if (changed) {
        expect(results[4]!.status).toBe(204);
        expect(await prisma.auditLog.count({ where: { action: 'auth.password.change', entityId: u.id } })).toBe(1);
      } else {
        expect(results[4]!.status).not.toBe(204);
        expect(lockedNow).toBe(true);
        expect(await liveSessions(u.id)).toBe(0);
        expect(await prisma.auditLog.count({ where: { action: 'auth.password.change', entityId: u.id } })).toBe(0);
      }
    }
  });

  it('hai yêu cầu ĐÚNG đồng thời với hai mật khẩu mới khác nhau: đúng một mật khẩu thắng, dữ liệu nhất quán', async () => {
    const u = await makeUser('BNC_VIEWER');
    const sess = await sessionFor(u);
    const [a, b] = await Promise.all([changePw(sess, TEST_PASSWORD, 'Mat-Khau#2028aA1'), changePw(sess, TEST_PASSWORD, 'Mat-Khau#2028bB2')]);
    expect([a.status, b.status].filter((s) => s === 204).length).toBeGreaterThanOrEqual(1);
    const okA = (await login(app, u.username, 'Mat-Khau#2028aA1')).res.status === 200;
    const okB = (await login(app, u.username, 'Mat-Khau#2028bB2')).res.status === 200;
    expect([okA, okB].filter(Boolean)).toHaveLength(1);
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(401);
  });
});
