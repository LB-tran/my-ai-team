// Lượt kiểm 2 của bộ đọc tệp .xlsx (ARCHITECTURE.md mục 6.5): trần 8 MB / 6 MB / 200.000 ô / thẻ 64 KB,
// mã định dạng số, mỗi lúc một lượt đọc (429), và các tệp cố tình làm bộ đọc treo hoặc hết bộ nhớ.
// Mọi tệp ở đây do test tự dựng, chỉ có tên mẫu. Tệp có thể làm treo máy được đọc trong tiến trình con có trần.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { XemTruoc } from '@/core/kieu';
import { AppError } from '@/core/errors';
import { docDanhSachDonVi } from '@/services/doc-tep-xlsx';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { TIEU_DE_SAU_COT, XA_PHUONG, taoXlsxTho, xmlTrangTinh } from './helpers/excel';
import { KIEU_XLSX, cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { docTrongTienTrinhCon } from './helpers/tien-trinh-con';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';
import { ghiZip } from './helpers/zip';
import type { MucGhi } from './helpers/zip';

const XEM_TRUOC = '/api/quan-tri/nhap-danh-sach/xem-truoc';
const MB = 1024 * 1024;
const CAU_HONG = 'Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại.';
const CAU_QUA_LON = 'Nội dung tệp Excel quá lớn. Chỉ để lại trang tính "Danh sách đơn vị" rồi tải lên lại.';
// Câu của ARCHITECTURE.md mục 6.5 (bản sau lượt kiểm 2).
const CAU_XA = 'Tệp có dòng hoặc cột nằm quá xa bảng danh sách. Xóa các dòng, cột thừa ở cuối bảng và các trang tính không cần, lưu rồi tải lên lại.';
const CAU_DANG_BAN = 'Hệ thống đang đọc một tệp khác. Thử lại sau ít phút.';

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const DAU = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;

const dongHopLe = (ten: string): (string | null)[] => [ten, XA_PHUONG, null, null, null, 'Không'];
const trangHopLe = (them = ''): string => xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('Xã Mẫu hợp lệ')], them);
/** Trang tính chỉ có phần thân do test tự viết. */
const trangTho = (than: string): string => `${DAU}<worksheet ${NS}>${than}</worksheet>`;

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
  expect(await bo.db.loNhap.count()).toBe(truoc);
}

async function doiHoiNhan(tep: Buffer, duoiMs = 10_000): Promise<XemTruoc> {
  const t0 = performance.now();
  const res = await tai(tep);
  expect(res.status, JSON.stringify(res.body).slice(0, 300)).toBe(201);
  expect(performance.now() - t0).toBeLessThan(duoiMs);
  return (res.body as { data: XemTruoc }).data;
}

/** styles.xml với các mã định dạng số cho trước và `soXf` kiểu ô, kiểu thứ i dùng mã thứ i. */
const kieuO = (numFmts: string, soXf: number): MucGhi => ({
  ten: 'xl/styles.xml',
  noiDung: `${DAU}<styleSheet ${NS}><numFmts>${numFmts}</numFmts><cellXfs>${Array.from({ length: soXf }, (_, i) => `<xf numFmtId="${200 + i}"/>`).join('')}</cellXfs></styleSheet>`,
});
const maDinhDang = (i: number, ma: string): string => `<numFmt numFmtId="${200 + i}" formatCode="${ma}"/>`;

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
});
afterAll(() => bo.dong());

