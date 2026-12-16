/** Định dạng hiển thị & nhập số liệu (vi-VN). */
import type {
  AggregationInclude,
  AggregationMethod,
  ChildRule,
  PeriodStatus,
  PeriodType,
  ReportAllowedAction,
  ReportHistoryAction,
  ReportStatus,
  Role,
  ValueType,
} from './api-types';

// ---------- Nhãn tiếng Việt ----------
export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Quản trị hệ thống',
  BNC_OFFICER: 'Chuyên viên tổng hợp',
  BNC_VIEWER: 'Lãnh đạo Ban',
  UNIT_USER: 'Cán bộ đơn vị',
};
export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  DRAFT: 'Đang nhập',
  SUBMITTED: 'Đã gửi',
  RETURNED: 'Bị trả lại',
  APPROVED: 'Đã duyệt',
};
export const PERIOD_STATUS_LABELS: Record<PeriodStatus, string> = {
  DRAFT: 'Chưa mở',
  OPEN: 'Đang mở',
  CLOSED: 'Đã khóa sổ',
};
export const PERIOD_TYPE_LABELS: Record<PeriodType, string> = {
  MONTH: 'Tháng',
  QUARTER: 'Quý',
  HALF_YEAR: '6 tháng',
  NINE_MONTHS: '9 tháng',
  YEAR: 'Năm',
};
export const VALUE_TYPE_LABELS: Record<ValueType, string> = {
  INTEGER: 'Số nguyên',
  DECIMAL: 'Số thập phân',
};
export const AGGREGATION_METHOD_LABELS: Record<AggregationMethod, string> = {
  SUM: 'Cộng tổng',
  AVERAGE: 'Trung bình',
  NONE: 'Không tổng hợp',
};
export const CHILD_RULE_LABELS: Record<ChildRule, string> = {
  NONE: 'Không ràng buộc',
  EACH_LE_PARENT: 'Mỗi chỉ tiêu con ≤ chỉ tiêu cha',
  SUM_LE_PARENT: 'Tổng các chỉ tiêu con ≤ chỉ tiêu cha',
  SUM_EQ_PARENT: 'Tổng các chỉ tiêu con = chỉ tiêu cha',
};
export const AGGREGATION_INCLUDE_LABELS: Record<AggregationInclude, string> = {
  APPROVED: 'Chỉ báo cáo đã duyệt',
  SUBMITTED_AND_APPROVED: 'Báo cáo đã gửi và đã duyệt',
};
export const REPORT_ACTION_LABELS: Record<ReportAllowedAction, string> = {
  SAVE: 'Lưu nháp',
  SUBMIT: 'Gửi báo cáo',
  WITHDRAW: 'Rút báo cáo',
  APPROVE: 'Duyệt',
  RETURN: 'Trả lại',
};
export const REPORT_HISTORY_LABELS: Record<ReportHistoryAction, string> = {
  SUBMIT: 'Gửi báo cáo',
  WITHDRAW: 'Rút báo cáo',
  RETURN: 'Trả lại',
  APPROVE: 'Duyệt',
};

/** Tra nhãn, rơi về chính mã nếu không có (giá trị lạ từ server). */
export function labelOf<K extends string>(labels: Record<K, string>, key: K | string): string {
  return (labels as Record<string, string>)[key] ?? key;
}

// ---------- Số ----------
const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

/** 1234567.5 -> "1.234.567,5"; null/undefined -> "—". */
export function formatNumber(value: number | null | undefined, valueType?: ValueType): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (valueType === 'INTEGER') return numberFormat.format(Math.round(value));
  return numberFormat.format(value);
}

/** Số kèm đơn vị tính: "1.250 người". */
export function formatValueWithUnit(value: number | null | undefined, unitLabel: string, valueType?: ValueType): string {
  const text = formatNumber(value, valueType);
  return text === '—' || !unitLabel ? text : `${text} ${unitLabel}`;
}

/** Số -> chuỗi để đưa vào ô nhập (dấu thập phân ",", không phân cách nghìn). */
export function formatNumberInput(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  return String(value).replace('.', ',');
}

export const MAX_INPUT_VALUE = 999_999_999_999.99;

export type ParsedNumber = { ok: true; value: number | null } | { ok: false; message: string };

/**
 * Đọc số người dùng nhập, rất chặt:
 * - chỉ chữ số và MỘT dấu thập phân "," hoặc "."; không dấu phân cách nghìn, không âm, không ký hiệu khoa học;
 * - INTEGER: không có phần lẻ; DECIMAL: tối đa 2 chữ số lẻ;
 * - tối đa 999999999999.99; ô trống => value: null.
 */
