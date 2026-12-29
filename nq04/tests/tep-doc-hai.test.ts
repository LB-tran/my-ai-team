// Tệp tải lên không đáng tin (ARCHITECTURE.md mục 6.5, 9.6): tệp hỏng, không phải .xlsx, sai Content-Type,
// quá 2 MB, nén bom, ô nằm rất xa, DOCTYPE, nội dung ô độc hại. Mọi tệp ở đây do test tự dựng, chỉ có tên mẫu.
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { XemTruoc } from '@/core/kieu';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { TIEU_DE_SAU_COT, XA_PHUONG, taoTepDanhSach, taoXlsxTho, xmlTrangTinh } from './helpers/excel';
import { KIEU_XLSX, cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { docPhieu, soNgatTrang, taiPhieu } from './helpers/phieu';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';
import { docZip, ghiZip } from './helpers/zip';
import type { MucGhi } from './helpers/zip';

const XEM_TRUOC = '/api/quan-tri/nhap-danh-sach/xem-truoc';
const MB = 1024 * 1024;
const CAU_HONG = 'Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại.';
const CAU_QUA_LON = 'Nội dung tệp Excel quá lớn. Chỉ để lại trang tính "Danh sách đơn vị" rồi tải lên lại.';
const CAU_KHONG_PHAI = /^Tệp không phải Excel dạng \.xlsx, hoặc có đặt mật khẩu\./;

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;
let n = 0;
const moi = (): string => String(++n).padStart(3, '0');

/** Một dòng hợp lệ (sáu cột bắt buộc) với tên đơn vị tùy ý; "Không" cấp tài khoản để không đụng CSDL. */
const dongHopLe = (ten: string, tenDangNhap: string | null = null, cap = 'Không'): (string | null)[] => [ten, XA_PHUONG, tenDangNhap, null, null, cap];
const trangHopLe = (them = ''): string => xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('Xã Mẫu hợp lệ')], them);

async function tai(tep: Buffer, kieu = KIEU_XLSX, headers: Record<string, string> = {}) {
  return qt.goi('POST', XEM_TRUOC, { tho: { kieu, noiDung: tep }, headers: { 'X-Ten-Tep': 'danh-sach.xlsx', ...headers } });
}

async function doiHoiTuChoi(tep: Buffer, cau?: string | RegExp): Promise<void> {
  const truoc = await bo.db.loNhap.count();
  const res = await tai(tep);
  expect(res.status, JSON.stringify(res.body).slice(0, 300)).toBe(400);
  expect(maLoi(res)).toBe('FILE_INVALID');
  if (typeof cau === 'string') expect(cauLoi(res)).toBe(cau);
  else if (cau) expect(cauLoi(res)).toMatch(cau);
  // Lời báo là câu tiếng Việt của hệ thống, không phải thông điệp của thư viện.
  expect(JSON.stringify(res.body)).not.toMatch(/Error|at |node_modules|saxen|inflate|zlib|ENOENT|stack/);
  expect(await bo.db.loNhap.count()).toBe(truoc);
}

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
});
afterAll(() => bo.dong());

describe('Tệp dựng tay hợp lệ (đối chứng)', () => {
  it('tệp .xlsx tối thiểu do test tự đóng gói được nhận: các test từ chối bên dưới không phải do cách đóng gói', async () => {
    const res = await tai(taoXlsxTho(trangHopLe()));
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect((res.body.data as XemTruoc).dong.map((d) => [d.soDong, d.tenDonVi, d.trangThai])).toEqual([[2, 'Xã Mẫu hợp lệ', 'KHONG_CAP']]);
  });

  it('mục không nén (stored) cũng được nhận', async () => {
    const res = await tai(taoXlsxTho(trangHopLe(), { suaTrang: (m) => ({ ...m, nen: false }) }));
    expect(res.status).toBe(201);
  });
});

