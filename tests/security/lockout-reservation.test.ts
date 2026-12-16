/**
 * QUYẾT ĐỊNH 26 (ARCHITECTURE.md mục 13.B — xử lý SEC-005): GIỮ CHỖ lượt thử trước khi xác minh mật khẩu.
 *
 * Bất biến phải đạt với MỌI cách đan xen yêu cầu trên một tài khoản:
 *  (B1) số lần xác minh mật khẩu MANG KẾT QUẢ (xác minh trên hash thật của tài khoản) giữa hai lần mở khóa
 *       không vượt quá LOGIN_MAX_FAILURES;
 *  (B2) yêu cầu không giữ được chỗ không được xác minh trên hash thật và phản hồi của nó không tiết lộ mật khẩu
 *       đúng hay sai;
 *  (B3) lần đúng tới muộn không xóa được khóa vừa đặt; không có trạng thái kẹt vĩnh viễn (tự phục hồi);
 *  (B4) người dùng hợp lệ không bị khóa oan; các nhánh không giữ chỗ không đụng tới bộ đếm.
 *
 * Cách đo "xác minh mang kết quả": bọc `argon2.verify` và phân biệt theo THAM SỐ HASH — hash thật của tài khoản
 * (kết quả được dùng) hay hash giả (chỉ để giữ thời gian đồng nhất). Nhóm "thời gian thực" KHÔNG làm chậm gì;
 * nhóm "đan xen tất định" làm chậm riêng từng mật khẩu để dựng đúng thứ tự cần kiểm.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

type VerifyCall = { hash: string; pw: string; startSeq: number; doneSeq: number | null; ok: boolean | null };
const argon = vi.hoisted(() => ({ seq: 0, calls: [] as VerifyCall[], delayFor: new Map<string, number>() }));

vi.mock('@node-rs/argon2', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@node-rs/argon2')>();
  return {
    ...mod,
    verify: async (...args: Parameters<typeof mod.verify>) => {
      const rec: VerifyCall = { hash: String(args[0]), pw: String(args[1]), startSeq: ++argon.seq, doneSeq: null, ok: null };
      argon.calls.push(rec);
      const delay = argon.delayFor.get(rec.pw) ?? 0;
      if (delay > 0) await new Promise((r) => setTimeout(r, delay));
      try {
        rec.ok = await mod.verify(...args);
        return rec.ok;
      } finally {
        rec.doneSeq = ++argon.seq;
      }
    },
  };
});

import type { Response } from 'supertest';
import { env } from '@/models/env';
import { TEST_PASSWORD, TEST_PASSWORD_2, makeUnit, makeUnitType, makeUser, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, TestUser, World } from '../helpers/db';
import { NO_STATIC, call, errorCode, login, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sAdmin: Sess;

const MAX = 5;
const LOCK_MS = 15 * 60_000;
const WRONG = 'Sai-Mat-Khau#2026aB';
const SLOW_WRONG = 'Sai-Va-Cham#2026aB';
const GENERIC_401 = { error: { code: 'INVALID_CREDENTIALS', message: 'Tên đăng nhập hoặc mật khẩu không đúng.' } };
const LOCKED_MESSAGE = 'Tài khoản đang tạm khóa do nhập sai mật khẩu nhiều lần. Vui lòng thử lại sau.';
const WRONG_MESSAGE = 'Mật khẩu hiện tại không đúng.';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(cond: () => boolean | Promise<boolean>, what: string, timeoutMs = 5000): Promise<void> {
  const t0 = Date.now();
  while (!(await cond())) {
    if (Date.now() - t0 > timeoutMs) throw new Error(`Hết thời gian chờ: ${what}`);
    await sleep(5);
  }
}
const shuffle = <T,>(a: T[]): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

const row = (id: string) => prisma.user.findUniqueOrThrow({ where: { id } });
const isLocked = (r: { lockedUntil: Date | null }) => !!r.lockedUntil && r.lockedUntil.getTime() > Date.now();
const realCalls = (u: { passwordHash: string }) => argon.calls.filter((c) => c.hash === u.passwordHash);
const sessions = (userId: string) => prisma.session.count({ where: { userId } });
const liveSessions = (userId: string) => prisma.session.count({ where: { userId, revokedAt: null } });

/** Lý do của các bản ghi auth.login.failure gắn với một tài khoản, dạng đếm theo khóa `reason[+locked]`. */
async function failureReasons(userId: string): Promise<Record<string, number>> {
  const rows = await prisma.auditLog.findMany({ where: { action: 'auth.login.failure', entityId: userId } });
  const out: Record<string, number> = {};
  for (const r of rows) {
    const d = r.detail as { reason?: string; locked?: boolean } | null;
    const k = `${d?.reason ?? '?'}${d?.locked ? '+locked' : ''}`;
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

type ErrBody = { error?: { code?: string; message?: string; details?: Array<{ path: string; message: string }> } };
const changePw = async (sess: Sess, currentPassword: string, newPassword: string): Promise<Response> => await call(app, 'POST', '/api/auth/change-password', { sess, body: { currentPassword, newPassword } });
/** Phân loại phản hồi của POST /auth/change-password. */
function kindOf(res: Response): 'ok' | 'wrong' | 'locked' | 'newPassword' | 'unauthenticated' | 'other' {
  if (res.status === 204) return 'ok';
  const b = res.body as ErrBody;
  if (res.status === 401 && b.error?.code === 'UNAUTHENTICATED') return 'unauthenticated';
  if (res.status !== 400 || b.error?.code !== 'VALIDATION_ERROR') return 'other';
  const paths = new Set((b.error.details ?? []).map((d) => d.path));
  if (paths.size === 1 && paths.has('newPassword')) return 'newPassword';
  if (paths.size === 1 && paths.has('currentPassword')) {
    if (b.error.message === WRONG_MESSAGE) return 'wrong';
    if (b.error.message === LOCKED_MESSAGE) return 'locked';
  }
  return 'other';
}
const count = <T,>(xs: T[], x: T) => xs.filter((y) => y === x).length;

/** Đặt tài khoản vào trạng thái "kẹt": bộ đếm đã chạm ngưỡng nhưng không có khóa; `ageMs` = tuổi của updatedAt. */
async function makeStuck(u: { id: string }, ageMs: number, failedLoginCount = MAX): Promise<Date> {
  const updatedAt = new Date(Date.now() - ageMs);
  await prisma.user.update({ where: { id: u.id }, data: { failedLoginCount, lockedUntil: null, updatedAt } });
  return updatedAt;
}

beforeAll(async () => {
  expect(env.LOGIN_MAX_FAILURES).toBe(MAX);
  expect(env.LOGIN_LOCK_MINUTES).toBe(15);
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);
  // Làm nóng hash giả của các nhánh không xác minh trên hash thật.
  await login(app, 'khong.ton.tai', TEST_PASSWORD);
});

beforeEach(() => {
  argon.calls.length = 0;
  argon.delayFor.clear();
});
afterEach(() => {
  argon.delayFor.clear();
});

// ---------------------------------------------------------------------------------------------
describe('26 (B1) — thời gian thực: số lần xác minh mang kết quả trong một chu kỳ khóa ≤ LOGIN_MAX_FAILURES', () => {
  it.each([6, 20, 60])('đăng nhập: %i lần đoán SAI gửi đồng thời → đúng 5 lần xác minh trên hash thật, mọi yêu cầu vẫn chạy đúng 1 lần verify', async (n) => {
    const u = await makeUser('BNC_VIEWER');
    const auditsBefore = await prisma.auditLog.count();
    const rs = await Promise.all(Array.from({ length: n }, (_, i) => login(app, u.username, `${WRONG}${i}`)));

    // (B1) đúng LOGIN_MAX_FAILURES lần xác minh mang kết quả — không hơn.
    expect(realCalls(u)).toHaveLength(MAX);
    // Thời gian đồng nhất: mỗi yêu cầu chạy đúng một lần argon2 (thật hoặc giả).
    expect(argon.calls).toHaveLength(n);
    // Phản hồi giống hệt nhau, không tạo phiên.
    for (const r of rs) {
      expect(r.res.status).toBe(401);
      expect(r.res.body).toEqual(GENERIC_401);
      expect(r.sess).toBeNull();
    }
    expect(await sessions(u.id)).toBe(0);
    // Tài khoản bị khóa đúng thời hạn, bộ đếm về 0.
    const after = await row(u.id);
    expect(after.failedLoginCount).toBe(0);
    expect(after.lockedUntil).not.toBeNull();
    const remaining = after.lockedUntil!.getTime() - Date.now();
    expect(remaining).toBeGreaterThan(LOCK_MS - 30_000);
    expect(remaining).toBeLessThanOrEqual(LOCK_MS);
    // Nhật ký: mỗi lần thất bại ĐÚNG một bản ghi với lý do đúng.
    expect((await prisma.auditLog.count()) - auditsBefore).toBe(n);
    expect(await failureReasons(u.id)).toEqual({ BAD_PASSWORD: MAX - 1, 'BAD_PASSWORD+locked': 1, LOCKED: n - MAX });
    expect(await prisma.auditLog.count({ where: { action: 'auth.login.success', actorId: u.id } })).toBe(0);
  });

  it('chu kỳ kế tiếp: khóa hết hạn → lại đúng 5 lần xác minh mang kết quả cho loạt 20 lần sai; sau đó mật khẩu đúng vẫn bị từ chối tới khi hết khóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    await Promise.all(Array.from({ length: 20 }, (_, i) => login(app, u.username, `${WRONG}${i}`)));
    expect(realCalls(u)).toHaveLength(MAX);
    // Mô phỏng hết thời gian khóa (không đụng bộ đếm).
    await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() - 1000) } });
    argon.calls.length = 0;
    await Promise.all(Array.from({ length: 20 }, (_, i) => login(app, u.username, `${WRONG}x${i}`)));
    expect(realCalls(u)).toHaveLength(MAX);
    expect(isLocked(await row(u.id))).toBe(true);

    argon.calls.length = 0;
    const good = await login(app, u.username, TEST_PASSWORD);
    expect(good.res.status).toBe(401);
    expect(good.res.body).toEqual(GENERIC_401);
    expect(realCalls(u)).toHaveLength(0); // đang khóa: mật khẩu đúng KHÔNG được xác minh trên hash thật
    expect(argon.calls).toHaveLength(1); // nhưng vẫn có đúng một lần verify giả

    await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() - 1000) } });
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(200);
    const after = await row(u.id);
    expect(after.failedLoginCount).toBe(0);
    expect(after.lockedUntil).toBeNull();
  });

  it('đăng nhập: 19 sai + 1 ĐÚNG ở vị trí ngẫu nhiên (8 loạt) — lần đúng chỉ thành công khi nó nằm trong 5 lượt giữ được chỗ', async () => {
    for (let t = 0; t < 8; t++) {
      const u = await makeUser('BNC_VIEWER');
      argon.calls.length = 0;
      const pws = shuffle([...Array.from({ length: 19 }, (_, i) => `${WRONG}${i}`), TEST_PASSWORD]);
      const pos = pws.indexOf(TEST_PASSWORD);
      const rs = await Promise.all(pws.map((p) => login(app, u.username, p)));
      const guess = rs[pos]!;
      const real = realCalls(u);
      const guessCall = real.find((c) => c.pw === TEST_PASSWORD);
      const after = await row(u.id);

      expect(argon.calls, `loạt ${t}`).toHaveLength(20);
      for (const [i, r] of rs.entries()) if (i !== pos) expect(r.res.status).toBe(401);
      if (guess.res.status === 200) {
        // Thành công ⇒ chính nó là một trong ≤ 5 lần xác minh mang kết quả bắt đầu trước khi nó xong.
        expect(guessCall, `loạt ${t}: thành công mà không được xác minh trên hash thật`).toBeDefined();
        expect(real.filter((c) => c.startSeq < guessCall!.doneSeq!).length).toBeLessThanOrEqual(MAX);
        expect(await sessions(u.id)).toBe(1);
        expect(isLocked(after)).toBe(false);
      } else {
        // Thất bại ⇒ không phiên, phản hồi y hệt lần sai, tài khoản đang khóa và cả loạt chỉ có ≤ 5 lần mang kết quả.
        expect(guess.res.status).toBe(401);
        expect(guess.res.body).toEqual(GENERIC_401);
        expect(real.length, `loạt ${t}`).toBeLessThanOrEqual(MAX);
        expect(await sessions(u.id)).toBe(0);
        expect(isLocked(after)).toBe(true);
        expect(await prisma.auditLog.count({ where: { action: 'auth.login.success', actorId: u.id } })).toBe(0);
      }
      expect(after.failedLoginCount).toBe(0);
    }
  });

  it.each([6, 30])('đổi mật khẩu (phiên bị đánh cắp): %i ứng viên SAI gửi đồng thời → đúng 5 lần xác minh, đúng 5 phản hồi "không đúng", phần còn lại "tạm khóa"/401', async (n) => {
    const u = await makeUser('BNC_VIEWER');
    const stolen = await sessionFor(u);
    const bystander = await sessionFor(u);
    const auditsBefore = await prisma.auditLog.count();
    const rs = await Promise.all(Array.from({ length: n }, (_, i) => changePw(stolen, `${WRONG}${i}`, 'yeu')));
    const kinds = rs.map(kindOf);

    // (B1) đúng 5 lần xác minh mang kết quả; (B2) yêu cầu vượt ngưỡng KHÔNG xác minh gì cả.
    expect(realCalls(u)).toHaveLength(MAX);
    expect(argon.calls).toHaveLength(MAX);
    expect(count(kinds, 'wrong')).toBe(MAX);
    expect(count(kinds, 'locked') + count(kinds, 'unauthenticated')).toBe(n - MAX);
    // Tài khoản khóa, MỌI phiên bị thu hồi (13.15), mật khẩu và nhật ký không đổi.
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.failedLoginCount).toBe(0);
    expect(after.passwordHash).toBe(u.passwordHash);
    expect(await liveSessions(u.id)).toBe(0);
    expect((await call(app, 'GET', '/api/auth/me', { sess: bystander })).status).toBe(401);
    expect((await prisma.auditLog.count()) - auditsBefore).toBe(0);
  });

  it('đổi mật khẩu: 19 sai + 1 ĐÚNG ở vị trí ngẫu nhiên, mật khẩu mới yếu (8 loạt) — lần đúng chỉ lộ khi nó giữ được chỗ; không giữ được thì "tạm khóa" như các lần sai', async () => {
    for (let t = 0; t < 8; t++) {
      const u = await makeUser('BNC_VIEWER');
      const stolen = await sessionFor(u);
      argon.calls.length = 0;
      const pws = shuffle([...Array.from({ length: 19 }, (_, i) => `${WRONG}${i}`), TEST_PASSWORD]);
      const pos = pws.indexOf(TEST_PASSWORD);
      const rs = await Promise.all(pws.map((p) => changePw(stolen, p, 'yeu')));
      const kind = kindOf(rs[pos]!);
      const real = realCalls(u);
      const guessVerified = real.some((c) => c.pw === TEST_PASSWORD);
      const wrongVerified = real.filter((c) => c.pw !== TEST_PASSWORD).length;

      expect(kind, `loạt ${t}`).not.toBe('ok');
      expect(kind, `loạt ${t}`).not.toBe('other');
      expect(kind, `loạt ${t}`).not.toBe('wrong');
      expect(wrongVerified, `loạt ${t}`).toBeLessThanOrEqual(MAX);
      if (guessVerified) {
        // Nằm trong 5 lượt: được phép biết kết quả (lỗi ở newPassword) hoặc thua cuộc đua với khóa ("tạm khóa").
        expect(wrongVerified, `loạt ${t}`).toBeLessThanOrEqual(MAX - 1 + MAX);
        expect(['newPassword', 'locked']).toContain(kind);
      } else {
        // (B2) không giữ được chỗ: không được xác minh, phản hồi không phân biệt được với lần sai vượt ngưỡng.
        expect(['locked', 'unauthenticated']).toContain(kind);
        expect(wrongVerified, `loạt ${t}`).toBe(MAX);
        expect(rs.filter((r, i) => i !== pos && kindOf(r) === kind).length).toBeGreaterThan(0);
      }
      expect((await row(u.id)).passwordHash).toBe(u.passwordHash);
    }
  });

  it('trộn đăng nhập và đổi mật khẩu (30 yêu cầu sai đồng thời, dùng chung bộ đếm) → vẫn đúng 5 lần xác minh mang kết quả', async () => {
    const u = await makeUser('BNC_VIEWER');
    const stolen = await sessionFor(u);
    const jobs: Array<Promise<unknown>> = [];
    for (let i = 0; i < 30; i++) jobs.push(i % 2 === 0 ? login(app, u.username, `${WRONG}${i}`) : changePw(stolen, `${WRONG}${i}`, 'yeu'));
    await Promise.all(jobs);
    expect(realCalls(u)).toHaveLength(MAX);
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.failedLoginCount).toBe(0);
    expect(after.passwordHash).toBe(u.passwordHash);
    expect(await prisma.session.count({ where: { userId: u.id, id: { not: stolen.sessionId } } })).toBe(0);
  });
});

