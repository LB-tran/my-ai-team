/** CSRF theo phiên — ARCHITECTURE.md mục 8.3. */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const CSRF_HEADER = 'x-csrf-token';
const CSRF_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

/** 32 byte CSPRNG, base64url (43 ký tự, vừa cột VarChar(64)). */
export function generateCsrfToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * So sánh thời gian hằng. Băm SHA-256 hai phía trước để độ dài luôn bằng nhau
 * (timingSafeEqual ném lỗi khi khác độ dài, và so độ dài trực tiếp làm lộ thông tin).
 */
export function csrfTokensEqual(expected: string, provided: string | null | undefined): boolean {
  if (typeof provided !== 'string' || provided.length === 0 || provided.length > 256) return false;
  const a = createHash('sha256').update(expected, 'utf8').digest();
  const b = createHash('sha256').update(provided, 'utf8').digest();
  return timingSafeEqual(a, b) && CSRF_TOKEN_RE.test(provided);
}
