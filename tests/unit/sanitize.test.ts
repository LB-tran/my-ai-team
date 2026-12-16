/**
 * Unit — hàm chống formula injection khi xuất Excel (mục 6.5, 8.10), tên tệp an toàn,
 * làm sạch chi tiết nhật ký (mục 8.11) và chống open redirect phía client.
 */
import { describe, expect, it } from 'vitest';
import { asciiSlug, sanitizeSpreadsheetText } from '@/services/export-service';
import { sanitizeAuditDetail } from '@/services/audit-service';
import { safeRedirectPath, buildLoginUrl } from '@app/lib/safe-redirect';
import { parseContentDispositionFilename } from '@app/lib/api-client';

describe('sanitizeSpreadsheetText — chống formula injection', () => {
  it.each([
    ['=', '=1+1'],
    ['=', '=HYPERLINK("http://evil.example","x")'],
    ['=', '=cmd|\' /C calc\'!A0'],
    ['+', '+1+1'],
    ['-', '-1+1'],
    ['-', '-2+3+cmd|\' /C calc\'!A0'],
    ['@', '@SUM(1+1)'],
    ['tab', '\t=1+1'],
    ['CR', '\r=1+1'],
  ])('ô bắt đầu bằng %s được thêm tiền tố nháy đơn', (_n, input) => {
    const out = sanitizeSpreadsheetText(input);
    expect(out).toBe(`'${input}`);
    expect(out.startsWith("'")).toBe(true);
  });

  it('sau khi vô hiệu hóa, ký tự đầu không còn là ký tự nguy hiểm', () => {
    for (const ch of ['=', '+', '-', '@', '\t', '\r']) {
      const out = sanitizeSpreadsheetText(`${ch}SUM(A1:A9)`);
      expect(['=', '+', '-', '@', '\t', '\r']).not.toContain(out[0]);
    }
  });

  it.each(['Công an tỉnh', 'Số vụ việc', '12', 'a=b', 'A+B', 'email@example.com', "'=đã có nháy", ' ', ''])('chuỗi thường "%s" giữ nguyên', (s) => {
    expect(sanitizeSpreadsheetText(s)).toBe(s);
  });

  it('không cắt hay sửa phần còn lại của nội dung', () => {
    const s = '=1+1 Viện kiểm sát <b>&"';
    expect(sanitizeSpreadsheetText(s).slice(1)).toBe(s);
  });
});

describe('asciiSlug — tên tệp do server tạo chỉ gồm ký tự an toàn (mục 8.10)', () => {
  it.each(['BM_THANG', 'Biểu mẫu Đảng ủy', '../../etc/passwd', 'a"b\r\nSet-Cookie: x=1', 'tệp;rm -rf /', '%0d%0a', '', '///', 'x'.repeat(500)])('"%s"', (s) => {
    const out = asciiSlug(s);
    expect(out).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(out.length).toBeLessThanOrEqual(40);
    expect(out.length).toBeGreaterThan(0);
  });
  it('bỏ dấu tiếng Việt', () => {
    expect(asciiSlug('Đảng ủy Khối')).toBe('Dang-uy-Khoi');
  });
});

describe('sanitizeAuditDetail — không ghi dữ liệu nhạy cảm vào nhật ký (mục 8.11)', () => {
  it('loại bỏ khóa nhạy cảm ở mọi cấp', () => {
    const out = sanitizeAuditDetail({
      username: 'donvi01',
      password: 'p1',
      newPassword: 'p2',
      currentPassword: 'p3',
      temporaryPassword: 'p4',
      passwordHash: '$argon2id$...',
      token: 't',
      csrfToken: 'c',
      cookie: 'bnc_sid=abc',
      authorization: 'Bearer x',
      secret: 's',
      nested: { deep: { password: 'p5', keep: 1 }, list: [{ token: 't2', ok: true }] },
    });
    const text = JSON.stringify(out);
    for (const leaked of ['p1', 'p2', 'p3', 'p4', 'p5', '$argon2id', 'bnc_sid=abc', 'Bearer x', '"t"', '"t2"', '"c"', '"s"']) {
      expect(text).not.toContain(leaked);
    }
    expect(out).toMatchObject({ username: 'donvi01', nested: { deep: { keep: 1 }, list: [{ ok: true }] } });
  });

  it('cắt chuỗi dài, giới hạn độ sâu, chuyển Date/bigint an toàn', () => {
    const out = sanitizeAuditDetail({ long: 'x'.repeat(5000), when: new Date('2026-01-02T03:04:05.000Z'), big: 10n, nan: Number.NaN }) as Record<string, unknown>;
    expect((out.long as string).length).toBeLessThanOrEqual(501);
    expect(out.when).toBe('2026-01-02T03:04:05.000Z');
    expect(out.big).toBe('10');
    expect(out.nan).toBeNull();
    let deep: Record<string, unknown> = { v: 1 };
    for (let i = 0; i < 50; i++) deep = { d: deep };
    expect(() => JSON.stringify(sanitizeAuditDetail(deep))).not.toThrow();
    expect(JSON.stringify(sanitizeAuditDetail(deep)).length).toBeLessThan(200);
  });

  it('null/undefined → null', () => {
    expect(sanitizeAuditDetail(null)).toBeNull();
    expect(sanitizeAuditDetail(undefined)).toBeNull();
  });
});

