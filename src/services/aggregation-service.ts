/**
 * Tổng hợp số liệu — ARCHITECTURE.md mục 6.5.
 *
 * - Mọi phép cộng/đếm thực hiện trong PostgreSQL (numeric, chính xác) bằng `$queryRaw` tagged template
 *   (tham số hóa, không nối chuỗi). Node chỉ nhận về kết quả đã gộp: số dòng ≈ số chỉ tiêu × số nhóm.
 * - Trung bình = tổng/đếm tính bằng bigint (xu) với làm tròn nửa lên 2 chữ số → không sai số float, không chia cho 0.
 * - Phương thức tổng hợp (SUM/AVERAGE/NONE) và `cumulative` lấy theo danh mục chỉ tiêu HIỆN TẠI.
 */
import { prisma, Prisma } from '@/models/db';
import type {
  AggregationGroupBy,
  AggregationInclude,
  AggregationMethod,
  AggregationResult,
  AggregationRow,
  Dashboard,
  PeriodType,
  Ref,
  ReportStatus,
  Trend,
} from '@/core/domain';
import { TREND_DEFAULT_LIMIT, TREND_MAX_LIMIT } from '@/core/domain';
import { fieldError, forbidden, notFound } from '@/core/errors';
import { can } from '@/core/permissions';
import type { Permission } from '@/core/permissions';
import { isValidPeriodYear, periodIndexError, previousPeriodKey, samePeriodLastYearKey } from '@/core/period';
import type { PeriodKey } from '@/core/period';
import { centsToNumber, parseDecimal } from '@/core/report-validation';
import type { Actor } from '@/auth/context';
import { periodDtoInclude, ref, reportSummaryInclude, toPeriodDtos, toReportSummary } from './mappers';

// ---------- Tham số ----------

export type AggregationOptions = {
  include?: AggregationInclude;
  groupBy?: AggregationGroupBy;
  /** Chỉ tổng hợp đơn vị thuộc khối này. */
  unitTypeId?: string | null;
};
export type RangeAggregationParams = AggregationOptions & { templateId: string; year: number; fromIndex: number; toIndex: number };
export type TrendParams = { templateId: string; indicatorId: string; limit?: number; include?: AggregationInclude };

export function includedStatuses(include: AggregationInclude = 'APPROVED'): ReportStatus[] {
  return include === 'SUBMITTED_AND_APPROVED' ? ['SUBMITTED', 'APPROVED'] : ['APPROVED'];
}

function assertCan(actor: Actor, perm: Permission): void {
  if (!can(actor.role, perm)) throw forbidden();
}

// ---------- Số học chính xác ----------

type Bucket = { sum: string | null; count: number };

function toCents(text: string | null): bigint | null {
  if (text === null) return null;
  const p = parseDecimal(text);
  return p.ok ? p.cents : null;
}

/** Giá trị gộp theo phương thức. AVERAGE: làm tròn nửa lên 2 chữ số; count = 0 → null. */
export function finalizeBucket(method: AggregationMethod, b: Bucket | undefined): number | null {
  if (!b || b.count === 0 || b.sum === null) return null;
  const cents = toCents(b.sum);
  if (cents === null) return null;
  if (method === 'SUM') return centsToNumber(cents);
  if (method === 'AVERAGE') {
    const n = BigInt(b.count);
    // round-half-up cho số không âm: floor((2·s + n) / 2n)
    return centsToNumber((2n * cents + n) / (2n * n));
  }
  return null;
}

// ---------- Truy vấn lõi ----------

type GroupKind = 'NONE' | 'UNIT_TYPE' | 'UNIT';

function groupExpr(kind: GroupKind): Prisma.Sql {
  // Mảnh SQL cố định (không phải dữ liệu người dùng) — vẫn qua Prisma.sql, không nối chuỗi.
  if (kind === 'UNIT') return Prisma.sql`r."unitId"`;
  if (kind === 'UNIT_TYPE') return Prisma.sql`u."unitTypeId"`;
  return Prisma.sql`NULL::text`;
}

function unitTypeFilter(unitTypeId: string | null | undefined): Prisma.Sql {
  return unitTypeId ? Prisma.sql`AND u."unitTypeId" = ${unitTypeId}` : Prisma.empty;
}

