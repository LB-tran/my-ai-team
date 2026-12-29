// Lượt kiểm 3 bổ sung, INFO-21: luồng chính không được tin thông điệp của luồng phụ (ARCHITECTURE.md mục 6.5).
//
// Ở đây luồng phụ THẬT được thay bằng một LUỒNG GIẢ chạy mã của test, để gửi về những thông điệp mà mã thật không
// bao giờ gửi (như khi thư viện đọc Excel bị một tệp điều khiển). Cách thay: khi chạy từ mã nguồn, luồng chính gói
// mã luồng phụ bằng esbuild rồi mở Worker với đoạn mã ấy; test giả mô-đun `esbuild` để đoạn mã trả về là mã luồng giả.
// Mọi thứ còn lại là thật: hàm docDanhSachDonVi, Worker của Node, việc chép thông điệp giữa hai luồng.
//
// "Tệp" đưa vào chỉ là chữ ký ZIP + 18 byte + một lệnh JSON cho luồng giả; không có tên thật nào.
// Nếu việc giả không còn tác dụng (mã luồng chính đổi cách nạp luồng phụ), hai test đầu sẽ hỏng và báo rõ.
import { describe, expect, it, vi } from 'vitest';

vi.mock('esbuild', () => ({
  build: async () => ({ outputFiles: [{ text: MA_LUONG_GIA }] }),
}));

import { AppError } from '@/core/errors';
import { docDanhSachDonVi } from '@/services/doc-tep-xlsx';

const CAU_KHONG_DOC_DUOC = 'Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại.';
const TEN_TU_LUONG_GIA = 'Xã Mẫu từ luồng giả';