describe('safeRedirectPath — chuyển hướng sau đăng nhập không tạo open redirect', () => {
  it.each([
    '//evil.example',
    '//evil.example/path',
    '/\\evil.example',
    '\\\\evil.example',
    'http://evil.example',
    'https://evil.example/dang-nhap',
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'evil.example',
    '/\tevil',
    '/a\\b',
    '/a\nb',
    '/\u0000',
    '',
    '/dang-nhap',
    '/dang-nhap?redirect=/x',
    '/doi-mat-khau',
    `/${'a'.repeat(3000)}`,
  ])('từ chối %j', (raw) => {
    expect(safeRedirectPath(raw)).toBeNull();
  });

  it('từ chối giá trị không phải chuỗi', () => {
    expect(safeRedirectPath(null)).toBeNull();
    expect(safeRedirectPath(undefined)).toBeNull();
    expect(safeRedirectPath(['//evil'] as unknown as string)).toBeNull();
  });

  it.each(['/', '/bao-cao', '/bao-cao/abc123?tab=lich-su#cuoi', '/tong-hop?periodId=x&include=APPROVED'])('chấp nhận đường dẫn nội bộ %s', (raw) => {
    expect(safeRedirectPath(raw)).toBe(raw);
  });

  it('mọi đường dẫn được chấp nhận đều phân giải về cùng origin', () => {
    const base = 'https://bnc.example.test';
    for (const raw of ['/', '/bao-cao', '/a/../b', '/a?next=//evil.example', '/a#//evil.example', '/@evil.example', '/.evil.example']) {
      const ok = safeRedirectPath(raw);
      expect(ok).toBe(raw);
      expect(new URL(ok as string, base).origin).toBe(base);
    }
  });

  it('buildLoginUrl mã hóa tham số redirect', () => {
    expect(buildLoginUrl('/bao-cao?x=1&y=2')).toBe('/dang-nhap?redirect=%2Fbao-cao%3Fx%3D1%26y%3D2');
    expect(buildLoginUrl('//evil.example')).toBe('/dang-nhap');
    expect(buildLoginUrl('/')).toBe('/dang-nhap');
  });
});

describe('parseContentDispositionFilename — tên tệp tải về phía client không chứa đường dẫn', () => {
  it('lấy tên tệp thường', () => {
    expect(parseContentDispositionFilename('attachment; filename="tong-hop-BM-2026-03.xlsx"')).toBe('tong-hop-BM-2026-03.xlsx');
  });
  it('loại ký tự đường dẫn / điều khiển, bỏ dấu chấm đầu', () => {
    const out = parseContentDispositionFilename('attachment; filename="../../etc/passwd"');
    expect(out).not.toBeNull();
    expect(out).not.toMatch(/[\\/]/);
    expect(out?.startsWith('.')).toBe(false);
    const out2 = parseContentDispositionFilename("attachment; filename*=UTF-8''..%2F..%2Fx.xlsx");
    expect(out2).not.toMatch(/[\\/]/);
    expect(out2?.startsWith('.')).toBe(false);
  });
  it('không có header → null', () => {
    expect(parseContentDispositionFilename(null)).toBeNull();
  });
});
