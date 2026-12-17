/**
 * QUYẾT ĐỊNH 13.16 (xử lý INFO-07) — đơn vị ngừng hoạt động (`Unit.isActive = false`):
 *  - tài khoản UNIT_USER của đơn vị KHÔNG đăng nhập được: cùng 401 INVALID_CREDENTIALS như mọi nhánh thất bại,
 *    vẫn đúng MỘT lần xác minh mật khẩu; lý do thật `UNIT_INACTIVE` chỉ nằm ở nhật ký;
 *  - phiên đang mở mất hiệu lực ở request kế tiếp (bị thu hồi);
 *  - dữ liệu tài khoản không bị sửa → kích hoạt lại đơn vị thì dùng lại được;
 *  - báo cáo đã có giữ nguyên; tài khoản của Ban (không gắn đơn vị) và đơn vị khác không bị ảnh hưởng.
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

import { TEST_PASSWORD, actorOf, driveReport, makePeriod, makeUnit, makeUser, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, login, makeApp, sessionSetCookie, setCookies } from '../helpers/http';

const app = makeApp();
let w: World;
let sAdmin: Sess;
let sOfficer: Sess;
let periodId: string;
const WRONG = 'Sai-Mat-Khau#2026aB';

const setUnitActive = (unitId: string, isActive: boolean) => call(app, 'PATCH', `/api/units/${unitId}`, { sess: sAdmin, body: { isActive } });
const lastAudit = async () => prisma.auditLog.findFirstOrThrow({ orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });

/** Tạo một đơn vị riêng + một cán bộ của đơn vị đó (để mỗi test tự bật/tắt mà không ảnh hưởng test khác). */
async function unitWithUser(over: { mustChangePassword?: boolean } = {}) {
  const unit = await makeUnit(w.k1.id);
  const user = await makeUser('UNIT_USER', { unitId: unit.id, mustChangePassword: over.mustChangePassword ?? false });
  return { unit, user };
}

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);
  sOfficer = await sessionFor(w.officer);
  const p = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 4 });
  periodId = p.id;
  await driveReport((await reportOf(p.id, w.unitC.id)).id, { [w.indReq.id]: 9 }, 'APPROVED', { unit: actorOf(w.userC), reviewer: actorOf(w.officer) });
  // Làm nóng hash giả (tạo một lần, lười) để không tính vào các phép đếm bên dưới.
  await login(app, 'khong.ton.tai', TEST_PASSWORD);
});

beforeEach(() => {
  argon.verifyCalls = 0;
  argon.hashCalls = 0;
});