describe('Không phải tệp .xlsx', () => {
  it('thân rỗng → 400 FILE_INVALID', async () => {
    const res = await tai(Buffer.alloc(0));
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('FILE_INVALID');
    expect(cauLoi(res)).toBe('Chưa có nội dung tệp. Chọn tệp Excel rồi tải lên.');
  });

  it('văn bản, CSV, PDF, tệp .xls kiểu cũ, ảnh, HTML đổi đuôi thành .xlsx → 400 FILE_INVALID', async () => {
    const giaMao: Buffer[] = [
      Buffer.from('Tên đơn vị,Loại đơn vị\nXã Mẫu 01,"Xã, phường"\n', 'utf8'),
      Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n', 'latin1'),
      Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(600)]),
      Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(200)]),
      Buffer.from('<html><body><table><tr><td>Tên đơn vị</td></tr></table><script>alert(1)</script></body></html>', 'utf8'),
      Buffer.from('PK'),
      Buffer.alloc(40, 0),
      Buffer.from('{"tenDonVi":"Xã Mẫu 01"}', 'utf8'),
    ];
    for (const tep of giaMao) await doiHoiTuChoi(tep, CAU_KHONG_PHAI);
  });

  it('tệp ZIP hợp lệ nhưng không phải bảng tính (tệp Word, ZIP thường) → 400 FILE_INVALID', async () => {
    await doiHoiTuChoi(ghiZip([{ ten: 'word/document.xml', noiDung: '<w:document/>' }, { ten: '[Content_Types].xml', noiDung: '<Types/>' }]), CAU_KHONG_PHAI);
    await doiHoiTuChoi(ghiZip([{ ten: 'ghi-chu.txt', noiDung: 'xin chào' }]), CAU_KHONG_PHAI);
    await doiHoiTuChoi(ghiZip([]), CAU_KHONG_PHAI);
  });

  it('tệp Excel đặt mật khẩu (cờ mã hóa của ZIP) → 400 FILE_INVALID, câu báo nhắc bỏ mật khẩu', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { suaTrang: (m) => ({ ...m, maHoa: true }) }), CAU_KHONG_PHAI);
  });
});

describe('Content-Type và kích thước', () => {
  it('chỉ nhận đúng Content-Type của .xlsx; kiểu khác → 400 FILE_INVALID dù nội dung là tệp tốt', async () => {
    const tep = taoXlsxTho(trangHopLe());
    const truoc = await bo.db.loNhap.count();
    for (const kieu of ['application/octet-stream', 'application/zip', 'multipart/form-data; boundary=x', 'text/plain', 'application/vnd.ms-excel', 'application/x-www-form-urlencoded', 'application/json']) {
      const res = await tai(tep, kieu);
      expect(res.status, kieu).toBe(400);
      expect(['FILE_INVALID', 'VALIDATION_ERROR'], kieu).toContain(maLoi(res));
    }
    expect(await bo.db.loNhap.count()).toBe(truoc);
  });

  it('không gửi Content-Type → 400', async () => {
    const res = await qt.goi('POST', XEM_TRUOC, { headers: { 'X-Ten-Tep': 'danh-sach.xlsx' } });
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('FILE_INVALID');
  });

  it('Content-Type đúng kèm tham số hoặc viết hoa vẫn được nhận', async () => {
    const tep = taoXlsxTho(trangHopLe());
    expect((await tai(tep, `${KIEU_XLSX}; charset=binary`)).status).toBe(201);
    expect((await tai(tep, KIEU_XLSX.toUpperCase())).status).toBe(201);
  });

  it('quá 2 MB → 413 PAYLOAD_TOO_LARGE; đúng 2 MB thì được đọc (và bị từ chối vì không phải Excel)', async () => {
    const qua = await tai(Buffer.alloc(2 * MB + 1, 0x41));
    expect(qua.status).toBe(413);
    expect(maLoi(qua)).toBe('PAYLOAD_TOO_LARGE');
    expect(cauLoi(qua)).toBe('Tệp Excel vượt quá 2 MB.');
    const vua = await tai(Buffer.alloc(2 * MB, 0x41));
    expect(vua.status).toBe(400);
    expect(maLoi(vua)).toBe('FILE_INVALID');
  });

  it('thân nén gzip (Content-Encoding) không được tự giải nén: 400, không phải 500', async () => {
    const res = await tai(gzipSync(taoXlsxTho(trangHopLe())), KIEU_XLSX, { 'Content-Encoding': 'gzip' });
    expect(res.status).toBe(400);
    expect(['VALIDATION_ERROR', 'FILE_INVALID']).toContain(maLoi(res));
  });

  it('thân JSON gửi tới các endpoint khác quá 100 KB → 413', async () => {
    const res = await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_to', hoTen: 'A'.repeat(120_000), quyen: 'THAM_DINH' });
    expect(res.status).toBe(413);
    expect(maLoi(res)).toBe('PAYLOAD_TOO_LARGE');
  });
});

