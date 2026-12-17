/**
 * ĐỢT KIỂM TOÁN LẦN 8 — phân tích biến môi trường APP_ORIGIN trong `src/models/env.ts`
 * (ARCHITECTURE.md mục 14, quyết định 43, phần "Cấu hình" và "Giao kèo trong mã").
 *
 * Quy tắc theo đặc tả: danh sách phân tách bằng dấu phẩy (cho phép khoảng trắng quanh dấu phẩy); mỗi phần tử là origin
 * CHÍNH XÁC — `http://` hoặc `https://`, tên máy, cổng tùy chọn; KHÔNG đường dẫn, không "/" cuối, không truy vấn, không
 * thông tin đăng nhập, không ký tự đại diện; tối đa 5 phần tử, loại trùng. Sai định dạng → ứng dụng TỪ CHỐI KHỞI ĐỘNG
 * với thông báo nêu VỊ TRÍ phần tử sai, KHÔNG in lại giá trị. `env.APP_ORIGINS` là danh sách; `env.APP_ORIGIN` là phần tử đầu.
 *
 * LẦN 9 (quyết định 45(a), sửa SEC-008): ngoài các điều kiện trên, TÊN MÁY của mỗi phần tử phải là (i) tên DNS viết thường —
 * các nhãn `a-z 0-9 -` cách nhau bằng dấu chấm, mỗi nhãn 1–63 ký tự, không bắt đầu/kết thúc bằng `-`, không nhãn rỗng (gồm
 * cả IPv4 và nhãn punycode `xn--`) — hoặc (ii) địa chỉ IPv6 trong ngoặc vuông mà bộ phân tích URL chấp nhận. Nhóm `[SEC-008]`
 * (đỏ ở lần 8) nay là test hồi quy; thêm nhóm "45(a)" cho các giá trị biên, và nhóm "45(b)" cho ranh giới số lượng origin.
 *
 * Cách kiểm: nạp lại module `@/models/env` với biến môi trường giả lập (như tests/security/env-guard.test.ts), và chạy
 * điểm vào thật của máy chủ trong tiến trình con với chuỗi kết nối GIẢ (không có mật khẩu, tên miền `.invalid`).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROJECT_ROOT } from '../setup/test-env';

const HEADER = 'Cấu hình môi trường không hợp lệ:';
/** Tên máy dài đúng 253 ký tự (3 nhãn 63 + 1 nhãn 61 + 3 dấu chấm) và 254 ký tự (nhãn cuối 62) — biên của quyết định 45(a). */
const H253 = `${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(61)}`;
const H254 = `${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(62)}`;

async function loadEnv(vars: Record<string, string>): Promise<typeof import('@/models/env')> {
  for (const [k, v] of Object.entries(vars)) vi.stubEnv(k, v);
  vi.resetModules();
  return import('@/models/env');
}
async function loadError(vars: Record<string, string>): Promise<Error> {
  try {
    await loadEnv(vars);
  } catch (e) {
    return e as Error;
  }
  throw new Error('env.ts đã nạp thành công trong khi phải từ chối');
}

afterEach(() => {
  vi.doUnmock('@/models/env');
  vi.unstubAllEnvs();
  vi.resetModules();
  expect(process.env.NODE_ENV).toBe('test');
  expect(process.env.APP_ORIGIN).toBe('http://localhost:5173');
});

