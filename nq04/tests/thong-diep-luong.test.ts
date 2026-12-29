// Lượt kiểm 3 bổ sung, INFO-21: hàm kiểm thông điệp của luồng phụ (ARCHITECTURE.md mục 6.5) và sự khớp giữa
// hàm ấy với luồng phụ THẬT.
//
//   Phần 1: gọi thẳng `kiemThongDiep` với giá trị ngay trong luồng chính (kể cả những thứ không đi qua được việc chép
//           giữa hai luồng như getter, Proxy): sai dạng một chỗ thì trả null, không ném lỗi.
//   Phần 2: tệp thật qua luồng phụ thật: mọi thứ luồng phụ thật gửi về đều phải qua được hàm kiểm, để một lỗi nghiệp
//           vụ có câu riêng không bị đổi thành câu "Không đọc được tệp này…".
// Thông điệp giả gửi từ một luồng thật: xem tests/thong-diep-luong-gia.test.ts. Mọi tên ở đây là tên mẫu.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AppError } from '@/core/errors';
import { CAC_COT } from '@/core/nhap-danh-sach';
import { docDanhSachDonVi } from '@/services/doc-tep-xlsx';
import { kiemThongDiep } from '@/services/doc-tep-xlsx-thong-diep';
import { TIEU_DE_SAU_COT, XA_PHUONG, taoXlsxTho, xmlTrangTinh } from './helpers/excel';

const GOC = path.resolve(import.meta.dirname, '..');
const CAU_KHONG_DOC_DUOC = 'Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại.';

const dong = (them: Record<string, unknown> = {}): Record<string, unknown> => ({
  soDong: 2,
  tenDonVi: 'Xã Mẫu 01',
  loaiDonVi: XA_PHUONG,
  tenDangNhap: null,
  mucViecRieng: null,
  bieuSoRieng: null,
  capTaiKhoan: 'Có',
  ...them,
});
const boKhoa = (o: Record<string, unknown>, k: string): Record<string, unknown> => {
  const c = { ...o };
  delete c[k];
  return c;
};
/** Đối tượng có khóa riêng tên `__proto__` (như khi đọc từ JSON), không phải đổi nguyên mẫu. */
const coKhoaProto = (them: Record<string, unknown>): Record<string, unknown> =>
  Object.assign(JSON.parse('{"__proto__":{"dong":[]}}') as Record<string, unknown>, them);

describe('kiemThongDiep: thông điệp đúng dạng được nhận', () => {
  it('danh sách dòng: trả lại đúng các dòng', () => {
    const ds = [dong(), dong({ soDong: 3, tenDangNhap: 'xa_mau02', capTaiKhoan: null })];
    expect(kiemThongDiep({ dong: ds })).toEqual({ dong: ds });
  });

  it('đúng các biên: 2.000 dòng, ô 3.000 ký tự, soDong 1 và 1.048.576, danh sách rỗng', () => {
    const nhieu = Array.from({ length: 2000 }, (_, i) => dong({ soDong: i + 2 }));
    const ra = kiemThongDiep({ dong: nhieu });
    expect(ra && 'dong' in ra ? ra.dong.length : null).toBe(2000);
    expect(kiemThongDiep({ dong: [dong({ tenDonVi: 'x'.repeat(3000) })] })).not.toBeNull();
    expect(kiemThongDiep({ dong: [dong({ soDong: 1 }), dong({ soDong: 1_048_576 })] })).not.toBeNull();
    expect(kiemThongDiep({ dong: [] })).toEqual({ dong: [] });
  });

  it('lỗi FILE_INVALID và PAYLOAD_TOO_LARGE: trả một đối tượng MỚI chỉ gồm mã và câu', () => {
    const vao = { loi: { code: 'FILE_INVALID', cau: 'Câu báo mẫu.' } };
    const ra = kiemThongDiep(vao);
    expect(ra).toEqual({ loi: { code: 'FILE_INVALID', cau: 'Câu báo mẫu.' } });
    expect((ra as { loi: object }).loi).not.toBe(vao.loi);
    expect(kiemThongDiep({ loi: { code: 'PAYLOAD_TOO_LARGE', cau: 'x'.repeat(500) } })).not.toBeNull();
  });
});

