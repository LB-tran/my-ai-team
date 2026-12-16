/**
 * Quy trình báo cáo — ARCHITECTURE.md mục 4 (IDOR), 6.3 (máy trạng thái), 6.4 (kiểm tra số liệu).
 *
 * Đồng thời (mục 8.14):
 *  - Mỗi thay đổi báo cáo là MỘT transaction:
 *      1) `SELECT ... FOR SHARE` dòng kỳ báo cáo → khóa sổ/mở lại (UPDATE dòng kỳ) phải chờ, và ta đọc
 *         được trạng thái kỳ chắc chắn đúng tới khi commit;
 *      2) compare-and-set trên Report: `UPDATE ... WHERE id AND status = <đã đọc> [AND version = <client gửi>]`
 *         → hai request đồng thời: chỉ một cái khớp, cái kia nhận 409 (VERSION_CONFLICT / INVALID_STATE).
 *  - `version` tăng sau MỌI thay đổi (lưu, gửi, rút, duyệt, trả) nên luôn là phiên bản dòng chính xác.
 */
import { prisma } from '@/models/db';
import type { Prisma } from '@/models/db';
import type {
  Paginated,
  PageQuery,
  ReportAllowedAction,
  ReportDetail,
  ReportHistoryAction,
  ReportIndicator,
  ReportStatus,
  ReportSummary,
} from '@/core/domain';
import { normalizePage, RETURN_REASON_MAX, RETURN_REASON_MIN } from '@/core/domain';
import { fieldError, forbidden, invalidState, notFound, reportInvalid, versionConflict } from '@/core/errors';
import { can } from '@/core/permissions';
import { previousPeriodKey } from '@/core/period';
import { allowedActions, checkTransition } from '@/core/report-state';
import type { ReportStateContext } from '@/core/report-state';
import { centsToDecimalString, validateReportValues } from '@/core/report-validation';
import type { ValidationIndicator } from '@/core/report-validation';
import type { Actor } from '@/auth/context';
import { writeAudit } from './audit-service';
import type { Db } from './mappers';
import { iso, ref, reportSummaryInclude, toNumber, toReportSummary } from './mappers';

type Tx = Prisma.TransactionClient;

const REPORT_NOTE_MAX = 4000;
const VALUE_NOTE_MAX = 500;
const REVIEW_NOTE_MAX = 2000;

// ---------- Phạm vi truy cập (chống IDOR) ----------

/**
 * Điều kiện WHERE giới hạn báo cáo actor được thấy. UNIT_USER: chỉ đơn vị của mình (lấy từ CSDL qua
 * `authenticate`, không bao giờ từ tham số client). Ngoài phạm vi → truy vấn không thấy → 404.
 */
export function reportScopeWhere(actor: Actor): Prisma.ReportWhereInput {
  if (can(actor.role, 'report.read.all')) return {};
  if (can(actor.role, 'report.read.own') && actor.unitId) return { unitId: actor.unitId };
  throw forbidden();
}

// ---------- Danh sách ----------

export type ReportFilter = PageQuery & {
  periodId?: string;
  unitId?: string;
  status?: ReportStatus;
  year?: number;
  templateId?: string;
};

export async function listReports(filter: ReportFilter, actor: Actor): Promise<Paginated<ReportSummary>> {
  const scope = reportScopeWhere(actor);
  const { page, pageSize, skip, take } = normalizePage(filter);
  const periodWhere: Prisma.ReportPeriodWhereInput = {
    ...(filter.year !== undefined ? { year: filter.year } : {}),
    ...(filter.templateId ? { templateId: filter.templateId } : {}),
  };
  const where: Prisma.ReportWhereInput = {
    ...(filter.periodId ? { periodId: filter.periodId } : {}),
    ...(filter.unitId ? { unitId: filter.unitId } : {}),
    ...(filter.status ? { status: filter.status } : {}),
    ...(Object.keys(periodWhere).length ? { period: periodWhere } : {}),
    // Đặt SAU cùng để phạm vi đơn vị luôn ghi đè unitId client gửi.
    ...scope,
  };
  const [total, rows] = await prisma.$transaction([
    prisma.report.count({ where }),
    prisma.report.findMany({
      where,
      include: reportSummaryInclude,
      orderBy: [{ period: { dueAt: 'desc' } }, { unit: { sortOrder: 'asc' } }, { unit: { code: 'asc' } }, { id: 'asc' }],
      skip,
      take,
    }),
  ]);
  return { data: rows.map(toReportSummary), meta: { page, pageSize, total } };
}

