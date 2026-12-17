/**
 * Mật khẩu — ARCHITECTURE.md mục 8.1.
 * argon2id, memory 19 MiB, time 2, parallelism 1 (khuyến nghị OWASP).
 */
import { randomInt } from 'node:crypto';
import { hash, verify, parseOptions } from '@node-rs/argon2';
import type { Algorithm, Options } from '@node-rs/argon2';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/core/domain';

// `Algorithm` là const enum ambient → không truy cập được khi bật isolatedModules; dùng giá trị số.
const ARGON2ID = 2 as Algorithm;

export const ARGON2_OPTIONS: Readonly<Options> = Object.freeze({
  algorithm: ARGON2ID,
  memoryCost: 19456, // KiB = 19 MiB
  timeCost: 2,
  parallelism: 1,
  outputLen: 32,
});

/** Giới hạn đầu vào cho hàm băm, tránh tốn CPU với chuỗi khổng lồ. */
const HASH_INPUT_MAX = 1024;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

/** Không bao giờ ném lỗi: hash hỏng/sai định dạng → false. */
export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  if (password.length > HASH_INPUT_MAX) return false;
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

/** true nếu hash được tạo với tham số yếu hơn cấu hình hiện tại → nên băm lại sau khi đăng nhập. */
export function needsRehash(passwordHash: string): boolean {
  try {
    const o = parseOptions(passwordHash);
    return (
      (o.algorithm as number) !== (ARGON2ID as number) ||
      o.memoryCost < (ARGON2_OPTIONS.memoryCost ?? 0) ||
      o.timeCost < (ARGON2_OPTIONS.timeCost ?? 0)
    );
  } catch {
    return true;
  }
}

export type PasswordPolicyIssue = { code: string; message: string };

/**
 * Chính sách mục 8.1: 12..128 ký tự, có chữ hoa, chữ thường, chữ số, ký tự đặc biệt,
 * không chứa tên đăng nhập. (Điều kiện "khác mật khẩu cũ" kiểm tra trong changePassword vì cần hash.)
 */
export function validatePasswordPolicy(password: string, opts: { username?: string | null } = {}): PasswordPolicyIssue[] {
  const issues: PasswordPolicyIssue[] = [];
  const length = [...password].length; // đếm theo code point (tiếng Việt có dấu)
  if (length < PASSWORD_MIN_LENGTH) issues.push({ code: 'TOO_SHORT', message: `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự.` });
  if (length > PASSWORD_MAX_LENGTH) issues.push({ code: 'TOO_LONG', message: `Mật khẩu không được dài quá ${PASSWORD_MAX_LENGTH} ký tự.` });
  if (/\p{Cc}/u.test(password)) issues.push({ code: 'CONTROL_CHAR', message: 'Mật khẩu chứa ký tự không hợp lệ.' });
  if (!/\p{Lu}/u.test(password)) issues.push({ code: 'NO_UPPER', message: 'Mật khẩu phải có ít nhất một chữ hoa.' });
  if (!/\p{Ll}/u.test(password)) issues.push({ code: 'NO_LOWER', message: 'Mật khẩu phải có ít nhất một chữ thường.' });
  if (!/\p{Nd}/u.test(password)) issues.push({ code: 'NO_DIGIT', message: 'Mật khẩu phải có ít nhất một chữ số.' });
  if (!/[^\p{L}\p{N}\p{Cc}]/u.test(password)) issues.push({ code: 'NO_SPECIAL', message: 'Mật khẩu phải có ít nhất một ký tự đặc biệt.' });
  const username = opts.username?.trim().toLowerCase();
  if (username && password.toLowerCase().includes(username)) {
    issues.push({ code: 'CONTAINS_USERNAME', message: 'Mật khẩu không được chứa tên đăng nhập.' });
  }
  return issues;
}

// Bỏ ký tự dễ nhầm (0/O, 1/l/I) để người dùng gõ lại mật khẩu tạm chính xác.
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';
const SPECIAL = '!#$%&*+-?@_';
const ALL = UPPER + LOWER + DIGITS + SPECIAL;

function pick(set: string): string {
  return set[randomInt(set.length)] as string;
}

/** Mật khẩu tạm 16 ký tự bằng CSPRNG, luôn đạt chính sách (kể cả không chứa tên đăng nhập). */
export function generateTemporaryPassword(username?: string | null, length = 16): string {
  const len = Math.max(PASSWORD_MIN_LENGTH, Math.min(PASSWORD_MAX_LENGTH, length));
  for (;;) {
    const chars = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SPECIAL)];
    while (chars.length < len) chars.push(pick(ALL));
    // Fisher–Yates với randomInt (không dùng Math.random)
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j] as string, chars[i] as string];
    }
    const pw = chars.join('');
    // Ký tự đầu không phải ký tự đặc biệt (tránh lỗi dán/công thức khi người dùng lưu tạm ở bảng tính)
    if (SPECIAL.includes(pw[0] as string)) continue;
    if (validatePasswordPolicy(pw, { username }).length === 0) return pw;
  }
}
