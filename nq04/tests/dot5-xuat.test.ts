// Đợt 5, phần 1 (ARCHITECTURE.md mục 20.6, 20.7, 20.11 điểm 7): chữ do người dùng viết đi vào ba tệp xuất.
//
// Điều phải giữ:
//   - Chữ do đơn vị viết (lý do chậm, khó khăn, đề xuất) và tên đơn vị do Quản trị đặt được chép vào tệp như CHỮ THƯỜNG,
//     kể cả khi bắt đầu bằng =, +, -, @, tab, xuống dòng, hay chứa thẻ của Word, dấu &, <, ]]>, ký tự điều khiển.
//   - Tệp Excel không có ô công thức nào, không liên kết ra ngoài. Tệp Word không có trường (field), không liên kết,
//     không thẻ nào ngoài các thẻ mà một bản xuất bình thường có.
//   - Mọi phần XML trong hai gói tệp đều đúng cú pháp (bộ kiểm chặt ở dưới), nghĩa là Excel và Word mở được.
//   - Ô số vẫn là số thật; ô chưa có số liệu là dấu "–".
// Hai đường đưa chữ vào: (1) qua đúng API của đơn vị (chữ đã qua bước chuẩn hóa của máy chủ); (2) đặt thẳng vào CSDL
// (phòng khi có đường nhập khác không chuẩn hóa, ví dụ tên đơn vị nhập từ tệp Excel): tệp xuất phải tự an toàn.
import readXlsxFile from 'read-excel-file/node';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { idNhiemVu, luuViec } from './helpers/dot-2';
import { datNgayNghiepVu, luuBaoCao } from './helpers/dot-3';
import { BA_TEP, bangSauMuc, datBaoCao, docDocx, docXlsxCoKieu, dongTieuDe, dungBoDot5, muoiHaiSo, taiTepXuat, trangCua } from './helpers/dot-5';
import type { BoDot5, DonViDot5, OTep, TepDocx, TepXlsx, TepXuat } from './helpers/dot-5';
import type { Khach } from './helpers/khach';
import { maLoi } from './helpers/khach';
import { docZip } from './helpers/zip';

const NGAY = '2027-07-15';

/**
 * [điều được ghi vào CSDL, điều phải thấy trong tệp]. Cột hai viết tay: tệp xuất chỉ được bỏ ký tự mà XML không nhận
 * (ký tự điều khiển trừ tab và xuống dòng, U+FFFE, U+FFFF, U+FFFD); mọi ký tự khác giữ nguyên, đúng thứ tự.
 */
