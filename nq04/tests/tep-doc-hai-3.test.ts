// Lượt kiểm 3 của bộ đọc tệp .xlsx (ARCHITECTURE.md mục 6.5, đoạn "Hai lớp chặn tệp độc hại"):
//   1. Bộ quét chỉ nhận dạng viết mà nó và thư viện chắc chắn hiểu như nhau; dạng lạ thì từ chối, không đoán.
//   2. Cô lập: việc đọc chạy ở luồng phụ có trần 10 giây và trần bộ nhớ; luồng chính vẫn trả lời yêu cầu khác.
// Mọi tệp ở đây do test tự dựng, chỉ có tên mẫu.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { XemTruoc } from '@/core/kieu';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { TIEU_DE_SAU_COT, TRANG_TINH, XA_PHUONG, taoTepDanhSach, taoXlsxTho, xmlTrangTinh } from './helpers/excel';
import { KIEU_XLSX, cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';
import { ghiZip } from './helpers/zip';
import type { MucGhi } from './helpers/zip';

const XEM_TRUOC = '/api/quan-tri/nhap-danh-sach/xem-truoc';
const GOC = path.resolve(import.meta.dirname, '..');
// Các câu báo nguyên văn của ARCHITECTURE.md mục 6.5.
const CAU_HONG = 'Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại.';
const CAU_XA = 'Tệp có dòng hoặc cột nằm quá xa bảng danh sách. Xóa các dòng, cột thừa ở cuối bảng và các trang tính không cần, lưu rồi tải lên lại.';
const CAU_NHIEU_TRANG = 'Tệp có quá nhiều trang tính (tối đa 20). Xóa các trang tính không cần rồi tải lên lại.';
const CAU_KHONG_DOC_DUOC = 'Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại.';
const CAU_DANG_BAN = 'Hệ thống đang đọc một tệp khác. Thử lại sau ít phút.';

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const DAU = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const NS_QUAN_HE = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;

const dongHopLe = (ten: string): (string | null)[] => [ten, XA_PHUONG, null, null, null, 'Không'];
/** Trang tính tốt (tiêu đề + một dòng), `them` được chèn vào cuối khối <sheetData>. */
const trangHopLe = (them = ''): string => xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('Xã Mẫu hợp lệ')], them);
const oChu = (diaChi: string, chu: string): string => `<c r="${diaChi}" t="inlineStr"><is><t>${chu}</t></is></c>`;
/** Dòng thứ ba hợp lệ, viết đủ sáu ô; `mo` là thẻ mở của dòng. */
const dongBa = (mo: string, ten = 'Xã Mẫu dòng ba'): string => `${mo}${oChu('A3', ten)}${oChu('B3', XA_PHUONG)}${oChu('F3', 'Không')}</row>`;

const tai = (tep: Buffer) => qt.goi('POST', XEM_TRUOC, { tho: { kieu: KIEU_XLSX, noiDung: tep }, headers: { 'X-Ten-Tep': 'danh-sach.xlsx' } });

async function doiHoiTuChoi(tep: Buffer, cau: string, duoiMs = 3000): Promise<void> {
  const truoc = await bo.db.loNhap.count();
  const t0 = performance.now();
  const res = await tai(tep);
  const ms = performance.now() - t0;
  expect(res.status, JSON.stringify(res.body).slice(0, 300)).toBe(400);
  expect(maLoi(res)).toBe('FILE_INVALID');
  expect(cauLoi(res)).toBe(cau);
  expect(ms).toBeLessThan(duoiMs);
  // Lời báo là câu tiếng Việt của hệ thống, không phải thông điệp của thư viện hay của luồng phụ.
  expect(JSON.stringify(res.body)).not.toMatch(/Error|at |node_modules|saxen|inflate|zlib|ENOENT|stack|[Ww]orker|thread/);
  expect(await bo.db.loNhap.count()).toBe(truoc);
}

async function doiHoiNhan(tep: Buffer, duoiMs = 5000): Promise<XemTruoc> {
  const t0 = performance.now();
  const res = await tai(tep);
  expect(res.status, JSON.stringify(res.body).slice(0, 300)).toBe(201);
  expect(performance.now() - t0).toBeLessThan(duoiMs);
  return (res.body as { data: XemTruoc }).data;
}

const tenCacDong = (xt: XemTruoc): (string | null)[] => xt.dong.map((d) => d.tenDonVi);