describe('Trần kích thước sau giải nén (D1-03): mỗi mục 6 MB, cả tệp 8 MB', () => {
  // Đệm bằng khoảng trắng giữa các thẻ. Lượt 2 đệm bằng chú thích XML; từ lượt 3 kiến trúc bắt từ chối mọi chú thích
  // (xem tep-doc-hai-3.test.ts), nên chú thích không còn dùng để dựng tệp "hợp lệ nhưng to".
  it('một trang tính giải nén ra đúng 6 MB vẫn được đọc, trong thời gian chấp nhận được', async () => {
    const goc = trangHopLe();
    const dem = 6 * MB - Buffer.byteLength(goc, 'utf8');
    const xml = goc.replace('<sheetData>', `${' '.repeat(dem)}<sheetData>`);
    expect(Buffer.byteLength(xml, 'utf8')).toBe(6 * MB);
    const xt = await doiHoiNhan(taoXlsxTho(xml));
    expect(xt.dong.map((d) => d.tenDonVi)).toEqual(['Xã Mẫu hợp lệ']);
  });

  it('một trang tính giải nén ra 6 MB + 1 byte → từ chối ngay ở bước đọc mục lục', async () => {
    const goc = trangHopLe();
    const dem = 6 * MB + 1 - Buffer.byteLength(goc, 'utf8');
    await doiHoiTuChoi(taoXlsxTho(goc.replace('<sheetData>', `${' '.repeat(dem)}<sheetData>`)), CAU_QUA_LON, 1000);
  });

  it('tệp chỉ vài chục KB nhưng giải nén ra 29 MB (ba kiểu: dòng trống, chú thích, một ô chữ dài) → từ chối trong dưới 1 giây', async () => {
    const ba = [
      taoXlsxTho(trangTho(`<sheetData>${'<row/>'.repeat(4_800_000)}</sheetData>`)),
      taoXlsxTho(trangHopLe().replace('<sheetData>', `<!--${' '.repeat(29_000_000)}--><sheetData>`)),
      taoXlsxTho(xmlTrangTinh([TIEU_DE_SAU_COT, dongHopLe('A'.repeat(29_000_000))])),
    ];
    for (const tep of ba) {
      expect(tep.length).toBeLessThan(100_000);
      await doiHoiTuChoi(tep, CAU_QUA_LON, 1000);
    }
  });

  // Lượt 2 test này đòi NHẬN tệp 990.000 dòng trống (khi đó thư viện giữ gần một triệu dòng rỗng, chặn máy chủ
  // khoảng 2 giây). Kiến trúc 6.5 bản mới đặt trần 10.000 dòng tính cả dòng trống, nên nay tệp ấy phải bị từ chối.
  it('gần 6 MB toàn dòng trống (990.000 dòng, quá trần 10.000 dòng) → từ chối với câu "quá xa" trong dưới 3 giây', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row/>'.repeat(990_000))), CAU_XA, 3000);
  });

  it('nặng nhất còn được nhận về kích thước: gần 6 MB toàn ô chỉ có định dạng trên một dòng (590.000 thẻ tự đóng) → đọc xong trong dưới 10 giây', async () => {
    const xml = trangHopLe(`<row r="3">${'<c s="1"/>'.repeat(590_000)}</row>`);
    expect(Buffer.byteLength(xml, 'utf8')).toBeGreaterThan(5.6 * MB);
    const xt = await doiHoiNhan(taoXlsxTho(xml), 10_000);
    expect(xt.dem.tongDong).toBe(1);
  });
});

describe('Trần 200.000 ô tính chung cho mọi trang tính của tệp', () => {
  const trangRong = (dong: number, cot: string): string => trangTho(`<sheetData><row r="${dong}"><c r="${cot}${dong}"><v>1</v></c></row></sheetData>`);

  // Lượt 2 dùng trang phụ 400 × 400; kiến trúc 6.5 bản mới đặt thêm trần 256 cột, nên đổi sang 700 dòng × 250 cột
  // (cột IP) để vẫn thử đúng điều cần thử: trần 200.000 ô cộng chung cho mọi trang tính.
  it('một trang tính phụ 700 dòng × 250 cột (175.000 ô) được nhận; hai trang như vậy (350.000 ô) bị từ chối', async () => {
    const mot: MucGhi = { ten: 'xl/worksheets/sheet2.xml', noiDung: trangRong(700, 'IP') };
    const hai: MucGhi = { ten: 'xl/worksheets/sheet3.xml', noiDung: trangRong(700, 'IP') };
    await doiHoiNhan(taoXlsxTho(trangHopLe(), { mucThem: [mot] }));
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(), { mucThem: [mot, hai] }), CAU_XA);
  });

  it('đúng 200.000 ô (2.000 dòng × 100 cột) được nhận; thêm một cột thì từ chối', async () => {
    await doiHoiNhan(taoXlsxTho(trangHopLe('<row r="2000"><c r="CV2000"><v>1</v></c></row>')));
    await doiHoiTuChoi(taoXlsxTho(trangHopLe('<row r="2000"><c r="CW2000"><v>1</v></c></row>')), CAU_XA);
  });
});

