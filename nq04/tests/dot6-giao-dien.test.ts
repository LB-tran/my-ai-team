// Đợt 6, phần 2 (ARCHITECTURE.md mục 21.8, 21.11 điểm 4 và 7, 21.14 điểm 8): phần giao diện kiểm được ở mức mã.
//
// Điều phải giữ:
//   1. Bộ hiển thị hướng dẫn chỉ tạo phần tử thuộc tập con cho phép; chữ lạ (thẻ HTML, liên kết, ảnh, mã chạy)
//      hiện nguyên văn; không thuộc tính nào ngoài vài thuộc tính của bảng; chuỗi rất dài không làm treo.
//   2. Năm bản hướng dẫn chỉ dùng tập con đó; trang /huong-dan của từng quyền chỉ hiện bản của quyền ấy; neo mục lục
//      không trùng nhau, không trùng id của khung trang.
//   3. Nhật ký: mười hai mã của đợt 6 và mọi khóa chi tiết mà máy chủ ghi đều có chữ tiếng Việt; phần "Trước", "Sau"
//      thu gọn; không JSON thô, không khóa kỹ thuật, không mã nội bộ ở cột Đối tượng.
//   4. Tệp giao diện không có style nội tuyến, không chèn HTML, không địa chỉ ngoài; không câu nào gõ cứng số của
//      danh mục (12 số chung, 10 việc chung, 79 việc...).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ChiTietNhatKy } from '@/components/chung/chi-tiet-nhat-ky';
import { chuChiTiet, chuDoiTuong, truongDoi } from '@/components/chung/chu-nhat-ky';
import { HienKhoi, tachKhoi, trongDong } from '@/components/huong-dan/markdown';
import type { KhoiChu } from '@/components/huong-dan/markdown';
import type { MucNhatKy, Quyen } from '@/core/kieu';
import { CAC_HANH_DONG, TEN_HANH_DONG } from '@/core/nhan';
import { choSaoLuuXong } from './helpers/bang-endpoint';
import { datNgayNghiepVu } from './helpers/dot-3';
import { NGAY_K, dungBoK } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import {
  MA_DOT_6,
  NGUONG_GOC_6,
  docDonViSua,
  goiAnO,
  goiAnViec,
  goiHienO,
  goiHienViec,
  goiSuaDonVi,
  goiSuaNguong,
  goiSuaO,
  goiSuaViec,
  thanSuaDonVi,
  thanSuaO,
  thanSuaViec,
  themO,
  themViec,
} from './helpers/dot-6';
import type { Khach } from './helpers/khach';

const quyenThu = vi.hoisted(() => ({ quyen: 'QUAN_TRI' as string }));
vi.mock('@app/lib/phien', () => ({ useToi: () => ({ quyen: quyenThu.quyen }) }));
vi.mock('@/hooks/use-trang', () => ({ useTrang: () => undefined }));

const GOC = path.resolve(__dirname, '..');
const doc = (tep: string): string => readFileSync(path.join(GOC, tep), 'utf8');
const BAN = ['don-vi', 'phong-2', 'lanh-dao', 'quan-tri', 'sao-luu-phuc-hoi'] as const;
const docBan = (ten: string): string => doc(`docs/huong-dan/${ten}.md`);

/** Mọi tệp mã dưới một thư mục. */
function tepDuoi(thuMuc: string, duoi = /\.(tsx?|css)$/): string[] {
  const ra: string[] = [];
  const di = (d: string): void => {
    for (const ten of readdirSync(path.join(GOC, d))) {
      const p = `${d}/${ten}`;
      if (statSync(path.join(GOC, p)).isDirectory()) di(p);
      else if (duoi.test(ten)) ra.push(p);
    }
  };
  di(thuMuc);
  return ra.sort();
}

/** Bỏ chú thích của tệp mã (đủ dùng cho phép quét chữ). */
const boChuThich = (ma: string): string => ma.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');

const THE_DUOC = new Set(['p', 'ul', 'ol', 'li', 'blockquote', 'strong', 'code', 'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td']);
const THUOC_TINH_DUOC = new Set(['class', 'role', 'aria-label', 'tabindex', 'scope', 'start']);