/**
 * Gộp giá trị của các báo cáo được tính trong `periodIds`, theo (chỉ tiêu[, nhóm]).
 * Chỉ tiêu `cumulative = false`: chỉ lấy giá trị ở kỳ muộn nhất (year·100+index lớn nhất) có ít nhất
 * một báo cáo được tính có giá trị cho chỉ tiêu đó — kỳ được chọn ở mức chỉ tiêu, áp dụng chung cho mọi nhóm.
 * Với một kỳ duy nhất, quy tắc này trùng với cộng thông thường.
 */
async function aggregateBuckets(
  periodIds: readonly string[],
  statuses: readonly ReportStatus[],
  unitTypeId: string | null | undefined,
  kind: GroupKind,
  indicatorId?: string,
): Promise<Map<string, Map<string | null, Bucket>>> {
  const out = new Map<string, Map<string | null, Bucket>>();
  if (periodIds.length === 0) return out;
  const rows = await prisma.$queryRaw<Array<{ ind: string; grp: string | null; s: string | null; c: number }>>`
    WITH base AS (
      SELECT rv."indicatorId" AS ind,
             ${groupExpr(kind)} AS grp,
             (p."year" * 100 + p."index") AS pk,
             rv."value" AS v
      FROM "ReportValue" rv
      JOIN "Report" r ON r."id" = rv."reportId"
      JOIN "ReportPeriod" p ON p."id" = r."periodId"
      JOIN "Unit" u ON u."id" = r."unitId"
      WHERE r."periodId" IN (${Prisma.join(periodIds as string[])})
        AND r."status"::text IN (${Prisma.join(statuses as string[])})
        AND rv."value" IS NOT NULL
        ${indicatorId ? Prisma.sql`AND rv."indicatorId" = ${indicatorId}` : Prisma.empty}
        ${unitTypeFilter(unitTypeId)}
    ),
    lat AS (SELECT ind, MAX(pk) AS mx FROM base GROUP BY ind)
    SELECT b.ind,
           b.grp,
           (SUM(b.v) FILTER (WHERE i."cumulative" OR b.pk = lat.mx))::text AS s,
           (COUNT(b.v) FILTER (WHERE i."cumulative" OR b.pk = lat.mx))::int AS c
    FROM base b
    JOIN lat ON lat.ind = b.ind
    JOIN "Indicator" i ON i."id" = b.ind
    GROUP BY b.ind, b.grp`;
  for (const r of rows) {
    const m = out.get(r.ind) ?? new Map<string | null, Bucket>();
    m.set(r.grp, { sum: r.s, count: r.c });
    out.set(r.ind, m);
  }
  return out;
}

async function coverage(periodIds: readonly string[], statuses: readonly ReportStatus[], unitTypeId: string | null | undefined): Promise<{ expected: number; included: number }> {
  if (periodIds.length === 0) return { expected: 0, included: 0 };
  const rows = await prisma.$queryRaw<Array<{ expected: number; included: number }>>`
    SELECT COUNT(*)::int AS expected,
           (COUNT(*) FILTER (WHERE r."status"::text IN (${Prisma.join(statuses as string[])})))::int AS included
    FROM "Report" r JOIN "Unit" u ON u."id" = r."unitId"
    WHERE r."periodId" IN (${Prisma.join(periodIds as string[])}) ${unitTypeFilter(unitTypeId)}`;
  return rows[0] ?? { expected: 0, included: 0 };
}

/** Các nhóm (đơn vị / khối) có báo cáo trong các kỳ — kể cả nhóm chưa có số liệu được tính. */
async function loadGroups(periodIds: readonly string[], groupBy: AggregationGroupBy, unitTypeId: string | null | undefined): Promise<Ref[]> {
  if (groupBy === 'NONE' || periodIds.length === 0) return [];
  const units = await prisma.unit.findMany({
    where: { reports: { some: { periodId: { in: periodIds as string[] } } }, ...(unitTypeId ? { unitTypeId } : {}) },
    select: { id: true, code: true, name: true, sortOrder: true, unitType: { select: { id: true, code: true, name: true, sortOrder: true } } },
    orderBy: [{ unitType: { sortOrder: 'asc' } }, { unitType: { code: 'asc' } }, { sortOrder: 'asc' }, { code: 'asc' }],
  });
  if (groupBy === 'UNIT') return units.map(ref);
  const seen = new Map<string, Ref>();
  for (const u of units) if (!seen.has(u.unitType.id)) seen.set(u.unitType.id, ref(u.unitType));
  return [...seen.values()];
}

type IndicatorMeta = {
  id: string;
  code: string;
  name: string;
  parentId: string | null;
  unitLabel: string;
  valueType: 'INTEGER' | 'DECIMAL';
  aggregation: AggregationMethod;
  cumulative: boolean;
  field: Ref;
};