// ---------- Chi tiết ----------

const detailInclude = {
  ...reportSummaryInclude,
  period: {
    select: {
      id: true,
      name: true,
      dueAt: true,
      status: true,
      year: true,
      index: true,
      templateId: true,
      template: { select: { id: true, code: true, name: true, periodType: true } },
    },
  },
  submittedBy: { select: { id: true, fullName: true } },
  reviewedBy: { select: { id: true, fullName: true } },
  values: { select: { indicatorId: true, value: true, note: true } },
  history: {
    orderBy: [{ createdAt: 'asc' as const }, { id: 'asc' as const }],
    select: { id: true, action: true, fromStatus: true, toStatus: true, note: true, createdAt: true, actor: { select: { id: true, fullName: true } } },
  },
} satisfies Prisma.ReportInclude;

type PeriodIndicatorRow = {
  indicatorId: string;
  sortOrder: number;
  isRequired: boolean;
  indicator: {
    code: string;
    name: string;
    parentId: string | null;
    unitLabel: string;
    valueType: 'INTEGER' | 'DECIMAL';
    childRule: 'NONE' | 'EACH_LE_PARENT' | 'SUM_LE_PARENT' | 'SUM_EQ_PARENT';
    description: string | null;
    field: { id: string; code: string; name: string };
  };
};

async function loadPeriodIndicators(periodId: string, db: Db): Promise<PeriodIndicatorRow[]> {
  return db.periodIndicator.findMany({
    where: { periodId },
    orderBy: [{ sortOrder: 'asc' }, { indicator: { code: 'asc' } }],
    select: {
      indicatorId: true,
      sortOrder: true,
      isRequired: true,
      indicator: {
        select: {
          code: true,
          name: true,
          parentId: true,
          unitLabel: true,
          valueType: true,
          childRule: true,
          description: true,
          field: { select: { id: true, code: true, name: true } },
        },
      },
    },
  });
}

function stateCtx(actor: Actor, r: { status: ReportStatus; unitId: string; period: { status: 'DRAFT' | 'OPEN' | 'CLOSED' } }): ReportStateContext {
  return { reportStatus: r.status, reportUnitId: r.unitId, periodStatus: r.period.status, actor: { role: actor.role, unitId: actor.unitId } };
}

/** Chi tiết báo cáo; ngoài phạm vi đơn vị → 404. */
export async function getReportDetail(id: string, actor: Actor, db: Db = prisma): Promise<ReportDetail> {
  const r = await db.report.findFirst({ where: { id, ...reportScopeWhere(actor) }, include: detailInclude });
  if (!r) throw notFound('Không tìm thấy báo cáo.');

  const prevKey = previousPeriodKey(r.period.template.periodType, r.period.year, r.period.index);
  const [indicators, prevValues] = await Promise.all([
    loadPeriodIndicators(r.periodId, db),
    prevKey
      ? db.reportValue.findMany({
          where: {
            report: {
              unitId: r.unitId,
              status: { in: ['SUBMITTED', 'APPROVED'] },
              period: { templateId: r.period.templateId, year: prevKey.year, index: prevKey.index },
            },
          },
          select: { indicatorId: true, value: true },
        })
      : Promise.resolve([] as Array<{ indicatorId: string; value: Prisma.Decimal | null }>),
  ]);

  const valueMap = new Map(r.values.map((v) => [v.indicatorId, v]));
  const prevMap = new Map(prevValues.map((v) => [v.indicatorId, toNumber(v.value)]));
  const items: ReportIndicator[] = indicators.map((pi) => {
    const v = valueMap.get(pi.indicatorId);
    return {
      indicatorId: pi.indicatorId,
      code: pi.indicator.code,
      name: pi.indicator.name,
      field: ref(pi.indicator.field),
      parentId: pi.indicator.parentId,
      unitLabel: pi.indicator.unitLabel,
      valueType: pi.indicator.valueType,
      childRule: pi.indicator.childRule,
      description: pi.indicator.description,
      isRequired: pi.isRequired,
      sortOrder: pi.sortOrder,
      value: toNumber(v?.value ?? null),
      note: v?.note ?? null,
      previousValue: prevMap.get(pi.indicatorId) ?? null,
    };
  });

  return {
    ...toReportSummary(r),
    note: r.note,
    reviewNote: r.reviewNote,
    submittedBy: r.submittedBy ? { id: r.submittedBy.id, fullName: r.submittedBy.fullName } : null,
    reviewedBy: r.reviewedBy ? { id: r.reviewedBy.id, fullName: r.reviewedBy.fullName } : null,
    indicators: items,
    history: r.history.map((h) => ({
      id: h.id,
      action: h.action,
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      note: h.note,
      actor: { id: h.actor.id, fullName: h.actor.fullName },
      createdAt: iso(h.createdAt),
    })),
    allowedActions: allowedActions(stateCtx(actor, r)),
  };
}