export function parseNumberInput(raw: string, valueType: ValueType): ParsedNumber {
  const text = raw.trim();
  if (text === '') return { ok: true, value: null };
  if (text.startsWith('-')) return { ok: false, message: 'Không được nhập số âm.' };
  const match = /^(\d+)(?:[.,](\d+))?$/.exec(text);
  if (!match) {
    return {
      ok: false,
      message: 'Chỉ nhập chữ số và một dấu thập phân (",") — không dùng dấu phân cách hàng nghìn.',
    };
  }
  const intPart = (match[1] ?? '').replace(/^0+(?=\d)/, '');
  const fracPart = match[2] ?? '';
  if (valueType === 'INTEGER' && fracPart !== '') {
    return { ok: false, message: 'Chỉ tiêu này yêu cầu số nguyên, không có phần thập phân.' };
  }
  if (fracPart.length > 2) return { ok: false, message: 'Tối đa 2 chữ số sau dấu thập phân.' };
  if (intPart.length > 12) return { ok: false, message: 'Giá trị quá lớn (tối đa 999.999.999.999,99).' };
  const value = Number(fracPart ? `${intPart}.${fracPart}` : intPart);
  if (!Number.isFinite(value) || value > MAX_INPUT_VALUE) {
    return { ok: false, message: 'Giá trị quá lớn (tối đa 999.999.999.999,99).' };
  }
  return { ok: true, value };
}

// ---------- Ngày giờ (múi giờ Việt Nam) ----------
const TIME_ZONE = 'Asia/Ho_Chi_Minh';
const dateTimeParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function partsOf(date: Date): Record<string, string> {
  const result: Record<string, string> = {};
  for (const part of dateTimeParts.formatToParts(date)) result[part.type] = part.value;
  return result;
}

/** ISO -> "dd/MM/yyyy HH:mm". null/không hợp lệ -> "—". */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const p = partsOf(date);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

/** ISO hoặc 'YYYY-MM-DD' -> "dd/MM/yyyy". Chuỗi 'YYYY-MM-DD' được đổi nguyên văn (không lệch múi giờ). */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (plain) return `${plain[3]}/${plain[2]}/${plain[1]}`;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const p = partsOf(date);
  return `${p.day}/${p.month}/${p.year}`;
}

export type DueInfo = { overdue: boolean; days: number; text: string };

/** Hạn nộp: còn bao nhiêu ngày / quá hạn bao nhiêu ngày (làm tròn theo ngày). */
export function dueInfo(dueAt: string, now: Date = new Date()): DueInfo {
  const due = new Date(dueAt);
  if (Number.isNaN(due.getTime())) return { overdue: false, days: 0, text: '—' };
  const diffMs = due.getTime() - now.getTime();
  if (diffMs < 0) {
    const days = Math.max(1, Math.ceil(-diffMs / 86_400_000));
    return { overdue: true, days, text: `Quá hạn ${days} ngày` };
  }
  const days = Math.floor(diffMs / 86_400_000);
  return { overdue: false, days, text: days === 0 ? 'Hạn nộp hôm nay' : `Còn ${days} ngày` };
}

// ---------- Bổ sung gói C2-B ----------
const ROMAN = ['I', 'II', 'III', 'IV'];

/** Danh sách lựa chọn chỉ số kỳ theo loại kỳ (khớp src/core/period.ts). */
export function periodIndexOptions(type: PeriodType): Array<{ value: number; label: string }> {
  switch (type) {
    case 'MONTH':
      return Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));
    case 'QUARTER':
      return ROMAN.map((r, i) => ({ value: i + 1, label: `Quý ${r}` }));
    case 'HALF_YEAR':
      return [
        { value: 1, label: '6 tháng đầu năm' },
        { value: 2, label: '6 tháng cuối năm' },
      ];
    case 'NINE_MONTHS':
      return [{ value: 1, label: '9 tháng' }];
    default:
      return [{ value: 1, label: 'Cả năm' }];
  }
}

/** Số có dấu: +12,5 / −3 / 0. null -> "—". */
export function formatSigned(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const text = numberFormat.format(Math.abs(value));
  if (value > 0) return `+${text}`;
  if (value < 0) return `−${text}`;
  return text;
}

/** Phần trăm có dấu, 1 số lẻ. null -> "—". */
export function formatPercentSigned(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const text = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(Math.abs(value));
  if (value > 0) return `+${text}%`;
  if (value < 0) return `−${text}%`;
  return `${text}%`;
}

/** Chênh lệch tuyệt đối và % so với `base`. Thiếu số hoặc base = 0 -> null ở phần không tính được. */
export function computeDelta(current: number | null, base: number | null): { abs: number | null; pct: number | null } {
  if (current === null || base === null) return { abs: null, pct: null };
  const abs = Math.round((current - base) * 100) / 100;
  return { abs, pct: base === 0 ? null : (abs / base) * 100 };
}

const VN_OFFSET = '+07:00';

/** ISO -> giá trị cho <input type="datetime-local"> (giờ Việt Nam). */
export function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const p = partsOf(date);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Giá trị datetime-local (giờ Việt Nam) -> ISO UTC. Không hợp lệ -> null. */
export function fromDateTimeLocal(local: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const date = new Date(`${local}:00${VN_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
