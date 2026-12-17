/**
 * Unit — src/core/report-validation.ts: kiểm tra số liệu báo cáo (ARCHITECTURE.md mục 6.4, quy ước số liệu mục 5).
 */
import { describe, expect, it } from 'vitest';
import {
  centsToDecimalString,
  centsToNumber,
  checkValueType,
  parseDecimal,
  validateReportValues,
} from '@/core/report-validation';
import type { ValidationIndicator, ValueInput } from '@/core/report-validation';
import { MAX_REPORT_VALUE, MAX_REPORT_VALUE_CENTS } from '@/core/domain';
import type { ChildRule, ValueType } from '@/core/domain';

function ind(id: string, over: Partial<ValidationIndicator> = {}): ValidationIndicator {
  return { indicatorId: id, code: id.toUpperCase(), parentId: null, valueType: 'INTEGER', childRule: 'NONE', isRequired: false, ...over };
}
const v = (indicatorId: string, value: ValueInput['value']): ValueInput => ({ indicatorId, value });
const codes = (issues: Array<{ indicatorId: string; code: string }>) => issues.map((i) => `${i.indicatorId}:${i.code}`).sort();

describe('parseDecimal — số thập phân chính xác (không qua float)', () => {
  it.each([
    [0, 0n, 0],
    [1, 100n, 0],
    [12.5, 1250n, 1],
    [12.34, 1234n, 2],
    [0.01, 1n, 2],
    [0.1, 10n, 1],
    [999999999999.99, 99999999999999n, 2],
    ['12.50', 1250n, 1],
    ['0012', 1200n, 0],
    [' 7.25 ', 725n, 2],
    ['1.10', 110n, 1],
  ] as Array<[number | string, bigint, number]>)('%s → %s xu, %i số lẻ', (input, cents, scale) => {
    expect(parseDecimal(input)).toEqual({ ok: true, cents, scale });
  });

  it('-0 được coi là 0', () => {
    expect(parseDecimal(-0)).toEqual({ ok: true, cents: 0n, scale: 0 });
    expect(parseDecimal('-0.00')).toEqual({ ok: true, cents: 0n, scale: 0 });
  });

  it('số âm giữ dấu (để bước kiểm tra khoảng giá trị loại bỏ)', () => {
    expect(parseDecimal(-1.5)).toEqual({ ok: true, cents: -150n, scale: 1 });
  });

  it('không làm tròn: 1.005 báo 3 chữ số lẻ', () => {
    expect(parseDecimal(1.005)).toMatchObject({ ok: true, scale: 3 });
  });

  it('0.1 + 0.2 (float) KHÔNG được ngầm làm tròn thành 0.3', () => {
    const p = parseDecimal(0.1 + 0.2);
    expect(p.ok).toBe(true);
    expect((p as { scale: number }).scale).toBeGreaterThan(2);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])('%s → INVALID_NUMBER', (n) => {
    expect(parseDecimal(n)).toEqual({ ok: false, code: 'INVALID_NUMBER' });
  });

  it.each(['abc', '', '1e3', '1,5', '0x10', '1.2.3', '--1', '１２'])('chuỗi rác "%s" → INVALID_NUMBER', (s) => {
    expect(parseDecimal(s)).toEqual({ ok: false, code: 'INVALID_NUMBER' });
  });

  it('số quá lớn → OUT_OF_RANGE', () => {
    expect(parseDecimal(1e21)).toEqual({ ok: false, code: 'OUT_OF_RANGE' });
    expect(parseDecimal(Number.MAX_VALUE)).toEqual({ ok: false, code: 'OUT_OF_RANGE' });
    expect(parseDecimal('99999999999999')).toEqual({ ok: false, code: 'OUT_OF_RANGE' });
  });

  it('số rất nhỏ dạng mũ (1e-7) không được coi là số hợp lệ 2 chữ số lẻ', () => {
    const p = parseDecimal(1e-7);
    expect(p.ok).toBe(true);
    expect(checkValueType('DECIMAL', p)).toBe('TOO_MANY_DECIMALS');
    expect(checkValueType('INTEGER', p)).toBe('NOT_INTEGER');
  });
});