/** Sổ có `n` trang tính; trang đầu là danh sách tốt, các trang sau rỗng. `quanHeThem` thêm thẻ quan hệ khác. */
function soNhieuTrang(n: number, quanHeThem = ''): Buffer {
  const sheets = Array.from({ length: n }, (_, i) => `<sheet name="${i === 0 ? TRANG_TINH : `Phụ ${i}`}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('');
  const rels = Array.from({ length: n }, (_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('');
  return ghiZip([
    { ten: 'xl/workbook.xml', noiDung: `${DAU}<workbook ${NS} xmlns:r="${REL}"><sheets>${sheets}</sheets></workbook>` },
    { ten: 'xl/_rels/workbook.xml.rels', noiDung: `${DAU}<Relationships ${NS_QUAN_HE}>${rels}${quanHeThem}</Relationships>` },
    { ten: 'xl/worksheets/sheet1.xml', noiDung: trangHopLe() },
    ...Array.from({ length: n - 1 }, (_, i) => ({ ten: `xl/worksheets/sheet${i + 2}.xml`, noiDung: `${DAU}<worksheet ${NS}><sheetData/></worksheet>` })),
  ]);
}

/** Tệp qua được mọi trần của bộ quét nhưng thư viện đọc rất lâu: 199.000 ô cùng trỏ tới một chuỗi dùng chung 3 MB
 *  toàn khoảng trắng (thư viện cắt khoảng trắng hai đầu của từng ô, mỗi lần duyệt hết 3 MB). Tệp nén chỉ khoảng 22 KB. */
function tepDocRatLau(): Buffer {
  const dong = Array.from({ length: 1990 }, (_, i) => `<row r="${i + 3}">${'<c t="s"><v>0</v></c>'.repeat(100)}</row>`).join('');
  const chuoiChung: MucGhi = { ten: 'xl/sharedStrings.xml', noiDung: `${DAU}<sst ${NS}><si><t xml:space="preserve">${' '.repeat(3_000_000)}</t></si></sst>` };
  return taoXlsxTho(trangHopLe(dong), { mucThem: [chuoiChung] });
}

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
});
afterAll(() => bo.dong());

describe('Bộ quét: dạng viết lạ trong XML → từ chối, không đoán (kiến trúc 6.5)', () => {
  const trongBang: [string, string][] = [
    ['lệnh xử lý <?...?> giữa trang tính', '<?x y?>'],
    ['lệnh xử lý có dấu nháy lẻ (cách lách của D2-01)', '<?x "?><row r="1048576"><c r="XFD1048576"><v>1</v></c></row><?y "?>'],
    ['chú thích <!-- -->', '<!-- chú thích -->'],
    ['chú thích che một ô ở rất xa', '<!-- --><row r="1048576"><c r="XFD1048576"><v>1</v></c></row><!-- -->'],
    ['khối <![CDATA[ trong ô', '<row r="3"><c r="A3" t="inlineStr"><is><t><![CDATA[x]]></t></is></c></row>'],
    ['thẻ <!ENTITY> rời', '<!ENTITY a "b">'],
    ['thuộc tính r của dòng có khoảng trắng trước dấu bằng', dongBa('<row r ="3">')],
    ['thuộc tính r của dòng có khoảng trắng sau dấu bằng', dongBa('<row r= "3">')],
    ['thuộc tính r của dòng dùng nháy đơn', dongBa("<row r='3'>")],
    ['thuộc tính của dòng dính liền nhau', dongBa('<row r="3"spans="1:6">')],
    ['thuộc tính của dòng không có giá trị', dongBa('<row r="3" hidden>')],
    ['thuộc tính của dòng không có nháy', dongBa('<row r="3" ht=15>')],
    ['dòng lặp thuộc tính r', dongBa('<row r="3" r="4">')],
    ['dòng có x:r trùng r (thư viện bỏ tiền tố nên cái sau đè cái trước)', dongBa('<row r="3" x:r="9000">')],
    ['dòng có xmlns:x:r (thư viện đọc thành r)', dongBa('<row xmlns:x:r="9000">')],
    ['ký tự cách lạ giữa tên thẻ và thuộc tính (tab dọc)', dongBa('<row\u000br="3">')],
    ['ký tự cách lạ giữa các thuộc tính (xuống trang)', dongBa('<row r="3"\u000cspans="1:6">')],
    ['thuộc tính r của ô có khoảng trắng quanh dấu bằng', '<row r="3"><c r ="A3"><v>1</v></c></row>'],
    ['thuộc tính của ô dính liền nhau', '<row r="3"><c r="A3"t="n"><v>1</v></c></row>'],
    ['ô lặp thuộc tính r', '<row r="3"><c r="A3" r="B3"><v>1</v></c></row>'],
    ['ô có x:r trùng r', '<row r="3"><c r="A3" x:r="XFD3"><v>1</v></c></row>'],
    ['ô dùng nháy đơn', "<row r='3'><c r='A3'><v>1</v></c></row>"],
    ['dòng lồng trong dòng', '<row r="3"><row r="4"/></row>'],
    ['dòng lồng trong ô', '<row r="3"><c r="A3"><row r="9000"/></c></row>'],
    ['dòng nằm trong thẻ lạ bên trong bảng', '<x><row r="3"/></x>'],
    ['dòng nằm trong mc:AlternateContent bên trong bảng', '<mc:AlternateContent><mc:Choice><row r="3"/></mc:Choice></mc:AlternateContent>'],
    ['ô nằm ngoài dòng', '<c r="A3"><v>1</v></c>'],
    ['ô lồng trong ô', '<row r="3"><c r="A3"><c r="B3"><v>1</v></c></c></row>'],
    ['ô nằm trong thẻ lạ bên trong dòng', '<row r="3"><x><c r="A3"><v>1</v></c></x></row>'],
    ['số dòng lặp lại', '<row r="2"/>'],
    ['số dòng lùi', '<row r="5"/><row r="4"/>'],
    ['cột lặp lại trong một dòng', '<row r="3"><c r="B3"><v>1</v></c><c r="B3"><v>2</v></c></row>'],
    ['cột lùi trong một dòng', '<row r="3"><c r="B3"><v>1</v></c><c r="A3"><v>2</v></c></row>'],
    ['số dòng ở ô khác số ở thẻ dòng', '<row r="3"><c r="A4"><v>1</v></c></row>'],
    ['ô thứ hai của dòng không ghi số lại mang số dòng khác', '<row><c r="A3"><v>1</v></c><c r="B4"><v>1</v></c></row>'],
    ['thẻ đóng lệch', '<row r="3"><c r="A3"><v>1</v></row></c>'],
    ['thẻ đóng thừa', '</x>'],
    ['thẻ đóng có chữ thừa', '<row r="3"></row x>'],
    ['dấu < bên trong thẻ', '<row r="3"><c r="A3" a="<"><v>1</v></c></row>'],
    ['tên thẻ có hai tiền tố', '<a:b:row r="3"/>'],
    ['tên thẻ bắt đầu bằng dấu hai chấm', '<:row r="3"/>'],
    ['số dòng viết kiểu số thực', '<row r="3.0"/>'],
    ['số dòng viết kiểu lũy thừa (thư viện đọc 1e6 thành dòng 1.000.000)', '<row r="1e6"/>'],
    ['số dòng viết kiểu hệ 16', '<row r="0x10"/>'],
    ['số dòng có khoảng trắng', '<row r=" 3"/>'],
    ['số dòng có số 0 ở đầu', '<row r="03"/>'],
    ['số dòng bằng 0', '<row r="0"/>'],
    ['số dòng rỗng', '<row r=""/>'],
    ['số dòng viết bằng thực thể', '<row r="&#51;"/>'],
    ['địa chỉ ô có số dòng kiểu lũy thừa', '<row r="3"><c r="A1e6"><v>1</v></c></row>'],
    ['địa chỉ ô chỉ có chữ', '<row r="3"><c r="A"><v>1</v></c></row>'],
    ['địa chỉ ô chỉ có số', '<row r="3"><c r="3"><v>1</v></c></row>'],
  ];

  it.each(trongBang)('%s', async (_ten, them) => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(them)), CAU_HONG);
  });

  const ngoaiBang: [string, (xml: string) => string][] = [
    ['hai khối <sheetData> trong một trang tính', (x) => x.replace('</worksheet>', '<sheetData><row r="1"><c r="A1"><v>1</v></c></row></sheetData></worksheet>')],
    ['khối <sheetData> thứ hai tự đóng', (x) => x.replace('</worksheet>', '<sheetData/></worksheet>')],
    ['<sheetData> không nằm trực tiếp trong <worksheet>', (x) => x.replace('<sheetData>', '<x><sheetData>').replace('</sheetData>', '</sheetData></x>')],
    ['ô nằm sau khối dữ liệu', (x) => x.replace('</worksheet>', '<row><c r="A9"><v>1</v></c></row></worksheet>')],
    ['dòng có ghi số nằm sau khối dữ liệu', (x) => x.replace('</worksheet>', '<row r="9000"/></worksheet>')],
    ['lệnh xử lý trước thẻ gốc (không phải dòng khai báo XML)', (x) => x.replace('?>', '?><?mso-application progid="Excel.Sheet"?>')],
    ['dòng khai báo XML không nằm ở đầu mục', (x) => ` ${x}`],
    ['thẻ gốc không đóng', (x) => x.replace('</worksheet>', '')],
    ['thẻ cuối bị cắt dở', (x) => x.replace('</worksheet>', '</worksheet')],
  ];

  it.each(ngoaiBang)('%s', async (_ten, sua) => {
    await doiHoiTuChoi(taoXlsxTho(sua(trangHopLe())), CAU_HONG);
  });

  it('dạng lạ ở các mục XML khác mà thư viện đọc (workbook, quan hệ, kiểu ô, chuỗi dùng chung) cũng bị từ chối', async () => {
    const goc = new Map<string, string>([
      ['xl/workbook.xml', `${DAU}<workbook ${NS} xmlns:r="${REL}"><sheets><sheet name="${TRANG_TINH}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${DAU}<Relationships ${NS_QUAN_HE}><Relationship Id="rId1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
      ['xl/styles.xml', `${DAU}<styleSheet ${NS}><cellXfs><xf numFmtId="0"/></cellXfs></styleSheet>`],
      ['xl/sharedStrings.xml', `${DAU}<sst ${NS}><si><t>a</t></si></sst>`],
    ]);
    for (const [ten, xml] of goc) {
      // Đối chứng: mục viết bình thường thì tệp được nhận.
      await doiHoiNhan(taoXlsxTho(trangHopLe(), { mucThem: [{ ten, noiDung: xml }] }));
      for (const la of ['<!-- chú thích -->', '<?x y?>', '<![CDATA[x]]>']) {
        await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { mucThem: [{ ten, noiDung: xml.replace(/<\/(\w+)>$/, `${la}</$1>`) }] }), CAU_HONG);
      }
    }
  });
});