// Mã chạy trong luồng giả (CommonJS, không qua TypeScript). Lệnh nằm sau 22 byte đầu của "tệp".
const MA_LUONG_GIA = String.raw`
const { parentPort, workerData, MessageChannel } = require('node:worker_threads');
const lenh = JSON.parse(Buffer.from(workerData).subarray(22).toString('utf8'));
const gui = (m, chuyen) => parentPort.postMessage(m, chuyen);
const dong = (them) => Object.assign({ soDong: 2, tenDonVi: ${JSON.stringify(TEN_TU_LUONG_GIA)}, loaiDonVi: 'Xã, phường', tenDangNhap: null, mucViecRieng: null, bieuSoRieng: null, capTaiKhoan: 'Không' }, them);
const boKhoa = (o, k) => { const c = { ...o }; delete c[k]; return c; };
const loi = (code, cau) => ({ loi: { code, cau } });
const CAC = {
  // ---- đúng dạng ----
  'hop-le': () => gui({ dong: [dong()] }),
  'loi-hop-le': () => gui(loi('FILE_INVALID', 'Câu báo của luồng giả.')),
  'loi-qua-lon-hop-le': () => gui(loi('PAYLOAD_TOO_LARGE', 'Câu báo quá lớn của luồng giả.')),
  // ---- mã lỗi ----
  'ma': () => gui(loi(lenh.ma, 'Phiên làm việc đã hết.')),
  // ---- câu báo ----
  'cau-rong': () => gui(loi('FILE_INVALID', '')),
  'cau-so': () => gui(loi('FILE_INVALID', 12345)),
  'cau-doi-tuong': () => gui(loi('FILE_INVALID', { toString: 1, x: 'y' })),
  'cau-mang': () => gui(loi('FILE_INVALID', ['a', 'b'])),
  'cau-null': () => gui(loi('FILE_INVALID', null)),
  'cau-dai': () => gui(loi('FILE_INVALID', 'x'.repeat(lenh.dai))),
  // ---- thừa, thiếu trường ----
  'loi-thua-truong': () => gui({ loi: { code: 'FILE_INVALID', cau: 'Câu.', httpStatus: 200, details: { a: 1 } } }),
  'loi-thieu-cau': () => gui({ loi: { code: 'FILE_INVALID' } }),
  'loi-la-mang': () => gui({ loi: ['FILE_INVALID', 'Câu.'] }),
  'loi-la-chuoi': () => gui({ loi: 'FILE_INVALID' }),
  'ca-dong-ca-loi': () => gui({ dong: [dong()], loi: { code: 'FILE_INVALID', cau: 'Câu.' } }),
  'goc-thua-truong': () => gui({ dong: [dong()], them: 1 }),
  'goc-rong': () => gui({}),
  'dong-thua-truong': () => gui({ dong: [dong({ matKhau: 'x' })] }),
  'dong-thieu-truong': () => gui({ dong: [boKhoa(dong(), lenh.khoa)] }),
  // ---- kiểu sai trong dòng ----
  'cot-sai-kieu': () => gui({ dong: [dong({ [lenh.khoa]: ({ so: 5, dung: true, mang: ['a'], doiTuong: { a: 1 }, khongXacDinh: undefined, ngay: new Date(0), soLon: 10n })[lenh.kieuGiaTri] })] }),
  'so-dong': () => gui({ dong: [dong({ soDong: ({ khong: 0, am: -1, le: 1.5, chuoi: '2', quaLon: 1048577, nan: NaN, voCuc: Infinity, soLon: 2n, null: null })[lenh.gia] })] }),
  'chuoi-dai': () => gui({ dong: [dong({ tenDonVi: 'x'.repeat(lenh.dai) })] }),
  'nhieu-dong': () => gui({ dong: Array.from({ length: lenh.so }, (_, i) => dong({ soDong: i + 2 })) }),
  // ---- mảng lạ ----
  'mang-thua': () => gui({ dong: new Array(3) }),
  'mang-thua-giua': () => { const m = [dong(), dong()]; delete m[0]; gui({ dong: m }); },
  'mang-gia': () => gui({ dong: { 0: dong(), length: 1 } }),
  'dong-la-chuoi': () => gui({ dong: 'abc' }),
  'dong-la-mang-long': () => gui({ dong: [[dong()]] }),
  'phan-tu-null': () => gui({ dong: [null] }),
  // ---- __proto__, constructor ----
  'proto-goc': () => gui(JSON.parse('{"__proto__":{"dong":[]},"dong":[]}')),
  'proto-chi-co': () => gui(JSON.parse('{"__proto__":{"dong":[]}}')),
  'proto-trong-dong': () => gui({ dong: [Object.assign(JSON.parse('{"__proto__":{"x":1}}'), dong())] }),
  'proto-trong-loi': () => gui({ loi: Object.assign(JSON.parse('{"__proto__":{"code":"UNAUTHENTICATED"}}'), { code: 'FILE_INVALID', cau: 'Câu.' }) }),
  'constructor-goc': () => gui({ dong: [dong()], constructor: { name: 'x' } }),
  'constructor-trong-dong': () => gui({ dong: [dong({ constructor: 'x' })] }),
  'ke-thua': () => gui(Object.create({ dong: [dong()] })),
  // ---- getter: bị tính ngay lúc gửi, sang luồng chính chỉ còn là giá trị ----
  'getter-sai': () => gui({ get dong() { return [dong({ tenDonVi: 7 })]; } }),
  'getter-dung': () => gui({ get dong() { return [dong()]; } }),
  // ---- không phải đối tượng thường ----
  'kieu-goc': () => gui(({ null: null, khongXacDinh: undefined, so: 5, chuoi: 'dong', dung: true, mang: [{ dong: [dong()] }], map: new Map([['dong', [dong()]]]), set: new Set(['dong']), ngay: new Date(0), bieuThuc: /dong/, byte: new Uint8Array([1, 2, 3]), vungNho: new ArrayBuffer(8), soLon: 5n, loiJs: new Error('dong') })[lenh.kieuGoc]),
  // ---- thứ kèm theo ----
  'kem-cong': () => { const k = new MessageChannel(); gui({ dong: [dong()], cong: k.port1 }, [k.port1]); },
  'kem-vung-nho-chung': () => gui({ dong: [dong()], v: new SharedArrayBuffer(8) }),
  // ---- thứ tự và cách kết thúc ----
  'sai-roi-dung': () => { gui(loi('UNAUTHENTICATED', 'Phiên làm việc đã hết.')); gui({ dong: [dong()] }); },
  'nem-loi': () => { throw new Error('lỗi lạ trong luồng giả'); },
  'nem-chuoi': () => { throw 'chuỗi bị ném'; },
  'thoat': () => process.exit(lenh.maThoat),
  'tu-choi-ngam': () => { Promise.reject(new Error('lời hứa bị từ chối')); },
  'nem-thieu-mo-dun': () => { throw Object.assign(new Error('Cannot find module nao-do'), { code: lenh.ma }); },
};
CAC[lenh.kieu]();
`;

