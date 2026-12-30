// Đợt 4, phần 2: `src/services/bang-tinh.ts` tự ghi phần ô và bảng chuỗi của tệp .xlsx (trước đó do thư viện ghi).
// ARCHITECTURE.md mục 19.3.9, 19.3.10, 19.8 điểm 5.
// Điều phải giữ: chữ do người dùng nhập (tên mục, hiện trạng, phương án khác, tên đơn vị, tên xã) không bao giờ thành công
// thức, không phá được cấu trúc XML của tệp, không làm tệp hỏng; mở tệp ra đọc lại đúng từng ô.
// Cách kiểm không phụ thuộc bộ đọc của hệ thống: so phần ô với một ngữ pháp chặt (chỉ có số), so bảng chuỗi với một ngữ pháp chặt
// (chỉ chữ và ba thực thể), rồi giải mã theo đúng quy tắc của định dạng và so từng ô.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tenSoSanh } from '@/core/tai-san';
import { taoTepExcel } from '@/services/bang-tinh';
import { dungDanCu4, GOC, taoDonViThu, xuatDanhMuc } from './helpers/dot-4';
import type { DanCu4 } from './helpers/dot-4';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';
import { docZip } from './helpers/zip';

/**
 * Ký tự bộ ghi phải bỏ: điều khiển (trừ xuống dòng, tab), ký tự định dạng không nhìn thấy (đảo chiều chữ, khoảng trắng
 * không độ rộng, dấu thứ tự byte; INFO-89), nửa cặp thay thế, ký tự không hợp lệ của Unicode, U+FFFD.
 */
const HONG = /[^\P{Cc}\n\t]|[\p{Cf}\p{Cs}\p{Noncharacter_Code_Point}\uFFFD]/gu;
/** Ký tự XML 1.0 cho phép. */
const NGOAI_XML = /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u;

const CHUOI_DOC_HAI: string[] = [
  // Công thức và lệnh
  '=1+1', "=cmd|' /C calc'!A0", '+1+1', '-1+1', '@SUM(1,1)', '\t=1+1', '\n=1+1', ' =1+1', '=HYPERLINK("http://example.invalid/","bam")', '=DDE("cmd";"/c calc";"x")',
  "='Danh mục'!A1", '=1+1\n=2+2', '==1', '=', '+', '-', '@', "'=1+1", '"=1+1"', '\u0000=1+1', '\r=1+1', '\uFFFE=1+1', '\uD800=1+1',
  // Phá cấu trúc XML
  '<script>alert(1)</script>', '</t></si><si><t>chen', '</v></c><c r="Z1"><f>1+1</f></c>', ']]>', '<![CDATA[x]]>', '&amp;', '&lt;b&gt;', '&#x41;', '&#65;',
  '"nhay kep" \'nhay don\'', '<!--x-->', '<?xml version="1.0"?>', '<!DOCTYPE x [<!ENTITY a "b">]>', '&a;', '&', '<', '>', '&&<<>>',
  // Ký tự điều khiển, ký tự không hợp lệ, nửa cặp thay thế
  'a\u0000b', 'a\u0001b', 'a\u0008b', 'a\u000bb', 'a\u000cb', 'a\rb', 'a\r\nb', 'a\u001fb', 'a\u007fb', 'a\u0085b', 'a\u009fb', '\u0000', '\u0001\u0002',
  'a\uFFFEb', 'a\uFFFFb', 'a\uFDD0b', 'a\uFDEFb', 'a\uFFFDb', 'a\uD800b', 'a\uDC00b', 'a\uDBFF', '\uDFFFa', 'a\u{1F600}b', 'a\u{1FFFE}b', 'a\u{10FFFF}b', 'a\u{20000}b',
  // Dạng _xHHHH_ mà Excel hiểu là mã ký tự
  '_x000D_', '_x0041_', '_X0041_', '_x005F_', '_x005F_x0041_', '_xZZZZ_', 'a_x000a_b', '__x0041__', '_x0041', 'x0041_', '_x41_', '_x00410_', '_x0000_', '_xFFFE_', '_xD800_', '_x0041__x0042_', '_x0041_x0042_',
  // Khoảng trắng
  ' dau', 'cuoi ', '  hai dau  ', 'a  b   c', 'a\nb', 'a\tb', '\u00a0nbsp\u00a0', '\u3000rong\u3000', ' ', '\n', '\t', 'a\n\n\nb', '\n dau dong', 'cuoi dong \n',
  // Rất dài
  'x'.repeat(32_767), 'y'.repeat(32_768), 'z'.repeat(100_000), '&'.repeat(20_000), '<'.repeat(20_000), '_x0041_'.repeat(3000),
  // Chữ hợp lệ khác
  '\u202Edao chieu', 'a\u200Bb', '\uFEFFbom', 'a\u2028b', 'a\u2029b', 'e\u0301 (to hop)', 'Trụ sở cũ Mẫu', '00123', '1e5', '1/2', '2027-07-15', 'TRUE', '#REF!', 'null',
];

