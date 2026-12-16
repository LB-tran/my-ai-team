/**
 * NHÓM 11 — NHẬT KÝ HỆ THỐNG (ARCHITECTURE.md mục 8.11).
 *  - Mỗi hành động nghiệp vụ ghi ĐÚNG MỘT bản ghi AuditLog với đúng mã hành động, người thực hiện, đối tượng.
 *  - Thao tác đọc và thao tác thất bại/bị từ chối không ghi nhật ký nghiệp vụ.
 *  - Không bản ghi nào (trong CSDL lẫn qua API) chứa mật khẩu, token phiên, CSRF token, hash.
 *  - Log HTTP (pino) không chứa cookie, token, mật khẩu, query string.
 */
import { createHash } from 'node:crypto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Role } from '@/core/domain';
import { AUDIT_ACTIONS } from '@/core/domain';
import { validatePasswordPolicy } from '@/auth/password';
import { TEST_PASSWORD, TEST_PASSWORD_2, actorOf, makeUser, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { ENDPOINTS, EndpointCtx } from '../helpers/endpoints';
import { NO_STATIC, call, errorCode, login, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let ctx: EndpointCtx;
const sessions = {} as Record<Role, Sess>;
const userOf = {} as Record<Role, { id: string; username: string }>;
/** Mọi bí mật phát sinh trong quá trình chạy — không được xuất hiện ở bất kỳ bản ghi nhật ký nào. */
const secrets = new Set<string>([TEST_PASSWORD, TEST_PASSWORD_2]);
const WRONG_PASSWORD = 'Sai-Mat-Khau#2026aB';

/** Mã hành động chép tay từ ARCHITECTURE.md mục 8 (dòng "Mã hành động nhật ký"). */
const SPEC_ACTIONS = [
  'auth.login.success',
  'auth.login.failure',
  'auth.logout',
  'auth.password.change',
  'user.create',
  'user.update',
  'user.reset_password',
  'user.unlock',
  'unit_type.create',
  'unit_type.update',
  'unit.create',
  'unit.update',
  'field.create',
  'field.update',
  'indicator.create',
  'indicator.update',
  'template.create',
  'template.update',
  'template.set_indicators',
  'template.set_assignments',
  'period.create',
  'period.update',
  'period.open',
  'period.close',
  'period.reopen',
  'period.sync_units',
  'report.submit',
  'report.withdraw',
  'report.approve',
  'report.return',
  'aggregation.export',
];

/** Endpoint → mã hành động phải ghi (null = không ghi nhật ký). Chép tay theo mục 8.11. */
const EXPECTED: Record<string, string | null> = {
  'GET /auth/me': null,
  'POST /auth/logout': 'auth.logout',
  'POST /auth/change-password': 'auth.password.change',
  'GET /users': null,
  'POST /users': 'user.create',
  'GET /users/:id': null,
  'PATCH /users/:id': 'user.update',
  'POST /users/:id/reset-password': 'user.reset_password',
  'POST /users/:id/unlock': 'user.unlock',
  'GET /unit-types': null,
  'POST /unit-types': 'unit_type.create',
  'PATCH /unit-types/:id': 'unit_type.update',
  'GET /units': null,
  'POST /units': 'unit.create',
  'GET /units/:id': null,
  'PATCH /units/:id': 'unit.update',
  'GET /fields': null,
  'POST /fields': 'field.create',
  'PATCH /fields/:id': 'field.update',
  'GET /indicators': null,
  'POST /indicators': 'indicator.create',
  'PATCH /indicators/:id': 'indicator.update',
  'GET /templates': null,
  'POST /templates': 'template.create',
  'GET /templates/:id': null,
  'PATCH /templates/:id': 'template.update',
  'PUT /templates/:id/indicators': 'template.set_indicators',
  'PUT /templates/:id/assignments': 'template.set_assignments',
  'GET /periods': null,
  'POST /periods': 'period.create',
  'GET /periods/:id': null,
  'PATCH /periods/:id': 'period.update',
  'POST /periods/:id/open': 'period.open',
  'POST /periods/:id/close': 'period.close',
  'POST /periods/:id/reopen': 'period.reopen',
  'POST /periods/:id/sync-units': 'period.sync_units',
  'GET /periods/:id/progress': null,
  'GET /reports': null,
  'GET /reports/:id': null,
  'PUT /reports/:id/values': null, // lưu nháp: không có mã hành động trong mục 8 (lịch sử nằm ở ReportHistory)
  'POST /reports/:id/submit': 'report.submit',
  'POST /reports/:id/withdraw': 'report.withdraw',
  'POST /reports/:id/approve': 'report.approve',
  'POST /reports/:id/return': 'report.return',
  'GET /aggregation/periods/:periodId': null,
  'GET /aggregation/range': null,
  'GET /aggregation/trend': null,
  'GET /aggregation/periods/:periodId/export': 'aggregation.export',
  'GET /aggregation/range/export': 'aggregation.export',
  'GET /dashboard': null,
  'GET /audit-logs': null,
  'GET /healthz': null,
};

type AuditRow = Awaited<ReturnType<typeof prisma.auditLog.findMany>>[number];

async function auditIds(): Promise<Set<string>> {
  return new Set((await prisma.auditLog.findMany({ select: { id: true } })).map((r) => r.id));
}

/** Chạy `fn` và trả các bản ghi nhật ký MỚI phát sinh. */
async function newAudits<T>(fn: () => Promise<T>): Promise<{ result: T; rows: AuditRow[] }> {
  const before = await auditIds();
  const result = await fn();
  const rows = (await prisma.auditLog.findMany({ orderBy: { createdAt: 'asc' } })).filter((r) => !before.has(r.id));
  return { result, rows };
}

function collectKeys(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) for (const v of value) collectKeys(v, out);
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out.push(k);
      collectKeys(v, out);
    }
  }
  return out;
}

async function allSecrets(): Promise<string[]> {
  const users = await prisma.user.findMany({ select: { passwordHash: true } });
  const sess = await prisma.session.findMany({ select: { tokenHash: true, csrfToken: true } });
  return [...secrets, ...users.map((u) => u.passwordHash), ...sess.flatMap((s) => [s.tokenHash, s.csrfToken])].filter((s) => s.length >= 8);
}

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  ctx = new EndpointCtx(w);
  const users: Record<Role, { id: string; username: string }> = { ADMIN: w.admin, BNC_OFFICER: w.officer, BNC_VIEWER: w.viewer, UNIT_USER: w.userA };
  for (const role of Object.keys(users) as Role[]) {
    userOf[role] = users[role];
    sessions[role] = await sessionFor(users[role]);
    secrets.add(sessions[role].token);
    secrets.add(sessions[role].csrf);
  }
});

