// Đợt 7 (ARCHITECTURE.md mục 22.10 điểm 29; GIAO-DIEN.md mục 19 điểm 25 và 67): chữ kiểu mã dùng phông đã nạp.
//
// Lỗi đã có (D9-10): trang Hướng dẫn viết các câu máy báo bằng thẻ `code`. Bảng kiểu không có quy tắc phông cho
// `code`, `kbd`, `samp`, `pre`, nên trình duyệt vẽ bằng phông mono của từng máy; ở máy đo, dấu tiếng Việt nằm lệch
// khỏi chữ ("thử lại", "rồi"). Phép thử dựng trang không thấy được chuyện này (không có trình duyệt), nên ở đây giữ
// QUY TẮC ở mức mã, đủ để lỗi không quay lại theo đường cũ:
//   1. Bốn thẻ kiểu mã có quy tắc phông chỉ vào phông chữ thường đã nạp, cỡ chữ từ 16 px, ngắt được dòng dài.
//   2. Không bảng kiểu nào gọi phông của máy làm phông chính: mọi khai báo `font`, `font-family` ngoài `@font-face`
//      đều kết thúc bằng `var(--sans)`, `var(--serif)` hoặc là `inherit`; không có tên phông mono nào.
//   3. Hai biến phông bắt đầu bằng phông đã nạp; phông đó có đủ mặt cho tiếng Việt và tệp phông nằm trong kho.
//   4. Tệp chứa quy tắc được nạp vào bảng kiểu chung; thẻ kiểu mã chỉ sinh ra ở bộ hiển thị hướng dẫn, không kèm
//      `style` hay lớp riêng (CSP không cho style trong thẻ).
//   5. Năm bản hướng dẫn thật có đoạn kiểu mã mang dấu tiếng Việt (lý do quy tắc này cần có).
// Phông vẽ thật, độ đậm, tràn ngang ở 1280 và 375 px đo bằng trình duyệt: số ghi ở AUDIT.md phần đợt 7.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HienKhoi, tachKhoi, trongDong } from '@/components/huong-dan/markdown';

const GOC = path.resolve(import.meta.dirname, '..');
const doc = (tep: string): string => readFileSync(path.join(GOC, tep), 'utf8');
const boChuThich = (ma: string): string => ma.replace(/\/\*[\s\S]*?\*\//g, '');
const THU_MUC_KIEU = 'src/styles';
const TEP_KIEU = readdirSync(path.join(GOC, THU_MUC_KIEU))
  .filter((t) => t.endsWith('.css'))
  .sort();
const BAN = ['don-vi', 'phong-2', 'lanh-dao', 'quan-tri', 'sao-luu-phuc-hoi'] as const;
const THE_MA = ['code', 'kbd', 'samp', 'pre'] as const;
const CO_DAU = /[\u00C0-\u024F\u1E00-\u1EFF]/;

/** Bỏ các khối `@font-face { ... }` (ở đó `font-family` là TÊN đặt cho phông nạp, không phải lời gọi phông). */
const boKhoiPhong = (ma: string): string => ma.replace(/@font-face\s*\{[^{}]*\}/g, '');

/** Mọi luật `bộ chọn { khai báo }` ở tầng trong cùng (đủ cho bảng kiểu của kho: không lồng luật trong luật). */
function cacLuat(ma: string): { boChon: string[]; than: string }[] {
  return [...ma.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    boChon: m[1]!
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== ''),
    than: m[2]!,
  }));
}

/** Giá trị của mọi khai báo mang tên đã cho trong một đoạn bảng kiểu. */
function giaTri(ma: string, ten: string): string[] {
  return [...ma.matchAll(new RegExp(`(?:^|[;{\\s])${ten}\\s*:\\s*([^;{}]+)`, 'g'))].map((m) => m[1]!.trim());
}

/** Mọi tệp mã giao diện dưới một thư mục. */
function tepDuoi(thuMuc: string): string[] {
  const ra: string[] = [];
  const di = (d: string): void => {
    for (const ten of readdirSync(path.join(GOC, d))) {
      const p = `${d}/${ten}`;
      if (statSync(path.join(GOC, p)).isDirectory()) di(p);
      else if (/\.(tsx?|html)$/.test(ten)) ra.push(p);
    }
  };
  di(thuMuc);
  return ra.sort();
}