// ---------- Khung thực thi chuyển trạng thái ----------

type Preflight = {
  id: string;
  periodId: string;
  unitId: string;
  status: ReportStatus;
  version: number;
  firstEditedAt: Date | null;
  dueAt: Date;
};

/**
 * Kiểm tra trước transaction: phạm vi (404), quyền (403), trạng thái (409), version (409).
 * Chỉ để trả lỗi sớm & rõ ràng — tính đúng đắn thật sự do CAS trong transaction đảm bảo.
 */
async function preflight(id: string, action: ReportAllowedAction, actor: Actor, expectedVersion?: number): Promise<Preflight> {
  const r = await prisma.report.findFirst({
    where: { id, ...reportScopeWhere(actor) },
    select: { id: true, periodId: true, unitId: true, status: true, version: true, firstEditedAt: true, period: { select: { status: true, dueAt: true } } },
  });
  if (!r) throw notFound('Không tìm thấy báo cáo.');
  const check = checkTransition(action, stateCtx(actor, r));
  if (!check.ok) {
    if (check.reason === 'FORBIDDEN') throw forbidden();
    if (check.reason === 'OUT_OF_SCOPE') throw notFound('Không tìm thấy báo cáo.');
    throw invalidState(check.message);
  }
  if (expectedVersion !== undefined && expectedVersion !== r.version) throw versionConflict();
  return { id: r.id, periodId: r.periodId, unitId: r.unitId, status: r.status, version: r.version, firstEditedAt: r.firstEditedAt, dueAt: r.period.dueAt };
}

/** Khóa chia sẻ dòng kỳ và kiểm tra trạng thái kỳ cho phép hành động. */
async function lockPeriod(tx: Tx, periodId: string, action: ReportAllowedAction, actor: Actor, report: Preflight): Promise<void> {
  const rows = await tx.$queryRaw<Array<{ status: 'DRAFT' | 'OPEN' | 'CLOSED' }>>`
    SELECT status::text AS status FROM "ReportPeriod" WHERE id = ${periodId} FOR SHARE`;
  const status = rows[0]?.status;
  if (!status) throw notFound('Không tìm thấy báo cáo.');
  const check = checkTransition(action, { reportStatus: report.status, reportUnitId: report.unitId, periodStatus: status, actor: { role: actor.role, unitId: actor.unitId } });
  if (!check.ok) throw invalidState(check.message);
}

/** CAS trên Report; nếu không khớp, xác định lý do để trả đúng mã lỗi. */
async function casReport(
  tx: Tx,
  pre: Preflight,
  data: Prisma.ReportUncheckedUpdateManyInput,
  expectedVersion: number | undefined,
): Promise<void> {
  const r = await tx.report.updateMany({
    where: { id: pre.id, status: pre.status, ...(expectedVersion !== undefined ? { version: expectedVersion } : {}) },
    data: { ...data, version: { increment: 1 } },
  });
  if (r.count === 1) return;
  const cur = await tx.report.findUnique({ where: { id: pre.id }, select: { status: true, version: true } });
  if (!cur) throw notFound('Không tìm thấy báo cáo.');
  if (expectedVersion !== undefined && cur.version !== expectedVersion) throw versionConflict();
  throw invalidState('Trạng thái báo cáo vừa thay đổi. Vui lòng tải lại.');
}

async function addHistory(
  tx: Tx,
  pre: Preflight,
  action: ReportHistoryAction,
  to: ReportStatus,
  actor: Actor,
  note: string | null,
  snapshot?: Prisma.InputJsonValue,
): Promise<void> {
  await tx.reportHistory.create({
    data: { reportId: pre.id, action, fromStatus: pre.status, toStatus: to, actorId: actor.userId, note, ...(snapshot !== undefined ? { snapshot } : {}) },
  });
}