// ---------------------------------------------------------------------------------------------
describe('13.16 — đăng nhập của tài khoản thuộc đơn vị ngừng hoạt động', () => {
  it('mật khẩu ĐÚNG → 401 INVALID_CREDENTIALS giống hệt các nhánh thất bại khác; đúng 1 lần verify; không tạo phiên', async () => {
    const { unit, user } = await unitWithUser();
    expect((await setUnitActive(unit.id, false)).status).toBe(200);
    // Các phản hồi đối chứng: sai mật khẩu ở tài khoản thường, tài khoản không tồn tại, tài khoản bị vô hiệu.
    const disabled = await makeUser('BNC_VIEWER', { isActive: false });
    const refBad = await login(app, w.viewer.username, WRONG);
    const refUnknown = await login(app, 'khong.ton.tai.2', TEST_PASSWORD);
    const refDisabled = await login(app, disabled.username, TEST_PASSWORD);
    await prisma.user.update({ where: { id: w.viewer.id }, data: { failedLoginCount: 0, lockedUntil: null } });
    const sessionsBefore = await prisma.session.count();
    argon.verifyCalls = 0;
    argon.hashCalls = 0;

    const { res, sess } = await login(app, user.username, TEST_PASSWORD);
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('INVALID_CREDENTIALS');
    expect(sess).toBeNull();
    expect(sessionSetCookie(res)).toBeUndefined();
    expect(argon.verifyCalls).toBe(1);
    expect(argon.hashCalls).toBe(0);
    for (const ref of [refBad, refUnknown, refDisabled]) {
      expect(ref.res.status).toBe(401);
      expect(res.body).toEqual(ref.res.body);
    }
    // Cùng tập header phản hồi (không có header riêng làm lộ nhánh), bỏ các header thay đổi theo từng request.
    const names = (r: typeof res) => Object.keys(r.headers).filter((h) => !['date', 'etag', 'content-length', 'ratelimit', 'ratelimit-policy'].includes(h)).sort();
    expect(names(res)).toEqual(names(refBad.res));
    expect(res.text).not.toMatch(/UNIT_INACTIVE|NO_UNIT|đơn vị|ngừng hoạt động/i);
    expect(await prisma.session.count()).toBe(sessionsBefore);
  });

  it('lý do thật UNIT_INACTIVE chỉ ghi ở nhật ký; đúng 1 bản ghi; không chứa mật khẩu', async () => {
    const { unit, user } = await unitWithUser();
    await setUnitActive(unit.id, false);
    const before = await prisma.auditLog.count();
    const { res } = await login(app, user.username, TEST_PASSWORD);
    expect(res.status).toBe(401);
    expect(await prisma.auditLog.count()).toBe(before + 1);
    const row = await lastAudit();
    expect(row).toMatchObject({ action: 'auth.login.failure', actorId: null, actorUsername: user.username, entityType: 'User', entityId: user.id });
    expect(row.detail).toEqual({ reason: 'UNIT_INACTIVE' });
    expect(JSON.stringify(row)).not.toContain(TEST_PASSWORD);
  });

  it('mật khẩu SAI nhiều lần: vẫn 401 y hệt, lý do UNIT_INACTIVE, KHÔNG cộng bộ đếm, không khóa, dữ liệu tài khoản không đổi', async () => {
    const { unit, user } = await unitWithUser();
    await setUnitActive(unit.id, false);
    const ok = await login(app, user.username, TEST_PASSWORD);
    for (let i = 0; i < 8; i++) {
      argon.verifyCalls = 0;
      const { res } = await login(app, user.username, `${WRONG}${i}`);
      expect(res.status).toBe(401);
      expect(res.body).toEqual(ok.res.body);
      expect(argon.verifyCalls).toBe(1);
      expect((await lastAudit()).detail).toEqual({ reason: 'UNIT_INACTIVE' });
    }
    const after = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(after.failedLoginCount).toBe(0);
    expect(after.lockedUntil).toBeNull();
    expect(after.isActive).toBe(true);
    expect(after.passwordHash).toBe(user.passwordHash);
    expect(after.lastLoginAt).toBeNull();
    expect(after.updatedAt).toEqual(user.updatedAt);
  });

  it('tài khoản buộc đổi mật khẩu (mật khẩu tạm) của đơn vị ngừng hoạt động cũng không đăng nhập được', async () => {
    const { unit, user } = await unitWithUser({ mustChangePassword: true });
    await setUnitActive(unit.id, false);
    const { res } = await login(app, user.username, TEST_PASSWORD);
    expect(res.status).toBe(401);
    expect(errorCode(res)).toBe('INVALID_CREDENTIALS');
    // Quản trị viên đặt lại mật khẩu cho tài khoản này: mật khẩu tạm mới cũng không đăng nhập được khi đơn vị còn tắt.
    const reset = await call(app, 'POST', `/api/users/${user.id}/reset-password`, { sess: sAdmin, body: {} });
    expect(reset.status).toBe(200);
    const temp = (reset.body as { data: { temporaryPassword: string } }).data.temporaryPassword;
    expect((await login(app, user.username, temp)).res.status).toBe(401);
    await setUnitActive(unit.id, true);
    expect((await login(app, user.username, temp)).res.status).toBe(200);
  });

  it('CSDL không cho tồn tại UNIT_USER không gắn đơn vị, hay tài khoản của Ban gắn đơn vị (ràng buộc CHECK) → nhánh NO_UNIT chỉ là phòng thủ', async () => {
    await expect(makeUser('UNIT_USER', { unitId: null })).rejects.toThrow();
    const { unit } = await unitWithUser();
    for (const role of ['ADMIN', 'BNC_OFFICER', 'BNC_VIEWER'] as const) await expect(makeUser(role, { unitId: unit.id })).rejects.toThrow();
    // Xóa đơn vị đang có cán bộ cũng bị CSDL từ chối (không tạo ra tài khoản mồ côi).
    await expect(prisma.unit.delete({ where: { id: unit.id } })).rejects.toThrow();
  });
});

