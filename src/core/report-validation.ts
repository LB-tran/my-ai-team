/**
 * Kiểm tra số liệu báo cáo — ARCHITECTURE.md mục 6.4. Thuần.
 *
 * Mọi phép so sánh/cộng thực hiện trên số nguyên "xu" (bigint = giá trị × 100) để tránh
 * sai số dấu phẩy động (vd 0.1 + 0.2 ≠ 0.3 làm SUM_EQ_PARENT báo sai).
 */
import type { ChildRule, ValueType } from './domain';
import { MAX_REPORT_VALUE_CENTS } from './domain';
import type { ReportIssue } from './errors';

export type ValidationMode = 'SAVE' | 'SUBMIT';

/** Chỉ tiêu trong kỳ (PeriodIndicator + Indicator). */
export type ValidationIndicator = {
  indicatorId: string;
  code?: string;
  parentId: string | null;
  valueType: ValueType;
  childRule: ChildRule;
  isRequired: boolean;
  /**
   * Danh sách id các chỉ tiêu con ĐANG HOẠT ĐỘNG của chỉ tiêu này (theo danh mục hiện tại,
   * không chỉ trong kỳ). Dùng để quyết định có nới SUM_EQ_PARENT thành SUM_LE_PARENT hay không.
   * Bỏ trống → coi như mọi con đang hoạt động đều nằm trong kỳ.
   */
  activeChildIds?: readonly string[];
};

export type ValueInput = { indicatorId: string; value: number | string | null | undefined };

export type ReportIssueCode =
  | 'UNKNOWN_INDICATOR'
  | 'DUPLICATE_INDICATOR'
  | 'REQUIRED'
  | 'INVALID_NUMBER'
  | 'OUT_OF_RANGE'
  | 'NOT_INTEGER'
  | 'TOO_MANY_DECIMALS'
  | 'CHILD_GT_PARENT'
  | 'CHILDREN_SUM_GT_PARENT'
  | 'CHILDREN_SUM_NE_PARENT';

// ---------------- Số thập phân chính xác ----------------

export type ParsedDecimal =
  | { ok: true; cents: bigint; scale: number }
  | { ok: false; code: 'INVALID_NUMBER' | 'OUT_OF_RANGE' };

const DECIMAL_RE = /^(-?)(\d+)(?:\.(\d+))?$/;

/**
 * Phân tích số (number từ JSON hoặc chuỗi từ Prisma Decimal) thành "xu".
 * `scale` = số chữ số thập phân thực có (sau khi bỏ số 0 cuối).
 * Không làm tròn: 1.005 → scale 3 → kiểm tra sẽ báo TOO_MANY_DECIMALS.
 */
export function parseDecimal(input: number | string): ParsedDecimal {
  let text: string;
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return { ok: false, code: 'INVALID_NUMBER' };
    // String(number) cho biểu diễn ngắn nhất khôi phục đúng số đó; số trong miền hợp lệ
    // (< 1e21, và không quá nhỏ) không dùng dạng mũ. Dạng mũ (1e-7, 1e21) bị loại ở dưới.
    text = String(input);
  } else {
    text = input.trim();
  }
  const m = DECIMAL_RE.exec(text);
  if (!m) {
    // Dạng mũ hợp lệ về số nhưng nằm ngoài miền (quá lớn/quá nhỏ) hoặc chuỗi rác.
    if (typeof input === 'number' && /e/i.test(text)) {
      return Math.abs(input) >= 1 ? { ok: false, code: 'OUT_OF_RANGE' } : { ok: true, cents: 0n, scale: 99 };
    }
    return { ok: false, code: 'INVALID_NUMBER' };
  }
  const negative = m[1] === '-';
  const intPart = m[2] ?? '0';
  const frac = (m[3] ?? '').replace(/0+$/, '');
  const scale = frac.length;
  if (intPart.replace(/^0+/, '').length > 13) return { ok: false, code: 'OUT_OF_RANGE' };
  const cents = BigInt(intPart) * 100n + BigInt((frac.slice(0, 2) || '0').padEnd(2, '0'));
  const signed = negative ? -cents : cents;
  // "-0" → 0
  return { ok: true, cents: signed === 0n ? 0n : signed, scale };
}