describe('centsToDecimalString / centsToNumber', () => {
  it.each([
    [0n, '0'],
    [100n, '1'],
    [150n, '1.5'],
    [105n, '1.05'],
    [5n, '0.05'],
    [50n, '0.5'],
    [12345n, '123.45'],
    [-150n, '-1.5'],
    [99999999999999n, '999999999999.99'],
  ] as Array<[bigint, string]>)('%s xu → "%s"', (cents, text) => {
    expect(centsToDecimalString(cents)).toBe(text);
    expect(centsToNumber(cents)).toBe(Number(text));
  });

  it('hằng giới hạn khớp nhau', () => {
    expect(MAX_REPORT_VALUE).toBe(999_999_999_999.99);
    expect(centsToNumber(MAX_REPORT_VALUE_CENTS)).toBe(MAX_REPORT_VALUE);
  });
});

describe('checkValueType — kiểu & khoảng giá trị (0 ≤ v ≤ 999 999 999 999,99)', () => {
  it.each([
    ['INTEGER', 0, null],
    ['INTEGER', 15, null],
    ['INTEGER', 15.0, null],
    ['INTEGER', 1.5, 'NOT_INTEGER'],
    ['INTEGER', 0.01, 'NOT_INTEGER'],
    ['DECIMAL', 1.5, null],
    ['DECIMAL', 1.25, null],
    ['DECIMAL', 1.255, 'TOO_MANY_DECIMALS'],
    ['DECIMAL', 0.001, 'TOO_MANY_DECIMALS'],
    ['DECIMAL', 0.1 + 0.2, 'TOO_MANY_DECIMALS'],
    ['INTEGER', -1, 'OUT_OF_RANGE'],
    ['DECIMAL', -0.01, 'OUT_OF_RANGE'],
    ['DECIMAL', 999999999999.99, null],
    ['INTEGER', 999999999999, null],
    ['INTEGER', 1000000000000, 'OUT_OF_RANGE'],
    ['DECIMAL', 1000000000000, 'OUT_OF_RANGE'],
    ['DECIMAL', 1e15, 'OUT_OF_RANGE'],
    ['DECIMAL', 1e300, 'OUT_OF_RANGE'],
    ['DECIMAL', Number.NaN, 'INVALID_NUMBER'],
    ['DECIMAL', Number.POSITIVE_INFINITY, 'INVALID_NUMBER'],
  ] as Array<[ValueType, number, string | null]>)('%s %s → %s', (type, value, expected) => {
    expect(checkValueType(type, parseDecimal(value))).toBe(expected);
  });
});