describe('Bộ quét: dạng viết bình thường của Excel vẫn được nhận (không hỏng tệp hợp lệ)', () => {
  it('dòng và ô có nhiều thuộc tính, có tiền tố, cách nhau bằng dấu cách, tab, xuống dòng', async () => {
    const mo = '<row r="3" spans="1:6" s="1" customFormat="1" ht="15"\n\tcustomHeight="1" x14ac:dyDescent="0.25"  >';
    const dong = `${mo}<c r="A3" s="2"\r\n t="inlineStr" ><is><t>Xã Mẫu nhiều thuộc tính</t></is></c >${oChu('B3', XA_PHUONG)}<c r="E3" s="3"/>${oChu('F3', 'Không')}</row >`;
    expect(tenCacDong(await doiHoiNhan(taoXlsxTho(trangHopLe(dong))))).toEqual(['Xã Mẫu hợp lệ', 'Xã Mẫu nhiều thuộc tính']);
  });

  it('dòng và ô không ghi địa chỉ (xếp nối tiếp) đọc ra đúng vị trí', async () => {
    const o = (chu: string | null): string => (chu === null ? '<c/>' : `<c t="inlineStr"><is><t>${chu}</t></is></c>`);
    const dong = `<row>${[...dongHopLe('Xã Mẫu nối tiếp')].map(o).join('')}</row>`;
    const xt = await doiHoiNhan(taoXlsxTho(trangHopLe(dong)));
    expect(xt.dong.map((d) => [d.soDong, d.tenDonVi, d.trangThai])).toEqual([
      [2, 'Xã Mẫu hợp lệ', 'KHONG_CAP'],
      [3, 'Xã Mẫu nối tiếp', 'KHONG_CAP'],
    ]);
  });

  it('dòng không ghi số, ô đầu ghi địa chỉ: số dòng lấy theo ô (bộ quét và thư viện hiểu như nhau)', async () => {
    const dong = `<row>${oChu('A7', 'Xã Mẫu dòng bảy')}${oChu('B7', XA_PHUONG)}${oChu('F7', 'Không')}</row>`;
    const xt = await doiHoiNhan(taoXlsxTho(trangHopLe(dong)));
    expect(xt.dong.map((d) => [d.soDong, d.tenDonVi])).toEqual([
      [2, 'Xã Mẫu hợp lệ'],
      [7, 'Xã Mẫu dòng bảy'],
    ]);
  });

  it('dấu >, dấu nháy, dấu bằng trong nội dung ô và trong giá trị thuộc tính là chữ thường, không làm lệch bộ quét', async () => {
    const dong = `<row r="3" a=">" b="'" c="/>"><c r="A3" a="x > y" t="inlineStr"><is><t>Xã Mẫu a &gt; b > c "d" 'e' = f</t></is></c>${oChu('B3', XA_PHUONG)}${oChu('F3', 'Không')}</row>`;
    expect(tenCacDong(await doiHoiNhan(taoXlsxTho(trangHopLe(dong))))).toEqual(['Xã Mẫu hợp lệ', `Xã Mẫu a > b > c "d" 'e' = f`]);
  });

  it('mục có dấu BOM, mục không có dòng khai báo XML, dòng khai báo có xuống dòng phía sau', async () => {
    const goc = trangHopLe();
    await doiHoiNhan(taoXlsxTho(`\uFEFF${goc}`));
    await doiHoiNhan(taoXlsxTho(goc.replace(/^<\?xml[^>]*\?>/, '')));
    await doiHoiNhan(taoXlsxTho(goc.replace('?>', '?>\r\n')));
  });

  it('trang tính rỗng (<sheetData/>), thẻ lạ ngoài bảng, thẻ neo xdr:row không ghi số sau bảng: được nhận', async () => {
    const phu: MucGhi = { ten: 'xl/worksheets/sheet2.xml', noiDung: `${DAU}<worksheet ${NS}><sheetData/></worksheet>` };
    await doiHoiNhan(taoXlsxTho(trangHopLe(), { mucThem: [phu] }));
    const them = '<mc:AlternateContent><mc:Choice><controls><control><xdr:from><xdr:row>3</xdr:row></xdr:from></control></controls></mc:Choice></mc:AlternateContent>';
    const xt = await doiHoiNhan(taoXlsxTho(trangHopLe().replace('</worksheet>', `${them}</worksheet>`)));
    expect(tenCacDong(xt)).toEqual(['Xã Mẫu hợp lệ']);
  });

  it('mục thư viện không đọc (thuộc tính tài liệu, chủ đề màu, hình vẽ, customXml) có chú thích, lệnh xử lý, DOCTYPE, cả ô ở rất xa: tệp vẫn được nhận, đọc nhanh', async () => {
    const boTay = '<!DOCTYPE x [<!ENTITY a "b">]><!-- chú thích --><?x "?>';
    const oXa = `<worksheet ${NS}><sheetData><row r="1048576"><c r="XFD1048576"><v>1</v></c></row></sheetData></worksheet>`;
    const mucThem: MucGhi[] = [
      { ten: 'docProps/app.xml', noiDung: `${DAU}${boTay}<Properties/>` },
      { ten: 'docProps/core.xml', noiDung: `${DAU}${boTay}<cp:coreProperties/>` },
      { ten: 'xl/theme/theme1.xml', noiDung: `${DAU}${boTay}${oXa}` },
      { ten: 'xl/drawings/drawing1.xml', noiDung: `${DAU}<xdr:wsDr><xdr:from><xdr:row>1048575</xdr:row></xdr:from>${oXa}</xdr:wsDr>` },
      { ten: 'customXml/item1.xml', noiDung: `${boTay}${oXa}` },
      { ten: 'xl/khac/trang-la.xml', noiDung: oXa },
      { ten: 'xl/worksheets/con/trang-la.xml', noiDung: oXa },
    ];
    const xt = await doiHoiNhan(taoXlsxTho(trangHopLe(), { mucThem }), 2000);
    expect(tenCacDong(xt)).toEqual(['Xã Mẫu hợp lệ']);
  });

  it('tệp do thư viện ghi Excel của hệ thống tạo ra (write-excel-file), 300 dòng: đọc đủ', async () => {
    const dong = Array.from({ length: 300 }, (_, i) => ({ ten: `Xã Mẫu ${String(i + 1).padStart(3, '0')}`, loai: XA_PHUONG, cap: 'Không' }));
    const xt = await doiHoiNhan(await taoTepDanhSach(dong));
    expect(xt.dem.tongDong).toBe(300);
  });
});