/** Chuỗi thập phân chuẩn từ xu (vd 12345n → "123.45", 100n → "1"). Dùng để ghi Decimal không qua float. */
export function centsToDecimalString(cents: bigint): string {
  const neg = cents < 0n;
  const abs = neg ? -cents : cents;
  const int = abs / 100n;
  const frac = abs % 100n;
  const body = frac === 0n ? int.toString() : `${int}.${frac.toString().padStart(2, '0').replace(/0$/, '')}`;
  return neg ? `-${body}` : body;
}

export function centsToNumber(cents: bigint): number {
  return Number(centsToDecimalString(cents));
}

// ---------------- Kiểm tra ----------------

function label(ind: ValidationIndicator | undefined, fallbackId: string): string {
  return ind?.code ? `Chỉ tiêu ${ind.code}` : `Chỉ tiêu ${fallbackId}`;
}

/** Kiểm tra kiểu/khoảng giá trị của 1 số. Trả mã lỗi hoặc null. */
export function checkValueType(valueType: ValueType, parsed: ParsedDecimal): ReportIssueCode | null {
  if (!parsed.ok) return parsed.code;
  if (parsed.cents < 0n || parsed.cents > MAX_REPORT_VALUE_CENTS) return 'OUT_OF_RANGE';
  if (valueType === 'INTEGER' && parsed.scale > 0) return 'NOT_INTEGER';
  if (valueType === 'DECIMAL' && parsed.scale > 2) return 'TOO_MANY_DECIMALS';
  return null;
}

const TYPE_MESSAGES: Record<string, string> = {
  INVALID_NUMBER: 'giá trị không phải là số hợp lệ.',
  OUT_OF_RANGE: 'giá trị phải từ 0 đến 999.999.999.999,99.',
  NOT_INTEGER: 'giá trị phải là số nguyên.',
  TOO_MANY_DECIMALS: 'giá trị chỉ được có tối đa 2 chữ số thập phân.',
};

export type ValidationOutcome = {
  issues: ReportIssue[];
  /** Giá trị đã chuẩn hóa (xu) theo indicatorId — chỉ chứa các giá trị hợp lệ, null = để trống. */
  normalized: Map<string, bigint | null>;
};

/**
 * Kiểm tra danh sách giá trị của một báo cáo.
 * - SAVE: chỉ tiêu thuộc kỳ, không trùng, kiểu & khoảng giá trị.
 * - SUBMIT: thêm bắt buộc nhập và quy tắc cha–con.
 * Chỉ tiêu trong kỳ nhưng không có trong `values` được coi là để trống.
 */