describe('validateReportValues — chế độ SAVE (chỉ kiểu/khoảng giá trị, thuộc kỳ, không trùng)', () => {
  const indicators = [ind('a', { isRequired: true }), ind('b', { valueType: 'DECIMAL' })];

  it('không bắt buộc nhập khi lưu nháp', () => {
    const { issues, normalized } = validateReportValues(indicators, [], 'SAVE');
    expect(issues).toEqual([]);
    expect(normalized.size).toBe(0);
  });

  it('chuẩn hóa giá trị hợp lệ sang xu; null/undefined/chuỗi rỗng = để trống', () => {
    const { issues, normalized } = validateReportValues(indicators, [v('a', 3), v('b', 1.25)], 'SAVE');
    expect(issues).toEqual([]);
    expect(normalized.get('a')).toBe(300n);
    expect(normalized.get('b')).toBe(125n);
    const blank = validateReportValues(indicators, [v('a', null), v('b', '  ')], 'SAVE');
    expect(blank.issues).toEqual([]);
    expect(blank.normalized.get('a')).toBeNull();
    expect(blank.normalized.get('b')).toBeNull();
  });

  it('chỉ tiêu không thuộc kỳ → UNKNOWN_INDICATOR (quy tắc 1)', () => {
    const { issues } = validateReportValues(indicators, [v('zzz', 1)], 'SAVE');
    expect(codes(issues)).toEqual(['zzz:UNKNOWN_INDICATOR']);
  });

  it('chỉ tiêu trùng → DUPLICATE_INDICATOR', () => {
    const { issues } = validateReportValues(indicators, [v('a', 1), v('a', 2)], 'SAVE');
    expect(codes(issues)).toEqual(['a:DUPLICATE_INDICATOR']);
  });

  it('sai kiểu / ngoài khoảng vẫn bị bắt khi lưu nháp (quy tắc 3)', () => {
    const { issues } = validateReportValues(indicators, [v('a', 1.5), v('b', -1)], 'SAVE');
    expect(codes(issues)).toEqual(['a:NOT_INTEGER', 'b:OUT_OF_RANGE']);
  });

  it('quy tắc cha–con KHÔNG áp dụng khi lưu nháp', () => {
    const tree = [ind('p', { childRule: 'SUM_EQ_PARENT' }), ind('c1', { parentId: 'p' }), ind('c2', { parentId: 'p' })];
    const { issues } = validateReportValues(tree, [v('p', 1), v('c1', 50), v('c2', 60)], 'SAVE');
    expect(issues).toEqual([]);
  });

  it('mỗi lỗi có đủ indicatorId, code, message tiếng Việt', () => {
    const { issues } = validateReportValues(indicators, [v('a', 1.5)], 'SAVE');
    expect(issues).toHaveLength(1);
    expect(issues[0]).toEqual({ indicatorId: 'a', code: 'NOT_INTEGER', message: expect.stringContaining('số nguyên') });
  });
});

describe('validateReportValues — chế độ SUBMIT: bắt buộc nhập (quy tắc 2)', () => {
  const indicators = [ind('req', { isRequired: true }), ind('opt')];

  it('thiếu chỉ tiêu bắt buộc → REQUIRED', () => {
    expect(codes(validateReportValues(indicators, [], 'SUBMIT').issues)).toEqual(['req:REQUIRED']);
    expect(codes(validateReportValues(indicators, [v('req', null)], 'SUBMIT').issues)).toEqual(['req:REQUIRED']);
    expect(codes(validateReportValues(indicators, [v('opt', 5)], 'SUBMIT').issues)).toEqual(['req:REQUIRED']);
  });

  it('giá trị 0 là hợp lệ cho chỉ tiêu bắt buộc', () => {
    expect(validateReportValues(indicators, [v('req', 0)], 'SUBMIT').issues).toEqual([]);
    expect(validateReportValues(indicators, [v('req', '0.00')], 'SUBMIT').issues).toEqual([]);
  });

  it('chỉ tiêu không bắt buộc được để trống', () => {
    expect(validateReportValues(indicators, [v('req', 3), v('opt', null)], 'SUBMIT').issues).toEqual([]);
  });

  it('chỉ tiêu bắt buộc sai kiểu chỉ báo lỗi kiểu, không báo thêm REQUIRED', () => {
    expect(codes(validateReportValues(indicators, [v('req', 2.5)], 'SUBMIT').issues)).toEqual(['req:NOT_INTEGER']);
  });
});