describe('kiemThongDiep: sai dạng một chỗ thì trả null', () => {
  const SAI: [string, unknown][] = [
    // gốc
    ['null', null],
    ['undefined', undefined],
    ['số', 5],
    ['chuỗi', 'dong'],
    ['true', true],
    ['mảng', [{ dong: [dong()] }]],
    ['hàm', () => ({ dong: [] })],
    ['Map', new Map([['dong', []]])],
    ['Set', new Set(['dong'])],
    ['ngày', new Date(0)],
    ['mảng byte', new Uint8Array(1)],
    ['đối tượng rỗng', {}],
    ['khóa lạ', { ketQua: [dong()] }],
    ['vừa danh sách vừa lỗi', { dong: [dong()], loi: { code: 'FILE_INVALID', cau: 'Câu.' } }],
    ['thừa khóa ở gốc', { dong: [dong()], them: 1 }],
    ['thừa khóa "constructor" ở gốc', { dong: [dong()], constructor: Object }],
    ['khóa riêng __proto__ cạnh danh sách', coKhoaProto({ dong: [dong()] })],
    ['chỉ có khóa riêng __proto__', coKhoaProto({})],
    ['danh sách chỉ có ở nguyên mẫu', Object.create({ dong: [dong()] })],
    ['lỗi chỉ có ở nguyên mẫu', Object.create({ loi: { code: 'FILE_INVALID', cau: 'Câu.' } })],
    // danh sách
    ['danh sách là chuỗi', { dong: 'abc' }],
    ['danh sách là đối tượng giả mảng', { dong: { 0: dong(), length: 1 } }],
    ['danh sách là null', { dong: null }],
    ['2.001 dòng', { dong: Array.from({ length: 2001 }, (_, i) => dong({ soDong: i + 2 })) }],
    ['mảng thưa toàn chỗ trống', { dong: new Array(3) }],
    ['mảng thưa có một chỗ trống', { dong: [dong(), , dong()] }], // eslint-disable-line no-sparse-arrays
    ['mảng khai dài 5 tỷ phần tử bằng length giả (không phải mảng)', { dong: { length: 5e9 } }],
    ['phần tử null', { dong: [null] }],
    ['phần tử là mảng', { dong: [[dong()]] }],
    ['phần tử là chuỗi', { dong: ['Xã Mẫu 01'] }],
    // dòng
    ['dòng thừa khóa', { dong: [dong({ matKhau: 'x' })] }],
    ['dòng có khóa riêng __proto__', { dong: [coKhoaProto(dong())] }],
    ['dòng mà các cột chỉ có ở nguyên mẫu', { dong: [Object.create(dong())] }],
    ...['soDong', ...CAC_COT].map((k): [string, unknown] => [`dòng thiếu ${k}`, { dong: [boKhoa(dong(), k)] }]),
    ...([0, -1, 1.5, '2', 1_048_577, Number.NaN, Number.POSITIVE_INFINITY, 2n, null, undefined, [2], { valueOf: () => 2 }] as unknown[]).map(
      (v): [string, unknown] => [`soDong = ${typeof v === 'bigint' ? `${v}n` : JSON.stringify(v) ?? String(v)}`, { dong: [dong({ soDong: v })] }],
    ),
    ...CAC_COT.flatMap((k): [string, unknown][] => [
      [`${k} là số`, { dong: [dong({ [k]: 5 })] }],
      [`${k} là undefined`, { dong: [dong({ [k]: undefined })] }],
      [`${k} là mảng`, { dong: [dong({ [k]: ['a'] })] }],
      [`${k} là đối tượng có toString`, { dong: [dong({ [k]: { toString: () => 'a' } })] }],
      [`${k} dài 3.001 ký tự`, { dong: [dong({ [k]: 'x'.repeat(3001) })] }],
    ]),
    ['ô là true', { dong: [dong({ capTaiKhoan: true })] }],
    ['ô là đối tượng String', { dong: [dong({ tenDonVi: new String('Xã Mẫu 01') })] }],
    ['dòng đúng đứng sau dòng sai', { dong: [dong({ tenDonVi: 5 }), dong()] }],
    ['dòng sai đứng cuối 2.000 dòng đúng', { dong: [...Array.from({ length: 1999 }, (_, i) => dong({ soDong: i + 2 })), dong({ soDong: 0 })] }],
    // lỗi
    ...[
      'UNAUTHENTICATED',
      'INVALID_CREDENTIALS',
      'ACCOUNT_TEMP_LOCKED',
      'ACCOUNT_DISABLED',
      'PASSWORD_CHANGE_REQUIRED',
      'FORBIDDEN',
      'CSRF_INVALID',
      'NOT_FOUND',
      'CONFLICT',
      'INVALID_STATE',
      'GONE',
      'RATE_LIMITED',
      'INTERNAL_ERROR',
      'VALIDATION_ERROR',
      'file_invalid',
      'FILE_INVALID ',
      '',
    ].map((ma): [string, unknown] => [`mã lỗi "${ma}"`, { loi: { code: ma, cau: 'Câu.' } }]),
    ['mã lỗi là số 400', { loi: { code: 400, cau: 'Câu.' } }],
    ['mã lỗi là mảng', { loi: { code: ['FILE_INVALID'], cau: 'Câu.' } }],
    ['mã lỗi là đối tượng String', { loi: { code: new String('FILE_INVALID'), cau: 'Câu.' } }],
    ['câu rỗng', { loi: { code: 'FILE_INVALID', cau: '' } }],
    ['câu 501 ký tự', { loi: { code: 'FILE_INVALID', cau: 'x'.repeat(501) } }],
    ['câu là số', { loi: { code: 'FILE_INVALID', cau: 5 } }],
    ['câu là mảng', { loi: { code: 'FILE_INVALID', cau: ['Câu.'] } }],
    ['câu là đối tượng String', { loi: { code: 'FILE_INVALID', cau: new String('Câu.') } }],
    ['lỗi thiếu câu', { loi: { code: 'FILE_INVALID' } }],
    ['lỗi thiếu mã', { loi: { cau: 'Câu.' } }],
    ['lỗi thừa httpStatus', { loi: { code: 'FILE_INVALID', cau: 'Câu.', httpStatus: 200 } }],
    ['lỗi thừa details', { loi: { code: 'FILE_INVALID', cau: 'Câu.', details: {} } }],
    ['lỗi có khóa riêng __proto__', { loi: coKhoaProto({ code: 'FILE_INVALID', cau: 'Câu.' }) }],
    ['lỗi mà mã và câu chỉ có ở nguyên mẫu', { loi: Object.create({ code: 'FILE_INVALID', cau: 'Câu.' }) }],
    ['lỗi là mảng', { loi: ['FILE_INVALID', 'Câu.'] }],
    ['lỗi là chuỗi', { loi: 'FILE_INVALID' }],
    ['lỗi là null', { loi: null }],
    ['lỗi là đối tượng AppError', { loi: new AppError('FILE_INVALID', 'Câu.') }],
  ];

  it.each(SAI)('%s → null', (_ten, x) => {
    expect(kiemThongDiep(x)).toBeNull();
  });

  it('không thêm gì vào nguyên mẫu chung khi gặp khóa __proto__ hay constructor', () => {
    kiemThongDiep(coKhoaProto({ dong: [dong()] }));
    kiemThongDiep(JSON.parse('{"constructor":{"prototype":{"daBiSua":true}},"dong":[]}'));
    expect(({} as Record<string, unknown>).dong).toBeUndefined();
    expect(({} as Record<string, unknown>).daBiSua).toBeUndefined();
  });
});

