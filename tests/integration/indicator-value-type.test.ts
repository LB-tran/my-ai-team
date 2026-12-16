/**
 * QUYẾT ĐỊNH 13.17 (xử lý INFO-12) — không đổi được `valueType` của chỉ tiêu đã có số liệu (`ReportValue`)
 * hoặc đã nằm trong ảnh chụp của một kỳ (`PeriodIndicator`) → 409 CONFLICT.
 * Lý do: ảnh chụp của kỳ tham chiếu chỉ tiêu "sống" (kiểu giá trị đọc từ Indicator), nên đổi DECIMAL → INTEGER
 * sẽ làm số liệu thập phân đã lưu trở thành không hợp lệ.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { actorOf, driveReport, makeIndicator, makePeriod, makeTemplate, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sAdmin: Sess;
let sOfficer: Sess;
let sViewer: Sess;
let sUnit: Sess;
const CONFLICT_MESSAGE = 'Không thể đổi kiểu giá trị của chỉ tiêu đã có số liệu hoặc đã được dùng trong kỳ báo cáo.';

const patch = (id: string, body: Record<string, unknown>, sess: Sess = sOfficer) => call(app, 'PATCH', `/api/indicators/${id}`, { sess, body });
const row = (id: string) => prisma.indicator.findUniqueOrThrow({ where: { id } });
const updateAudits = (id: string) => prisma.auditLog.count({ where: { action: 'indicator.update', entityId: id } });

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);
  sOfficer = await sessionFor(w.officer);
  sViewer = await sessionFor(w.viewer);
  sUnit = await sessionFor(w.userA);
});

describe('13.17 — được phép đổi kiểu giá trị khi chỉ tiêu chưa được dùng', () => {
  it('chỉ tiêu chưa dùng ở đâu: INTEGER → DECIMAL → INTEGER đều 200, mỗi lần đúng 1 bản ghi nhật ký có from/to', async () => {
    const ind = await makeIndicator(w.field.id, { valueType: 'INTEGER' });
    const a = await patch(ind.id, { valueType: 'DECIMAL' });
    expect(a.status).toBe(200);
    expect((a.body as { data: { valueType: string } }).data.valueType).toBe('DECIMAL');
    expect((await row(ind.id)).valueType).toBe('DECIMAL');
    const b = await patch(ind.id, { valueType: 'INTEGER' }, sAdmin);
    expect(b.status).toBe(200);
    expect((await row(ind.id)).valueType).toBe('INTEGER');
    const audits = await prisma.auditLog.findMany({ where: { action: 'indicator.update', entityId: ind.id }, orderBy: { createdAt: 'asc' } });
    expect(audits).toHaveLength(2);
    expect((audits[0]!.detail as { changes: Record<string, unknown> }).changes).toEqual({ valueType: { from: 'INTEGER', to: 'DECIMAL' } });
    expect((audits[1]!.detail as { changes: Record<string, unknown> }).changes).toEqual({ valueType: { from: 'DECIMAL', to: 'INTEGER' } });
  });

  it('chỉ tiêu mới chỉ nằm trong biểu mẫu, hoặc trong kỳ còn ở trạng thái NHÁP (chưa có ảnh chụp) → vẫn đổi được', async () => {
    const ind = await makeIndicator(w.field.id, { valueType: 'INTEGER' });
    const tpl = await makeTemplate({ indicators: [{ id: ind.id }], unitTypeIds: [w.k1.id] });
    expect((await patch(ind.id, { valueType: 'DECIMAL' })).status).toBe(200);
    const draft = await makePeriod(tpl.id, actorOf(w.officer), { year: 2027, index: 1, open: false });
    expect(draft.status).toBe('DRAFT');
    expect(await prisma.periodIndicator.count({ where: { indicatorId: ind.id } })).toBe(0);
    expect((await patch(ind.id, { valueType: 'INTEGER' })).status).toBe(200);
    expect((await row(ind.id)).valueType).toBe('INTEGER');
  });
});

describe('13.17 — bị chặn khi đã có ảnh chụp kỳ hoặc số liệu', () => {
  it('kỳ đã MỞ (có ảnh chụp, chưa có số liệu) → 409 CONFLICT, chỉ tiêu không đổi, không ghi nhật ký', async () => {
    const ind = await makeIndicator(w.field.id, { valueType: 'INTEGER' });
    const tpl = await makeTemplate({ indicators: [{ id: ind.id }], unitTypeIds: [w.k1.id] });
    const p = await makePeriod(tpl.id, actorOf(w.officer), { year: 2027, index: 2 });
    expect(await prisma.periodIndicator.count({ where: { periodId: p.id, indicatorId: ind.id } })).toBe(1);
    expect(await prisma.reportValue.count({ where: { indicatorId: ind.id } })).toBe(0);
    const before = await row(ind.id);

    for (const sess of [sOfficer, sAdmin]) {
      const res = await patch(ind.id, { valueType: 'DECIMAL' }, sess);
      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: { code: 'CONFLICT', message: CONFLICT_MESSAGE } });
    }
    const after = await row(ind.id);
    expect(after.valueType).toBe('INTEGER');
    expect(after.updatedAt).toEqual(before.updatedAt);
    expect(await updateAudits(ind.id)).toBe(0);
  });

  it('đã có số liệu thập phân: DECIMAL → INTEGER bị chặn ở mọi trạng thái báo cáo/kỳ; số liệu đã lưu giữ nguyên', async () => {
    const ind = await makeIndicator(w.field.id, { valueType: 'DECIMAL', unitLabel: 'triệu đồng' });
    const tpl = await makeTemplate({ indicators: [{ id: ind.id }], unitTypeIds: [w.k1.id] });
    const p = await makePeriod(tpl.id, actorOf(w.officer), { year: 2027, index: 3 });
    const rep = await reportOf(p.id, w.unitA.id);
    await driveReport(rep.id, { [ind.id]: 12.75 }, 'DRAFT', { unit: actorOf(w.userA) });
    expect((await patch(ind.id, { valueType: 'INTEGER' })).status).toBe(409);

    await driveReport(rep.id, { [ind.id]: 12.75 }, 'APPROVED', { unit: actorOf(w.userA), reviewer: actorOf(w.officer) });
    expect((await patch(ind.id, { valueType: 'INTEGER' })).status).toBe(409);

    expect((await call(app, 'POST', `/api/periods/${p.id}/close`, { sess: sOfficer, body: {} })).status).toBe(200);
    const closed = await patch(ind.id, { valueType: 'INTEGER' });
    expect(closed.status).toBe(409);
    expect(errorCode(closed)).toBe('CONFLICT');

    expect((await row(ind.id)).valueType).toBe('DECIMAL');
    const stored = await prisma.reportValue.findFirstOrThrow({ where: { reportId: rep.id, indicatorId: ind.id } });
    expect(Number(stored.value)).toBe(12.75);
    // Tổng hợp vẫn đọc được số thập phân đã lưu.
    const agg = await call(app, 'GET', `/api/aggregation/periods/${p.id}`, { sess: sOfficer });
    expect(agg.status).toBe(200);
    expect(JSON.stringify(agg.body)).toContain('12.75');
  });

  it('nguyên tử: PATCH kèm các trường khác cùng lúc với valueType bị chặn → 409 và KHÔNG trường nào được ghi', async () => {
    const before = await row(w.indOpt.id); // CT_OPT (DECIMAL) — đưa vào ảnh chụp ngay dưới đây
    await makePeriod(w.template.id, actorOf(w.officer), { year: 2027, index: 4 });
    const res = await patch(w.indOpt.id, { valueType: 'INTEGER', name: 'Tên bị đổi lén', unitLabel: 'vụ', isActive: false, sortOrder: 999 });
    expect(res.status).toBe(409);
    const after = await row(w.indOpt.id);
    expect(after).toEqual(before);
    expect(await updateAudits(w.indOpt.id)).toBe(0);
  });

  it('gửi valueType TRÙNG giá trị hiện tại (không đổi kiểu) kèm trường khác → 200; các trường khác vẫn sửa được khi đã có số liệu', async () => {
    const res = await patch(w.indOpt.id, { valueType: 'DECIMAL', name: 'Số tiền thu hồi (đã sửa tên)' });
    expect(res.status).toBe(200);
    const after = await row(w.indOpt.id);
    expect(after.valueType).toBe('DECIMAL');
    expect(after.name).toBe('Số tiền thu hồi (đã sửa tên)');
    expect((await patch(w.indOpt.id, { unitLabel: 'nghìn đồng' })).status).toBe(200);
  });
});

describe('13.17 — không có đường vòng', () => {
  it('giá trị valueType lạ / kiểu sai / khóa lạ → 400; PUT/DELETE không tồn tại → 404; tạo lại cùng mã → 409', async () => {
    for (const body of [{ valueType: 'TEXT' }, { valueType: 'integer' }, { valueType: 1 }, { valueType: null }, { valueType: ['INTEGER'] }, { valuetype: 'INTEGER' }, { value_type: 'INTEGER' }]) {
      const res = await patch(w.indOpt.id, body as Record<string, unknown>);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    for (const method of ['PUT', 'DELETE'] as const) {
      const res = await call(app, method, `/api/indicators/${w.indOpt.id}`, { sess: sAdmin, body: { valueType: 'INTEGER' } });
      expect(res.status).toBe(404);
    }
    const dup = await call(app, 'POST', '/api/indicators', {
      sess: sOfficer,
      body: { code: 'CT_OPT', name: 'Trùng mã', fieldId: w.field.id, unitLabel: 'vụ', valueType: 'INTEGER', aggregation: 'SUM', childRule: 'NONE' },
    });
    expect(dup.status).toBe(409);
    expect((await row(w.indOpt.id)).valueType).toBe('DECIMAL');
  });

  it('không đổi được kiểu giá trị qua endpoint biểu mẫu (khóa valueType bị từ chối ở PUT /templates/:id/indicators)', async () => {
    const tpl = await makeTemplate({ indicators: [{ id: w.indOpt.id }], unitTypeIds: [w.k1.id] });
    // Đối chứng: thân hợp lệ (không có valueType) được chấp nhận.
    const ok = await call(app, 'PUT', `/api/templates/${tpl.id}/indicators`, { sess: sOfficer, body: { items: [{ indicatorId: w.indOpt.id, sortOrder: 10, isRequired: false }] } });
    expect(ok.status).toBe(200);
    const res = await call(app, 'PUT', `/api/templates/${tpl.id}/indicators`, {
      sess: sOfficer,
      body: { items: [{ indicatorId: w.indOpt.id, sortOrder: 10, isRequired: false, valueType: 'INTEGER' }] },
    });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: 'Trường này không được phép.', details: [{ path: 'items.0.valueType', message: 'Trường này không được phép.' }] } });
    expect((await row(w.indOpt.id)).valueType).toBe('DECIMAL');
  });

  it('vai trò không có quyền quản lý danh mục (lãnh đạo Ban, cán bộ đơn vị, chưa đăng nhập) → 403/401, không phụ thuộc trạng thái chỉ tiêu', async () => {
    const free = await makeIndicator(w.field.id, { valueType: 'INTEGER' });
    for (const sess of [sViewer, sUnit]) {
      const res = await patch(free.id, { valueType: 'DECIMAL' }, sess);
      expect(res.status).toBe(403);
      expect(errorCode(res)).toBe('FORBIDDEN');
    }
    expect((await call(app, 'PATCH', `/api/indicators/${free.id}`, { body: { valueType: 'DECIMAL' } })).status).toBe(401);
    expect((await row(free.id)).valueType).toBe('INTEGER');
  });

  it('PATCH không tạo thay đổi vẫn ghi nhật ký với changes rỗng (giữ nguyên, đã được chấp nhận ở 13.17)', async () => {
    const ind = await makeIndicator(w.field.id, { valueType: 'INTEGER', name: 'Không đổi' });
    const res = await patch(ind.id, { name: 'Không đổi' });
    expect(res.status).toBe(200);
    const audits = await prisma.auditLog.findMany({ where: { action: 'indicator.update', entityId: ind.id } });
    expect(audits).toHaveLength(1);
    expect((audits[0]!.detail as { changes: Record<string, unknown> }).changes).toEqual({});
  });
});
