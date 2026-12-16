/**
 * Xuất Excel — ARCHITECTURE.md mục 6.5, 8.10.
 * - Dùng `write-excel-file/node` (4.x): mảng sheet `{ sheet, data, columns }` → `.toBuffer()`.
 * - Chống formula injection: mọi ô chữ bắt đầu bằng = + - @ tab CR (và LF, dạng full-width) được thêm tiền tố '.
 *   Ô số luôn ghi kiểu Number, không bao giờ dùng kiểu 'Formula'.
 * - Tên tệp do server sinh, chỉ ASCII an toàn.
 */
import writeXlsxFile from 'write-excel-file/node';
import type { Cell, Row } from 'write-excel-file/node';
import { prisma } from '@/models/db';
import type { AggregationInclude, AggregationResult, ReportStatus, ReportSummary } from '@/core/domain';
import { REPORT_STATUS_LABELS } from '@/core/domain';
import { forbidden } from '@/core/errors';
import { can } from '@/core/permissions';
import type { Actor } from '@/auth/context';
import { aggregatePeriod, aggregateRange } from './aggregation-service';
import type { AggregationOptions, RangeAggregationParams } from './aggregation-service';
import { recordAudit } from './audit-service';
import { reportSummaryInclude, toReportSummary } from './mappers';

export const XLSX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export type ExportFile = { filename: string; contentType: string; buffer: Buffer };

const DANGEROUS_PREFIX = /^[=+\-@\t\r\n＝＋－＠]/;

/** Vô hiệu hóa công thức trong ô chữ. */
export function sanitizeSpreadsheetText(value: string): string {
  return DANGEROUS_PREFIX.test(value) ? `'${value}` : value;
}

const text = (v: string | null | undefined, extra: Partial<{ fontWeight: 'bold'; wrap: boolean }> = {}): Cell =>
  v === null || v === undefined || v === '' ? null : { value: sanitizeSpreadsheetText(v), type: String, ...extra };
const num = (v: number | null | undefined, format?: string): Cell =>
  v === null || v === undefined ? null : { value: v, type: Number, ...(format ? { format } : {}) };
const head = (v: string): Cell => ({ value: sanitizeSpreadsheetText(v), type: String, fontWeight: 'bold', backgroundColor: '#F2E6E6', wrap: true });

const NUMBER_FORMAT = '#,##0.##';

const vnDateTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const fmtDate = (isoStr: string | null): string | null => (isoStr ? vnDateTime.format(new Date(isoStr)) : null);

/** Chuỗi ASCII an toàn cho tên tệp (bỏ dấu tiếng Việt, chỉ giữ [A-Za-z0-9-_]). */
export function asciiSlug(s: string, max = 40): string {
  const out = s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, (c) => (c === 'đ' ? 'd' : 'D'))
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, max);
  return out || 'x';
}