/** Hợp các PeriodIndicator của các kỳ; thứ tự theo sortOrder nhỏ nhất rồi mã chỉ tiêu. */
async function loadIndicators(periodIds: readonly string[]): Promise<IndicatorMeta[]> {
  if (periodIds.length === 0) return [];
  const links = await prisma.periodIndicator.findMany({
    where: { periodId: { in: periodIds as string[] } },
    select: {
      indicatorId: true,
      sortOrder: true,
      indicator: {
        select: {
          id: true,
          code: true,
          name: true,
          parentId: true,
          unitLabel: true,
          valueType: true,
          aggregation: true,
          cumulative: true,
          field: { select: { id: true, code: true, name: true } },
        },
      },
    },
  });
  const map = new Map<string, { sort: number; meta: IndicatorMeta }>();
  for (const l of links) {
    const cur = map.get(l.indicatorId);
    if (cur) {
      cur.sort = Math.min(cur.sort, l.sortOrder);
      continue;
    }
    const i = l.indicator;
    map.set(l.indicatorId, {
      sort: l.sortOrder,
      meta: { id: i.id, code: i.code, name: i.name, parentId: i.parentId, unitLabel: i.unitLabel, valueType: i.valueType, aggregation: i.aggregation, cumulative: i.cumulative, field: ref(i.field) },
    });
  }
  return [...map.values()].sort((a, b) => a.sort - b.sort || a.meta.code.localeCompare(b.meta.code)).map((x) => x.meta);
}

type Computed = { groups: Ref[]; rows: AggregationRow[]; coverage: { expected: number; included: number } };

async function compute(
  periodIds: string[],
  opts: Required<Pick<AggregationOptions, 'include' | 'groupBy'>> & { unitTypeId: string | null },
  scopeKind: 'PERIOD' | 'RANGE',
  comparisons: { previousIds: string[]; lastYearIds: string[] },
): Promise<Computed> {
  const statuses = includedStatuses(opts.include);
  const [indicators, groups, totals, grouped, cov, prev, lastYear] = await Promise.all([
    loadIndicators(periodIds),
    loadGroups(periodIds, opts.groupBy, opts.unitTypeId),
    aggregateBuckets(periodIds, statuses, opts.unitTypeId, 'NONE'),
    opts.groupBy === 'NONE' ? Promise.resolve(new Map<string, Map<string | null, Bucket>>()) : aggregateBuckets(periodIds, statuses, opts.unitTypeId, opts.groupBy),
    coverage(periodIds, statuses, opts.unitTypeId),
    aggregateBuckets(comparisons.previousIds, statuses, opts.unitTypeId, 'NONE'),
    aggregateBuckets(comparisons.lastYearIds, statuses, opts.unitTypeId, 'NONE'),
  ]);

  const rows: AggregationRow[] = indicators.map((ind) => {
    const t = totals.get(ind.id)?.get(null);
    const byGroup: Record<string, number | null> = {};
    const g = grouped.get(ind.id);
    for (const grp of groups) {
      const b = g?.get(grp.id);
      if (ind.aggregation === 'NONE') {
        // NONE: không tính tổng, nhưng theo từng đơn vị của MỘT kỳ vẫn hiện số (mỗi đơn vị đúng 1 báo cáo).
        byGroup[grp.id] = scopeKind === 'PERIOD' && opts.groupBy === 'UNIT' ? finalizeBucket('SUM', b) : null;
      } else {
        byGroup[grp.id] = finalizeBucket(ind.aggregation, b);
      }
    }
    return {
      indicatorId: ind.id,
      code: ind.code,
      name: ind.name,
      field: ind.field,
      parentId: ind.parentId,
      unitLabel: ind.unitLabel,
      valueType: ind.valueType,
      aggregation: ind.aggregation,
      cumulative: ind.cumulative,
      total: finalizeBucket(ind.aggregation, t),
      reportCount: t?.count ?? 0,
      byGroup,
      previous: scopeKind === 'PERIOD' && comparisons.previousIds.length ? finalizeBucket(ind.aggregation, prev.get(ind.id)?.get(null)) : null,
      samePeriodLastYear: scopeKind === 'PERIOD' && comparisons.lastYearIds.length ? finalizeBucket(ind.aggregation, lastYear.get(ind.id)?.get(null)) : null,
    };
  });
  return { groups, rows, coverage: cov };
}