const CHU_THO: [string, string][] = [
  ['=1+1', '=1+1'],
  ['+1+1', '+1+1'],
  ['-1+1', '-1+1'],
  ['@SUM(1,1)', '@SUM(1,1)'],
  ['=HYPERLINK("http://vi-du.invalid/a?b=1&c=2","bấm vào đây")', '=HYPERLINK("http://vi-du.invalid/a?b=1&c=2","bấm vào đây")'],
  ["=cmd|' /C calc'!A0", "=cmd|' /C calc'!A0"],
  ['=1+1\u0000', '=1+1'],
  ['\u0000=1+1', '=1+1'],
  ['\t=1+1', '\t=1+1'],
  ['\n=1+1', '\n=1+1'],
  ['\r=1+1', '=1+1'],
  [' =1+1 ', ' =1+1 '],
  ['<w:fldSimple w:instr="HYPERLINK http://vi-du.invalid"><w:r><w:t>bấm</w:t></w:r></w:fldSimple>', '<w:fldSimple w:instr="HYPERLINK http://vi-du.invalid"><w:r><w:t>bấm</w:t></w:r></w:fldSimple>'],
  [
    '</w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>DDEAUTO x y</w:instrText></w:r><w:r><w:t>',
    '</w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>DDEAUTO x y</w:instrText></w:r><w:r><w:t>',
  ],
  ['</t></si><si><t>chen', '</t></si><si><t>chen'],
  ['</v></c><c r="A1"><f>1+1</f></c>', '</v></c><c r="A1"><f>1+1</f></c>'],
  ['A & B', 'A & B'],
  ['x < y > z', 'x < y > z'],
  [']]>', ']]>'],
  ['<![CDATA[x]]>', '<![CDATA[x]]>'],
  ['&amp; &lt; &#x41; &#65; &khong_co;', '&amp; &lt; &#x41; &#65; &khong_co;'],
  ['<script>alert(1)</script>', '<script>alert(1)</script>'],
  ['"><img src=x onerror=alert(1)>', '"><img src=x onerror=alert(1)>'],
  ["'; DROP TABLE don_vi; --", "'; DROP TABLE don_vi; --"],
  ['_x000D_', '_x000D_'],
  ['_x0041_ và _x005F_ và _x005f_x0041_', '_x0041_ và _x005F_ và _x005f_x0041_'],
  ['a\u0001b\u000bc\u001fd\u007fe\u0085f', 'abcdef'],
  ['a\ufffeb\uffffc\ufffdd', 'abcd'],
  ['dòng 1\ndòng 2\tcột', 'dòng 1\ndòng 2\tcột'],
  ['dòng 1\r\ndòng 2', 'dòng 1\ndòng 2'],
  ['chữ ngoài mặt phẳng cơ bản \u{1F600} \u{20BB7}', 'chữ ngoài mặt phẳng cơ bản \u{1F600} \u{20BB7}'],
  ['<?xml version="1.0"?><!DOCTYPE a [<!ENTITY x SYSTEM "file:///etc/hostname">]><a>&x;</a>', '<?xml version="1.0"?><!DOCTYPE a [<!ENTITY x SYSTEM "file:///etc/hostname">]><a>&x;</a>'],
];

/** Tên đơn vị lạ, đặt thẳng vào CSDL: [tên trong CSDL, tên phải thấy trong tệp]. */
const TEN_THO: [string, string][] = [
  ['=HYPERLINK("http://vi-du.invalid") #N1', '=HYPERLINK("http://vi-du.invalid") #N1'],
  ['+1+1 #N2', '+1+1 #N2'],
  ['-1+1 #N3', '-1+1 #N3'],
  ['@SUM(A1:A9) #N4', '@SUM(A1:A9) #N4'],
  ['\t=1+1 #N5', '\t=1+1 #N5'],
  ['<w:fldSimple w:instr="DATE"/> #N6', '<w:fldSimple w:instr="DATE"/> #N6'],
  ['Xã Mẫu & "Con" <b> ]]> \' #N7', 'Xã Mẫu & "Con" <b> ]]> \' #N7'],
  ['Xã Mẫu\u0000\u0007 _x0041_ #N8', 'Xã Mẫu _x0041_ #N8'],
];

// ---------- Bộ kiểm cú pháp XML, chặt ----------