function hien(van: string): string {
  return tachKhoi(van)
    .map((k, i) =>
      k.loai === 'tieu'
        ? renderToStaticMarkup(createElement(`h${Math.max(2, k.cap)}`, null, trongDong(k.chu)))
        : renderToStaticMarkup(createElement(HienKhoi, { k, nhan: `Bảng ${i}` })),
    )
    .join('\n');
}
const cacThe = (html: string): string[] => [...html.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)/g)].map((m) => m[1]!.toLowerCase());
const cacThuocTinh = (html: string): string[] =>
  [...html.matchAll(/<[a-zA-Z][a-zA-Z0-9]*((?:\s+[a-zA-Z-]+(?:="[^"]*")?)*)\s*\/?>/g)].flatMap((m) => [...m[1]!.matchAll(/\s([a-zA-Z-]+)(?:=|\s|$)/g)].map((x) => x[1]!.toLowerCase()));

describe('Bộ hiển thị hướng dẫn (src/components/huong-dan/markdown.tsx)', () => {
  const XAU = [
    '<script>alert(1)</script>',
    '<img src=x onerror="alert(1)">',
    '<svg onload=alert(1)>',
    '<iframe src="http://example.invalid/"></iframe>',
    '<a href="javascript:alert(1)">bấm</a>',
    '[bấm](javascript:alert(1))',
    '[trang ngoài](http://example.invalid/)',
    '![ảnh](http://example.invalid/a.png)',
    '<http://example.invalid/>',
    'http://example.invalid/duong-dan',
    '<b>đậm bằng thẻ</b> <i>nghiêng</i> <u>gạch</u>',
    '<style>body{display:none}</style>',
    '<!-- chú thích --> <![CDATA[x]]>',
    '&lt;đã mã hóa&gt; &amp; &#x3C;script&#x3E;',
    '*nghiêng* _nghiêng_ ~~gạch~~',
    '<form action="http://example.invalid/"><input name="x"></form>',
    '<details open ontoggle=alert(1)>',
    '<math><mi xlink:href="javascript:alert(1)">x</mi></math>',
  ];

  it('chữ xấu ở mọi vị trí (đoạn, mục danh sách, lưu ý, ô bảng, tiêu đề, trong đậm, trong nguyên văn): hiện nguyên văn, không thành phần tử', () => {
    for (const x of XAU) {
      const van = [
        `## Mục ${x}`,
        '',
        `Đoạn ${x} và **đậm ${x}** và \`nguyên ${x.replace(/`/g, '')}\`.`,
        '',
        `- mục ${x}`,
        `- **${x}**`,
        '',
        `1. bước ${x}`,
        '',
        `> lưu ý ${x}`,
        '',
        `| Cột ${x.replace(/\|/g, '')} | B |`,
        '| --- | --- |',
        `| ${x.replace(/\|/g, '')} | **${x.replace(/\|/g, '')}** |`,
      ].join('\n');
      const html = hien(van);
      const the = cacThe(html);
      expect(the.filter((t) => !THE_DUOC.has(t) && t !== 'h2' && t !== 'h3'), x).toEqual([]);
      expect(cacThuocTinh(html).filter((t) => !THUOC_TINH_DUOC.has(t)), x).toEqual([]);
      for (const the of html.match(/<[a-zA-Z][^>]*>/g) ?? []) expect(the, x).not.toMatch(/\s(href|src|style|on[a-z]+|action|xlink:href|srcset|formaction)\s*=/i);
      // Chữ còn đủ, ở dạng đã mã hóa.
      if (x.includes('<')) expect(html, x).toContain('&lt;');
    }
  });

  it('cú pháp ngoài tập con (liên kết, ảnh, khối mã, tiêu đề cấp 4, nghiêng, danh sách lồng, đường kẻ, HTML): hiện như chữ thường', () => {
    const van = ['#### Cấp bốn', '', '~~~', 'mã trong khối', '~~~', '', '  - mục lồng', '', '---', '', '* dấu sao đầu dòng', '', '+ dấu cộng đầu dòng', '', '1) số có ngoặc', '', '[liên kết](#muc-1)', '', '    thụt bốn cách'].join('\n');
    const khoi = tachKhoi(van);
    expect(khoi.every((k) => k.loai === 'doan')).toBe(true);
    const html = hien(van);
    expect(new Set(cacThe(html))).toEqual(new Set(['p']));
    for (const chu of ['#### Cấp bốn', '~~~', '- mục lồng', '---', '* dấu sao đầu dòng', '[liên kết](#muc-1)']) expect(html).toContain(chu);
    // Khối mã ba dấu huyền không thuộc tập con: không thành khối riêng, chữ bên trong còn đủ (hiện như nguyên văn trong dòng).
    const khoiMa = hien('```\nmã trong khối\n```');
    expect(new Set(cacThe(khoiMa))).toEqual(new Set(['p', 'code']));
    expect(khoiMa.replace(/<[^>]+>/g, '')).toBe('`` mã trong khối ``');
  });

  it('tách khối: tiêu đề ba cấp, danh sách gạch và số (giữ số bắt đầu), lưu ý nhiều dòng, bảng, đoạn nhiều dòng; xuống dòng kiểu Windows', () => {
    const van = '# Tên\r\n\r\n## Mục\r\n### Mục con\r\nDòng một\r\ndòng hai\r\n- a\r\n- b\r\n3. ba\r\n4. bốn\r\n> lưu ý một\r\n> lưu ý hai\r\n| A | B |\r\n| --- | --- |\r\n| 1 | 2 |\r\n| 3 | 4 |\r\nđoạn cuối';
    expect(tachKhoi(van)).toEqual<KhoiChu[]>([
      { loai: 'tieu', cap: 1, chu: 'Tên' },
      { loai: 'tieu', cap: 2, chu: 'Mục' },
      { loai: 'tieu', cap: 3, chu: 'Mục con' },
      { loai: 'doan', chu: 'Dòng một dòng hai' },
      { loai: 'ds', so: null, muc: ['a', 'b'] },
      { loai: 'ds', so: 3, muc: ['ba', 'bốn'] },
      { loai: 'luu-y', chu: 'lưu ý một lưu ý hai' },
      { loai: 'bang', dau: ['A', 'B'], dong: [['1', '2'], ['3', '4']] },
      { loai: 'doan', chu: 'đoạn cuối' },
    ]);
    expect(hien('3. ba\n4. bốn')).toBe('<ol start="3"><li>ba</li><li>bốn</li></ol>');
    expect(hien('> a **b** `c`')).toBe('<blockquote><p>a <strong>b</strong> <code>c</code></p></blockquote>');
  });

  it('bảng lệch cột, bảng thiếu dòng kẻ, dòng chỉ có dấu gạch đứng: không vỡ, không mất chữ', () => {
    const lech = hien('| A | B | C |\n| --- | --- | --- |\n| 1 |\n| 1 | 2 | 3 | 4 | 5 |\n|  |  |  |');
    expect(lech.match(/<tr>/g)?.length).toBe(4);
    expect(lech).toContain('<td>5</td>');
    // Không có dòng kẻ thì không phải bảng: hiện nguyên văn.
    expect(new Set(cacThe(hien('| A | B |\n| 1 | 2 |')))).toEqual(new Set(['p']));
    expect(hien('|')).toBe('<p>|</p>');
    expect(hien('||\n|---|\n||')).toContain('<table>');
    // Bảng có vùng cuộn riêng, có tên đọc được, tới được bằng bàn phím.
    expect(lech).toMatch(/^<div class="bang-wrap" role="region" aria-label="Bảng 0" tabindex="0"><table>/);
    expect(lech.match(/<th scope="col">/g)?.length).toBe(3);
  });

  it('đậm và nguyên văn: lồng nhau, không đóng, rỗng, dấu sao lẻ: không mất ký tự nào', () => {
    const chuCua = (html: string): string => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
    expect(hien('**a `b` c**')).toBe('<p><strong>a <code>b</code> c</strong></p>');
    expect(hien('`**không đậm**`')).toBe('<p><code>**không đậm**</code></p>');
    for (const [van, con] of [
      ['**chưa đóng', '**chưa đóng'],
      ['`chưa đóng', '`chưa đóng'],
      ['****', '****'],
      ['``', '``'],
      ['a * b ** c', 'a * b ** c'],
      ['**a*b**', 'a*b'],
      ['**a**b**', 'ab**'],
      ['2 * 3 * 4 = 24', '2 * 3 * 4 = 24'],
    ] as const) {
      expect(chuCua(hien(van)), van).toBe(con);
    }
  });

  it('chuỗi rất dài và chuỗi dễ làm biểu thức chính quy chạy lâu: xong trong 2 giây mỗi chuỗi, chữ còn đủ', () => {
    const thu = [
      'a'.repeat(300_000),
      '*'.repeat(2000),
      '`'.repeat(100_001),
      '**' + '`a'.repeat(50_000),
      '**' + 'a*'.repeat(50_000),
      '|'.repeat(100_000),
      ('| a '.repeat(2000) + '|\n').repeat(3),
      '- ' + 'x '.repeat(100_000),
      '#'.repeat(50_000) + ' x',
      '> '.repeat(50_000),
      '1. '.repeat(50_000),
      ' '.repeat(200_000) + 'x',
      '\n'.repeat(200_000),
    ];
    for (const van of thu) {
      const t0 = performance.now();
      const html = hien(van);
      const ms = performance.now() - t0;
      expect(ms, `${van.slice(0, 12)}… dài ${van.length}`).toBeLessThan(2000);
      expect(cacThe(html).filter((t) => !THE_DUOC.has(t) && t !== 'h2' && t !== 'h3')).toEqual([]);
    }
  });

  it('mã của bộ hiển thị và của trang hướng dẫn: không chèn HTML, không tạo liên kết ra ngoài, không ảnh', () => {
    for (const tep of ['src/components/huong-dan/markdown.tsx', 'src/pages/huong-dan.tsx']) {
      const ma = boChuThich(doc(tep));
      expect(ma, tep).not.toMatch(/dangerouslySetInnerHTML|innerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|createContextualFragment/);
      expect(ma, tep).not.toMatch(/<a\b|<img\b|<iframe\b|href=|src=|https?:\/\//);
      expect(ma, tep).not.toMatch(/fetch\(|XMLHttpRequest|import\(/);
    }
    // Liên kết duy nhất của trang là mục lục, trỏ trong trang.
    const khung = boChuThich(doc('src/components/ui/quan-tri.tsx'));
    const doan = khung.slice(khung.indexOf('export function HuongDanTrang'), khung.indexOf('export function KhoiViecKhongConApDung'));
    expect(doan.match(/href=/g)?.length).toBe(1);
    expect(doan).toContain('href={`#${m.id}`}');
  });
});

describe('Năm bản hướng dẫn và trang /huong-dan', () => {
  it('có đúng năm tệp; mỗi tệp mở đầu bằng một dòng tiêu đề cấp 1 và chỉ có một tiêu đề cấp 1', () => {
    expect(readdirSync(path.join(GOC, 'docs/huong-dan')).sort()).toEqual(BAN.map((b) => `${b}.md`).sort());
    for (const b of BAN) {
      const khoi = tachKhoi(docBan(b));
      expect(khoi[0], b).toMatchObject({ loai: 'tieu', cap: 1 });
      expect(khoi.filter((k) => k.loai === 'tieu' && k.cap === 1).length, b).toBe(1);
      expect(khoi.filter((k) => k.loai === 'tieu' && k.cap === 2).length, b).toBeGreaterThanOrEqual(5);
    }
  });

  it('năm tệp chỉ dùng tập con: không liên kết, ảnh, HTML, khối mã, tiêu đề cấp 4, nghiêng, danh sách lồng, đường kẻ; bảng đủ cột', () => {
    for (const b of BAN) {
      const van = docBan(b);
      const dong = van.split('\n');
      const sai: string[] = [];
      dong.forEach((d, i) => {
        const o = `${b}.md:${i + 1}: ${d.slice(0, 60)}`;
        if (/\]\(|!\[|^\s*```|^#{4,}\s|^\s+([-*+]|\d+\.)\s|^(\*\s|\+\s|\d+\)\s)|^(-{3,}|\*{3,}|_{3,})\s*$|^\t/.test(d)) sai.push(o);
        if (/<\/?[a-zA-Z][^>]*>|&[a-z]+;|&#/.test(d)) sai.push(o);
        if (/https?:\/\/|www\./.test(d)) sai.push(o);
        if (d !== d.trimEnd() || /\r/.test(d)) sai.push(`${o} (khoảng trắng cuối dòng)`);
      });
      expect(sai, b).toEqual([]);
      // Sau khi hiện: không còn dấu ** hay dấu ` nào lọt ra thành chữ (đậm, nguyên văn đều khép đủ), không có dấu nghiêng.
      const khoi = tachKhoi(van);
      const html = hien(van);
      const chu = html.replace(/<code>[^<]*<\/code>/g, '').replace(/<[^>]+>/g, ' ');
      expect(chu.match(/\*\*|`|(^|\s)\*[^\s*][^*]*\*(\s|$)|(^|\s)_[^\s_][^_]*_(\s|$)/g) ?? [], b).toEqual([]);
      expect(cacThe(html).filter((t) => !THE_DUOC.has(t) && t !== 'h2' && t !== 'h3'), b).toEqual([]);
      for (const k of khoi) {
        if (k.loai !== 'bang') continue;
        expect(k.dau.length, `${b}: bảng ${k.dau.join(' | ')}`).toBeGreaterThanOrEqual(2);
        for (const hang of k.dong) expect(hang.length, `${b}: dòng ${hang.join(' | ').slice(0, 60)}`).toBe(k.dau.length);
        expect(k.dong.length, b).toBeGreaterThanOrEqual(1);
      }
      // Dòng trông như bảng nhưng không thành bảng (thiếu dòng kẻ) là lỗi soạn.
      expect(khoi.filter((k) => k.loai === 'doan' && /^\|.*\|$/.test(k.chu)).map((k) => (k as { chu: string }).chu.slice(0, 50)), b).toEqual([]);
    }
  });

  it('năm tệp không có mật khẩu, địa chỉ máy, đường dẫn máy phát triển, tên đăng nhập thật; chỉ nhắc tên tài khoản mẫu', () => {
    for (const b of BAN) {
      const van = docBan(b);
      expect(van, b).not.toMatch(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
      expect(van, b).not.toMatch(/\/home\/|\/Users\/|\/root\/|\/tmp\/|C:\\Users\\/);
      expect(van, b).not.toMatch(/mật khẩu (là|mặc định là|ban đầu là)\s*[:`"']/i);
      expect(van, b).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
      // Tên đăng nhập viết trong tài liệu chỉ có thể là tài khoản quản trị hoặc tài khoản mẫu.
      const ten = [...van.matchAll(/`([a-z][a-z0-9_]{3,30})`/g)].map((m) => m[1]!).filter((t) => /_/.test(t) && !/^[a-z]+_mau[a-z0-9]*$/.test(t));
      expect(ten.filter((t) => !/^(nq04|sao_luu|thu_muc|ngay_gia|database|node|host|port)/.test(t)), b).toEqual([]);
    }
  });

  describe('trang theo quyền', () => {
    const TIEU: Record<Quyen, string> = {
      DON_VI: 'Hướng dẫn sử dụng cho đơn vị',
      THAM_DINH: 'Hướng dẫn sử dụng cho Thẩm định (Phòng 2)',
      LANH_DAO: 'Hướng dẫn sử dụng cho Lãnh đạo',
      QUAN_TRI: 'Hướng dẫn sử dụng cho Quản trị',
    };
    const dungTrang = async (quyen: Quyen): Promise<string> => {
      quyenThu.quyen = quyen;
      const { HuongDanPage } = await import('@/pages/huong-dan');
      return renderToStaticMarkup(createElement(HuongDanPage));
    };

    it('mỗi quyền thấy đúng bản của mình: tiêu đề trang là dòng đầu của bản đó, không có mục nào của bản khác', async () => {
      const dau = (b: string): string => /^# (.*)$/m.exec(docBan(b))![1]!.trim();
      expect([dau('don-vi'), dau('phong-2'), dau('lanh-dao'), dau('quan-tri')]).toEqual([TIEU.DON_VI, TIEU.THAM_DINH, TIEU.LANH_DAO, TIEU.QUAN_TRI]);
      const rieng = { DON_VI: 'don-vi', THAM_DINH: 'phong-2', LANH_DAO: 'lanh-dao', QUAN_TRI: 'quan-tri' } as const;
      for (const q of Object.keys(TIEU) as Quyen[]) {
        const html = await dungTrang(q);
        expect(html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1], q).toBe(TIEU[q]);
        expect(html.match(/<h1/g)?.length, q).toBe(1);
        const soMuc = (b: string): number => tachKhoi(docBan(b)).filter((k) => k.loai === 'tieu' && k.cap < 3).length - 1;
        // Quản trị có thêm bản sao lưu và phục hồi (tiêu đề của bản ấy là một mục).
        const mong = q === 'QUAN_TRI' ? soMuc('quan-tri') + soMuc('sao-luu-phuc-hoi') + 1 : soMuc(rieng[q]);
        expect(html.match(/<h2 /g)?.length, q).toBe(mong);
        expect(html.includes('Sao lưu và phục hồi dữ liệu'), q).toBe(q === 'QUAN_TRI');
        for (const khac of Object.keys(TIEU) as Quyen[]) if (khac !== q) expect(html, `${q} không thấy tiêu đề của ${khac}`).not.toContain(TIEU[khac]);
      }
    });

    it('mục lục: mỗi mục trỏ tới đúng một tiêu đề có thật; không id trùng; không đụng id của khung trang; chỉ phần tử cho phép', async () => {
      const khung = doc('app/index.html') + tepDuoi('app', /\.tsx$/).map(doc).join('\n') + tepDuoi('src/components/khung', /\.tsx$/).map(doc).join('\n');
      const idKhung = [...khung.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]!);
      expect(idKhung).toContain('goc');
      for (const q of ['DON_VI', 'THAM_DINH', 'LANH_DAO', 'QUAN_TRI'] as Quyen[]) {
        const html = await dungTrang(q);
        const id = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
        expect(new Set(id).size, q).toBe(id.length);
        expect(id.every((i) => /^muc-\d+$/.test(i)), q).toBe(true);
        expect(id.filter((i) => idKhung.includes(i)), q).toEqual([]);
        const neo = [...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]!);
        expect(neo, q).toEqual(id.map((i) => `#${i}`));
        expect(html.match(/<a /g)?.length, q).toBe(neo.length);
        expect(html, q).toContain(`<summary>Mục lục (${neo.length} mục)</summary>`);
        const la = cacThe(html).filter((t) => !THE_DUOC.has(t) && !['h1', 'h2', 'h3', 'details', 'summary', 'a'].includes(t));
        expect(la, q).toEqual([]);
        expect(html, q).not.toMatch(/\sstyle=|\son[a-z]+=|<script|<img|<iframe/i);
      }
    });
  });
});

describe('Nhật ký: chữ của mã hành động, khóa chi tiết, đối tượng (dữ liệu do máy chủ ghi thật)', () => {
  let b: BoK;
  let qt: Khach;
  let muc: MucNhatKy[] = [];

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    qt = b.quanTri.k;
    const q2 = b.ky.quy[2];
    const o = await themO(qt, q2, { ma: 'S13', aiBao: 'Mọi đơn vị (mẫu)' });
    const o1 = (await goiSuaO(qt, o.id, thanSuaO(o, { ten: '<b>Tên ô</b> đã sửa', donViTinh: 'Lượt', canCu: '=1+1 căn cứ đã sửa', aiBao: null }))).body as { data: typeof o };
    const o2 = (await goiSuaO(qt, o.id, thanSuaO(o1.data, { kieu: 'TIEN', donViTinh: 'Triệu đồng', bieuSoRieng: 'CONG_AN', ma: 'C13' }))).body as { data: typeof o };
    if (!o2.data) throw new Error(`Sửa ô lần hai hỏng: ${JSON.stringify(o2)}`);
    const o3 = (await goiAnO(qt, o.id, o2.data.phienBan)).body as { data: typeof o };
    await goiHienO(qt, o.id, o3.data.phienBan);
    const v = await themViec(b.bo, qt, 'CHUNG', { chuKy: 'MOI_QUY' });
    const v2 = (await goiSuaViec(qt, v.id, thanSuaViec(v, { noiDung: '<script>x</script> nội dung đã sửa', tenRutGon: 'Tên rút gọn đã sửa', canNop: 'Cần nộp đã sửa', batBuocBanPdf: true }))).body as { data: typeof v };
    if (!v2.data) throw new Error(`Sửa việc hỏng: ${JSON.stringify(v2)}`);
    const v3 = (await goiAnViec(qt, v.id, v2.data.phienBan)).body as { data: typeof v };
    await goiHienViec(qt, v.id, v3.data.phienBan);
    const v4 = await themViec(b.bo, qt, 'CHUNG', { chuKy: 'KHONG', hanNgay: '2027-12-31' });
    await goiSuaViec(qt, v4.id, thanSuaViec(v4, { hanNgay: '2028-01-31' }));
    await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: { cao: { boiSo: 12, tyTrong: 0.6, soDonViToiThieu: 6, giaTriToiThieu: 11 }, tangGiam: { boiSo: 6, giaTriToiThieu: 12 } } });
    const d = await docDonViSua(qt, b.dv.TC.id);
    await goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Cơ quan Mẫu K TC Mới' }));
    await qt.post('/api/quan-tri/sao-luu');
    await choSaoLuuXong(b.bo);
    const r = await qt.get('/api/quan-tri/nhat-ky?pageSize=100');
    if (r.status !== 200) throw new Error(`Đọc nhật ký hỏng: ${r.status}`);
    const tatCa = ((r.body as { data: MucNhatKy[] }).data ?? []) as MucNhatKy[];
    muc = tatCa.filter((m) => (MA_DOT_6 as readonly string[]).includes(m.hanhDong));
  });
  afterAll(async () => {
    await b.dong();
  });

  it('mười hai mã của đợt 6 có tên tiếng Việt khác mã; mọi mã hành động viết trong mã nguồn đều có trong bảng tên', () => {
    expect(MA_DOT_6.length).toBe(12);
    const ten = TEN_HANH_DONG as Record<string, string>;
    for (const ma of MA_DOT_6) {
      expect(CAC_HANH_DONG as readonly string[], ma).toContain(ma);
      expect(ten[ma], ma).toMatch(/^\p{Lu}[\p{L}\s,]+$/u);
      expect(ten[ma], ma).not.toMatch(/[_.]/);
    }
    expect(new Set(MA_DOT_6.map((m) => ten[m])).size).toBe(12);
    // Quét mã nguồn: chuỗi dạng 'nhóm.hành_động' đi kèm hanhDong phải có tên.
    const thieu: string[] = [];
    for (const tep of [...tepDuoi('src/services', /\.ts$/), ...tepDuoi('src/auth', /\.ts$/), ...tepDuoi('src/controllers', /\.ts$/), ...tepDuoi('scripts', /\.ts$/)]) {
      for (const m of boChuThich(doc(tep)).matchAll(/hanhDong:\s*'([a-z_]+\.[a-z_]+)'/g)) if (!Object.hasOwn(ten, m[1]!)) thieu.push(`${tep}: ${m[1]}`);
    }
    expect(thieu).toEqual([]);
  });

  it('máy chủ đã ghi đủ mười một mã qua API (mã phục hồi chỉ có ở lệnh trên máy chủ); mỗi dòng có tên hành động tiếng Việt', () => {
    expect(new Set(muc.map((m) => m.hanhDong))).toEqual(new Set(MA_DOT_6.filter((m) => m !== 'sao_luu.phuc_hoi')));
    for (const m of muc) expect(m.hanhDongTen, m.hanhDong).toBe((TEN_HANH_DONG as Record<string, string>)[m.hanhDong]);
  });

  it('mọi khóa chi tiết máy chủ ghi (kể cả trong Trước, Sau, ngưỡng lồng) đều thành nhãn tiếng Việt; không khóa kỹ thuật, không JSON thô', () => {
    const khoaKyThuat = /\b[a-z]+[A-Z][A-Za-z]*\b|\b[a-z]+_[a-z_]+\b|\{"|"\s*:|\[object|undefined|null\b|\bNaN\b|\btrue\b|\bfalse\b/;
    const daThay = new Set<string>();
    for (const m of muc) {
      const chu = chuChiTiet(m.chiTiet);
      const doi = truongDoi(m.chiTiet);
      for (const k of Object.keys(m.chiTiet ?? {})) daThay.add(k);
      for (const t of doi) {
        daThay.add(`doi:${t.khoa}`);
        expect(t.nhan, `${m.hanhDong}: nhãn của ${t.khoa}`).not.toBe(t.khoa);
        expect(t.nhan, `${m.hanhDong}: ${t.khoa}`).toMatch(/^\p{Lu}/u);
        // Giá trị: chữ người gõ được giữ nguyên; phần còn lại không lộ mã.
        if (!['noiDung', 'tenRutGon', 'canNop', 'ten', 'canCu', 'aiBao', 'donViTinh', 'ma'].includes(t.khoa)) {
          expect(t.truoc, `${m.hanhDong}: ${t.khoa} trước`).not.toMatch(khoaKyThuat);
          expect(t.sau, `${m.hanhDong}: ${t.khoa} sau`).not.toMatch(khoaKyThuat);
        }
      }
      // Phần chi tiết thường: bỏ chữ người gõ (tên đơn vị, mã) rồi xét.
      const boGiaTri = chu.replace(/(Tên đơn vị|Mã việc|Mã ô): [^;]*/g, '$1: x');
      expect(boGiaTri, `${m.hanhDong}: ${chu}`).not.toMatch(khoaKyThuat);
      expect(chu, m.hanhDong).not.toMatch(/Trước:|Sau:|truoc|sau\b/);
    }
    // Đã đi qua đủ các nhóm khóa của đợt 6.
    for (const k of ['maO', 'maViec', 'tenDonVi', 'soDonViCoSo', 'soDonViDaKhai', 'soViecThem', 'ketQua', 'gioChup', 'kichThuoc', 'lyDo', 'truoc', 'sau']) expect([...daThay], k).toContain(k);
    for (const k of ['ten', 'donViTinh', 'canCu', 'aiBao', 'kieu', 'bieuSoRieng', 'ma', 'anTuLuc', 'noiDung', 'tenRutGon', 'canNop', 'batBuocBanPdf', 'hanNgay', 'cao.boiSo', 'cao.tyTrong', 'cao.soDonViToiThieu', 'cao.giaTriToiThieu', 'tangGiam.boiSo', 'tangGiam.giaTriToiThieu']) {
      expect([...daThay], k).toContain(`doi:${k}`);
    }
  });

  it('giá trị có mã được đổi thành chữ: chu kỳ, kiểu đếm, biểu số riêng, có hay không, ngày, tỷ trọng, dung lượng, tình trạng ẩn', () => {
    const tim = (hanhDong: string, khoa: string) => muc.filter((m) => m.hanhDong === hanhDong).flatMap((m) => truongDoi(m.chiTiet)).find((t) => t.khoa === khoa)!;
    expect(tim('danh_muc.sua_o', 'kieu')).toMatchObject({ nhan: 'Kiểu đếm', truoc: 'Đếm', sau: 'Tiền' });
    expect(tim('danh_muc.sua_o', 'bieuSoRieng')).toMatchObject({ truoc: 'Không có', sau: 'Công an' });
    expect(tim('danh_muc.sua_o', 'aiBao')).toMatchObject({ truoc: 'Mọi đơn vị (mẫu)', sau: 'Không có' });
    expect(tim('danh_muc.sua_viec', 'batBuocBanPdf')).toMatchObject({ truoc: 'Không', sau: 'Có' });
    expect(tim('danh_muc.sua_viec', 'hanNgay')).toMatchObject({ nhan: 'Thời hạn', truoc: '31/12/2027', sau: '31/01/2028' });
    expect(tim('danh_muc.an_o', 'anTuLuc').truoc).toBe('Đang dùng');
    expect(tim('danh_muc.an_o', 'anTuLuc').sau).toMatch(/^Đã ẩn từ \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
    expect(tim('danh_muc.hien_viec', 'anTuLuc').sau).toBe('Đang dùng');
    expect(tim('cau_hinh.sua', 'cao.tyTrong')).toMatchObject({ truoc: '50%', sau: '60%' });
    expect(tim('cau_hinh.sua', 'tangGiam.boiSo')).toMatchObject({ truoc: '5', sau: '6' });
    const saoLuu = chuChiTiet(muc.find((m) => m.hanhDong === 'sao_luu.tao')!.chiTiet);
    expect(saoLuu).toMatch(/Lý do: Quản trị bấm sao lưu; Kết quả: Đạt; Giờ chụp: \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}; Dung lượng tệp: [\d,.]+ (KB|MB)/);
  });

  it('cột Đối tượng: mã việc, mã ô, tên đơn vị, chữ thường; không có mã nội bộ dạng loại:số, không có tên tệp bản sao lưu', () => {
    const dt = Object.fromEntries(muc.map((m) => [m.hanhDong, chuDoiTuong(m.doiTuong, m.chiTiet)]));
    expect(dt['danh_muc.them_o']).toBe('Ô S13');
    expect(dt['danh_muc.sua_viec']).toMatch(/^Việc CHUNG-\d+$/);
    expect(dt['don_vi.sua']).toBe('Cơ quan Mẫu K TC Mới');
    expect(dt['cau_hinh.sua']).toBe('Ngưỡng cảnh báo');
    expect(dt['sao_luu.tao']).toBe('Bản sao lưu');
    for (const [ma, chu] of Object.entries(dt)) {
      expect(chu, ma).not.toMatch(/[a-z_]+:\S|nq04-\d|\.db\b/);
      expect(chu, ma).toMatch(/^\p{Lu}/u);
    }
  });

  it('ô Chi tiết trên trang: phần Trước, Sau nằm trong khối thu gọn đóng sẵn; chữ người gõ có thẻ HTML hiện nguyên văn', () => {
    for (const m of muc) {
      const html = renderToStaticMarkup(createElement(ChiTietNhatKy, { chiTiet: m.chiTiet }));
      const doi = truongDoi(m.chiTiet);
      expect(html, m.hanhDong).not.toMatch(/<details[^>]*\sopen/);
      if (doi.length > 0) {
        expect(html, m.hanhDong).toContain(`<summary>Xem thay đổi (${doi.length} mục)</summary>`);
        const truocKhoi = html.slice(0, html.indexOf('<details'));
        expect(truocKhoi, m.hanhDong).not.toMatch(/Trước:|Sau:/);
      } else {
        expect(html, m.hanhDong).not.toMatch(/Trước:|Sau:/);
      }
      expect(cacThe(html).filter((t) => !['details', 'summary', 'p', 'strong', 'br', 'span'].includes(t)), m.hanhDong).toEqual([]);
      expect(html, m.hanhDong).not.toMatch(/\{&quot;|&quot;:/);
    }
    const suaViec = renderToStaticMarkup(createElement(ChiTietNhatKy, { chiTiet: muc.find((m) => m.hanhDong === 'danh_muc.sua_viec' && truongDoi(m.chiTiet).some((t) => t.khoa === 'noiDung'))!.chiTiet }));
    expect(suaViec).toContain('&lt;script&gt;x&lt;/script&gt; nội dung đã sửa');
    expect(suaViec).not.toContain('<script');
  });

  it('khóa lạ hoặc dạng lạ (dữ liệu cũ, dữ liệu hỏng): không vỡ trang, hiện nguyên chữ, không thành phần tử', () => {
    const la: MucNhatKy['chiTiet'][] = [null, {}, { truoc: null, sau: null }, { truoc: 'chữ', sau: 7 }, { truoc: { a: { b: { c: 1 } } }, sau: { a: { b: { c: 2 } } } }, { '<img src=x onerror=alert(1)>': '<script>1</script>' }, { __proto__: { x: 1 } } as never, { constructor: 'x', toString: 'y', hasOwnProperty: 'z' }, { truoc: { ten: ['a', { b: 1 }] }, sau: { ten: [] } }];
    for (const c of la) {
      const html = renderToStaticMarkup(createElement(ChiTietNhatKy, { chiTiet: c }));
      expect(cacThe(html).filter((t) => !['details', 'summary', 'p', 'strong', 'br', 'span'].includes(t)), JSON.stringify(c)).toEqual([]);
    }
    expect(chuDoiTuong(null)).toBe('–');
    expect(chuDoiTuong('<img src=x>:1')).not.toMatch(/undefined|null/);
  });
});

describe('Tệp giao diện: không style nội tuyến, không chèn HTML, không gọi ra ngoài, không gõ cứng số của danh mục', () => {
  const TEP_DOT_6 = [
    'src/pages/quan-tri/nhiem-vu.tsx',
    'src/pages/quan-tri/bieu-so-lieu.tsx',
    'src/pages/quan-tri/nguong-canh-bao.tsx',
    'src/pages/quan-tri/don-vi-sua.tsx',
    'src/pages/quan-tri/sao-luu.tsx',
    'src/pages/quan-tri/ky-bao-cao.tsx',
    'src/pages/quan-tri/nhat-ky.tsx',
    'src/pages/huong-dan.tsx',
    'src/components/huong-dan/markdown.tsx',
    'src/components/ui/quan-tri.tsx',
    'src/components/chung/chu-nhat-ky.ts',
    'src/components/chung/chi-tiet-nhat-ky.tsx',
    'src/components/chung/thanh-quan-tri.tsx',
    'src/components/viec/khong-ap-dung.tsx',
    'src/components/quan-tri/chung.tsx',
    'src/styles/dot-6.css',
  ];
  const TAT_CA = [...tepDuoi('src/pages'), ...tepDuoi('src/components'), ...tepDuoi('app'), ...tepDuoi('src/styles'), ...tepDuoi('src/hooks')];

  it('các tệp của đợt 6 có đủ và nằm trong phạm vi quét', () => {
    for (const t of TEP_DOT_6) expect(TAT_CA, t).toContain(t);
    expect(TAT_CA.length).toBeGreaterThan(120);
  });

  it('không tệp nào có style nội tuyến, dangerouslySetInnerHTML, innerHTML, eval, hay ghi thẳng style bằng mã', () => {
    const sai: string[] = [];
    for (const t of TAT_CA) {
      if (t.endsWith('.css')) continue;
      const ma = boChuThich(doc(t));
      for (const [ten, mau] of [
        ['style nội tuyến', /\bstyle=\{|\bstyle="/],
        ['chèn HTML', /dangerouslySetInnerHTML|\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|document\.write/],
        ['chạy chuỗi', /\beval\(|new Function\(|setTimeout\(\s*['"`]|setInterval\(\s*['"`]/],
        ['ghi style bằng mã', /\.style\.[a-zA-Z]+\s*=|\.style\.setProperty|cssText/],
      ] as const) {
        if (mau.test(ma)) sai.push(`${t}: ${ten}`);
      }
    }
    expect(sai).toEqual([]);
  });

  it('không tệp nào gọi ra ngoài: không địa chỉ http(s), không phông, ảnh, mã từ máy khác; CSS không @import, không url() ngoài', () => {
    const sai: string[] = [];
    for (const t of TAT_CA) {
      const ma = boChuThich(doc(t));
      const diaChi = (ma.match(/(https?:)?\/\/[a-zA-Z0-9.-]+\.[a-z]{2,}[^\s'"`)]*/g) ?? []).filter((d) => !/^\/\/www\.w3\.org\//.test(d) && !/^http:\/\/www\.w3\.org\//.test(d));
      if (diaChi.length > 0) sai.push(`${t}: ${diaChi.slice(0, 2).join(' ')}`);
      // @import chỉ được trỏ tới tệp cùng thư mục ("./ten.css").
      if (t.endsWith('.css') && /@import\s+(?!"\.\/[a-z0-9-]+\.css";)|url\(\s*['"]?(https?:|\/\/)/.test(ma)) sai.push(`${t}: CSS gọi ra ngoài`);
      if (/navigator\.sendBeacon|new WebSocket|new EventSource|window\.open\(/.test(ma)) sai.push(`${t}: kênh ra ngoài`);
    }
    expect(sai).toEqual([]);
  });

  it('không câu nào trên trang gõ cứng số của danh mục (số chung, việc chung, việc, nhiệm vụ, chỉ tiêu, ô, nhóm)', () => {
    const MAU = /\b\d+\s+(số chung|số riêng|việc chung|việc riêng|việc mỗi quý|việc|nhiệm vụ|chỉ tiêu|ô số liệu|ô số|nhóm việc|nhóm|mục việc riêng|biểu số riêng)\b/i;
    const CHU = /\b(mười hai|mười|hai mươi|bảy mươi chín|mười bốn|mười ba|tám)\s+(số chung|việc chung|việc|nhiệm vụ|chỉ tiêu|ô số liệu|nhóm)\b/i;
    const sai: string[] = [];
    for (const t of TAT_CA) {
      // Thư mục _mau là trang mẫu của người làm khung (số minh họa gõ sẵn), không nằm trong bản dựng của ứng dụng.
      if (t.endsWith('.css') || t.includes('/_mau/')) continue;
      boChuThich(doc(t))
        .split('\n')
        .forEach((d, i) => {
          if (MAU.test(d) || CHU.test(d)) sai.push(`${t}:${i + 1}: ${d.trim().slice(0, 80)}`);
        });
    }
    expect(sai).toEqual([]);
  });

  it('trang quản trị của đợt 6 không có nút hay lệnh xóa danh mục, xóa nhật ký, tải hay xóa bản sao lưu', () => {
    for (const t of TEP_DOT_6.filter((x) => x.endsWith('.tsx'))) {
      const ma = boChuThich(doc(t));
      expect(ma, t).not.toMatch(/api\.(delete|del|xoa)\b|method:\s*['"]DELETE['"]/);
      expect(ma, t).not.toMatch(/>\s*(Xóa|Xoá|Tải về|Tải xuống|Phục hồi ngay|Khôi phục)\b[^<]*<\/(Nut|button|a)>/);
    }
    const tuyen = boChuThich(doc('src/api/routes/dot-6.ts'));
    expect(tuyen).not.toMatch(/r\.delete\(/);
    expect(tuyen.match(/r\.(get|post|put|patch|delete)\(/g)?.length).toBe(20);
    // Nhật ký chỉ có đường đọc.
    const chung = boChuThich(doc('src/api/routes/index.ts'));
    expect(chung.match(/r\.[a-z]+\('\/quan-tri\/nhat-ky[^']*'/g)).toEqual(["r.get('/quan-tri/nhat-ky'"]);
  });
});

// Năm phát hiện của phần 2 (D8-03 đến D8-07 trong AUDIT.md, đợt 6 phần 2). Cả năm ĐÃ SỬA và đã được đo lại trên trình duyệt
// thật, trên máy đợt 5 thật đã cập nhật lên đợt 6, với bản dựng từ commit cuối. Vitest không mở trình duyệt, nên các test
// dưới đây chỉ canh dấu hiệu của cách sửa (trong CSS, trong thành phần, trong tài liệu) để lượt sửa sau không vô tình gỡ mất.
describe('Canh các điểm đã sửa ở phần 2: bảng và thanh trên cùng không làm tràn trang', () => {
  const css = (tep: string): string => boChuThich(doc(tep));
  /** Các luật CSS nằm ngoài mọi khối @media (áp dụng cho màn hình rộng). */
  const luatNgoai = (ma: string): string => {
    let ra = '';
    let i = 0;
    while (i < ma.length) {
      const m = ma.indexOf('@media', i);
      if (m < 0) return ra + ma.slice(i);
      ra += ma.slice(i, m);
      let sau = 0;
      let j = ma.indexOf('{', m);
      for (; j < ma.length; j++) {
        if (ma[j] === '{') sau++;
        else if (ma[j] === '}' && --sau === 0) break;
      }
      i = j + 1;
    }
    return ra;
  };
  /** Nội dung của mọi khối `@media print { ... }`. */
  const luatIn = (ma: string): string => {
    let ra = '';
    for (let m = ma.indexOf('@media print'); m >= 0; m = ma.indexOf('@media print', m + 1)) {
      let sau = 0;
      let j = ma.indexOf('{', m);
      const dau = j + 1;
      for (; j < ma.length; j++) {
        if (ma[j] === '{') sau++;
        else if (ma[j] === '}' && --sau === 0) break;
      }
      ra += ma.slice(dau, j) + '\n';
    }
    return ra;
  };
  const tatCaTep = (): string[] => tepDuoi('src/styles', /\.css$/).map((t) => css(t));
  const tatCaCss = (): string => tatCaTep().map(luatNgoai).join('\n');
  const luatCua = (ma: string, boChon: RegExp): string[] => [...ma.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => boChon.test(m[1]!)).map((m) => m[2]!);

  it('D8-03: khối nhóm của trang Danh mục nhiệm vụ co được, bảng dài cuộn trong khung của nó thay vì kéo trang rộng ra', () => {
    // Trước khi sửa: chuỗi liền 60 ký tự làm trang rộng hơn cửa sổ 768 px; 540 ký tự làm trang rộng 7.294 px.
    const ma = tatCaCss();
    expect(luatCua(ma, /\.bang-nhiem-vu__nhom\s*$/).join(';')).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    const khung = luatCua(ma, /(^|[\s,])\.bang-wrap\s*$/).join(';');
    expect(khung).toMatch(/overflow-x:\s*auto/);
    expect(khung).toMatch(/min-width:\s*0/);
  });

  it('D8-03 (thanh trên cùng): tên người dùng co được, ngắt được chuỗi liền, tối đa hai dòng; chữ đầy đủ vẫn nằm trong phần tử', () => {
    // Trước khi sửa: tên đơn vị có đoạn liền từ 120 ký tự làm MỌI trang của tài khoản đó tràn ở 1024 đến 1440 px.
    const ma = tatCaCss();
    const ten = luatCua(ma, /\.nguoi__ten\s*$/).join(';');
    expect(ten).toMatch(/min-width:\s*0/);
    expect(ten).toMatch(/overflow-wrap:\s*anywhere/);
    expect(ten).toMatch(/-webkit-line-clamp:\s*2/);
    expect(ten).toMatch(/overflow:\s*hidden/);
    expect(luatCua(ma, /(^|[\s,])\.nguoi\s*$/).join(';')).toMatch(/max-width:\s*100%/);
    // Cắt chỉ là cắt về mặt nhìn: chữ của phần tử vẫn là tên đầy đủ (trình đọc màn hình đọc đủ), và title cũng là tên đầy đủ.
    expect(doc('src/components/ui/khung-trang.tsx')).toMatch(/<span className="nguoi__ten" title=\{hoTen\}>\s*\{hoTen\}\s*<\/span>/);
  });

  it('D8-04: khung Bảng từng đơn vị cuộn ngang trong chính nó, tới được bằng bàn phím, có tên vùng; cột tên đứng yên, rộng tối thiểu 160 px', () => {
    // Trước khi sửa: thêm ô số chung thì cột tên bị bóp còn 24 px (mỗi dòng một chữ) và trang tràn từ ô thứ 13 ở 768 px.
    const ma = tatCaCss();
    const khung = luatCua(ma, /\.bang-tong-hop-wrap\s*$/).join(';');
    expect(khung).toMatch(/overflow-x:\s*auto/);
    const cotTen = luatCua(ma, /\.bang-tong-ban\s+th\[scope="row"\]\s*$/).join(';');
    expect(cotTen).toMatch(/min-width:\s*160px/);
    expect(cotTen).toMatch(/position:\s*sticky/);
    expect(cotTen).toMatch(/inset-inline-start:\s*0/);
    // Nền đặc, để ô số trượt bên dưới không lộ chữ qua cột tên.
    expect(cotTen).toMatch(/background:\s*var\(--khoi\)/);
    expect(luatCua(ma, /\.bang-tong-ban\s+td\s*,/).join(';')).toMatch(/min-width:\s*72px/);
    expect(luatCua(ma, /\.bang-tong-ban\s+thead\s+th:first-child\s*$/).join(';')).toMatch(/position:\s*sticky/);
    // Chữ "Chưa nộp báo cáo" của dòng không có số đứng yên ngay sau cột tên: cuộn tới đâu vẫn phân biệt được với số 0.
    expect(luatCua(ma, /\.bang-tong-hop__khong-so-chu\s*$/).join(';')).toMatch(/position:\s*sticky;[^}]*inset-inline-start:\s*160px/);
    // Bản in: không cuộn, không đứng yên (giấy không cuộn được).
    const banIn = tatCaTep().map(luatIn).join('\n');
    expect(luatCua(banIn, /\.bang-tong-hop-wrap\s*$/).join(';')).toMatch(/overflow:\s*visible/);
    expect(luatCua(banIn, /\.bang-tong-ban\s+th\[scope="row"\]\s*$/).join(';')).toMatch(/position:\s*static/);
    // Thành phần: khung là vùng có tên, Tab tới được; chữ của dòng không có số nằm trong span riêng.
    const tsx = doc('src/components/ui/tong-hop.tsx');
    expect(tsx).toContain('<div className="bang-tong-hop-wrap" role="region" aria-label="Bảng từng đơn vị" tabIndex={0}>');
    expect(tsx).toContain('<span className="bang-tong-hop__khong-so-chu">{d.khongSo}</span>');
  });
});

// Hai phát hiện về tài liệu của phần 2, tìm ra khi làm theo từng bước trên một máy đợt 5 thật đã cập nhật lên đợt 6.
// ĐÃ SỬA; người kiểm đã làm lại đúng các bước mới trên máy thật (kể cả hai câu máy có thể in sau khi lùi).
describe('Canh các điểm đã sửa ở phần 2: tài liệu khớp máy thật', () => {
  const mucGiua = (van: string, dau: RegExp, cuoi: RegExp): string => {
    // Tìm điểm kết thúc từ dòng SAU dòng tiêu đề (tiêu đề "### ..." chứa "## " nên không được dò ngay trong nó).
    const d = van.search(dau);
    if (d < 0) return '';
    const hetDong = van.indexOf('\n', d);
    if (hetDong < 0) return van.slice(d);
    const c = van.slice(hetDong + 1).search(cuoi);
    return van.slice(d, c < 0 ? undefined : hetDong + 1 + c);
  };
  const CAU_CHUA_CAP_NHAT = 'Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';
  const CAU_MOI_HON = 'Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.';

  it('D8-05: bốn mục "Quay về bản đợt ..." đều bảo đổi tên thư mục rồi chép NGUYÊN thư mục bản cũ, không bước nào bảo chép đè', () => {
    // Chép đè để sót thư mục migration của bản mới; bản cũ thấy vậy thì không mở và in câu bảo chạy cai-dat.bat, mà chạy
    // lệnh đó là áp cấu trúc mới lên dữ liệu cũ. Đo thật ở đợt 6: 0 tệp của bản mới còn sót khi làm theo cách mới.
    const van = doc('docs/HUONG-DAN-CAP-NHAT.md');
    // Hai câu trong hướng dẫn là đúng từng chữ câu máy in.
    expect(doc('src/api/server.ts')).toContain(CAU_CHUA_CAP_NHAT);
    expect(doc('src/models/migration.ts')).toContain(CAU_MOI_HON);
    for (const dot of [5, 4, 3, 2]) {
      const muc = mucGiua(van, new RegExp(`^### Quay về bản đợt ${dot}`, 'm'), /^(---|## )/m);
      expect(muc, `đợt ${dot}`).not.toBe('');
      const buoc = muc.split('\n').filter((d) => /^\d+\. /.test(d));
      expect(buoc.length, `đợt ${dot}`).toBe(6);
      expect(buoc[1], `đợt ${dot}`).toMatch(/đổi tên thư mục `C:\\nq04` thành `nq04-loi`\. \*\*Không xóa\.\*\*/);
      expect(buoc[2], `đợt ${dot}`).toMatch(/^3\. Chép nguyên thư mục bản đợt \d/);
      // Chữ "đè" chỉ được xuất hiện trong lời cấm.
      for (const b of buoc) if (/đè/.test(b)) expect(b, `đợt ${dot}`).toMatch(/\*\*không chép đè\*\*/);
      expect(buoc[3], `đợt ${dot}`).toMatch(/đổi tên thư mục `du-lieu` thành `du-lieu-loi`/);
      expect(buoc[5], `đợt ${dot}`).toMatch(/\*\*chay\.bat\*\*/);
      expect(muc, `đợt ${dot}`).not.toMatch(/chép bản đó đè lên/);
      // Hai câu máy có thể in sau khi lùi, mỗi câu kèm lời dặn không chạy cai-dat.bat.
      const hai = muc.split('\n').filter((d) => d.startsWith('- Câu `'));
      expect(hai.length, `đợt ${dot}`).toBe(2);
      expect(hai[0], `đợt ${dot}`).toContain(`\`${CAU_CHUA_CAP_NHAT}\``);
      expect(hai[1], `đợt ${dot}`).toContain(`\`${CAU_MOI_HON}\``);
      for (const h of hai) expect(h, `đợt ${dot}`).toMatch(/\*\*(KHÔNG|Không) chạy cai-dat\.bat\.\*\*/);
    }
    // Bản hướng dẫn cài đặt, chỗ nói về chép đè khi cập nhật lên, chỉ sang mục lùi.
    const caiDat = doc('docs/HUONG-DAN-CAI-DAT.md');
    expect(caiDat).toMatch(/Khi cần \*\*lùi về bản cũ\*\*, không chép đè/);
  });

  it('D8-06: bài dùng thử tìm ô S13 ở trang Số liệu (không ở Tổng quan), và liệt kê đúng lý do của các bản sao lưu ở bài 9', () => {
    const van = doc('docs/HUONG-DAN-DUNG-THU-DOT-6.md');
    const bai12 = mucGiua(van, /^### Bài 12\./m, /^---/m);
    const dongCua = (mau: RegExp): string => bai12.split('\n').find((d) => mau.test(d)) ?? '';
    const tongQuanQuy2 = dongCua(/\*\*Tổng quan\*\*, Quý II/);
    expect(tongQuanQuy2).not.toBe('');
    expect(/S13/.test(tongQuanQuy2)).toBe(false);
    expect(tongQuanQuy2).toMatch(/CHUNG-11/);
    expect(dongCua(/\*\*Số liệu\*\*, Quý II/)).toMatch(/\*\*S13\*\*/);
    const bai9 = mucGiua(van, /^### Bài 9\./m, /^### Bài 10\./m);
    const buoc4 = bai9.split('\n').find((d) => /^\|\s*4\s*\|/.test(d)) ?? '';
    // Ba lý do có thật trong danh sách lúc làm bài 9 (đã đếm trên máy thật): bản của bài 1, bản bấm trên trang, bản chạy lệnh.
    for (const lyDo of ['Trước khi cập nhật phần mềm', 'Quản trị bấm sao lưu', 'Chạy lệnh trên máy chủ']) expect(buoc4).toContain(`**${lyDo}**`);
    expect(/\*\*Tự động hằng ngày\*\*/.test(buoc4)).toBe(false);
  });
});

// D8-07 (Thấp, ĐÃ SỬA): năm bản hướng dẫn hiện trong hệ thống từng có bốn nhóm chỗ sai so với trang thật. Đã nhìn lại tận mắt
// trên trang của đúng quyền: lần bấm sao lưu thứ 7, ô gõ xác nhận khi sửa đơn vị, sửa việc, thêm việc, hai khối gập của bảng.
describe('Canh các điểm đã sửa ở phần 2: bản hướng dẫn trong hệ thống khớp trang thật', () => {
  it('D8-07: câu báo khi sao lưu quá số lượt, mục "Danh mục nhiệm vụ" của Quản trị, chữ phải gõ để xác nhận, hai khối gập của bảng, và con số của danh mục không viết cứng', () => {
    // 1. Câu trang Sao lưu hiện khi bấm quá số lượt là câu của bộ hạn mức sao lưu, không phải câu chung.
    const saoLuu = docBan('sao-luu-phuc-hoi');
    expect(saoLuu).not.toContain('"Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau."');
    expect(saoLuu).toContain('"Đã sao lưu quá 6 lượt trong một giờ. Chờ rồi thử lại."');
    expect(doc('src/api/middleware/rate-limit.ts')).toContain('Đã sao lưu quá 6 lượt trong một giờ. Chờ rồi thử lại.');
    // 2. Với Quản trị, mục "Danh mục nhiệm vụ" mở trang chỉ xem /nhiem-vu, không phải trang quản lý /quan-tri/nhiem-vu.
    const quanTri = docBan('quan-tri');
    expect(quanTri).not.toMatch(/"Danh mục nhiệm vụ" cũng mở trang này/);
    expect(quanTri).toMatch(/Mục "Danh mục nhiệm vụ" trên thanh mục là trang chỉ xem/);
    // 3. Chữ phải gõ để xác nhận: sửa đơn vị thì gõ TÊN đơn vị; thêm việc, sửa việc thì gõ MÃ việc (đúng như trang ghi
    // 'Gõ đúng "..." để xác nhận' với tên đơn vị và với mã việc).
    expect(quanTri).not.toMatch(/gõ lại mã xác nhận/);
    expect(quanTri.match(/gõ lại mã việc để xác nhận/g)?.length).toBe(2);
    expect(quanTri).toMatch(/gõ lại tên đơn vị để xác nhận/);
    // 4. Trang Bảng từng đơn vị có HAI khối gập, mỗi khối một việc.
    const phong2 = docBan('phong-2');
    expect(phong2).not.toMatch(/"Ý nghĩa các cột" mở giải thích tên đầy đủ/);
    expect(phong2).toMatch(/Khối gập "Ý nghĩa các cột" giải thích dấu "–"/);
    expect(phong2).toMatch(/Khối gập "Tên đầy đủ các cột" liệt kê tên đầy đủ/);
    expect(doc('src/components/ui/tong-hop.tsx')).toContain('<summary>Ý nghĩa các cột</summary>');
    expect(doc('src/pages/bang-don-vi.tsx')).toContain('<summary>Tên đầy đủ các cột</summary>');
    // 5. "Mức giữa" là số đứng giữa, không phải trung bình.
    expect(docBan('lanh-dao')).not.toMatch(/mức trung bình/);
    // 6. Số ô số chung, số việc chung, mã ô cuối, tên kỳ của dữ liệu mẫu: Quản trị đổi được nên hướng dẫn không ghi cứng.
    const cung = /\b12 số\b|S01 đến S12|\b10 việc chung\b|"Quý II\/2027", "Quý I\/2027" và "Cả năm 2027"/;
    for (const ban of ['don-vi', 'phong-2', 'lanh-dao'] as const) {
      const dong = docBan(ban).split('\n').filter((d) => cung.test(d) && !/ví dụ|lúc mới cài/i.test(d));
      expect(dong, ban).toEqual([]);
    }
  });
});