async function findPeriodId(templateId: string, key: PeriodKey | null): Promise<string[]> {
  if (!key) return [];
  const p = await prisma.reportPeriod.findUnique({ where: { templateId_year_index: { templateId, year: key.year, index: key.index } }, select: { id: true } });
  return p ? [p.id] : [];
}

function normOpts(o: AggregationOptions): Required<Pick<AggregationOptions, 'include' | 'groupBy'>> & { unitTypeId: string | null } {
  return { include: o.include ?? 'APPROVED', groupBy: o.groupBy ?? 'NONE', unitTypeId: o.unitTypeId ?? null };
}

// ---------- API công khai ----------

/** Tổng hợp theo một kỳ, kèm kỳ liền trước và cùng kỳ năm trước. */
export async function aggregatePeriod(periodId: string, options: AggregationOptions, actor: Actor): Promise<AggregationResult> {
  assertCan(actor, 'aggregation.read');
  const opts = normOpts(options);
  const p = await prisma.reportPeriod.findUnique({ where: { id: periodId }, include: periodDtoInclude });
  if (!p) throw notFound('Không tìm thấy kỳ báo cáo.');
  const type = p.template.periodType;
  const [previousIds, lastYearIds, [period]] = await Promise.all([
    findPeriodId(p.templateId, previousPeriodKey(type, p.year, p.index)),
    findPeriodId(p.templateId, samePeriodLastYearKey(type, p.year, p.index)),
    toPeriodDtos([p]),
  ]);
  const c = await compute([p.id], opts, 'PERIOD', { previousIds, lastYearIds });
  return { scope: { kind: 'PERIOD', period: period! }, include: opts.include, groupBy: opts.groupBy, ...c };
}

/** Lũy kế nhiều kỳ cùng biểu mẫu, cùng năm, chỉ số fromIndex..toIndex (chỉ các kỳ đã mở). */
export async function aggregateRange(params: RangeAggregationParams, actor: Actor): Promise<AggregationResult> {
  assertCan(actor, 'aggregation.read');
  const opts = normOpts(params);
  const t = await prisma.reportTemplate.findUnique({ where: { id: params.templateId }, select: { id: true, code: true, name: true, periodType: true } });
  if (!t) throw notFound('Không tìm thấy biểu mẫu.');
  validateRange(t.periodType, params);
  const periods = await prisma.reportPeriod.findMany({
    where: { templateId: t.id, year: params.year, index: { gte: params.fromIndex, lte: params.toIndex }, status: { in: ['OPEN', 'CLOSED'] } },
    select: { id: true, name: true },
    orderBy: { index: 'asc' },
  });
  const c = await compute(periods.map((p) => p.id), opts, 'RANGE', { previousIds: [], lastYearIds: [] });
  return {
    scope: { kind: 'RANGE', template: { ...ref(t), periodType: t.periodType }, year: params.year, fromIndex: params.fromIndex, toIndex: params.toIndex, periods },
    include: opts.include,
    groupBy: opts.groupBy,
    ...c,
  };
}

function validateRange(type: PeriodType, p: { year: number; fromIndex: number; toIndex: number }): void {
  if (!isValidPeriodYear(p.year)) throw fieldError('year', 'Năm phải từ 2000 đến 2100.');
  const e1 = periodIndexError(type, p.fromIndex);
  if (e1) throw fieldError('fromIndex', e1);
  const e2 = periodIndexError(type, p.toIndex);
  if (e2) throw fieldError('toIndex', e2);
  if (p.fromIndex > p.toIndex) throw fieldError('toIndex', 'Kỳ kết thúc phải sau hoặc bằng kỳ bắt đầu.');
}