export function validateReportValues(
  indicators: readonly ValidationIndicator[],
  values: readonly ValueInput[],
  mode: ValidationMode,
): ValidationOutcome {
  const issues: ReportIssue[] = [];
  const byId = new Map(indicators.map((i) => [i.indicatorId, i]));
  const normalized = new Map<string, bigint | null>();
  const seen = new Set<string>();

  for (const v of values) {
    const ind = byId.get(v.indicatorId);
    if (!ind) {
      issues.push({ indicatorId: v.indicatorId, code: 'UNKNOWN_INDICATOR', message: 'Chỉ tiêu không thuộc biểu mẫu của kỳ báo cáo.' });
      continue;
    }
    if (seen.has(v.indicatorId)) {
      issues.push({ indicatorId: v.indicatorId, code: 'DUPLICATE_INDICATOR', message: `${label(ind, v.indicatorId)}: bị nhập trùng.` });
      continue;
    }
    seen.add(v.indicatorId);
    if (v.value === null || v.value === undefined || (typeof v.value === 'string' && v.value.trim() === '')) {
      normalized.set(v.indicatorId, null);
      continue;
    }
    const parsed = parseDecimal(v.value);
    const code = checkValueType(ind.valueType, parsed);
    if (code) {
      issues.push({ indicatorId: v.indicatorId, code, message: `${label(ind, v.indicatorId)}: ${TYPE_MESSAGES[code]}` });
      continue;
    }
    normalized.set(v.indicatorId, (parsed as { cents: bigint }).cents);
  }

  if (mode === 'SAVE') return { issues, normalized };

  // ---- SUBMIT: bắt buộc nhập ----
  const typeErrorIds = new Set(issues.map((i) => i.indicatorId));
  for (const ind of indicators) {
    if (!ind.isRequired || typeErrorIds.has(ind.indicatorId)) continue;
    if ((normalized.get(ind.indicatorId) ?? null) === null) {
      issues.push({ indicatorId: ind.indicatorId, code: 'REQUIRED', message: `${label(ind, ind.indicatorId)}: bắt buộc nhập (0 là hợp lệ).` });
    }
  }

  // ---- SUBMIT: quy tắc cha–con (chỉ xét con có trong kỳ) ----
  const childrenInPeriod = new Map<string, ValidationIndicator[]>();
  for (const ind of indicators) {
    if (ind.parentId && byId.has(ind.parentId)) {
      const list = childrenInPeriod.get(ind.parentId) ?? [];
      list.push(ind);
      childrenInPeriod.set(ind.parentId, list);
    }
  }

  for (const parent of indicators) {
    if (parent.childRule === 'NONE') continue;
    const children = childrenInPeriod.get(parent.indicatorId);
    if (!children || children.length === 0) continue;
    const pv = normalized.get(parent.indicatorId);
    if (pv === undefined || pv === null) continue; // cha chưa có giá trị → không xét

    const filled: Array<{ ind: ValidationIndicator; cents: bigint }> = [];
    for (const c of children) {
      const cv = normalized.get(c.indicatorId);
      if (cv !== undefined && cv !== null) filled.push({ ind: c, cents: cv });
    }
    if (filled.length === 0) continue;

    if (parent.childRule === 'EACH_LE_PARENT') {
      for (const f of filled) {
        if (f.cents > pv) {
          issues.push({
            indicatorId: f.ind.indicatorId,
            code: 'CHILD_GT_PARENT',
            message: `${label(f.ind, f.ind.indicatorId)}: không được lớn hơn chỉ tiêu cha${parent.code ? ` ${parent.code}` : ''}.`,
          });
        }
      }
      continue;
    }

    const sum = filled.reduce((acc, f) => acc + f.cents, 0n);
    let rule: ChildRule = parent.childRule;
    if (rule === 'SUM_EQ_PARENT') {
      // Mục 6.4: nới thành SUM_LE_PARENT nếu kỳ không chứa đủ mọi con đang hoạt động,
      // hoặc có con trong kỳ chưa nhập giá trị (khi đó tổng từng phần chỉ có thể ≤ cha).
      const inPeriodIds = new Set(children.map((c) => c.indicatorId));
      const missingActive = (parent.activeChildIds ?? []).some((id) => !inPeriodIds.has(id));
      if (missingActive || filled.length < children.length) rule = 'SUM_LE_PARENT';
    }
    if (rule === 'SUM_LE_PARENT' && sum > pv) {
      issues.push({
        indicatorId: parent.indicatorId,
        code: 'CHILDREN_SUM_GT_PARENT',
        message: `${label(parent, parent.indicatorId)}: tổng các chỉ tiêu con (${centsToDecimalString(sum)}) lớn hơn chỉ tiêu cha (${centsToDecimalString(pv)}).`,
      });
    } else if (rule === 'SUM_EQ_PARENT' && sum !== pv) {
      issues.push({
        indicatorId: parent.indicatorId,
        code: 'CHILDREN_SUM_NE_PARENT',
        message: `${label(parent, parent.indicatorId)}: tổng các chỉ tiêu con (${centsToDecimalString(sum)}) phải bằng chỉ tiêu cha (${centsToDecimalString(pv)}).`,
      });
    }
  }

  return { issues, normalized };
}