describe('Thẻ XML rất dài (lỗi do core-lead tìm ra ở lượt 2: bộ đọc thuộc tính chạy theo bình phương độ dài thẻ)', () => {
  it('thẻ ô dài 1 MB trong tệp vài KB → từ chối trong dưới 2 giây (trước khi vá: hơn 100 giây)', async () => {
    const tep = taoXlsxTho(trangHopLe(`<row r="3"><c ${'a'.repeat(1_000_000)}/></row>`));
    expect(tep.length).toBeLessThan(10_000);
    await doiHoiTuChoi(tep, CAU_HONG, 2000);
  });

  it('thẻ dài hơn 64 KB ở bất kỳ mục XML nào (trang tính, workbook, sharedStrings) → từ chối', async () => {
    const dai = 'x'.repeat(65 * 1024);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(`<row r="3"><c t="${dai}"/></row>`)), CAU_HONG, 2000);
    await doiHoiTuChoi(taoXlsxTho(trangHopLe().replace('<sheetData>', `<cols a="${dai}"/><sheetData>`)), CAU_HONG, 2000);
    await doiHoiTuChoi(
      taoXlsxTho(trangHopLe(), { mucThem: [{ ten: 'xl/sharedStrings.xml', noiDung: `${DAU}<sst ${NS} a="${dai}"><si><t>a</t></si></sst>` }] }),
      CAU_HONG,
      2000,
    );
  });

  it('90 thẻ, mỗi thẻ gần 64 KB toàn khoảng trắng, toàn thuộc tính dở, hoặc hàng nghìn thuộc tính (gần 6 MB) → trả lời trong dưới 5 giây', async () => {
    for (const than of [`<c${' '.repeat(63_000)}=/>`, `<c ${'a '.repeat(31_000)}/>`, `<c ${'a="1"'.repeat(12_000)}/>`, `<c ${Array.from({ length: 6000 }, (_, i) => `a${i}=""`).join(' ')}/>`]) {
      const t0 = performance.now();
      const res = await tai(taoXlsxTho(trangHopLe(`<row r="3">${than.repeat(90)}</row>`)));
      expect(performance.now() - t0).toBeLessThan(5000);
      // Thẻ sai cú pháp thì từ chối; thẻ đúng cú pháp (ô chỉ có thuộc tính, tự đóng) thì không ảnh hưởng tệp.
      expect([201, 400]).toContain(res.status);
      if (res.status === 400) expect(maLoi(res)).toBe('FILE_INVALID');
    }
  });

  it('thẻ dài nhưng dưới 64 KB (giá trị thuộc tính 60 KB) không làm hỏng tệp tốt', async () => {
    const xt = await doiHoiNhan(taoXlsxTho(trangHopLe().replace('<sheetData>', `<cols a="${'x'.repeat(60_000)}"/><sheetData>`)));
    expect(xt.dem.tongDong).toBe(1);
  });
});

