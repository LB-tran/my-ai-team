/**
 * NHÓM 6 — QUY TRÌNH BÁO CÁO & ĐỒNG THỜI (ARCHITECTURE.md mục 6.3, 6.4, 8.14, 13.1, 13.2).
 * Kiểm tra qua API thật (Supertest) và đối chiếu trạng thái CSDL sau mỗi bước.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import type { Response } from 'supertest';
import { PAST, actorOf, makePeriod, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sA: Sess;
let sOfficer: Sess;
let sAdmin: Sess;
let periodId: string;
let repA: string;

type Detail = {
  id: string;
  status: string;
  version: number;
  started: boolean;
  isLate: boolean;
  note: string | null;
  reviewNote: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  submittedBy: { id: string } | null;
  reviewedBy: { id: string } | null;
  allowedActions: string[];
  indicators: Array<{ indicatorId: string; value: number | null; note: string | null }>;
  history: Array<{ action: string; fromStatus: string; toStatus: string; note: string | null; actor: { id: string } }>;
};
const data = (res: Response): Detail => (res.body as { data: Detail }).data;

const row = (id = repA) => prisma.report.findUniqueOrThrow({ where: { id }, include: { values: true, history: { orderBy: { createdAt: 'asc' } } } });
const valuesOf = async (id = repA): Promise<Record<string, string | null>> =>
  Object.fromEntries((await prisma.reportValue.findMany({ where: { reportId: id } })).map((v) => [v.indicatorId, v.value?.toString() ?? null]));

const save = (sess: Sess, version: number, values: Array<{ indicatorId: string; value: number | null; note?: string | null }>, extra: Record<string, unknown> = {}, id = repA) =>
  call(app, 'PUT', `/api/reports/${id}/values`, { sess, body: { version, values, ...extra } });
const submit = (sess: Sess, version: number, id = repA) => call(app, 'POST', `/api/reports/${id}/submit`, { sess, body: { version } });
const withdraw = (sess: Sess, id = repA) => call(app, 'POST', `/api/reports/${id}/withdraw`, { sess, body: {} });
const approve = (sess: Sess, note?: string, id = repA) => call(app, 'POST', `/api/reports/${id}/approve`, { sess, body: note === undefined ? {} : { note } });
const giveBack = (sess: Sess, reason: unknown, id = repA) => call(app, 'POST', `/api/reports/${id}/return`, { sess, body: { reason } });

/** Lưu đủ số liệu hợp lệ rồi trả version mới. */
async function fill(req = 5, opt: number | null = 1.5): Promise<number> {
  const r = await row();
  const res = await save(sA, r.version, [
    { indicatorId: w.indReq.id, value: req },
    { indicatorId: w.indOpt.id, value: opt },
  ]);
  expect(res.status).toBe(200);
  return data(res).version;
}
async function toSubmitted(): Promise<number> {
  const v = await fill();
  const res = await submit(sA, v);
  expect(res.status).toBe(200);
  return data(res).version;
}

beforeEach(async () => {
  await resetDb();
  w = await seedWorld();
  const p = await makePeriod(w.template.id, actorOf(w.officer), { year: 2026, index: 11 });
  periodId = p.id;
  repA = (await reportOf(p.id, w.unitA.id)).id;
  sA = await sessionFor(w.userA);
  sOfficer = await sessionFor(w.officer);
  sAdmin = await sessionFor(w.admin);
  await prisma.auditLog.deleteMany();
});

