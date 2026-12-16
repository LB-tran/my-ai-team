/**
 * Unit — src/auth/password.ts, src/auth/csrf.ts, hàm băm token phiên (ARCHITECTURE.md mục 8.1, 8.2, 8.3).
 */
import { createHash } from 'node:crypto';
import { hash as argon2Hash } from '@node-rs/argon2';
import { describe, expect, it } from 'vitest';
import { ARGON2_OPTIONS, generateTemporaryPassword, hashPassword, needsRehash, validatePasswordPolicy, verifyPassword } from '@/auth/password';
import { csrfTokensEqual, generateCsrfToken } from '@/auth/csrf';
import { generateSessionToken, hashSessionToken } from '@/auth/session';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, USERNAME_PATTERN } from '@/core/domain';

const GOOD = 'Mat-Khau#2026aB';
const issueCodes = (pw: string, username?: string) => validatePasswordPolicy(pw, { username }).map((i) => i.code).sort();

describe('argon2id (mục 8.1: memory ≥ 19 MiB, time ≥ 2, parallelism 1)', () => {
  it('tham số cấu hình đạt mức tối thiểu', () => {
    expect(ARGON2_OPTIONS.algorithm).toBe(2); // 2 = Argon2id
    expect(ARGON2_OPTIONS.memoryCost).toBeGreaterThanOrEqual(19 * 1024);
    expect(ARGON2_OPTIONS.timeCost).toBeGreaterThanOrEqual(2);
    expect(ARGON2_OPTIONS.parallelism).toBe(1);
  });

  it('chuỗi băm thực tế là argon2id với m ≥ 19456, t ≥ 2, p = 1 và có salt ngẫu nhiên', async () => {
    const h1 = await hashPassword(GOOD);
    const h2 = await hashPassword(GOOD);
    const m = /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/]+)\$([A-Za-z0-9+/]+)$/.exec(h1);
    expect(m, h1.slice(0, 30)).not.toBeNull();
    expect(Number(m?.[1])).toBeGreaterThanOrEqual(19456);
    expect(Number(m?.[2])).toBeGreaterThanOrEqual(2);
    expect(Number(m?.[3])).toBe(1);
    expect(h1).not.toBe(h2); // salt khác nhau
    expect(h1).not.toContain(GOOD);
  });

  it('verifyPassword: đúng → true, sai → false, phân biệt hoa thường và khoảng trắng', async () => {
    const h = await hashPassword(GOOD);
    expect(await verifyPassword(h, GOOD)).toBe(true);
    expect(await verifyPassword(h, GOOD.toLowerCase())).toBe(false);
    expect(await verifyPassword(h, `${GOOD} `)).toBe(false);
    expect(await verifyPassword(h, '')).toBe(false);
  });

  it('verifyPassword không ném lỗi với hash hỏng / chuỗi khổng lồ', async () => {
    expect(await verifyPassword('khong-phai-hash', GOOD)).toBe(false);
    expect(await verifyPassword('', GOOD)).toBe(false);
    expect(await verifyPassword('$argon2id$v=19$m=19456,t=2,p=1$AAAA$BBBB', GOOD)).toBe(false);
    const h = await hashPassword(GOOD);
    expect(await verifyPassword(h, 'a'.repeat(100_000))).toBe(false);
  });

  it('needsRehash: hash yếu hơn cấu hình (hoặc thuật toán khác, hoặc hỏng) → true; hash hiện tại → false', async () => {
    expect(needsRehash(await hashPassword(GOOD))).toBe(false);
    const weak = await argon2Hash(GOOD, { algorithm: 2, memoryCost: 8192, timeCost: 2, parallelism: 1 });
    expect(needsRehash(weak)).toBe(true);
    const fewIterations = await argon2Hash(GOOD, { algorithm: 2, memoryCost: 19456, timeCost: 1, parallelism: 1 });
    expect(needsRehash(fewIterations)).toBe(true);
    const argon2i = await argon2Hash(GOOD, { algorithm: 1, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    expect(needsRehash(argon2i)).toBe(true);
    expect(needsRehash('rac')).toBe(true);
  });
});