describe('Tệp nén bom và mục lục ZIP gian dối', () => {
  // Trần của mục 6.5 (sau lượt kiểm 1): mỗi mục ≤ 6 MB, tổng ≤ 8 MB sau giải nén.
  it('một mục khai giải nén hơn 6 MB → từ chối ngay, không giải nén', async () => {
    for (const mb of [7, 31]) {
      const xml = Buffer.concat([Buffer.from(trangHopLe(), 'utf8'), Buffer.alloc(mb * MB, 0x20)]);
      const tep = taoXlsxTho(xml);
      expect(tep.length).toBeLessThan(200_000);
      const t0 = performance.now();
      await doiHoiTuChoi(tep, CAU_QUA_LON);
      expect(performance.now() - t0, `${mb} MB`).toBeLessThan(3000);
    }
  });

  it('khai gian kích thước: mục lục ghi 1.000 byte nhưng giải nén ra 7 MB, 31 MB → từ chối, không giải nén quá số đã khai', async () => {
    for (const mb of [7, 31]) {
      const xml = Buffer.concat([Buffer.from(trangHopLe(), 'utf8'), Buffer.alloc(mb * MB, 0x20)]);
      const tep = taoXlsxTho(xml, { suaTrang: (m) => ({ ...m, khaiGoc: 1000 }) });
      const t0 = performance.now();
      await doiHoiTuChoi(tep, CAU_HONG);
      expect(performance.now() - t0, `${mb} MB`).toBeLessThan(3000);
    }
  });

  it('khai lớn hơn thật: khai 5 MB (dưới trần) mà thật vài trăm byte → từ chối vì khai gian; khai 20 MB → từ chối vì vượt trần', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { suaTrang: (m) => ({ ...m, khaiGoc: 5 * MB }) }), CAU_HONG);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { suaTrang: (m) => ({ ...m, khaiGoc: 20 * MB }) }), CAU_QUA_LON);
  });

  it('nhiều mục cộng lại hơn 8 MB (kể cả mục không phải XML) → từ chối; cộng lại dưới 8 MB thì nhận', async () => {
    const khoi = Buffer.alloc(3 * MB, 0x20);
    const mucThem: MucGhi[] = [1, 2, 3].map((i) => ({ ten: `xl/media/anh${i}.bin`, noiDung: khoi }));
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { mucThem }), CAU_QUA_LON);
    const vua = await tai(taoXlsxTho(trangHopLe(), { mucThem: mucThem.slice(1) }));
    expect(vua.status, JSON.stringify(vua.body).slice(0, 200)).toBe(201);
  });

  it('hơn 200 mục trong ZIP → từ chối', async () => {
    const mucThem: MucGhi[] = Array.from({ length: 196 }, (_, i) => ({ ten: `xl/thua/t${i}.xml`, noiDung: '<a/>' }));
    expect(5 + mucThem.length).toBe(201);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { mucThem }), CAU_QUA_LON);
    const vua = await tai(taoXlsxTho(trangHopLe(), { mucThem: mucThem.slice(1) }));
    expect(vua.status).toBe(201);
  });

  it('hai mục trùng tên trong ZIP → từ chối (không đoán mục nào được dùng)', async () => {
    const goc = taoXlsxTho(trangHopLe());
    const muc: MucGhi[] = [...docZip(goc)].map(([ten, noiDung]) => ({ ten, noiDung }));
    muc.push({ ten: 'xl/worksheets/sheet1.xml', noiDung: xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('Xã Mẫu bản hai')]) });
    await doiHoiTuChoi(ghiZip(muc), CAU_HONG);
  });

  it('tệp bị cắt cụt ở mọi vị trí → luôn 400 FILE_INVALID, không lỗi 500', async () => {
    const goc = await taoTepDanhSach([{ ten: 'Xã Mẫu cắt', tenDangNhap: 'dux_cat', cap: 'Không' }], { kemTrangKhac: true });
    for (let phan = 1; phan <= 19; phan++) {
      const res = await tai(goc.subarray(0, Math.floor((goc.length * phan) / 20)));
      expect(res.status, `cắt còn ${phan}/20`).toBe(400);
      expect(maLoi(res)).toBe('FILE_INVALID');
    }
    for (const bot of [1, 2, 21, 22, 23]) {
      const res = await tai(goc.subarray(0, goc.length - bot));
      expect(res.status, `bớt ${bot} byte cuối`).toBe(400);
    }
  });

  it('đổi ngẫu nhiên vài byte của một tệp tốt (400 lần, hạt giống cố định): chỉ có 201, 400 hoặc 413, không bao giờ 500', async () => {
    const goc = await taoTepDanhSach([{ ten: 'Xã Mẫu nhiễu', tenDangNhap: 'dux_nhieu', cap: 'Không' }]);
    let hat = 0x1234abcd;
    const ngau = (): number => {
      hat |= 0;
      hat = (hat + 0x6d2b79f5) | 0;
      let t = Math.imul(hat ^ (hat >>> 15), 1 | hat);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const dem: Record<number, number> = {};
    for (let i = 0; i < 400; i++) {
      const tep = Buffer.from(goc);
      const soByte = 1 + Math.floor(ngau() * 6);
      for (let j = 0; j < soByte; j++) {
        // Nửa số lần nhắm vào phần mục lục ở cuối tệp, nơi có các con số kích thước và vị trí.
        const vung = ngau() < 0.5 ? tep.length - 1 - Math.floor(ngau() * Math.min(400, tep.length)) : Math.floor(ngau() * tep.length);
        tep[vung] = Math.floor(ngau() * 256);
      }
      const res = await tai(tep);
      dem[res.status] = (dem[res.status] ?? 0) + 1;
      expect([201, 400, 413], `lần ${i}: ${res.status} ${JSON.stringify(res.body).slice(0, 200)}`).toContain(res.status);
      if (res.status === 400) expect(maLoi(res)).toBe('FILE_INVALID');
    }
    // Phép thử có nghĩa: phải có cả tệp bị từ chối.
    expect(dem[400] ?? 0).toBeGreaterThan(20);
  });
});

