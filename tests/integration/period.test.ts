/**
 * NHÓM 6 — KỲ BÁO CÁO (ARCHITECTURE.md mục 6.1, 6.2, 13.3, 13.4, 13.5).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import type { Response } from 'supertest';
import { FUTURE, actorOf, driveReport, makeIndicator, makePeriod, makeTemplate, makeUnit, makeUnitType, makeUser, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sOfficer: Sess;
let sAdmin: Sess;

type PeriodDto = {
  id: string;
  name: string;
  status: string;
  year: number;
  index: number;
  dueAt: string;
  openedAt: string | null;
  closedAt: string | null;
  dataFrom: string | null;
  dataTo: string | null;
  template: { id: string; code: string; periodType: string };
  progress: { total: number; notStarted: number; draft: number; submitted: number; returned: number; approved: number; late: number };
};
const dto = (res: Response): PeriodDto => (res.body as { data: PeriodDto }).data;

const createPeriod = (body: Record<string, unknown>, sess: Sess = sOfficer) => call(app, 'POST', '/api/periods', { sess, body });
const act = (id: string, action: 'open' | 'close' | 'reopen' | 'sync-units', sess: Sess = sOfficer) => call(app, 'POST', `/api/periods/${id}/${action}`, { sess, body: {} });

beforeEach(async () => {
  await resetDb();
  w = await seedWorld();
  sOfficer = await sessionFor(w.officer);
  sAdmin = await sessionFor(w.admin);
});

describe('Tạo kỳ', () => {
  it('tạo ở trạng thái DRAFT, tên sinh tự động, CHƯA tạo báo cáo; ghi đúng 1 nhật ký', async () => {
    const res = await createPeriod({ templateId: w.template.id, year: 2026, index: 11, dueAt: '2026-12-05', dataFrom: '2026-11-01', dataTo: '2026-11-30' });
    expect(res.status).toBe(201);
    const p = dto(res);
    expect(p).toMatchObject({ status: 'DRAFT', name: 'Tháng 11/2026', year: 2026, index: 11, openedAt: null, closedAt: null, dataFrom: '2026-11-01', dataTo: '2026-11-30' });
    // Chỉ có ngày → cuối ngày theo giờ Việt Nam (UTC+7).
    expect(p.dueAt).toBe('2026-12-05T16:59:59.000Z');
    expect(p.progress).toEqual({ total: 0, notStarted: 0, draft: 0, submitted: 0, returned: 0, approved: 0, late: 0 });
    expect(await prisma.report.count()).toBe(0);
    expect(await prisma.periodIndicator.count()).toBe(0);
    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'period.create', actorId: w.officer.id, entityType: 'ReportPeriod', entityId: p.id });
  });

  it.each([
    ['QUARTER', 4, 'Quý IV/2026'],
    ['HALF_YEAR', 1, '6 tháng đầu năm 2026'],
    ['HALF_YEAR', 2, '6 tháng cuối năm 2026'],
    ['NINE_MONTHS', 1, '9 tháng năm 2026'],
    ['YEAR', 1, 'Năm 2026'],
  ] as const)('tên kỳ theo loại %s chỉ số %i → "%s"', async (periodType, index, name) => {
    const t = await makeTemplate({ periodType, indicators: [{ id: w.indReq.id }], unitTypeIds: [w.k1.id] });
    const res = await createPeriod({ templateId: t.id, year: 2026, index, dueAt: FUTURE().toISOString() });
    expect(res.status).toBe(201);
    expect(dto(res).name).toBe(name);
  });

  it.each([
    ['chỉ số vượt loại kỳ (quý 5)', 'QUARTER', { index: 5 }],
    ['chỉ số 2 cho kỳ năm', 'YEAR', { index: 2 }],
    ['chỉ số 0', 'MONTH', { index: 0 }],
    ['chỉ số 13', 'MONTH', { index: 13 }],
    ['năm 1999', 'MONTH', { year: 1999 }],
    ['năm 2101', 'MONTH', { year: 2101 }],
    ['năm không nguyên', 'MONTH', { year: 2026.5 }],
    ['hạn nộp sai định dạng', 'MONTH', { dueAt: '31/12/2026' }],
    ['ngày không có thật', 'MONTH', { dueAt: '2026-02-30' }],
    ['dataFrom > dataTo', 'MONTH', { dataFrom: '2026-12-31', dataTo: '2026-12-01' }],
    ['biểu mẫu không tồn tại', 'MONTH', { templateId: 'khong-ton-tai' }],
  ] as const)('dữ liệu sai (%s) → 400 VALIDATION_ERROR, không tạo kỳ', async (_l, periodType, over) => {
    const t = await makeTemplate({ periodType, indicators: [{ id: w.indReq.id }], unitTypeIds: [w.k1.id] });
    const res = await createPeriod({ templateId: t.id, year: 2026, index: 1, dueAt: '2026-12-31', ...over });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect(await prisma.reportPeriod.count()).toBe(0);
  });

  it('trùng (biểu mẫu, năm, chỉ số) → 409 CONFLICT; tạo đồng thời hai lần → đúng một bản ghi', async () => {
    const body = { templateId: w.template.id, year: 2026, index: 3, dueAt: FUTURE().toISOString() };
    expect((await createPeriod(body)).status).toBe(201);
    const dup = await createPeriod(body);
    expect(dup.status).toBe(409);
    expect(errorCode(dup)).toBe('CONFLICT');

    const body2 = { ...body, index: 4 };
    const rs = await Promise.all([createPeriod(body2), createPeriod(body2, sAdmin), createPeriod(body2)]);
    expect(rs.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    expect(await prisma.reportPeriod.count({ where: { templateId: w.template.id, year: 2026, index: 4 } })).toBe(1);
    expect(await prisma.auditLog.count({ where: { action: 'period.create' } })).toBe(2);
  });

  it('biểu mẫu đã ngừng sử dụng → 400, không tạo kỳ', async () => {
    await prisma.reportTemplate.update({ where: { id: w.template.id }, data: { isActive: false } });
    const res = await createPeriod({ templateId: w.template.id, year: 2026, index: 1, dueAt: '2026-12-31' });
    expect(res.status).toBe(400);
    expect(await prisma.reportPeriod.count()).toBe(0);
  });
});

describe('Mở kỳ', () => {
  it('chụp chỉ tiêu đang hoạt động và tạo báo cáo DRAFT cho ĐÚNG các đơn vị hiệu lực (khối ∪ giao riêng, chỉ đơn vị hoạt động)', async () => {
    // K3 không được giao theo khối; đơn vị D (K3) được giao riêng; đơn vị E (K1) ngừng hoạt động; F (K3) không được giao.
    const k3 = await makeUnitType({ code: 'K3' });
    const unitD = await makeUnit(k3.id, { code: 'DV_D' });
    const unitE = await makeUnit(w.k1.id, { code: 'DV_E', isActive: false });
    const unitF = await makeUnit(k3.id, { code: 'DV_F' });
    const dead = await makeIndicator(w.field.id, { code: 'CT_NGUNG', isActive: false });
    const t = await makeTemplate({
      code: 'BM_MO',
      indicators: [{ id: w.indReq.id, isRequired: true, sortOrder: 10 }, { id: w.indOpt.id, isRequired: false, sortOrder: 20 }, { id: dead.id, sortOrder: 30 }],
      unitTypeIds: [w.k1.id],
      unitIds: [unitD.id, w.unitA.id],
    });
    const p = await makePeriod(t.id, actorOf(w.officer), { open: false });
    await prisma.auditLog.deleteMany();

    const res = await act(p.id, 'open');
    expect(res.status).toBe(200);
    expect(dto(res).status).toBe('OPEN');
    expect(dto(res).openedAt).not.toBeNull();
    expect(dto(res).progress).toMatchObject({ total: 3, notStarted: 3 });

    const reports = await prisma.report.findMany({ where: { periodId: p.id }, include: { unit: true } });
    expect(reports.map((r) => r.unit.code).sort()).toEqual(['DV_A', 'DV_B', 'DV_D']);
    expect(reports.every((r) => r.status === 'DRAFT' && r.version === 1 && r.firstEditedAt === null)).toBe(true);
    expect(reports.some((r) => r.unitId === unitE.id || r.unitId === unitF.id || r.unitId === w.unitC.id)).toBe(false);

    const pis = await prisma.periodIndicator.findMany({ where: { periodId: p.id }, orderBy: { sortOrder: 'asc' } });
    expect(pis.map((x) => [x.indicatorId, x.sortOrder, x.isRequired])).toEqual([
      [w.indReq.id, 10, true],
      [w.indOpt.id, 20, false],
    ]);

    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'period.open', actorId: w.officer.id, entityId: p.id });
  });

  it.each([
    ['biểu mẫu không có chỉ tiêu', async () => makeTemplate({ unitTypeIds: [w.k1.id] })],
    ['biểu mẫu chỉ có chỉ tiêu đã ngừng hoạt động', async () => makeTemplate({ indicators: [{ id: (await makeIndicator(w.field.id, { isActive: false })).id }], unitTypeIds: [w.k1.id] })],
    ['biểu mẫu chưa giao cho đơn vị nào', async () => makeTemplate({ indicators: [{ id: w.indReq.id }] })],
    ['biểu mẫu chỉ giao cho đơn vị ngừng hoạt động', async () => makeTemplate({ indicators: [{ id: w.indReq.id }], unitIds: [(await makeUnit(w.k1.id, { isActive: false })).id] })],
  ])('từ chối mở: %s → 409 CONFLICT, kỳ vẫn DRAFT, không tạo gì (rollback toàn bộ)', async (_l, build) => {
    const t = await build();
    const p = await makePeriod(t.id, actorOf(w.officer), { open: false });
    await prisma.auditLog.deleteMany();
    const res = await act(p.id, 'open');
    expect(res.status).toBe(409);
    expect(errorCode(res)).toBe('CONFLICT');
    const row = await prisma.reportPeriod.findUniqueOrThrow({ where: { id: p.id } });
    expect(row.status).toBe('DRAFT');
    expect(row.openedAt).toBeNull();
    expect(await prisma.report.count({ where: { periodId: p.id } })).toBe(0);
    expect(await prisma.periodIndicator.count({ where: { periodId: p.id } })).toBe(0);
    expect(await prisma.auditLog.count()).toBe(0);
  });

  it('biểu mẫu bị ngừng sử dụng sau khi tạo kỳ → mở bị từ chối 409 CONFLICT', async () => {
    const p = await makePeriod(w.template.id, actorOf(w.officer), { open: false });
    await prisma.reportTemplate.update({ where: { id: w.template.id }, data: { isActive: false } });
    const res = await act(p.id, 'open');
    expect(res.status).toBe(409);
    expect(errorCode(res)).toBe('CONFLICT');
    expect((await prisma.reportPeriod.findUniqueOrThrow({ where: { id: p.id } })).status).toBe('DRAFT');
  });

  it('mở hai lần liên tiếp → lần hai 409 INVALID_STATE; mở ĐỒNG THỜI → đúng một thành công, báo cáo chỉ tạo một lần', async () => {
    const p1 = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 1, open: false });
    expect((await act(p1.id, 'open')).status).toBe(200);
    const again = await act(p1.id, 'open');
    expect(again.status).toBe(409);
    expect(errorCode(again)).toBe('INVALID_STATE');

    const p2 = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 2, open: false });
    await prisma.auditLog.deleteMany();
    const rs = await Promise.all([act(p2.id, 'open'), act(p2.id, 'open', sAdmin), act(p2.id, 'open'), act(p2.id, 'open', sAdmin)]);
    expect(rs.map((r) => r.status).sort()).toEqual([200, 409, 409, 409]);
    expect(rs.filter((r) => r.status === 409).every((r) => errorCode(r) === 'INVALID_STATE')).toBe(true);
    expect(await prisma.report.count({ where: { periodId: p2.id } })).toBe(3);
    expect(await prisma.periodIndicator.count({ where: { periodId: p2.id } })).toBe(2);
    expect(await prisma.auditLog.count({ where: { action: 'period.open' } })).toBe(1);
  });

  it('kỳ không tồn tại → 404 NOT_FOUND cho mọi hành động', async () => {
    for (const a of ['open', 'close', 'reopen', 'sync-units'] as const) {
      const res = await act('khong-ton-tai', a);
      expect(res.status, a).toBe(404);
      expect(errorCode(res)).toBe('NOT_FOUND');
    }
    expect((await call(app, 'GET', '/api/periods/khong-ton-tai', { sess: sOfficer })).status).toBe(404);
    expect((await call(app, 'GET', '/api/periods/khong-ton-tai/progress', { sess: sOfficer })).status).toBe(404);
    expect((await call(app, 'PATCH', '/api/periods/khong-ton-tai', { sess: sOfficer, body: { dueAt: '2027-01-01' } })).status).toBe(404);
  });
});

describe('Khóa sổ / mở lại / sửa kỳ', () => {
  it('chuyển trạng thái đúng thứ tự; sai trạng thái → 409 INVALID_STATE; mỗi lần thành công ghi 1 nhật ký', async () => {
    const p = await makePeriod(w.template.id, actorOf(w.officer), { open: false });
    await prisma.auditLog.deleteMany();
    for (const a of ['close', 'reopen', 'sync-units'] as const) {
      const res = await act(p.id, a);
      expect(res.status, `DRAFT/${a}`).toBe(409);
      expect(errorCode(res)).toBe('INVALID_STATE');
    }
    expect((await act(p.id, 'open')).status).toBe(200);
    const reopenOpen = await act(p.id, 'reopen');
    expect(reopenOpen.status).toBe(409);
    expect(errorCode(reopenOpen)).toBe('INVALID_STATE');

    const closed = await act(p.id, 'close');
    expect(closed.status).toBe(200);
    expect(dto(closed)).toMatchObject({ status: 'CLOSED' });
    expect(dto(closed).closedAt).not.toBeNull();
    for (const a of ['close', 'open', 'sync-units'] as const) {
      const res = await act(p.id, a);
      expect(res.status, `CLOSED/${a}`).toBe(409);
      expect(errorCode(res)).toBe('INVALID_STATE');
    }
    const reopened = await act(p.id, 'reopen');
    expect(reopened.status).toBe(200);
    expect(dto(reopened)).toMatchObject({ status: 'OPEN', closedAt: null });

    const actions = (await prisma.auditLog.findMany({ orderBy: { createdAt: 'asc' } })).map((l) => l.action);
    expect(actions).toEqual(['period.open', 'period.close', 'period.reopen']);
  });

  it('khóa sổ đồng thời hai lần → đúng một thành công', async () => {
    const p = await makePeriod(w.template.id, actorOf(w.officer));
    const rs = await Promise.all([act(p.id, 'close'), act(p.id, 'close', sAdmin)]);
    expect(rs.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await prisma.auditLog.count({ where: { action: 'period.close' } })).toBe(1);
  });

  it('sửa hạn nộp khi DRAFT/OPEN được; khi CLOSED → 409 INVALID_STATE (mục 13.4); đổi hạn KHÔNG tính lại isLate', async () => {
    const p = await makePeriod(w.template.id, actorOf(w.officer));
    const rep = await reportOf(p.id, w.unitA.id);
    await driveReport(rep.id, { [w.indReq.id]: 1 }, 'SUBMITTED', { unit: actorOf(w.userA) });
    expect((await prisma.report.findUniqueOrThrow({ where: { id: rep.id } })).isLate).toBe(false);
    await prisma.auditLog.deleteMany();

    const res = await call(app, 'PATCH', `/api/periods/${p.id}`, { sess: sOfficer, body: { dueAt: '2020-01-01T00:00:00Z' } });
    expect(res.status).toBe(200);
    expect(dto(res).dueAt).toBe('2020-01-01T00:00:00.000Z');
    expect((await prisma.report.findUniqueOrThrow({ where: { id: rep.id } })).isLate).toBe(false);
    expect(await prisma.auditLog.count({ where: { action: 'period.update' } })).toBe(1);

    await act(p.id, 'close');
    const closed = await call(app, 'PATCH', `/api/periods/${p.id}`, { sess: sOfficer, body: { dueAt: '2030-01-01T00:00:00Z' } });
    expect(closed.status).toBe(409);
    expect(errorCode(closed)).toBe('INVALID_STATE');
    expect((await prisma.reportPeriod.findUniqueOrThrow({ where: { id: p.id } })).dueAt.toISOString()).toBe('2020-01-01T00:00:00.000Z');
  });
});

describe('Đồng bộ đơn vị & bất biến của kỳ đã mở', () => {
  it('đồng bộ: thêm báo cáo cho đơn vị mới được giao, KHÔNG xóa/sửa báo cáo đã có (kể cả đơn vị đã ngừng hoạt động)', async () => {
    const p = await makePeriod(w.template.id, actorOf(w.officer));
    const repA = await reportOf(p.id, w.unitA.id);
    await driveReport(repA.id, { [w.indReq.id]: 5 }, 'SUBMITTED', { unit: actorOf(w.userA) });
    const before = await prisma.report.findUniqueOrThrow({ where: { id: repA.id }, include: { values: true } });

    const unitNew = await makeUnit(w.k1.id, { code: 'DV_MOI' });
    await prisma.unit.update({ where: { id: w.unitB.id }, data: { isActive: false } });
    await prisma.auditLog.deleteMany();

    const res = await act(p.id, 'sync-units');
    expect(res.status).toBe(200);
    expect(dto(res).progress.total).toBe(4);
    const reports = await prisma.report.findMany({ where: { periodId: p.id }, include: { unit: true } });
    expect(reports.map((r) => r.unit.code).sort()).toEqual(['DV_A', 'DV_B', 'DV_C', 'DV_MOI']);
    expect(reports.find((r) => r.unitId === unitNew.id)).toMatchObject({ status: 'DRAFT', version: 1 });
    expect(await prisma.report.findUniqueOrThrow({ where: { id: repA.id }, include: { values: true } })).toEqual(before);
    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'period.sync_units', entityId: p.id });
    expect((logs[0]!.detail as { reportsCreated: number }).reportsCreated).toBe(1);

    // Đồng bộ lần nữa: không tạo trùng.
    expect((await act(p.id, 'sync-units')).status).toBe(200);
    expect(await prisma.report.count({ where: { periodId: p.id } })).toBe(4);
  });

  it('sửa biểu mẫu SAU khi mở kỳ không ảnh hưởng kỳ đã mở (PeriodIndicator); kỳ mở sau dùng cấu hình mới', async () => {
    const p1 = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 1 });
    const extra = await makeIndicator(w.field.id, { code: 'CT_THEM' });
    const put = await call(app, 'PUT', `/api/templates/${w.template.id}/indicators`, { sess: sOfficer, body: { items: [{ indicatorId: extra.id, sortOrder: 1, isRequired: true }] } });
    expect(put.status).toBe(200);
    const assign = await call(app, 'PUT', `/api/templates/${w.template.id}/assignments`, { sess: sOfficer, body: { unitTypeIds: [w.k2.id], unitIds: [] } });
    expect(assign.status).toBe(200);

    // Kỳ 1: vẫn 2 chỉ tiêu cũ, vẫn 3 báo cáo.
    expect((await prisma.periodIndicator.findMany({ where: { periodId: p1.id } })).map((x) => x.indicatorId).sort()).toEqual([w.indReq.id, w.indOpt.id].sort());
    expect(await prisma.report.count({ where: { periodId: p1.id } })).toBe(3);
    const sA = await sessionFor(w.userA);
    const repA = await reportOf(p1.id, w.unitA.id);
    const detail = await call(app, 'GET', `/api/reports/${repA.id}`, { sess: sA });
    expect((detail.body as { data: { indicators: Array<{ code: string }> } }).data.indicators.map((i) => i.code)).toEqual(['CT_REQ', 'CT_OPT']);
    // Chỉ tiêu mới thêm vào biểu mẫu không ghi được vào báo cáo của kỳ cũ.
    const bad = await call(app, 'PUT', `/api/reports/${repA.id}/values`, { sess: sA, body: { version: 1, values: [{ indicatorId: extra.id, value: 1 }] } });
    expect(bad.status).toBe(422);
    // Kỳ cũ vẫn gửi được theo chỉ tiêu cũ.
    const ok = await call(app, 'PUT', `/api/reports/${repA.id}/values`, { sess: sA, body: { version: 1, values: [{ indicatorId: w.indReq.id, value: 1 }] } });
    expect(ok.status).toBe(200);
    expect((await call(app, 'POST', `/api/reports/${repA.id}/submit`, { sess: sA, body: { version: 2 } })).status).toBe(200);

    // Kỳ 2 (mở sau): cấu hình mới — 1 chỉ tiêu, chỉ đơn vị C.
    const p2 = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 2 });
    expect((await prisma.periodIndicator.findMany({ where: { periodId: p2.id } })).map((x) => x.indicatorId)).toEqual([extra.id]);
    expect((await prisma.report.findMany({ where: { periodId: p2.id } })).map((r) => r.unitId)).toEqual([w.unitC.id]);
  });

  it('đơn vị bị vô hiệu hóa sau khi mở kỳ: báo cáo vẫn giữ và vẫn tính trong tiến độ (mục 13.5)', async () => {
    const p = await makePeriod(w.template.id, actorOf(w.officer));
    const rep = await reportOf(p.id, w.unitB.id);
    await driveReport(rep.id, { [w.indReq.id]: 4 }, 'APPROVED', { unit: actorOf(w.userB), reviewer: actorOf(w.officer) });
    const off = await call(app, 'PATCH', `/api/units/${w.unitB.id}`, { sess: sAdmin, body: { isActive: false } });
    expect(off.status).toBe(200);
    const res = await call(app, 'GET', `/api/periods/${p.id}/progress`, { sess: sOfficer });
    expect(res.status).toBe(200);
    const body = (res.body as { data: { summary: PeriodDto['progress']; reports: Array<{ unit: { code: string }; status: string }> } }).data;
    expect(body.summary).toEqual({ total: 3, notStarted: 2, draft: 0, submitted: 0, returned: 0, approved: 1, late: 0 });
    expect(body.reports.map((r) => [r.unit.code, r.status])).toEqual([
      ['DV_A', 'DRAFT'],
      ['DV_B', 'APPROVED'],
      ['DV_C', 'DRAFT'],
    ]);
  });
});

describe('Tiến độ kỳ', () => {
  it('đếm đúng theo trạng thái: chưa nhập / đang nhập / đã gửi / bị trả / đã duyệt / nộp muộn', async () => {
    // 5 đơn vị trong K1+K2: A (đã duyệt, muộn), B (đã gửi, muộn), C (bị trả), D (đang nhập), E (chưa nhập).
    const unitD = await makeUnit(w.k2.id, { code: 'DV_D', sortOrder: 4 });
    const userD = await makeUser('UNIT_USER', { unitId: unitD.id });
    await makeUnit(w.k2.id, { code: 'DV_E', sortOrder: 5 });
    const p = await makePeriod(w.template.id, actorOf(w.officer));
    const reviewer = actorOf(w.officer);
    const id = async (unitId: string) => (await reportOf(p.id, unitId)).id;

    // C gửi đúng hạn rồi bị trả; D chỉ lưu nháp.
    await driveReport(await id(w.unitC.id), { [w.indReq.id]: 3 }, 'RETURNED', { unit: actorOf(w.userC), reviewer });
    await driveReport(await id(unitD.id), { [w.indReq.id]: 4 }, 'DRAFT', { unit: actorOf(userD) });
    // Quá hạn rồi A, B mới gửi → isLate.
    await prisma.reportPeriod.update({ where: { id: p.id }, data: { dueAt: new Date(Date.now() - 60_000) } });
    await driveReport(await id(w.unitA.id), { [w.indReq.id]: 1 }, 'APPROVED', { unit: actorOf(w.userA), reviewer });
    await driveReport(await id(w.unitB.id), { [w.indReq.id]: 2 }, 'SUBMITTED', { unit: actorOf(w.userB) });

    const expected = { total: 5, notStarted: 1, draft: 1, submitted: 1, returned: 1, approved: 1, late: 2 };
    const res = await call(app, 'GET', `/api/periods/${p.id}/progress`, { sess: sOfficer });
    expect(res.status).toBe(200);
    const body = (res.body as { data: { summary: unknown; reports: Array<{ unit: { code: string }; status: string; started: boolean; isLate: boolean }> } }).data;
    expect(body.summary).toEqual(expected);
    expect(body.reports.map((r) => [r.unit.code, r.status, r.started, r.isLate])).toEqual([
      ['DV_A', 'APPROVED', true, true],
      ['DV_B', 'SUBMITTED', true, true],
      ['DV_C', 'RETURNED', true, false],
      ['DV_D', 'DRAFT', true, false],
      ['DV_E', 'DRAFT', false, false],
    ]);
    // Mọi Period trả về (chi tiết và danh sách) đều kèm progress giống nhau.
    expect(dto(await call(app, 'GET', `/api/periods/${p.id}`, { sess: sOfficer })).progress).toEqual(expected);
    const list = await call(app, 'GET', '/api/periods', { sess: sOfficer });
    expect((list.body as { data: PeriodDto[] }).data.find((x) => x.id === p.id)!.progress).toEqual(expected);

    // Dashboard Ban: đang mở 1 kỳ; chờ duyệt 1; quá hạn chưa gửi = DRAFT/RETURNED của kỳ OPEN đã quá hạn = C, D, E.
    const dash = await call(app, 'GET', '/api/dashboard', { sess: sOfficer });
    const stats = (dash.body as { data: { kind: string; stats: Record<string, number> } }).data;
    expect(stats.kind).toBe('BNC');
    expect(stats.stats).toEqual({ activeUnits: 5, openPeriods: 1, pendingReview: 1, lateReports: 3 });
  });
});
