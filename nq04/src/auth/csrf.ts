// CSRF theo phiên (ARCHITECTURE.md mục 6.4).
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const CSRF_HEADER = 'x-csrf-token';

export function sinhCsrfToken(): string {
  return randomBytes(32).toString('base64url');
}

/** So thời gian hằng. Băm trước để hai vế luôn cùng độ dài (timingSafeEqual đòi vậy). */
export function csrfKhop(dung: string, guiLen: string | null | undefined): boolean {
  if (typeof guiLen !== 'string' || guiLen.length === 0 || guiLen.length > 256) return false;
  const bam = (s: string): Buffer => createHash('sha256').update(s, 'utf8').digest();
  return timingSafeEqual(bam(dung), bam(guiLen));
}
