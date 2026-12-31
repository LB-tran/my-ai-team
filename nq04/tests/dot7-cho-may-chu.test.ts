// Đợt 7: trình duyệt hiểu câu "chờ" của máy chủ thế nào (app/lib/api-client.ts, GIAO-DIEN.md đợt 7).
//   1. Chỉ mã 429 mới là "chờ" (khung vàng "Chờ một lát"); mọi lỗi thật (400, 401, 403, 404, 409, 413, 423, 500...) giữ
//      nguyên là lỗi, kể cả khi lớp đứng trước gắn kèm Retry-After.
//   2. Câu trong khung là nguyên văn máy chủ; thẻ HTML trong câu chỉ là chữ.
//   3. Retry-After lạ (thiếu, 0, âm, không phải số, ngày tháng) không làm trình duyệt gọi lại ngay: chờ mặc định 60 giây.
//   4. Retry-After rất lớn hoặc vô hạn (lớp đứng trước trả sai) không được biến thành khoảng chờ mà đồng hồ hẹn giờ của
//      trình duyệt không chứa nổi: setTimeout nhận quá 2.147.483.647 ms thì CHẠY NGAY, thành vòng gọi lại liên tục.
// api-client chạy với fetch giả (không cần trình duyệt).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api, biGioiHan, choTheoMayChu, thongDiepLoi } from '@app/lib/api-client';

const GOC = path.resolve(import.meta.dirname, '..');
const doc = (tep: string): string => readFileSync(path.join(GOC, tep), 'utf8');

/** Gọi một lệnh qua api-client khi máy chủ (giả) trả đúng mã, thân và header đã cho; trả lỗi bắt được. */
async function loiKhi(status: number, than: unknown, headers: Record<string, string> = {}): Promise<unknown> {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(typeof than === 'string' ? than : JSON.stringify(than), { status, headers })),
  );
  try {
    await api.get('/ky', { boQuaXuLyChung: true });
  } catch (e) {
    return e;
  }
  throw new Error('lệnh gọi lẽ ra phải hỏng');
}
const CAU_429 = 'Thao tác quá nhanh. Chờ khoảng 3 phút rồi thử lại.';
const than429 = { error: { code: 'RATE_LIMITED', message: CAU_429 } };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Chỉ 429 là "chờ"; lỗi thật giữ nguyên là lỗi', () => {
  it('429 của máy chủ: là "chờ", câu giữ nguyên văn, khoảng chờ lấy từ Retry-After (giây)', async () => {
    for (const [giay, ms] of [
      ['1', 1_000],
      ['60', 60_000],
      ['180', 180_000],
      ['900', 900_000],
    ] as const) {
      const loi = await loiKhi(429, than429, { 'Retry-After': giay });
      expect(loi).toBeInstanceOf(ApiError);
      expect(biGioiHan(loi)).toBe(true);
      expect(thongDiepLoi(loi)).toBe(CAU_429);
      expect((loi as ApiError).code).toBe('RATE_LIMITED');
      expect(choTheoMayChu(loi), giay).toBe(ms);
    }
  });

  it.each([400, 401, 403, 404, 409, 413, 422, 423, 500, 502, 503])('mã %i kèm Retry-After: 120 vẫn là lỗi, không phải "chờ"', async (status) => {
    const loi = await loiKhi(status, { error: { code: 'MA_NAO_DO', message: 'Câu của máy chủ.' } }, { 'Retry-After': '120' });
    expect(biGioiHan(loi)).toBe(false);
    expect(choTheoMayChu(loi)).toBe(0);
    expect(thongDiepLoi(loi)).toBe('Câu của máy chủ.');
  });

  it('câu tạm khóa 15 phút (401 ACCOUNT_TEMP_LOCKED) và mất mạng không phải "chờ"', async () => {
    const khoa = await loiKhi(401, { error: { code: 'ACCOUNT_TEMP_LOCKED', message: 'Tài khoản tạm khóa 15 phút.' } });
    expect([biGioiHan(khoa), choTheoMayChu(khoa)]).toEqual([false, 0]);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    const mang = await api.get('/ky').catch((e: unknown) => e);
    expect(mang).toBeInstanceOf(ApiError);
    expect([(mang as ApiError).status, biGioiHan(mang), choTheoMayChu(mang)]).toEqual([0, false, 0]);
    // Thứ không phải ApiError cũng không bao giờ là "chờ".
    for (const la of [null, undefined, 'chuỗi', new Error('x'), { status: 429 }]) expect([biGioiHan(la), choTheoMayChu(la)]).toEqual([false, 0]);
  });

  it('429 do lớp đứng trước trả (thân HTML hoặc rỗng): vẫn là "chờ", dùng câu mặc định, không lấy HTML làm câu', async () => {
    for (const than of ['<html><body><h1>429 Too Many Requests</h1></body></html>', '', 'null', '{"error":{}}']) {
      const loi = await loiKhi(429, than, { 'Content-Type': 'text/html' });
      expect(biGioiHan(loi)).toBe(true);
      expect((loi as ApiError).code).toBe('RATE_LIMITED');
      expect(thongDiepLoi(loi)).toBe('Thao tác quá nhiều lần. Chờ ít phút rồi thử lại.');
      expect(choTheoMayChu(loi)).toBe(60_000);
    }
  });

  it('câu có thẻ HTML được giữ là chữ; khung "Chờ một lát" in câu bằng nút chữ của React, không chèn HTML', async () => {
    const cau = '<img src=x onerror=alert(1)> Chờ khoảng 2 phút <b>rồi</b> thử lại.';
    const loi = await loiKhi(429, { error: { code: 'RATE_LIMITED', message: cau } }, { 'Retry-After': '120' });
    expect(thongDiepLoi(loi)).toBe(cau);
    const khung = doc('src/components/ui/quan-tri.tsx');
    const than = khung.slice(khung.indexOf('export function ThongBaoGioiHan('), khung.indexOf('export function ThongBaoGioiHan(') + 900);
    expect(than).toMatch(/<ThongBao loai="canh" nhan="Chờ một lát">\s*\{cau\}/);
    for (const tep of ['src/components/ui/quan-tri.tsx', 'src/components/ui/trang-trang-thai.tsx', 'src/components/chung/bao-loi.tsx', 'src/components/chung/cho-ban-nhap.tsx', 'src/components/chung/tai-du-lieu.tsx']) {
      expect(doc(tep), tep).not.toMatch(/dangerouslySetInnerHTML=|\.innerHTML\s*=|insertAdjacentHTML/);
    }
  });

  it('mọi nơi quyết định "vàng hay đỏ" đều hỏi biGioiHan (mã 429), không tự so chữ trong câu', () => {
    expect(doc('app/lib/api-client.ts')).toContain('export const biGioiHan = (loi: unknown): boolean => loi instanceof ApiError && loi.status === 429;');
    expect(doc('src/components/chung/bao-loi.tsx')).toContain('if (biGioiHan(loi)) return <ThongBaoGioiHan cau={cau} />;');
    expect(doc('src/components/chung/cho-ban-nhap.tsx')).toMatch(/\) : biGioiHan\(loiDoc\) \? \(\s*<ThongBaoGioiHan /);
    expect(doc('src/components/chung/tai-du-lieu.tsx').match(/gioiHan=\{biGioiHan\(q\.error\)\}/g)).toHaveLength(2);
    expect(doc('src/pages/dang-nhap.tsx')).toContain('biGioiHan(loi) ? <ThongBaoGioiHan cau={cauLoi(loi)} /> : <ThongBao loai="loi">{cauLoi(loi)}</ThongBao>');
  });
});