describe('Mã định dạng số (lỗi do core-lead tìm ra ở lượt 2: thư viện dò mã theo bình phương độ dài)', () => {
  const oSo = '<row r="3"><c r="A3" s="0"><v>1</v></c></row>';

  it('một mã dài 60.000 ký tự → từ chối trong dưới 2 giây (trước khi vá: gần 4 giây chặn máy chủ)', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(oSo), { mucThem: [kieuO(maDinhDang(0, '['.repeat(60_000)), 1)] }), CAU_HONG, 2000);
  });

  it('thẻ mã định dạng dài hơn 2.000 ký tự → từ chối; ngắn hơn thì nhận', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(oSo), { mucThem: [kieuO(maDinhDang(0, '['.repeat(2000)), 1)] }), CAU_HONG);
    await doiHoiNhan(taoXlsxTho(trangHopLe(oSo), { mucThem: [kieuO(maDinhDang(0, '['.repeat(1900)), 1)] }));
  });

  it('501 mã định dạng → từ chối; 500 mã thì nhận', async () => {
    const ma = (n: number): string => Array.from({ length: n }, (_, i) => maDinhDang(i, '0.00')).join('');
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(oSo), { mucThem: [kieuO(ma(501), 1)] }), CAU_HONG);
    await doiHoiNhan(taoXlsxTho(trangHopLe(oSo), { mucThem: [kieuO(ma(500), 1)] }));
  });

  it('thực thể XML không lách được trần độ dài (mã viết bằng &#91; vẫn tính theo độ dài thẻ)', async () => {
    await doiHoiTuChoi(taoXlsxTho(trangHopLe(oSo), { mucThem: [kieuO(maDinhDang(0, '&#91;'.repeat(12_000)), 1)] }), CAU_HONG, 2000);
  });

  // Lượt 2 đặt cả 500 ô trên một dòng; kiến trúc 6.5 bản mới có trần 256 cột nên chia thành hai dòng 250 ô.
  // Hạn 9 giây: lượt đọc quá 10 giây bị lớp cô lập hủy, khi đó tệp này sẽ bị từ chối chứ không còn "được nhận".
  it('nặng nhất còn được nhận: 500 mã, mỗi mã gần 2.000 ký tự, mã nào cũng có ô dùng → đọc xong trong dưới 9 giây', async () => {
    const o = [3, 4].map((d) => `<row r="${d}">${Array.from({ length: 250 }, (_, i) => `<c s="${(d - 3) * 250 + i}"><v>1</v></c>`).join('')}</row>`).join('');
    const ma = Array.from({ length: 500 }, (_, i) => maDinhDang(i, '['.repeat(1960))).join('');
    await doiHoiNhan(taoXlsxTho(trangHopLe(o), { mucThem: [kieuO(ma, 500)] }), 9000);
  });

  it('mã định dạng ngày thường gặp vẫn đọc ra ngày (trần mới không làm hỏng tệp thật)', async () => {
    // 46000 = 09/12/2025 theo lịch của Excel.
    const o = '<row r="3"><c r="A3" s="0"><v>46000</v></c><c r="B3" t="inlineStr"><is><t>Xã, phường</t></is></c><c r="F3" t="inlineStr"><is><t>Không</t></is></c></row>';
    const xt = await doiHoiNhan(taoXlsxTho(trangHopLe(o), { mucThem: [kieuO(maDinhDang(0, 'dd/mm/yyyy'), 1)] }));
    expect(xt.dong.map((d) => d.tenDonVi)).toEqual(['Xã Mẫu hợp lệ', '09/12/2025']);
  });
});

describe('Mỗi lúc chỉ đọc một tệp: lượt đến khi đang bận nhận 429 RATE_LIMITED', () => {
  const tot = (): Buffer => taoXlsxTho(trangHopLe());

  it('gọi thẳng hàm đọc hai lần liền nhau: lần hai bị từ chối ngay với đúng câu; lần một vẫn xong; sau đó đọc lại được', async () => {
    const mot = docDanhSachDonVi(tot());
    const hai = docDanhSachDonVi(tot());
    // Chờ cả hai xong rồi mới so, để lượt đang chạy không vắt sang test sau.
    const [kqMot, loi] = await Promise.all([
      mot,
      hai.then(
        () => null,
        (e: unknown) => e,
      ),
    ]);
    expect(loi).toBeInstanceOf(AppError);
    expect(loi).toMatchObject({ code: 'RATE_LIMITED', httpStatus: 429, message: CAU_DANG_BAN });
    expect(kqMot).toHaveLength(1);
    expect(await docDanhSachDonVi(tot())).toHaveLength(1);
  });

  it('tệp hỏng không làm kẹt khóa: sau lượt bị từ chối, lượt kế tiếp vẫn đọc được', async () => {
    for (const hong of [Buffer.from('không phải excel'), taoXlsxTho(trangHopLe(`<row r="3"><c ${'a'.repeat(100_000)}/></row>`)), Buffer.alloc(0)]) {
      await expect(docDanhSachDonVi(hong)).rejects.toMatchObject({ code: 'FILE_INVALID' });
      expect(await docDanhSachDonVi(tot())).toHaveLength(1);
    }
  });

  it('qua API: tám lượt tải cùng lúc → chỉ có 201 và 429; 429 kèm đúng câu, không tạo lô; ngay sau đó tải lại được', async () => {
    // 150 mục XML nén: mỗi mục một lần giải nén không đồng bộ, đủ dài để các lượt khác kịp đến lúc đang đọc.
    const mucThem: MucGhi[] = Array.from({ length: 150 }, (_, i) => ({ ten: `xl/thua/t${i}.xml`, noiDung: `<a>${' '.repeat(20_000)}</a>` }));
    const tep = taoXlsxTho(trangHopLe(), { mucThem });
    const truoc = await bo.db.loNhap.count();
    const kq = await Promise.all(Array.from({ length: 8 }, () => tai(tep)));
    const ma = kq.map((r) => r.status);
    expect(ma.filter((m) => m !== 201 && m !== 429)).toEqual([]);
    const nhan = ma.filter((m) => m === 201).length;
    const ban = kq.filter((r) => r.status === 429);
    expect(nhan).toBeGreaterThanOrEqual(1);
    expect(ban.length).toBeGreaterThanOrEqual(1);
    for (const r of ban) {
      expect(maLoi(r)).toBe('RATE_LIMITED');
      expect(cauLoi(r)).toBe(CAU_DANG_BAN);
      expect(JSON.stringify(r.body)).not.toMatch(/Error|at |node_modules|stack/);
    }
    expect(await bo.db.loNhap.count()).toBe(truoc + nhan);
    // Hết bận thì nhận lại bình thường.
    expect((await tai(tep)).status).toBe(201);
    expect((await tai(tot())).status).toBe(201);
  });

  it('người không phải quản trị không chạm được tới bộ đọc tệp (không làm bận hệ thống hộ)', async () => {
    const a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
    const res = await a.goi('POST', XEM_TRUOC, { tho: { kieu: KIEU_XLSX, noiDung: tot() }, headers: { 'X-Ten-Tep': 'danh-sach.xlsx' } });
    expect(res.status).toBe(403);
    const khongPhien = await qt.goi('POST', XEM_TRUOC, { tho: { kieu: KIEU_XLSX, noiDung: tot() }, headers: { 'X-Ten-Tep': 'danh-sach.xlsx' }, cookie: false, csrf: false });
    expect([401, 403]).toContain(khongPhien.status);
  });
});

