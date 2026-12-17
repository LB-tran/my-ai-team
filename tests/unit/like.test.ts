/**
 * QUYẾT ĐỊNH 13.20 — `escapeLike` (src/core/like.ts): escape `\`, `%`, `_` để từ khóa được so khớp theo nghĩa đen
 * trong LIKE/ILIKE của PostgreSQL (ký tự escape mặc định là `\`).
 */
import { describe, expect, it } from 'vitest';
import { escapeLike } from '@/core/like';

/** Mô phỏng LIKE của PostgreSQL (escape mặc định `\`) để kiểm tra ngữ nghĩa, không chỉ kiểm tra chuỗi kết quả. */
function likeToRegExp(pattern: string): RegExp {
  let out = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]!;
    if (c === '\\') {
      i += 1;
      if (i >= pattern.length) throw new Error('LIKE pattern must not end with escape character');
      out += pattern[i]!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    } else if (c === '%') out += '[\\s\\S]*';
    else if (c === '_') out += '[\\s\\S]';
    else out += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${out}$`, 'u');
}
const contains = (haystack: string, term: string): boolean => likeToRegExp(`%${escapeLike(term)}%`).test(haystack);
const startsWith = (haystack: string, term: string): boolean => likeToRegExp(`${escapeLike(term)}%`).test(haystack);

describe('escapeLike', () => {
  it.each([
    ['', ''],
    ['abc', 'abc'],
    ['Thanh Hóa', 'Thanh Hóa'],
    ['%', '\\%'],
    ['_', '\\_'],
    ['\\', '\\\\'],
    ['100%', '100\\%'],
    ['a_b', 'a\\_b'],
    ['a\\b', 'a\\\\b'],
    ['\\%', '\\\\\\%'],
    ['\\_', '\\\\\\_'],
    ['%_\\', '\\%\\_\\\\'],
    ['%%__', '\\%\\%\\_\\_'],
    ['report.', 'report.'],
    ["' OR 1=1--", "' OR 1=1--"],
  ])('escape %j → %j', (input, expected) => {
    expect(escapeLike(input)).toBe(expected);
  });

  it('không nhân đôi dấu escape vừa thêm: mỗi ký tự đặc biệt chỉ thêm đúng 1 dấu `\\`', () => {
    for (const s of ['%', '_', '\\', '\\\\', '%_%', 'a\\%b', '\\\\\\']) {
      const special = [...s].filter((c) => c === '%' || c === '_' || c === '\\').length;
      expect(escapeLike(s).length).toBe(s.length + special);
    }
  });

  it('kết quả không bao giờ kết thúc bằng dấu escape lẻ (PostgreSQL báo lỗi "LIKE pattern must not end with escape character")', () => {
    for (const s of ['\\', 'abc\\', '\\\\\\', '%\\', '_\\', 'a\\b\\']) {
      const escaped = escapeLike(s);
      const trailing = /\\*$/.exec(escaped)![0].length;
      expect(trailing % 2, JSON.stringify(s)).toBe(0);
      expect(() => likeToRegExp(`%${escaped}%`)).not.toThrow();
      expect(() => likeToRegExp(`${escaped}%`)).not.toThrow();
    }
  });

  it('ngữ nghĩa "contains": ký tự đại diện trong từ khóa chỉ khớp chính nó', () => {
    expect(contains('Đạt 100% kế hoạch', '%')).toBe(true);
    expect(contains('Đạt 100 phần trăm', '%')).toBe(false);
    expect(contains('Tổ a_b', 'a_b')).toBe(true);
    expect(contains('Tổ axb', 'a_b')).toBe(false);
    expect(contains('Phòng a\\b', 'a\\b')).toBe(true);
    expect(contains('Phòng ab', 'a\\b')).toBe(false);
    expect(contains('Phòng a%b', 'a\\%b')).toBe(false);
    expect(contains('bất kỳ', '%%')).toBe(false);
    expect(contains('bất kỳ', '_')).toBe(false);
    expect(contains('có_gạch', '_')).toBe(true);
  });

  it('ngữ nghĩa "startsWith" (bộ lọc tiền tố action của nhật ký)', () => {
    expect(startsWith('report.submit', 'report.')).toBe(true);
    expect(startsWith('auth.login.failure', 'auth.')).toBe(true);
    expect(startsWith('auth.login.failure', '%.')).toBe(false);
    expect(startsWith('auth.login.failure', 'a%.')).toBe(false);
    expect(startsWith('auth.login.failure', '_uth.')).toBe(false);
    expect(startsWith('auth_login.x', 'auth_login.')).toBe(true);
    expect(startsWith('authXlogin.x', 'auth_login.')).toBe(false);
  });

  it('ngẫu nhiên hóa: với mọi chuỗi tạo từ bảng chữ cái {a, b, %, _, \\}, "contains" sau escape tương đương String.includes', () => {
    const alphabet = ['a', 'b', '%', '_', '\\'];
    let seed = 20261216;
    const rnd = (n: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % n;
    };
    const word = (max: number) => Array.from({ length: 1 + rnd(max) }, () => alphabet[rnd(alphabet.length)]).join('');
    for (let i = 0; i < 3000; i++) {
      const haystack = word(8);
      const term = word(3);
      expect(contains(haystack, term), `${JSON.stringify(haystack)} ~ ${JSON.stringify(term)}`).toBe(haystack.includes(term));
      expect(startsWith(haystack, term)).toBe(haystack.startsWith(term));
    }
  });
});