/** "Tệp" cho luồng giả: qua được các kiểm sơ bộ của luồng chính (chữ ký ZIP, từ 22 byte). */
const tepLenh = (lenh: Record<string, unknown>): Buffer =>
  Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(18), Buffer.from(JSON.stringify(lenh), 'utf8')]);

type KetQua = { dong: Awaited<ReturnType<typeof docDanhSachDonVi>> } | { loi: unknown };
const chay = async (lenh: Record<string, unknown>): Promise<KetQua> => {
  try {
    return { dong: await docDanhSachDonVi(tepLenh(lenh)) };
  } catch (e) {
    return { loi: e };
  }
};

/** Thông điệp sai dạng phải thành đúng một kết quả: 400 FILE_INVALID với câu "Không đọc được tệp này…". */
const mongBiTuChoi = async (lenh: Record<string, unknown>): Promise<void> => {
  const k = await chay(lenh);
  expect('loi' in k, `thông điệp sai dạng lại được nhận: ${JSON.stringify(lenh)}`).toBe(true);
  const e = (k as { loi: unknown }).loi;
  expect(e).toBeInstanceOf(AppError);
  expect({ code: (e as AppError).code, http: (e as AppError).httpStatus, cau: (e as AppError).message }).toEqual({
    code: 'FILE_INVALID',
    http: 400,
    cau: CAU_KHONG_DOC_DUOC,
  });
};

describe('Luồng giả: phép thử có nghĩa (thông điệp đúng dạng đi qua nguyên vẹn)', () => {
  it('danh sách đúng dạng do luồng giả gửi được trả về nguyên vẹn (chứng tỏ luồng giả đang chạy thay luồng thật)', async () => {
    const k = await chay({ kieu: 'hop-le' });
    expect(k).toEqual({
      dong: [{ soDong: 2, tenDonVi: TEN_TU_LUONG_GIA, loaiDonVi: 'Xã, phường', tenDangNhap: null, mucViecRieng: null, bieuSoRieng: null, capTaiKhoan: 'Không' }],
    });
  });

  it('lỗi đúng dạng (FILE_INVALID, PAYLOAD_TOO_LARGE) giữ nguyên mã và câu', async () => {
    const a = (await chay({ kieu: 'loi-hop-le' })) as { loi: AppError };
    expect(a.loi).toBeInstanceOf(AppError);
    expect([a.loi.code, a.loi.httpStatus, a.loi.message]).toEqual(['FILE_INVALID', 400, 'Câu báo của luồng giả.']);
    const b = (await chay({ kieu: 'loi-qua-lon-hop-le' })) as { loi: AppError };
    expect([b.loi.code, b.loi.httpStatus, b.loi.message]).toEqual(['PAYLOAD_TOO_LARGE', 413, 'Câu báo quá lớn của luồng giả.']);
  });

  it('câu báo đúng 500 ký tự và ô đúng 3.000 ký tự, 2.000 dòng: vẫn được nhận (đúng biên)', async () => {
    const a = (await chay({ kieu: 'cau-dai', dai: 500 })) as { loi: AppError };
    expect([a.loi.code, a.loi.message.length]).toEqual(['FILE_INVALID', 500]);
    const b = (await chay({ kieu: 'chuoi-dai', dai: 3000 })) as { dong: { tenDonVi: string }[] };
    expect(b.dong[0]!.tenDonVi.length).toBe(3000);
    const c = (await chay({ kieu: 'nhieu-dong', so: 2000 })) as { dong: unknown[] };
    expect(c.dong.length).toBe(2000);
  });
});