function stamp(d = new Date()): string {
  // yyyyMMdd-HHmm theo giờ Việt Nam
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.minute}`;
}

const INCLUDE_LABEL: Record<AggregationInclude, string> = {
  APPROVED: 'Chỉ báo cáo đã duyệt',
  SUBMITTED_AND_APPROVED: 'Báo cáo đã gửi và đã duyệt',
};

// ---------- Dựng sheet ----------

function titleRows(result: AggregationResult): Row[] {
  const scopeTitle =
    result.scope.kind === 'PERIOD'
      ? `${result.scope.period.template.name} — ${result.scope.period.name}`
      : `${result.scope.template.name} — Lũy kế năm ${result.scope.year} (kỳ ${result.scope.fromIndex}–${result.scope.toIndex})`;
  return [
    [{ value: 'BAN NỘI CHÍNH TỈNH ỦY THANH HÓA', type: String, fontWeight: 'bold' }],
    [text(scopeTitle, { fontWeight: 'bold' })],
    [text(`Phạm vi số liệu: ${INCLUDE_LABEL[result.include]}. Số báo cáo được tính: ${result.coverage.included}/${result.coverage.expected}.`)],
    [],
  ];
}

function summarySheet(result: AggregationResult): Row[] {
  const isPeriod = result.scope.kind === 'PERIOD';
  const header: Row = [head('STT'), head('Mã'), head('Chỉ tiêu'), head('Đơn vị tính'), head('Tổng hợp'), head('Số báo cáo có số liệu')];
  if (isPeriod) header.push(head('Kỳ trước'), head('Cùng kỳ năm trước'));
  else header.push(head('Ghi chú'));
  const rows: Row[] = [...titleRows(result), header];
  result.rows.forEach((r, i) => {
    const row: Row = [num(i + 1), text(r.code), text(r.name), text(r.unitLabel), num(r.total, NUMBER_FORMAT), num(r.reportCount)];
    if (isPeriod) row.push(num(r.previous, NUMBER_FORMAT), num(r.samePeriodLastYear, NUMBER_FORMAT));
    else row.push(text([r.aggregation === 'AVERAGE' ? 'Trung bình' : r.aggregation === 'NONE' ? 'Không tổng hợp' : null, !r.cumulative ? 'Số tại kỳ cuối' : null].filter(Boolean).join('; ') || null));
    rows.push(row);
  });
  return rows;
}

function detailSheet(result: AggregationResult): Row[] {
  const header: Row = [head('STT'), head('Mã'), head('Chỉ tiêu'), head('Đơn vị tính'), head('Tổng hợp'), ...result.groups.map((g) => head(g.name))];
  const rows: Row[] = [...titleRows(result), header];
  result.rows.forEach((r, i) => {
    rows.push([num(i + 1), text(r.code), text(r.name + (result.scope.kind === 'RANGE' && !r.cumulative ? ' (số tại kỳ cuối)' : '')), text(r.unitLabel), num(r.total, NUMBER_FORMAT), ...result.groups.map((g) => num(r.byGroup[g.id] ?? null, NUMBER_FORMAT))]);
  });
  return rows;
}

function progressSheet(title: Row[], reports: ReportSummary[], withPeriod: boolean): Row[] {
  const header: Row = [head('STT'), ...(withPeriod ? [head('Kỳ')] : []), head('Mã đơn vị'), head('Đơn vị'), head('Trạng thái'), head('Nộp muộn'), head('Thời điểm gửi'), head('Thời điểm duyệt/trả')];
  const rows: Row[] = [...title, header];
  reports.forEach((r, i) => {
    const status = r.status === 'DRAFT' && !r.started ? 'Chưa nhập' : REPORT_STATUS_LABELS[r.status as ReportStatus];
    rows.push([
      num(i + 1),
      ...(withPeriod ? [text(r.period.name)] : []),
      text(r.unit.code),
      text(r.unit.name),
      text(status),
      text(r.isLate ? 'Có' : null),
      text(fmtDate(r.submittedAt)),
      text(fmtDate(r.reviewedAt)),
    ]);
  });
  return rows;
}

async function buildWorkbook(result: AggregationResult, periodIds: string[], unitTypeId: string | null): Promise<Buffer> {
  const reports = periodIds.length
    ? await prisma.report.findMany({
        where: { periodId: { in: periodIds }, ...(unitTypeId ? { unit: { unitTypeId } } : {}) },
        include: reportSummaryInclude,
        orderBy: [{ period: { year: 'asc' } }, { period: { index: 'asc' } }, { unit: { unitType: { sortOrder: 'asc' } } }, { unit: { sortOrder: 'asc' } }, { unit: { code: 'asc' } }],
      })
    : [];
  const summaries = reports.map(toReportSummary);
  const nGroups = result.groups.length;
  return writeXlsxFile(
    [
      { sheet: 'Tổng hợp', data: summarySheet(result), columns: [{ width: 6 }, { width: 14 }, { width: 60 }, { width: 14 }, { width: 16 }, { width: 14 }, { width: 16 }, { width: 18 }] },
      {
        sheet: 'Chi tiết theo đơn vị',
        data: detailSheet(result),
        columns: [{ width: 6 }, { width: 14 }, { width: 60 }, { width: 14 }, { width: 16 }, ...Array.from({ length: nGroups }, () => ({ width: 18 }))],
      },
      {
        sheet: 'Tiến độ',
        data: progressSheet(titleRows(result), summaries, result.scope.kind === 'RANGE'),
        columns: [{ width: 6 }, ...(result.scope.kind === 'RANGE' ? [{ width: 20 }] : []), { width: 14 }, { width: 50 }, { width: 16 }, { width: 10 }, { width: 18 }, { width: 18 }],
      },
    ],
    { fontFamily: 'Times New Roman', fontSize: 12 },
  ).toBuffer();
}

function assertExport(actor: Actor): void {
  if (!can(actor.role, 'aggregation.export')) throw forbidden();
}

/** Xuất tổng hợp một kỳ (sheet chi tiết theo đơn vị). */
export async function exportPeriodAggregation(periodId: string, options: Pick<AggregationOptions, 'include' | 'unitTypeId'>, actor: Actor): Promise<ExportFile> {
  assertExport(actor);
  const result = await aggregatePeriod(periodId, { include: options.include, unitTypeId: options.unitTypeId ?? null, groupBy: 'UNIT' }, actor);
  const scope = result.scope;
  if (scope.kind !== 'PERIOD') throw new Error('unreachable');
  const buffer = await buildWorkbook(result, [scope.period.id], options.unitTypeId ?? null);
  const filename = `tong-hop-${asciiSlug(scope.period.template.code)}-${scope.period.year}-${String(scope.period.index).padStart(2, '0')}-${stamp()}.xlsx`;
  await recordAudit({
    action: 'aggregation.export',
    actor,
    entityType: 'ReportPeriod',
    entityId: scope.period.id,
    detail: { kind: 'PERIOD', include: result.include, unitTypeId: options.unitTypeId ?? null, filename },
  });
  return { filename, contentType: XLSX_CONTENT_TYPE, buffer };
}

/** Xuất lũy kế nhiều kỳ. `groupBy` trong params bị bỏ qua — sheet chi tiết luôn theo đơn vị. */
export async function exportRangeAggregation(params: RangeAggregationParams, actor: Actor): Promise<ExportFile> {
  assertExport(actor);
  const result = await aggregateRange({ ...params, groupBy: 'UNIT' }, actor);
  const scope = result.scope;
  if (scope.kind !== 'RANGE') throw new Error('unreachable');
  const buffer = await buildWorkbook(result, scope.periods.map((p) => p.id), params.unitTypeId ?? null);
  const filename = `luy-ke-${asciiSlug(scope.template.code)}-${scope.year}-${scope.fromIndex}-${scope.toIndex}-${stamp()}.xlsx`;
  await recordAudit({
    action: 'aggregation.export',
    actor,
    entityType: 'ReportTemplate',
    entityId: scope.template.id,
    detail: { kind: 'RANGE', year: scope.year, fromIndex: scope.fromIndex, toIndex: scope.toIndex, include: result.include, unitTypeId: params.unitTypeId ?? null, filename },
  });
  return { filename, contentType: XLSX_CONTENT_TYPE, buffer };
}