describe('chính sách mật khẩu (mục 8.1)', () => {
  it('mật khẩu đạt chuẩn → không lỗi', () => {
    expect(issueCodes(GOOD)).toEqual([]);
    expect(issueCodes(GOOD, 'donvi01')).toEqual([]);
  });

  it('giới hạn độ dài 12..128', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(12);
    expect(PASSWORD_MAX_LENGTH).toBe(128);
    expect(issueCodes('Aa1#' + 'x'.repeat(7))).toEqual(['TOO_SHORT']); // 11 ký tự
    expect(issueCodes('Aa1#' + 'x'.repeat(8))).toEqual([]); // 12 ký tự
    expect(issueCodes('Aa1#' + 'x'.repeat(124))).toEqual([]); // 128 ký tự
    expect(issueCodes('Aa1#' + 'x'.repeat(125))).toEqual(['TOO_LONG']); // 129 ký tự
  });

  it.each([
    ['thiếu chữ hoa', 'mat-khau#2026ab', 'NO_UPPER'],
    ['thiếu chữ thường', 'MAT-KHAU#2026AB', 'NO_LOWER'],
    ['thiếu chữ số', 'Mat-Khau#abcdEF', 'NO_DIGIT'],
    ['thiếu ký tự đặc biệt', 'MatKhau2026abCD', 'NO_SPECIAL'],
  ])('%s → %s', (_n, pw, code) => {
    expect(issueCodes(pw)).toEqual([code]);
  });

  it('nhiều vi phạm cùng lúc được liệt kê đủ', () => {
    expect(issueCodes('abc')).toEqual(['NO_DIGIT', 'NO_SPECIAL', 'NO_UPPER', 'TOO_SHORT']);
    expect(issueCodes('')).toEqual(['NO_DIGIT', 'NO_LOWER', 'NO_SPECIAL', 'NO_UPPER', 'TOO_SHORT']);
  });

  it('không chứa tên đăng nhập (không phân biệt hoa thường)', () => {
    expect(issueCodes('Donvi01#Mat-Khau9', 'donvi01')).toEqual(['CONTAINS_USERNAME']);
    expect(issueCodes('xxDONVI01#Mat-Khau9', 'donvi01')).toEqual(['CONTAINS_USERNAME']);
    expect(issueCodes('Mat-Khau#2026aB', '  ')).toEqual([]);
    expect(issueCodes('Mat-Khau#2026aB', null as unknown as string)).toEqual([]);
  });

  it('chữ tiếng Việt có dấu được tính là chữ hoa/chữ thường; độ dài đếm theo ký tự', () => {
    expect(issueCodes('Đây-là-mật-khẩu-9')).toEqual([]);
    expect(issueCodes('ĐÂY-LÀ-MẬT-KHẨU-9')).toEqual(['NO_LOWER']);
  });

  it('ký tự điều khiển (null byte, xuống dòng) bị từ chối', () => {
    expect(issueCodes('Mat-Khau#2026aB\u0000')).toContain('CONTROL_CHAR');
    expect(issueCodes('Mat-Khau#2026aB\n')).toContain('CONTROL_CHAR');
  });
});