const NP_CHUOI = /^<\?xml version="1\.0"\?><sst xmlns="http:\/\/schemas\.openxmlformats\.org\/spreadsheetml\/2006\/main">((?:<si><t(?: xml:space="preserve")?>(?:[^<>&]|&amp;|&lt;|&gt;)*<\/t><\/si>)*)<\/sst>$/;
const NP_O = /^(?:<row r="\d+">(?:<c r="[A-Z]+\d+" s="\d+"(?:\/>| t="s"><v>\d+<\/v><\/c>))*<\/row>)*$/;

/** Giải mã chữ trong `<t>` theo đúng quy tắc: ba thực thể, rồi `_xHHHH_` một lượt từ trái sang. */
const giaiMa = (s: string): string =>
  s
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
    .replace(/_x([0-9A-Fa-f]{4})_/g, (_, h: string) => String.fromCharCode(Number.parseInt(h, 16)));

interface TepDaKiem {
  /** Tên trang theo thứ tự → các dòng; ô trống là null. */
  trang: (string | null)[][][];
  soChuoi: number;
}

/** Kiểm cấu trúc chặt rồi đọc từng ô. Ném lỗi (qua expect) nếu có bất kỳ chỗ nào lệch ngữ pháp. */
function kiemVaDoc(tep: Buffer): TepDaKiem {
  const zip = docZip(tep);
  for (const [ten, nd] of zip) {
    const chu = nd.toString('utf8');
    expect(Buffer.from(chu, 'utf8').equals(nd), `${ten}: không phải UTF-8 hợp lệ`).toBe(true);
    expect(NGOAI_XML.test(chu), `${ten}: có ký tự XML không cho phép`).toBe(false);
    expect(chu.includes('\uFFFD'), `${ten}: có ký tự thay thế`).toBe(false);
  }
  const bangChuoi = zip.get('xl/sharedStrings.xml')!.toString('utf8');
  const m = NP_CHUOI.exec(bangChuoi);
  expect(m, 'bảng chuỗi lệch ngữ pháp').not.toBeNull();
  const chuoi = [...m![1]!.matchAll(/<si><t(?: xml:space="preserve")?>([^<]*)<\/t><\/si>/g)].map((x) => ({ tho: x[1]!, giu: x[0].includes('xml:space') }));
  const trang: (string | null)[][][] = [];
  for (let k = 1; zip.has(`xl/worksheets/sheet${k}.xml`); k++) {
    const xml = zip.get(`xl/worksheets/sheet${k}.xml`)!.toString('utf8');
    expect(/<f[\s>/]/.test(xml), `trang ${k}: có thẻ công thức`).toBe(false);
    const than = /<sheetData>([\s\S]*)<\/sheetData>/.exec(xml);
    expect(than, `trang ${k}: thiếu sheetData`).not.toBeNull();
    expect(NP_O.test(than![1]!), `trang ${k}: phần ô lệch ngữ pháp`).toBe(true);
    // Ngoài phần ô, trang không được chứa gì ngoài khung của thư viện (không chuỗi nào của người dùng lọt ra đây).
    expect(xml.replace(than![0], '').length, `trang ${k}: khung dài bất thường`).toBeLessThan(2000);
    const dong: (string | null)[][] = [];
    for (const r of than![1]!.matchAll(/<row r="(\d+)">(.*?)<\/row>/g)) {
      const o: (string | null)[] = [];
      for (const c of r[2]!.matchAll(/<c r="([A-Z]+)(\d+)" s="\d+"(?:\/>| t="s"><v>(\d+)<\/v><\/c>)/g)) {
        expect(c[2]).toBe(r[1]);
        const cot = [...c[1]!].reduce((n, ch) => n * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
        if (c[3] === undefined) {
          o[cot] = null;
          continue;
        }
        const s = chuoi[Number(c[3])];
        expect(s, `ô ${c[1]}${c[2]}: chỉ số chuỗi ${c[3]} ngoài bảng`).toBeDefined();
        const giaTri = giaiMa(s!.tho);
        // Chữ có khoảng trắng ở đầu hoặc cuối phải được đánh dấu giữ nguyên, nếu không bộ đọc sẽ cắt mất.
        if (giaTri !== giaTri.trim()) expect(s!.giu, `ô ${c[1]}${c[2]}: thiếu xml:space`).toBe(true);
        o[cot] = giaTri;
      }
      dong[Number(r[1]) - 1] = Array.from(o, (x) => x ?? null);
    }
    trang.push(Array.from(dong, (d) => d ?? []));
  }
  return { trang, soChuoi: chuoi.length };
}

describe('bang-tinh.ts: ghi chuỗi độc hại rồi đọc lại', () => {
  it(`${CHUOI_DOC_HAI.length} chuỗi (công thức, thẻ XML, ký tự điều khiển, nửa cặp thay thế, _xHHHH_, khoảng trắng, chuỗi 100.000 ký tự): tệp đúng ngữ pháp, không thẻ công thức, đọc lại đúng từng ô`, async () => {
    const tep = await taoTepExcel([
      { ten: 'Danh mục', rong: [10, 40, 40], dam: [0], dong: [['STT', 'Chuỗi', 'Lặp'], ...CHUOI_DOC_HAI.map((s, i) => [String(i + 1), s, s])] },
      { ten: 'Một dòng', rong: [10], dong: [CHUOI_DOC_HAI.slice(0, 60), [null, '', null, 'sau ô trống']] },
    ]);
    const doc = kiemVaDoc(tep);
    expect(doc.trang.length).toBe(2);
    const [t1, t2] = [doc.trang[0]!, doc.trang[1]!];
    expect(t1.length).toBe(CHUOI_DOC_HAI.length + 1);
    expect(t1[0]).toEqual(['STT', 'Chuỗi', 'Lặp']);
    CHUOI_DOC_HAI.forEach((goc, i) => {
      const sach = goc.replace(HONG, '');
      const mongDoi = sach === '' ? null : sach;
      const dong = t1[i + 1]!;
      expect([dong[0], dong[1] ?? null, dong[2] ?? null], `chuỗi thứ ${i + 1}: ${JSON.stringify(goc).slice(0, 50)}`).toEqual([String(i + 1), mongDoi, mongDoi]);
    });
    expect(t2[0]!.map((x) => x ?? '')).toEqual(CHUOI_DOC_HAI.slice(0, 60).map((s) => s.replace(HONG, '')));
    // INFO-89, viết tay (không qua biểu thức HONG ở trên): ký tự đảo chiều chữ, khoảng trắng không độ rộng và dấu thứ tự byte
    // không vào tệp, kể cả khi dữ liệu cũ còn chứa; chữ có dấu tổ hợp và dấu xuống dòng kiểu Unicode giữ nguyên.
    const oCua = (goc: string): string | null => t1[CHUOI_DOC_HAI.indexOf(goc) + 1]![1] ?? null;
    expect([oCua('\u202Edao chieu'), oCua('a\u200Bb'), oCua('\uFEFFbom')]).toEqual(['dao chieu', 'ab', 'bom']);
    expect([oCua('e\u0301 (to hop)'), oCua('a\u2028b'), oCua('a\u2029b')]).toEqual(['e\u0301 (to hop)', 'a\u2028b', 'a\u2029b']);
    for (const xml of [...docZip(tep).values()].map((nd) => nd.toString('utf8'))) expect(/\p{Cf}/u.test(xml)).toBe(false);
    expect(t2[1]).toEqual([null, null, null, 'sau ô trống']);
    // Các phần của gói: đúng những mục khung của thư viện, không mục lạ.
    expect([...docZip(tep).keys()].filter((t) => !/^(\[Content_Types\]\.xml|_rels\/\.rels|docProps\/.*|xl\/(workbook\.xml|styles\.xml|sharedStrings\.xml|theme\/.*|_rels\/workbook\.xml\.rels|worksheets\/sheet\d+\.xml|worksheets\/_rels\/sheet\d+\.xml\.rels))$/.test(t))).toEqual([]);
  });

  it('trang rỗng, dòng rỗng, ô null, hơn 26 cột, 3.000 dòng: vẫn đúng ngữ pháp và đúng vị trí ô', async () => {
    const rong = await taoTepExcel([{ ten: 'Danh mục', rong: [10], dong: [] }]);
    expect(kiemVaDoc(rong).trang[0]).toEqual([]);
    const nhieuCot = Array.from({ length: 60 }, (_, i) => `cột ${i}`);
    const tep = await taoTepExcel([
      { ten: 'Danh mục', rong: [10], dam: [0], dong: [nhieuCot, [], [null, null, 'c3'], ...Array.from({ length: 3000 }, (_, i) => [`dòng ${i}`, i % 2 === 0 ? '=A1' : null, 'lặp'])] },
    ]);
    const doc = kiemVaDoc(tep);
    const t = doc.trang[0]!;
    expect(t[0]).toEqual(nhieuCot);
    expect(t[1]).toEqual([]);
    expect(t[2]).toEqual([null, null, 'c3']);
    expect(t.length).toBe(3003);
    expect(t[3]).toEqual(['dòng 0', '=A1', 'lặp']);
    expect(t[4]).toEqual(['dòng 1', null, 'lặp']);
    expect(t[3002]).toEqual(['dòng 2999', null, 'lặp']);
    // Chuỗi lặp chỉ ghi một lần: 60 tiêu đề + c3 + 3.000 tên dòng + "=A1" + "lặp".
    expect(doc.soChuoi).toBe(60 + 1 + 3000 + 2);
  });
});

describe('tệp xuất danh mục và tệp mẫu qua HTTP với dữ liệu độc hại nằm sẵn trong CSDL', () => {
  let bo: BoThu;
  let dc: DanCu4;
  beforeAll(async () => {
    bo = await dungUngDung();
    dc = await dungDanCu4(bo);
  }, 120_000);
  afterAll(async () => {
    await bo?.dong();
  });

  // Đường API đã làm sạch chữ khi lưu. Ở đây ghi thẳng vào CSDL để thử riêng tầng ghi tệp: dữ liệu cũ, dữ liệu phục hồi từ bản
  // sao lưu, hay một lỗi làm sạch sau này đều không được biến thành tệp hỏng hoặc tệp có công thức.
  const DOC = ['=1+1', '+cmd', '-2+3', '@SUM(A1)', '\t=1+1', '</t></si><si><t>chen', '<f>1+1</f>', ']]>', 'a\u0000b\u0001c', 'a\uFFFEb\uFFFFc', '_x000D_', '  hai dau  ', 'dòng 1\ndòng 2', '&amp;&lt;', '"nhay"'];

  it('tên mục, hiện trạng, phương án khác, tên đơn vị, tên xã độc hại: tệp xuất đúng ngữ pháp, không công thức, mỗi ô đúng chữ đã làm sạch; tên tệp do máy chủ đặt', async () => {
    const luc = new Date();
    const donVi = await taoDonViThu(bo, 'Sở Mẫu =1+1 <b>&amp;</b> ]]> _x0041_', 'bt_so_doc', 'SO_NGANH');
    const xa = await taoDonViThu(bo, 'Xã Mẫu +cmd </t><f>1</f>', 'bt_xa_doc');
    const tao = await bo.db.mucTaiSan.createManyAndReturn({
      data: DOC.map((s, i) => ({
        ma: `DA-9${String(i).padStart(3, '0')}`,
        loai: 'DU_AN' as const,
        ten: `${s} Mẫu ${i}`,
        tenSoSanh: tenSoSanh(`${s} Mẫu ${i}`),
        donViId: donVi.donViId,
        hienTrang: `${s} hiện trạng (mẫu)`,
        phuongAn: 'KHAC' as const,
        phuongAnKhac: `${s} phương án (mẫu)`,
        hanXuLy: '2027-12-31',
        tinhTrang: 'DA_CO_PHUONG_AN' as const,
        phienBan: 1,
        taoBoiId: donVi.id,
        taoLuc: luc,
        capNhatLuc: luc,
      })),
      select: { id: true },
    });
    await bo.db.mucTaiSanDiaBan.createMany({ data: tao.map((t) => ({ mucTaiSanId: t.id, diaBanId: xa.donViId })) });

    const { res } = await xuatDanhMuc(dc.thamDinh.k);
    expect(res.headers['content-disposition']).toMatch(/^attachment; filename="danh-muc-du-an-nha-dat-\d{4}-\d{2}-\d{2}\.xlsx"$/);
    expect(res.headers['content-type']).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    const doc = kiemVaDoc(res.body as Buffer);
    const t = doc.trang[0]!;
    const tieuDe = t.find((d) => d.includes('Tên'))!;
    const cot = (ten: string): number => {
      const i = tieuDe.findIndex((x) => x === ten);
      expect(i, `cột ${ten}`).toBeGreaterThanOrEqual(0);
      return i;
    };
    const sach = (s: string): string => s.replace(HONG, '');
    for (const [i, s] of DOC.entries()) {
      const dong = t.find((d) => d[cot('Mã')] === `DA-9${String(i).padStart(3, '0')}`);
      expect(dong, `dòng của chuỗi ${JSON.stringify(s)}`).toBeDefined();
      expect(dong![cot('Tên')]).toBe(sach(`${s} Mẫu ${i}`));
      expect(dong!.includes(sach(`${s} hiện trạng (mẫu)`))).toBe(true);
      expect(dong!.includes(`Phương án khác: ${sach(`${s} phương án (mẫu)`)}`)).toBe(true);
      expect(dong!.includes('Sở Mẫu =1+1 <b>&amp;</b> ]]> _x0041_')).toBe(true);
      expect(dong!.includes('Xã Mẫu +cmd </t><f>1</f>')).toBe(true);
    }

    // Tệp mẫu của đơn vị có tên độc hại, với trang "Xã, phường" chứa tên xã độc hại.
    const mau = await donVi.k.get(`${GOC}/tep-mau`, { nhiPhan: true });
    expect(mau.status).toBe(200);
    expect(mau.headers['content-disposition']).toBe('attachment; filename="mau-danh-muc-du-an-nha-dat.xlsx"');
    const docMau = kiemVaDoc(mau.body as Buffer);
    expect(docMau.trang.length).toBe(3);
    expect(docMau.trang[2]!.some((d) => d[0] === 'Xã Mẫu +cmd </t><f>1</f>')).toBe(true);
    const mauXa = await xa.k.get(`${GOC}/tep-mau`, { nhiPhan: true });
    expect(mauXa.status).toBe(200);
    const docMauXa = kiemVaDoc(mauXa.body as Buffer);
    expect(docMauXa.trang.length).toBe(2);
    expect(docMauXa.trang.flat(2).some((o) => typeof o === 'string' && o.includes('Xã Mẫu +cmd </t><f>1</f>'))).toBe(true);
  });
});