// ---------------------------------------------------------------------------------------------
describe('26 (B2, B3) — đan xen tất định quanh lượt thứ MAX', () => {
  it('lượt thứ MAX đang được xác minh (bộ đếm = MAX, chưa khóa): không ai giữ được chỗ — mật khẩu ĐÚNG cũng nhận 401 và không được xác minh trên hash thật', async () => {
    const u = await makeUser('BNC_VIEWER');
    for (let i = 0; i < MAX - 1; i++) expect((await login(app, u.username, `${WRONG}${i}`)).res.status).toBe(401);
    expect((await row(u.id)).failedLoginCount).toBe(MAX - 1);

    argon.delayFor.set(SLOW_WRONG, 600);
    const slow = login(app, u.username, SLOW_WRONG);
    await waitUntil(() => realCalls(u).some((c) => c.pw === SLOW_WRONG), 'lần sai giữ lượt thứ MAX bắt đầu xác minh');
    const during = await row(u.id);
    expect(during.failedLoginCount).toBe(MAX);
    expect(during.lockedUntil).toBeNull();

    const guess = await login(app, u.username, TEST_PASSWORD);
    const extraWrong = await login(app, u.username, `${WRONG}-them`);
    // Hai yêu cầu trên trả lời TRƯỚC khi lượt thứ MAX xác minh xong.
    expect(realCalls(u).find((c) => c.pw === SLOW_WRONG)!.doneSeq).toBeNull();
    expect(guess.res.status).toBe(401);
    expect(guess.res.body).toEqual(GENERIC_401);
    expect(extraWrong.res.body).toEqual(GENERIC_401);
    expect(guess.sess).toBeNull();
    // (B2) không xác minh trên hash thật, nhưng vẫn có đúng một lần verify giả cho mỗi yêu cầu.
    expect(realCalls(u).filter((c) => c.pw === TEST_PASSWORD)).toHaveLength(0);
    expect(argon.calls.filter((c) => c.pw === TEST_PASSWORD)).toHaveLength(1);
    expect(argon.calls.filter((c) => c.pw === `${WRONG}-them`)).toHaveLength(1);
    expect(realCalls(u).filter((c) => c.pw === `${WRONG}-them`)).toHaveLength(0);

    expect((await slow).res.status).toBe(401);
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.failedLoginCount).toBe(0);
    expect(realCalls(u)).toHaveLength(MAX);
    expect(await sessions(u.id)).toBe(0);
    expect(await failureReasons(u.id)).toEqual({ BAD_PASSWORD: MAX - 1, LOCKED: 2, 'BAD_PASSWORD+locked': 1 });
    // Sau khi đã khóa, mật khẩu đúng vẫn bị từ chối.
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(401);
  });

  it('(B3) lần ĐÚNG giữ lượt 1 nhưng xác minh xong SAU khi 4 lần sai kế tiếp đã khóa tài khoản: không tạo phiên và KHÔNG xóa khóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    argon.delayFor.set(TEST_PASSWORD, 700);
    const good = login(app, u.username, TEST_PASSWORD);
    await waitUntil(() => realCalls(u).some((c) => c.pw === TEST_PASSWORD), 'lần đúng bắt đầu xác minh');
    expect((await row(u.id)).failedLoginCount).toBe(1);

    for (let i = 0; i < MAX - 1; i++) expect((await login(app, u.username, `${WRONG}${i}`)).res.status).toBe(401);
    const locked = await row(u.id);
    expect(isLocked(locked)).toBe(true);
    expect(locked.failedLoginCount).toBe(0);
    expect(realCalls(u).find((c) => c.pw === TEST_PASSWORD)!.doneSeq).toBeNull(); // lần đúng vẫn chưa xong

    const res = await good;
    expect(res.res.status).toBe(401);
    expect(res.res.body).toEqual(GENERIC_401);
    expect(res.sess).toBeNull();
    const after = await row(u.id);
    expect(after.lockedUntil?.getTime()).toBe(locked.lockedUntil!.getTime()); // khóa còn nguyên, không bị xóa hay kéo dài
    expect(after.failedLoginCount).toBe(0);
    expect(after.lastLoginAt).toBeNull();
    expect(await sessions(u.id)).toBe(0);
    expect(await prisma.auditLog.count({ where: { action: 'auth.login.success', actorId: u.id } })).toBe(0);
    expect(await failureReasons(u.id)).toEqual({ BAD_PASSWORD: MAX - 2, 'BAD_PASSWORD+locked': 1, LOCKED: 1 });
    expect(realCalls(u)).toHaveLength(MAX);
  });

  it('lần ĐÚNG (lượt 4) xong TRƯỚC lần sai giữ lượt MAX: thành công đặt lại bộ đếm, lần sai tới sau không khóa oan và không ghi "locked"', async () => {
    const u = await makeUser('BNC_VIEWER');
    for (let i = 0; i < 3; i++) await login(app, u.username, `${WRONG}${i}`);
    argon.delayFor.set(TEST_PASSWORD, 250);
    argon.delayFor.set(SLOW_WRONG, 900);
    const good = login(app, u.username, TEST_PASSWORD);
    await waitUntil(() => realCalls(u).some((c) => c.pw === TEST_PASSWORD), 'lần đúng giữ lượt 4');
    const slow = login(app, u.username, SLOW_WRONG);
    await waitUntil(() => realCalls(u).some((c) => c.pw === SLOW_WRONG), 'lần sai giữ lượt MAX');
    expect((await row(u.id)).failedLoginCount).toBe(MAX);

    expect((await good).res.status).toBe(200);
    const mid = await row(u.id);
    expect(mid.failedLoginCount).toBe(0);
    expect(mid.lockedUntil).toBeNull();

    expect((await slow).res.status).toBe(401);
    const after = await row(u.id);
    expect(after.lockedUntil).toBeNull();
    expect(after.failedLoginCount).toBe(0);
    expect(await sessions(u.id)).toBe(1);
    expect(await failureReasons(u.id)).toEqual({ BAD_PASSWORD: 4 });
  });

  it('đổi mật khẩu khi lượt thứ MAX đang được xác minh: mật khẩu hiện tại ĐÚNG cũng nhận "tạm khóa" (không phải lỗi ở newPassword), không được xác minh, không đổi được mật khẩu', async () => {
    const u = await makeUser('BNC_VIEWER');
    const stolen = await sessionFor(u);
    for (let i = 0; i < MAX - 1; i++) expect(kindOf(await changePw(stolen, `${WRONG}${i}`, 'yeu'))).toBe('wrong');
    expect((await row(u.id)).failedLoginCount).toBe(MAX - 1);

    argon.delayFor.set(SLOW_WRONG, 700);
    const slow = changePw(stolen, SLOW_WRONG, 'yeu');
    await waitUntil(() => realCalls(u).some((c) => c.pw === SLOW_WRONG), 'lần sai giữ lượt thứ MAX');
    argon.calls.length = 0;

    const weak = await changePw(stolen, TEST_PASSWORD, 'yeu');
    const valid = await changePw(stolen, TEST_PASSWORD, TEST_PASSWORD_2);
    const wrong = await changePw(stolen, `${WRONG}-them`, 'yeu');
    // (B2) ba yêu cầu không giữ được chỗ: cùng một phản hồi, không có lần argon2 nào.
    expect(kindOf(weak)).toBe('locked');
    expect(weak.body).toEqual(wrong.body);
    expect(valid.body).toEqual(wrong.body);
    expect(argon.calls).toHaveLength(0);
    expect((await row(u.id)).passwordHash).toBe(u.passwordHash);

    expect(kindOf(await slow)).toBe('wrong');
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.passwordHash).toBe(u.passwordHash);
    expect(await liveSessions(u.id)).toBe(0);
    expect((await changePw(stolen, TEST_PASSWORD, TEST_PASSWORD_2)).status).toBe(401);
    expect(await prisma.auditLog.count({ where: { action: 'auth.password.change', entityId: u.id } })).toBe(0);
  });

  it('(B3) đổi mật khẩu: lần ĐÚNG giữ lượt 1 nhưng xong SAU khi 4 lần sai kế tiếp đã khóa và thu hồi phiên → "tạm khóa", mật khẩu không đổi, khóa còn nguyên', async () => {
    const u = await makeUser('BNC_VIEWER');
    const stolen = await sessionFor(u);
    argon.delayFor.set(TEST_PASSWORD, 700);
    const good = changePw(stolen, TEST_PASSWORD, TEST_PASSWORD_2);
    await waitUntil(() => realCalls(u).some((c) => c.pw === TEST_PASSWORD), 'lần đúng bắt đầu xác minh');

    for (let i = 0; i < MAX - 1; i++) expect(kindOf(await changePw(stolen, `${WRONG}${i}`, TEST_PASSWORD_2))).toBe('wrong');
    const locked = await row(u.id);
    expect(isLocked(locked)).toBe(true);
    expect(await liveSessions(u.id)).toBe(0);

    const res = await good;
    expect(res.status).not.toBe(204);
    expect(['locked', 'unauthenticated']).toContain(kindOf(res));
    const after = await row(u.id);
    expect(after.passwordHash).toBe(u.passwordHash);
    expect(after.lockedUntil?.getTime()).toBe(locked.lockedUntil!.getTime());
    expect(await prisma.auditLog.count({ where: { action: 'auth.password.change', entityId: u.id } })).toBe(0);
  });
});