describe('mật khẩu tạm (mục 8.1: CSPRNG, luôn đạt chính sách)', () => {
  const samples = Array.from({ length: 300 }, () => generateTemporaryPassword('donvi01'));

  it('mọi mật khẩu tạm đều đạt chính sách và dài 16 ký tự', () => {
    for (const pw of samples) {
      expect(pw).toHaveLength(16);
      expect(validatePasswordPolicy(pw, { username: 'donvi01' })).toEqual([]);
    }
  });

  it('không trùng lặp trong 300 lần sinh', () => {
    expect(new Set(samples).size).toBe(samples.length);
  });

  it('chỉ dùng bộ ký tự an toàn, không có ký tự dễ nhầm (0 O 1 l I), ký tự đầu không phải ký tự đặc biệt', () => {
    for (const pw of samples) {
      expect(pw).toMatch(/^[A-HJ-NP-Za-km-z2-9!#$%&*+\-?@_]+$/);
      expect(pw[0]).toMatch(/[A-Za-z0-9]/);
    }
  });

  it('phân bố ký tự không suy biến (mọi vị trí đều biến thiên)', () => {
    for (let pos = 0; pos < 16; pos++) {
      const distinct = new Set(samples.map((s) => s[pos]));
      expect(distinct.size, `vị trí ${pos}`).toBeGreaterThan(15);
    }
  });

  it('không chứa tên đăng nhập kể cả khi tên đăng nhập rất ngắn', () => {
    for (let i = 0; i < 200; i++) {
      const pw = generateTemporaryPassword('abc');
      expect(pw.toLowerCase()).not.toContain('abc');
    }
  });

  it('độ dài yêu cầu được kẹp trong [12, 128]', () => {
    expect(generateTemporaryPassword(null, 4)).toHaveLength(12);
    expect(generateTemporaryPassword(null, 500)).toHaveLength(128);
  });
});

describe('CSRF token & token phiên (mục 8.2, 8.3)', () => {
  it('token 32 byte CSPRNG, base64url 43 ký tự, không lặp', () => {
    const csrf = Array.from({ length: 200 }, generateCsrfToken);
    const sid = Array.from({ length: 200 }, generateSessionToken);
    for (const t of [...csrf, ...sid]) {
      expect(t).toMatch(/^[A-Za-z0-9_-]{43}$/);
      expect(Buffer.from(t, 'base64url')).toHaveLength(32);
    }
    expect(new Set([...csrf, ...sid]).size).toBe(400);
  });

  it('CSDL chỉ lưu SHA-256 (hex 64 ký tự) của token phiên', () => {
    const t = generateSessionToken();
    const h = hashSessionToken(t);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).toBe(createHash('sha256').update(t, 'utf8').digest('hex'));
    expect(h).not.toContain(t);
  });

  it('csrfTokensEqual: chỉ đúng khi trùng khớp hoàn toàn', () => {
    const t = generateCsrfToken();
    expect(csrfTokensEqual(t, t)).toBe(true);
    expect(csrfTokensEqual(t, generateCsrfToken())).toBe(false);
    expect(csrfTokensEqual(t, t.slice(0, -1))).toBe(false);
    expect(csrfTokensEqual(t, `${t}x`)).toBe(false);
    expect(csrfTokensEqual(t, t.toUpperCase() === t ? t.toLowerCase() : t.toUpperCase())).toBe(false);
    expect(csrfTokensEqual(t, '')).toBe(false);
    expect(csrfTokensEqual(t, undefined)).toBe(false);
    expect(csrfTokensEqual(t, null)).toBe(false);
    expect(csrfTokensEqual(t, 'a'.repeat(100_000))).toBe(false);
    expect(csrfTokensEqual(t, ['x'] as unknown as string)).toBe(false);
  });

  it('csrfTokensEqual không chấp nhận khi token mong đợi rỗng', () => {
    expect(csrfTokensEqual('', '')).toBe(false);
  });
});

describe('mẫu tên đăng nhập (mục 13.11)', () => {
  it.each(['abc', 'donvi.01', 'a-b_c.d', '0abc', 'a'.repeat(50)])('hợp lệ: %s', (u) => expect(USERNAME_PATTERN.test(u)).toBe(true));
  it.each(['ab', 'Abc', '.abc', '-abc', '_abc', 'a b', 'a'.repeat(51), 'abc\n', "abc'--", 'abc<script>', 'đơnvị'])('không hợp lệ: %s', (u) =>
    expect(USERNAME_PATTERN.test(u)).toBe(false),
  );
});