// ---------------------------------------------------------------------------------------------
describe('Danh mục mã hành động', () => {
  it('AUDIT_ACTIONS trong mã nguồn khớp đúng danh sách mục 8 của kiến trúc', () => {
    expect([...AUDIT_ACTIONS].sort()).toEqual([...SPEC_ACTIONS].sort());
  });

  it('bảng kỳ vọng phủ mọi endpoint và mọi mã hành động (trừ 2 mã đăng nhập kiểm riêng)', () => {
    expect(Object.keys(EXPECTED).sort()).toEqual(ENDPOINTS.map((e) => e.name).sort());
    const covered = new Set(Object.values(EXPECTED).filter((a): a is string => a !== null));
    covered.add('auth.login.success');
    covered.add('auth.login.failure');
    expect([...covered].sort()).toEqual([...SPEC_ACTIONS].sort());
  });
});

// ---------------------------------------------------------------------------------------------
describe('Mỗi hành động thành công ghi đúng MỘT bản ghi; thao tác đọc không ghi', () => {
  it.each(ENDPOINTS.map((e) => [e.name, e] as const))('%s', async (_name, ep) => {
    const role: Role | null = ep.allow === 'PUBLIC' ? null : ep.allow[0]!;
    const prepared = await ep.prepare(ctx, role);
    const sess = prepared.sess ?? (role ? sessions[role] : null);
    if (prepared.sess) {
      secrets.add(prepared.sess.token);
      secrets.add(prepared.sess.csrf);
    }
    const { result: res, rows } = await newAudits(() => call(app, ep.method, prepared.url, { sess, body: prepared.body }));
    expect(res.status).toBe(ep.success);
    const body = res.body as { data?: { id?: string; temporaryPassword?: string; user?: { id?: string } } };
    if (body?.data?.temporaryPassword) secrets.add(body.data.temporaryPassword);

    const expected = EXPECTED[ep.name];
    if (expected === null) {
      expect(rows).toEqual([]);
      return;
    }
    expect(rows.map((r) => r.action)).toEqual([expected]);
    const row = rows[0]!;
    // Người thực hiện: đúng chủ phiên, có IP và user-agent.
    const actorId = prepared.sess ? prepared.sess.userId : userOf[role!].id;
    expect(row.actorId).toBe(actorId);
    const actor = await prisma.user.findUniqueOrThrow({ where: { id: actorId } });
    expect(row.actorUsername).toBe(actor.username);
    expect(row.ip).toMatch(/^[0-9a-f.:]+$/i);
    expect(typeof row.entityType).toBe('string');
    expect(row.entityType).not.toBe('');
    expect(row.entityId).toBeTruthy();
    // Đối tượng: khớp id trên URL (thao tác trên đối tượng có sẵn) hoặc id trong phản hồi (tạo mới).
    const urlId = /^\/api\/(?:users|unit-types|units|fields|indicators|templates|periods|reports)\/([^/?]+)/.exec(prepared.url)?.[1];
    const exportPeriodId = /^\/api\/aggregation\/periods\/([^/?]+)\/export/.exec(prepared.url)?.[1];
    if (urlId) expect(row.entityId).toBe(urlId);
    else if (exportPeriodId) expect(row.entityId).toBe(exportPeriodId);
    else if (ep.name === 'POST /users') expect(row.entityId).toBe(body.data!.user!.id);
    else if (ep.name === 'POST /auth/logout') expect(row.entityId).toBe(prepared.sess!.sessionId);
    else if (ep.name === 'POST /auth/change-password') expect(row.entityId).toBe(prepared.sess!.userId);
    else if (ep.name === 'GET /aggregation/range/export') expect(row.entityId).toBe(w.template.id);
    else expect(row.entityId).toBe(body.data!.id);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Nhật ký đăng nhập', () => {
  it('đăng nhập thành công: đúng 1 bản ghi auth.login.success, đối tượng là id phiên (không phải token)', async () => {
    const { result, rows } = await newAudits(() => login(app, 'chuyenvien.test', TEST_PASSWORD, { 'User-Agent': 'Trinh-Duyet-Kiem-Thu/1.0' }));
    expect(result.res.status).toBe(200);
    secrets.add(result.sess!.token);
    secrets.add(result.sess!.csrf);
    expect(rows.map((r) => r.action)).toEqual(['auth.login.success']);
    const row = rows[0]!;
    expect(row.actorId).toBe(w.officer.id);
    expect(row.actorUsername).toBe('chuyenvien.test');
    expect(row.userAgent).toBe('Trinh-Duyet-Kiem-Thu/1.0');
    expect(row.entityType).toBe('Session');
    const session = await prisma.session.findUniqueOrThrow({ where: { tokenHash: createHash('sha256').update(result.sess!.token).digest('hex') } });
    expect(row.entityId).toBe(session.id);
    expect(JSON.stringify(row)).not.toContain(result.sess!.token);
  });

  it('sai mật khẩu: đúng 1 bản ghi auth.login.failure có lý do, KHÔNG chứa mật khẩu đã thử', async () => {
    const { result, rows } = await newAudits(() => login(app, 'chuyenvien.test', WRONG_PASSWORD));
    expect(result.res.status).toBe(401);
    expect(rows.map((r) => r.action)).toEqual(['auth.login.failure']);
    const row = rows[0]!;
    expect(row.actorId).toBeNull();
    expect(row.actorUsername).toBe('chuyenvien.test');
    expect(row.entityType).toBe('User');
    expect(row.entityId).toBe(w.officer.id);
    expect(row.detail).toEqual({ reason: 'BAD_PASSWORD' });
    expect(JSON.stringify(row)).not.toContain(WRONG_PASSWORD);
    await prisma.user.update({ where: { id: w.officer.id }, data: { failedLoginCount: 0, lockedUntil: null } });
  });

  it('tài khoản không tồn tại / bị vô hiệu / đang khóa: mỗi lần đúng 1 bản ghi với lý do thật (chỉ lưu ở nhật ký)', async () => {
    const unknown = await newAudits(() => login(app, 'Khong.Ton.Tai', WRONG_PASSWORD));
    expect(unknown.result.res.status).toBe(401);
    expect(unknown.rows).toHaveLength(1);
    expect(unknown.rows[0]).toMatchObject({ action: 'auth.login.failure', actorId: null, actorUsername: 'khong.ton.tai', entityId: null, detail: { reason: 'UNKNOWN_USER' } });

    const inactive = await makeUser('BNC_VIEWER', { isActive: false });
    const r1 = await newAudits(() => login(app, inactive.username, TEST_PASSWORD));
    expect(r1.result.res.status).toBe(401);
    expect(r1.rows).toHaveLength(1);
    expect(r1.rows[0]).toMatchObject({ action: 'auth.login.failure', entityId: inactive.id, detail: { reason: 'INACTIVE' } });

    const locked = await makeUser('BNC_VIEWER');
    await prisma.user.update({ where: { id: locked.id }, data: { lockedUntil: new Date(Date.now() + 600_000) } });
    const r2 = await newAudits(() => login(app, locked.username, TEST_PASSWORD));
    expect(r2.result.res.status).toBe(401);
    expect(r2.rows).toHaveLength(1);
    expect(r2.rows[0]).toMatchObject({ action: 'auth.login.failure', entityId: locked.id, detail: { reason: 'LOCKED' } });
    // Lý do thật không lộ ra phản hồi.
    for (const r of [unknown.result.res, r1.result.res, r2.result.res]) expect(r.text).not.toMatch(/UNKNOWN_USER|INACTIVE|LOCKED|BAD_PASSWORD/);
  });

  it('lần sai thứ 5 gây khóa: bản ghi có locked=true', async () => {
    const victim = await makeUser('BNC_VIEWER');
    const all: AuditRow[] = [];
    for (let i = 0; i < 5; i++) all.push(...(await newAudits(() => login(app, victim.username, WRONG_PASSWORD))).rows);
    expect(all.map((r) => r.action)).toEqual(Array(5).fill('auth.login.failure'));
    expect(all.slice(0, 4).every((r) => JSON.stringify(r.detail) === JSON.stringify({ reason: 'BAD_PASSWORD' }))).toBe(true);
    expect(all[4]!.detail).toEqual({ reason: 'BAD_PASSWORD', locked: true });
  });
});

// ---------------------------------------------------------------------------------------------
describe('Thao tác thất bại / bị từ chối KHÔNG ghi nhật ký nghiệp vụ', () => {
  it('lỗi nghiệp vụ (409/404/400) không để lại bản ghi nào', async () => {
    const draft = await ctx.freshReport('DRAFT');
    const openPeriod = await ctx.freshPeriod('OPEN');
    const cases: Array<[string, () => ReturnType<typeof call>, number]> = [
      ['trùng mã lĩnh vực', () => call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: { code: 'LV1', name: 'Trùng' } }), 409],
      ['trùng tên đăng nhập', () => call(app, 'POST', '/api/users', { sess: sessions.ADMIN, body: { username: 'quantri.test', fullName: 'x', role: 'ADMIN' } }), 409],
      ['gửi báo cáo sai phiên bản', () => call(app, 'POST', `/api/reports/${draft.id}/submit`, { sess: sessions.UNIT_USER, body: { version: draft.version + 7 } }), 409],
      ['duyệt báo cáo chưa gửi', () => call(app, 'POST', `/api/reports/${draft.id}/approve`, { sess: sessions.BNC_OFFICER, body: {} }), 409],
      ['trả báo cáo chưa gửi', () => call(app, 'POST', `/api/reports/${draft.id}/return`, { sess: sessions.BNC_OFFICER, body: { reason: 'Đề nghị rà soát lại số liệu.' } }), 409],
      ['rút báo cáo chưa gửi', () => call(app, 'POST', `/api/reports/${draft.id}/withdraw`, { sess: sessions.UNIT_USER, body: {} }), 409],
      ['mở kỳ đang mở', () => call(app, 'POST', `/api/periods/${openPeriod.id}/open`, { sess: sessions.BNC_OFFICER, body: {} }), 409],
      ['mở lại kỳ đang mở', () => call(app, 'POST', `/api/periods/${openPeriod.id}/reopen`, { sess: sessions.BNC_OFFICER, body: {} }), 409],
      ['đặt lại mật khẩu người không tồn tại', () => call(app, 'POST', '/api/users/khongtontai/reset-password', { sess: sessions.ADMIN, body: {} }), 404],
      ['mở khóa người không tồn tại', () => call(app, 'POST', '/api/users/khongtontai/unlock', { sess: sessions.ADMIN, body: {} }), 404],
      ['xuất kỳ không tồn tại', () => call(app, 'GET', '/api/aggregation/periods/khongtontai/export', { sess: sessions.ADMIN }), 404],
      ['dữ liệu không hợp lệ', () => call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, body: { code: '', name: '' } }), 400],
      ['trả báo cáo thiếu lý do', () => call(app, 'POST', `/api/reports/${draft.id}/return`, { sess: sessions.BNC_OFFICER, body: {} }), 400],
    ];
    for (const [label, run, status] of cases) {
      const { result, rows } = await newAudits(run);
      expect(result.status, label).toBe(status);
      expect(rows, label).toEqual([]);
    }
  });

  it('bị từ chối (401 chưa đăng nhập, 403 sai vai trò, 403 thiếu CSRF, 404 IDOR) không ghi nhật ký', async () => {
    const submitted = await ctx.freshReport('SUBMITTED'); // của đơn vị A
    const sB = await sessionFor(w.userB);
    const cases: Array<[string, () => ReturnType<typeof call>, number]> = [
      ['chưa đăng nhập', () => call(app, 'POST', '/api/fields', { body: { code: 'AUD_X1', name: 'x' } }), 401],
      ['sai vai trò', () => call(app, 'POST', '/api/fields', { sess: sessions.BNC_VIEWER, body: { code: 'AUD_X2', name: 'x' } }), 403],
      ['đơn vị duyệt báo cáo', () => call(app, 'POST', `/api/reports/${submitted.id}/approve`, { sess: sessions.UNIT_USER, body: {} }), 403],
      ['thiếu CSRF', () => call(app, 'POST', '/api/fields', { sess: sessions.ADMIN, csrf: false, body: { code: 'AUD_X3', name: 'x' } }), 403],
      ['đơn vị khác rút báo cáo', () => call(app, 'POST', `/api/reports/${submitted.id}/withdraw`, { sess: sB, body: {} }), 404],
      ['xuất tệp sai vai trò', () => call(app, 'GET', `/api/aggregation/periods/${submitted.periodId}/export`, { sess: sessions.UNIT_USER }), 403],
      ['xem nhật ký sai vai trò', () => call(app, 'GET', '/api/audit-logs', { sess: sessions.BNC_OFFICER }), 403],
    ];
    for (const [label, run, status] of cases) {
      const { result, rows } = await newAudits(run);
      expect(result.status, label).toBe(status);
      expect(rows, label).toEqual([]);
    }
    expect(await prisma.field.count({ where: { code: { startsWith: 'AUD_X' } } })).toBe(0);
  });

  it('đổi mật khẩu sai mật khẩu hiện tại: không có bản ghi auth.password.change', async () => {
    const u = await makeUser('BNC_VIEWER');
    const s = await sessionFor(u);
    const { result, rows } = await newAudits(() => call(app, 'POST', '/api/auth/change-password', { sess: s, body: { currentPassword: WRONG_PASSWORD, newPassword: TEST_PASSWORD_2 } }));
    expect(result.status).toBe(400);
    expect(errorCode(result)).toBe('VALIDATION_ERROR');
    expect(rows.filter((r) => r.action === 'auth.password.change')).toEqual([]);
    expect(JSON.stringify(rows)).not.toContain(WRONG_PASSWORD);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Không có bí mật trong nhật ký', () => {
  it('tạo người dùng / đặt lại mật khẩu: mật khẩu tạm KHÔNG nằm trong nhật ký', async () => {
    const created = await newAudits(() => call(app, 'POST', '/api/users', { sess: sessions.ADMIN, body: { username: 'nhatky.moi', fullName: 'Người dùng nhật ký', role: 'BNC_VIEWER' } }));
    expect(created.result.status).toBe(201);
    const temp1 = (created.result.body as { data: { temporaryPassword: string; user: { id: string } } }).data.temporaryPassword;
    expect(temp1.length).toBeGreaterThanOrEqual(12);
    secrets.add(temp1);
    expect(created.rows).toHaveLength(1);
    expect(JSON.stringify(created.rows)).not.toContain(temp1);

    const userId = (created.result.body as { data: { user: { id: string } } }).data.user.id;
    const reset = await newAudits(() => call(app, 'POST', `/api/users/${userId}/reset-password`, { sess: sessions.ADMIN, body: {} }));
    expect(reset.result.status).toBe(200);
    const temp2 = (reset.result.body as { data: { temporaryPassword: string } }).data.temporaryPassword;
    secrets.add(temp2);
    expect(temp2).not.toBe(temp1);
    expect(reset.rows).toHaveLength(1);
    expect(JSON.stringify(reset.rows)).not.toContain(temp2);
  });

  it('toàn bộ bảng AuditLog: không chứa mật khẩu, token phiên, CSRF token, hash mật khẩu, hash token', async () => {
    const rows = await prisma.auditLog.findMany();
    expect(rows.length).toBeGreaterThan(40);
    const dump = JSON.stringify(rows);
    const list = await allSecrets();
    expect(list.length).toBeGreaterThan(20);
    for (const secret of list) expect(dump.includes(secret), `bí mật bị ghi vào nhật ký: ${secret.slice(0, 6)}…`).toBe(false);
    expect(dump).not.toContain('$argon2');
    // Không có khóa nhạy cảm trong detail.
    const keys = rows.flatMap((r) => collectKeys(r.detail));
    expect(keys.filter((k) => /pass(word)?|pwd|token|secret|cookie|csrf|hash|authorization/i.test(k))).toEqual([]);
  });

  it('GET /api/audit-logs: đúng cấu trúc DTO, không lộ user-agent/bí mật, duyệt hết mọi trang', async () => {
    const total = await prisma.auditLog.count();
    const list = await allSecrets();
    let seen = 0;
    for (let page = 1; seen < total; page++) {
      const res = await call(app, 'GET', `/api/audit-logs?page=${page}&pageSize=100`, { sess: sessions.ADMIN });
      expect(res.status).toBe(200);
      const body = res.body as { data: Array<Record<string, unknown>>; meta: { page: number; pageSize: number; total: number } };
      expect(body.meta).toEqual({ page, pageSize: 100, total });
      expect(body.data.length).toBeGreaterThan(0);
      for (const item of body.data) {
        expect(Object.keys(item).sort()).toEqual(['action', 'actor', 'actorUsername', 'createdAt', 'detail', 'entityId', 'entityType', 'id', 'ip']);
        if (item.actor !== null) expect(Object.keys(item.actor as object).sort()).toEqual(['fullName', 'id', 'username']);
      }
      for (const secret of list) expect(res.text.includes(secret)).toBe(false);
      expect(res.text).not.toContain('$argon2');
      seen += body.data.length;
    }
    expect(seen).toBe(total);
  });
});