// ---------------------------------------------------------------------------------------------
describe('13.16 — phiên đang mở mất hiệu lực ở request kế tiếp', () => {
  it('đơn vị bị tắt qua API → request đọc và ghi kế tiếp của cán bộ đơn vị đều 401, cookie bị xóa, phiên bị thu hồi trong CSDL', async () => {
    const { unit, user } = await unitWithUser();
    const viaLogin = await login(app, user.username, TEST_PASSWORD);
    expect(viaLogin.res.status).toBe(200);
    const s1 = viaLogin.sess!;
    const s2 = await sessionFor(user);
    expect((await call(app, 'GET', '/api/auth/me', { sess: s1 })).status).toBe(200);
    expect((await call(app, 'GET', '/api/reports', { sess: s2 })).status).toBe(200);

    const off = await setUnitActive(unit.id, false);
    expect(off.status).toBe(200);
    // Việc tắt đơn vị tự nó không sửa tài khoản và chưa đụng tới bảng phiên.
    expect(await prisma.session.count({ where: { userId: user.id, revokedAt: null } })).toBe(2);

    const me = await call(app, 'GET', '/api/auth/me', { sess: s1 });
    expect(me.status).toBe(401);
    expect(errorCode(me)).toBe('UNAUTHENTICATED');
    expect(setCookies(me).some((c) => c.startsWith('bnc_sid=;'))).toBe(true);
    // Phương thức ghi: 401 (không phải 403 CSRF), không có tác dụng.
    const write = await call(app, 'POST', '/api/auth/change-password', { sess: s2, body: { currentPassword: TEST_PASSWORD, newPassword: 'Doi-Moi#2027zW9' } });
    expect(write.status).toBe(401);
    expect(await prisma.session.count({ where: { userId: user.id, revokedAt: null } })).toBe(0);
    const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(row.passwordHash).toBe(user.passwordHash);
    expect(row.isActive).toBe(true);
    expect(row.unitId).toBe(unit.id);
  });

  it('cán bộ đơn vị đang soạn báo cáo: sau khi đơn vị bị tắt, lưu/gửi báo cáo bị từ chối 401 và báo cáo không đổi', async () => {
    const sC = await sessionFor(w.userC);
    const p2 = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 5 });
    const rep = await reportOf(p2.id, w.unitC.id);
    const saved = await call(app, 'PUT', `/api/reports/${rep.id}/values`, { sess: sC, body: { version: rep.version, values: [{ indicatorId: w.indReq.id, value: 4 }] } });
    expect(saved.status).toBe(200);
    const before = await prisma.report.findUniqueOrThrow({ where: { id: rep.id }, include: { values: true } });

    expect((await setUnitActive(w.unitC.id, false)).status).toBe(200);
    const again = await call(app, 'PUT', `/api/reports/${rep.id}/values`, { sess: sC, body: { version: before.version, values: [{ indicatorId: w.indReq.id, value: 999 }] } });
    expect(again.status).toBe(401);
    const submit = await call(app, 'POST', `/api/reports/${rep.id}/submit`, { sess: sC, body: { version: before.version } });
    expect(submit.status).toBe(401);
    const after = await prisma.report.findUniqueOrThrow({ where: { id: rep.id }, include: { values: true } });
    expect(after.version).toBe(before.version);
    expect(after.status).toBe('DRAFT');
    expect(after.values.map((v) => Number(v.value))).toEqual(before.values.map((v) => Number(v.value)));

    // Báo cáo đã có của đơn vị giữ nguyên và Ban vẫn xem được (13.5).
    const approved = await reportOf(periodId, w.unitC.id);
    expect(approved.status).toBe('APPROVED');
    const view = await call(app, 'GET', `/api/reports/${approved.id}`, { sess: sOfficer });
    expect(view.status).toBe(200);
    const list = await call(app, 'GET', `/api/reports?unitId=${w.unitC.id}`, { sess: sOfficer });
    expect(list.status).toBe(200);
    expect((list.body as { data: Array<{ id: string }> }).data.map((r) => r.id)).toEqual(expect.arrayContaining([approved.id, rep.id]));
    await setUnitActive(w.unitC.id, true);
  });

  it('tài khoản của Ban và của đơn vị khác không bị ảnh hưởng (phiên cũ vẫn dùng được, đăng nhập mới vẫn được)', async () => {
    const { unit } = await unitWithUser();
    const sA = await sessionFor(w.userA);
    const sViewer = await sessionFor(w.viewer);
    await setUnitActive(unit.id, false);
    for (const s of [sAdmin, sOfficer, sViewer, sA]) expect((await call(app, 'GET', '/api/auth/me', { sess: s })).status).toBe(200);
    for (const username of [w.admin.username, w.officer.username, w.viewer.username, w.userA.username, w.userB.username]) {
      expect((await login(app, username, TEST_PASSWORD)).res.status, username).toBe(200);
    }
    // Tài khoản của Ban không gắn đơn vị: unit = null trong hồ sơ phiên.
    const me = await call(app, 'GET', '/api/auth/me', { sess: sViewer });
    expect((me.body as { data: { user: { unit: unknown } } }).data.user.unit).toBeNull();
  });
});