/** Thông tin chỉ tiêu phục vụ kiểm tra: kèm danh sách con đang hoạt động của mỗi chỉ tiêu (mục 6.4 quy tắc 4). */
async function loadValidationIndicators(tx: Db, periodId: string): Promise<{ list: ValidationIndicator[]; codes: Map<string, string> }> {
  const pis = await loadPeriodIndicators(periodId, tx);
  const parentIds = pis.map((p) => p.indicatorId);
  const activeChildren = parentIds.length
    ? await tx.indicator.findMany({ where: { parentId: { in: parentIds }, isActive: true }, select: { id: true, parentId: true } })
    : [];
  const childMap = new Map<string, string[]>();
  for (const c of activeChildren) {
    if (!c.parentId) continue;
    const l = childMap.get(c.parentId) ?? [];
    l.push(c.id);
    childMap.set(c.parentId, l);
  }
  const codes = new Map(pis.map((p) => [p.indicatorId, p.indicator.code]));
  return {
    codes,
    list: pis.map((p) => ({
      indicatorId: p.indicatorId,
      code: p.indicator.code,
      parentId: p.indicator.parentId,
      valueType: p.indicator.valueType,
      childRule: p.indicator.childRule,
      isRequired: p.isRequired,
      activeChildIds: childMap.get(p.indicatorId) ?? [],
    })),
  };
}

function trimOrNull(v: string | null | undefined, max: number, path: string): string | null {
  if (v === null || v === undefined) return null;
  const t = v.trim();
  if (t.length > max) throw fieldError(path, `Không được dài quá ${max} ký tự.`);
  return t === '' ? null : t;
}

// ---------- SAVE ----------

export type SaveReportInput = {
  version: number;
  /** undefined = giữ nguyên, null/'' = xóa. */
  note?: string | null;
  /** Ghi đè TOÀN BỘ: chỉ tiêu không có trong danh sách bị coi là để trống. */
  values: Array<{ indicatorId: string; value: number | null; note?: string | null }>;
};

export async function saveReportValues(id: string, input: SaveReportInput, actor: Actor): Promise<ReportDetail> {
  const pre = await preflight(id, 'SAVE', actor, input.version);
  const note = input.note === undefined ? undefined : trimOrNull(input.note, REPORT_NOTE_MAX, 'note');
  const valueNotes = input.values.map((v, i) => trimOrNull(v.note, VALUE_NOTE_MAX, `values.${i}.note`));

  await prisma.$transaction(async (tx) => {
    await lockPeriod(tx, pre.periodId, 'SAVE', actor, pre);
    const { list } = await loadValidationIndicators(tx, pre.periodId);
    const { issues, normalized } = validateReportValues(list, input.values, 'SAVE');
    if (issues.length > 0) throw reportInvalid(issues);

    const now = new Date();
    await casReport(
      tx,
      pre,
      {
        lastEditedAt: now,
        lastEditedById: actor.userId,
        ...(pre.firstEditedAt ? {} : { firstEditedAt: now }),
        ...(note !== undefined ? { note } : {}),
      },
      input.version,
    );

    // Đã giữ khóa dòng Report (CAS ở trên) → thay toàn bộ giá trị an toàn.
    await tx.reportValue.deleteMany({ where: { reportId: pre.id } });
    const rows = input.values
      .map((v, i) => ({ indicatorId: v.indicatorId, cents: normalized.get(v.indicatorId) ?? null, note: valueNotes[i] ?? null }))
      .filter((v) => v.cents !== null || v.note !== null);
    if (rows.length) {
      await tx.reportValue.createMany({
        // Ghi dạng chuỗi thập phân để Decimal không đi qua float.
        data: rows.map((v) => ({ reportId: pre.id, indicatorId: v.indicatorId, value: v.cents === null ? null : centsToDecimalString(v.cents), note: v.note })),
      });
    }
  });
  return getReportDetail(id, actor);
}

// ---------- SUBMIT ----------