// ---------------------------------------------------------------------------------------------
describe('26 (B3) — tự phục hồi: bộ đếm đã chạm ngưỡng nhưng không có khóa (tiến trình dừng giữa chừng)', () => {
  it('trạng thái kẹt đã cũ (> 2 phút): lần thử kế tiếp đặt khóa có thời hạn như bình thường; mật khẩu đúng không được xác minh; hết khóa thì đăng nhập lại được', async () => {
    const u = await makeUser('BNC_VIEWER');
    await makeStuck(u, 3 * 60_000);
    const res = await login(app, u.username, TEST_PASSWORD);
    expect(res.res.status).toBe(401);
    expect(res.res.body).toEqual(GENERIC_401);
    expect(realCalls(u)).toHaveLength(0);
    expect(argon.calls).toHaveLength(1);
    const after = await row(u.id);
    expect(after.failedLoginCount).toBe(0);
    const remaining = after.lockedUntil!.getTime() - Date.now();
    expect(remaining).toBeGreaterThan(LOCK_MS - 30_000);
    expect(remaining).toBeLessThanOrEqual(LOCK_MS);
    expect(await failureReasons(u.id)).toEqual({ LOCKED: 1 });
    expect(await sessions(u.id)).toBe(0);

    // Không kẹt vĩnh viễn: hết thời gian khóa → dùng lại bình thường với đủ 5 lượt.
    await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() - 1000) } });
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(200);
    expect((await row(u.id)).lockedUntil).toBeNull();
  });

  it('trạng thái kẹt còn mới (< 2 phút — có thể là lượt thứ MAX đang được xử lý): bị từ chối nhưng CHƯA đặt khóa; các lần thử không làm mới updatedAt nên không trì hoãn được việc phục hồi', async () => {
    const u = await makeUser('BNC_VIEWER');
    const s = await sessionFor(u);
    const stamp = await makeStuck(u, 100_000);
    const attempts = [
      await login(app, u.username, TEST_PASSWORD),
      await login(app, u.username, `${WRONG}1`),
      await login(app, u.username, `${WRONG}2`),
    ];
    for (const a of attempts) expect(a.res.body).toEqual(GENERIC_401);
    expect(kindOf(await changePw(s, TEST_PASSWORD, TEST_PASSWORD_2))).toBe('locked');
    expect((await call(app, 'GET', '/api/auth/me', { sess: s })).status).toBe(200);
    expect(realCalls(u)).toHaveLength(0);
    const mid = await row(u.id);
    expect(mid.failedLoginCount).toBe(MAX);
    expect(mid.lockedUntil).toBeNull();
    expect(mid.updatedAt.getTime()).toBe(stamp.getTime());
    expect(mid.passwordHash).toBe(u.passwordHash);

    // Khi đã quá 2 phút kể từ lượt giữ chỗ cuối, lần thử kế tiếp đặt khóa.
    await makeStuck(u, 130_000);
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(401);
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.failedLoginCount).toBe(0);
  });

  it('phục hồi qua endpoint đổi mật khẩu: "tạm khóa", không xác minh, đặt khóa; phiên hiện có không bị thu hồi (không phải lần sai kích hoạt khóa)', async () => {
    const u = await makeUser('BNC_VIEWER');
    const s = await sessionFor(u);
    await makeStuck(u, 3 * 60_000);
    const res = await changePw(s, TEST_PASSWORD, TEST_PASSWORD_2);
    expect(kindOf(res)).toBe('locked');
    expect(argon.calls).toHaveLength(0);
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.failedLoginCount).toBe(0);
    expect(after.passwordHash).toBe(u.passwordHash);
    expect(await liveSessions(u.id)).toBe(1);
    expect((await call(app, 'GET', '/api/auth/me', { sess: s })).status).toBe(200);
  });

  it('20 yêu cầu ĐÚNG đồng thời trên trạng thái kẹt đã cũ: tất cả 401, không lần nào xác minh trên hash thật, khóa được đặt, không phiên nào được tạo', async () => {
    const u = await makeUser('BNC_VIEWER');
    await makeStuck(u, 3 * 60_000);
    const rs = await Promise.all(Array.from({ length: 20 }, () => login(app, u.username, TEST_PASSWORD)));
    for (const r of rs) expect(r.res.body).toEqual(GENERIC_401);
    expect(realCalls(u)).toHaveLength(0);
    expect(argon.calls).toHaveLength(20);
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.failedLoginCount).toBe(0);
    expect(await sessions(u.id)).toBe(0);
    expect(await failureReasons(u.id)).toEqual({ LOCKED: 20 });
  });

  it('bộ đếm vượt ngưỡng do dữ liệu cũ (9) và không có khóa → cũng được phục hồi bằng khóa có thời hạn', async () => {
    const u = await makeUser('BNC_VIEWER');
    await makeStuck(u, 3 * 60_000, 9);
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(401);
    const after = await row(u.id);
    expect(isLocked(after)).toBe(true);
    expect(after.failedLoginCount).toBe(0);
  });

  it('quản trị viên mở khóa xóa ngay trạng thái kẹt (không phải chờ)', async () => {
    const u = await makeUser('BNC_VIEWER');
    await makeStuck(u, 10_000);
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(401);
    const unlock = await call(app, 'POST', `/api/users/${u.id}/unlock`, { sess: sAdmin, body: {} });
    expect(unlock.status).toBe(200);
    expect((await row(u.id)).failedLoginCount).toBe(0);
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(200);
  });

  it('nhánh phục hồi KHÔNG chạm tài khoản bình thường: bộ đếm dưới ngưỡng dù updatedAt rất cũ vẫn đăng nhập được; tài khoản đang khóa không bị kéo dài khóa', async () => {
    const old = new Date(Date.now() - 86_400_000);
    const a = await makeUser('BNC_VIEWER');
    await prisma.user.update({ where: { id: a.id }, data: { failedLoginCount: MAX - 1, updatedAt: old } });
    expect((await login(app, a.username, TEST_PASSWORD)).res.status).toBe(200);
    expect((await row(a.id)).failedLoginCount).toBe(0);

    const b = await makeUser('BNC_VIEWER');
    await prisma.user.update({ where: { id: b.id }, data: { failedLoginCount: MAX - 1, updatedAt: old } });
    expect((await login(app, b.username, WRONG)).res.status).toBe(401);
    expect(isLocked(await row(b.id))).toBe(true);
    expect(await failureReasons(b.id)).toEqual({ 'BAD_PASSWORD+locked': 1 });

    const c = await makeUser('BNC_VIEWER');
    const until = new Date(Date.now() + 5 * 60_000);
    await prisma.user.update({ where: { id: c.id }, data: { failedLoginCount: 0, lockedUntil: until, updatedAt: old } });
    argon.calls.length = 0;
    for (let i = 0; i < 4; i++) await login(app, c.username, `${WRONG}${i}`);
    await login(app, c.username, TEST_PASSWORD);
    const after = await row(c.id);
    expect(after.lockedUntil?.getTime()).toBe(until.getTime());
    expect(after.failedLoginCount).toBe(0);
    expect(after.updatedAt.getTime()).toBe(old.getTime());
    expect(realCalls(c)).toHaveLength(0);
    expect(argon.calls).toHaveLength(5);
  });
});