describe('Bộ quét: các trần mới của kiến trúc 6.5 (10.000 dòng, 256 cột, 20 trang tính, 64 quan hệ)', () => {
  it('dòng số 10.000 được nhận; dòng số 10.001 → câu "quá xa" (tính cả dòng trống, cả thẻ dòng tự đóng)', async () => {
    await doiHoiNhan(taoXlsxTho(trangHopLe('<row r="10000"/>')));
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="10001"/>')), CAU_XA);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="10001"></row>')), CAU_XA);
  });

  it('dòng không ghi số cũng được đếm: 9.998 dòng trống sau hai dòng đầu được nhận, thêm một dòng thì từ chối', async () => {
    await doiHoiNhan(taoXlsxTho(trangHopLe('<row/>'.repeat(9_998))));
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row/>'.repeat(9_999))), CAU_XA);
  });

  it('dòng không ghi số nhưng ô đầu mang số dòng 10.001 → từ chối', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row><c r="A10001"><v>1</v></c></row>')), CAU_XA);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row><c r="A10001"/></row>')), CAU_XA);
  });

  it('dòng trống không ghi số nằm sau khối dữ liệu cũng được đếm vào trần 10.000 dòng', async () => {
    const sau = (n: number): string => trangHopLe().replace('</worksheet>', `<x>${'<row/>'.repeat(n)}</x></worksheet>`);
    await doiHoiNhan(taoXlsxTho(sau(9_998)));
    await doiHoiTuChoi(taoXlsxTho(sau(9_999)), CAU_XA);
  });

  it('ô có nội dung ở cột 256 (IV) được nhận; ở cột 257 (IW) → câu "quá xa"', async () => {
    await doiHoiNhan(taoXlsxTho(trangHopLe('<row r="3"><c r="IV3"><v>1</v></c></row>')));
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="3"><c r="IW3"><v>1</v></c></row>')), CAU_XA);
  });

  it('ô không ghi địa chỉ xếp nối tiếp: 256 ô được nhận, 257 ô thì từ chối; ô tự đóng đứng trước vẫn đẩy ô sau ra xa', async () => {
    await doiHoiNhan(taoXlsxTho(trangHopLe(`<row r="3">${'<c><v>1</v></c>'.repeat(256)}</row>`)));
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(`<row r="3">${'<c><v>1</v></c>'.repeat(257)}</row>`)), CAU_XA);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="3"><c r="XFC3"/><c><v>1</v></c></row>')), CAU_XA);
  });

  it('ô có thẻ đóng riêng nhưng không có nội dung (<c ...></c>) ở cột xa → từ chối (chỉ thẻ tự đóng mới được bỏ qua)', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="3"><c r="XFD3" s="1"></c></row>')), CAU_XA);
  });

  it('ô chỉ có định dạng (thẻ tự đóng) ở cột XFD trên nhiều dòng: được nhận và không làm bảng rộng ra (đọc trong dưới 2 giây)', async () => {
    const dong = Array.from({ length: 2000 }, (_, i) => `<row r="${i + 3}"><c r="A${i + 3}" s="1"/><c r="XFD${i + 3}" s="1"/></row>`).join('');
    const xt = await doiHoiNhan(taoXlsxTho(trangHopLe(dong)), 2000);
    expect(xt.dem.tongDong).toBe(1);
  });

  it('20 trang tính được nhận; 21 trang tính → câu "quá nhiều trang tính"', async () => {
    expect(tenCacDong(await doiHoiNhan(soNhieuTrang(20)))).toEqual(['Xã Mẫu hợp lệ']);
    await doiHoiTuChoi(soNhieuTrang(21), CAU_NHIEU_TRANG);
  });

  it('64 thẻ quan hệ được nhận; 65 thẻ → câu "quá nhiều trang tính"', async () => {
    const them = (n: number): string => Array.from({ length: n }, (_, i) => `<Relationship Id="rIdT${i}" Type="${REL}/theme" Target="theme/theme${i}.xml"/>`).join('');
    await doiHoiNhan(soNhieuTrang(1, them(63)));
    await doiHoiTuChoi(soNhieuTrang(1, them(64)), CAU_NHIEU_TRANG);
  });

  it('20.000 trang tính khai trong sổ (tệp của D2-03) → từ chối trong dưới 2 giây với câu "quá nhiều trang tính"', async () => {
    const n = 20_000;
    const sheets = Array.from({ length: n }, (_, i) => `<sheet name="t${i}" sheetId="${i + 1}" r:id="r${i}"/>`).join('');
    const rels = Array.from({ length: n }, (_, i) => `<Relationship Id="r${i}" Type="${REL}/worksheet" Target="worksheets/s${i}.xml"/>`).join('');
    const tep = ghiZip([
      { ten: 'xl/workbook.xml', noiDung: `${DAU}<workbook ${NS} xmlns:r="${REL}"><sheets>${sheets}</sheets></workbook>` },
      { ten: 'xl/_rels/workbook.xml.rels', noiDung: `${DAU}<Relationships ${NS_QUAN_HE}>${rels}</Relationships>` },
    ]);
    await doiHoiTuChoi(tep, CAU_NHIEU_TRANG, 2000);
  });
});