describe('Luồng giả gửi mã lỗi không được phép: không bao giờ thành mã ấy ở luồng chính', () => {
  it.each([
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
    'MA_KHONG_CO',
    'file_invalid',
    '',
    401,
    null,
    ['FILE_INVALID'],
    { toString: 'FILE_INVALID' },
  ])('mã %j → 400 FILE_INVALID, câu "Không đọc được tệp này…"', async (ma) => {
    await mongBiTuChoi({ kieu: 'ma', ma });
  });
});

describe('Luồng giả gửi thông điệp sai dạng: mọi kiểu đều thành 400 FILE_INVALID đúng một câu', () => {
  it.each([
    ['câu rỗng', { kieu: 'cau-rong' }],
    ['câu là số', { kieu: 'cau-so' }],
    ['câu là đối tượng', { kieu: 'cau-doi-tuong' }],
    ['câu là mảng', { kieu: 'cau-mang' }],
    ['câu là null', { kieu: 'cau-null' }],
    ['câu 501 ký tự', { kieu: 'cau-dai', dai: 501 }],
    ['câu 5 triệu ký tự', { kieu: 'cau-dai', dai: 5_000_000 }],
    ['lỗi thừa trường (httpStatus, details)', { kieu: 'loi-thua-truong' }],
    ['lỗi thiếu câu', { kieu: 'loi-thieu-cau' }],
    ['lỗi là mảng', { kieu: 'loi-la-mang' }],
    ['lỗi là chuỗi', { kieu: 'loi-la-chuoi' }],
    ['vừa có danh sách vừa có lỗi', { kieu: 'ca-dong-ca-loi' }],
    ['gốc thừa trường', { kieu: 'goc-thua-truong' }],
    ['gốc rỗng', { kieu: 'goc-rong' }],
    ['dòng thừa trường', { kieu: 'dong-thua-truong' }],
    ['dòng thiếu soDong', { kieu: 'dong-thieu-truong', khoa: 'soDong' }],
    ['dòng thiếu tenDonVi', { kieu: 'dong-thieu-truong', khoa: 'tenDonVi' }],
    ['dòng thiếu capTaiKhoan', { kieu: 'dong-thieu-truong', khoa: 'capTaiKhoan' }],
    ['ô là số', { kieu: 'cot-sai-kieu', khoa: 'tenDonVi', kieuGiaTri: 'so' }],
    ['ô là true', { kieu: 'cot-sai-kieu', khoa: 'capTaiKhoan', kieuGiaTri: 'dung' }],
    ['ô là mảng', { kieu: 'cot-sai-kieu', khoa: 'tenDangNhap', kieuGiaTri: 'mang' }],
    ['ô là đối tượng', { kieu: 'cot-sai-kieu', khoa: 'loaiDonVi', kieuGiaTri: 'doiTuong' }],
    ['ô là undefined', { kieu: 'cot-sai-kieu', khoa: 'mucViecRieng', kieuGiaTri: 'khongXacDinh' }],
    ['ô là ngày', { kieu: 'cot-sai-kieu', khoa: 'bieuSoRieng', kieuGiaTri: 'ngay' }],
    ['ô là số lớn (BigInt)', { kieu: 'cot-sai-kieu', khoa: 'tenDonVi', kieuGiaTri: 'soLon' }],
    ['soDong = 0', { kieu: 'so-dong', gia: 'khong' }],
    ['soDong âm', { kieu: 'so-dong', gia: 'am' }],
    ['soDong lẻ', { kieu: 'so-dong', gia: 'le' }],
    ['soDong là chuỗi', { kieu: 'so-dong', gia: 'chuoi' }],
    ['soDong quá số dòng của Excel', { kieu: 'so-dong', gia: 'quaLon' }],
    ['soDong NaN', { kieu: 'so-dong', gia: 'nan' }],
    ['soDong vô cực', { kieu: 'so-dong', gia: 'voCuc' }],
    ['soDong BigInt', { kieu: 'so-dong', gia: 'soLon' }],
    ['soDong null', { kieu: 'so-dong', gia: 'null' }],
    ['ô 3.001 ký tự', { kieu: 'chuoi-dai', dai: 3001 }],
    ['ô 2 triệu ký tự', { kieu: 'chuoi-dai', dai: 2_000_000 }],
    ['2.001 dòng', { kieu: 'nhieu-dong', so: 2001 }],
    ['50.000 dòng', { kieu: 'nhieu-dong', so: 50_000 }],
    ['mảng thưa toàn chỗ trống', { kieu: 'mang-thua' }],
    ['mảng thưa có chỗ trống ở đầu', { kieu: 'mang-thua-giua' }],
    ['đối tượng giả làm mảng', { kieu: 'mang-gia' }],
    ['danh sách là chuỗi', { kieu: 'dong-la-chuoi' }],
    ['danh sách lồng mảng', { kieu: 'dong-la-mang-long' }],
    ['phần tử null', { kieu: 'phan-tu-null' }],
    ['khóa __proto__ ở gốc, cạnh danh sách', { kieu: 'proto-goc' }],
    ['chỉ có khóa __proto__ mang danh sách', { kieu: 'proto-chi-co' }],
    ['khóa __proto__ trong dòng', { kieu: 'proto-trong-dong' }],
    ['khóa __proto__ trong lỗi', { kieu: 'proto-trong-loi' }],
    ['khóa constructor ở gốc', { kieu: 'constructor-goc' }],
    ['khóa constructor trong dòng', { kieu: 'constructor-trong-dong' }],
    ['danh sách chỉ có ở đối tượng cha (kế thừa)', { kieu: 'ke-thua' }],
    ['getter trả dòng sai kiểu', { kieu: 'getter-sai' }],
    ['gốc là null', { kieu: 'kieu-goc', kieuGoc: 'null' }],
    ['gốc là undefined', { kieu: 'kieu-goc', kieuGoc: 'khongXacDinh' }],
    ['gốc là số', { kieu: 'kieu-goc', kieuGoc: 'so' }],
    ['gốc là chuỗi', { kieu: 'kieu-goc', kieuGoc: 'chuoi' }],
    ['gốc là true', { kieu: 'kieu-goc', kieuGoc: 'dung' }],
    ['gốc là mảng', { kieu: 'kieu-goc', kieuGoc: 'mang' }],
    ['gốc là Map', { kieu: 'kieu-goc', kieuGoc: 'map' }],
    ['gốc là Set', { kieu: 'kieu-goc', kieuGoc: 'set' }],
    ['gốc là ngày', { kieu: 'kieu-goc', kieuGoc: 'ngay' }],
    ['gốc là biểu thức chính quy', { kieu: 'kieu-goc', kieuGoc: 'bieuThuc' }],
    ['gốc là mảng byte', { kieu: 'kieu-goc', kieuGoc: 'byte' }],
    ['gốc là vùng nhớ', { kieu: 'kieu-goc', kieuGoc: 'vungNho' }],
    ['gốc là BigInt', { kieu: 'kieu-goc', kieuGoc: 'soLon' }],
    ['gốc là đối tượng Error', { kieu: 'kieu-goc', kieuGoc: 'loiJs' }],
    ['kèm một cổng nhắn tin', { kieu: 'kem-cong' }],
    ['kèm vùng nhớ dùng chung', { kieu: 'kem-vung-nho-chung' }],
    ['gửi thông điệp sai rồi gửi tiếp thông điệp đúng (chỉ thông điệp đầu được xét)', { kieu: 'sai-roi-dung' }],
    ['ném lỗi thường', { kieu: 'nem-loi' }],
    ['ném một chuỗi', { kieu: 'nem-chuoi' }],
    ['tự thoát mã 0, không gửi gì', { kieu: 'thoat', maThoat: 0 }],
    ['tự thoát mã 1, không gửi gì', { kieu: 'thoat', maThoat: 1 }],
    ['lời hứa bị từ chối không ai bắt', { kieu: 'tu-choi-ngam' }],
  ])('%s', async (_ten, lenh) => {
    await mongBiTuChoi(lenh);
  });

  it('getter trả dòng đúng: sang luồng chính chỉ còn là giá trị thường, được nhận như danh sách thường', async () => {
    const k = (await chay({ kieu: 'getter-dung' })) as { dong: { tenDonVi: string }[] };
    expect(k.dong.map((d) => d.tenDonVi)).toEqual([TEN_TU_LUONG_GIA]);
  });
});