// ---------------------------------------------------------------------------------------------
describe('26 (B4) — không khóa oan người dùng hợp lệ', () => {
  it('đổi mật khẩu: gõ mật khẩu mới CHƯA đạt chính sách 12 lần liên tiếp (mật khẩu hiện tại đúng) → không bị khóa, bộ đếm luôn về 0; sau đó đổi hợp lệ được', async () => {
    const u = await makeUser('BNC_VIEWER');
    const s = await sessionFor(u);
    for (let i = 0; i < 12; i++) {
      expect(kindOf(await changePw(s, TEST_PASSWORD, `yeu${i}`))).toBe('newPassword');
      const r = await row(u.id);
      expect(r.failedLoginCount).toBe(0);
      expect(r.lockedUntil).toBeNull();
    }
    expect((await changePw(s, TEST_PASSWORD, TEST_PASSWORD_2)).status).toBe(204);
  });

  it('đổi mật khẩu: 4 lần sai mật khẩu hiện tại rồi 1 lần đúng (mật khẩu mới chưa đạt) → bộ đếm được đặt lại; 4 lần sai tiếp theo vẫn chưa khóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    const s = await sessionFor(u);
    for (let i = 0; i < MAX - 1; i++) expect(kindOf(await changePw(s, `${WRONG}${i}`, 'yeu'))).toBe('wrong');
    expect((await row(u.id)).failedLoginCount).toBe(MAX - 1);
    expect(kindOf(await changePw(s, TEST_PASSWORD, 'yeu'))).toBe('newPassword');
    expect((await row(u.id)).failedLoginCount).toBe(0);
    for (let i = 0; i < MAX - 1; i++) expect(kindOf(await changePw(s, `${WRONG}b${i}`, 'yeu'))).toBe('wrong');
    const after = await row(u.id);
    expect(after.lockedUntil).toBeNull();
    expect(after.failedLoginCount).toBe(MAX - 1);
    expect(await liveSessions(u.id)).toBe(1);
  });

  it('đổi mật khẩu: 12 yêu cầu ĐÚNG đồng thời với mật khẩu mới chưa đạt → không bị khóa, phiên không bị thu hồi; yêu cầu không giữ được chỗ chỉ nhận "tạm khóa" tạm thời', async () => {
    const u = await makeUser('BNC_VIEWER');
    const s = await sessionFor(u);
    const kinds = (await Promise.all(Array.from({ length: 12 }, () => changePw(s, TEST_PASSWORD, 'yeu')))).map(kindOf);
    expect(count(kinds, 'newPassword')).toBeGreaterThanOrEqual(MAX);
    expect(count(kinds, 'newPassword') + count(kinds, 'locked')).toBe(12);
    const after = await row(u.id);
    expect(after.lockedUntil).toBeNull();
    expect(after.failedLoginCount).toBe(0);
    expect(await liveSessions(u.id)).toBe(1);
    expect(kindOf(await changePw(s, TEST_PASSWORD, 'yeu'))).toBe('newPassword');
  });

  it('hai thiết bị đăng nhập ĐÚNG cùng lúc (5 vòng) → cả hai đều thành công, không khóa, bộ đếm về 0', async () => {
    const u = await makeUser('BNC_VIEWER');
    for (let round = 0; round < 5; round++) {
      const [a, b] = await Promise.all([login(app, u.username, TEST_PASSWORD), login(app, u.username, TEST_PASSWORD)]);
      expect(a.res.status).toBe(200);
      expect(b.res.status).toBe(200);
      const r = await row(u.id);
      expect(r.failedLoginCount).toBe(0);
      expect(r.lockedUntil).toBeNull();
    }
    expect(await sessions(u.id)).toBe(10);
  });

  it('5 lần đăng nhập ĐÚNG cùng lúc (bằng ngưỡng) → tất cả thành công', async () => {
    const u = await makeUser('BNC_VIEWER');
    const rs = await Promise.all(Array.from({ length: MAX }, () => login(app, u.username, TEST_PASSWORD)));
    for (const r of rs) expect(r.res.status).toBe(200);
    expect((await row(u.id)).failedLoginCount).toBe(0);
  });

  it('(4 lần sai + 1 lần đúng) × 3 vòng tuần tự → không bao giờ khóa', async () => {
    const u = await makeUser('BNC_VIEWER');
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < MAX - 1; i++) expect((await login(app, u.username, `${WRONG}${i}`)).res.status).toBe(401);
      expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(200);
      expect((await row(u.id)).failedLoginCount).toBe(0);
    }
    expect((await row(u.id)).lockedUntil).toBeNull();
  });

  it('[INFO-18] ghi nhận hành vi: nhiều hơn 5 lần đăng nhập ĐÚNG cùng lúc → ít nhất 5 lần thành công, phần còn lại có thể nhận 401 tạm thời (lý do LOCKED) nhưng KHÔNG gây khóa; thử lại là được', async () => {
    const u = await makeUser('BNC_VIEWER');
    const rs = await Promise.all(Array.from({ length: 8 }, () => login(app, u.username, TEST_PASSWORD)));
    const ok = rs.filter((r) => r.res.status === 200).length;
    expect(ok).toBeGreaterThanOrEqual(MAX);
    for (const r of rs) if (r.res.status !== 200) expect(r.res.body).toEqual(GENERIC_401);
    const after = await row(u.id);
    expect(after.lockedUntil).toBeNull();
    expect(after.failedLoginCount).toBe(0);
    const reasons = await failureReasons(u.id);
    expect(Object.keys(reasons).filter((k) => k !== 'LOCKED')).toEqual([]);
    expect(reasons.LOCKED ?? 0).toBe(8 - ok);
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(200);
  });

  it('[INFO-18] ghi nhận hành vi: đã có 4 lần sai, hai thiết bị đăng nhập ĐÚNG cùng lúc → ít nhất một bên thành công, bên kia có thể nhận 401 tạm thời; không khóa, thử lại là được', async () => {
    const u = await makeUser('BNC_VIEWER');
    await prisma.user.update({ where: { id: u.id }, data: { failedLoginCount: MAX - 1 } });
    const rs = await Promise.all([login(app, u.username, TEST_PASSWORD), login(app, u.username, TEST_PASSWORD)]);
    expect(rs.filter((r) => r.res.status === 200).length).toBeGreaterThanOrEqual(1);
    for (const r of rs) if (r.res.status !== 200) expect(r.res.body).toEqual(GENERIC_401);
    const after = await row(u.id);
    expect(after.lockedUntil).toBeNull();
    expect(after.failedLoginCount).toBe(0);
    expect((await login(app, u.username, TEST_PASSWORD)).res.status).toBe(200);
  });
});