describe('Bộ quét: trang tính nằm ở đường dẫn khác thường', () => {
  const NAM_KHAC = 'tuy/y/du-lieu.xml';
  const so = (target: string, nhay = '"'): MucGhi[] => [
    { ten: 'xl/workbook.xml', noiDung: `${DAU}<workbook ${NS} xmlns:r="${REL}"><sheets><sheet name="${TRANG_TINH}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { ten: 'xl/_rels/workbook.xml.rels', noiDung: `${DAU}<Relationships ${NS_QUAN_HE}><Relationship Id="rId1" Type="${REL}/worksheet" Target=${nhay}${target}${nhay}/></Relationships>` },
  ];
  const oXa = '<row r="3"><c r="XFD3"><v>1</v></c></row>';

  it('quan hệ trỏ tới đường dẫn tuyệt đối ngoài xl/worksheets: trang tính ấy vẫn được quét (ô xa bị chặn) và vẫn đọc được khi hợp lệ', async () => {
    expect(tenCacDong(await doiHoiNhan(ghiZip([...so(`/${NAM_KHAC}`), { ten: NAM_KHAC, noiDung: trangHopLe() }])))).toEqual(['Xã Mẫu hợp lệ']);
    await doiHoiTuChoi(ghiZip([...so(`/${NAM_KHAC}`), { ten: NAM_KHAC, noiDung: trangHopLe(oXa) }]), CAU_XA);
  });

  it('quan hệ viết theo cách bộ quét không nhận ra (nháy đơn, thực thể) trỏ tới trang có ô ở rất xa → từ chối nhanh, thư viện không được đọc trang chưa quét', async () => {
    const xa = trangHopLe('<row r="1048576"><c r="XFD1048576"><v>1</v></c></row>');
    for (const tep of [
      ghiZip([...so(`/${NAM_KHAC}`, "'"), { ten: NAM_KHAC, noiDung: xa }]),
      ghiZip([...so('/tuy/y/du-lieu&#46;xml'), { ten: NAM_KHAC, noiDung: xa }]),
      ghiZip([...so('../tuy/y/du-lieu.xml'), { ten: NAM_KHAC, noiDung: xa }]),
    ]) {
      const t0 = performance.now();
      const res = await tai(tep);
      expect(res.status, JSON.stringify(res.body).slice(0, 200)).toBe(400);
      expect(maLoi(res)).toBe('FILE_INVALID');
      expect(performance.now() - t0).toBeLessThan(2000);
    }
  });

  it('quan hệ trỏ tới trang tính không có trong tệp → 400 FILE_INVALID, không lỗi 500', async () => {
    const res = await tai(ghiZip(so('worksheets/khong-co.xml')));
    expect(res.status, JSON.stringify(res.body).slice(0, 200)).toBe(400);
    expect(maLoi(res)).toBe('FILE_INVALID');
  });
});

describe('Lớp cô lập: lượt đọc chạy ở luồng phụ, quá 10 giây thì bị hủy, máy chủ vẫn trả lời (kiến trúc 6.5)', () => {
  it('tệp 22 KB qua được mọi trần của bộ quét nhưng thư viện đọc quá lâu → sau khoảng 10 giây trả 400 đúng câu; trong lúc đó máy chủ vẫn trả lời, lượt tải khác nhận 429; xong thì đọc lại được', async () => {
    const tep = tepDocRatLau();
    expect(tep.length).toBeLessThan(40_000);
    const truoc = await bo.db.loNhap.count();
    const tre = monitorEventLoopDelay({ resolution: 10 });
    tre.enable();
    const t0 = performance.now();
    const cho = tai(tep);

    // Trong lúc luồng phụ đang đọc: luồng chính vẫn phục vụ.
    await new Promise((r) => setTimeout(r, 1500));
    const thoiGianTraLoi: number[] = [];
    for (let i = 0; i < 5; i++) {
      const t = performance.now();
      const res = await qt.goi('GET', '/api/auth/me');
      expect(res.status).toBe(200);
      thoiGianTraLoi.push(performance.now() - t);
      await new Promise((r) => setTimeout(r, 300));
    }
    const chong = await tai(taoXlsxTho(trangHopLe()));
    expect(chong.status).toBe(429);
    expect(maLoi(chong)).toBe('RATE_LIMITED');
    expect(cauLoi(chong)).toBe(CAU_DANG_BAN);

    const res = await cho;
    const ms = performance.now() - t0;
    tre.disable();
    expect(res.status, JSON.stringify(res.body).slice(0, 300)).toBe(400);
    expect(maLoi(res)).toBe('FILE_INVALID');
    expect(cauLoi(res)).toBe(CAU_KHONG_DOC_DUOC);
    expect(ms).toBeGreaterThan(9_500);
    expect(ms).toBeLessThan(14_000);
    expect(Math.max(...thoiGianTraLoi), 'yêu cầu khác phải được trả lời ngay trong lúc tệp xấu đang được đọc').toBeLessThan(1000);
    expect(tre.max / 1e6, 'luồng chính không được đứng im').toBeLessThan(1000);
    expect(await bo.db.loNhap.count()).toBe(truoc);

    // Hết lượt xấu: cờ "đang bận" được nhả, tệp tốt đọc bình thường.
    expect(tenCacDong(await doiHoiNhan(taoXlsxTho(trangHopLe())))).toEqual(['Xã Mẫu hợp lệ']);
  }, 40_000);

  it('20 tệp xấu liên tiếp rồi một tệp tốt: không kẹt cờ đang bận, tệp tốt vẫn được nhận', async () => {
    const xau = [
      taoXlsxTho(trangHopLe('<row r="1048576"><c r="XFD1048576"><v>1</v></c></row>')),
      taoXlsxTho(trangHopLe('<?x "?>')),
      taoXlsxTho(trangHopLe().replace('</worksheet>', '<sheetData/></worksheet>')),
      soNhieuTrang(21),
      Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), Buffer.alloc(100, 7)]),
    ];
    for (let i = 0; i < 20; i++) {
      const res = await tai(xau[i % xau.length]!);
      expect(res.status).toBe(400);
      expect(maLoi(res)).toBe('FILE_INVALID');
    }
    expect(tenCacDong(await doiHoiNhan(taoXlsxTho(trangHopLe())))).toEqual(['Xã Mẫu hợp lệ']);
  });

  it.skipIf(process.platform !== 'linux')('không rò luồng: sau 30 lượt đọc (tốt và xấu xen kẽ) số luồng của tiến trình không tăng', async () => {
    const soLuong = (): number => Number(/^Threads:\s+(\d+)/m.exec(readFileSync('/proc/self/status', 'utf8'))![1]);
    const tot = taoXlsxTho(trangHopLe());
    const xau = taoXlsxTho(trangHopLe('<row r="10001"/>'));
    await tai(tot); // làm nóng: các luồng dùng chung của Node được tạo ở lượt đầu
    const truoc = soLuong();
    for (let i = 0; i < 15; i++) {
      expect((await tai(tot)).status).toBe(201);
      expect((await tai(xau)).status).toBe(400);
    }
    expect(soLuong()).toBeLessThanOrEqual(truoc);
  });
});

describe('Lớp cô lập: đường biên giữa luồng chính và luồng phụ (kiểm tĩnh trên mã nguồn)', () => {
  const doc = (tep: string): string => readFileSync(path.join(GOC, tep), 'utf8');

  it('luồng phụ được mở không kèm biến môi trường, không kèm tham số dòng lệnh, có trần bộ nhớ; chỉ nhận các byte của tệp', () => {
    const ma = doc('src/services/doc-tep-xlsx.ts');
    const mo = /new Worker\(\w+,\s*\{\n([\s\S]*?)\n\s*\}\);/.exec(ma)?.[1] ?? '';
    expect(mo).toMatch(/env:\s*\{\s*\}/);
    expect(mo).toMatch(/execArgv:\s*\[\s*\]/);
    expect(mo).toMatch(/resourceLimits:\s*\{\s*maxOldGenerationSizeMb:/);
    expect(mo).toMatch(/workerData:\s*byte\b/);
    expect(mo).not.toMatch(/process\.env|SHARE_ENV|argv:|stdin|stdout|stderr/);
    // Trần thời gian 10 giây và việc hủy luồng ở mọi đường ra.
    expect(ma).toMatch(/THOI_GIAN_TOI_DA_MS\s*=\s*10_000/);
    expect(ma).toMatch(/finally\s*\{[\s\S]*?terminate\(\)/);
  });

  it('mã chạy trong luồng phụ không nạp CSDL, cấu hình, phiên, tệp, mạng: chỉ thư viện đọc Excel, zlib và các hàm thuần ở src/core', () => {
    const CHO_PHEP = [/^node:worker_threads$/, /^node:util$/, /^node:zlib$/, /^read-excel-file\/node$/, /^@\/core\/[\w-]+$/, /^\.\/doc-tep-xlsx-quet$/];
    for (const tep of ['src/services/doc-tep-xlsx-luong.ts', 'src/services/doc-tep-xlsx-quet.ts']) {
      const ma = doc(tep);
      const nap = [...ma.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map((m) => m[1]!);
      expect(nap.length).toBeGreaterThan(0);
      for (const n of nap) expect(CHO_PHEP.some((c) => c.test(n)), `${tep} nạp "${n}"`).toBe(true);
      expect(ma).not.toMatch(/process\.env|require\(|child_process|node:fs|node:net|node:http|prisma|eval\(|new Function/);
    }
    // Các mô-đun thuần ở src/core mà luồng phụ dùng cũng không được nạp thứ gì ngoài src/core.
    for (const tep of ['src/core/chuan-hoa.ts', 'src/core/errors.ts', 'src/core/nhap-danh-sach.ts', 'src/core/thoi-gian.ts']) {
      const nap = [...doc(tep).matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]!);
      for (const n of nap) expect(/^(?:@\/core\/|\.\/)[\w-]+$/.test(n), `${tep} nạp "${n}"`).toBe(true);
    }
  });

  it('lệnh build gói thêm mã luồng phụ ra cạnh index.js, và chay.bat kiểm tệp ấy trước khi chạy', () => {
    const goi = JSON.parse(doc('package.json')) as { scripts: Record<string, string> };
    const lenh = goi.scripts['build:server'] ?? '';
    expect(lenh).toContain('index=src/api/server.ts');
    expect(lenh).toContain('doc-tep-xlsx-luong=src/services/doc-tep-xlsx-luong.ts');
    expect(lenh).toContain('--outdir=dist/server');
    expect(doc('chay.bat')).toMatch(/dist\\server\\doc-tep-xlsx-luong\.js/);
  });
});