describe('Đợt 7, D9-10: chữ kiểu mã (code, kbd, samp, pre) vẽ bằng phông đã nạp, không bằng phông mono của máy', () => {
  const tatCa = TEP_KIEU.map((t) => ({ tep: t, ma: boChuThich(doc(`${THU_MUC_KIEU}/${t}`)) }));
  const gop = tatCa.map((t) => boKhoiPhong(t.ma)).join('\n');

  it('có đủ bảng kiểu để quét, và tệp nào cũng được nạp vào bảng kiểu chung', () => {
    expect(TEP_KIEU.length).toBeGreaterThanOrEqual(15);
    const chung = boChuThich(doc(`${THU_MUC_KIEU}/index.css`));
    const daNap = [...chung.matchAll(/@import\s+"\.\/([^"]+)"/g)].map((m) => m[1]!);
    expect(TEP_KIEU.filter((t) => t !== 'index.css' && !daNap.includes(t))).toEqual([]);
    // Điểm vào của giao diện nạp đúng bảng kiểu chung đó.
    expect(tepDuoi('app').some((t) => /import\s+['"]@\/styles\/index\.css['"]|styles\/index\.css/.test(doc(t)))).toBe(true);
  });

  it('bốn thẻ kiểu mã có quy tắc phông chỉ vào phông chữ thường đã nạp, cỡ 16 px, không chữ ghép', () => {
    const luat = cacLuat(gop).filter((l) => THE_MA.every((the) => l.boChon.includes(the)));
    expect(luat).toHaveLength(1);
    const than = luat[0]!.than;
    expect(giaTri(than, 'font-family')).toEqual(['var(--sans)']);
    expect(giaTri(than, 'font-size')).toEqual(['16px']);
    expect(giaTri(than, 'font-variant-ligatures')).toEqual(['none']);
    expect(giaTri(than, 'color')).toEqual(['var(--chu)']);
  });

  it.each(THE_MA)('thẻ %s: không luật nào đặt lại phông khác hay cỡ chữ dưới 16 px; chuỗi dài ngắt được dòng', (the) => {
    // Mọi luật có bộ chọn kết thúc ở chính thẻ này (kể cả dạng "pre code", ".lop code").
    const cuaThe = cacLuat(gop).filter((l) => l.boChon.some((b) => new RegExp(`(^|[\\s>+~])${the}$`).test(b)));
    expect(cuaThe.length).toBeGreaterThanOrEqual(2);
    const than = cuaThe.map((l) => l.than).join(';');
    for (const ho of giaTri(than, 'font-family')) expect(ho).toBe('var(--sans)');
    expect(giaTri(than, 'font')).toEqual([]);
    for (const co of giaTri(than, 'font-size')) expect(Number.parseFloat(co)).toBeGreaterThanOrEqual(16);
    expect(giaTri(than, 'overflow-wrap')).toContain('anywhere');
    // Không giữ nguyên một dòng: câu dài phải xuống dòng ở màn hình 375 px.
    for (const kieu of giaTri(than, 'white-space')) expect(['normal', 'pre-wrap']).toContain(kieu);
    expect(giaTri(than, 'white-space').length).toBeGreaterThanOrEqual(1);
  });

  it('không bảng kiểu nào gọi phông của máy làm phông chính: mọi khai báo phông đều về hai biến phông đã nạp', () => {
    const sai: string[] = [];
    let dem = 0;
    for (const { tep, ma } of tatCa) {
      const ngoai = boKhoiPhong(ma);
      for (const v of giaTri(ngoai, 'font-family')) {
        dem++;
        if (!/^(var\(--sans\)|var\(--serif\)|inherit)$/.test(v)) sai.push(`${tep}: font-family: ${v}`);
      }
      for (const v of giaTri(ngoai, 'font')) {
        dem++;
        if (!/(^|\s)(var\(--sans\)|var\(--serif\))$/.test(v) && v !== 'inherit') sai.push(`${tep}: font: ${v}`);
      }
    }
    expect(sai).toEqual([]);
    // Phép quét có việc để làm (bảng kiểu của kho có vài chục khai báo phông).
    expect(dem).toBeGreaterThanOrEqual(40);
  });

  it('không tên phông mono hay họ phông chung của máy nào trong bảng kiểu (ngoài phần dự phòng của hai biến phông)', () => {
    const TEN_CAM =
      /\b(monospace|ui-monospace|system-ui|ui-sans-serif|ui-serif|cursive|fantasy|courier|consolas|menlo|monaco|dejavu|liberation|lucida|sfmono|sf mono|cascadia|roboto mono|source code|fira|jetbrains|ubuntu mono|andale)\b/i;
    for (const { tep, ma } of tatCa) expect([tep, TEN_CAM.exec(boKhoiPhong(ma))?.[0] ?? null]).toEqual([tep, null]);
    // Họ phông chung (serif, sans-serif) chỉ được đứng trong định nghĩa của hai biến phông, ở cuối, làm dự phòng.
    const bien = boChuThich(doc(`${THU_MUC_KIEU}/bien.css`));
    const conLai = gop.replace(/--(sans|serif)\s*:[^;]+;/g, '');
    expect(/(^|[\s,:])(sans-serif|serif)\s*[;,}]/.exec(conLai)?.[0] ?? null).toBeNull();
    expect(giaTri(bien, '--sans')).toEqual(['"Source Sans 3", "Segoe UI", Arial, sans-serif']);
    expect(giaTri(bien, '--serif')).toHaveLength(1);
    expect(giaTri(bien, '--serif')[0]).toMatch(/^"Noto Serif", /);
  });

  it('phông đứng đầu hai biến đều là phông đã nạp từ kho, có mặt cho chữ tiếng Việt, tệp phông có thật', () => {
    const khoi = [...boChuThich(doc(`${THU_MUC_KIEU}/fonts.css`)).matchAll(/@font-face\s*\{([^{}]*)\}/g)].map((m) => m[1]!);
    expect(khoi).toHaveLength(6);
    const mat = khoi.map((k) => ({
      ho: giaTri(k, 'font-family')[0]!.replace(/"/g, ''),
      dam: giaTri(k, 'font-weight')[0]!,
      kieu: giaTri(k, 'font-style')[0]!,
      tep: /url\("([^"]+)"\)\s*format\("woff2"\)/.exec(giaTri(k, 'src')[0]!)?.[1] ?? '',
      vung: giaTri(k, 'unicode-range')[0] ?? '',
    }));
    // Chữ thường và chữ kiểu mã: Source Sans 3 độ đậm 400 và 600; tiêu đề: Noto Serif 700. Không mặt nghiêng.
    expect(mat.map((m) => `${m.ho} ${m.dam} ${m.kieu}`).sort()).toEqual(
      ['Noto Serif 700 normal', 'Noto Serif 700 normal', 'Source Sans 3 400 normal', 'Source Sans 3 400 normal', 'Source Sans 3 600 normal', 'Source Sans 3 600 normal'].sort(),
    );
    for (const m of mat) {
      // Tệp phông nằm trong kho (không địa chỉ ngoài), đúng định dạng woff2.
      expect(m.tep).toMatch(/^phong-chu\/[a-z0-9-]+\.woff2$/);
      const duong = path.join(GOC, THU_MUC_KIEU, m.tep);
      expect([m.tep, existsSync(duong)]).toEqual([m.tep, true]);
      expect(readFileSync(duong).subarray(0, 4).toString('latin1')).toBe('wOF2');
    }
    // Mỗi họ, mỗi độ đậm có một mặt phủ khối chữ tiếng Việt có dấu (U+1EA0 đến U+1EF9) và các chữ ă, đ, ơ, ư.
    for (const khoa of ['Noto Serif 700', 'Source Sans 3 400', 'Source Sans 3 600']) {
      const cua = mat.filter((m) => `${m.ho} ${m.dam}` === khoa);
      expect([khoa, cua.some((m) => /U\+1EA0-1EF9/.test(m.vung) && /U\+102-103/.test(m.vung) && /U\+110-111/.test(m.vung) && /U\+1A0-1A1/.test(m.vung) && /U\+1AF-1B0/.test(m.vung))]).toEqual([khoa, true]);
    }
  });

  it('thẻ kiểu mã chỉ sinh ra ở bộ hiển thị hướng dẫn; không thẻ nào kèm style hay lớp riêng', () => {
    const noiSinh: string[] = [];
    for (const t of [...tepDuoi('src/pages'), ...tepDuoi('src/components'), ...tepDuoi('src/hooks'), ...tepDuoi('app')]) {
      const ma = doc(t);
      if (/<(code|kbd|samp|pre|tt)\b/.test(ma) || /createElement\(\s*['"](code|kbd|samp|pre|tt)['"]/.test(ma)) noiSinh.push(t);
    }
    expect(noiSinh).toEqual(['src/components/huong-dan/markdown.tsx']);
    const boHien = doc('src/components/huong-dan/markdown.tsx');
    expect(boHien.match(/<code\b[^>]*>/g)).toEqual(['<code key={i}>']);
    expect(boHien).not.toMatch(/style=|dangerouslySetInnerHTML|fontFamily/);
    // Dựng thật một câu có dấu: thẻ code trần, chữ nguyên văn (kể cả ký tự của HTML), không thuộc tính nào.
    const cau = 'Bấm lại. Nếu vẫn `Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.` thì chờ; còn `<b style="font-family:monospace">x</b>` là chữ.';
    const html = renderToStaticMarkup(createElement('p', null, trongDong(cau)));
    expect(html).toBe(
      '<p>Bấm lại. Nếu vẫn <code>Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.</code> thì chờ; còn <code>&lt;b style=&quot;font-family:monospace&quot;&gt;x&lt;/b&gt;</code> là chữ.</p>',
    );
  });

  it('năm bản hướng dẫn thật: thẻ kiểu mã có mang dấu tiếng Việt, dựng ra không thuộc tính, không dấu rời', () => {
    let tongThe = 0;
    let tongCoDau = 0;
    for (const ten of BAN) {
      const nguon = doc(`docs/huong-dan/${ten}.md`);
      // Chữ nguồn ở dạng dựng sẵn (NFC): dấu rời (U+0300 đến U+036F) sẽ bị nhiều phông vẽ lệch.
      expect([ten, /[\u0300-\u036f]/.test(nguon)]).toEqual([ten, false]);
      expect([ten, nguon === nguon.normalize('NFC')]).toEqual([ten, true]);
      const html = tachKhoi(nguon)
        .map((k, i) =>
          k.loai === 'tieu'
            ? renderToStaticMarkup(createElement(`h${Math.max(2, k.cap)}`, null, trongDong(k.chu)))
            : renderToStaticMarkup(createElement(HienKhoi, { k, nhan: `Bảng ${i}` })),
        )
        .join('\n');
      const the = [...html.matchAll(/<code([^>]*)>([^<]*)<\/code>/g)];
      expect([ten, the.length > 0]).toEqual([ten, true]);
      // Thẻ code trần: không style, không class, không thuộc tính nào khác.
      expect([ten, the.filter((m) => m[1] !== '').length]).toEqual([ten, 0]);
      expect([ten, /<(kbd|samp|pre|tt)\b/.test(html)]).toEqual([ten, false]);
      expect([ten, /\sstyle=/.test(html)]).toEqual([ten, false]);
      // Tiêu đề không chứa thẻ kiểu mã (cỡ chữ 16 px của thẻ sẽ lệch với cỡ tiêu đề).
      expect([ten, /<h[1-6][^>]*>[^\n]*<code/.test(html)]).toEqual([ten, false]);
      tongThe += the.length;
      tongCoDau += the.filter((m) => CO_DAU.test(m[2]!)).length;
    }
    // Số đo ở commit 3d27b80: 42 thẻ ở năm bản, 15 thẻ mang dấu. Ở commit 3716da8: 42 thẻ, 11 thẻ mang dấu (bản sao lưu,
    // phục hồi đưa ba câu trích và một đuôi tên tệp có dấu ra khỏi dấu mã). Phép thử chỉ đòi "có", để sửa câu chữ không làm đỏ.
    expect(tongThe).toBeGreaterThanOrEqual(20);
    expect(tongCoDau).toBeGreaterThanOrEqual(8);
  });
});
