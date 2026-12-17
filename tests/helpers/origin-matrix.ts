/**
 * Bảng chân trị Origin × Sec-Fetch-Site cho phép kiểm tra nguồn gốc (ARCHITECTURE.md mục 14, quyết định 43, 44 và 45(b)).
 *
 * Dùng chung cho hai cấu hình:
 *  - danh sách NHIỀU origin (bản thử Codespaces)  → tests/security/origin-list.test.ts
 *  - danh sách MỘT origin (mọi bản triển khai thật) → tests/security/origin-single.test.ts
 *
 * Hai "lời tiên tri" độc lập với mã ứng dụng:
 *  - `specOracle`     : viết lại từ LỜI VĂN của quyết định 43 và 45(b) (từ lần 9: danh sách có hơn một origin thì
 *                        `Sec-Fetch-Site: same-site` LUÔN bị chặn; đúng một origin thì giữ ngoại lệ `same-site` như trước);
 *  - `legacyAllowed`  : chép nguyên logic của `originAllowed` TRƯỚC quyết định 43 (commit d98d781, một giá trị).
 * Với danh sách một phần tử, hai lời tiên tri phải trùng nhau ở MỌI tổ hợp — đó là bằng chứng thay đổi không nới lỏng
 * cấu hình triển khai thật.
 */
import type { Express } from 'express';
import { pino } from 'pino';
import type { Logger } from 'pino';
import { REDACT_PATHS } from '@/api/middleware/logger';
import { makeApp } from './http';
import type { AppOptions } from '@/api/app';

export type RejectReason = 'origin-not-allowed' | 'cross-site';

/** Thông điệp cố định của dòng log chẩn đoán (quyết định 44). */
export const ORIGIN_REJECT_MESSAGE = 'Từ chối yêu cầu: không qua kiểm tra nguồn gốc';
/** Giới hạn độ dài của hai trường do client gửi (quyết định 44). */
export const LOG_ORIGIN_MAX = 200;
export const LOG_SEC_FETCH_SITE_MAX = 40;

/** Theo quyết định 43 và 45(b): `null` = cho phép; ngược lại là lý do từ chối. */
export function specOracle(allowed: readonly string[], origin: string | undefined, site: string | undefined): RejectReason | null {
  // 43: "header Origin (nếu có) phải bằng đúng một phần tử của danh sách (so sánh chuỗi chính xác...)"
  const listed = origin !== undefined && allowed.some((o) => o === origin);
  if (origin !== undefined && !listed) return 'origin-not-allowed';
  if (site === undefined || site === 'same-origin' || site === 'none') return null;
  // 45(b): "khi danh sách có HƠN MỘT phần tử, Sec-Fetch-Site: same-site luôn bị từ chối (reason: cross-site), bất kể
  // Origin. Khi danh sách có ĐÚNG MỘT phần tử, hành vi giữ nguyên như trước" (same-site qua khi Origin thuộc danh sách).
  if (site === 'same-site' && listed && allowed.length === 1) return null;
  return 'cross-site';
}

/** Logic của `originAllowed` ở commit d98d781 (trước quyết định 43), với MỘT giá trị APP_ORIGIN. */
export function legacyAllowed(appOrigin: string, origin: string | undefined, site: string | undefined): boolean {
  if (origin !== undefined && origin !== appOrigin) return false;
  if (site !== undefined && site !== 'same-origin' && site !== 'none') {
    if (!(site === 'same-site' && origin === appOrigin)) return false;
  }
  return true;
}

export type OriginCase = { label: string; origin: string | undefined };
export type SiteCase = { label: string; site: string | undefined };
export type MatrixRow = { name: string; origin: string | undefined; site: string | undefined; expected: RejectReason | null };

/** Biến thể "gần giống" của một origin hợp lệ — tất cả phải bị coi là origin lạ (không chuẩn hóa, không khớp tiền tố/hậu tố). */
export function nearMisses(valid: string): OriginCase[] {
  const u = new URL(valid);
  const flipped = `${u.protocol === 'https:' ? 'http:' : 'https:'}//${u.host}`;
  const upperHost = `${u.protocol}//${u.host.toUpperCase()}`;
  return [
    { label: `khác hoa thường (${upperHost})`, origin: upperHost },
    { label: `scheme viết hoa`, origin: `${u.protocol.toUpperCase()}//${u.host}` },
    { label: `có "/" cuối`, origin: `${valid}/` },
    { label: `có đường dẫn`, origin: `${valid}/api` },
    { label: `tiền tố (thiếu ký tự cuối)`, origin: valid.slice(0, -1) },
    { label: `hậu tố (thêm một chữ số vào cổng/tên)`, origin: `${valid}0` },
    { label: `hậu tố tên miền của kẻ tấn công`, origin: `${valid}.evil.example` },
    { label: `tiền tố tên miền của kẻ tấn công`, origin: `${u.protocol}//evil.${u.host}` },
    { label: `có userinfo`, origin: `${u.protocol}//${u.host}@evil.example` },
    { label: `đổi scheme (${flipped})`, origin: flipped },
    { label: `khoảng trắng ở giữa`, origin: valid.replace('://', ':// ') },
  ];
}