// ---------------------------------------------------------------------------------------------------------
// Các tệp dưới đây qua được mọi trần ở trên nhưng làm bộ đọc treo hàng chục giây tới hàng giờ, hoặc dùng hết
// bộ nhớ làm tiến trình máy chủ chết. Mỗi tệp chỉ vài KB tới vài trăm KB. Đọc trong tiến trình con có trần
// 256 MB và hạn 20 giây: mã đúng phải TRẢ LỜI (nhận hoặc từ chối) trong giới hạn đó.
// ---------------------------------------------------------------------------------------------------------
describe.concurrent('Tệp nhỏ làm treo hoặc hết bộ nhớ (phát hiện ở lượt kiểm 2)', () => {
  const HAN = { hanMs: 20_000, boNhoMb: 256 };

  async function doiHoiTraLoi(tep: Buffer, nhoHonByte: number): Promise<void> {
    expect(tep.length).toBeLessThan(nhoHonByte);
    const r = await docTrongTienTrinhCon(tep, HAN);
    expect(r, 'bộ đọc phải trả lời trong 20 giây với 256 MB bộ nhớ').toMatchObject({ ketThuc: 'xong' });
    expect(r.ms, 'thời gian riêng của hàm đọc').toBeLessThan(5000);
    if (r.ok === false) expect(r.code).toBe('FILE_INVALID');
  }

  it('đối chứng: tệp tốt đọc trong tiến trình con ra đúng một dòng (phép thử bên dưới không hỏng vì cách chạy)', async () => {
    const r = await docTrongTienTrinhCon(taoXlsxTho(trangHopLe()), HAN);
    expect(r).toMatchObject({ ketThuc: 'xong', ok: true, soDong: 1 });
  });

  it('đối chứng: tệp bị từ chối cũng trả lời bình thường trong tiến trình con', async () => {
    const r = await docTrongTienTrinhCon(taoXlsxTho(trangHopLe('<row r="1048576"><c r="XFD1048576"><v>1</v></c></row>')), HAN);
    expect(r).toMatchObject({ ketThuc: 'xong', ok: false, code: 'FILE_INVALID', cau: CAU_XA });
  });

  it('D2-01: lệnh xử lý <?...?> có dấu nháy lẻ che ô ở XFD1048576 khỏi bộ quét (tệp 1,6 KB) → không được dựng bảng 17 tỉ ô', async () => {
    const tep = taoXlsxTho(trangTho('<?x "?><sheetData><row r="1048576"><c r="XFD1048576"><v>1</v></c></row></sheetData><?y "?>'));
    await doiHoiTraLoi(tep, 3000);
  });

  it('D2-01: thuộc tính r có khoảng trắng quanh dấu bằng (bộ quét nhận r="A1", thư viện bỏ qua và xếp ô nối tiếp) → không được dựng bảng 400 triệu ô', async () => {
    const than = `<sheetData><row r ="1">${'<c r ="A1"><v>1</v></c>'.repeat(20_000)}</row>${'<row r ="1"><c r ="A1"><v>1</v></c></row>'.repeat(20_000)}</sheetData>`;
    await doiHoiTraLoi(taoXlsxTho(trangTho(than)), 20_000);
  });

  it('D2-01: thuộc tính r dính liền thuộc tính sau (r="A1"x="") → không được dựng bảng 400 triệu ô', async () => {
    const than = `<sheetData><row r="1"x="">${'<c r="A1"x=""><v>1</v></c>'.repeat(20_000)}</row>${'<row r="1"x=""><c r="A1"x=""><v>1</v></c></row>'.repeat(20_000)}</sheetData>`;
    await doiHoiTraLoi(taoXlsxTho(trangTho(than)), 20_000);
  });

  it('D2-02: 2.000 khối <sheetData> mỗi khối một dòng trống số 1048576 (tệp 2 KB) → không được treo hàng phút', async () => {
    await doiHoiTraLoi(taoXlsxTho(trangTho('<sheetData><row r="1048576"/></sheetData>'.repeat(2000))), 5000);
  });

  it('D2-02: dòng trống số 1048576, rồi một khối <sheetData> khác có ô ở cột 100 → không được dựng bảng 100 triệu ô', async () => {
    const dem = `<!--${'x'.repeat(70_000)}-->`;
    const than = `<sheetData><row r="1048576"/>${dem}</sheetData><sheetData><row r="1"><c r="CV1"><v>1</v></c></row></sheetData>`;
    await doiHoiTraLoi(taoXlsxTho(trangTho(than)), 5000);
  });

  it('D2-02: 150 trang tính, mỗi trang một dòng trống số 1048576 (tệp 40 KB) → không được giữ 150 triệu dòng trong bộ nhớ', async () => {
    const n = 150;
    const sheets = Array.from({ length: n }, (_, i) => `<sheet name="t${i}" sheetId="${i + 1}" r:id="r${i}"/>`).join('');
    const rels = Array.from({ length: n }, (_, i) => `<Relationship Id="r${i}" Type="${REL}/worksheet" Target="worksheets/s${i}.xml"/>`).join('');
    const tep = ghiZip([
      { ten: 'xl/workbook.xml', noiDung: `${DAU}<workbook ${NS} xmlns:r="${REL}"><sheets>${sheets}</sheets></workbook>` },
      { ten: 'xl/_rels/workbook.xml.rels', noiDung: `${DAU}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>` },
      ...Array.from({ length: n }, (_, i) => ({ ten: `xl/worksheets/s${i}.xml`, noiDung: trangTho('<sheetData><row r="1048576"/></sheetData>') })),
    ]);
    await doiHoiTraLoi(tep, 60_000);
  });

  it('D2-03: workbook khai 20.000 trang tính trỏ tới 20.000 tệp khác nhau (tệp 260 KB) → không được treo hơn một phút', async () => {
    const n = 20_000;
    const sheets = Array.from({ length: n }, (_, i) => `<sheet name="t${i}" sheetId="${i + 1}" r:id="r${i}"/>`).join('');
    const rels = Array.from({ length: n }, (_, i) => `<Relationship Id="r${i}" Type="${REL}/worksheet" Target="worksheets/s${i}.xml"/>`).join('');
    const tep = ghiZip([
      { ten: 'xl/workbook.xml', noiDung: `${DAU}<workbook ${NS} xmlns:r="${REL}"><sheets>${sheets}</sheets></workbook>` },
      { ten: 'xl/_rels/workbook.xml.rels', noiDung: `${DAU}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>` },
    ]);
    await doiHoiTraLoi(tep, 400_000);
  });
});