// ---------------------------------------------------------------------------------------------
describe('Lưu nháp (SAVE)', () => {
  it('báo cáo mới: DRAFT, version 1, chưa bắt đầu; đơn vị được SAVE/SUBMIT', async () => {
    const res = await call(app, 'GET', `/api/reports/${repA}`, { sess: sA });
    expect(res.status).toBe(200);
    const d = data(res);
    expect(d).toMatchObject({ status: 'DRAFT', version: 1, started: false, isLate: false, submittedAt: null, reviewedAt: null });
    expect(d.allowedActions).toEqual(['SAVE', 'SUBMIT']);
    expect(d.indicators.map((i) => i.indicatorId)).toEqual([w.indReq.id, w.indOpt.id]);
    expect(d.indicators.every((i) => i.value === null)).toBe(true);
    expect(d.history).toEqual([]);
    // Ban chỉ xem: không có hành động nào trên báo cáo DRAFT.
    expect(data(await call(app, 'GET', `/api/reports/${repA}`, { sess: sOfficer })).allowedActions).toEqual([]);
  });

  it('lưu: 200, version +1, số liệu vào CSDL đúng, trạng thái giữ nguyên, KHÔNG ghi lịch sử/nhật ký', async () => {
    const res = await save(sA, 1, [
      { indicatorId: w.indReq.id, value: 12, note: 'ghi chú' },
      { indicatorId: w.indOpt.id, value: 3.25 },
    ], { note: 'Thuyết minh' });
    expect(res.status).toBe(200);
    expect(data(res)).toMatchObject({ status: 'DRAFT', version: 2, started: true, note: 'Thuyết minh' });
    expect(await valuesOf()).toEqual({ [w.indReq.id]: '12', [w.indOpt.id]: '3.25' });
    const r = await row();
    expect(r.firstEditedAt).not.toBeNull();
    expect(r.lastEditedById).toBe(w.userA.id);
    expect(r.history).toHaveLength(0);
    expect(await prisma.auditLog.count()).toBe(0);
  });

  it('lưu là GHI ĐÈ TOÀN BỘ: chỉ tiêu không gửi lại bị xóa giá trị', async () => {
    await fill(5, 1.5);
    const r = await row();
    const res = await save(sA, r.version, [{ indicatorId: w.indReq.id, value: 6 }]);
    expect(res.status).toBe(200);
    expect(await valuesOf()).toEqual({ [w.indReq.id]: '6' });
  });

  it.each([
    ['số âm', -1, 'OUT_OF_RANGE'],
    ['vượt giới hạn Decimal(18,2)', 1_000_000_000_000, 'OUT_OF_RANGE'],
    ['số lẻ cho chỉ tiêu INTEGER', 1.5, 'NOT_INTEGER'],
  ])('giá trị sai cho chỉ tiêu INTEGER (%s) → 422 REPORT_INVALID, không ghi gì', async (_l, value, code) => {
    const res = await save(sA, 1, [{ indicatorId: w.indReq.id, value }]);
    expect(res.status).toBe(422);
    expect(errorCode(res)).toBe('REPORT_INVALID');
    const details = (res.body as { error: { details: Array<{ indicatorId: string; code: string; message: string }> } }).error.details;
    expect(details).toHaveLength(1);
    expect(details[0]).toMatchObject({ indicatorId: w.indReq.id, code });
    expect(details[0]!.message.length).toBeGreaterThan(0);
    const r = await row();
    expect(r.version).toBe(1);
    expect(r.values).toHaveLength(0);
  });

  it('chỉ tiêu DECIMAL: 2 số lẻ được nhận chính xác, 3 số lẻ → 422', async () => {
    const ok = await save(sA, 1, [{ indicatorId: w.indOpt.id, value: 0.07 }]);
    expect(ok.status).toBe(200);
    expect(await valuesOf()).toEqual({ [w.indOpt.id]: '0.07' });
    const bad = await save(sA, 2, [{ indicatorId: w.indOpt.id, value: 1.005 }]);
    expect(bad.status).toBe(422);
    expect(errorCode(bad)).toBe('REPORT_INVALID');
    expect(await valuesOf()).toEqual({ [w.indOpt.id]: '0.07' });
  });

  it('giá trị biên: 0 và 999.999.999.999,99 được nhận nguyên vẹn', async () => {
    const res = await save(sA, 1, [
      { indicatorId: w.indReq.id, value: 0 },
      { indicatorId: w.indOpt.id, value: 999_999_999_999.99 },
    ]);
    expect(res.status).toBe(200);
    expect(await valuesOf()).toEqual({ [w.indReq.id]: '0', [w.indOpt.id]: '999999999999.99' });
    expect(data(res).indicators.find((i) => i.indicatorId === w.indOpt.id)!.value).toBe(999_999_999_999.99);
  });

  it.each([
    ['chuỗi thay cho số', '5'],
    ['boolean', true],
    ['mảng', [5]],
    ['đối tượng', { $gt: 0 }],
  ])('kiểu sai (%s) → 400 VALIDATION_ERROR với path values.0.value', async (_l, value) => {
    const res = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body: { version: 1, values: [{ indicatorId: w.indReq.id, value }] } });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    expect((res.body as { error: { details: Array<{ path: string }> } }).error.details.map((d) => d.path)).toContain('values.0.value');
    expect((await row()).version).toBe(1);
  });

  it('trùng chỉ tiêu trong danh sách → 400; version thiếu/sai kiểu → 400', async () => {
    const dup = await save(sA, 1, [
      { indicatorId: w.indReq.id, value: 1 },
      { indicatorId: w.indReq.id, value: 2 },
    ]);
    expect(dup.status).toBe(400);
    expect(errorCode(dup)).toBe('VALIDATION_ERROR');
    for (const body of [{ values: [] }, { version: '1', values: [] }, { version: 0, values: [] }, { version: 1.5, values: [] }, { version: 1 }]) {
      const res = await call(app, 'PUT', `/api/reports/${repA}/values`, { sess: sA, body });
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
    expect((await row()).version).toBe(1);
  });

  it('version cũ → 409 VERSION_CONFLICT, số liệu không bị ghi đè', async () => {
    await fill(5, 1.5); // version 2
    const res = await save(sA, 1, [{ indicatorId: w.indReq.id, value: 99 }]);
    expect(res.status).toBe(409);
    expect(errorCode(res)).toBe('VERSION_CONFLICT');
    expect(await valuesOf()).toEqual({ [w.indReq.id]: '5', [w.indOpt.id]: '1.5' });
    expect((await row()).version).toBe(2);
    // version "tương lai" cũng bị từ chối.
    const future = await save(sA, 3, [{ indicatorId: w.indReq.id, value: 99 }]);
    expect(future.status).toBe(409);
    expect(errorCode(future)).toBe('VERSION_CONFLICT');
  });
});