// ---------------------------------------------------------------------------------------------
describe('26 (B4) — nhánh không giữ chỗ không đụng tới bộ đếm, vẫn đúng một lần verify giả', () => {
  async function expectUntouched(u: TestUser, reason: string): Promise<void> {
    await prisma.user.update({ where: { id: u.id }, data: { failedLoginCount: 3 } });
    const before = await row(u.id);
    argon.calls.length = 0;
    const rs = [];
    for (let i = 0; i < 7; i++) rs.push(await login(app, u.username, `${WRONG}${i}`));
    rs.push(await login(app, u.username, TEST_PASSWORD));
    rs.push(...(await Promise.all(Array.from({ length: 10 }, (_, i) => login(app, u.username, `${WRONG}p${i}`)))));
    for (const r of rs) {
      expect(r.res.status).toBe(401);
      expect(r.res.body).toEqual(GENERIC_401);
    }
    const after = await row(u.id);
    expect(after.failedLoginCount).toBe(3);
    expect(after.lockedUntil).toBeNull();
    expect(after.updatedAt.getTime()).toBe(before.updatedAt.getTime());
    expect(after.lastLoginAt).toBeNull();
    expect(realCalls(u)).toHaveLength(0);
    expect(argon.calls).toHaveLength(rs.length);
    expect(await failureReasons(u.id)).toEqual({ [reason]: rs.length });
    expect(await sessions(u.id)).toBe(0);
  }

  it('tài khoản bị vô hiệu hóa: 18 lần thử (sai, đúng, đồng thời) → bộ đếm, khóa, updatedAt không đổi; lý do INACTIVE', async () => {
    await expectUntouched(await makeUser('BNC_VIEWER', { isActive: false }), 'INACTIVE');
  });

  it('tài khoản của đơn vị ngừng hoạt động (13.16): như trên; lý do UNIT_INACTIVE', async () => {
    const type = await makeUnitType();
    const unit = await makeUnit(type.id, { isActive: false });
    await expectUntouched(await makeUser('UNIT_USER', { unitId: unit.id }), 'UNIT_INACTIVE');
  });

  it('tên đăng nhập không tồn tại: không dòng User nào bị sửa; mỗi lần một verify giả và một bản ghi UNKNOWN_USER', async () => {
    const snapshot = async () => (await prisma.user.findMany({ orderBy: { id: 'asc' }, select: { id: true, failedLoginCount: true, lockedUntil: true, updatedAt: true } })).map((r) => JSON.stringify(r));
    const before = await snapshot();
    const auditsBefore = await prisma.auditLog.count({ where: { action: 'auth.login.failure' } });
    argon.calls.length = 0;
    const rs = await Promise.all(Array.from({ length: 12 }, (_, i) => login(app, 'khong.co.ai.ten.nay', `${WRONG}${i}`)));
    for (const r of rs) expect(r.res.body).toEqual(GENERIC_401);
    expect(await snapshot()).toEqual(before);
    expect(argon.calls).toHaveLength(12);
    const rows = await prisma.auditLog.findMany({ where: { action: 'auth.login.failure', actorUsername: 'khong.co.ai.ten.nay' } });
    expect(rows).toHaveLength(12);
    expect((await prisma.auditLog.count({ where: { action: 'auth.login.failure' } })) - auditsBefore).toBe(12);
    for (const r of rows) {
      expect(r.detail).toEqual({ reason: 'UNKNOWN_USER' });
      expect(r.entityId).toBeNull();
    }
  });

  it('tiêm SQL qua tên đăng nhập/mật khẩu không ảnh hưởng tới câu lệnh giữ chỗ: không dòng nào bị khóa hay cộng bộ đếm ngoài tài khoản bị thử', async () => {
    const victim = await makeUser('BNC_VIEWER');
    const other = await makeUser('BNC_VIEWER');
    const payloads = [`' OR '1'='1`, `x'; UPDATE "User" SET "failedLoginCount"=99; --`, `') OR ("lockedUntil" IS NULL) --`, `\${1}::int`, `1; SELECT pg_sleep(3)`];
    const t0 = Date.now();
    for (const p of payloads) {
      expect((await login(app, victim.username, p)).res.status).toBe(401);
      expect((await login(app, p.slice(0, 50), TEST_PASSWORD)).res.status).not.toBe(200);
    }
    expect(Date.now() - t0).toBeLessThan(2500);
    const v = await row(victim.id);
    expect(isLocked(v)).toBe(true); // đúng 5 lần sai trên chính tài khoản bị thử
    expect(v.failedLoginCount).toBe(0);
    const o = await row(other.id);
    expect(o.failedLoginCount).toBe(0);
    expect(o.lockedUntil).toBeNull();
    expect(await prisma.user.count({ where: { failedLoginCount: { gte: 99 } } })).toBe(0);
    expect((await login(app, other.username, TEST_PASSWORD)).res.status).toBe(200);
  });
});

