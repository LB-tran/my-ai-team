/**
 * NHÓM 7 — TỔNG HỢP (ARCHITECTURE.md mục 6.5, 13.3, 13.5, 13.6) với bộ dữ liệu TÍNH TAY ĐƯỢC.
 *
 * Đơn vị: A, B (khối K1), C (khối K2). Biểu mẫu tháng, 5 chỉ tiêu:
 *   S  = SUM, số nguyên, cộng dồn         AV = AVERAGE, thập phân        N = NONE
 *   T  = SUM, KHÔNG cộng dồn (số tồn)     D  = SUM, thập phân (kiểm tra độ chính xác)
 *
 * Số liệu (— = để trống):
 *   Kỳ        Đơn vị  Trạng thái   S    AV    N   T    D
 *   2025-02   A       APPROVED     1    —     —   —    —
 *   2025-12   C       APPROVED     2    —     —   —    —
 *   2026-01   A       APPROVED     3    4     —   80   0.1
 *   2026-01   B       APPROVED     4    5     —   70   0.2
 *   2026-01   C       DRAFT        100  9     —   9    9          (không bao giờ được tính)
 *   2026-02   A       APPROVED     10   1.00  5   100  999999999999.99
 *   2026-02   B       SUBMITTED    20   2.01  7   200  5
 *   2026-02   C       APPROVED     5    —     9   50   0.01
 *   2026-03   A       APPROVED     1    —     —   —    —
 *   2026-03   B       SUBMITTED    2    —     —   999  —
 *   2026-04   (kỳ chưa mở — không bao giờ được tính)
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { Response } from 'supertest';
import { closePeriod } from '@/services/period-service';
import { actorOf, driveReport, makeIndicator, makePeriod, makeTemplate, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, ValueMap, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sViewer: Sess;
let sA: Sess;
let tplId: string;
const ind: Record<'S' | 'AV' | 'N' | 'T' | 'D', string> = { S: '', AV: '', N: '', T: '', D: '' };
const per: Record<string, string> = {};

type Row = {
  indicatorId: string;
  code: string;
  aggregation: string;
  cumulative: boolean;
  total: number | null;
  reportCount: number;
  byGroup: Record<string, number | null>;
  previous: number | null;
  samePeriodLastYear: number | null;
};
type Result = {
  scope: { kind: string; period?: { id: string }; periods?: Array<{ id: string; name: string }>; year?: number; fromIndex?: number; toIndex?: number };
  include: string;
  groupBy: string;
  groups: Array<{ id: string; code: string; name: string }>;
  rows: Row[];
  coverage: { expected: number; included: number };
};
const result = (res: Response): Result => (res.body as { data: Result }).data;
const byCode = (r: Result): Record<string, Row> => Object.fromEntries(r.rows.map((x) => [x.code, x]));
const pick = (r: Result, field: 'total' | 'reportCount' | 'previous' | 'samePeriodLastYear'): Record<string, number | null> =>
  Object.fromEntries(r.rows.map((x) => [x.code, x[field]]));

const aggPeriod = (key: string, query = '', sess: Sess = sViewer) => call(app, 'GET', `/api/aggregation/periods/${per[key]}${query ? `?${query}` : ''}`, { sess });
const aggRange = (from: number, to: number, query = '', year = 2026) =>
  call(app, 'GET', `/api/aggregation/range?templateId=${tplId}&year=${year}&fromIndex=${from}&toIndex=${to}${query ? `&${query}` : ''}`, { sess: sViewer });
const trend = (code: keyof typeof ind, query = '') => call(app, 'GET', `/api/aggregation/trend?templateId=${tplId}&indicatorId=${ind[code]}${query ? `&${query}` : ''}`, { sess: sViewer });

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  const officer = actorOf(w.officer);
  ind.S = (await makeIndicator(w.field.id, { code: 'S', valueType: 'INTEGER', aggregation: 'SUM' })).id;
  ind.AV = (await makeIndicator(w.field.id, { code: 'AV', valueType: 'DECIMAL', aggregation: 'AVERAGE' })).id;
  ind.N = (await makeIndicator(w.field.id, { code: 'N', valueType: 'INTEGER', aggregation: 'NONE' })).id;
  ind.T = (await makeIndicator(w.field.id, { code: 'T', valueType: 'INTEGER', aggregation: 'SUM', cumulative: false })).id;
  ind.D = (await makeIndicator(w.field.id, { code: 'D', valueType: 'DECIMAL', aggregation: 'SUM' })).id;
  const tpl = await makeTemplate({
    code: 'BM_TH',
    periodType: 'MONTH',
    indicators: [
      { id: ind.S, isRequired: true, sortOrder: 10 },
      { id: ind.AV, isRequired: false, sortOrder: 20 },
      { id: ind.N, isRequired: false, sortOrder: 30 },
      { id: ind.T, isRequired: false, sortOrder: 40 },
      { id: ind.D, isRequired: false, sortOrder: 50 },
    ],
    unitTypeIds: [w.k1.id, w.k2.id],
  });
  tplId = tpl.id;

  const units = { A: w.unitA, B: w.unitB, C: w.unitC };
  const users = { A: w.userA, B: w.userB, C: w.userC };
  const put = async (periodKey: string, unit: 'A' | 'B' | 'C', status: 'DRAFT' | 'SUBMITTED' | 'APPROVED', v: Partial<Record<keyof typeof ind, number>>) => {
    const rep = await reportOf(per[periodKey]!, units[unit].id);
    const values: ValueMap = {};
    for (const [k, val] of Object.entries(v)) values[ind[k as keyof typeof ind]] = val as number;
    await driveReport(rep.id, values, status, { unit: actorOf(users[unit]), reviewer: officer });
  };
  const open = async (key: string, year: number, index: number) => {
    per[key] = (await makePeriod(tplId, officer, { year, index })).id;
  };

  await open('2025-02', 2025, 2);
  await open('2025-12', 2025, 12);
  await open('2026-01', 2026, 1);
  await open('2026-02', 2026, 2);
  await open('2026-03', 2026, 3);
  per['2026-04'] = (await makePeriod(tplId, officer, { year: 2026, index: 4, open: false })).id;

  await put('2025-02', 'A', 'APPROVED', { S: 1 });
  await put('2025-12', 'C', 'APPROVED', { S: 2 });
  await put('2026-01', 'A', 'APPROVED', { S: 3, AV: 4, T: 80, D: 0.1 });
  await put('2026-01', 'B', 'APPROVED', { S: 4, AV: 5, T: 70, D: 0.2 });
  await put('2026-01', 'C', 'DRAFT', { S: 100, AV: 9, T: 9, D: 9 });
  await put('2026-02', 'A', 'APPROVED', { S: 10, AV: 1.0, N: 5, T: 100, D: 999_999_999_999.99 });
  await put('2026-02', 'B', 'SUBMITTED', { S: 20, AV: 2.01, N: 7, T: 200, D: 5 });
  await put('2026-02', 'C', 'APPROVED', { S: 5, N: 9, T: 50, D: 0.01 });
  await put('2026-03', 'A', 'APPROVED', { S: 1 });
  await put('2026-03', 'B', 'SUBMITTED', { S: 2, T: 999 });

  sViewer = await sessionFor(w.viewer);
  sA = await sessionFor(w.userA);
});

// ---------------------------------------------------------------------------------------------
describe('Tổng hợp theo kỳ (tháng 2/2026)', () => {
  it('mặc định include=APPROVED, groupBy=NONE: SUM/AVERAGE/NONE đúng; kèm kỳ trước và cùng kỳ năm trước', async () => {
    const res = await aggPeriod('2026-02');
    expect(res.status).toBe(200);
    const r = result(res);
    expect(r.scope.kind).toBe('PERIOD');
    expect(r.scope.period!.id).toBe(per['2026-02']);
    expect(r.include).toBe('APPROVED');
    expect(r.groupBy).toBe('NONE');
    expect(r.groups).toEqual([]);
    expect(r.rows.map((x) => x.code)).toEqual(['S', 'AV', 'N', 'T', 'D']);
    expect(r.rows.every((x) => Object.keys(x.byGroup).length === 0)).toBe(true);
    //                        A + C (B đang SUBMITTED nên không tính)
    expect(pick(r, 'total')).toEqual({ S: 15, AV: 1, N: null, T: 150, D: 1_000_000_000_000 });
    expect(pick(r, 'reportCount')).toEqual({ S: 2, AV: 1, N: 2, T: 2, D: 2 });
    // Kỳ trước = 2026-01 (A, B đã duyệt; C nháp không tính). 0.1 + 0.2 phải ra đúng 0.3.
    expect(pick(r, 'previous')).toEqual({ S: 7, AV: 4.5, N: null, T: 150, D: 0.3 });
    // Cùng kỳ năm trước = 2025-02 (chỉ A có S = 1); không có giá trị → null (không phải 0).
    expect(pick(r, 'samePeriodLastYear')).toEqual({ S: 1, AV: null, N: null, T: null, D: null });
    expect(r.coverage).toEqual({ expected: 3, included: 2 });
    expect(byCode(r).T!.cumulative).toBe(false);
    expect(byCode(r).N!.aggregation).toBe('NONE');
  });

  it('include=SUBMITTED_AND_APPROVED: tính thêm B; trung bình 1.505 làm tròn nửa lên thành 1.51', async () => {
    const r = result(await aggPeriod('2026-02', 'include=SUBMITTED_AND_APPROVED'));
    expect(r.include).toBe('SUBMITTED_AND_APPROVED');
    expect(pick(r, 'total')).toEqual({ S: 35, AV: 1.51, N: null, T: 350, D: 1_000_000_000_005 });
    expect(pick(r, 'reportCount')).toEqual({ S: 3, AV: 2, N: 3, T: 3, D: 3 });
    expect(pick(r, 'previous')).toEqual({ S: 7, AV: 4.5, N: null, T: 150, D: 0.3 });
    expect(r.coverage).toEqual({ expected: 3, included: 3 });
  });

  it('groupBy=UNIT: số theo từng đơn vị; chỉ tiêu NONE vẫn có số theo đơn vị nhưng total = null', async () => {
    const r = result(await aggPeriod('2026-02', 'groupBy=UNIT'));
    expect(r.groups.map((g) => g.code)).toEqual(['DV_A', 'DV_B', 'DV_C']);
    const [a, b, c] = [w.unitA.id, w.unitB.id, w.unitC.id];
    const rows = byCode(r);
    expect(rows.S!.byGroup).toEqual({ [a]: 10, [b]: null, [c]: 5 });
    expect(rows.AV!.byGroup).toEqual({ [a]: 1, [b]: null, [c]: null });
    expect(rows.N!.byGroup).toEqual({ [a]: 5, [b]: null, [c]: 9 });
    expect(rows.N!.total).toBeNull();
    expect(rows.T!.byGroup).toEqual({ [a]: 100, [b]: null, [c]: 50 });
    expect(rows.D!.byGroup).toEqual({ [a]: 999_999_999_999.99, [b]: null, [c]: 0.01 });
    // Tổng các nhóm = total với chỉ tiêu SUM.
    expect(rows.S!.total).toBe(15);

    const all = byCode(result(await aggPeriod('2026-02', 'groupBy=UNIT&include=SUBMITTED_AND_APPROVED')));
    expect(all.S!.byGroup).toEqual({ [a]: 10, [b]: 20, [c]: 5 });
    expect(all.AV!.byGroup).toEqual({ [a]: 1, [b]: 2.01, [c]: null });
    expect(all.N!.byGroup).toEqual({ [a]: 5, [b]: 7, [c]: 9 });
  });

  it('groupBy=UNIT_TYPE: gộp theo khối; chỉ tiêu NONE không có số theo khối', async () => {
    const r = result(await aggPeriod('2026-02', 'groupBy=UNIT_TYPE&include=SUBMITTED_AND_APPROVED'));
    expect(r.groups.map((g) => g.code)).toEqual(['K1', 'K2']);
    const [k1, k2] = [w.k1.id, w.k2.id];
    const rows = byCode(r);
    expect(rows.S!.byGroup).toEqual({ [k1]: 30, [k2]: 5 });
    expect(rows.AV!.byGroup).toEqual({ [k1]: 1.51, [k2]: null });
    expect(rows.N!.byGroup).toEqual({ [k1]: null, [k2]: null });
    expect(rows.T!.byGroup).toEqual({ [k1]: 300, [k2]: 50 });

    const approved = byCode(result(await aggPeriod('2026-02', 'groupBy=UNIT_TYPE')));
    expect(approved.S!.byGroup).toEqual({ [k1]: 10, [k2]: 5 });
  });

  it('lọc unitTypeId: chỉ tính đơn vị thuộc khối (tổng, độ phủ, kỳ trước đều theo khối)', async () => {
    const k1 = result(await aggPeriod('2026-02', `unitTypeId=${w.k1.id}&include=SUBMITTED_AND_APPROVED&groupBy=UNIT`));
    expect(k1.groups.map((g) => g.code)).toEqual(['DV_A', 'DV_B']);
    expect(pick(k1, 'total')).toEqual({ S: 30, AV: 1.51, N: null, T: 300, D: 1_000_000_000_004.99 });
    expect(pick(k1, 'previous')).toEqual({ S: 7, AV: 4.5, N: null, T: 150, D: 0.3 });
    expect(k1.coverage).toEqual({ expected: 2, included: 2 });

    const k1Approved = result(await aggPeriod('2026-02', `unitTypeId=${w.k1.id}`));
    expect(pick(k1Approved, 'total')).toEqual({ S: 10, AV: 1, N: null, T: 100, D: 999_999_999_999.99 });
    expect(k1Approved.coverage).toEqual({ expected: 2, included: 1 });

    const k2 = result(await aggPeriod('2026-02', `unitTypeId=${w.k2.id}`));
    expect(pick(k2, 'total')).toEqual({ S: 5, AV: null, N: null, T: 50, D: 0.01 });
    // Kỳ trước của K2: C chỉ có bản nháp → null; cùng kỳ năm trước: C không có số → null.
    expect(pick(k2, 'previous')).toEqual({ S: null, AV: null, N: null, T: null, D: null });
    expect(pick(k2, 'samePeriodLastYear')).toEqual({ S: null, AV: null, N: null, T: null, D: null });
    expect(k2.coverage).toEqual({ expected: 1, included: 1 });

    const none = result(await aggPeriod('2026-02', 'unitTypeId=khong-ton-tai'));
    expect(pick(none, 'total')).toEqual({ S: null, AV: null, N: null, T: null, D: null });
    expect(none.coverage).toEqual({ expected: 0, included: 0 });
  });

  it('kỳ liền trước của tháng 1 là tháng 12 năm trước; không có kỳ tương ứng → null', async () => {
    const jan = result(await aggPeriod('2026-01'));
    expect(pick(jan, 'total')).toEqual({ S: 7, AV: 4.5, N: null, T: 150, D: 0.3 });
    // Kỳ trước = 2025-12 (C: S = 2). Cùng kỳ năm trước 2025-01 không tồn tại → null.
    expect(pick(jan, 'previous')).toEqual({ S: 2, AV: null, N: null, T: null, D: null });
    expect(pick(jan, 'samePeriodLastYear')).toEqual({ S: null, AV: null, N: null, T: null, D: null });

    // 2025-02: kỳ trước 2025-01 không tồn tại; cùng kỳ 2024-02 không tồn tại.
    const feb25 = result(await aggPeriod('2025-02'));
    expect(pick(feb25, 'total')).toEqual({ S: 1, AV: null, N: null, T: null, D: null });
    expect(pick(feb25, 'previous')).toEqual({ S: null, AV: null, N: null, T: null, D: null });
    expect(feb25.coverage).toEqual({ expected: 3, included: 1 });
  });

  it('kỳ chỉ có báo cáo chưa duyệt: SUM không có giá trị → null (không phải 0)', async () => {
    const mar = result(await aggPeriod('2026-03'));
    expect(pick(mar, 'total')).toEqual({ S: 1, AV: null, N: null, T: null, D: null });
    expect(pick(mar, 'reportCount')).toEqual({ S: 1, AV: 0, N: 0, T: 0, D: 0 });
    const marAll = result(await aggPeriod('2026-03', 'include=SUBMITTED_AND_APPROVED'));
    expect(pick(marAll, 'total')).toEqual({ S: 3, AV: null, N: null, T: 999, D: null });
  });

  it('kỳ chưa mở: không có chỉ tiêu/báo cáo → kết quả rỗng; kỳ không tồn tại → 404', async () => {
    const r = result(await aggPeriod('2026-04'));
    expect(r.rows).toEqual([]);
    expect(r.coverage).toEqual({ expected: 0, included: 0 });
    const missing = await call(app, 'GET', '/api/aggregation/periods/khong-ton-tai', { sess: sViewer });
    expect(missing.status).toBe(404);
    expect(errorCode(missing)).toBe('NOT_FOUND');
  });

  it.each([['include=DRAFT'], ['include=ALL'], ['groupBy=FIELD'], ['groupBy=unit'], ['foo=bar'], ['include=APPROVED&include=SUBMITTED_AND_APPROVED']])(
    'tham số sai (%s) → 400 VALIDATION_ERROR',
    async (q) => {
      const res = await aggPeriod('2026-02', q);
      expect(res.status).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    },
  );
});

// ---------------------------------------------------------------------------------------------
describe('Lũy kế nhiều kỳ (năm 2026, kỳ 1–3)', () => {
  it('APPROVED: SUM cộng dồn, AVERAGE trên mọi giá trị, NONE null, chỉ tiêu không cộng dồn lấy kỳ muộn nhất có số liệu được tính', async () => {
    const res = await aggRange(1, 3);
    expect(res.status).toBe(200);
    const r = result(res);
    expect(r.scope).toMatchObject({ kind: 'RANGE', year: 2026, fromIndex: 1, toIndex: 3 });
    expect(r.scope.periods).toEqual([
      { id: per['2026-01'], name: 'Tháng 1/2026' },
      { id: per['2026-02'], name: 'Tháng 2/2026' },
      { id: per['2026-03'], name: 'Tháng 3/2026' },
    ]);
    //  S : (3+4) + (10+5) + 1 = 23        AV: (4+5+1)/3 = 3.333… → 3.33
    //  T : tháng 3 không có số T được tính (B chỉ SUBMITTED) → lấy tháng 2: 100 + 50 = 150
    //  D : 0.1 + 0.2 + 999999999999.99 + 0.01 = 1000000000000.3
    expect(pick(r, 'total')).toEqual({ S: 23, AV: 3.33, N: null, T: 150, D: 1_000_000_000_000.3 });
    expect(pick(r, 'reportCount')).toEqual({ S: 5, AV: 3, N: 2, T: 2, D: 4 });
    expect(pick(r, 'previous')).toEqual({ S: null, AV: null, N: null, T: null, D: null });
    expect(pick(r, 'samePeriodLastYear')).toEqual({ S: null, AV: null, N: null, T: null, D: null });
    expect(r.coverage).toEqual({ expected: 9, included: 5 });
  });

  it('SUBMITTED_AND_APPROVED: chỉ tiêu không cộng dồn chuyển sang lấy tháng 3 (B = 999)', async () => {
    const r = result(await aggRange(1, 3, 'include=SUBMITTED_AND_APPROVED'));
    //  S : 7 + 35 + 3 = 45      AV: (4+5+1+2.01)/4 = 3.0025 → 3      D: 0.3 + 1000000000005 = 1000000000005.3
    expect(pick(r, 'total')).toEqual({ S: 45, AV: 3, N: null, T: 999, D: 1_000_000_000_005.3 });
    expect(pick(r, 'reportCount')).toEqual({ S: 7, AV: 4, N: 3, T: 1, D: 5 });
    expect(r.coverage).toEqual({ expected: 9, included: 7 });
  });

  it('groupBy=UNIT: kỳ "muộn nhất" của chỉ tiêu không cộng dồn áp dụng chung cho mọi nhóm; NONE không có số theo đơn vị ở lũy kế', async () => {
    const [a, b, c] = [w.unitA.id, w.unitB.id, w.unitC.id];
    const approved = byCode(result(await aggRange(1, 3, 'groupBy=UNIT')));
    expect(approved.S!.byGroup).toEqual({ [a]: 14, [b]: 4, [c]: 5 });
    expect(approved.AV!.byGroup).toEqual({ [a]: 2.5, [b]: 5, [c]: null });
    expect(approved.N!.byGroup).toEqual({ [a]: null, [b]: null, [c]: null });
    // Kỳ được chọn cho T là tháng 2: B (SUBMITTED) không được tính → null, KHÔNG lấy 70 của tháng 1.
    expect(approved.T!.byGroup).toEqual({ [a]: 100, [b]: null, [c]: 50 });
    expect(approved.D!.byGroup).toEqual({ [a]: 1_000_000_000_000.09, [b]: 0.2, [c]: 0.01 });

    const all = byCode(result(await aggRange(1, 3, 'groupBy=UNIT&include=SUBMITTED_AND_APPROVED')));
    expect(all.T!.byGroup).toEqual({ [a]: null, [b]: 999, [c]: null });
    expect(all.S!.byGroup).toEqual({ [a]: 14, [b]: 26, [c]: 5 });
  });

  it('groupBy=UNIT_TYPE và lọc unitTypeId', async () => {
    const [k1, k2] = [w.k1.id, w.k2.id];
    const r = byCode(result(await aggRange(1, 3, 'groupBy=UNIT_TYPE')));
    expect(r.S!.byGroup).toEqual({ [k1]: 18, [k2]: 5 });
    expect(r.T!.byGroup).toEqual({ [k1]: 100, [k2]: 50 });
    const onlyK2 = result(await aggRange(1, 3, `unitTypeId=${k2}`));
    expect(pick(onlyK2, 'total')).toEqual({ S: 5, AV: null, N: null, T: 50, D: 0.01 });
    expect(onlyK2.coverage).toEqual({ expected: 3, included: 1 });
  });

  it('khoảng con: 1–2, 2–2, 3–3; kỳ chưa mở (tháng 4) và kỳ ngoài khoảng không được tính', async () => {
    expect(pick(result(await aggRange(1, 2)), 'total')).toEqual({ S: 22, AV: 3.33, N: null, T: 150, D: 1_000_000_000_000.3 });
    const feb = result(await aggRange(2, 2));
    expect(pick(feb, 'total')).toEqual({ S: 15, AV: 1, N: null, T: 150, D: 1_000_000_000_000 });
    expect(feb.scope.periods).toEqual([{ id: per['2026-02'], name: 'Tháng 2/2026' }]);
    expect(pick(result(await aggRange(3, 3)), 'total')).toEqual({ S: 1, AV: null, N: null, T: null, D: null });

    const withUnopened = result(await aggRange(1, 12));
    expect(withUnopened.scope.periods!.map((p) => p.id)).toEqual([per['2026-01'], per['2026-02'], per['2026-03']]);
    expect(pick(withUnopened, 'total')).toEqual({ S: 23, AV: 3.33, N: null, T: 150, D: 1_000_000_000_000.3 });

    // Năm 2025: chỉ có tháng 2 và 12.
    const y2025 = result(await aggRange(1, 12, '', 2025));
    expect(pick(y2025, 'total')).toEqual({ S: 3, AV: null, N: null, T: null, D: null });
    // Năm không có kỳ nào → rỗng.
    const y2030 = result(await aggRange(1, 12, '', 2030));
    expect(y2030.rows).toEqual([]);
    expect(y2030.coverage).toEqual({ expected: 0, included: 0 });
  });

  it.each([
    ['fromIndex > toIndex', 'fromIndex=3&toIndex=1&year=2026'],
    ['chỉ số 13', 'fromIndex=1&toIndex=13&year=2026'],
    ['chỉ số 0', 'fromIndex=0&toIndex=3&year=2026'],
    ['năm 1999', 'fromIndex=1&toIndex=3&year=1999'],
    ['năm không phải số', 'fromIndex=1&toIndex=3&year=abc'],
    ['thiếu toIndex', 'fromIndex=1&year=2026'],
    ['số thực', 'fromIndex=1.5&toIndex=3&year=2026'],
  ])('tham số khoảng sai (%s) → 400 VALIDATION_ERROR', async (_l, q) => {
    const res = await call(app, 'GET', `/api/aggregation/range?templateId=${tplId}&${q}`, { sess: sViewer });
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
  });

  it('thiếu templateId → 400; biểu mẫu không tồn tại → 404', async () => {
    const a = await call(app, 'GET', '/api/aggregation/range?year=2026&fromIndex=1&toIndex=3', { sess: sViewer });
    expect(a.status).toBe(400);
    const b = await call(app, 'GET', '/api/aggregation/range?templateId=khong-ton-tai&year=2026&fromIndex=1&toIndex=3', { sess: sViewer });
    expect(b.status).toBe(404);
    expect(errorCode(b)).toBe('NOT_FOUND');
  });
});

// ---------------------------------------------------------------------------------------------
describe('Xu hướng', () => {
  type TrendData = { indicator: { id: string; code: string; unitLabel: string }; points: Array<{ periodId: string; name: string; year: number; index: number; total: number | null }> };
  const points = (res: Response) => (res.body as { data: TrendData }).data.points;

  it('tổng theo từng kỳ đã mở, sắp cũ → mới; kỳ chưa mở không xuất hiện', async () => {
    const res = await trend('S');
    expect(res.status).toBe(200);
    expect((res.body as { data: TrendData }).data.indicator).toMatchObject({ id: ind.S, code: 'S' });
    expect(points(res).map((p) => [p.year, p.index, p.name, p.total])).toEqual([
      [2025, 2, 'Tháng 2/2025', 1],
      [2025, 12, 'Tháng 12/2025', 2],
      [2026, 1, 'Tháng 1/2026', 7],
      [2026, 2, 'Tháng 2/2026', 15],
      [2026, 3, 'Tháng 3/2026', 1],
    ]);
  });

  it('limit lấy N kỳ GẦN NHẤT; include đổi phạm vi báo cáo', async () => {
    expect(points(await trend('S', 'limit=2')).map((p) => [p.index, p.total])).toEqual([[2, 15], [3, 1]]);
    expect(points(await trend('S', 'limit=2&include=SUBMITTED_AND_APPROVED')).map((p) => [p.index, p.total])).toEqual([[2, 35], [3, 3]]);
    expect(points(await trend('S', 'limit=1')).map((p) => p.periodId)).toEqual([per['2026-03']]);
  });

  it('AVERAGE theo từng kỳ; NONE luôn null; SUM không có giá trị → null', async () => {
    expect(points(await trend('AV', 'limit=3&include=SUBMITTED_AND_APPROVED')).map((p) => p.total)).toEqual([4.5, 1.51, null]);
    expect(points(await trend('N')).map((p) => p.total)).toEqual([null, null, null, null, null]);
    expect(points(await trend('T')).map((p) => p.total)).toEqual([null, null, 150, 150, null]);
  });

  it.each([['limit=0'], ['limit=25'], ['limit=-1'], ['limit=abc'], ['limit=1e1'], ['include=X']])('tham số sai (%s) → 400', async (q) => {
    const res = await trend('S', q);
    expect(res.status).toBe(400);
    expect(errorCode(res)).toBe('VALIDATION_ERROR');
  });

  it('thiếu tham số bắt buộc → 400; biểu mẫu/chỉ tiêu không tồn tại → 404', async () => {
    expect((await call(app, 'GET', `/api/aggregation/trend?templateId=${tplId}`, { sess: sViewer })).status).toBe(400);
    expect((await call(app, 'GET', `/api/aggregation/trend?indicatorId=${ind.S}`, { sess: sViewer })).status).toBe(400);
    expect((await call(app, 'GET', `/api/aggregation/trend?templateId=x&indicatorId=${ind.S}`, { sess: sViewer })).status).toBe(404);
    expect((await call(app, 'GET', `/api/aggregation/trend?templateId=${tplId}&indicatorId=x`, { sess: sViewer })).status).toBe(404);
  });
});

// ---------------------------------------------------------------------------------------------
describe('Dashboard đơn vị và các quyết định mục 13', () => {
  it('dashboard đơn vị A: đếm trên kỳ đang mở', async () => {
    const res = await call(app, 'GET', '/api/dashboard', { sess: sA });
    expect(res.status).toBe(200);
    const d = (res.body as { data: { kind: string; stats: Record<string, number>; todo: Array<{ period: { id: string }; unit: { id: string } }> } }).data;
    expect(d.kind).toBe('UNIT');
    // A: 2025-02, 2026-01, 2026-02, 2026-03 đã duyệt; 2025-12 chưa nhập.
    expect(d.stats).toEqual({ todo: 1, returned: 0, submitted: 0, approved: 4 });
    expect(d.todo.map((t) => t.period.id)).toEqual([per['2025-12']]);
  });

  it('đơn vị không được xem tổng hợp/xu hướng/tiến độ (403)', async () => {
    for (const url of [`/api/aggregation/periods/${per['2026-02']}`, `/api/aggregation/range?templateId=${tplId}&year=2026&fromIndex=1&toIndex=3`, `/api/aggregation/trend?templateId=${tplId}&indicatorId=${ind.S}`, `/api/periods/${per['2026-02']}/progress`]) {
      const res = await call(app, 'GET', url, { sess: sA });
      expect(res.status, url).toBe(403);
      expect(errorCode(res)).toBe('FORBIDDEN');
    }
  });

  it('khóa sổ kỳ và vô hiệu hóa đơn vị KHÔNG làm thay đổi kết quả tổng hợp (mục 13.5, 13.6)', async () => {
    const before = result(await aggRange(1, 3, 'groupBy=UNIT'));
    await closePeriod(per['2026-01']!, actorOf(w.officer));
    await prisma.unit.update({ where: { id: w.unitA.id }, data: { isActive: false } });
    try {
      const after = result(await aggRange(1, 3, 'groupBy=UNIT'));
      expect(after.rows).toEqual(before.rows);
      expect(after.coverage).toEqual(before.coverage);
      expect(after.groups).toEqual(before.groups);
      expect(pick(result(await aggPeriod('2026-02')), 'previous')).toEqual({ S: 7, AV: 4.5, N: null, T: 150, D: 0.3 });
    } finally {
      await prisma.unit.update({ where: { id: w.unitA.id }, data: { isActive: true } });
    }
  });

  it('khối của đơn vị lấy theo khối HIỆN TẠI (mục 13.6): chuyển C sang K1 → số của C tính vào K1', async () => {
    await prisma.unit.update({ where: { id: w.unitC.id }, data: { unitTypeId: w.k1.id } });
    try {
      const r = result(await aggPeriod('2026-02', 'groupBy=UNIT_TYPE'));
      expect(r.groups.map((g) => g.code)).toEqual(['K1']);
      expect(byCode(r).S!.byGroup).toEqual({ [w.k1.id]: 15 });
      const k2 = result(await aggPeriod('2026-02', `unitTypeId=${w.k2.id}`));
      expect(k2.coverage).toEqual({ expected: 0, included: 0 });
    } finally {
      await prisma.unit.update({ where: { id: w.unitC.id }, data: { unitTypeId: w.k2.id } });
    }
  });
});
