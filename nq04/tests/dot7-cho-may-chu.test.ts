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

  // D9-04 (Thấp, `frontend`, ĐÃ SỬA): Retry-After từng không có trần; trên Chrome, trang Sao lưu đang hỏi lại mà nhận 429 kèm
  // Retry-After: 2147484 hoặc Infinity thì gọi khoảng 1.500 lượt trong 10 giây. Nay chỉ nhận số hữu hạn lớn hơn 0 và kẹp
  // trong khoảng 1 giây đến 15 phút (máy chủ của hệ thống không bao giờ gửi quá 900 giây).
  it('D9-04: Retry-After hữu hạn được kẹp trong khoảng 1 giây đến 15 phút; vô hạn và NaN dùng mức mặc định', async () => {
    for (const [giay, ms] of [
      ['0.001', 1_000],
      ['0.5', 1_000],
      ['1', 1_000],
      ['1.5', 1_500],
      ['899', 899_000],
      ['900', 900_000],
      ['901', 900_000],
      ['3600', 900_000],
      ['86400', 900_000],
      ['2147484', 900_000],
      ['99999999999', 900_000],
      ['1e30', 900_000],
      ['0x10', 16_000],
      [' 30 ', 30_000],
    ] as const) {
      const loi = await loiKhi(429, than429, { 'Retry-After': giay });
      expect(choTheoMayChu(loi), `Retry-After: ${giay}`).toBe(ms);
    }
    for (const giaTri of ['Infinity', '-Infinity', '+Infinity', 'NaN', '1e999', '-1e999']) {
      const loi = await loiKhi(429, than429, { 'Retry-After': giaTri });
      expect(choTheoMayChu(loi), `Retry-After: ${giaTri}`).toBe(60_000);
    }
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

// Ba ghi nhận của kiểm toán ở lượt D9-04, đã sửa cùng lượt (đo trên trình duyệt thật ghi ở AUDIT.md đợt 7). Ở đây ghim
// thứ tự trong mã để lần sửa sau không vô tình đảo lại.
describe('Bản nháp: thân trả lời sai dạng là chưa đọc được; câu hết phiên không nói như đã lưu', () => {
  const ma = doc('src/hooks/use-ban-nhap.ts');
  it('kiểm thân trả lời TRƯỚC khi đánh dấu đã đọc; đọc hỏng thì bỏ dấu để "Thử lại" đọc lại thật', () => {
    const doan = ma.slice(ma.indexOf('.get<BanNhap>(duong'), ma.indexOf('.finally(() => clearTimeout(quaGio))'));
    const kiem = doan.indexOf('if (!laBanNhap(b)) throw');
    expect(kiem).toBeGreaterThan(0);
    expect(kiem).toBeLessThan(doan.indexOf('docDuoc();'));
    expect(doan).toMatch(/else \{\s*daDoc\.current = null;[^\n]*\n\s*setKetQuaDoc\(\{ khoa, loi: e \}\);/);
    expect(doan).toContain("if (e instanceof ApiError && e.status === 404 && e.code === 'NOT_FOUND') docDuoc();");
    // Lệnh ghi vẫn bị chặn khi chưa đọc được khóa đang mở.
    expect(ma).toMatch(/const gui = useCallback\(\s*\(s: string\) => \{\s*chuaGui\.current = null;\s*if \(daDoc\.current !== khoa\) return;/);
  });

  it('đổi "Loại": không xóa bản nháp loại cũ lúc đổi; chỉ xóa sau khi lượt ghi sang khóa mới đã xong', () => {
    const bieu = doc('src/components/tai-san/bieu-muc.tsx');
    const chon = bieu.slice(bieu.indexOf('<OChon nhan="Loại"'), bieu.indexOf('<option value="NHA_DAT">'));
    expect(chon).not.toMatch(/nhap\.(xoa|quen)\(/);
    const gui = ma.slice(ma.indexOf('const gui = useCallback('), ma.indexOf('const xoa = useCallback('));
    expect(gui.indexOf('boKhoaCu();')).toBeGreaterThan(gui.indexOf('await api.put<BanNhap>(duong'));
    expect(gui.indexOf('boKhoaCu();')).toBeLessThan(gui.indexOf('} catch (e) {'));
  });

  it('tự đăng xuất: biểu còn nội dung chưa lên được máy chủ thì câu hết phiên là "có thể chưa kịp lưu"', () => {
    expect(ma).toMatch(/dangKyLuuNgay\(async \(\) => \{\s*const conGo = moi\.current\.chuoi !== null;\s*return \(await luuNgay\(\)\) \|\| !conGo;/);
    const so = doc('app/lib/ban-nhap-da-luu.ts');
    expect(so).toContain('.then((kq) => kq.includes(false))');
    expect(so).toContain("if (chuaKip || khoaLoi.size > 0) return ' Nội dung gõ trong vài giây cuối có thể chưa kịp lưu.';");
  });
});
