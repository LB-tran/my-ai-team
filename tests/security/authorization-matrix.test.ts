/**
 * NHÓM 4 — BẢNG PHÂN QUYỀN: mọi endpoint mục 7.3 × 4 vai trò + chưa đăng nhập.
 *
 * Kỳ vọng (chép tay từ ARCHITECTURE.md mục 4 + 7.3, xem tests/helpers/endpoints.ts):
 *   - chưa đăng nhập  → 401 UNAUTHENTICATED
 *   - sai vai trò     → 403 FORBIDDEN và KHÔNG có thay đổi nào trong CSDL
 *   - đúng vai trò    → đúng mã thành công (200/201/204)
 * Ngoài ra: bảng endpoint phải phủ đủ 100% route thật của ứng dụng (đối chiếu router Express).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { Role } from '@/core/domain';
import { createApiRouter } from '@/api/routes';
import { ALL_ROLES, ENDPOINTS, EndpointCtx } from '../helpers/endpoints';
import { prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let ctx: EndpointCtx;
let sessions: Record<Role, Sess>;

/** Ảnh chụp số dòng mọi bảng nghiệp vụ — dùng để khẳng định request bị từ chối không ghi gì. */
async function tableCounts(): Promise<Record<string, number>> {
  const [user, unit, unitType, field, indicator, template, tplInd, tplUnit, tplUnitType, period, periodInd, report, value, history, audit] = await Promise.all([
    prisma.user.count(),
    prisma.unit.count(),
    prisma.unitType.count(),
    prisma.field.count(),
    prisma.indicator.count(),
    prisma.reportTemplate.count(),
    prisma.templateIndicator.count(),
    prisma.templateUnit.count(),
    prisma.templateUnitType.count(),
    prisma.reportPeriod.count(),
    prisma.periodIndicator.count(),
    prisma.report.count(),
    prisma.reportValue.count(),
    prisma.reportHistory.count(),
    prisma.auditLog.count(),
  ]);
  return { user, unit, unitType, field, indicator, template, tplInd, tplUnit, tplUnitType, period, periodInd, report, value, history, audit };
}

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  ctx = new EndpointCtx(w);
  sessions = {
    ADMIN: await sessionFor(w.admin),
    BNC_OFFICER: await sessionFor(w.officer),
    BNC_VIEWER: await sessionFor(w.viewer),
    UNIT_USER: await sessionFor(w.userA),
  };
});

describe('Bảng endpoint phủ đủ mọi route của ứng dụng', () => {
  it('mọi route đăng ký trong createApiRouter() đều có trong bảng ENDPOINTS (và ngược lại)', () => {
    type Layer = { route?: { path: string; methods: Record<string, boolean> } };
    const stack = (createApiRouter() as unknown as { stack: Layer[] }).stack;
    const actual = new Set<string>();
    for (const layer of stack) {
      if (!layer.route) continue;
      for (const m of Object.keys(layer.route.methods)) {
        if (layer.route.methods[m]) actual.add(`${m.toUpperCase()} ${layer.route.path}`);
      }
    }
    // healthz gắn trực tiếp trong app.ts; login có bộ test riêng (auth-session, csrf).
    const listed = new Set(ENDPOINTS.filter((e) => e.name !== 'GET /healthz').map((e) => e.name));
    expect([...actual].sort()).toEqual([...listed].sort());
    expect(actual.size).toBeGreaterThanOrEqual(50);
  });

  it('không endpoint nào trong bảng có danh sách vai trò rỗng', () => {
    for (const e of ENDPOINTS) {
      if (e.allow !== 'PUBLIC') expect(e.allow.length, e.name).toBeGreaterThan(0);
    }
  });
});

describe.each(ENDPOINTS)('Phân quyền: $name', (ep) => {
  const cases: Array<{ label: string; role: Role | null }> = [...ALL_ROLES.map((r) => ({ label: r as string, role: r as Role | null })), { label: 'CHƯA ĐĂNG NHẬP', role: null }];

  it.each(cases)('$label', async ({ role }) => {
    const prep = await ep.prepare(ctx, role);
    const sess = role ? (prep.sess ?? sessions[role]) : null;
    const allowed = ep.allow === 'PUBLIC' || (role !== null && ep.allow.includes(role));
    const before = allowed ? null : await tableCounts();

    const res = await call(app, ep.method, prep.url, { sess, body: prep.body });

    if (allowed) {
      expect(res.status, JSON.stringify(res.body)).toBe(ep.success);
      return;
    }
    if (role === null) {
      expect(res.status).toBe(401);
      expect(errorCode(res)).toBe('UNAUTHENTICATED');
    } else {
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('FORBIDDEN');
    }
    // Phản hồi lỗi không được kèm dữ liệu nghiệp vụ.
    expect(res.body).not.toHaveProperty('data');
    // Request bị từ chối không được ghi gì vào CSDL (kể cả nhật ký).
    expect(await tableCounts()).toEqual(before);
  });
});

describe('Phân quyền theo vai trò lấy từ CSDL, không từ client', () => {
  it('header/query/body tự nhận vai trò ADMIN không có tác dụng', async () => {
    const res = await call(app, 'GET', '/api/users?role=ADMIN', { sess: sessions.UNIT_USER, headers: { 'X-Role': 'ADMIN', 'X-User-Role': 'ADMIN', 'X-Forwarded-User': 'quantri.test' } });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('FORBIDDEN');
  });

  it('hạ vai trò trong CSDL có hiệu lực ngay ở request kế tiếp (không cache quyền trong phiên)', async () => {
    const u = await prisma.user.create({
      data: { username: 'tam.quyen', passwordHash: w.admin.passwordHash, fullName: 'Tạm quyền', role: 'ADMIN', mustChangePassword: false },
    });
    const sess = await sessionFor(u);
    expect((await call(app, 'GET', '/api/users', { sess })).status).toBe(200);
    await prisma.user.update({ where: { id: u.id }, data: { role: 'BNC_VIEWER' } });
    const res = await call(app, 'GET', '/api/users', { sess });
    expect(res.status).toBe(403);
    expect(errorCode(res)).toBe('FORBIDDEN');
    const me = await call(app, 'GET', '/api/auth/me', { sess });
    expect((me.body as { data: { user: { role: string; permissions: string[] } } }).data.user.role).toBe('BNC_VIEWER');
    expect((me.body as { data: { user: { permissions: string[] } } }).data.user.permissions).not.toContain('user.manage');
  });

  it('các method không khai báo (DELETE) trên tài nguyên → 404 JSON, không xóa dữ liệu', async () => {
    const before = await tableCounts();
    for (const url of [`/api/users/${w.viewer.id}`, `/api/units/${w.unitA.id}`, `/api/fields/${w.field.id}`, `/api/templates/${w.template.id}`]) {
      const res = await call(app, 'DELETE', url, { sess: sessions.ADMIN });
      expect(res.status, url).toBe(404);
      expect(errorCode(res)).toBe('NOT_FOUND');
    }
    expect(await tableCounts()).toEqual(before);
  });
});