// ---------------------------------------------------------------------------------------------
describe('13.16 — kích hoạt lại đơn vị', () => {
  it('tài khoản dùng lại được với mật khẩu cũ; phiên đã bị thu hồi KHÔNG sống lại; phiên mới hoạt động bình thường', async () => {
    const { unit, user } = await unitWithUser();
    const old = await sessionFor(user);
    await setUnitActive(unit.id, false);
    expect((await call(app, 'GET', '/api/auth/me', { sess: old })).status).toBe(401);
    expect((await login(app, user.username, TEST_PASSWORD)).res.status).toBe(401);

    expect((await setUnitActive(unit.id, true)).status).toBe(200);
    expect((await call(app, 'GET', '/api/auth/me', { sess: old })).status).toBe(401);
    const { res, sess } = await login(app, user.username, TEST_PASSWORD);
    expect(res.status).toBe(200);
    const me = await call(app, 'GET', '/api/auth/me', { sess: sess! });
    expect(me.status).toBe(200);
    expect((me.body as { data: { user: { unit: { id: string } } } }).data.user.unit.id).toBe(unit.id);
    const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(row.failedLoginCount).toBe(0);
    expect(row.lockedUntil).toBeNull();
    expect(row.mustChangePassword).toBe(false);
  });

  it('phiên chưa từng gửi request trong lúc đơn vị bị tắt vẫn còn hiệu lực sau khi bật lại (đúng đặc tả: thu hồi ở request kế tiếp)', async () => {
    const { unit, user } = await unitWithUser();
    const idle = await sessionFor(user);
    await setUnitActive(unit.id, false);
    await setUnitActive(unit.id, true);
    expect((await call(app, 'GET', '/api/auth/me', { sess: idle })).status).toBe(200);
  });

  it('chuyển cán bộ từ đơn vị đã tắt sang đơn vị đang hoạt động (quản trị viên) → đăng nhập lại được; phiên cũ vẫn bị thu hồi', async () => {
    const { unit, user } = await unitWithUser();
    const old = await sessionFor(user);
    await setUnitActive(unit.id, false);
    const move = await call(app, 'PATCH', `/api/users/${user.id}`, { sess: sAdmin, body: { unitId: w.unitB.id } });
    expect(move.status).toBe(200);
    expect((await call(app, 'GET', '/api/auth/me', { sess: old })).status).toBe(401);
    expect((await login(app, user.username, TEST_PASSWORD)).res.status).toBe(200);
    // Ngược lại: không gán được cán bộ vào đơn vị đã ngừng hoạt động.
    const back = await call(app, 'PATCH', `/api/users/${user.id}`, { sess: sAdmin, body: { unitId: unit.id } });
    expect(back.status).toBe(400);
    const create = await call(app, 'POST', '/api/users', { sess: sAdmin, body: { username: 'cb.donvi.tat', fullName: 'Cán bộ đơn vị tắt', role: 'UNIT_USER', unitId: unit.id } });
    expect(create.status).toBe(400);
  });
});
