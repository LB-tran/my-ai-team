/**
 * Unit — src/core/period.ts (ARCHITECTURE.md mục 6.2, 6.5): tên kỳ, kỳ liền trước, cùng kỳ năm trước.
 */
import { describe, expect, it } from 'vitest';
import {
  PERIOD_INDEX_MAX,
  comparePeriodKey,
  isValidPeriodIndex,
  isValidPeriodYear,
  periodIndexError,
  periodName,
  previousPeriodKey,
  samePeriodLastYearKey,
} from '@/core/period';
import { PERIOD_TYPES, normalizePage } from '@/core/domain';
import type { PeriodType } from '@/core/domain';

describe('periodName — tên kỳ sinh tự động (mục 6.2)', () => {
  it.each([
    ['MONTH', 2026, 11, 'Tháng 11/2026'],
    ['MONTH', 2026, 1, 'Tháng 1/2026'],
    ['MONTH', 2026, 12, 'Tháng 12/2026'],
    ['QUARTER', 2026, 1, 'Quý I/2026'],
    ['QUARTER', 2026, 2, 'Quý II/2026'],
    ['QUARTER', 2026, 3, 'Quý III/2026'],
    ['QUARTER', 2026, 4, 'Quý IV/2026'],
    ['HALF_YEAR', 2026, 1, '6 tháng đầu năm 2026'],
    ['HALF_YEAR', 2026, 2, '6 tháng cuối năm 2026'],
    ['NINE_MONTHS', 2026, 1, '9 tháng năm 2026'],
    ['YEAR', 2026, 1, 'Năm 2026'],
  ] as Array<[PeriodType, number, number, string]>)('%s %i/%i → "%s"', (type, year, index, expected) => {
    expect(periodName(type, year, index)).toBe(expected);
  });

  it.each([
    ['MONTH', 0],
    ['MONTH', 13],
    ['QUARTER', 5],
    ['HALF_YEAR', 3],
    ['NINE_MONTHS', 2],
    ['YEAR', 2],
    ['MONTH', 1.5],
    ['MONTH', -1],
    ['MONTH', Number.NaN],
  ] as Array<[PeriodType, number]>)('%s index %d không hợp lệ → ném RangeError', (type, index) => {
    expect(() => periodName(type, 2026, index)).toThrow(RangeError);
  });
});

describe('chỉ số kỳ hợp lệ theo loại kỳ', () => {
  it('giới hạn đúng: MONTH 1..12, QUARTER 1..4, HALF_YEAR 1..2, NINE_MONTHS 1, YEAR 1', () => {
    expect(PERIOD_INDEX_MAX).toEqual({ MONTH: 12, QUARTER: 4, HALF_YEAR: 2, NINE_MONTHS: 1, YEAR: 1 });
    for (const type of PERIOD_TYPES) {
      const max = PERIOD_INDEX_MAX[type];
      expect(isValidPeriodIndex(type, 0)).toBe(false);
      expect(isValidPeriodIndex(type, 1)).toBe(true);
      expect(isValidPeriodIndex(type, max)).toBe(true);
      expect(isValidPeriodIndex(type, max + 1)).toBe(false);
      expect(periodIndexError(type, max)).toBeNull();
      expect(periodIndexError(type, max + 1)).toEqual(expect.any(String));
    }
  });

  it('năm hợp lệ 2000..2100', () => {
    expect(isValidPeriodYear(1999)).toBe(false);
    expect(isValidPeriodYear(2000)).toBe(true);
    expect(isValidPeriodYear(2100)).toBe(true);
    expect(isValidPeriodYear(2101)).toBe(false);
    expect(isValidPeriodYear(2026.5)).toBe(false);
  });
});

describe('previousPeriodKey — kỳ liền trước (mục 6.5)', () => {
  it.each([
    ['MONTH', 2026, 5, { year: 2026, index: 4 }],
    ['MONTH', 2026, 1, { year: 2025, index: 12 }],
    ['MONTH', 2026, 12, { year: 2026, index: 11 }],
    ['QUARTER', 2026, 3, { year: 2026, index: 2 }],
    ['QUARTER', 2026, 1, { year: 2025, index: 4 }],
    ['HALF_YEAR', 2026, 2, { year: 2026, index: 1 }],
    ['HALF_YEAR', 2026, 1, { year: 2025, index: 2 }],
    ['NINE_MONTHS', 2026, 1, { year: 2025, index: 1 }],
    ['YEAR', 2026, 1, { year: 2025, index: 1 }],
  ] as Array<[PeriodType, number, number, { year: number; index: number }]>)('%s %i/%i', (type, year, index, expected) => {
    expect(previousPeriodKey(type, year, index)).toEqual(expected);
  });

  it('vượt khỏi miền năm hợp lệ → null', () => {
    expect(previousPeriodKey('MONTH', 2000, 1)).toBeNull();
    expect(previousPeriodKey('YEAR', 2000, 1)).toBeNull();
    expect(previousPeriodKey('MONTH', 2000, 2)).toEqual({ year: 2000, index: 1 });
  });
});

describe('samePeriodLastYearKey — cùng kỳ năm trước', () => {
  it.each([
    ['MONTH', 2026, 7, { year: 2025, index: 7 }],
    ['QUARTER', 2026, 4, { year: 2025, index: 4 }],
    ['HALF_YEAR', 2026, 2, { year: 2025, index: 2 }],
    ['NINE_MONTHS', 2026, 1, { year: 2025, index: 1 }],
    ['YEAR', 2026, 1, { year: 2025, index: 1 }],
  ] as Array<[PeriodType, number, number, { year: number; index: number }]>)('%s %i/%i', (type, year, index, expected) => {
    expect(samePeriodLastYearKey(type, year, index)).toEqual(expected);
  });

  it('năm 2000 → null', () => {
    expect(samePeriodLastYearKey('MONTH', 2000, 3)).toBeNull();
  });
});

describe('comparePeriodKey', () => {
  it('sắp theo năm rồi chỉ số', () => {
    expect(comparePeriodKey({ year: 2025, index: 12 }, { year: 2026, index: 1 })).toBeLessThan(0);
    expect(comparePeriodKey({ year: 2026, index: 3 }, { year: 2026, index: 2 })).toBeGreaterThan(0);
    expect(comparePeriodKey({ year: 2026, index: 3 }, { year: 2026, index: 3 })).toBe(0);
  });
});

describe('normalizePage — phân trang (mục 7.1)', () => {
  it('mặc định page 1, pageSize 20', () => {
    expect(normalizePage()).toEqual({ page: 1, pageSize: 20, skip: 0, take: 20 });
  });
  it('page/pageSize không hợp lệ được đưa về miền an toàn (1..100)', () => {
    expect(normalizePage({ page: -5, pageSize: 100000 })).toEqual({ page: 1, pageSize: 100, skip: 0, take: 100 });
    expect(normalizePage({ page: 0, pageSize: 0 })).toEqual({ page: 1, pageSize: 1, skip: 0, take: 1 });
    expect(normalizePage({ page: 1.5, pageSize: -3 })).toEqual({ page: 1, pageSize: 1, skip: 0, take: 1 });
    expect(normalizePage({ page: Number.NaN, pageSize: Number.POSITIVE_INFINITY })).toEqual({ page: 1, pageSize: 20, skip: 0, take: 20 });
  });
  it('skip tính đúng', () => {
    expect(normalizePage({ page: 3, pageSize: 25 })).toEqual({ page: 3, pageSize: 25, skip: 50, take: 25 });
  });
});