// ---------------------------------------------------------------------------------------------
describe('Gửi (SUBMIT)', () => {
  it('thiếu chỉ tiêu bắt buộc → 422 REPORT_INVALID (REQUIRED); trạng thái/version không đổi; không lịch sử, không nhật ký', async () => {
    const r1 = await save(sA, 1, [{ indicatorId: w.indOpt.id, value: 2 }]);
    const v = data(r1).version;
    const res = await submit(sA, v);
    expect(res.status).toBe(422);
    expect(errorCode(res)).toBe('REPORT_INVALID');
    expect((res.body as { error: { details: unknown[] } }).error.details).toEqual([{ indicatorId: w.indReq.id, code: 'REQUIRED', message: expect.any(String) }]);
    const r = await row();
    expect(r).toMatchObject({ status: 'DRAFT', version: v, submittedAt: null, submittedById: null });
    expect(r.history).toHaveLength(0);
    expect(await prisma.auditLog.count()).toBe(0);
  });

  it('báo cáo trống hoàn toàn → 422; giá trị 0 cho chỉ tiêu bắt buộc là hợp lệ', async () => {
    expect((await submit(sA, 1)).status).toBe(422);
    const s = await save(sA, 1, [{ indicatorId: w.indReq.id, value: 0 }]);
    const ok = await submit(sA, data(s).version);
    expect(ok.status).toBe(200);
    expect(data(ok).status).toBe('SUBMITTED');
  });

  it('gửi đúng hạn: SUBMITTED, version +1, isLate=false, ghi người/giờ gửi; đúng 1 lịch sử (kèm snapshot) và 1 nhật ký', async () => {
    const v = await fill(5, 1.5);
    const res = await submit(sA, v);
    expect(res.status).toBe(200);
    const d = data(res);
    expect(d).toMatchObject({ status: 'SUBMITTED', version: v + 1, isLate: false, started: true });
    expect(d.submittedBy).toEqual({ id: w.userA.id, fullName: expect.any(String) });
    expect(d.submittedAt).not.toBeNull();
    expect(d.allowedActions).toEqual(['WITHDRAW']);
    expect(d.history).toHaveLength(1);
    expect(d.history[0]).toMatchObject({ action: 'SUBMIT', fromStatus: 'DRAFT', toStatus: 'SUBMITTED', actor: { id: w.userA.id } });

    const r = await row();
    expect(r.submittedById).toBe(w.userA.id);
    expect(r.history).toHaveLength(1);
    const snap = r.history[0]!.snapshot as { values: Array<{ indicatorId: string; code: string; value: string | null }> };
    expect(snap.values.map((x) => [x.code, x.value]).sort()).toEqual([
      ['CT_OPT', '1.5'],
      ['CT_REQ', '5'],
    ]);

    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'report.submit', actorId: w.userA.id, entityType: 'Report', entityId: repA });

    // Ban tổng hợp: được duyệt/trả.
    expect(data(await call(app, 'GET', `/api/reports/${repA}`, { sess: sOfficer })).allowedActions).toEqual(['APPROVE', 'RETURN']);
  });

  it('gửi sau hạn nộp → isLate = true', async () => {
    await prisma.reportPeriod.update({ where: { id: periodId }, data: { dueAt: PAST() } });
    const v = await fill();
    const res = await submit(sA, v);
    expect(res.status).toBe(200);
    expect(data(res).isLate).toBe(true);
    expect((await row()).isLate).toBe(true);
  });

  it('version cũ khi gửi → 409 VERSION_CONFLICT; trạng thái không đổi', async () => {
    const v = await fill();
    const res = await submit(sA, v - 1);
    expect(res.status).toBe(409);
    expect(errorCode(res)).toBe('VERSION_CONFLICT');
    expect((await row()).status).toBe('DRAFT');
  });

  it('đã gửi rồi: lưu/gửi tiếp → 409 INVALID_STATE; số liệu và lịch sử không đổi', async () => {
    const v = await toSubmitted();
    const s = await save(sA, v, [{ indicatorId: w.indReq.id, value: 1000 }]);
    expect(s.status).toBe(409);
    expect(errorCode(s)).toBe('INVALID_STATE');
    const again = await submit(sA, v);
    expect(again.status).toBe(409);
    expect(errorCode(again)).toBe('INVALID_STATE');
    expect(await valuesOf()).toEqual({ [w.indReq.id]: '5', [w.indOpt.id]: '1.5' });
    const r = await row();
    expect(r.version).toBe(v);
    expect(r.history).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Rút lại (WITHDRAW)', () => {
  it('SUBMITTED → DRAFT: xóa người/giờ gửi, isLate=false (mục 13.2), version +1; 1 lịch sử + 1 nhật ký', async () => {
    await prisma.reportPeriod.update({ where: { id: periodId }, data: { dueAt: PAST() } });
    const v = await toSubmitted();
    expect((await row()).isLate).toBe(true);
    await prisma.auditLog.deleteMany();

    const res = await withdraw(sA);
    expect(res.status).toBe(200);
    expect(data(res)).toMatchObject({ status: 'DRAFT', version: v + 1, isLate: false, submittedAt: null, submittedBy: null });
    expect(data(res).allowedActions).toEqual(['SAVE', 'SUBMIT']);
    const r = await row();
    expect(r.submittedById).toBeNull();
    expect(r.history.map((h) => h.action)).toEqual(['SUBMIT', 'WITHDRAW']);
    // Số liệu giữ nguyên sau khi rút.
    expect(await valuesOf()).toEqual({ [w.indReq.id]: '5', [w.indOpt.id]: '1.5' });
    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'report.withdraw', actorId: w.userA.id, entityId: repA });
  });

  it('không rút được báo cáo DRAFT / APPROVED / RETURNED → 409 INVALID_STATE', async () => {
    const d = await withdraw(sA);
    expect(d.status).toBe(409);
    expect(errorCode(d)).toBe('INVALID_STATE');

    await toSubmitted();
    expect((await approve(sOfficer)).status).toBe(200);
    const a = await withdraw(sA);
    expect(a.status).toBe(409);
    expect(errorCode(a)).toBe('INVALID_STATE');
    expect((await row()).status).toBe('APPROVED');

    expect((await giveBack(sOfficer, 'Đề nghị rà soát lại')).status).toBe(200);
    const r = await withdraw(sA);
    expect(r.status).toBe(409);
    expect((await row()).status).toBe('RETURNED');
  });
});