describe('Retry-After lạ', () => {
  it.each([
    ['không có header', undefined],
    ['rỗng', ''],
    ['0', '0'],
    ['âm', '-5'],
    ['âm rất lớn', '-99999999999'],
    ['chữ', 'abc'],
    ['NaN', 'NaN'],
    ['ngày tháng', 'Wed, 30 Dec 2026 20:00:00 GMT'],
    ['số kèm chữ', '120 giây'],
    ['hai giá trị', '5, 10'],
  ])('%s: chờ mặc định 60 giây, không gọi lại ngay', async (_nhan, giaTri) => {
    const loi = await loiKhi(429, than429, giaTri === undefined ? {} : { 'Retry-After': giaTri });
    expect(biGioiHan(loi)).toBe(true);
    expect(choTheoMayChu(loi)).toBe(60_000);
  });

  // Trình duyệt giữ khoảng hẹn giờ bằng số nguyên 32 bit: quá 2.147.483.647 ms thì chạy ngay. Các nơi dùng khoảng chờ
  // này để hẹn giờ: tự lưu bản nháp (src/hooks/use-ban-nhap.ts), hỏi lại lúc đang sao lưu (src/pages/quan-tri/sao-luu.tsx).
  const TRAN_HEN_GIO = 2_147_483_647;
  it.each([
    ['vừa quá sức chứa của đồng hồ hẹn giờ (2.147.484 giây)', '2147484'],
    ['99.999.999.999 giây', '99999999999'],
    ['1e30', '1e30'],
    ['Infinity', 'Infinity'],
  ])('%s: khoảng chờ phải hữu hạn và nằm trong sức chứa của setTimeout', async (_nhan, giaTri) => {
    const loi = await loiKhi(429, than429, { 'Retry-After': giaTri });
    const cho = choTheoMayChu(loi);
    expect(Number.isFinite(cho), `Retry-After: ${giaTri} cho khoảng chờ ${cho} ms`).toBe(true);
    expect(cho, `Retry-After: ${giaTri}`).toBeGreaterThan(0);
    expect(cho, `Retry-After: ${giaTri}`).toBeLessThanOrEqual(TRAN_HEN_GIO);
  });

  it('các nơi hẹn giờ theo khoảng chờ của máy chủ: đúng ba chỗ đã biết (thêm chỗ mới thì phải xét lại trần)', () => {
    const dung: string[] = [];
    for (const tep of ['src/hooks/use-ban-nhap.ts', 'src/hooks/use-het-phien.ts', 'src/pages/quan-tri/sao-luu.tsx', 'src/pages/tai-san-don-vi.tsx']) {
      const so = doc(tep).match(/choTheoMayChu\(/g)?.length ?? 0;
      dung.push(`${tep}:${so}`);
    }
    expect(dung).toEqual(['src/hooks/use-ban-nhap.ts:1', 'src/hooks/use-het-phien.ts:1', 'src/pages/quan-tri/sao-luu.tsx:1', 'src/pages/tai-san-don-vi.tsx:1']);
  });
});