describe('Luồng phụ thật và hàm kiểm khớp nhau: câu báo nghiệp vụ không bị đổi thành câu "Không đọc được tệp này…"', () => {
  const doc = async (tep: Buffer): Promise<{ dong?: Awaited<ReturnType<typeof docDanhSachDonVi>>; loi?: AppError }> => {
    try {
      return { dong: await docDanhSachDonVi(tep) };
    } catch (e) {
      expect(e, 'lỗi của tệp phải là lỗi nghiệp vụ có mã, không phải lỗi lạ').toBeInstanceOf(AppError);
      return { loi: e as AppError };
    }
  };
  const mauDong = ['Xã Mẫu hợp lệ', XA_PHUONG, null, null, null, 'Không'];

  it('mã chạy trong luồng phụ chỉ tạo lỗi FILE_INVALID (mã mà hàm kiểm cho qua)', () => {
    for (const tep of ['src/services/doc-tep-xlsx-luong.ts', 'src/services/doc-tep-xlsx-quet.ts']) {
      const ma = readFileSync(path.join(GOC, tep), 'utf8');
      const nhap = [...ma.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+'@\/core\/errors'/g)].flatMap((m) => m[1]!.split(',').map((s) => s.trim()));
      expect(nhap.length, `${tep} phải nhập hàm tạo lỗi từ @/core/errors`).toBeGreaterThan(0);
      for (const ten of nhap) expect(['AppError', 'ErrorCode', 'fileInvalid', 'payloadTooLarge'], `${tep} nhập ${ten}`).toContain(ten);
      expect(ma, `${tep} không được tự tạo AppError với mã tùy ý`).not.toMatch(/new\s+AppError\s*\(/);
    }
  });

  it('ô 1.000 ký tự mà chuẩn hóa NFC làm dài gấp ba (3.000 ký tự): tệp vẫn đọc được, dòng được trả về', async () => {
    // U+FB2C tách thành ba ký tự khi chuẩn hóa NFC; U+1D160 (hai đơn vị mã) thành sáu.
    for (const chu of ['\uFB2C'.repeat(1000), '\uFB2C'.repeat(2500), '\u{1D160}'.repeat(500)]) {
      const k = await doc(taoXlsxTho(xmlTrangTinh([TIEU_DE_SAU_COT, [chu, XA_PHUONG, null, null, null, 'Không']])));
      expect(k.loi?.message).toBeUndefined();
      expect(k.dong?.length).toBe(1);
      expect(k.dong![0]!.tenDonVi!.length).toBe(3000);
    }
  });

  it('cả sáu cột của 300 dòng đều là ô nở gấp ba: vẫn đọc được', async () => {
    const o = '\uFB2C'.repeat(1000);
    const k = await doc(taoXlsxTho(xmlTrangTinh([TIEU_DE_SAU_COT, ...Array.from({ length: 300 }, () => [o, o, o, o, o, o])])));
    expect(k.dong?.length).toBe(300);
  });

  it('đúng 2.000 dòng: đọc được; 2.001 dòng: câu "Tệp có hơn 2.000 dòng dữ liệu. Chia thành nhiều tệp."', async () => {
    const tao = (n: number): Buffer =>
      taoXlsxTho(xmlTrangTinh([TIEU_DE_SAU_COT, ...Array.from({ length: n }, (_, i) => [`Xã Mẫu ${i + 1}`, XA_PHUONG, null, null, null, 'Không'])]));
    expect((await doc(tao(2000))).dong?.length).toBe(2000);
    const k = await doc(tao(2001));
    expect([k.loi?.code, k.loi?.message]).toEqual(['FILE_INVALID', 'Tệp có hơn 2.000 dòng dữ liệu. Chia thành nhiều tệp.']);
  });

  it('các câu báo nghiệp vụ khác giữ nguyên: thiếu cột, không có dòng dữ liệu, lặp một cột', async () => {
    const thieu = await doc(taoXlsxTho(xmlTrangTinh([['Cột A', 'Cột B'], ['x', 'y']])));
    expect(thieu.loi?.message).toBe(
      'Dòng đầu của trang tính thiếu cột: "Tên đơn vị", "Loại đơn vị", "Tên đăng nhập", "Mục việc riêng", "Biểu số riêng", "Cấp tài khoản". Tên cột phải ghi đúng như mẫu.',
    );
    const rong = await doc(taoXlsxTho(xmlTrangTinh([TIEU_DE_SAU_COT])));
    expect(rong.loi?.message).toBe('Tệp không có dòng dữ liệu nào dưới dòng tiêu đề.');
    const lap = await doc(taoXlsxTho(xmlTrangTinh([[...TIEU_DE_SAU_COT, 'Tên đăng nhập'], mauDong])));
    expect(lap.loi?.message).toBe('Có nhiều hơn một cột tên "Tên đăng nhập". Chỉ để lại một cột.');
  });

  it('tiêu đề lặp tới 26 lần một cột: vẫn ra câu "Có nhiều hơn một cột tên…"', async () => {
    const k = await doc(taoXlsxTho(xmlTrangTinh([[...TIEU_DE_SAU_COT, ...Array.from({ length: 26 }, () => 'Tên đăng nhập')], mauDong])));
    expect(k.loi?.code).toBe('FILE_INVALID');
    expect(k.loi?.message.startsWith('Có nhiều hơn một cột tên "Tên đăng nhập"')).toBe(true);
    expect(k.loi?.message.endsWith('. Chỉ để lại một cột.')).toBe(true);
  });

  // Phát hiện D3-04 của AUDIT.md (mức Thấp): từ 27 cột lặp trở lên, câu báo của luồng phụ dài quá 500 ký tự nên bị
  // hàm kiểm bỏ, người dùng nhận câu "Không đọc được tệp này…" thay cho câu chỉ đúng nguyên nhân. Test này KHÔNG khẳng
  // định câu nào là đúng ở trường hợp ấy; nó chỉ giữ điều kiến trúc bảo đảm cho mọi tệp: 400 FILE_INVALID, câu tiếng
  // Việt ngắn, không lỗi 500, không lộ chữ của thư viện.
  it.each([27, 30, 250])('tiêu đề lặp %i lần một cột: 400 FILE_INVALID với một câu báo của hệ thống, không lỗi 500', async (n) => {
    const k = await doc(taoXlsxTho(xmlTrangTinh([[...TIEU_DE_SAU_COT, ...Array.from({ length: n }, () => 'Tên đăng nhập')], mauDong])));
    expect([k.loi?.code, k.loi?.httpStatus]).toEqual(['FILE_INVALID', 400]);
    const cau = k.loi!.message;
    expect(cau.length).toBeLessThanOrEqual(500);
    expect(cau === CAU_KHONG_DOC_DUOC || cau.startsWith('Có nhiều hơn một cột tên "Tên đăng nhập"')).toBe(true);
  });
});
