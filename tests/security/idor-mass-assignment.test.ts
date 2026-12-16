/**
 * NHÓM 5 — IDOR & MASS ASSIGNMENT (ARCHITECTURE.md mục 4 "Phân quyền mức đối tượng", 8.6, 8.7).
 *  - UNIT_USER chỉ thấy/sửa báo cáo của đơn vị mình; ngoài phạm vi → 404 giống hệt "không tồn tại".
 *  - Không tin unitId/role/trạng thái do client gửi; khóa lạ trong body bị từ chối (zod strict).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { TEST_PASSWORD, actorOf, driveReport, makeIndicator, makePeriod, makeTemplate, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, login, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sA: Sess;
let sB: Sess;
let sOfficer: Sess;
let sAdmin: Sess;
let periodId: string;
let repA: string;
let repB: string;
let repC: string;

type ReportRow = { id: string; unit: { id: string }; status: string; version: number };

async function snapshot(reportId: string) {
  const r = await prisma.report.findUniqueOrThrow({ where: { id: reportId }, include: { values: { orderBy: { indicatorId: 'asc' } }, history: true } });
  return {
    status: r.status,
    version: r.version,
    note: r.note,
    reviewNote: r.reviewNote,
    unitId: r.unitId,
    isLate: r.isLate,
    submittedById: r.submittedById,
    reviewedById: r.reviewedById,
    values: r.values.map((v) => [v.indicatorId, v.value?.toString() ?? null, v.note]),
    history: r.history.length,
  };
}

beforeEach(async () => {
  await resetDb();
  w = await seedWorld();
  const p = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 11 });
  periodId = p.id;
  repA = (await reportOf(p.id, w.unitA.id)).id;
  repB = (await reportOf(p.id, w.unitB.id)).id;
  repC = (await reportOf(p.id, w.unitC.id)).id;
  // B đã nhập nháp; C đã gửi.
  await driveReport(repB, { [w.indReq.id]: 7, [w.indOpt.id]: 2.5 }, 'DRAFT', { unit: actorOf(w.userB) });
  await driveReport(repC, { [w.indReq.id]: 9 }, 'SUBMITTED', { unit: actorOf(w.userC) });
  sA = await sessionFor(w.userA);
  sB = await sessionFor(w.userB);
  sOfficer = await sessionFor(w.officer);
  sAdmin = await sessionFor(w.admin);
});

// ---------------------------------------------------------------------------------------------
describe('IDOR: đọc báo cáo', () => {
  it('đơn vị A đọc báo cáo của mình → 200; của đơn vị B/C → 404 giống hệt id không tồn tại', async () => {
    const own = await call(app, 'GET', `/api/reports/${repA}`, { sess: sA });
    expect(own.status).toBe(200);
    expect((own.body as { data: ReportRow }).data.unit.id).toBe(w.unitA.id);

    const missing = await call(app, 'GET', '/api/reports/khong-ton-tai-0000000000', { sess: sA });
    expect(missing.status).toBe(404);
    expect(errorCode(missing)).toBe('NOT_FOUND');

    for (const id of [repB, repC]) {
      const res = await call(app, 'GET', `/api/reports/${id}`, { sess: sA });
      expect(res.status).toBe(404);
      // Không lộ sự tồn tại: thân phản hồi giống hệt trường hợp id không tồn tại.
      expect(res.body).toEqual(missing.body);
      expect(res.text).not.toContain(w.unitB.id);
      expect(res.text).not.toContain('DV_B');
    }
  });

  it('tham số unitId/query/header giả mạo không mở rộng phạm vi', async () => {
    const res = await call(app, 'GET', `/api/reports/${repB}?unitId=${w.unitB.id}`, { sess: sA, headers: { 'X-Unit-Id': w.unitB.id } });
    expect(res.status).toBe(404);
  });

  it('danh sách: server ÉP unitId = đơn vị mình, kể cả khi client gửi unitId của đơn vị khác', async () => {
    const all = await call(app, 'GET', '/api/reports?pageSize=100', { sess: sA });
    expect(all.status).toBe(200);
    const rows = (all.body as { data: ReportRow[]; meta: { total: number } }).data;
    expect(rows.map((r) => r.id)).toEqual([repA]);
    expect((all.body as { meta: { total: number } }).meta.total).toBe(1);

    for (const q of [`unitId=${w.unitB.id}`, `unitId=${w.unitC.id}&status=SUBMITTED`, `periodId=${periodId}&unitId=${w.unitB.id}`]) {
      const res = await call(app, 'GET', `/api/reports?${q}`, { sess: sA });
      expect(res.status, q).toBe(200);
      const data = (res.body as { data: ReportRow[]; meta: { total: number } }).data;
      // Không bao giờ có báo cáo của đơn vị khác; tổng số cũng không lộ số lượng của đơn vị khác.
      expect(data.every((r) => r.unit.id === w.unitA.id), q).toBe(true);
      expect((res.body as { meta: { total: number } }).meta.total).toBeLessThanOrEqual(1);
      expect(res.text).not.toContain(w.unitB.id);
      expect(res.text).not.toContain(w.unitC.id);
    }
  });

  it('lặp tham số unitId (HPP) → 400, không trả dữ liệu', async () => {
    const res = await call(app, 'GET', `/api/reports?unitId=${w.unitA.id}&unitId=${w.unitB.id}`, { sess: sA });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
  });

  it('dashboard đơn vị chỉ chứa báo cáo của đơn vị mình', async () => {
    const res = await call(app, 'GET', '/api/dashboard', { sess: sA });
    expect(res.status).toBe(200);
    const d = (res.body as { data: { kind: string; todo: ReportRow[]; recent: ReportRow[] } }).data;
    expect(d.kind).toBe('UNIT');
    expect([...d.todo, ...d.recent].every((r) => r.unit.id === w.unitA.id)).toBe(true);
    expect(d.todo.map((r) => r.id)).toEqual([repA]);
    expect(res.text).not.toContain(w.unitB.id);
    expect(res.text).not.toContain(repB);
  });

  it('"số kỳ trước" (previousValue) chỉ lấy từ báo cáo của CHÍNH đơn vị — không rò số của đơn vị khác', async () => {
    // Kỳ tháng 10/2026: B được duyệt với số 777; A không gửi.
    const prev = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 10 });
    const prevB = await reportOf(prev.id, w.unitB.id);
    await driveReport(prevB.id, { [w.indReq.id]: 777 }, 'APPROVED', { unit: actorOf(w.userB), reviewer: actorOf(w.officer) });

    const a = await call(app, 'GET', `/api/reports/${repA}`, { sess: sA });
    const indsA = (a.body as { data: { indicators: Array<{ indicatorId: string; previousValue: number | null }> } }).data.indicators;
    expect(indsA.find((i) => i.indicatorId === w.indReq.id)!.previousValue).toBeNull();
    // Số của đơn vị B không được xuất hiện ở BẤT KỲ trường nào của phản hồi (dạng số hay dạng chuỗi). Duyệt theo cấu
    // trúc JSON thay vì dò chuỗi con "777" trên văn bản thô: id dạng cuid và dấu thời gian là chuỗi ngẫu nhiên, có thể
    // tình cờ chứa "777" và làm test đỏ giả (đã xảy ra ở kiểm toán lần 4: một dấu thời gian có phần mili giây .777).
    const leaks: string[] = [];
    const walk = (v: unknown, at: string): void => {
      if (v === 777 || (typeof v === 'string' && /^\s*777(?:[.,]0+)?\s*$/.test(v))) leaks.push(at);
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
      else if (v !== null && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`);
    };
    walk(a.body, '$');
    expect(leaks, 'số liệu kỳ trước của đơn vị B lọt vào phản hồi của đơn vị A').toEqual([]);
    // Không trường `previousValue` nào của A mang giá trị (A không có báo cáo được duyệt ở kỳ trước).
    expect(indsA.filter((i) => i.previousValue !== null).map((i) => i.indicatorId)).toEqual([]);

    // Đối chứng: B thấy số kỳ trước của chính mình.
    const b = await call(app, 'GET', `/api/reports/${repB}`, { sess: sB });
    const indsB = (b.body as { data: { indicators: Array<{ indicatorId: string; previousValue: number | null }> } }).data.indicators;
    expect(indsB.find((i) => i.indicatorId === w.indReq.id)!.previousValue).toBe(777);
    // Bộ duyệt ở trên không rỗng: trên phản hồi của B nó tìm thấy đúng giá trị đó.
    leaks.length = 0;
    walk(b.body, '$');
    expect(leaks.length).toBeGreaterThanOrEqual(1);
    expect(leaks.some((p) => p.endsWith('.previousValue'))).toBe(true);
  });

  it('vai trò Ban (đọc tất cả) đọc được báo cáo mọi đơn vị', async () => {
    for (const id of [repA, repB, repC]) expect((await call(app, 'GET', `/api/reports/${id}`, { sess: sOfficer })).status).toBe(200);
    const list = await call(app, 'GET', `/api/reports?periodId=${periodId}`, { sess: sOfficer });
    expect((list.body as { meta: { total: number } }).meta.total).toBe(3);
  });

  it('đơn vị của người dùng lấy từ CSDL ở MỖI request: chuyển đơn vị trong CSDL → phạm vi đổi ngay', async () => {
    expect((await call(app, 'GET', `/api/reports/${repA}`, { sess: sA })).status).toBe(200);
    await prisma.user.update({ where: { id: w.userA.id }, data: { unitId: w.unitB.id } });
    expect((await call(app, 'GET', `/api/reports/${repA}`, { sess: sA })).status).toBe(404);
    expect((await call(app, 'GET', `/api/reports/${repB}`, { sess: sA })).status).toBe(200);
  });
});

// ---------------------------------------------------------------------------------------------
describe('IDOR: ghi báo cáo của đơn vị khác', () => {
  it('lưu số liệu vào báo cáo của đơn vị khác → 404, CSDL không đổi', async () => {
    const before = await snapshot(repB);
    const res = await call(app, 'PUT', `/api/reports/${repB}/values`, { sess: sA, body: { version: before.version, values: [{ indicatorId: w.indReq.id, value: 999 }] } });
    expect(res.status).toBe(404);
    expect(errorCode(res)).toBe('NOT_FOUND');
    expect(await snapshot(repB)).toEqual(before);
  });

  it('gửi báo cáo của đơn vị khác → 404, CSDL không đổi, không ghi nhật ký', async () => {
    const before = await snapshot(repB);
    const audits = await prisma.auditLog.count();
    const res = await call(app, 'POST', `/api/reports/${repB}/submit`, { sess: sA, body: { version: before.version } });
    expect(res.status).toBe(404);
    expect(errorCode(res)).toBe('NOT_FOUND');
    expect(await snapshot(repB)).toEqual(before);
    expect(await prisma.auditLog.count()).toBe(audits);
  });

  it('rút báo cáo đã gửi của đơn vị khác → 404, CSDL không đổi', async () => {
    const before = await snapshot(repC);
    expect(before.status).toBe('SUBMITTED');
    const res = await call(app, 'POST', `/api/reports/${repC}/withdraw`, { sess: sA, body: {} });
    expect(res.status).toBe(404);
    expect(errorCode(res)).toBe('NOT_FOUND');
    expect(await snapshot(repC)).toEqual(before);
  });

  it('đơn vị tự duyệt / tự trả báo cáo (kể cả của mình) → 403 FORBIDDEN', async () => {
    const sC = await sessionFor(w.userC);
    const before = await snapshot(repC);
    for (const [url, body] of [
      [`/api/reports/${repC}/approve`, {}],
      [`/api/reports/${repC}/return`, { reason: 'Tự trả lại báo cáo của mình' }],
    ] as const) {
      const res = await call(app, 'POST', url, { sess: sC, body });
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('FORBIDDEN');
    }
    expect(await snapshot(repC)).toEqual(before);
  });

  it('chuyên viên Ban không sửa/gửi/rút thay đơn vị (403), dù đọc được mọi báo cáo', async () => {
    const before = await snapshot(repB);
    const save = await call(app, 'PUT', `/api/reports/${repB}/values`, { sess: sOfficer, body: { version: before.version, values: [] } });
    const submit = await call(app, 'POST', `/api/reports/${repB}/submit`, { sess: sOfficer, body: { version: before.version } });
    const withdraw = await call(app, 'POST', `/api/reports/${repC}/withdraw`, { sess: sAdmin, body: {} });
    for (const r of [save, submit, withdraw]) {
      expect(r.status).toBe(403);
      expect(errorCode(r)).toBe('FORBIDDEN');
    }
    expect(await snapshot(repB)).toEqual(before);
  });

  it('chỉ tiêu không thuộc kỳ (của biểu mẫu khác) không ghi được vào báo cáo → 422 REPORT_INVALID, CSDL không đổi', async () => {
    const foreign = await makeIndicator(w.field.id, { code: 'CT_NGOAI' });
    await makeTemplate({ code: 'BM_KHAC', indicators: [{ id: foreign.id }], unitTypeIds: [w.k1.id] });
    const before = await snapshot(repA);
    const res = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: before.version, values: [{ indicatorId: foreign.id, value: 5 }] } });
    expect(res.status).toBe(422);
    expect(errorCode(res)).toBe('REPORT_INVALID');
    expect(await snapshot(repA)).toEqual(before);
    expect(await prisma.reportValue.count({ where: { indicatorId: foreign.id } })).toBe(0);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Mass assignment: khóa lạ trong body bị từ chối, không ghi gì', () => {
  it('PUT /reports/:id/values kèm status/unitId/isLate/... → 400 VALIDATION_ERROR', async () => {
    const before = await snapshot(repA);
    const beforeB = await snapshot(repB);
    const extras: Array<Record<string, unknown>> = [
      { status: 'APPROVED' },
      { unitId: w.unitB.id },
      { isLate: false },
      { submittedAt: new Date().toISOString() },
      { reviewedById: w.admin.id },
      { periodId: 'x' },
      { id: repB },
    ];
    for (const extra of extras) {
      const res = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: before.version, values: [{ indicatorId: w.indReq.id, value: 1 }], ...extra } });
      expect(res.status, JSON.stringify(extra)).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    // Khóa lạ trong từng phần tử values.
    const nested = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: before.version, values: [{ indicatorId: w.indReq.id, value: 1, reportId: repB }] } });
    expect(nested.status).toBe(400);
    expect(await snapshot(repA)).toEqual(before);
    expect(await snapshot(repB)).toEqual(beforeB);
  });

  it('POST submit/withdraw/approve/return kèm trường trạng thái → 400, trạng thái không đổi', async () => {
    const a = await snapshot(repA);
    const c = await snapshot(repC);
    const sC = await sessionFor(w.userC);
    const cases: Array<[Sess, string, Record<string, unknown>]> = [
      [sA, `/api/reports/${repA}/submit`, { version: a.version, status: 'APPROVED' }],
      [sA, `/api/reports/${repA}/submit`, { version: a.version, isLate: false }],
      [sC, `/api/reports/${repC}/withdraw`, { status: 'APPROVED' }],
      [sOfficer, `/api/reports/${repC}/approve`, { note: 'ok', status: 'APPROVED', reviewedById: w.admin.id }],
      [sOfficer, `/api/reports/${repC}/return`, { reason: 'Lý do hợp lệ', status: 'DRAFT' }],
    ];
    for (const [sess, url, body] of cases) {
      const res = await call(app, 'POST', url, { sess, body });
      expect(res.status, url).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await snapshot(repA)).toEqual(a);
    expect(await snapshot(repC)).toEqual(c);
  });

  it('POST /users kèm passwordHash/mustChangePassword/isActive/id/... → 400, không tạo tài khoản', async () => {
    const before = await prisma.user.count();
    const base = { username: 'gan.truong', fullName: 'Gán trường', role: 'BNC_VIEWER' };
    const extras: Array<Record<string, unknown>> = [
      { passwordHash: w.admin.passwordHash },
      { password: TEST_PASSWORD },
      { temporaryPassword: TEST_PASSWORD },
      { mustChangePassword: false },
      { isActive: true },
      { id: 'tu-dat-id' },
      { failedLoginCount: 0 },
      { lockedUntil: null },
      { permissions: ['user.manage'] },
    ];
    for (const extra of extras) {
      const res = await call(app, 'POST', '/api/users', { sess: sAdmin, body: { ...base, ...extra } });
      expect(res.status, JSON.stringify(Object.keys(extra))).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await prisma.user.count()).toBe(before);
    expect(await prisma.user.count({ where: { username: 'gan.truong' } })).toBe(0);
  });

  it('PATCH /users/:id kèm username/password/passwordHash/mustChangePassword/lockedUntil → 400, bản ghi không đổi', async () => {
    const before = await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } });
    const extras: Array<Record<string, unknown>> = [
      { username: 'ten.khac' },
      { password: 'Mat-Khau-Moi#2026' },
      { passwordHash: w.admin.passwordHash },
      { mustChangePassword: false },
      { lockedUntil: null },
      { failedLoginCount: 0 },
      { lastLoginAt: null },
      { id: w.admin.id },
    ];
    for (const extra of extras) {
      const res = await call(app, 'PATCH', `/api/users/${w.viewer.id}`, { sess: sAdmin, body: { fullName: 'Đổi tên', ...extra } });
      expect(res.status, JSON.stringify(Object.keys(extra))).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await prisma.user.findUniqueOrThrow({ where: { id: w.viewer.id } })).toEqual(before);
    expect((await login(app, 'lanhdao.test', TEST_PASSWORD)).res.status).toBe(200);
  });

  it('POST/PATCH /periods kèm status/name/createdById/templateId → 400, không tạo/sửa kỳ', async () => {
    const before = await prisma.reportPeriod.count();
    const create = { templateId: w.template.id, year: 2027, index: 1, dueAt: '2027-02-05' };
    for (const extra of [{ status: 'OPEN' }, { name: 'Tên tự đặt' }, { createdById: w.admin.id }, { openedAt: new Date().toISOString() }, { id: 'x' }]) {
      const res = await call(app, 'POST', '/api/periods', { sess: sOfficer, body: { ...create, ...extra } });
      expect(res.status, JSON.stringify(extra)).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await prisma.reportPeriod.count()).toBe(before);

    const row = await prisma.reportPeriod.findUniqueOrThrow({ where: { id: periodId } });
    for (const extra of [{ status: 'CLOSED' }, { templateId: 'x' }, { year: 2030 }, { index: 2 }, { name: 'x' }]) {
      const res = await call(app, 'PATCH', `/api/periods/${periodId}`, { sess: sOfficer, body: { dueAt: '2027-01-01', ...extra } });
      expect(res.status, JSON.stringify(extra)).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await prisma.reportPeriod.findUniqueOrThrow({ where: { id: periodId } })).toEqual(row);
  });

  it('PATCH /templates/:id không đổi được periodType/code (bất biến sau khi tạo) → 400', async () => {
    const before = await prisma.reportTemplate.findUniqueOrThrow({ where: { id: w.template.id } });
    for (const extra of [{ periodType: 'YEAR' }, { code: 'MA_MOI' }, { id: 'x' }]) {
      const res = await call(app, 'PATCH', `/api/templates/${w.template.id}`, { sess: sOfficer, body: { name: 'Tên mới', ...extra } });
      expect(res.status, JSON.stringify(extra)).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await prisma.reportTemplate.findUniqueOrThrow({ where: { id: w.template.id } })).toEqual(before);
  });

  it('danh mục/đơn vị: khóa lạ (id, createdAt, unitCount, ...) → 400, không tạo bản ghi', async () => {
    const counts = async () => [await prisma.unit.count(), await prisma.unitType.count(), await prisma.field.count(), await prisma.indicator.count(), await prisma.reportTemplate.count()];
    const before = await counts();
    const cases: Array<[Sess, 'POST', string, Record<string, unknown>]> = [
      [sAdmin, 'POST', '/api/unit-types', { code: 'KX', name: 'Khối X', id: 'tu-dat' }],
      [sAdmin, 'POST', '/api/units', { code: 'DVX', name: 'Đơn vị X', unitTypeId: w.k1.id, userCount: 5 }],
      [sOfficer, 'POST', '/api/fields', { code: 'LVX', name: 'Lĩnh vực X', createdAt: '2020-01-01T00:00:00Z' }],
      [sOfficer, 'POST', '/api/indicators', { code: 'CTX', name: 'Chỉ tiêu X', fieldId: w.field.id, unitLabel: 'vụ', valueType: 'INTEGER', aggregation: 'SUM', childRule: 'NONE', id: 'x' }],
      [sOfficer, 'POST', '/api/templates', { code: 'BMX', name: 'Biểu mẫu X', periodType: 'MONTH', isActive: true, indicators: [] }],
    ];
    for (const [sess, method, url, body] of cases) {
      const res = await call(app, method, url, { sess, body });
      expect(res.status, url).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect(await counts()).toEqual(before);
  });

  it('query lạ (role=ADMIN, isAdmin=true, unitId trên endpoint không hỗ trợ) → 400 hoặc bị bỏ qua, không đổi quyền', async () => {
    const res = await call(app, 'GET', '/api/reports?role=ADMIN&isAdmin=true', { sess: sA });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    const users = await call(app, 'GET', '/api/users?isAdmin=true', { sess: sA });
    expect(users.status).toBe(403);
  });
});
