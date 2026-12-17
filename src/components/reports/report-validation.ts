/** Kiểm tra số liệu phía client — phản ánh ARCHITECTURE.md mục 6.4 (server vẫn là nơi quyết định). */
import type { ReportIndicator, ReportIssue } from '@app/lib/api-types';
import { formatNumber, parseNumberInput } from '@app/lib/format';

export type RowText = { text: string; note: string };
export type RowStore = Map<string, RowText>;
export type ValidationMode = 'save' | 'submit';

export type ValidationResult = {
  /** indicatorId -> thông báo lỗi */
  errors: Record<string, string>;
  /** giá trị đã đọc (null = trống) cho các ô hợp lệ */
  values: Map<string, number | null>;
};

const cents = (v: number) => Math.round(v * 100);

/**
 * - Cả hai chế độ: kiểu/khoảng giá trị của từng ô.
 * - `submit`: chỉ tiêu bắt buộc phải có giá trị (0 hợp lệ) + quy tắc cha–con
 *   (chỉ xét khi cha lẫn con đều có giá trị).
 *   SUM_EQ_PARENT: client chỉ chặn trường hợp tổng con > cha (dạng đã nới thành SUM_LE_PARENT); đẳng thức đầy đủ
 *   do server quyết định vì client không biết kỳ có đủ mọi chỉ tiêu con đang hoạt động hay không.
 */
export function validateReport(indicators: ReportIndicator[], store: RowStore, mode: ValidationMode): ValidationResult {
  const errors: Record<string, string> = {};
  const values = new Map<string, number | null>();

  for (const ind of indicators) {
    const parsed = parseNumberInput(store.get(ind.indicatorId)?.text ?? '', ind.valueType);
    if (!parsed.ok) {
      errors[ind.indicatorId] = parsed.message;
      continue;
    }
    values.set(ind.indicatorId, parsed.value);
    if (mode === 'submit' && ind.isRequired && parsed.value === null) {
      errors[ind.indicatorId] = 'Chỉ tiêu bắt buộc — vui lòng nhập giá trị (nhập 0 nếu không phát sinh).';
    }
  }
  if (mode === 'save') return { errors, values };

  const children = new Map<string, ReportIndicator[]>();
  for (const ind of indicators) {
    if (ind.parentId) children.set(ind.parentId, [...(children.get(ind.parentId) ?? []), ind]);
  }
  for (const parent of indicators) {
    if (parent.childRule === 'NONE') continue;
    const pv = values.get(parent.indicatorId);
    if (pv === null || pv === undefined) continue;
    const kids = (children.get(parent.indicatorId) ?? []).filter((k) => {
      const v = values.get(k.indicatorId);
      return v !== null && v !== undefined;
    });
    if (kids.length === 0) continue;
    if (parent.childRule === 'EACH_LE_PARENT') {
      for (const kid of kids) {
        if (cents(values.get(kid.indicatorId)!) > cents(pv)) {
          errors[kid.indicatorId] ??= `Không được lớn hơn chỉ tiêu cha ${parent.code} (${formatNumber(pv, parent.valueType)}).`;
        }
      }
    } else {
      const sum = kids.reduce((acc, k) => acc + cents(values.get(k.indicatorId)!), 0);
      if (sum > cents(pv)) {
        errors[parent.indicatorId] ??= `Tổng các chỉ tiêu con (${formatNumber(sum / 100)}) vượt giá trị chỉ tiêu này (${formatNumber(pv, parent.valueType)}).`;
      }
    }
  }
  return { errors, values };
}

/** Sắp chỉ tiêu theo lĩnh vực, rồi cây cha–con. depth tính theo cha có mặt trong cùng lĩnh vực. */
export type IndicatorGroup = { fieldId: string; fieldName: string; rows: Array<{ indicator: ReportIndicator; depth: number }> };

export function groupIndicators(indicators: ReportIndicator[]): IndicatorGroup[] {
  const byField = new Map<string, ReportIndicator[]>();
  const fieldName = new Map<string, string>();
  for (const ind of indicators) {
    byField.set(ind.field.id, [...(byField.get(ind.field.id) ?? []), ind]);
    fieldName.set(ind.field.id, ind.field.name);
  }
  return [...byField.entries()].map(([fieldId, list]) => {
    const ids = new Set(list.map((i) => i.indicatorId));
    const kids = new Map<string, ReportIndicator[]>();
    const roots: ReportIndicator[] = [];
    for (const ind of list) {
      if (ind.parentId && ids.has(ind.parentId)) kids.set(ind.parentId, [...(kids.get(ind.parentId) ?? []), ind]);
      else roots.push(ind);
    }
    const rows: IndicatorGroup['rows'] = [];
    const walk = (ind: ReportIndicator, depth: number) => {
      rows.push({ indicator: ind, depth });
      for (const child of kids.get(ind.indicatorId) ?? []) walk(child, depth + 1);
    };
    roots.forEach((r) => walk(r, 0));
    return { fieldId, fieldName: fieldName.get(fieldId) ?? '', rows };
  });
}

export function issuesToErrors(details: unknown): { errors: Record<string, string>; general: string[] } {
  const errors: Record<string, string> = {};
  const general: string[] = [];
  if (Array.isArray(details)) {
    for (const item of details as Array<Partial<ReportIssue> & { path?: unknown; message?: string }>) {
      if (item.indicatorId && item.message) errors[item.indicatorId] ??= item.message;
      else if (item.message) general.push(item.message);
    }
  }
  return { errors, general };
}