describe('validateReportValues — quy tắc cha–con (quy tắc 4)', () => {
  const family = (rule: ChildRule, over: Partial<ValidationIndicator> = {}, valueType: ValueType = 'INTEGER') => [
    ind('p', { childRule: rule, valueType, ...over }),
    ind('c1', { parentId: 'p', valueType }),
    ind('c2', { parentId: 'p', valueType }),
  ];
  const run = (indicators: ValidationIndicator[], values: ValueInput[]) => codes(validateReportValues(indicators, values, 'SUBMIT').issues);

  describe('EACH_LE_PARENT — mỗi con ≤ cha', () => {
    it('con bằng cha: hợp lệ', () => expect(run(family('EACH_LE_PARENT'), [v('p', 10), v('c1', 10), v('c2', 10)])).toEqual([]));
    it('tổng con > cha nhưng từng con ≤ cha: hợp lệ', () => expect(run(family('EACH_LE_PARENT'), [v('p', 10), v('c1', 9), v('c2', 9)])).toEqual([]));
    it('một con > cha: lỗi gắn vào đúng chỉ tiêu con', () => expect(run(family('EACH_LE_PARENT'), [v('p', 10), v('c1', 11), v('c2', 3)])).toEqual(['c1:CHILD_GT_PARENT']));
    it('cả hai con > cha: 2 lỗi', () => expect(run(family('EACH_LE_PARENT'), [v('p', 1), v('c1', 2), v('c2', 3)])).toEqual(['c1:CHILD_GT_PARENT', 'c2:CHILD_GT_PARENT']));
  });

  describe('SUM_LE_PARENT — tổng con ≤ cha', () => {
    it('tổng < cha: hợp lệ', () => expect(run(family('SUM_LE_PARENT'), [v('p', 10), v('c1', 4), v('c2', 5)])).toEqual([]));
    it('tổng = cha: hợp lệ', () => expect(run(family('SUM_LE_PARENT'), [v('p', 10), v('c1', 4), v('c2', 6)])).toEqual([]));
    it('tổng > cha: lỗi gắn vào chỉ tiêu cha', () => expect(run(family('SUM_LE_PARENT'), [v('p', 10), v('c1', 6), v('c2', 5)])).toEqual(['p:CHILDREN_SUM_GT_PARENT']));
  });

  describe('SUM_EQ_PARENT — tổng con = cha', () => {
    const full = { activeChildIds: ['c1', 'c2'] };
    it('tổng = cha: hợp lệ', () => expect(run(family('SUM_EQ_PARENT', full), [v('p', 10), v('c1', 4), v('c2', 6)])).toEqual([]));
    it('tổng < cha: lỗi', () => expect(run(family('SUM_EQ_PARENT', full), [v('p', 10), v('c1', 4), v('c2', 5)])).toEqual(['p:CHILDREN_SUM_NE_PARENT']));
    it('tổng > cha: lỗi', () => expect(run(family('SUM_EQ_PARENT', full), [v('p', 10), v('c1', 6), v('c2', 5)])).toEqual(['p:CHILDREN_SUM_NE_PARENT']));
    it('cha = 0 và các con = 0: hợp lệ', () => expect(run(family('SUM_EQ_PARENT', full), [v('p', 0), v('c1', 0), v('c2', 0)])).toEqual([]));

    it('ĐỘ CHÍNH XÁC: 0.1 + 0.2 = 0.3 không báo lỗi sai (tính bằng số nguyên xu)', () => {
      expect(0.1 + 0.2).not.toBe(0.3); // tiền đề: phép cộng float sai
      expect(run(family('SUM_EQ_PARENT', full, 'DECIMAL'), [v('p', 0.3), v('c1', 0.1), v('c2', 0.2)])).toEqual([]);
    });
    it('ĐỘ CHÍNH XÁC: 0.7 + 0.1 = 0.8; 1.1 + 2.2 = 3.3; số lớn 123456789012.34 + 0.65', () => {
      expect(run(family('SUM_EQ_PARENT', full, 'DECIMAL'), [v('p', 0.8), v('c1', 0.7), v('c2', 0.1)])).toEqual([]);
      expect(run(family('SUM_EQ_PARENT', full, 'DECIMAL'), [v('p', 3.3), v('c1', 1.1), v('c2', 2.2)])).toEqual([]);
      expect(run(family('SUM_EQ_PARENT', full, 'DECIMAL'), [v('p', 123456789012.99), v('c1', 123456789012.34), v('c2', 0.65)])).toEqual([]);
    });
    it('ĐỘ CHÍNH XÁC: lệch đúng 0.01 vẫn bị phát hiện', () => {
      expect(run(family('SUM_EQ_PARENT', full, 'DECIMAL'), [v('p', 0.31), v('c1', 0.1), v('c2', 0.2)])).toEqual(['p:CHILDREN_SUM_NE_PARENT']);
    });
    it('giá trị dạng chuỗi Decimal từ CSDL cho kết quả giống số', () => {
      expect(run(family('SUM_EQ_PARENT', full, 'DECIMAL'), [v('p', '0.30'), v('c1', '0.10'), v('c2', '0.20')])).toEqual([]);
    });
  });

  describe('nới SUM_EQ_PARENT → SUM_LE_PARENT', () => {
    it('kỳ KHÔNG chứa đủ mọi con đang hoạt động: tổng < cha được chấp nhận', () => {
      const indicators = family('SUM_EQ_PARENT', { activeChildIds: ['c1', 'c2', 'c3-ngoai-ky'] });
      expect(run(indicators, [v('p', 10), v('c1', 4), v('c2', 5)])).toEqual([]);
    });
    it('kỳ không chứa đủ con: tổng > cha vẫn là lỗi (SUM_LE)', () => {
      const indicators = family('SUM_EQ_PARENT', { activeChildIds: ['c1', 'c2', 'c3-ngoai-ky'] });
      expect(run(indicators, [v('p', 10), v('c1', 6), v('c2', 5)])).toEqual(['p:CHILDREN_SUM_GT_PARENT']);
    });
    it('có con chưa nhập giá trị: tổng < cha được chấp nhận', () => {
      const indicators = family('SUM_EQ_PARENT', { activeChildIds: ['c1', 'c2'] });
      expect(run(indicators, [v('p', 10), v('c1', 4), v('c2', null)])).toEqual([]);
      expect(run(indicators, [v('p', 10), v('c1', 4)])).toEqual([]);
    });
    it('có con chưa nhập giá trị: tổng phần đã nhập > cha vẫn là lỗi', () => {
      const indicators = family('SUM_EQ_PARENT', { activeChildIds: ['c1', 'c2'] });
      expect(run(indicators, [v('p', 10), v('c1', 11), v('c2', null)])).toEqual(['p:CHILDREN_SUM_GT_PARENT']);
    });
    it('đủ con, đủ giá trị: KHÔNG nới (tổng < cha là lỗi)', () => {
      const indicators = family('SUM_EQ_PARENT', { activeChildIds: ['c1', 'c2'] });
      expect(run(indicators, [v('p', 10), v('c1', 4), v('c2', 5)])).toEqual(['p:CHILDREN_SUM_NE_PARENT']);
    });
  });

  describe('điều kiện áp dụng: "khi cha lẫn con đều có giá trị", "chỉ xét con có trong kỳ"', () => {
    it('cha chưa có giá trị → không xét', () => {
      expect(run(family('SUM_EQ_PARENT'), [v('c1', 4), v('c2', 5)])).toEqual([]);
      expect(run(family('EACH_LE_PARENT'), [v('p', null), v('c1', 4)])).toEqual([]);
    });
    it('không con nào có giá trị → không xét', () => {
      expect(run(family('SUM_EQ_PARENT', { activeChildIds: ['c1', 'c2'] }), [v('p', 10)])).toEqual([]);
    });
    it('cha không nằm trong kỳ → con không bị ràng buộc', () => {
      const indicators = [ind('c1', { parentId: 'cha-ngoai-ky' }), ind('c2', { parentId: 'cha-ngoai-ky' })];
      expect(run(indicators, [v('c1', 999), v('c2', 999)])).toEqual([]);
    });
    it('childRule NONE → không ràng buộc', () => {
      expect(run(family('NONE'), [v('p', 1), v('c1', 50), v('c2', 60)])).toEqual([]);
    });
    it('cây 3 cấp: quy tắc áp dụng độc lập ở từng cấp', () => {
      const indicators = [
        ind('root', { childRule: 'SUM_LE_PARENT' }),
        ind('mid', { parentId: 'root', childRule: 'EACH_LE_PARENT' }),
        ind('leaf', { parentId: 'mid' }),
      ];
      expect(run(indicators, [v('root', 10), v('mid', 8), v('leaf', 8)])).toEqual([]);
      expect(run(indicators, [v('root', 10), v('mid', 12), v('leaf', 13)])).toEqual(['leaf:CHILD_GT_PARENT', 'root:CHILDREN_SUM_GT_PARENT']);
    });
  });
});
