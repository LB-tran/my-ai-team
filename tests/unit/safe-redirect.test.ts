/**
 * Chống open redirect phía client (app/lib/safe-redirect.ts) — hàm thuần, chạy được trong Node.
 * Tham số `?redirect=` ở trang đăng nhập chỉ được dẫn tới đường dẫn NỘI BỘ.
 */
import { describe, expect, it } from 'vitest';
import { buildLoginUrl, safeRedirectPath } from '@app/lib/safe-redirect';

describe('safeRedirectPath', () => {
  it.each(['/', '/bao-cao', '/bao-cao/abc123', '/tong-hop?ky=1&nhom=UNIT', '/quan-tri/nguoi-dung#top', '/a/b/c?x=%2F%2Fevil.example'])('chấp nhận đường dẫn nội bộ %s', (p) => {
    expect(safeRedirectPath(p)).toBe(p);
  });

  it.each([
    ['rỗng', ''],
    ['URL tuyệt đối http', 'http://evil.example/'],
    ['URL tuyệt đối https', 'https://evil.example/bao-cao'],
    ['protocol-relative', '//evil.example'],
    ['protocol-relative có đường dẫn', '//evil.example/bao-cao'],
    ['gạch chéo ngược', '/\\evil.example'],
    ['gạch chéo ngược ở giữa', '/bao-cao\\..\\x'],
    ['javascript:', 'javascript:alert(1)'],
    ['JAVASCRIPT: hoa', 'JaVaScRiPt:alert(1)'],
    ['data:', 'data:text/html,<script>alert(1)</script>'],
    ['vbscript:', 'vbscript:msgbox(1)'],
    ['không bắt đầu bằng /', 'bao-cao'],
    ['khoảng trắng đầu', ' /bao-cao'],
    ['tab trong đường dẫn', '/\t/evil.example'],
    ['xuống dòng', '/bao-cao\nSet-Cookie: x=1'],
    ['CR', '/bao-cao\r'],
    ['NUL', '/bao-cao\u0000'],
    ['DEL', '/bao-cao\u007f'],
    ['tab rồi //', '\t//evil.example'],
    ['quay lại trang đăng nhập', '/dang-nhap'],
    ['quay lại trang đăng nhập kèm query', '/dang-nhap?redirect=/x'],
    ['trang đổi mật khẩu', '/doi-mat-khau'],
    ['trang đổi mật khẩu kèm hash', '/doi-mat-khau#x'],
    ['quá dài', `/${'a'.repeat(2001)}`],
  ])('từ chối: %s', (_label, p) => {
    expect(safeRedirectPath(p)).toBeNull();
  });

  it('từ chối giá trị không phải chuỗi', () => {
    expect(safeRedirectPath(null)).toBeNull();
    expect(safeRedirectPath(undefined)).toBeNull();
    expect(safeRedirectPath(['/x'] as unknown as string)).toBeNull();
    expect(safeRedirectPath({ toString: () => '/x' } as unknown as string)).toBeNull();
  });

  it('mọi giá trị được chấp nhận đều phân giải về CÙNG origin', () => {
    const base = 'https://bnc.example.test';
    const candidates = ['/', '/x', '/x?y=//evil.example', '/@evil.example', '/.evil.example', '/%2F%2Fevil.example', '/%5Cevil.example', '/;//evil.example', '/x/../../y', '/:80', '/?//evil.example', '/#//evil.example'];
    for (const c of candidates) {
      const safe = safeRedirectPath(c);
      expect(safe, c).toBe(c);
      expect(new URL(safe!, base).origin, c).toBe(base);
    }
  });
});

describe('buildLoginUrl', () => {
  it('mã hóa đường dẫn quay lại; bỏ qua giá trị không an toàn', () => {
    expect(buildLoginUrl('/bao-cao?x=1&y=2')).toBe('/dang-nhap?redirect=%2Fbao-cao%3Fx%3D1%26y%3D2');
    expect(buildLoginUrl('/')).toBe('/dang-nhap');
    expect(buildLoginUrl(undefined)).toBe('/dang-nhap');
    expect(buildLoginUrl('//evil.example')).toBe('/dang-nhap');
    expect(buildLoginUrl('https://evil.example')).toBe('/dang-nhap');
    expect(buildLoginUrl('/dang-nhap')).toBe('/dang-nhap');
  });
});