// ---------------------------------------------------------------------------------------------
describe('Duyệt (APPROVE) / Trả lại (RETURN)', () => {
  it('duyệt: SUBMITTED → APPROVED, ghi người/giờ duyệt và ý kiến; đơn vị không sửa/gửi/rút được nữa', async () => {
    const v = await toSubmitted();
    await prisma.auditLog.deleteMany();
    const res = await approve(sOfficer, '  Đạt yêu cầu  ');
    expect(res.status).toBe(200);
    const d = data(res);
    expect(d).toMatchObject({ status: 'APPROVED', version: v + 1, reviewNote: 'Đạt yêu cầu' });
    expect(d.reviewedBy).toEqual({ id: w.officer.id, fullName: expect.any(String) });
    expect(d.allowedActions).toEqual(['RETURN']);
    const r = await row();
    expect(r.reviewedById).toBe(w.officer.id);
    expect(r.history.at(-1)).toMatchObject({ action: 'APPROVE', fromStatus: 'SUBMITTED', toStatus: 'APPROVED', actorId: w.officer.id, note: 'Đạt yêu cầu' });
    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'report.approve', actorId: w.officer.id, entityId: repA });

    for (const r2 of [await save(sA, v + 1, []), await submit(sA, v + 1), await withdraw(sA)]) {
      expect(r2.status).toBe(409);
      expect(errorCode(r2)).toBe('INVALID_STATE');
    }
    expect(data(await call(app, 'GET', `/api/reports/${repA}`, { sess: sA })).allowedActions).toEqual([]);
    expect((await row()).status).toBe('APPROVED');
  });

  it('không duyệt được báo cáo DRAFT / đã duyệt → 409 INVALID_STATE', async () => {
    const a = await approve(sOfficer);
    expect(a.status).toBe(409);
    expect(errorCode(a)).toBe('INVALID_STATE');
    await toSubmitted();
    expect((await approve(sOfficer)).status).toBe(200);
    const again = await approve(sAdmin);
    expect(again.status).toBe(409);
    expect(errorCode(again)).toBe('INVALID_STATE');
    expect((await row()).history.filter((h) => h.action === 'APPROVE')).toHaveLength(1);
  });

  it.each([
    ['thiếu lý do', undefined],
    ['null', null],
    ['rỗng', ''],
    ['toàn khoảng trắng', '          '],
    ['4 ký tự', 'abcd'],
    ['4 ký tự sau khi trim', '  abcd   '],
    ['2001 ký tự', 'x'.repeat(2001)],
    ['không phải chuỗi', 12345],
  ])('trả lại bắt buộc lý do 5..2000 ký tự (%s) → 400 VALIDATION_ERROR, trạng thái không đổi', async (_l, reason) => {
    await toSubmitted();
    const res = reason === undefined ? await call(app, 'POST', `/api/reports/${repA}/return`, { sess: sOfficer, body: {} }) : await giveBack(sOfficer, reason);
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
    const r = await row();
    expect(r.status).toBe('SUBMITTED');
    expect(r.history.map((h) => h.action)).toEqual(['SUBMIT']);
  });

  it('trả lại: SUBMITTED → RETURNED, lý do lưu ở reviewNote + lịch sử; biên 5 và 2000 ký tự được nhận', async () => {
    const v = await toSubmitted();
    await prisma.auditLog.deleteMany();
    const res = await giveBack(sOfficer, '12345');
    expect(res.status).toBe(200);
    expect(data(res)).toMatchObject({ status: 'RETURNED', version: v + 1, reviewNote: '12345' });
    const r = await row();
    expect(r.history.at(-1)).toMatchObject({ action: 'RETURN', fromStatus: 'SUBMITTED', toStatus: 'RETURNED', note: '12345', actorId: w.officer.id });
    const logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'report.return', actorId: w.officer.id, entityId: repA });

    // Đơn vị sửa và gửi lại; khi gửi lại thông tin duyệt/trả bị xóa (mục 13.2), lịch sử vẫn giữ lý do.
    expect(data(await call(app, 'GET', `/api/reports/${repA}`, { sess: sA })).allowedActions).toEqual(['SAVE', 'SUBMIT']);
    const s = await save(sA, v + 1, [{ indicatorId: w.indReq.id, value: 8 }]);
    expect(s.status).toBe(200);
    expect(data(s).status).toBe('RETURNED');
    const sub = await submit(sA, data(s).version);
    expect(sub.status).toBe(200);
    expect(data(sub)).toMatchObject({ status: 'SUBMITTED', reviewNote: null, reviewedAt: null, reviewedBy: null });
    expect(data(sub).history.map((h) => [h.action, h.fromStatus, h.toStatus])).toEqual([
      ['SUBMIT', 'DRAFT', 'SUBMITTED'],
      ['RETURN', 'SUBMITTED', 'RETURNED'],
      ['SUBMIT', 'RETURNED', 'SUBMITTED'],
    ]);
    expect(data(sub).history[1]!.note).toBe('12345');

    const long = await giveBack(sAdmin, 'y'.repeat(2000));
    expect(long.status).toBe(200);
    expect((await row()).reviewNote).toHaveLength(2000);
  });

  it('trả lại báo cáo ĐÃ DUYỆT được; trả báo cáo DRAFT/RETURNED → 409 INVALID_STATE', async () => {
    const draft = await giveBack(sOfficer, 'Chưa gửi mà trả');
    expect(draft.status).toBe(409);
    expect(errorCode(draft)).toBe('INVALID_STATE');
    await toSubmitted();
    expect((await approve(sOfficer)).status).toBe(200);
    const res = await giveBack(sOfficer, 'Phát hiện sai sót sau khi duyệt');
    expect(res.status).toBe(200);
    expect(data(res).status).toBe('RETURNED');
    const again = await giveBack(sOfficer, 'Trả lần nữa');
    expect(again.status).toBe(409);
    expect(errorCode(again)).toBe('INVALID_STATE');
  });

  it('version tăng sau MỌI thay đổi: lưu, gửi, rút, gửi, duyệt, trả (mục 13.1)', async () => {
    const versions: number[] = [(await row()).version];
    const v1 = await fill();
    versions.push(v1);
    versions.push(data(await submit(sA, v1)).version);
    versions.push(data(await withdraw(sA)).version);
    versions.push(data(await submit(sA, versions.at(-1)!)).version);
    versions.push(data(await approve(sOfficer)).version);
    versions.push(data(await giveBack(sOfficer, 'Trả lại để sửa')).version);
    expect(versions).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Trạng thái kỳ chi phối hành động', () => {
  it('kỳ đã KHÓA SỔ: đơn vị không lưu/gửi/rút được (409 INVALID_STATE); Ban vẫn duyệt được nhưng không trả lại được', async () => {
    const v = await fill();
    await call(app, 'POST', `/api/periods/${periodId}/close`, { sess: sOfficer, body: {} });
    for (const r of [await save(sA, v, [{ indicatorId: w.indReq.id, value: 1 }]), await submit(sA, v), await withdraw(sA)]) {
      expect(r.status).toBe(409);
      expect(errorCode(r)).toBe('INVALID_STATE');
    }
    expect(await valuesOf()).toEqual({ [w.indReq.id]: '5', [w.indOpt.id]: '1.5' });
    expect((await row()).status).toBe('DRAFT');
    expect(data(await call(app, 'GET', `/api/reports/${repA}`, { sess: sA })).allowedActions).toEqual([]);

    // Mở lại → gửi → khóa sổ → Ban duyệt được (OPEN hoặc CLOSED), trả lại thì không (chỉ OPEN).
    await call(app, 'POST', `/api/periods/${periodId}/reopen`, { sess: sOfficer, body: {} });
    expect((await submit(sA, v)).status).toBe(200);
    await call(app, 'POST', `/api/periods/${periodId}/close`, { sess: sOfficer, body: {} });
    const ret = await giveBack(sOfficer, 'Trả khi đã khóa sổ');
    expect(ret.status).toBe(409);
    expect(errorCode(ret)).toBe('INVALID_STATE');
    const w2 = await withdraw(sA);
    expect(w2.status).toBe(409);
    const ap = await approve(sOfficer);
    expect(ap.status).toBe(200);
    expect(data(ap).status).toBe('APPROVED');
  });
});