/** Các giá trị header Origin đem thử với một danh sách origin hợp lệ. */
export function originCases(allowed: readonly string[]): OriginCase[] {
  const cases: OriginCase[] = [{ label: 'không có Origin', origin: undefined }];
  allowed.forEach((o, i) => cases.push({ label: `Origin trong danh sách, vị trí ${i + 1} (${o})`, origin: o }));
  for (const o of allowed) for (const nm of nearMisses(o)) cases.push({ label: `gần giống vị trí ${allowed.indexOf(o) + 1}: ${nm.label}`, origin: nm.origin });
  cases.push(
    { label: 'Origin lạ (https://evil.example)', origin: 'https://evil.example' },
    { label: 'Origin "null"', origin: 'null' },
    { label: 'Origin rỗng', origin: '' },
    { label: 'Origin "*"', origin: '*' },
    { label: 'Origin "undefined"', origin: 'undefined' },
  );
  if (allowed.length > 1) {
    cases.push(
      { label: 'cả danh sách nối bằng dấu phẩy', origin: allowed.join(',') },
      { label: 'cả danh sách nối bằng ", " (dạng hai header Origin bị gộp)', origin: allowed.join(', ') },
      { label: 'hai lần cùng một origin hợp lệ nối bằng ", "', origin: `${allowed[0]}, ${allowed[0]}` },
    );
  }
  // Loại trùng theo giá trị (vd biến thể của origin này trùng một origin khác trong danh sách).
  const seen = new Set<string>();
  return cases.filter((c) => {
    const key = c.origin === undefined ? '\u0000undefined' : c.origin;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const SITE_CASES: SiteCase[] = [
  { label: 'không có Sec-Fetch-Site', site: undefined },
  { label: 'same-origin', site: 'same-origin' },
  { label: 'none', site: 'none' },
  { label: 'same-site', site: 'same-site' },
  { label: 'cross-site', site: 'cross-site' },
  { label: 'giá trị lạ', site: 'khac-la' },
  { label: 'rỗng', site: '' },
  { label: 'Same-Origin (khác hoa thường)', site: 'Same-Origin' },
  { label: 'SAME-SITE (khác hoa thường)', site: 'SAME-SITE' },
  { label: 'hai giá trị gộp "same-origin, cross-site"', site: 'same-origin, cross-site' },
];

/** Toàn bộ tổ hợp Origin × Sec-Fetch-Site kèm kết quả mong đợi theo quyết định 43 và 45(b). */
export function buildMatrix(allowed: readonly string[]): MatrixRow[] {
  const rows: MatrixRow[] = [];
  for (const o of originCases(allowed)) {
    for (const s of SITE_CASES) {
      const expected = specOracle(allowed, o.origin, s.site);
      rows.push({ name: `${o.label} × Sec-Fetch-Site: ${s.label} → ${expected === null ? 'CHO PHÉP' : `CHẶN (${expected})`}`, origin: o.origin, site: s.site, expected });
    }
  }
  return rows;
}

/** Header của một tổ hợp (bỏ header không có). */
export function headersOf(row: { origin: string | undefined; site: string | undefined }): Record<string, string> {
  const h: Record<string, string> = {};
  if (row.origin !== undefined) h.Origin = row.origin;
  if (row.site !== undefined) h['Sec-Fetch-Site'] = row.site;
  return h;
}

export type LogEntry = Record<string, unknown> & { level: number; msg?: string; req?: Record<string, unknown>; res?: Record<string, unknown> };

/**
 * App thật với bộ ghi log pino mức info, cùng cấu hình che (redact) như `createLogger` của ứng dụng, ghi vào bộ nhớ.
 * `req.log` do chính `requestLogger` (pino-http) của ứng dụng gắn — đúng đường đi của dòng log quyết định 44.
 */
export function makeLoggedApp(options: AppOptions = {}): { app: Express; logger: Logger; raw: string[]; entries: () => LogEntry[]; rejections: () => LogEntry[]; clear: () => void } {
  const raw: string[] = [];
  const logger = pino({ level: 'info', redact: { paths: REDACT_PATHS, censor: '[REDACTED]' } }, { write: (s: string) => void raw.push(s) });
  const app = makeApp({ logger, ...options });
  const entries = (): LogEntry[] =>
    raw
      .join('')
      .split('\n')
      .filter((l) => l.trim() !== '')
      .map((l) => JSON.parse(l) as LogEntry);
  return {
    app,
    logger,
    raw,
    entries,
    rejections: () => entries().filter((e) => e.msg === ORIGIN_REJECT_MESSAGE),
    clear: () => {
      raw.length = 0;
    },
  };
}