const KY_TU_XML_KHONG_NHAN = /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u;
const THUC_THE = /&(?!(?:amp|lt|gt|quot|apos|#[0-9]+|#x[0-9a-fA-F]+);)/;
const MANH = /<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<\/([^\s<>/]+)\s*>|<([^\s<>/!?=]+)((?:\s+[^\s<>/=]+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>|([^<]+)/y;

/** Trả về lỗi đầu tiên, hoặc null khi tài liệu đúng cú pháp XML 1.0 (không DTD, không CDATA: hai tệp xuất không dùng). */
function loiXml(xml: string): string | null {
  const chu = xml.charCodeAt(0) === 0xfeff ? xml.slice(1) : xml;
  const la = KY_TU_XML_KHONG_NHAN.exec(chu);
  if (la) return `ký tự XML không nhận U+${la[0].codePointAt(0)!.toString(16)} ở vị trí ${la.index}`;
  const chong: string[] = [];
  let soGoc = 0;
  MANH.lastIndex = 0;
  let viTri = 0;
  while (viTri < chu.length) {
    MANH.lastIndex = viTri;
    const m = MANH.exec(chu);
    if (!m) return `không đọc được ở vị trí ${viTri}: ${JSON.stringify(chu.slice(viTri, viTri + 60))}`;
    viTri = MANH.lastIndex;
    if (m[1] !== undefined) {
      if (chong.pop() !== m[1]) return `thẻ đóng </${m[1]}> không khớp ở vị trí ${m.index}`;
    } else if (m[2] !== undefined) {
      if (THUC_THE.test(m[3] ?? '')) return `thuộc tính có dấu & trần ở vị trí ${m.index}`;
      if (chong.length === 0) soGoc++;
      if (m[4] !== '/') chong.push(m[2]);
    } else if (m[5] !== undefined) {
      if (chong.length === 0) {
        if (m[5].trim() !== '') return `chữ nằm ngoài thẻ gốc ở vị trí ${m.index}`;
      } else if (THUC_THE.test(m[5])) return `dấu & trần ở vị trí ${m.index}`;
      else if (m[5].includes(']]>')) return `chuỗi ]]> trần ở vị trí ${m.index}`;
    }
  }
  if (chong.length > 0) return `còn thẻ chưa đóng: ${chong.join(' > ')}`;
  return soGoc === 1 ? null : `có ${soGoc} thẻ gốc`;
}

/** Excel đọc `_xHHHH_` trong chuỗi là mã ký tự; `_x005F_` là dấu gạch dưới thật. Giải mã như Excel làm. */
const giaiMaExcel = (s: string): string => s.replace(/_x([0-9A-Fa-f]{4})_/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)));

const moiO = (tep: TepXlsx): { trang: string; o: OTep }[] => tep.tenTrang.flatMap((t) => trangCua(tep, t).flatMap((d) => d.map((o) => ({ trang: t, o }))));
const tenThe = (xml: string): string[] => [...new Set([...xml.matchAll(/<([A-Za-z][\w:.-]*)[\s/>]/g)].map((m) => m[1]!))].sort();

describe('Chữ do người dùng viết trong ba tệp xuất: luôn là chữ thường, tệp luôn mở được', () => {
  let b: BoDot5;
  let q1: number;
  let q2: number;
  /** Đơn vị thứ i mang chuỗi thứ i của CHU_THO. */
  const donViChu: DonViDot5[] = [];
  const donViTen: DonViDot5[] = [];
  let tep: Record<TepXuat, Buffer>;
  let tepNam: Record<TepXuat, Buffer>;
  let soLieu: TepXlsx;
  let nhiemVu: TepXlsx;
  let word: TepDocx;
  let chung02: number;

  beforeAll(async () => {
    b = await dungBoDot5();
    datNgayNghiepVu(NGAY);
    q1 = b.ky.quy[1];
    q2 = b.ky.quy[2];
    await b.datKy(q1, 'DA_KHOA');
    await b.datKy(q2, 'DANG_MO');
    chung02 = await idNhiemVu(b.bo.db, 'CHUNG-02');
    const dat = async (d: DonViDot5, i: number, chu: string): Promise<void> => {
      // Việc CHUNG-02 (hạn 30/6/2026) đang làm: quá hạn, có lý do chậm.
      await b.bo.db.viecDonVi.create({ data: { nhiemVuId: chung02, donViId: d.id, trangThai: 'DANG_LAM', lyDoCham: chu, ngayDuKien: '2027-12-31', phienBan: 1 } });
      // Báo cáo quý I đã xác nhận: 11 ô có số, ô S12 chưa có số liệu; khó khăn và đề xuất là chuỗi lạ.
      await datBaoCao(b.bo, q1, d.id, 'DA_XAC_NHAN', { so: muoiHaiSo((ma, j) => (ma === 'S12' ? null : ma === 'S07' || ma === 'S08' ? (i + 1) * 1500 : i + j)), khoKhan: chu, deXuat: chu });
    };
    for (const [i, [chu]] of CHU_THO.entries()) {
      const d = await b.themDonVi(`Xã Mẫu H${String(i + 1).padStart(2, '0')}`, null);
      donViChu.push(d);
      await dat(d, i, chu);
    }
    for (const [i, [ten]] of TEN_THO.entries()) {
      const d = await b.themDonVi(ten, null);
      donViTen.push(d);
      await dat(d, i, `Lý do thường của đơn vị N${i + 1}.`);
    }
    // Mỗi tài khoản mỗi lúc chỉ xuất một tệp, nên tải lần lượt.
    const tai = async (k: Khach, chon: { kyId: number } | { nam: number }): Promise<Record<TepXuat, Buffer>> => {
      const ra = {} as Record<TepXuat, Buffer>;
      for (const t of BA_TEP) ra[t] = await taiTepXuat(k, t, chon);
      return ra;
    };
    tep = await tai(b.thamDinh.k, { kyId: q1 });
    tepNam = await tai(b.lanhDao.k, { nam: 2027 });
    soLieu = docXlsxCoKieu(tep['so-lieu.xlsx']);
    nhiemVu = docXlsxCoKieu(tep['nhiem-vu.xlsx']);
    word = docDocx(tep['bao-cao.docx']);
  }, 300_000);
  afterAll(() => b.dong());

  it('bộ kiểm cú pháp XML của test bắt được tệp hỏng (tự thử trước khi dùng)', () => {
    expect(loiXml('<a><b x="1">chữ &amp; số</b><c/></a>')).toBeNull();
    for (const hong of ['<a><b></a>', '<a>x & y</a>', '<a>x < y</a>', '<a>]]></a>', '<a>\u0001</a>', '<a/><b/>', '<a x=1/>', '<a>&khong;</a>', '<a><b></b>', 'x<a/>', '<a x="<"/>', '<a>\ufffe</a>']) {
      expect(loiXml(hong), hong).not.toBeNull();
    }
    expect(giaiMaExcel('_x005F_x0041_ _x0041_')).toBe('_x0041_ A');
  });

  it('mọi phần XML của sáu tệp (theo quý và cả năm) đúng cú pháp; gói tệp không có phần lạ, không liên kết ra ngoài', () => {
    for (const [ten, bo] of [['quý', tep], ['năm', tepNam]] as const) {
      for (const t of BA_TEP) {
        const zip = docZip(bo[t]);
        let soPhan = 0;
        for (const [muc, noiDung] of zip) {
          if (!/\.(xml|rels)$/.test(muc)) continue;
          soPhan++;
          expect(loiXml(noiDung.toString('utf8')), `${ten} ${t} ${muc}`).toBeNull();
          expect(noiDung.toString('utf8'), `${ten} ${t} ${muc}`).not.toMatch(/TargetMode="External"|<!DOCTYPE|<!ENTITY/);
        }
        expect(soPhan, `${ten} ${t}`).toBeGreaterThanOrEqual(5);
        expect([...zip.keys()].filter((m) => /externalLink|vbaProject|oleObject|embeddings|activeX|connections|ddeLink|customXml|\.bin$|\.vml$/i.test(m)), `${ten} ${t}`).toEqual([]);
      }
    }
  });

  it('Excel: không ô công thức nào, mọi ô là số hoặc chuỗi dùng chung; ô số vẫn là số thật, ô chưa có số liệu là "–"', async () => {
    for (const [ten, bo] of [['quý', tep], ['năm', tepNam]] as const) {
      for (const t of ['so-lieu.xlsx', 'nhiem-vu.xlsx'] as const) {
        const x = docXlsxCoKieu(bo[t]);
        expect([x.coCongThuc, x.kieuLa], `${ten} ${t}`).toEqual([false, []]);
        for (const [muc, noiDung] of docZip(bo[t])) {
          if (muc.startsWith('xl/worksheets/')) expect(noiDung.toString('utf8'), `${ten} ${t} ${muc}`).not.toMatch(/<f[\s>/]|t="(?:str|e|b|inlineStr|d)"|<hyperlink|<dataValidation|<definedName|<oleObject/);
        }
      }
    }
    // Dòng của đơn vị mang chuỗi lạ ở trang số liệu: 11 ô số là số, ô S12 là "–".
    const trang = trangCua(soLieu, soLieu.tenTrang[0]!);
    const dau = dongTieuDe(trang, 'Đơn vị');
    const cot = (ma: string): number => trang[dau]!.findIndex((o) => typeof o === 'string' && o.startsWith(`${ma}.`));
    for (const [i, d] of [...donViChu.entries()].slice(0, 6)) {
      const dong = trang.find((x) => x[0] === d.ten)!;
      expect(dong, d.ten).toBeDefined();
      expect([dong[cot('S01')], dong[cot('S02')], dong[cot('S07')], dong[cot('S12')]], d.ten).toEqual([i, i + 1, (i + 1) * 1.5, '–']);
    }
    // Bộ đọc thứ hai (thư viện đọc Excel của chính hệ thống) mở được mọi trang của bốn tệp Excel.
    for (const bo of [tep, tepNam]) {
      for (const t of ['so-lieu.xlsx', 'nhiem-vu.xlsx'] as const) {
        const x = docXlsxCoKieu(bo[t]);
        const doc = await readXlsxFile(bo[t]);
        expect(doc.map((d) => d.sheet), t).toEqual(x.tenTrang);
        for (const d of doc) expect(d.data.length, `${t} ${d.sheet}`).toBeGreaterThanOrEqual(1);
        expect(doc.reduce((a, d) => a + d.data.length, 0), t).toBeGreaterThan(CHU_THO.length);
        if (t !== 'nhiem-vu.xlsx') continue;
        // Bộ đọc này cũng thấy chuỗi lạ là chữ, đúng từng ký tự (trừ các chuỗi có mã _xHHHH_, mỗi bộ đọc giải mã một kiểu).
        const chu = new Set(doc.flatMap((d) => d.data.flat()).filter((o): o is string => typeof o === 'string'));
        for (const [, mong] of CHU_THO) {
          if (/_x[0-9A-Fa-f]{4}_/.test(mong)) continue;
          expect(chu.has(mong) || chu.has(mong.trim()), JSON.stringify(mong)).toBe(true);
        }
      }
    }
  }, 120_000);

  it('Excel danh mục nhiệm vụ: lý do chậm là chuỗi lạ được chép đúng từng ký tự, ở ô kiểu chuỗi; bản cả năm cũng vậy', () => {
    for (const x of [nhiemVu, docXlsxCoKieu(tepNam['nhiem-vu.xlsx'])]) {
      const trang = trangCua(x, 'Từng đơn vị');
      const dau = dongTieuDe(trang, 'Đơn vị');
      const cotLyDo = trang[dau]!.indexOf('Lý do chậm');
      const cotMa = trang[dau]!.indexOf('Mã việc');
      expect([cotLyDo > 0, cotMa > 0]).toEqual([true, true]);
      for (const [i, [, mong]] of CHU_THO.entries()) {
        const dong = trang.find((d) => d[0] === donViChu[i]!.ten && d[cotMa] === 'CHUNG-02')!;
        expect(dong, donViChu[i]!.ten).toBeDefined();
        expect(typeof dong[cotLyDo], JSON.stringify(mong)).toBe('string');
        expect(giaiMaExcel(dong[cotLyDo] as string), JSON.stringify(mong)).toBe(mong);
        expect(dong[trang[dau]!.indexOf('Tình trạng')], donViChu[i]!.ten).toBe('Quá hạn');
      }
    }
  });

  it('Word: lý do chậm, khó khăn, đề xuất là chuỗi lạ được chép đúng từng ký tự (xuống dòng thành ngắt dòng); không sinh trường, liên kết hay thẻ lạ', () => {
    for (const [ten, w] of [['quý', word], ['năm', docDocx(tepNam['bao-cao.docx'])]] as const) {
      const cham = bangSauMuc(w, '5. ')[0]!;
      const kho = bangSauMuc(w, '6. ')[0]!;
      const lech = ten === 'năm' ? 1 : 0;
      for (const [i, [, mong]] of CHU_THO.entries()) {
        const d = donViChu[i]!;
        const dongCham = cham.find((x) => x[0] === d.ten)!;
        expect(dongCham, `${ten} ${d.ten}`).toBeDefined();
        expect(dongCham.slice(1), `${ten} ${d.ten}`).toEqual([expect.stringMatching(/^CHUNG-02\. /), '30/06/2026', 'Quá hạn', mong]);
        const dongKho = kho.find((x) => x[lech] === d.ten)!;
        expect(dongKho.slice(lech + 1), `${ten} ${d.ten}`).toEqual([mong, mong]);
      }
      // Không trường, không liên kết, không đối tượng nhúng; chuỗi lạ chỉ nằm trong <w:t> dưới dạng đã mã hóa.
      expect(w.xml, ten).not.toMatch(/<w:(fldSimple|instrText|fldChar|hyperlink|object|altChunk|pict|drawing|smartTag|sdt|customXml|ins|del)[\s>/]/);
      expect(w.xml, ten).not.toMatch(/<(script|img|f|si|c|v)[\s>/]/);
      // Chỉ có các thẻ mà bản xuất bình thường dùng.
      expect(tenThe(w.xml), ten).toEqual(THE_WORD);
    }
  });

  it('tên đơn vị lạ (đặt thẳng vào CSDL): hiện đúng từng ký tự ở mọi nơi tên xuất hiện trong ba tệp, không nơi nào bị cắt hay đổi', () => {
    for (const [i, [, mong]] of TEN_THO.entries()) {
      const dau = `#N${i + 1}`;
      for (const x of [soLieu, nhiemVu, docXlsxCoKieu(tepNam['so-lieu.xlsx']), docXlsxCoKieu(tepNam['nhiem-vu.xlsx'])]) {
        const co = moiO(x).filter((o) => typeof o.o === 'string' && o.o.includes(dau));
        expect(co.length, `${dau} ${x.tenTrang.join(',')}`).toBeGreaterThan(0);
        for (const o of co) expect(giaiMaExcel(o.o as string), `${dau} ở trang ${o.trang}`).toBe(mong);
      }
      for (const w of [word, docDocx(tepNam['bao-cao.docx'])]) {
        const co = w.khoi.flatMap((k) => (k.loai === 'bang' ? k.dong.flat() : [k.chu])).filter((c) => c.includes(dau));
        expect(co.length, dau).toBeGreaterThanOrEqual(2);
        for (const c of co) expect(c, dau).toBe(mong);
      }
    }
  });

  it('qua đúng API của đơn vị: lý do chậm, khó khăn, đề xuất bắt đầu bằng =, +, -, @, có thẻ Word, &, <, ]]> được nhận, lưu như chữ và ra tệp như chữ', async () => {
    await b.datKy(q1, 'DANG_MO');
    const QUA_API = ['=1+1', '+1+1', '-1+1', '@SUM(1,1)', '\t=1+1\t', '\n=2+2\n', '<w:fldSimple w:instr="DATE"/>', 'A & B < C ]]> D "E" \'F\'', '=HYPERLINK("http://vi-du.invalid","bấm")', 'dòng 1\r\ndòng 2'];
    const MA_VIEC = ['CHUNG-02', 'CHUNG-03', 'CHUNG-05'];
    const ghi: { donVi: DonViDot5; ma: string; gui: string; luu: string }[] = [];
    const kho: { donVi: DonViDot5; khoKhan: string; deXuat: string }[] = [];
    for (let i = 0; i < 4; i++) {
      const d = await b.themDonVi(`Xã Mẫu Q${i + 1}`, `xa_mau_q${i + 1}`);
      for (const [j, ma] of MA_VIEC.entries()) {
        const gui = QUA_API[(i * 3 + j) % QUA_API.length]!;
        const id = await idNhiemVu(b.bo.db, ma);
        const res = await luuViec(d.tk!.k, id, { trangThai: 'DANG_LAM', lyDoCham: gui, ngayDuKien: '2027-12-31' });
        expect(res.status, `${d.ten} ${ma} ${JSON.stringify(gui)}: ${JSON.stringify(res.body).slice(0, 200)}`).toBe(200);
        const luu = (await b.bo.db.viecDonVi.findUniqueOrThrow({ where: { nhiemVuId_donViId: { nhiemVuId: id, donViId: d.id } } })).lyDoCham!;
        ghi.push({ donVi: d, ma, gui, luu });
      }
      const [k1, k2] = [QUA_API[(i * 2) % QUA_API.length]!, QUA_API[(i * 2 + 1) % QUA_API.length]!];
      const res = await luuBaoCao(d.tk!.k, q1, { khoKhan: k1, deXuat: k2 });
      expect(res.status, `${d.ten}: ${JSON.stringify(res.body).slice(0, 200)}`).toBe(200);
      const bc = await b.bo.db.baoCaoKy.findUniqueOrThrow({ where: { donViId_kyId: { donViId: d.id, kyId: q1 } } });
      kho.push({ donVi: d, khoKhan: bc.khoKhan!, deXuat: bc.deXuat! });
      // Đường gửi và xác nhận thật đã có test ở đợt 3; ở đây chỉ cần báo cáo ở trạng thái đã xác nhận để vào Word.
      await b.bo.db.baoCaoKy.update({ where: { id: bc.id }, data: { trangThai: 'DA_XAC_NHAN', guiLuc: new Date('2027-04-03T02:00:00.000Z'), xacNhanLuc: new Date('2027-04-04T02:00:00.000Z') } });
    }
    // Ký tự NUL bị từ chối ngay ở cửa vào (400, không lưu gì); ký tự điều khiển khác bị bỏ đi khi lưu.
    const dvThu = ghi[0]!.donVi;
    const idChung02 = await idNhiemVu(b.bo.db, 'CHUNG-02');
    const lyDoDangLuu = async (): Promise<string | null> => (await b.bo.db.viecDonVi.findUniqueOrThrow({ where: { nhiemVuId_donViId: { nhiemVuId: idChung02, donViId: dvThu.id } } })).lyDoCham;
    for (const xau of ['=1+1\u0000', '\u0000', 'a\u0000b']) {
      const res = await luuViec(dvThu.tk!.k, idChung02, { trangThai: 'DANG_LAM', lyDoCham: xau, ngayDuKien: '2027-12-31' });
      expect([res.status, maLoi(res)], JSON.stringify(xau)).toEqual([400, 'VALIDATION_ERROR']);
      const res2 = await luuBaoCao(dvThu.tk!.k, q1, { khoKhan: xau });
      expect([res2.status, maLoi(res2)], JSON.stringify(xau)).toEqual([400, 'VALIDATION_ERROR']);
      expect(await lyDoDangLuu()).toBe(ghi[0]!.luu);
    }
    for (const [xau, mong] of [['=a\u0007b', '=ab'], ['=a\u001bb\u007fc\u0085d', '=abcd'], ['=a\u000bb\u000cc', '=abc']] as const) {
      const res = await luuViec(dvThu.tk!.k, idChung02, { trangThai: 'DANG_LAM', lyDoCham: xau, ngayDuKien: '2027-12-31' });
      expect(res.status, JSON.stringify(xau)).toBe(200);
      expect(await lyDoDangLuu(), JSON.stringify(xau)).toBe(mong);
    }
    expect((await luuViec(dvThu.tk!.k, idChung02, { trangThai: 'DANG_LAM', lyDoCham: ghi[0]!.gui, ngayDuKien: '2027-12-31' })).status).toBe(200);
    expect(await lyDoDangLuu()).toBe(ghi[0]!.luu);
    // Máy chủ chuẩn hóa: bỏ khoảng trắng hai đầu, \r\n thành \n. Dấu =, +, -, @ ở đầu được giữ.
    const daLuu = Object.fromEntries(ghi.map((g) => [g.gui, g.luu]));
    expect(daLuu).toEqual({
      '=1+1': '=1+1',
      '+1+1': '+1+1',
      '-1+1': '-1+1',
      '@SUM(1,1)': '@SUM(1,1)',
      '\t=1+1\t': '=1+1',
      '\n=2+2\n': '=2+2',
      '<w:fldSimple w:instr="DATE"/>': '<w:fldSimple w:instr="DATE"/>',
      'A & B < C ]]> D "E" \'F\'': 'A & B < C ]]> D "E" \'F\'',
      '=HYPERLINK("http://vi-du.invalid","bấm")': '=HYPERLINK("http://vi-du.invalid","bấm")',
      'dòng 1\r\ndòng 2': 'dòng 1\ndòng 2',
    });

    const x = docXlsxCoKieu(await taiTepXuat(b.lanhDao.k, 'nhiem-vu.xlsx', { kyId: q1 }));
    expect([x.coCongThuc, x.kieuLa]).toEqual([false, []]);
    const trang = trangCua(x, 'Từng đơn vị');
    const dau = dongTieuDe(trang, 'Đơn vị');
    const [cotMa, cotLyDo] = [trang[dau]!.indexOf('Mã việc'), trang[dau]!.indexOf('Lý do chậm')];
    for (const g of ghi) {
      const dong = trang.find((d) => d[0] === g.donVi.ten && d[cotMa] === g.ma)!;
      expect(giaiMaExcel(dong[cotLyDo] as string), `${g.donVi.ten} ${g.ma}`).toBe(g.luu);
    }
    const w = docDocx(await taiTepXuat(b.lanhDao.k, 'bao-cao.docx', { kyId: q1 }));
    const bangKho = bangSauMuc(w, '6. ')[0]!;
    for (const kk of kho) expect(bangKho.find((d) => d[0] === kk.donVi.ten)!.slice(1), kk.donVi.ten).toEqual([kk.khoKhan, kk.deXuat]);
    const bangCham = bangSauMuc(w, '5. ')[0]!;
    for (const g of ghi) {
      const dong = bangCham.find((d) => d[0] === g.donVi.ten && d[1]!.startsWith(`${g.ma}. `))!;
      expect(dong.at(-1), `${g.donVi.ten} ${g.ma}`).toBe(g.luu);
    }
    expect(w.xml).not.toMatch(/<w:(fldSimple|instrText|fldChar|hyperlink)[\s>/]/);
    expect(tenThe(w.xml)).toEqual(THE_WORD);
    for (const [muc, noiDung] of docZip(await taiTepXuat(b.lanhDao.k, 'bao-cao.docx', { nam: 2027 }))) {
      if (/\.(xml|rels)$/.test(muc)) expect(loiXml(noiDung.toString('utf8')), muc).toBeNull();
    }
  }, 180_000);
});

// Các thẻ có trong word/document.xml của một bản xuất: ghi lại từ lần chạy đầu, đã đọc lại bằng mắt (không có thẻ trường,
// liên kết, đối tượng nhúng). Chuỗi lạ không được làm danh sách này dài thêm.
const THE_WORD: string[] = [
  'w:b', 'w:bCs', 'w:body', 'w:bottom', 'w:br', 'w:cantSplit', 'w:docGrid', 'w:document', 'w:gridCol', 'w:i', 'w:iCs', 'w:insideH', 'w:insideV', 'w:jc',
  'w:keepNext', 'w:left', 'w:p', 'w:pPr', 'w:pStyle', 'w:pgMar', 'w:pgNumType', 'w:pgSz', 'w:r', 'w:rPr', 'w:right', 'w:sectPr', 'w:spacing', 'w:sz', 'w:szCs',
  'w:t', 'w:tbl', 'w:tblBorders', 'w:tblGrid', 'w:tblHeader', 'w:tblLayout', 'w:tblPr', 'w:tblW', 'w:tc', 'w:tcBorders', 'w:tcMar', 'w:tcPr', 'w:tcW', 'w:top',
  'w:tr', 'w:trPr',
];