// ---------------------------------------------------------------------------------------------
describe('Đồng thời (Promise.all) — compare-and-set', () => {
  const codes = (rs: Response[]) => rs.map((r) => r.status).sort();

  it('hai lần LƯU cùng version: đúng một thành công, một 409 VERSION_CONFLICT; số liệu là của bên thắng, không lẫn', async () => {
    const [a, b] = await Promise.all([
      save(sA, 1, [{ indicatorId: w.indReq.id, value: 111 }, { indicatorId: w.indOpt.id, value: 1.11 }]),
      save(sA, 1, [{ indicatorId: w.indReq.id, value: 222 }]),
    ]);
    expect(codes([a, b])).toEqual([200, 409]);
    const loser = a.status === 409 ? a : b;
    expect(errorCode(loser)).toBe('VERSION_CONFLICT');
    const vals = await valuesOf();
    if (a.status === 200) expect(vals).toEqual({ [w.indReq.id]: '111', [w.indOpt.id]: '1.11' });
    else expect(vals).toEqual({ [w.indReq.id]: '222' });
    expect((await row()).version).toBe(2);
  });

  it('8 lần LƯU đồng thời cùng version: đúng 1 thành công, version chỉ tăng 1', async () => {
    const rs = await Promise.all(Array.from({ length: 8 }, (_, i) => save(sA, 1, [{ indicatorId: w.indReq.id, value: i + 1 }])));
    expect(rs.filter((r) => r.status === 200)).toHaveLength(1);
    const losers = rs.filter((r) => r.status !== 200);
    expect(losers).toHaveLength(7);
    expect(losers.every((r) => r.status === 409 && errorCode(r) === 'VERSION_CONFLICT')).toBe(true);
    const winner = rs.findIndex((r) => r.status === 200);
    expect(await valuesOf()).toEqual({ [w.indReq.id]: String(winner + 1) });
    expect((await row()).version).toBe(2);
  });

  it('GỬI và LƯU đồng thời cùng version: đúng một thành công; nếu đã gửi thì snapshot = số liệu đang lưu (không bị chen)', async () => {
    for (let round = 0; round < 6; round++) {
      await prisma.reportHistory.deleteMany({ where: { reportId: repA } });
      await prisma.reportValue.deleteMany({ where: { reportId: repA } });
      await prisma.report.update({ where: { id: repA }, data: { status: 'DRAFT', version: 1, submittedAt: null, submittedById: null, firstEditedAt: null } });
      const v = await fill(5, 1.5);
      const [sub, sav] = await Promise.all([submit(sA, v), save(sA, v, [{ indicatorId: w.indReq.id, value: 4242 }])]);
      expect(codes([sub, sav]), `vòng ${round}`).toEqual([200, 409]);
      const r = await row();
      expect(r.version).toBe(v + 1);
      if (sub.status === 200) {
        expect(['VERSION_CONFLICT', 'INVALID_STATE']).toContain(errorCode(sav));
        expect(r.status).toBe('SUBMITTED');
        expect(await valuesOf()).toEqual({ [w.indReq.id]: '5', [w.indOpt.id]: '1.5' });
        const snap = r.history[0]!.snapshot as { values: Array<{ indicatorId: string; value: string | null }> };
        expect(Object.fromEntries(snap.values.map((x) => [x.indicatorId, x.value]))).toEqual(await valuesOf());
      } else {
        expect(errorCode(sub)).toBe('VERSION_CONFLICT');
        expect(r.status).toBe('DRAFT');
        expect(await valuesOf()).toEqual({ [w.indReq.id]: '4242' });
        expect(r.history).toHaveLength(0);
      }
    }
  });

  it('hai lần GỬI đồng thời: đúng một thành công; đúng 1 lịch sử và 1 nhật ký', async () => {
    const v = await fill();
    const [a, b] = await Promise.all([submit(sA, v), submit(sA, v)]);
    expect(codes([a, b])).toEqual([200, 409]);
    expect(['VERSION_CONFLICT', 'INVALID_STATE']).toContain(errorCode(a.status === 409 ? a : b));
    const r = await row();
    expect(r.status).toBe('SUBMITTED');
    expect(r.version).toBe(v + 1);
    expect(r.history).toHaveLength(1);
    expect(await prisma.auditLog.count({ where: { action: 'report.submit' } })).toBe(1);
  });

  it('hai người DUYỆT đồng thời: đúng một thành công, một 409 INVALID_STATE; 1 lịch sử, 1 nhật ký', async () => {
    const v = await toSubmitted();
    const [a, b] = await Promise.all([approve(sOfficer, 'A'), approve(sAdmin, 'B')]);
    expect(codes([a, b])).toEqual([200, 409]);
    expect(errorCode(a.status === 409 ? a : b)).toBe('INVALID_STATE');
    const r = await row();
    expect(r.status).toBe('APPROVED');
    expect(r.version).toBe(v + 1);
    expect(r.history.filter((h) => h.action === 'APPROVE')).toHaveLength(1);
    expect(r.reviewedById).toBe(a.status === 200 ? w.officer.id : w.admin.id);
    expect(r.reviewNote).toBe(a.status === 200 ? 'A' : 'B');
    expect(await prisma.auditLog.count({ where: { action: 'report.approve' } })).toBe(1);
  });

  it('DUYỆT và TRẢ đồng thời: trạng thái cuối nhất quán với lịch sử, nhật ký và version', async () => {
    for (let round = 0; round < 6; round++) {
      await prisma.auditLog.deleteMany();
      await prisma.reportHistory.deleteMany({ where: { reportId: repA } });
      await prisma.reportValue.deleteMany({ where: { reportId: repA } });
      await prisma.report.update({ where: { id: repA }, data: { status: 'DRAFT', version: 1, submittedAt: null, submittedById: null, reviewedAt: null, reviewedById: null, reviewNote: null, firstEditedAt: null } });
      const v = await toSubmitted();
      await prisma.auditLog.deleteMany();
      const [ap, rt] = await Promise.all([approve(sOfficer), giveBack(sAdmin, 'Trả lại đồng thời')]);
      const ok = [ap, rt].filter((r) => r.status === 200).length;
      expect(ok, `vòng ${round}`).toBeGreaterThanOrEqual(1);
      for (const r of [ap, rt]) if (r.status !== 200) {
        expect(r.status).toBe(409);
        expect(errorCode(r)).toBe('INVALID_STATE');
      }
      const r = await row();
      const reviewActions = r.history.filter((h) => h.action !== 'SUBMIT');
      expect(reviewActions).toHaveLength(ok);
      expect(r.version).toBe(v + ok);
      expect(r.status).toBe(rt.status === 200 ? 'RETURNED' : 'APPROVED');
      expect(await prisma.auditLog.count()).toBe(ok);
      // Chuỗi lịch sử phải liền mạch: toStatus của bước trước = fromStatus của bước sau.
      for (let i = 1; i < r.history.length; i++) expect(r.history[i]!.fromStatus).toBe(r.history[i - 1]!.toStatus);
      expect(r.history.at(-1)!.toStatus).toBe(r.status);
    }
  });

  it('đơn vị RÚT và Ban DUYỆT đồng thời: đúng một thành công; trạng thái cuối khớp bên thắng', async () => {
    for (let round = 0; round < 6; round++) {
      await prisma.reportHistory.deleteMany({ where: { reportId: repA } });
      await prisma.reportValue.deleteMany({ where: { reportId: repA } });
      await prisma.report.update({ where: { id: repA }, data: { status: 'DRAFT', version: 1, submittedAt: null, submittedById: null, reviewedAt: null, reviewedById: null, reviewNote: null, firstEditedAt: null } });
      const v = await toSubmitted();
      const [wd, ap] = await Promise.all([withdraw(sA), approve(sOfficer)]);
      expect(codes([wd, ap]), `vòng ${round}`).toEqual([200, 409]);
      expect(errorCode(wd.status === 409 ? wd : ap)).toBe('INVALID_STATE');
      const r = await row();
      expect(r.status).toBe(wd.status === 200 ? 'DRAFT' : 'APPROVED');
      expect(r.version).toBe(v + 1);
      expect(r.history).toHaveLength(2);
    }
  });

  it('KHÓA SỔ và GỬI đồng thời: kết quả nhất quán (hoặc gửi kịp, hoặc bị từ chối 409) — không có trạng thái nửa vời', async () => {
    for (let round = 0; round < 6; round++) {
      await prisma.reportHistory.deleteMany({ where: { reportId: repA } });
      await prisma.reportValue.deleteMany({ where: { reportId: repA } });
      await prisma.report.update({ where: { id: repA }, data: { status: 'DRAFT', version: 1, submittedAt: null, submittedById: null, firstEditedAt: null } });
      await prisma.reportPeriod.update({ where: { id: periodId }, data: { status: 'OPEN', closedAt: null } });
      const v = await fill();
      const [cl, sub] = await Promise.all([call(app, 'POST', `/api/periods/${periodId}/close`, { sess: sOfficer, body: {} }), submit(sA, v)]);
      expect(cl.status, `vòng ${round}`).toBe(200);
      const r = await row();
      const period = await prisma.reportPeriod.findUniqueOrThrow({ where: { id: periodId } });
      expect(period.status).toBe('CLOSED');
      if (sub.status === 200) {
        expect(r.status).toBe('SUBMITTED');
        expect(r.history).toHaveLength(1);
        expect(r.version).toBe(v + 1);
      } else {
        expect(sub.status).toBe(409);
        expect(errorCode(sub)).toBe('INVALID_STATE');
        expect(r.status).toBe('DRAFT');
        expect(r.version).toBe(v);
        expect(r.history).toHaveLength(0);
      }
    }
  });
});