// ---------------------------------------------------------------------------------------------
describe('26 — câu SQL giữ chỗ đúng với mọi múi giờ của phiên CSDL', () => {
  it.each(['Asia/Ho_Chi_Minh', 'America/Los_Angeles'])('phiên CSDL đặt TimeZone=%s: khóa, hết khóa và ngưỡng 2 phút của nhánh phục hồi vẫn tính theo UTC đúng', async (tz) => {
    const g = globalThis as unknown as { __bncPrisma?: unknown };
    const saved = g.__bncPrisma;
    delete g.__bncPrisma;
    vi.stubEnv('PGOPTIONS', `-c TimeZone=${tz}`);
    vi.resetModules();
    const { createApp } = await import('@/api/app');
    const db = await import('@/models/db');
    try {
      const shown = await db.prisma.$queryRaw<Array<{ tz: string }>>`SELECT current_setting('TimeZone') AS tz`;
      expect(shown[0]!.tz).toBe(tz); // đối chứng: kết nối của ứng dụng thật sự chạy ở múi giờ khác UTC
      const a2 = createApp({ logging: false, staticDir: NO_STATIC, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });

      // 5 lần sai → khóa đúng 15 phút tính theo UTC; lần thứ 6 đúng bị từ chối.
      const u = await makeUser('BNC_VIEWER');
      for (let i = 0; i < MAX; i++) expect((await login(a2, u.username, `${WRONG}${i}`)).res.status).toBe(401);
      const locked = await row(u.id);
      const remaining = locked.lockedUntil!.getTime() - Date.now();
      expect(remaining).toBeGreaterThan(LOCK_MS - 30_000);
      expect(remaining).toBeLessThanOrEqual(LOCK_MS);
      expect(locked.failedLoginCount).toBe(0);
      expect((await login(a2, u.username, TEST_PASSWORD)).res.status).toBe(401);
      // Khóa còn 1 giờ (nhỏ hơn độ lệch múi giờ) vẫn là ĐANG khóa.
      await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() + 3_600_000) } });
      expect((await login(a2, u.username, TEST_PASSWORD)).res.status).toBe(401);
      // Khóa vừa hết hạn 1 giây là ĐÃ hết khóa.
      await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() - 1000) } });
      expect((await login(a2, u.username, TEST_PASSWORD)).res.status).toBe(200);

      // Lượt giữ chỗ ghi updatedAt đúng UTC.
      const v = await makeUser('BNC_VIEWER');
      await login(a2, v.username, WRONG);
      const touched = await row(v.id);
      expect(touched.failedLoginCount).toBe(1);
      expect(Math.abs(Date.now() - touched.updatedAt.getTime())).toBeLessThan(30_000);

      // Nhánh phục hồi: 30 giây chưa phải "cũ"; 3 phút là "cũ".
      const s = await makeUser('BNC_VIEWER');
      await makeStuck(s, 30_000);
      expect((await login(a2, s.username, TEST_PASSWORD)).res.status).toBe(401);
      expect((await row(s.id)).lockedUntil).toBeNull();
      await makeStuck(s, 180_000);
      expect((await login(a2, s.username, TEST_PASSWORD)).res.status).toBe(401);
      const healed = await row(s.id);
      const healedRemaining = healed.lockedUntil!.getTime() - Date.now();
      expect(healedRemaining).toBeGreaterThan(LOCK_MS - 30_000);
      expect(healedRemaining).toBeLessThanOrEqual(LOCK_MS);
    } finally {
      await db.prisma.$disconnect();
      g.__bncPrisma = saved;
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

// Dùng `errorCode` để giữ một khẳng định trực tiếp về mã lỗi của nhánh "tạm khóa".
describe('26 — mã lỗi của nhánh "tạm khóa" ở đổi mật khẩu', () => {
  it('là 400 VALIDATION_ERROR tại currentPassword (không dùng 401/429 để client không bị đẩy về trang đăng nhập)', async () => {
    const u = await makeUser('BNC_VIEWER');
    const s = await sessionFor(u);
    await prisma.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() + 60_000) } });
    const res = await changePw(s, TEST_PASSWORD, TEST_PASSWORD_2);
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect((res.body as ErrBody).error?.details).toEqual([{ path: 'currentPassword', message: LOCKED_MESSAGE }]);
    expect(argon.calls).toHaveLength(0);
  });
});