describe('Luồng giả ném lỗi mang mã "thiếu mô-đun" (đường mã giữ lại cho bản cài thiếu tệp)', () => {
  // Quyết định của mã: lỗi nạp mô-đun của luồng phụ là lỗi của bản cài, không đổ cho tệp của người dùng, nên không thành
  // FILE_INVALID mà đi tiếp như lỗi lạ (bộ xử lý lỗi chung trả 500 INTERNAL_ERROR với câu chung). Điều test này giữ:
  // dù thế nào, mã lỗi và câu báo tới người dùng KHÔNG do luồng phụ chọn, và cờ "đang đọc" được nhả.
  it.each(['MODULE_NOT_FOUND', 'ERR_MODULE_NOT_FOUND'])('mã %s: không thành lỗi nghiệp vụ mang chữ của luồng phụ; lượt đọc sau vẫn chạy', async (ma) => {
    const k = await chay({ kieu: 'nem-thieu-mo-dun', ma });
    expect('loi' in k).toBe(true);
    const e = (k as { loi: unknown }).loi;
    if (e instanceof AppError) {
      expect([e.code, e.message]).toEqual(['FILE_INVALID', CAU_KHONG_DOC_DUOC]);
    } else {
      // Lỗi lạ: bộ xử lý lỗi chung không đưa chữ của nó ra ngoài (đã có test ở header.test.ts và phan-quyen.test.ts).
      expect(e).toBeInstanceOf(Error);
    }
    const sau = await chay({ kieu: 'hop-le' });
    expect('dong' in sau, 'cờ đang đọc bị kẹt sau lỗi thiếu mô-đun').toBe(true);
  });
});

describe('Luồng giả: không kẹt cờ, không rò luồng', () => {
  it('30 thông điệp sai liên tiếp rồi một thông điệp đúng: lượt cuối vẫn được nhận', async () => {
    const kieu = ['goc-rong', 'nem-loi', 'mang-thua', 'proto-goc', 'loi-thua-truong', 'sai-roi-dung'];
    for (let i = 0; i < 30; i++) await mongBiTuChoi({ kieu: kieu[i % kieu.length]!, maThoat: 0 });
    const k = (await chay({ kieu: 'hop-le' })) as { dong: unknown[] };
    expect(k.dong.length).toBe(1);
  });

  it('hai lượt đọc cùng lúc: lượt sau bị từ chối 429, lượt trước vẫn ra kết quả', async () => {
    const truoc = chay({ kieu: 'hop-le' });
    const sau = (await chay({ kieu: 'hop-le' })) as { loi: AppError };
    expect([sau.loi.code, sau.loi.httpStatus]).toEqual(['RATE_LIMITED', 429]);
    expect('dong' in (await truoc)).toBe(true);
  });
});