describe('Ô nằm rất xa bảng (thư viện dựng bảng đặc: một ô ở XFD1048576 đủ làm hết bộ nhớ)', () => {
  // Câu của ARCHITECTURE.md mục 6.5 (bản sau lượt kiểm 2): trần áp cho mọi trang tính nên câu nhắc cả trang tính khác.
  const CAU_XA = 'Tệp có dòng hoặc cột nằm quá xa bảng danh sách. Xóa các dòng, cột thừa ở cuối bảng và các trang tính không cần, lưu rồi tải lên lại.';

  it('ô có dữ liệu ở XFD1048576 → từ chối', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="1048576"><c r="XFD1048576" t="inlineStr"><is><t>x</t></is></c></row>')), CAU_XA);
  });

  it('ô có dữ liệu ở cột XFD dòng 200, hoặc cột A dòng 1.000.000 kèm cột C → từ chối', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="200"><c r="XFD200"><v>1</v></c></row>')), CAU_XA);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="1000000"><c r="C1000000"><v>1</v></c></row>')), CAU_XA);
  });

  it('ô không ghi địa chỉ nhưng nối đuôi nhau quá xa → từ chối', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(`<row r="400000">${'<c><v>1</v></c>'.repeat(6)}</row>`)), CAU_XA);
  });

  it('ô xa nằm ở trang tính KHÁC trong cùng tệp cũng bị chặn', async () => {
    const trangHai = xmlTrangTinh([['x']], '<row r="1048576"><c r="XFD1048576"><v>1</v></c></row>');
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { mucThem: [{ ten: 'xl/worksheets/sheet2.xml', noiDung: trangHai }] }), CAU_XA);
  });

  it('địa chỉ ô viết bằng ký tự thay thế, chữ thường, số âm, số quá lớn → từ chối (không đoán)', async () => {
    for (const r of ['&#88;FD1048576', 'xfd1048576', 'A0', 'A-1', 'A99999999', 'AAAA1', 'A1:B2', '']) {
      await doiHoiTuChoi(taoXlsxTho(trangHopLe(`<row r="3"><c r="${r}"><v>1</v></c></row>`)), CAU_HONG);
    }
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="1048577"><c><v>1</v></c></row>')), CAU_HONG);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="3" x:r="4"><c><v>1</v></c></row>')), CAU_HONG);
  });

  it('trang tính mã hóa UTF-16 (cách lách bộ quét địa chỉ ô) không tạo ra ô xa: bị từ chối hoặc đọc ra không có dữ liệu', async () => {
    const xml = xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('Xã Mẫu utf16')], '<row r="1048576"><c r="XFD1048576" t="inlineStr"><is><t>x</t></is></c></row>').replace('UTF-8', 'UTF-16');
    const tep = taoXlsxTho(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, 'utf16le')]));
    const t0 = performance.now();
    const res = await tai(tep);
    expect(res.status).toBe(400);
    expect(maLoi(res)).toBe('FILE_INVALID');
    expect(performance.now() - t0).toBeLessThan(3000);
  });

  it('ô chỉ có định dạng (thẻ tự đóng) kéo tới cuối trang, như tệp Excel thật hay có, vẫn được nhận', async () => {
    const res = await tai(taoXlsxTho(trangHopLe('<row r="500"><c r="XFD500" s="1"/></row>')));
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect((res.body.data as XemTruoc).dem.tongDong).toBe(1);
  });
});