/** Mọi mảnh có nghĩa của một giá trị cấu hình (để dò việc thông báo lỗi lặp lại giá trị, dù chỉ một phần). */
function fragments(value: string): string[] {
  const parts = value
    .split(/[\s,/@:?#]+/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 6 && !/^https?$/i.test(p));
  return [...new Set([value.trim(), ...parts])].filter((p) => p.length >= 6);
}

// ---------------------------------------------------------------------------------------------
describe('43 — giá trị hợp lệ: danh sách đã kiểm tra, giữ thứ tự, loại trùng; APP_ORIGIN là phần tử đầu', () => {
  const VALID: Array<[string, string, string[]]> = [
    ['một origin https (triển khai thật)', 'https://bnc.example.gov.vn', ['https://bnc.example.gov.vn']],
    ['một origin http có cổng (phát triển)', 'http://localhost:5173', ['http://localhost:5173']],
    ['ba origin của bản thử Codespaces', 'https://ten-gia-3000.app.github.dev,https://localhost:3000,http://localhost:3000', ['https://ten-gia-3000.app.github.dev', 'https://localhost:3000', 'http://localhost:3000']],
    ['khoảng trắng quanh dấu phẩy và ở hai đầu', '  https://a.example ,\thttps://b.example  ', ['https://a.example', 'https://b.example']],
    ['phần tử trùng được loại, giữ thứ tự xuất hiện đầu', 'https://b.example,https://a.example,https://b.example,https://a.example', ['https://b.example', 'https://a.example']],
    ['đúng 5 origin', 'https://a1.example,https://a2.example,https://a3.example,https://a4.example,https://a5.example', ['https://a1.example', 'https://a2.example', 'https://a3.example', 'https://a4.example', 'https://a5.example']],
    ['6 phần tử nhưng còn 5 sau khi loại trùng', 'https://a1.example,https://a2.example,https://a3.example,https://a4.example,https://a5.example,https://a1.example', ['https://a1.example', 'https://a2.example', 'https://a3.example', 'https://a4.example', 'https://a5.example']],
    ['cổng không mặc định', 'https://bnc.example.gov.vn:8443', ['https://bnc.example.gov.vn:8443']],
    ['https trên cổng 80 (không phải cổng mặc định của https)', 'https://bnc.example.gov.vn:80', ['https://bnc.example.gov.vn:80']],
    ['địa chỉ IPv4', 'http://127.0.0.1:3000', ['http://127.0.0.1:3000']],
    ['địa chỉ IPv6', 'http://[::1]:3000', ['http://[::1]:3000']],
    ['tên miền dạng punycode viết thường', 'https://xn--80ak6aa92e.com', ['https://xn--80ak6aa92e.com']],
    ['http://localhost không cổng', 'http://localhost', ['http://localhost']],
    ['cùng tên máy, khác scheme là hai origin khác nhau', 'https://localhost:3000,http://localhost:3000', ['https://localhost:3000', 'http://localhost:3000']],
    // 45(a) — các dạng tên máy hợp lệ ở sát biên.
    ['[45a] IPv4 không cổng', 'https://10.20.30.40', ['https://10.20.30.40']],
    ['[45a] IPv6 đầy đủ dạng chuẩn hóa', 'http://[2001:db8::1]:8080', ['http://[2001:db8::1]:8080']],
    ['[45a] IPv6 ánh xạ IPv4 ở dạng chuẩn hóa (hex)', 'https://[::ffff:102:304]', ['https://[::ffff:102:304]']],
    ['[45a] nhãn dài đúng 63 ký tự', `https://${'a'.repeat(63)}.example`, [`https://${'a'.repeat(63)}.example`]],
    ['[45a] tên máy dài đúng 253 ký tự', `https://${H253}`, [`https://${H253}`]],
    ['[45a] nhãn bắt đầu bằng chữ số và nhãn toàn số (không phải nhãn cuối)', 'https://1a.123.example', ['https://1a.123.example']],
    ['[45a] hai dấu gạch ngang liền nhau trong nhãn (như địa chỉ chuyển tiếp của Codespaces)', 'https://ten--gia-3000.app.github.dev', ['https://ten--gia-3000.app.github.dev']],
    ['[45a] nhiều cấp tên miền', 'https://a.b.c.d.e.example.gov.vn', ['https://a.b.c.d.e.example.gov.vn']],
  ];

  it.each(VALID)('%s', async (_name, value, expected) => {
    const { env } = await loadEnv({ APP_ORIGIN: value });
    expect(env.APP_ORIGINS).toEqual(expected);
    expect(env.APP_ORIGIN).toBe(expected[0]);
    // Mọi phần tử là origin đã chuẩn hóa: đúng bằng URL(...).origin của chính nó.
    for (const o of env.APP_ORIGINS) expect(new URL(o).origin).toBe(o);
    expect(new Set(env.APP_ORIGINS).size).toBe(env.APP_ORIGINS.length);
    expect(env.APP_ORIGINS.length).toBeLessThanOrEqual(5);
  });

  it('không đặt APP_ORIGIN → mặc định một origin http://localhost:5173 (như trước quyết định 43)', async () => {
    vi.stubEnv('APP_ORIGIN', '');
    delete process.env.APP_ORIGIN;
    vi.resetModules();
    const { env } = await import('@/models/env');
    expect(env.APP_ORIGINS).toEqual(['http://localhost:5173']);
    expect(env.APP_ORIGIN).toBe('http://localhost:5173');
    process.env.APP_ORIGIN = 'http://localhost:5173';
  });

  it('giá trị mẫu trong .env.example là đúng MỘT origin hợp lệ (triển khai thật không dùng danh sách)', async () => {
    const sample = /^APP_ORIGIN=(.*)$/m.exec(fs.readFileSync(path.join(PROJECT_ROOT, '.env.example'), 'utf8'))?.[1];
    expect(sample).toBeTruthy();
    const { env } = await loadEnv({ APP_ORIGIN: sample! });
    expect(env.APP_ORIGINS).toHaveLength(1);
    expect(env.APP_ORIGIN).toMatch(/^https:\/\//);
  });
});

// ---------------------------------------------------------------------------------------------
describe('43 — giá trị không hợp lệ: từ chối khởi động, nêu vị trí phần tử, KHÔNG lặp lại giá trị', () => {
  /** [mô tả, vị trí phần tử sai (đếm từ 1), giá trị] */
  const INVALID: Array<[string, number, string]> = [
    ['có "/" cuối', 1, 'https://bnc-do-ro-ri.example.gov.vn/'],
    ['có đường dẫn', 1, 'https://bnc-do-ro-ri.example.gov.vn/ung-dung'],
    ['có truy vấn', 1, 'https://bnc-do-ro-ri.example.gov.vn?x=gia-tri-do-ro-ri'],
    ['có "?" rỗng', 1, 'https://bnc-do-ro-ri.example.gov.vn?'],
    ['có phần sau "#"', 1, 'https://bnc-do-ro-ri.example.gov.vn#manh-do-ro-ri'],
    ['có thông tin đăng nhập', 1, 'https://nguoidung-do-ro-ri:MAT-KHAU-DO-RO-RI-5521@bnc.example.gov.vn'],
    ['có "@" với thông tin đăng nhập rỗng', 1, 'https://@bnc-do-ro-ri.example.gov.vn'],
    ['ký tự đại diện đứng một mình', 1, '*'],
    ['chuỗi "null"', 1, 'null'],
    ['không có scheme', 1, 'bnc-do-ro-ri.example.gov.vn'],
    ['bắt đầu bằng //', 1, '//bnc-do-ro-ri.example.gov.vn'],
    ['thiếu //', 1, 'https:bnc-do-ro-ri.example.gov.vn'],
    ['scheme ftp', 1, 'ftp://bnc-do-ro-ri.example.gov.vn'],
    ['scheme ws', 1, 'ws://bnc-do-ro-ri.example.gov.vn'],
    ['scheme file', 1, 'file:///duong-dan-do-ro-ri'],
    ['scheme javascript', 1, 'javascript:alert(document.domain)'],
    ['origin dạng blob', 1, 'blob:https://bnc-do-ro-ri.example.gov.vn/1b9d6bcd'],
    ['tên máy viết hoa', 1, 'https://BNC-DO-RO-RI.example.gov.vn'],
    ['scheme viết hoa', 1, 'HTTPS://bnc-do-ro-ri.example.gov.vn'],
    ['cổng mặc định của https ghi tường minh (:443)', 1, 'https://bnc-do-ro-ri.example.gov.vn:443'],
    ['cổng mặc định của http ghi tường minh (:80)', 1, 'http://bnc-do-ro-ri.example.gov.vn:80'],
    ['cổng có số 0 ở đầu', 1, 'http://localhost-do-ro-ri:03000'],
    ['cổng ngoài khoảng', 1, 'https://bnc-do-ro-ri.example.gov.vn:65536'],
    ['cổng không phải số', 1, 'https://bnc-do-ro-ri.example.gov.vn:cong'],
    ['tên miền Unicode chưa đổi sang punycode', 1, 'https://bộ-nội-chính-dò-rò-rỉ.vn'],
    ['punycode viết hoa', 1, 'https://XN--80AK6AA92E.com'],
    ['IPv4 dạng không chuẩn', 1, 'http://0x7f.0.0.1:3000'],
    ['IPv6 dạng dài', 1, 'http://[0:0:0:0:0:0:0:1]:3000'],
    ['khoảng trắng bên trong', 1, 'https://bnc do ro ri.example.gov.vn'],
    ['hai origin cách nhau bằng khoảng trắng', 1, 'https://a-do-ro-ri.example https://b-do-ro-ri.example'],
    ['hai origin cách nhau bằng dấu chấm phẩy', 1, 'https://a-do-ro-ri.example;https://b-do-ro-ri.example'],
    ['hai origin cách nhau bằng xuống dòng', 1, 'https://a-do-ro-ri.example\nhttps://b-do-ro-ri.example'],
    ['có dấu nháy bao quanh', 1, '"https://bnc-do-ro-ri.example.gov.vn"'],
    ['ký tự zero-width ở cuối', 1, 'https://bnc-do-ro-ri.example.gov.vn\u200b'],
    ['chuỗi rỗng', 1, ''],
    ['chỉ khoảng trắng', 1, '   '],
    ['chỉ dấu phẩy', 1, ','],
    ['phần tử rỗng ở đầu', 1, ',https://bnc-do-ro-ri.example.gov.vn'],
    ['phần tử rỗng ở cuối (dấu phẩy thừa)', 2, 'https://bnc-do-ro-ri.example.gov.vn,'],
    ['phần tử rỗng ở giữa', 2, 'https://a-do-ro-ri.example,,https://b-do-ro-ri.example'],
    ['phần tử thứ 2 có "/" cuối', 2, 'https://a-do-ro-ri.example,https://b-do-ro-ri.example/'],
    ['phần tử thứ 3 sai (hai phần tử đầu hợp lệ)', 3, 'https://a-do-ro-ri.example,https://b-do-ro-ri.example,localhost-do-ro-ri:3000'],
    ['phần tử thứ 5 sai', 5, 'https://a1.example,https://a2.example,https://a3.example,https://a4.example,https://A5-DO-RO-RI.example'],
    ['phần tử sai đứng sau phần tử trùng (vị trí tính theo danh sách gốc)', 3, 'https://a-do-ro-ri.example,https://a-do-ro-ri.example,khong-hop-le-do-ro-ri'],
  ];

  it.each(INVALID)('%s → từ chối, nêu "phần tử thứ %i"', async (_name, position, value) => {
    const err = await loadError({ APP_ORIGIN: value });
    expect(err.message.startsWith(HEADER)).toBe(true);
    expect(err.message).toContain('  - APP_ORIGIN: ');
    expect(err.message).toContain(`phần tử thứ ${position} không hợp lệ`);
    for (let other = 1; other <= 6; other += 1) if (other !== position) expect(err.message).not.toContain(`phần tử thứ ${other} `);
    // Thông báo nêu dạng đúng, bằng tiếng Việt, và tự nói rõ là không in lại giá trị.
    expect(err.message).toMatch(/scheme:\/\/máy\[:cổng\]/);
    expect(err.message).toMatch(/không in lại giá trị/);
    // KHÔNG lặp lại giá trị cấu hình — cả nguyên vẹn lẫn từng mảnh có nghĩa (tên máy, đường dẫn, mật khẩu trong userinfo…).
    for (const piece of fragments(value)) expect(err.message.includes(piece), `thông báo lặp lại mảnh "${piece.slice(0, 12)}…"`).toBe(false);
    expect(err.message).not.toMatch(/do-ro-ri|DO-RO-RI|dò-rò-rỉ/);
    expect(String(err.stack)).not.toMatch(/do-ro-ri|DO-RO-RI|dò-rò-rỉ/);
  });

  it('hơn 5 origin (sau khi loại trùng) → từ chối, chỉ nêu số lượng, không in origin nào', async () => {
    const six = ['https://a1-do-ro-ri.example', 'https://a2-do-ro-ri.example', 'https://a3-do-ro-ri.example', 'https://a4-do-ro-ri.example', 'https://a5-do-ro-ri.example', 'https://a6-do-ro-ri.example'];
    const err = await loadError({ APP_ORIGIN: six.join(',') });
    expect(err.message).toBe(`${HEADER}\n  - APP_ORIGIN: tối đa 5 origin (đang có 6)`);
    const nine = await loadError({ APP_ORIGIN: [...six, 'https://a7-do-ro-ri.example', 'https://a8-do-ro-ri.example', 'https://a1-do-ro-ri.example'].join(' , ') });
    expect(nine.message).toBe(`${HEADER}\n  - APP_ORIGIN: tối đa 5 origin (đang có 8)`);
    expect(nine.message).not.toMatch(/do-ro-ri/);
  });

  it('lỗi ở APP_ORIGIN cùng lúc với lỗi ở biến khác: mỗi biến một dòng, không dòng nào in giá trị', async () => {
    const err = await loadError({ APP_ORIGIN: 'https://ok-do-ro-ri.example,https://nguoidung:BI-MAT-DO-RO-RI-7781@x-do-ro-ri.example', LOGIN_MAX_FAILURES: 'khong-phai-so-do-ro-ri' });
    expect(err.message.startsWith(HEADER)).toBe(true);
    expect(err.message).toContain('APP_ORIGIN: phần tử thứ 2 không hợp lệ');
    expect(err.message).toContain('LOGIN_MAX_FAILURES');
    expect(err.message).not.toMatch(/do-ro-ri|DO-RO-RI/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('[SEC-008 — đã sửa, hồi quy 45(a)] "không ký tự đại diện": phần tử có dấu * trong tên máy phải bị TỪ CHỐI KHỞI ĐỘNG', () => {
  /**
   * ĐÃ SỬA ở `223ad62` (quyết định 45(a): `isValidHostname`); 7 ca dưới đây đỏ ở lần 8, xanh từ lần 9.
   * Phát hiện ở lần 8: `new URL('https://*.example.com').origin === 'https://*.example.com'` (chuẩn URL coi `*` là ký tự
   * hợp lệ trong tên máy), nên phép thử `item === u.origin` của env.ts NHẬN các giá trị này như origin theo nghĩa đen.
   * Hệ quả là đóng (middleware so chuỗi chính xác — xem ca "phòng thủ theo chiều sâu" bên dưới), nhưng trái lời văn
   * quyết định 43 ("không ký tự đại diện… Sai định dạng → từ chối khởi động") và trái chính thông báo lỗi của env.ts:
   * người vận hành viết mẫu có `*` sẽ chỉ thấy lỗi 403 lúc đăng nhập, đúng tình trạng mà quyết định 43 muốn loại bỏ.
   */
  const WILDCARDS: Array<[string, number, string]> = [
    ['tên máy chỉ là *', 1, 'https://*'],
    ['mẫu tên miền con', 1, 'https://*.example.gov.vn'],
    ['* ở nhãn giữa', 1, 'https://bnc.*.gov.vn'],
    ['* trong một nhãn', 1, 'https://bnc-*.example.gov.vn'],
    ['* kèm cổng', 1, 'http://*:3000'],
    ['mẫu cho mọi Codespace (dạng dễ viết nhầm nhất ở bản thử)', 1, 'https://*-3000.app.github.dev,https://localhost:3000,http://localhost:3000'],
    ['* ở phần tử thứ 2', 2, 'https://bnc.example.gov.vn,https://*.example.gov.vn'],
  ];

  it.each(WILDCARDS)('%s → từ chối, nêu "phần tử thứ %i", không in lại giá trị', async (_name, position, value) => {
    const err = await loadError({ APP_ORIGIN: value });
    expect(err.message.startsWith(HEADER)).toBe(true);
    expect(err.message).toContain(`APP_ORIGIN: phần tử thứ ${position} không hợp lệ`);
    expect(err.message).not.toContain(value);
    expect(err.message).not.toMatch(/example\.gov\.vn|github\.dev/);
  });

  it('phòng thủ theo chiều sâu: dù danh sách có phần tử chứa *, middleware chỉ so chuỗi chính xác — không coi là mẫu', async () => {
    vi.resetModules();
    const actual = await vi.importActual<typeof import('@/models/env')>('@/models/env');
    const list = ['https://*.example.gov.vn', 'https://*', 'https://bnc.example.gov.vn'];
    vi.doMock('@/models/env', () => ({ env: { ...actual.env, APP_ORIGINS: list, APP_ORIGIN: list[0] } }));
    const { verifyLoginRequest } = await import('@/auth/middleware');
    const blocked = (origin: string): boolean => {
      const headers: Record<string, string> = { 'content-type': 'application/json', origin };
      const req = { method: 'POST', headers, get: (n: string) => headers[n.toLowerCase()], is: (t: string) => (headers['content-type'] === t ? t : false) } as unknown as Request;
      const next = vi.fn();
      verifyLoginRequest(req, {} as Response, next as unknown as NextFunction);
      return next.mock.calls[0]![0] !== undefined;
    };
    // Origin thật mà "mẫu" lẽ ra khớp nếu được hiểu là ký tự đại diện → vẫn bị chặn.
    for (const origin of ['https://abc.example.gov.vn', 'https://evil.example', 'https://x.y.example.gov.vn', 'https://example.gov.vn', 'http://localhost:3000']) expect(blocked(origin), origin).toBe(true);
    // Chỉ chuỗi giống hệt từng phần tử mới qua.
    expect(blocked('https://bnc.example.gov.vn')).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------
describe('45(a) — tên máy phải là tên DNS viết thường hoặc IPv6 trong ngoặc vuông; dạng khác → từ chối khởi động, không in giá trị', () => {
  /** [mô tả, vị trí phần tử sai, giá trị]. Tên máy mang dấu "do-ro-ri" để dò việc thông báo lặp lại giá trị. */
  const BAD_HOSTS: Array<[string, number, string]> = [
    ['dấu gạch dưới trong nhãn', 1, 'https://bnc_do-ro-ri.example.gov.vn'],
    ['nhãn bắt đầu bằng gạch dưới', 1, 'https://_do-ro-ri.example.gov.vn'],
    ['giữ chỗ chưa thay ({ten})', 1, 'https://{ten}-do-ro-ri-3000.app.github.dev'],
    ['nhãn rỗng ở giữa (hai dấu chấm liền)', 1, 'https://bnc-do-ro-ri..example.gov.vn'],
    ['nhãn bắt đầu bằng dấu gạch ngang', 1, 'https://-do-ro-ri.example.gov.vn'],
    ['nhãn kết thúc bằng dấu gạch ngang', 1, 'https://do-ro-ri-.example.gov.vn'],
    ['dấu chấm cuối tên máy', 1, 'https://bnc-do-ro-ri.example.gov.vn.'],
    ['dấu chấm cuối sau localhost', 1, 'http://localhost-do-ro-ri.:3000'],
    ['dấu chấm đầu tên máy', 1, 'https://.bnc-do-ro-ri.example.gov.vn'],
    ['nhãn dài 64 ký tự', 1, `https://${'a'.repeat(64)}.do-ro-ri.example`],
    ['tên máy dài 254 ký tự', 1, `https://${H254}`],
    ...['!', '$', '&', "'", '(', ')', '+', ';', '=', '~', '`', '|', '{', '}', '"', '^'].map((ch): [string, number, string] => [`ký tự ${JSON.stringify(ch)} trong tên máy`, 1, `https://bnc${ch}do-ro-ri.example.gov.vn`]),
    ['mã hóa phần trăm trong tên máy', 1, 'https://bnc%2edo-ro-ri.example.gov.vn'],
    ['chữ toàn chiều rộng (bộ phân tích URL sẽ đổi thành ASCII)', 1, 'https://ｂｎｃ-do-ro-ri.example.gov.vn'],
    ['dấu gạch nối mềm (ký tự ẩn) trong tên máy', 1, 'https://bnc\u00ad-do-ro-ri.example.gov.vn'],
    ['dấu chấm kiểu Đông Á', 1, 'https://bnc-do-ro-ri。example.gov.vn'],
    ['IPv4 viết tắt', 1, 'http://127.1:3000'],
    ['IPv4 dạng một số nguyên', 1, 'http://2130706433:3000'],
    ['IPv4 dạng bát phân', 1, 'http://0177.0.0.1:3000'],
    ['IPv4 có dấu chấm cuối', 1, 'http://127.0.0.1.:3000'],
    ['IPv4 thừa một nhóm', 1, 'http://1.2.3.4.5:3000'],
    ['IPv4 có nhóm ngoài khoảng', 1, 'http://999.1.1.1:3000'],
    ['tên máy chỉ là một số', 1, 'https://3000'],
    ['IPv6 có zone (%25)', 1, 'http://[fe80::1%25eth0]:3000'],
    ['IPv6 có zone (%)', 1, 'http://[fe80::1%eth0]:3000'],
    ['IPv6 ánh xạ IPv4 viết dạng chấm (chưa chuẩn hóa)', 1, 'http://[::ffff:1.2.3.4]:3000'],
    ['IPv6 viết hoa', 1, 'http://[2001:DB8::1]:3000'],
    ['IPv6 thiếu ngoặc đóng', 1, 'http://[::1:3000'],
    ['IPv6 không có ngoặc', 1, 'http://::1'],
    ['ngoặc vuông rỗng', 1, 'http://[]:3000'],
    ['IPvFuture', 1, 'http://[v1.fe80::a]:3000'],
    ['IPv4 trong ngoặc vuông', 1, 'http://[1.2.3.4]:3000'],
    ['IPv6 nối thêm tên miền', 1, 'http://[::1].do-ro-ri.example:3000'],
    ['tên máy sai đứng thứ 2', 2, 'https://bnc.example.gov.vn,https://bnc_do-ro-ri.example.gov.vn'],
    ['dấu chấm cuối ở phần tử thứ 3', 3, 'https://a.example.gov.vn,https://b.example.gov.vn,https://do-ro-ri.example.gov.vn.'],
    ['ca Leader thử trên Docker: phần tử thứ 4 là mẫu cho mọi Codespace', 4, 'https://ten-gia-3000.app.github.dev,https://localhost:3000,http://localhost:3000,https://*.app.github.dev'],
  ];

  it.each(BAD_HOSTS)('%s → từ chối, nêu "phần tử thứ %i"', async (_name, position, value) => {
    const err = await loadError({ APP_ORIGIN: value });
    expect(err.message.startsWith(HEADER)).toBe(true);
    expect(err.message).toContain(`  - APP_ORIGIN: phần tử thứ ${position} không hợp lệ`);
    for (let other = 1; other <= 6; other += 1) if (other !== position) expect(err.message).not.toContain(`phần tử thứ ${other} `);
    expect(err.message).toMatch(/không in lại giá trị/);
    for (const piece of fragments(value)) expect(err.message.includes(piece), `thông báo lặp lại mảnh "${piece.slice(0, 12)}…"`).toBe(false);
    expect(err.message).not.toMatch(/do-ro-ri|github\.dev|\[::|fe80|2001/);
    expect(String(err.stack)).not.toMatch(/do-ro-ri/);
  });

  it('mọi phần tử được nhận đều có tên máy đúng dạng của quyết định 45(a) (kiểm trên toàn bộ bảng giá trị hợp lệ và không hợp lệ của tệp này)', async () => {
    const LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
    const specHostOk = (host: string): boolean => (host.startsWith('[') ? /^\[[0-9a-f:]+\]$/.test(host) : host.length <= 253 && host.split('.').every((l) => LABEL.test(l)));
    let accepted = 0;
    for (const [, , value] of BAD_HOSTS) {
      vi.stubEnv('APP_ORIGIN', value);
      vi.resetModules();
      let origins: readonly string[] = [];
      try {
        origins = (await import('@/models/env')).env.APP_ORIGINS;
      } catch {
        origins = [];
      }
      accepted += origins.length;
      for (const o of origins) expect(specHostOk(new URL(o).hostname), 'origin được nhận phải có tên máy đúng dạng').toBe(true);
    }
    expect(accepted).toBe(0);
  });
});

// ---------------------------------------------------------------------------------------------
describe('45(b) — ranh giới số lượng origin: đúng 1 → còn ngoại lệ same-site; 2, 3, 5 → same-site luôn bị chặn', () => {
  /** Gọi thẳng middleware với `env.APP_ORIGINS` giả lập (phần còn lại của env là thật). Trả về lỗi truyền cho next(), hoặc undefined. */
  async function middlewareWith(list: string[]): Promise<(handler: 'login' | 'write', headers: Record<string, string>) => { blocked: boolean; reasons: unknown[] }> {
    vi.resetModules();
    const actual = await vi.importActual<typeof import('@/models/env')>('@/models/env');
    vi.doMock('@/models/env', () => ({ env: { ...actual.env, APP_ORIGINS: list, APP_ORIGIN: list[0] } }));
    const { verifyLoginRequest, csrfProtection } = await import('@/auth/middleware');
    return (handler, headers) => {
      const token = 'T'.repeat(43);
      const lower: Record<string, string> = Object.fromEntries(Object.entries({ 'content-type': 'application/json', 'x-csrf-token': token, ...headers }).map(([k, v]) => [k.toLowerCase(), v]));
      const reasons: unknown[] = [];
      const log = { warn: (obj: { reason?: unknown }) => void reasons.push(obj.reason) };
      const req = { method: 'POST', headers: lower, get: (n: string) => lower[n.toLowerCase()], is: (t: string) => (lower['content-type'] === t ? t : false), auth: { csrfToken: token }, log } as unknown as Request;
      const next = vi.fn();
      (handler === 'login' ? verifyLoginRequest : csrfProtection)(req, {} as Response, next as unknown as NextFunction);
      expect(next).toHaveBeenCalledTimes(1);
      return { blocked: next.mock.calls[0]![0] !== undefined, reasons };
    };
  }
  const A = 'https://bnc.example.gov.vn';
  const LISTS: Array<[number, string[]]> = [
    [1, [A]],
    [2, [A, 'https://localhost:3000']],
    [3, ['https://ten-gia-3000.app.github.dev', 'https://localhost:3000', 'http://localhost:3000']],
    [5, [A, 'https://a2.example', 'https://a3.example', 'https://a4.example', 'https://a5.example']],
  ];

  it.each(LISTS)('danh sách %i origin: same-site + Origin thuộc danh sách', async (n, list) => {
    const run = await middlewareWith(list);
    for (const handler of ['login', 'write'] as const) {
      for (const origin of list) {
        const sameSite = run(handler, { Origin: origin, 'Sec-Fetch-Site': 'same-site' });
        if (n === 1) {
          expect(sameSite, `${handler} ${origin}`).toEqual({ blocked: false, reasons: [] });
        } else {
          expect(sameSite, `${handler} ${origin}`).toEqual({ blocked: true, reasons: ['cross-site'] });
        }
        // Các ô không đổi ở mọi kích thước danh sách.
        expect(run(handler, { Origin: origin }).blocked).toBe(false);
        expect(run(handler, { Origin: origin, 'Sec-Fetch-Site': 'same-origin' }).blocked).toBe(false);
        expect(run(handler, { Origin: origin, 'Sec-Fetch-Site': 'none' }).blocked).toBe(false);
        expect(run(handler, { Origin: origin, 'Sec-Fetch-Site': 'cross-site' })).toEqual({ blocked: true, reasons: ['cross-site'] });
      }
      expect(run(handler, { 'Sec-Fetch-Site': 'same-site' })).toEqual({ blocked: true, reasons: ['cross-site'] });
      expect(run(handler, { Origin: 'https://ke-xau-8080.app.github.dev', 'Sec-Fetch-Site': 'same-site' })).toEqual({ blocked: true, reasons: ['origin-not-allowed'] });
      expect(run(handler, {}).blocked).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('43 — điểm vào thật từ chối khởi động khi APP_ORIGIN sai (tiến trình con, không kết nối CSDL nào)', () => {
  const TSX = path.join(PROJECT_ROOT, 'node_modules', '.bin', 'tsx');
  const EMPTY_ENV = path.join(PROJECT_ROOT, 'tests', 'setup', 'empty.env');
  /** Chuỗi kết nối GIẢ, KHÔNG có mật khẩu, trỏ tới tên miền `.invalid`. */
  const FAKE = { host: 'csdl-kiem-toan-lan-8.invalid', db: 'tencsdl_gia' };
  const fakeDbUrl = `postgresql://${FAKE.host}:5432/${FAKE.db}`;

  function run(entry: string, vars: Record<string, string>): { code: number | null; signal: NodeJS.Signals | null; output: string } {
    const r = spawnSync(TSX, [entry], {
      cwd: PROJECT_ROOT,
      encoding: 'utf8',
      timeout: 45_000,
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', DOTENV_CONFIG_PATH: EMPTY_ENV, DOTENV_CONFIG_QUIET: 'true', PORT: '39478', DATABASE_URL: fakeDbUrl, ...vars },
    });
    return { code: r.status, signal: r.signal, output: `${r.stdout ?? ''}\n${r.stderr ?? ''}` };
  }

  it.each([
    ['production, phần tử thứ 2 có "/" cuối', { NODE_ENV: 'production', APP_ORIGIN: 'https://bnc-do-ro-ri.example.gov.vn,https://localhost-do-ro-ri:3000/' }, 'phần tử thứ 2 không hợp lệ'],
    ['production, có thông tin đăng nhập', { NODE_ENV: 'production', APP_ORIGIN: 'https://nguoidung:BI-MAT-DO-RO-RI-3391@bnc-do-ro-ri.example.gov.vn' }, 'phần tử thứ 1 không hợp lệ'],
    ['development, 6 origin', { NODE_ENV: 'development', APP_ORIGIN: [1, 2, 3, 4, 5, 6].map((i) => `https://a${i}-do-ro-ri.example`).join(',') }, 'tối đa 5 origin (đang có 6)'],
    ['[45a] production, phần tử thứ 4 có ký tự đại diện', { NODE_ENV: 'production', APP_ORIGIN: 'https://ten-do-ro-ri-3000.app.github.dev,https://localhost:3000,http://localhost:3000,https://*.do-ro-ri.app.github.dev' }, 'phần tử thứ 4 không hợp lệ'],
    ['[45a] production, tên máy có dấu gạch dưới', { NODE_ENV: 'production', APP_ORIGIN: 'https://bnc_do-ro-ri.example.gov.vn' }, 'phần tử thứ 1 không hợp lệ'],
  ] as Array<[string, Record<string, string>, string]>)(
    'máy chủ (src/api/server.ts), %s → thoát mã khác 0, nêu lý do, không in giá trị, không lắng nghe',
    (_name, vars, reason) => {
      const r = run('src/api/server.ts', vars);
      expect(r.signal).toBeNull();
      expect(r.code).not.toBeNull();
      expect(r.code).not.toBe(0);
      expect(r.output).toContain(HEADER);
      expect(r.output).toContain(`APP_ORIGIN: ${reason}`);
      expect(r.output).not.toMatch(/do-ro-ri|DO-RO-RI/);
      expect(r.output).not.toContain(FAKE.host);
      expect(r.output).not.toContain('API đang lắng nghe');
    },
    60_000,
  );
});