export async function submitReport(id: string, input: { version: number }, actor: Actor): Promise<ReportDetail> {
  const pre = await preflight(id, 'SUBMIT', actor, input.version);
  await prisma.$transaction(async (tx) => {
    await lockPeriod(tx, pre.periodId, 'SUBMIT', actor, pre);
    const now = new Date();
    // CAS trước: giữ khóa dòng Report → không request lưu nào chen vào giữa lúc đọc & kiểm tra số liệu.
    await casReport(
      tx,
      pre,
      {
        status: 'SUBMITTED',
        isLate: now.getTime() > pre.dueAt.getTime(),
        submittedAt: now,
        submittedById: actor.userId,
        reviewedAt: null,
        reviewedById: null,
        reviewNote: null,
        ...(pre.firstEditedAt ? {} : { firstEditedAt: now }),
      },
      input.version,
    );
    // Tuần tự (không Promise.all) — mọi truy vấn trong transaction dùng chung một kết nối.
    const { list, codes } = await loadValidationIndicators(tx, pre.periodId);
    const stored = await tx.reportValue.findMany({ where: { reportId: pre.id }, select: { indicatorId: true, value: true, note: true } });
    const report = await tx.report.findUniqueOrThrow({ where: { id: pre.id }, select: { note: true } });
    const { issues } = validateReportValues(
      list,
      stored.map((v) => ({ indicatorId: v.indicatorId, value: v.value === null ? null : v.value.toString() })),
      'SUBMIT',
    );
    if (issues.length > 0) throw reportInvalid(issues); // rollback cả CAS

    const snapshot = {
      note: report.note,
      values: stored.map((v) => ({ indicatorId: v.indicatorId, code: codes.get(v.indicatorId) ?? null, value: v.value === null ? null : v.value.toString(), note: v.note })),
    };
    await addHistory(tx, pre, 'SUBMIT', 'SUBMITTED', actor, null, snapshot);
    await writeAudit(tx, {
      action: 'report.submit',
      actor,
      entityType: 'Report',
      entityId: pre.id,
      detail: { periodId: pre.periodId, unitId: pre.unitId, from: pre.status, isLate: now.getTime() > pre.dueAt.getTime() },
    });
  });
  return getReportDetail(id, actor);
}

// ---------- WITHDRAW ----------

export async function withdrawReport(id: string, actor: Actor): Promise<ReportDetail> {
  const pre = await preflight(id, 'WITHDRAW', actor);
  await prisma.$transaction(async (tx) => {
    await lockPeriod(tx, pre.periodId, 'WITHDRAW', actor, pre);
    await casReport(tx, pre, { status: 'DRAFT', submittedAt: null, submittedById: null, isLate: false }, undefined);
    await addHistory(tx, pre, 'WITHDRAW', 'DRAFT', actor, null);
    await writeAudit(tx, { action: 'report.withdraw', actor, entityType: 'Report', entityId: pre.id, detail: { periodId: pre.periodId, unitId: pre.unitId } });
  });
  return getReportDetail(id, actor);
}

// ---------- APPROVE ----------

export async function approveReport(id: string, input: { note?: string | null }, actor: Actor): Promise<ReportDetail> {
  const pre = await preflight(id, 'APPROVE', actor);
  const note = trimOrNull(input.note, REVIEW_NOTE_MAX, 'note');
  await prisma.$transaction(async (tx) => {
    await lockPeriod(tx, pre.periodId, 'APPROVE', actor, pre);
    await casReport(tx, pre, { status: 'APPROVED', reviewedAt: new Date(), reviewedById: actor.userId, reviewNote: note }, undefined);
    await addHistory(tx, pre, 'APPROVE', 'APPROVED', actor, note);
    await writeAudit(tx, { action: 'report.approve', actor, entityType: 'Report', entityId: pre.id, detail: { periodId: pre.periodId, unitId: pre.unitId } });
  });
  return getReportDetail(id, actor);
}

// ---------- RETURN ----------

export async function returnReport(id: string, input: { reason: string }, actor: Actor): Promise<ReportDetail> {
  const reason = typeof input.reason === 'string' ? input.reason.trim() : '';
  if (reason.length < RETURN_REASON_MIN || reason.length > RETURN_REASON_MAX) {
    throw fieldError('reason', `Lý do trả lại phải từ ${RETURN_REASON_MIN} đến ${RETURN_REASON_MAX} ký tự.`);
  }
  const pre = await preflight(id, 'RETURN', actor);
  await prisma.$transaction(async (tx) => {
    await lockPeriod(tx, pre.periodId, 'RETURN', actor, pre);
    await casReport(tx, pre, { status: 'RETURNED', reviewedAt: new Date(), reviewedById: actor.userId, reviewNote: reason }, undefined);
    await addHistory(tx, pre, 'RETURN', 'RETURNED', actor, reason);
    await writeAudit(tx, {
      action: 'report.return',
      actor,
      entityType: 'Report',
      entityId: pre.id,
      detail: { periodId: pre.periodId, unitId: pre.unitId, from: pre.status, reason },
    });
  });
  return getReportDetail(id, actor);
}