describe('DOCTYPE, thực thể XML', () => {
  const BOM_CUOI = '<!DOCTYPE lolz [<!ENTITY lol "lol"><!ENTITY lol2 "&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;"><!ENTITY lol3 "&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;">]>';
  const DOC_TEP = '<!DOCTYPE x [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>';
  const chen = (xml: string, doctype: string): string => xml.replace('?>', `?>${doctype}`);

  it('DOCTYPE trong trang tính (bom thực thể, đọc tệp ngoài) → từ chối', async () => {
    const xml = xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('Xã Mẫu thực thể')]);
    await doiHoiTuChoi(taoXlsxTho(chen(xml, BOM_CUOI).replace('Xã Mẫu thực thể', '&lol3;')), CAU_HONG);
    await doiHoiTuChoi(taoXlsxTho(chen(xml, DOC_TEP).replace('Xã Mẫu thực thể', '&xxe;')), CAU_HONG);
  });

  it('DOCTYPE trong các mục XML khác của tệp (workbook, sharedStrings, rels, Content_Types) → từ chối', async () => {
    const goc = docZip(taoXlsxTho(trangHopLe()));
    for (const ten of ['xl/workbook.xml', '_rels/.rels', 'xl/_rels/workbook.xml.rels', '[Content_Types].xml']) {
      const noiDung = chen(goc.get(ten)!.toString('utf8'), DOC_TEP);
      await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { mucThem: [{ ten, noiDung }] }), CAU_HONG);
    }
    const sst = `<?xml version="1.0"?>${BOM_CUOI}<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><si><t>&lol3;</t></si></sst>`;
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { mucThem: [{ ten: 'xl/sharedStrings.xml', noiDung: sst }] }), CAU_HONG);
  });

  it('thực thể chưa khai báo trong ô không làm lộ gì và không gây lỗi 500', async () => {
    const xml = xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('THAY')]).replace('THAY', '&xxe;');
    const res = await tai(taoXlsxTho(xml));
    expect([201, 400]).toContain(res.status);
    expect(JSON.stringify(res.body)).not.toMatch(/root:|\/bin\//);
  });

  it('thẻ không đóng, XML dở dang → từ chối', async () => {
    await doiHoiTuChoi(taoXlsxTho('<?xml version="1.0"?><worksheet><sheetData><row r="1"><c r="A1"'), CAU_HONG);
    await doiHoiTuChoi(taoXlsxTho('<?xml version="1.0"?><worksheet><sheetData><!-- chú thích không đóng'), CAU_HONG);
  });
});