// ---------------------------------------------------------------------------------------------
describe('GET /api/audit-logs — lọc, sắp xếp, chỉ đọc', () => {
  it('sắp xếp mới nhất trước; xem nhật ký không tự sinh bản ghi', async () => {
    const { result: res, rows } = await newAudits(() => call(app, 'GET', '/api/audit-logs?pageSize=50', { sess: sessions.ADMIN }));
    expect(res.status).toBe(200);
    expect(rows).toEqual([]);
    const times = (res.body as { data: Array<{ createdAt: string }> }).data.map((d) => Date.parse(d.createdAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('lọc theo actorId, action (chính xác và tiền tố kết thúc bằng dấu chấm)', async () => {
    const byActor = await call(app, 'GET', `/api/audit-logs?actorId=${w.userA.id}&pageSize=100`, { sess: sessions.ADMIN });
    const actorRows = (byActor.body as { data: Array<{ actor: { id: string } | null; action: string }>; meta: { total: number } });
    expect(actorRows.meta.total).toBe(await prisma.auditLog.count({ where: { actorId: w.userA.id } }));
    expect(actorRows.meta.total).toBeGreaterThan(0);
    expect(actorRows.data.every((d) => d.actor?.id === w.userA.id)).toBe(true);

    const exact = await call(app, 'GET', '/api/audit-logs?action=report.submit&pageSize=100', { sess: sessions.ADMIN });
    const exactBody = exact.body as { data: Array<{ action: string }>; meta: { total: number } };
    expect(exactBody.meta.total).toBe(await prisma.auditLog.count({ where: { action: 'report.submit' } }));
    expect(exactBody.meta.total).toBeGreaterThan(0);
    expect(exactBody.data.every((d) => d.action === 'report.submit')).toBe(true);

    const prefix = await call(app, 'GET', '/api/audit-logs?action=period.&pageSize=100', { sess: sessions.ADMIN });
    const prefixBody = prefix.body as { data: Array<{ action: string }>; meta: { total: number } };
    expect(prefixBody.meta.total).toBe(await prisma.auditLog.count({ where: { action: { startsWith: 'period.' } } }));
    expect(new Set(prefixBody.data.map((d) => d.action)).size).toBeGreaterThan(1);
    expect(prefixBody.data.every((d) => d.action.startsWith('period.'))).toBe(true);

    // Khớp CHÍNH XÁC (không kết thúc bằng dấu chấm): ký tự đại diện SQL không được hiểu là mẫu LIKE.
    for (const pattern of ['%25', '_', 'report%25', 'report.submi_', '%25submit']) {
      const res = await call(app, 'GET', `/api/audit-logs?action=${pattern}`, { sess: sessions.ADMIN });
      expect(res.status, pattern).toBe(200);
      expect((res.body as { meta: { total: number } }).meta.total, pattern).toBe(0);
    }
    // Chế độ tiền tố: tham số luôn được truyền dạng tham số hóa (không phải nối chuỗi SQL) — payload chèn lệnh vô hại.
    // Ghi chú: Prisma `startsWith` không escape `%`/`_` nên "%." khớp như mẫu LIKE; chỉ ảnh hưởng bộ lọc của ADMIN
    // trên dữ liệu ADMIN vốn được xem toàn bộ → ghi nhận mức "Thông tin" trong AUDIT.md, không phải lỗ hổng.
    const total = await prisma.auditLog.count();
    for (const payload of ["'%20OR%201=1--.", "report.'%3B%20DROP%20TABLE%20%22AuditLog%22%3B--.", "x'))%20UNION%20SELECT%20null--."]) {
      const res = await call(app, 'GET', `/api/audit-logs?action=${payload}`, { sess: sessions.ADMIN });
      expect(res.status, payload).toBe(200);
      expect((res.body as { meta: { total: number } }).meta.total, payload).toBe(0);
    }
    expect(await prisma.auditLog.count()).toBe(total);
  });

  it('lọc theo khoảng thời gian from/to; tham số sai → 400', async () => {
    const total = await prisma.auditLog.count();
    const future = new Date(Date.now() + 86_400_000).toISOString();
    const past = new Date(Date.now() - 86_400_000).toISOString();
    const all = await call(app, 'GET', `/api/audit-logs?from=${encodeURIComponent(past)}&to=${encodeURIComponent(future)}`, { sess: sessions.ADMIN });
    expect((all.body as { meta: { total: number } }).meta.total).toBe(total);
    const none1 = await call(app, 'GET', `/api/audit-logs?from=${encodeURIComponent(future)}`, { sess: sessions.ADMIN });
    expect((none1.body as { meta: { total: number } }).meta.total).toBe(0);
    const none2 = await call(app, 'GET', `/api/audit-logs?to=${encodeURIComponent(past)}`, { sess: sessions.ADMIN });
    expect((none2.body as { meta: { total: number } }).meta.total).toBe(0);
    // actorId chứa payload SQL: truyền tham số hóa → không khớp bản ghi nào (không phải "tất cả").
    const sqli = await call(app, 'GET', '/api/audit-logs?actorId=%27%20OR%201=1--', { sess: sessions.ADMIN });
    expect(sqli.status).toBe(200);
    expect((sqli.body as { meta: { total: number } }).meta.total).toBe(0);
    for (const bad of [`from=${encodeURIComponent(future)}&to=${encodeURIComponent(past)}`, 'from=khong-phai-ngay', `actorId=${'a'.repeat(41)}`, 'pageSize=101', 'la=1', `action=${'a'.repeat(65)}`]) {
      const res = await call(app, 'GET', `/api/audit-logs?${bad}`, { sess: sessions.ADMIN });
      expect(res.status, bad).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('nhật ký chỉ ghi thêm: không có API sửa/xóa/ghi trực tiếp (kể cả ADMIN)', async () => {
    const row = await prisma.auditLog.findFirstOrThrow();
    const before = await prisma.auditLog.count();
    for (const [method, url] of [
      ['POST', '/api/audit-logs'],
      ['PUT', '/api/audit-logs'],
      ['DELETE', '/api/audit-logs'],
      ['PATCH', `/api/audit-logs/${row.id}`],
      ['PUT', `/api/audit-logs/${row.id}`],
      ['DELETE', `/api/audit-logs/${row.id}`],
    ] as const) {
      const res = await call(app, method, url, { sess: sessions.ADMIN, body: { action: 'gia.mao', detail: {} } });
      expect(res.status, `${method} ${url}`).toBe(404);
    }
    expect(await prisma.auditLog.count()).toBe(before);
    expect(await prisma.auditLog.findUniqueOrThrow({ where: { id: row.id } })).toEqual(row);
  });

  it('xóa cứng người dùng (nếu xảy ra ở CSDL) không làm mất nhật ký: vẫn giữ tên đăng nhập', async () => {
    const temp = await makeUser('BNC_OFFICER');
    const s = await sessionFor(temp);
    expect((await call(app, 'POST', '/api/fields', { sess: s, body: { code: 'AUD_KEEP', name: 'Giữ nhật ký' } })).status).toBe(201);
    const log = await prisma.auditLog.findFirstOrThrow({ where: { actorId: temp.id, action: 'field.create' } });
    // Field.createdBy không tham chiếu người dùng → xóa được người dùng; AuditLog.actor là SetNull.
    await prisma.session.deleteMany({ where: { userId: temp.id } });
    await prisma.user.delete({ where: { id: temp.id } });
    const kept = await prisma.auditLog.findUniqueOrThrow({ where: { id: log.id } });
    expect(kept.actorId).toBeNull();
    expect(kept.actorUsername).toBe(temp.username);
    expect(actorOf(temp).username).toBe(temp.username);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Log HTTP (pino) không chứa bí mật', () => {
  const QUERY_SECRET = 'TIM-KIEM-BI-MAT-QUERY-7731';
  const BEARER = 'BEARER-BI-MAT-55021';

  /**
   * Bật logger THẬT của ứng dụng (createLogger) ở mức info và bắt mọi dòng nó ghi ra stdout.
   * pino ghi thẳng qua process.stdout.write khi hàm này đã bị thay thế trước lúc tạo logger.
   * (Cấu hình vitest có restoreMocks/unstubEnvs nên phải thiết lập bên trong từng test.)
   */
  async function withRealLogger<T>(fn: (mods: { createApp: typeof import('@/api/app').createApp; createLogger: typeof import('@/api/middleware/logger').createLogger }, lines: string[]) => Promise<T>): Promise<T> {
    const lines: string[] = [];
    vi.stubEnv('LOG_LEVEL', 'info');
    vi.resetModules();
    const spy = vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
      lines.push(String(chunk));
      return true;
    }) as never);
    try {
      const { createApp } = await import('@/api/app');
      const { createLogger } = await import('@/api/middleware/logger');
      return await fn({ createApp, createLogger }, lines);
    } finally {
      spy.mockRestore();
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  }

  it('ghi method, đường dẫn (không query), mã trạng thái; không ghi header/cookie/thân/mật khẩu/token', async () => {
    await withRealLogger(async ({ createApp }, lines) => {
      const logged = createApp({ staticDir: NO_STATIC, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });
      const ok = await login(logged, 'lanhdao.test', TEST_PASSWORD, { Authorization: `Bearer ${BEARER}` });
      expect(ok.res.status).toBe(200);
      const sess = ok.sess!;
      expect((await login(logged, 'lanhdao.test', WRONG_PASSWORD)).res.status).toBe(401);
      await prisma.user.update({ where: { id: w.viewer.id }, data: { failedLoginCount: 0 } });
      expect((await call(logged, 'GET', `/api/units?search=${QUERY_SECRET}`, { sess, headers: { Authorization: `Bearer ${BEARER}` } })).status).toBe(200);
      const adminSess = await sessionFor(w.admin);
      const created = await call(logged, 'POST', '/api/users', { sess: adminSess, body: { username: 'log.moi', fullName: 'Người dùng log', role: 'BNC_VIEWER' } });
      expect(created.status).toBe(201);
      const createdBody = created.body as { data: { temporaryPassword: string; user: { id: string } } };
      const reset = await call(logged, 'POST', `/api/users/${createdBody.data.user.id}/reset-password`, { sess: adminSess, body: {} });
      expect(reset.status).toBe(200);
      const temp2 = (reset.body as { data: { temporaryPassword: string } }).data.temporaryPassword;
      const u = await makeUser('BNC_VIEWER');
      const us = await sessionFor(u);
      expect((await call(logged, 'POST', '/api/auth/change-password', { sess: us, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 } })).status).toBe(204);
      expect((await call(logged, 'POST', '/api/fields', { sess: adminSess, csrf: 'CSRF-GIA-MAO-99812', body: { code: 'LOG_1', name: 'x' } })).status).toBe(403);
      expect((await call(logged, 'GET', '/api/healthz')).status).toBe(200);
      expect((await call(logged, 'POST', '/api/auth/logout', { sess, body: {} })).status).toBe(204);
      await new Promise((r) => setTimeout(r, 50));

      const text = lines.join('');
      const entries = text
        .split('\n')
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => JSON.parse(l) as { level: number; req?: Record<string, unknown>; res?: Record<string, unknown>; msg?: string });
      const http = entries.filter((e) => e.req && e.res);
      // Có log thật: 8 request được ghi, healthz bị bỏ qua.
      expect(http.some((e) => e.req!.url === '/api/healthz')).toBe(false);
      for (const e of http) {
        expect(Object.keys(e.req!).sort()).toEqual(['id', 'method', 'remoteAddress', 'url']);
        expect(Object.keys(e.res!)).toEqual(['statusCode']);
        expect(String(e.req!.url)).not.toContain('?');
      }
      expect(http.map((e) => `${String(e.req!.method)} ${String(e.req!.url)} ${String(e.res!.statusCode)}`)).toEqual([
        'POST /api/auth/login 200',
        'POST /api/auth/login 401',
        'GET /api/units 200',
        'POST /api/users 201',
        `POST /api/users/${createdBody.data.user.id}/reset-password 200`,
        'POST /api/auth/change-password 204',
        'POST /api/fields 403',
        'POST /api/auth/logout 204',
      ]);

      const forbidden = [
        TEST_PASSWORD,
        TEST_PASSWORD_2,
        WRONG_PASSWORD,
        sess.token,
        sess.csrf,
        adminSess.token,
        adminSess.csrf,
        us.token,
        us.csrf,
        createdBody.data.temporaryPassword,
        temp2,
        QUERY_SECRET,
        BEARER,
        'CSRF-GIA-MAO-99812',
        'bnc_sid',
        '$argon2',
      ];
      for (const secret of forbidden) expect(text.includes(secret), `log chứa bí mật: ${secret.slice(0, 8)}…`).toBe(false);
    });
  });

  it('đối tượng chứa trường nhạy cảm được che [REDACTED] bởi logger của ứng dụng', async () => {
    await withRealLogger(async ({ createLogger }, lines) => {
      const logger = createLogger(true);
      logger.info(
        {
          password: 'P-BIMAT-1',
          newPassword: 'P-BIMAT-2',
          currentPassword: 'P-BIMAT-3',
          token: 'P-BIMAT-4',
          body: { password: 'P-BIMAT-5', newPassword: 'P-BIMAT-6', currentPassword: 'P-BIMAT-7', passwordHash: 'P-BIMAT-8', token: 'P-BIMAT-9', csrfToken: 'P-BIMAT-10', temporaryPassword: 'P-BIMAT-11' },
          req: { headers: { cookie: 'bnc_sid=P-BIMAT-12', authorization: 'Bearer P-BIMAT-13', 'x-csrf-token': 'P-BIMAT-14' } },
          res: { headers: { 'set-cookie': ['bnc_sid=P-BIMAT-15'] } },
          note: 'KHONG-NHAY-CAM',
        },
        'kiem tra redact',
      );
      await new Promise((r) => setTimeout(r, 20));
      const text = lines.join('');
      expect(text).toContain('KHONG-NHAY-CAM');
      expect(text).toContain('[REDACTED]');
      expect(text).not.toMatch(/P-BIMAT-\d+/);
    });
  });

  it('yêu cầu lỗi 400/404: dòng log không chứa query string, cookie, token', async () => {
    await withRealLogger(async ({ createApp }, lines) => {
      const logged = createApp({ staticDir: NO_STATIC, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });
      const s = await sessionFor(w.admin);
      // Tham số truy vấn không hợp lệ → 400 (warn); đường dẫn lạ → 404 (warn): đều không lộ query/cookie.
      expect((await call(logged, 'GET', `/api/users?page=0&search=${QUERY_SECRET}`, { sess: s })).status).toBe(400);
      expect((await call(logged, 'GET', `/api/khong-co?x=${QUERY_SECRET}`, { sess: s })).status).toBe(404);
      await new Promise((r) => setTimeout(r, 30));
      const text = lines.join('');
      expect(text).toContain('"url":"/api/users"');
      expect(text).toContain('"url":"/api/khong-co"');
      for (const secret of [QUERY_SECRET, s.token, s.csrf, 'bnc_sid']) expect(text.includes(secret)).toBe(false);
    });
  });
});

// ---------------------------------------------------------------------------------------------
describe('13.21 (xử lý INFO-14) — tên đăng nhập trong nhật ký đăng nhập thất bại', () => {
  /** Chuỗi gõ nhầm (vd mật khẩu gõ vào ô tên đăng nhập) — KHÔNG khớp dạng tên đăng nhập. */
  const NOT_USERNAMES = [
    'Mat-Khau#2026 Go Nham!', // có dấu cách và ký tự đặc biệt
    'Bi-Mat@2026xYz', // có @
    'P@ssw0rd!2026-Thanh', // có ! và @
    'mật.khẩu.có.dấu', // chữ có dấu
    '-batdau-gachnoi', // bắt đầu bằng ký tự không hợp lệ
    'Z#', // quá ngắn (2 ký tự)
    "a'b OR 1=1", // mẫu SQLi
    '<script>alert(1)</script>', // mẫu XSS
  ];

  it.each(NOT_USERNAMES)('chuỗi không đúng dạng tên đăng nhập "%s" → actorUsername = null; chuỗi không xuất hiện ở bất kỳ cột nào của bản ghi', async (typed) => {
    const { result, rows } = await newAudits(() => login(app, typed, WRONG_PASSWORD));
    expect(result.res.status).toBe(401);
    expect(rows).toHaveLength(1);
    const row = rows[0]!;
    expect(row.action).toBe('auth.login.failure');
    expect(row.actorId).toBeNull();
    expect(row.actorUsername).toBeNull();
    expect(row.entityId).toBeNull();
    // Giữ nguyên detail.reason hiện có (UNKNOWN_USER / MALFORMED), không thêm trường mới chứa chuỗi đã gõ.
    expect(['UNKNOWN_USER', 'MALFORMED']).toContain((row.detail as { reason: string }).reason);
    expect(Object.keys(row.detail as object)).toEqual(['reason']);
    const text = JSON.stringify(row);
    expect(text).not.toContain(typed);
    expect(text.toLowerCase()).not.toContain(typed.toLowerCase());
    // Qua API cũng không lộ.
    const api = await call(app, 'GET', '/api/audit-logs?action=auth.login.failure&pageSize=100', { sess: sessions.ADMIN });
    expect(api.status).toBe(200);
    expect(api.text.toLowerCase()).not.toContain(typed.toLowerCase().replace(/[<>]/g, ''));
  });

  it('tên đăng nhập đúng dạng nhưng không tồn tại vẫn được lưu (chuẩn hóa chữ thường) để phục vụ điều tra', async () => {
    const { rows } = await newAudits(() => login(app, '  Can.Bo-Khong_Co01  ', WRONG_PASSWORD));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ action: 'auth.login.failure', actorUsername: 'can.bo-khong_co01', detail: { reason: 'UNKNOWN_USER' } });
  });

  it('tài khoản có thật: thất bại vẫn lưu tên đăng nhập và mã người dùng (không bị ảnh hưởng bởi 13.21)', async () => {
    const { rows } = await newAudits(() => login(app, 'LanhDao.Test', WRONG_PASSWORD));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ action: 'auth.login.failure', actorUsername: 'lanhdao.test', entityType: 'User', entityId: w.viewer.id, detail: { reason: 'BAD_PASSWORD' } });
    await prisma.user.update({ where: { id: w.viewer.id }, data: { failedLoginCount: 0, lockedUntil: null } });
  });

  it('phản hồi cho chuỗi sai dạng giống hệt phản hồi cho tên đăng nhập đúng dạng nhưng sai (không lộ việc có lưu hay không)', async () => {
    const a = await login(app, 'Mat-Khau#2026 Go Nham!', WRONG_PASSWORD);
    const b = await login(app, 'khong.ton.tai.9', WRONG_PASSWORD);
    expect(a.res.status).toBe(401);
    expect(a.res.body).toEqual(b.res.body);
  });

  it('giới hạn còn lại (đã ghi ở AUDIT.md): mật khẩu chỉ gồm chữ thường/số/./_/- gõ nhầm vào ô tên đăng nhập vẫn khớp dạng tên đăng nhập và được lưu', async () => {
    // Ghi nhận hành vi theo đúng chữ của quyết định 13.21 ("chỉ lưu khi khớp USERNAME_PATTERN") để mọi thay đổi về sau là có chủ đích.
    const typed = 'matkhau-don-gian.2026';
    const { rows } = await newAudits(() => login(app, typed, WRONG_PASSWORD));
    expect(rows).toHaveLength(1);
    expect(rows[0]!.actorUsername).toBe(typed);
  });

  it('giới hạn còn lại (đã ghi ở AUDIT.md): mật khẩu ĐẠT chính sách nhưng chỉ dùng ký tự đặc biệt . _ - bị hạ về chữ thường rồi vẫn được lưu', async () => {
    // Tên đăng nhập được chuẩn hóa về chữ thường TRƯỚC khi so với USERNAME_PATTERN, nên chữ hoa không làm chuỗi "sai dạng".
    const typed = 'Mat-Khau.2026xY';
    expect(validatePasswordPolicy(typed)).toEqual([]);
    const { rows } = await newAudits(() => login(app, typed, WRONG_PASSWORD));
    expect(rows).toHaveLength(1);
    expect(rows[0]!.actorUsername).toBe(typed.toLowerCase());
    // Ngược lại, chỉ cần một ký tự đặc biệt nằm ngoài . _ - là chuỗi không còn được lưu.
    const safer = 'Mat-Khau#2026xY';
    expect(validatePasswordPolicy(safer)).toEqual([]);
    const second = await newAudits(() => login(app, safer, WRONG_PASSWORD));
    expect(second.rows).toHaveLength(1);
    expect(second.rows[0]!.actorUsername).toBeNull();
  });
});

// ---------------------------------------------------------------------------------------------
describe('13.22 (xử lý INFO-01) — số phiên bị thu hồi được ghi lại, bí mật vẫn bị loại', () => {
  it('đổi mật khẩu: detail = { revokedSessions: <số phiên KHÁC bị thu hồi> } — là số, không phải mã phiên', async () => {
    const u = await makeUser('BNC_VIEWER');
    const current = await sessionFor(u);
    const others = [await sessionFor(u), await sessionFor(u), await sessionFor(u)];
    const { result, rows } = await newAudits(() => call(app, 'POST', '/api/auth/change-password', { sess: current, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 } }));
    expect(result.status).toBe(204);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ action: 'auth.password.change', actorId: u.id, entityType: 'User', entityId: u.id });
    expect(rows[0]!.detail).toEqual({ revokedSessions: 3 });
    const text = JSON.stringify(rows[0]);
    for (const s of [current, ...others]) for (const secret of [s.token, s.csrf, s.sessionId]) expect(text).not.toContain(secret);
    expect(text).not.toContain(TEST_PASSWORD);
    expect(text).not.toContain(TEST_PASSWORD_2);
  });

  it('đổi mật khẩu khi không có phiên nào khác: revokedSessions = 0 (vẫn được ghi)', async () => {
    const u = await makeUser('BNC_VIEWER');
    const current = await sessionFor(u);
    const { rows } = await newAudits(() => call(app, 'POST', '/api/auth/change-password', { sess: current, body: { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 } }));
    expect(rows).toHaveLength(1);
    expect(rows[0]!.detail).toEqual({ revokedSessions: 0 });
  });

  it('đặt lại mật khẩu: detail có username + revokedSessions; KHÔNG có mật khẩu tạm', async () => {
    const u = await makeUser('BNC_VIEWER');
    await sessionFor(u);
    await sessionFor(u);
    const { result, rows } = await newAudits(() => call(app, 'POST', `/api/users/${u.id}/reset-password`, { sess: sessions.ADMIN, body: {} }));
    expect(result.status).toBe(200);
    const temp = (result.body as { data: { temporaryPassword: string } }).data.temporaryPassword;
    secrets.add(temp);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.action).toBe('user.reset_password');
    expect(rows[0]!.detail).toEqual({ username: u.username, revokedSessions: 2 });
    expect(JSON.stringify(rows[0])).not.toContain(temp);
  });

  it('đổi vai trò / vô hiệu hóa người dùng: detail có changes + revokedSessions đúng số phiên bị thu hồi', async () => {
    const u = await makeUser('BNC_VIEWER');
    await sessionFor(u);
    const role = await newAudits(() => call(app, 'PATCH', `/api/users/${u.id}`, { sess: sessions.ADMIN, body: { role: 'BNC_OFFICER' } }));
    expect(role.result.status).toBe(200);
    expect(role.rows).toHaveLength(1);
    expect(role.rows[0]!.detail).toEqual({ changes: { role: { from: 'BNC_VIEWER', to: 'BNC_OFFICER' } }, revokedSessions: 1 });

    await sessionFor(u);
    await sessionFor(u);
    const off = await newAudits(() => call(app, 'PATCH', `/api/users/${u.id}`, { sess: sessions.ADMIN, body: { isActive: false } }));
    expect(off.rows).toHaveLength(1);
    expect(off.rows[0]!.detail).toEqual({ changes: { isActive: { from: true, to: false } }, revokedSessions: 2 });

    // Thay đổi không thu hồi phiên (đổi họ tên): revokedSessions = 0.
    const name = await newAudits(() => call(app, 'PATCH', `/api/users/${u.id}`, { sess: sessions.ADMIN, body: { fullName: 'Tên mới', position: 'Chuyên viên' } }));
    expect(name.rows).toHaveLength(1);
    expect(name.rows[0]!.detail).toMatchObject({ revokedSessions: 0, changes: { fullName: { to: 'Tên mới' }, position: { from: null, to: 'Chuyên viên' } } });
  });

  it('toàn bộ nhật ký (CSDL và API) vẫn không có khóa nhạy cảm nào ngoài ba khóa số đếm được phép', async () => {
    const all = await prisma.auditLog.findMany();
    const allowed = new Set(['revokedSessions', 'revokedSessionCount', 'sessionCount']);
    const sensitive = /pass|pwd|token|secret|cookie|session|sid|csrf|hash|authorization|credential|bearer|otp/i;
    for (const r of all) {
      const walk = (v: unknown): void => {
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === 'object') {
          for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
            if (sensitive.test(k)) {
              expect(allowed.has(k), `khóa nhạy cảm "${k}" trong nhật ký ${r.action}`).toBe(true);
              expect(typeof x === 'number' && Number.isInteger(x) && x >= 0, `giá trị của "${k}" phải là số nguyên không âm`).toBe(true);
            }
            walk(x);
          }
        }
      };
      walk(r.detail);
    }
    expect(all.some((r) => r.detail && typeof r.detail === 'object' && 'revokedSessions' in (r.detail as object))).toBe(true);
    const text = JSON.stringify(all);
    for (const secret of secrets) expect(text.includes(secret), 'bí mật xuất hiện trong nhật ký').toBe(false);
  });
});
