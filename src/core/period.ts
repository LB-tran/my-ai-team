/** Quy tắc kỳ báo cáo — ARCHITECTURE.md mục 6.2, 6.5. Thuần. */
import type { PeriodType } from './domain';

export const PERIOD_YEAR_MIN = 2000;
export const PERIOD_YEAR_MAX = 2100;

export const PERIOD_INDEX_MAX: Readonly<Record<PeriodType, number>> = {
  MONTH: 12,
  QUARTER: 4,
  HALF_YEAR: 2,
  NINE_MONTHS: 1,
  YEAR: 1,
};

export type PeriodKey = { year: number; index: number };

export function isValidPeriodYear(year: number): boolean {
  return Number.isInteger(year) && year >= PERIOD_YEAR_MIN && year <= PERIOD_YEAR_MAX;
}

export function isValidPeriodIndex(type: PeriodType, index: number): boolean {
  const max = PERIOD_INDEX_MAX[type];
  return max !== undefined && Number.isInteger(index) && index >= 1 && index <= max;
}

/** Thông báo lỗi tiếng Việt cho `index` sai, hoặc null nếu hợp lệ. */
export function periodIndexError(type: PeriodType, index: number): string | null {
  if (isValidPeriodIndex(type, index)) return null;
  const max = PERIOD_INDEX_MAX[type];
  return max === 1 ? 'Loại kỳ này chỉ có chỉ số 1.' : `Chỉ số kỳ phải từ 1 đến ${max}.`;
}

const ROMAN = ['I', 'II', 'III', 'IV'] as const;

/** Tên kỳ theo mục 6.2. Ném RangeError nếu index không hợp lệ. */
export function periodName(type: PeriodType, year: number, index: number): string {
  if (!isValidPeriodIndex(type, index)) throw new RangeError('Chỉ số kỳ không hợp lệ');
  switch (type) {
    case 'MONTH':
      return `Tháng ${index}/${year}`;
    case 'QUARTER':
      return `Quý ${ROMAN[index - 1]}/${year}`;
    case 'HALF_YEAR':
      return index === 1 ? `6 tháng đầu năm ${year}` : `6 tháng cuối năm ${year}`;
    case 'NINE_MONTHS':
      return `9 tháng năm ${year}`;
    case 'YEAR':
      return `Năm ${year}`;
  }
}

function keyOrNull(year: number, index: number): PeriodKey | null {
  return isValidPeriodYear(year) ? { year, index } : null;
}

/**
 * Kỳ liền trước cùng loại: tháng 1 → tháng 12 năm trước, quý I → quý IV năm trước,
 * 6 tháng đầu → 6 tháng cuối năm trước; 9 tháng và năm → năm trước.
 * Trả null nếu vượt khỏi miền năm hợp lệ.
 */
export function previousPeriodKey(type: PeriodType, year: number, index: number): PeriodKey | null {
  const max = PERIOD_INDEX_MAX[type];
  if (index > 1) return keyOrNull(year, index - 1);
  return keyOrNull(year - 1, max);
}

/** Cùng kỳ năm trước. */
export function samePeriodLastYearKey(_type: PeriodType, year: number, index: number): PeriodKey | null {
  return keyOrNull(year - 1, index);
}

/** So sánh hai kỳ cùng loại theo thời gian (âm nếu a trước b). */
export function comparePeriodKey(a: PeriodKey, b: PeriodKey): number {
  return a.year !== b.year ? a.year - b.year : a.index - b.index;
}