describe('Nội dung ô độc hại', () => {
  async function xemTruocTho(dong: (string | null)[][], them = ''): Promise<XemTruoc> {
    const res = await tai(taoXlsxTho(xmlTrangTinh([TIEU_DE_SAU_COT, ...dong], them)));
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    return (res.body as { data: XemTruoc }).data;
  }

  it('thẻ HTML, script trong tên đơn vị: máy chủ coi là chữ thường, trả nguyên văn trong JSON (giao diện hiện dạng chữ)', async () => {
    const ten = '<script>alert(1)</script><img src=x onerror=alert(2)> Xã Mẫu';
    const xt = await xemTruocTho([dongHopLe(ten)]);
    expect(xt.dong[0]!.tenDonVi).toBe(ten);
  });

  it('nội dung dạng công thức (=, +, -, @) là chữ, không được tính; ô công thức thật chỉ lấy giá trị đã lưu', async () => {
    const congThuc = ['=HYPERLINK("http://trang-la.example","bấm")', "=cmd|' /C calc'!A0", '+1+1', '-2+3', '@SUM(1+1)'];
    const xt = await xemTruocTho(congThuc.map((c) => dongHopLe(c)), '<row r="20"><c r="A20"><f>1+1</f><v>7</v></c><c r="B20" t="inlineStr"><is><t>Xã, phường</t></is></c><c r="F20" t="inlineStr"><is><t>Không</t></is></c></row>');
    expect(xt.dong.slice(0, 5).map((d) => d.tenDonVi)).toEqual(congThuc);
    expect(xt.dong[5]).toMatchObject({ soDong: 20, tenDonVi: '7' });
  });

  it('ký tự NUL (dạng _x0000_), ký tự điều khiển, ký tự vô hình bị bỏ; hai tên chỉ khác ký tự vô hình là một tên', async () => {
    const s = moi();
    const xt = await xemTruocTho([
      dongHopLe(`Xã_x0000_ Mẫu vô hình ${s}`, `dux_vohinh${s}`, 'Có'),
      dongHopLe(`Xã Mẫu\u200b vô\u202e hình ${s}`, `dux_vohinhhai${s}`, 'Có'),
      dongHopLe(`Xã Mẫu\tcó tab ${s}`),
    ]);
    expect(xt.dong[0]!.tenDonVi).toBe(`Xã Mẫu vô hình ${s}`);
    expect(xt.dong[1]!.tenDonVi).toBe(`Xã Mẫu vô hình ${s}`);
    expect(xt.dong[2]!.tenDonVi).toBe(`Xã Mẫu có tab ${s}`);
    expect(xt.dong.slice(0, 2).map((d) => d.loi.map((l) => l.ma))).toEqual([['TRUNG_TEN_DON_VI'], ['TRUNG_TEN_DON_VI']]);
    expect(JSON.stringify(xt)).not.toMatch(/\\u0000|_x0000_|\\u200b|\\u202e/);
  });

  it('ô dài 50.000 ký tự: bị cắt còn 1.000, báo TEN_QUA_DAI, phản hồi không chép lại cả khối', async () => {
    const res = await tai(taoXlsxTho(xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('A'.repeat(50_000), 'dux_dai', 'Có')])));
    expect(res.status).toBe(201);
    const d = (res.body.data as XemTruoc).dong[0]!;
    expect(d.tenDonVi).toHaveLength(1000);
    expect(d.loi.map((l) => l.ma)).toEqual(['TEN_QUA_DAI']);
    expect(res.text.length).toBeLessThan(5000);
  });

  it('tên đăng nhập chứa mã SQL, đường dẫn, thẻ HTML → dòng lỗi TEN_DANG_NHAP_KHONG_HOP_LE, không tạo được tài khoản', async () => {
    const xau = ["quantri'--", "x' OR '1'='1", '../../etc/passwd', '<b>x</b>', 'dux_mau01; DROP TABLE tai_khoan', 'dux mau', 'ＤＵＸ_ｍａｕ'];
    const xt = await xemTruocTho(xau.map((t, i) => dongHopLe(`Xã Mẫu xấu ${i}`, t, 'Có')));
    expect(xt.dong.map((d) => d.loi.map((l) => l.ma))).toEqual(xau.map(() => ['TEN_DANG_NHAP_KHONG_HOP_LE']));
    const res = await qt.post(`/api/quan-tri/nhap-danh-sach/${xt.id}/thuc-hien`);
    expect(res.status).toBe(409);
    expect(await bo.db.donVi.count({ where: { ten: { startsWith: 'Xã Mẫu xấu' } } })).toBe(0);
    expect(await bo.db.taiKhoan.count()).toBeGreaterThan(0); // bảng tài khoản vẫn còn
  });

  it('tên đơn vị chứa thẻ Word, HTML, công thức: tạo được, và tệp phiếu giao vẫn đúng số phiếu, tên in ra nguyên văn', async () => {
    const s = moi();
    const ten = [
      `Xã Mẫu ${s} </w:t></w:r></w:p><w:p><w:r><w:br w:type="page"/><w:t>PHIẾU GIAO TÀI KHOẢN`,
      `Xã Mẫu ${s} <script>alert(1)</script> & "nháy" 'đơn'`,
      `=cmd|' /C calc'!A${s}`,
    ];
    const xt = await xemTruocTho(ten.map((t, i) => dongHopLe(t, `dux_word${s}_${i}`, 'Có')));
    expect(xt.dem.seTao).toBe(3);
    const kq = await qt.post(`/api/quan-tri/nhap-danh-sach/${xt.id}/thuc-hien`);
    expect(kq.status, JSON.stringify(kq.body)).toBe(200);
    const tep = await taiPhieu(qt, kq.body.data.phieu.token as string);
    expect(tep.status).toBe(200);
    const phieu = docPhieu(tep.body as Buffer);
    expect(phieu).toHaveLength(3);
    expect(soNgatTrang(tep.body as Buffer)).toBe(2);
    expect(phieu.map((p) => p.capCho).sort()).toEqual([...ten].sort());
    // Tên trả về qua API cũng nguyên văn.
    const ds = await qt.get(`/api/don-vi?tuKhoa=${encodeURIComponent(`xa mau ${s}`)}`);
    expect(ds.status).toBe(200);
    expect((ds.body.data as { ten: string }[]).map((d) => d.ten).sort()).toEqual(ten.slice(0, 2).sort());
  });
});