/** Xu hướng tổng của một chỉ tiêu qua N kỳ đã mở gần nhất của biểu mẫu (cũ → mới). */
export async function getTrend(params: TrendParams, actor: Actor): Promise<Trend> {
  assertCan(actor, 'aggregation.read');
  const limit = Math.min(TREND_MAX_LIMIT, Math.max(1, Number.isInteger(params.limit) ? (params.limit as number) : TREND_DEFAULT_LIMIT));
  const [template, indicator] = await Promise.all([
    prisma.reportTemplate.findUnique({ where: { id: params.templateId }, select: { id: true } }),
    prisma.indicator.findUnique({ where: { id: params.indicatorId }, select: { id: true, code: true, name: true, unitLabel: true, aggregation: true } }),
  ]);
  if (!template) throw notFound('Không tìm thấy biểu mẫu.');
  if (!indicator) throw notFound('Không tìm thấy chỉ tiêu.');
  const periods = (
    await prisma.reportPeriod.findMany({
      where: { templateId: template.id, status: { in: ['OPEN', 'CLOSED'] } },
      select: { id: true, name: true, year: true, index: true },
      orderBy: [{ year: 'desc' }, { index: 'desc' }],
      take: limit,
    })
  ).reverse();

  const totals = new Map<string, Bucket>();
  if (periods.length && indicator.aggregation !== 'NONE') {
    const rows = await prisma.$queryRaw<Array<{ periodId: string; s: string | null; c: number }>>`
      SELECT r."periodId", SUM(rv."value")::text AS s, COUNT(rv."value")::int AS c
      FROM "ReportValue" rv JOIN "Report" r ON r."id" = rv."reportId"
      WHERE rv."indicatorId" = ${indicator.id}
        AND r."periodId" IN (${Prisma.join(periods.map((p) => p.id))})
        AND r."status"::text IN (${Prisma.join(includedStatuses(params.include))})
        AND rv."value" IS NOT NULL
      GROUP BY r."periodId"`;
    for (const r of rows) totals.set(r.periodId, { sum: r.s, count: r.c });
  }
  return {
    indicator: { id: indicator.id, code: indicator.code, name: indicator.name, unitLabel: indicator.unitLabel },
    points: periods.map((p) => ({ periodId: p.id, name: p.name, year: p.year, index: p.index, total: finalizeBucket(indicator.aggregation, totals.get(p.id)) })),
  };
}

// ---------- Dashboard ----------

const DASHBOARD_LIST = 10;
const UNIT_TODO_MAX = 50;

/**
 * Dashboard theo vai trò.
 * BNC: lateReports = báo cáo của kỳ đang mở đã quá hạn mà chưa gửi (DRAFT/RETURNED).
 * UNIT: các số đếm tính trên kỳ đang mở.
 */
export async function getDashboard(actor: Actor): Promise<Dashboard> {
  if (can(actor.role, 'report.read.all')) {
    const now = new Date();
    const [activeUnits, openPeriodsCount, pendingReview, lateReports, openRows, pendingRows] = await Promise.all([
      prisma.unit.count({ where: { isActive: true } }),
      prisma.reportPeriod.count({ where: { status: 'OPEN' } }),
      prisma.report.count({ where: { status: 'SUBMITTED' } }),
      prisma.report.count({ where: { status: { in: ['DRAFT', 'RETURNED'] }, period: { status: 'OPEN', dueAt: { lt: now } } } }),
      prisma.reportPeriod.findMany({ where: { status: 'OPEN' }, include: periodDtoInclude, orderBy: [{ dueAt: 'asc' }, { id: 'asc' }], take: DASHBOARD_LIST }),
      prisma.report.findMany({ where: { status: 'SUBMITTED' }, include: reportSummaryInclude, orderBy: [{ submittedAt: 'asc' }, { id: 'asc' }], take: DASHBOARD_LIST }),
    ]);
    return {
      kind: 'BNC',
      stats: { activeUnits, openPeriods: openPeriodsCount, pendingReview, lateReports },
      openPeriods: await toPeriodDtos(openRows),
      pendingReview: pendingRows.map(toReportSummary),
    };
  }
  if (can(actor.role, 'report.read.own') && actor.unitId) {
    const unitId = actor.unitId;
    const openScope = { unitId, period: { status: 'OPEN' as const } };
    const [counts, todo, recent] = await Promise.all([
      prisma.report.groupBy({ by: ['status'], where: openScope, _count: { _all: true } }),
      prisma.report.findMany({
        where: { ...openScope, status: { in: ['DRAFT', 'RETURNED'] } },
        include: reportSummaryInclude,
        orderBy: [{ period: { dueAt: 'asc' } }, { id: 'asc' }],
        take: UNIT_TODO_MAX,
      }),
      prisma.report.findMany({ where: { unitId }, include: reportSummaryInclude, orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }], take: DASHBOARD_LIST }),
    ]);
    const n = (s: ReportStatus): number => counts.find((c) => c.status === s)?._count._all ?? 0;
    return {
      kind: 'UNIT',
      stats: { todo: n('DRAFT') + n('RETURNED'), returned: n('RETURNED'), submitted: n('SUBMITTED'), approved: n('APPROVED') },
      todo: todo.map(toReportSummary),
      recent: recent.map(toReportSummary),
    };
  }
  throw forbidden();
}

