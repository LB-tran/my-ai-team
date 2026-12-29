// Đợt 2: số và ngày do người dùng gõ (ARCHITECTURE.md mục 17.3.11, 17.11 điểm 13; đặc tả mục 5, 14).
// Hàm thuần dùng chung cho máy chủ và trình duyệt. Quy tắc gốc: KHÔNG đoán; ô trống là "chưa có số liệu", khác số 0.
import { afterEach, describe, expect, it } from 'vitest';
import { CAU_NGAY_SAI, congNgay, docNgay, hienNgay, homNay, laNgay, ngayCua, ngayHaiChuSoTrongChu } from '@/core/ngay';
import {
  CAU_KHONG_THAP_PHAN,
  CAU_SO_AM,
  CAU_SO_DEM_SAI,
  CAU_SO_SAI,
  CAU_THAP_PHAN_DAI,
  DON_TON_TOI_DA,
  TIEN_NGHIN_TOI_DA,
  docSoDem,
  docTienTrieu,
  hienSo,
  hienTienTrieu,
  laDonTon,
  laTienNghin,
} from '@/core/so';
import { datDongHo } from '@/core/thoi-gian';

afterEach(() => datDongHo(null));

const duoc = (giaTri: number | null) => ({ ok: true, giaTri });
const sai = (thongBao: string) => ({ ok: false, thongBao });

describe('Các câu báo (mục 17.3.11)', () => {
  it('đúng nguyên văn', () => {
    expect(CAU_SO_SAI).toBe('Số chưa đúng dạng. Ví dụ đúng: 1.234,5');
    // Từ đợt 3 (mục 17.3.11, 18.15 điểm 13): ô đếm có câu riêng, ví dụ không có phần lẻ.
    expect(CAU_SO_DEM_SAI).toBe('Số chưa đúng dạng. Ví dụ đúng: 1.234');
    expect(CAU_SO_AM).toBe('Không nhận số âm.');
    expect(CAU_KHONG_THAP_PHAN).toBe('Ô này chỉ nhận số nguyên, không có phần thập phân.');
    expect(CAU_THAP_PHAN_DAI).toBe('Chỉ ghi tối đa 3 chữ số sau dấu phẩy.');
    expect(CAU_NGAY_SAI).toBe('Ngày chưa đúng. Ghi theo dạng dd/mm/yyyy, ví dụ 30/06/2026.');
    expect([TIEN_NGHIN_TOI_DA, DON_TON_TOI_DA]).toEqual([999_999_999_999, 9_999_999]);
    expect(Number.isSafeInteger(TIEN_NGHIN_TOI_DA * 1000)).toBe(true);
  });
});

describe('docTienTrieu(): ô tiền gõ theo triệu đồng → số nguyên nghìn đồng', () => {
  it('ô trống hoặc chỉ có khoảng trắng → null ("chưa có số liệu"), KHÔNG phải 0', () => {
    for (const chu of ['', ' ', '   ', '\t', '\n', ' \u00a0 ']) {
      const r = docTienTrieu(chu);
      expect(r, JSON.stringify(chu)).toEqual(duoc(null));
    }
    expect(docTienTrieu('0')).toEqual(duoc(0));
    expect(docTienTrieu('0,0')).toEqual(duoc(0));
    expect(docTienTrieu('0')).not.toEqual(docTienTrieu(''));
  });

  it('"1.234,5" đúng; "1234,5" đúng; dấu chấm chỉ là dấu ngăn nghìn, phải đúng nhóm ba chữ số', () => {
    const DUNG: [string, number][] = [
      ['1.234,5', 1_234_500],
      ['1234,5', 1_234_500],
      ['1.234', 1_234_000],
      ['1234', 1_234_000],
      ['0,5', 500],
      ['0,05', 50],
      ['0,001', 1],
      ['0,999', 999],
      ['12', 12_000],
      ['12,340', 12_340],
      ['1.000.000', 1_000_000_000],
      ['999.999.999,999', 999_999_999_999],
      ['999999999,999', 999_999_999_999],
      [' 15,5 ', 15_500],
      ['007', 7_000],
      ['100', 100_000],
      ['1.000', 1_000_000],
    ];
    for (const [chu, nghin] of DUNG) expect(docTienTrieu(chu), chu).toEqual(duoc(nghin));
  });

  it('"1,234.5" và mọi dạng kiểu Anh, Mỹ hoặc lẫn lộn → "Số chưa đúng dạng. Ví dụ đúng: 1.234,5" (không đoán)', () => {
    const SAI = [
      '1,234.5',
      '1234.5',
      '12.5',
      '1.5',
      '1.23',
      '1.2345',
      '12.34.567',
      '1..234',
      '.5',
      ',5',
      '5,',
      '1,2,3',
      '1.234,5,6',
      '1.234.',
      '1 234',
      '1\u00a0234',
      "1'234",
      '1_234',
      '12a',
      'a12',
      '1e3',
      '1E3',
      '0x10',
      '+5',
      '5 triệu',
      '5tr',
      '1.234,5 đ',
      '１２３',
      '٣',
      'NaN',
      'Infinity',
      '--5',
      '5-',
      '1.0000',
      '0.5',
      '1,234,567',
      '=1+1',
      '@SUM(1)',
      '<b>1</b>',
    ];
    for (const chu of SAI) expect(docTienTrieu(chu), chu).toEqual(sai(CAU_SO_SAI));
  });

  it('số âm → "Không nhận số âm." (cả dấu trừ thường và dấu trừ toán học)', () => {
    for (const chu of ['-1', '-0', '- 5', '-1.234,5', '\u22125', '-0,5']) expect(docTienTrieu(chu), chu).toEqual(sai(CAU_SO_AM));
  });

  it('quá 3 chữ số sau dấu phẩy → từ chối, không làm tròn', () => {
    for (const chu of ['1,2345', '0,0001', '1.234,5678', '0,1234567890']) expect(docTienTrieu(chu), chu).toEqual(sai(CAU_THAP_PHAN_DAI));
    expect(docTienTrieu('1,234')).toEqual(duoc(1_234));
  });

  it('tối đa 999.999.999,999 triệu đồng; hơn một nghìn đồng là bị từ chối; chuỗi dài bất thường không lọt', () => {
    const CAU = 'Số tiền tối đa là 999.999.999,999 triệu đồng.';
    expect(docTienTrieu('999.999.999,999')).toEqual(duoc(TIEN_NGHIN_TOI_DA));
    for (const chu of ['1.000.000.000', '1000000000', '999.999.999.999', '9'.repeat(30), '9'.repeat(400), `${'9'.repeat(20)},5`]) {
      expect(docTienTrieu(chu), chu.slice(0, 20)).toEqual(sai(CAU));
    }
  });

  it('không có sai số dấu phẩy động: 0,1 + 0,2 kiểu gì cũng ra số nguyên nghìn đồng đúng', () => {
    const tong = (docTienTrieu('0,1') as { giaTri: number }).giaTri + (docTienTrieu('0,2') as { giaTri: number }).giaTri;
    expect(tong).toBe(300);
    expect(docTienTrieu('1,005')).toEqual(duoc(1_005));
    expect(docTienTrieu('4,35')).toEqual(duoc(4_350));
    expect(docTienTrieu('8.007.199.254,74')).toEqual(sai('Số tiền tối đa là 999.999.999,999 triệu đồng.'));
    // Mọi giá trị nghìn đồng từ 0 đến 2.000 đi một vòng hiện → đọc ra đúng số cũ.
    for (let n = 0; n <= 2000; n++) expect(docTienTrieu(hienTienTrieu(n)), String(n)).toEqual(duoc(n));
    for (const n of [999, 1_000, 1_001, 999_999, 1_000_000, 123_456_789, 999_999_999_999, 100_000_000_001]) {
      expect(docTienTrieu(hienTienTrieu(n)), String(n)).toEqual(duoc(n));
    }
  });
});

describe('docSoDem(): ô đếm (số đơn còn tồn)', () => {
  it('số nguyên, có hoặc không có dấu chấm ngăn nghìn; ô trống → null, khác 0', () => {
    expect(docSoDem('')).toEqual(duoc(null));
    expect(docSoDem('  ')).toEqual(duoc(null));
    expect(docSoDem('0')).toEqual(duoc(0));
    for (const [chu, n] of [['7', 7], ['1.234', 1234], ['1234', 1234], ['9.999.999', 9_999_999], ['9999999', 9_999_999], ['0012', 12]] as const) {
      expect(docSoDem(chu), chu).toEqual(duoc(n));
    }
  });

  it('không nhận phần thập phân (kể cả ",0"), không nhận số âm, không nhận dạng lạ, không vượt 9.999.999', () => {
    for (const chu of ['1,5', '1,0', '0,5', '1.234,5']) expect(docSoDem(chu), chu).toEqual(sai(CAU_KHONG_THAP_PHAN));
    for (const chu of ['-1', '\u22123']) expect(docSoDem(chu), chu).toEqual(sai(CAU_SO_AM));
    for (const chu of ['1.5', '1,234.5', '12a', '1e3', '1 000', '1.23', '+1']) expect(docSoDem(chu), chu).toEqual(sai(CAU_SO_DEM_SAI));
    for (const chu of ['10.000.000', '10000000', '9'.repeat(40)]) expect(docSoDem(chu), chu.slice(0, 12)).toEqual(sai('Số tối đa là 9.999.999.'));
    expect(docSoDem('101', 100)).toEqual(sai('Số tối đa là 100.'));
    expect(docSoDem('100', 100)).toEqual(duoc(100));
  });
});

describe('Ví dụ trong câu báo phải gõ lại được vào chính ô đó (mục 17.3.11, 18.15 điểm 13)', () => {
  const viDu = (cau: string): string => /Ví dụ đúng: (\S+)$/.exec(cau)![1]!;

  it('ô đếm: không câu báo nào của docSoDem đưa ra ví dụ có phần lẻ; ví dụ "1.234" gõ lại thì được nhận là 1234', () => {
    expect(viDu(CAU_SO_DEM_SAI)).toBe('1.234');
    expect(docSoDem(viDu(CAU_SO_DEM_SAI))).toEqual(duoc(1234));
    // Ví dụ của ô tiền mà gõ vào ô đếm thì bị từ chối: đó là lý do ô đếm phải có câu riêng.
    expect(docSoDem(viDu(CAU_SO_SAI))).toEqual(sai(CAU_KHONG_THAP_PHAN));
    const DAU_VAO = ['1.5', '1,234.5', '12a', '1e3', '1 000', '1.23', '+1', 'abc', '1,,5', '.5', '1.', '1.2345', '١٢٣', '1_000', '0x10', '１２', '1,5', '1,0', '0,5', '-1', '10.000.000', ' x '];
    for (const chu of DAU_VAO) {
      const r = docSoDem(chu);
      expect(r.ok, chu).toBe(false);
      if (r.ok) continue;
      // Không chữ số nào đi liền dấu phẩy rồi chữ số (dạng số có phần lẻ kiểu Việt Nam) trong câu báo của ô đếm.
      expect(r.thongBao, chu).not.toMatch(/\d,\d/);
      expect(r.thongBao, chu).not.toBe(CAU_SO_SAI);
    }
    // Sai dạng thì đúng câu của ô đếm, kể cả khi truyền mức tối đa riêng.
    expect(docSoDem('12a', 100)).toEqual(sai(CAU_SO_DEM_SAI));
  });

  it('ô tiền: giữ câu cũ, ví dụ "1.234,5" gõ lại thì được nhận là 1.234.500 nghìn đồng; ô tiền không dùng câu của ô đếm', () => {
    expect(viDu(CAU_SO_SAI)).toBe('1.234,5');
    expect(docTienTrieu(viDu(CAU_SO_SAI))).toEqual(duoc(1_234_500));
    for (const chu of ['1,234.5', '12a', '1e3', '1 000', '1.23', '+1']) expect(docTienTrieu(chu), chu).toEqual(sai(CAU_SO_SAI));
  });
});

describe('hienSo(), hienTienTrieu(): hiện theo kiểu Việt Nam', () => {
  it('chấm ngăn nghìn, phẩy thập phân, bỏ số 0 thừa ở cuối', () => {
    expect([0, 7, 999, 1000, 1234, 1_000_000, 9_999_999].map(hienSo)).toEqual(['0', '7', '999', '1.000', '1.234', '1.000.000', '9.999.999']);
    const BANG: [number, string][] = [
      [0, '0'],
      [1, '0,001'],
      [50, '0,05'],
      [500, '0,5'],
      [1000, '1'],
      [1_234_500, '1.234,5'],
      [12_340, '12,34'],
      [1_000_000_000, '1.000.000'],
      [999_999_999_999, '999.999.999,999'],
    ];
    for (const [nghin, chu] of BANG) expect(hienTienTrieu(nghin), String(nghin)).toBe(chu);
  });
});

describe('laTienNghin(), laDonTon(): giá trị API nhận', () => {
  it('chỉ số nguyên trong khoảng; chuỗi, số lẻ, số âm, NaN, vô cực, null, bigint đều không', () => {
    for (const v of [0, 1, 1500, TIEN_NGHIN_TOI_DA]) expect(laTienNghin(v), String(v)).toBe(true);
    for (const v of [-1, -0.0001, 0.5, TIEN_NGHIN_TOI_DA + 1, 2 ** 53, NaN, Infinity, -Infinity, '5', '', null, undefined, true, [], {}, 5n]) {
      expect(laTienNghin(v), String(v)).toBe(false);
    }
    for (const v of [0, 1, DON_TON_TOI_DA]) expect(laDonTon(v), String(v)).toBe(true);
    for (const v of [-1, 0.5, DON_TON_TOI_DA + 1, NaN, Infinity, '5', null, undefined, [1]]) expect(laDonTon(v), String(v)).toBe(false);
  });
});

describe('Ngày (mục 17.3.11): người dùng gõ dd/mm/yyyy, API dùng yyyy-mm-dd, phải là ngày có thật, năm 2000 đến 2100', () => {
  it('laNgay(): ngày có thật', () => {
    for (const n of ['2026-06-30', '2026-01-01', '2026-12-31', '2028-02-29', '2000-02-29', '2000-01-01', '2100-12-31', '2024-02-29']) {
      expect(laNgay(n), n).toBe(true);
    }
  });

  it('laNgay(): ngày không có thật, năm ngoài khoảng, sai dạng → false', () => {
    const SAI: unknown[] = [
      '2026-02-29',
      '2026-02-30',
      '2026-04-31',
      '2026-06-31',
      '2026-09-31',
      '2026-11-31',
      '2100-02-29',
      '2026-00-10',
      '2026-13-01',
      '2026-01-00',
      '2026-01-32',
      '1999-12-31',
      '2101-01-01',
      '0000-00-00',
      '2026-6-30',
      '2026-06-3',
      '26-06-30',
      '30/06/2026',
      '2026/06/30',
      '2026-06-30T00:00:00Z',
      '2026-06-30 ',
      ' 2026-06-30',
      '2026-06-30\n',
      '２０２６-06-30',
      '',
      'hôm nay',
      20260630,
      null,
      undefined,
      new Date('2026-06-30'),
      ['2026-06-30'],
      { toString: () => '2026-06-30' },
    ];
    for (const n of SAI) expect(laNgay(n), JSON.stringify(n)).toBe(false);
  });

  it('docNgay(): nhận dd/mm/yyyy và d/m/yyyy; ngày không có thật hoặc dạng khác → null (không đoán tháng/ngày kiểu Mỹ)', () => {
    const DUNG: [string, string][] = [
      ['30/06/2026', '2026-06-30'],
      ['30/6/2026', '2026-06-30'],
      ['1/7/2026', '2026-07-01'],
      ['01/07/2026', '2026-07-01'],
      [' 15/03/2027 ', '2027-03-15'],
      ['29/02/2028', '2028-02-29'],
      ['31/12/2100', '2100-12-31'],
    ];
    for (const [chu, n] of DUNG) expect(docNgay(chu), chu).toBe(n);
    for (const chu of [
      '29/02/2026',
      '31/04/2026',
      '31/06/2026',
      '32/01/2026',
      '00/01/2026',
      '01/00/2026',
      '01/13/2026',
      '06/30/2026',
      '30-06-2026',
      '30.06.2026',
      '2026-06-30',
      '30/06/26',
      '30/06/02026',
      '30/06',
      '30/06/2026 10:00',
      '30 / 06 / 2026',
      '31/12/1999',
      '01/01/2101',
      '',
      'abc',
      '3o/06/2026',
      '-1/06/2026',
      '030/06/2026',
    ]) {
      expect(docNgay(chu), chu).toBeNull();
    }
  });

  it('hienNgay(), congNgay(): đủ hai chữ số, qua tháng, qua năm, năm nhuận', () => {
    expect(hienNgay('2026-06-30')).toBe('30/06/2026');
    expect(hienNgay('2026-01-05')).toBe('05/01/2026');
    expect(congNgay('2026-06-30', 1)).toBe('2026-07-01');
    expect(congNgay('2026-12-31', 1)).toBe('2027-01-01');
    expect(congNgay('2028-02-28', 1)).toBe('2028-02-29');
    expect(congNgay('2026-03-01', -1)).toBe('2026-02-28');
    for (const n of ['2026-06-30', '2026-01-05', '2028-02-29']) expect(docNgay(hienNgay(n))).toBe(n);
  });

  it('homNay(), ngayCua(): tính theo giờ Việt Nam, không theo giờ UTC của máy chủ', () => {
    // 17:00 UTC ngày 30/06 là 00:00 ngày 01/07 ở Việt Nam.
    expect(ngayCua(new Date('2026-06-30T16:59:59.999Z'))).toBe('2026-06-30');
    expect(ngayCua(new Date('2026-06-30T17:00:00.000Z'))).toBe('2026-07-01');
    expect(ngayCua(new Date('2026-12-31T17:00:00.000Z'))).toBe('2027-01-01');
    datDongHo(() => new Date('2026-06-30T16:59:59.000Z'));
    expect(homNay()).toBe('2026-06-30');
    datDongHo(() => new Date('2026-06-30T17:00:00.000Z'));
    expect(homNay()).toBe('2026-07-01');
  });
});

describe('ngayHaiChuSoTrongChu() (mục 17.11 điểm 13): dòng thời hạn hiện ngày đủ hai chữ số', () => {
  it('đúng với mọi dạng chữ thời hạn có trong đặc tả mục 6', () => {
    const BANG: [string, string][] = [
      ['30/6/2026', '30/06/2026'],
      ['30/9/2026, sau đó mỗi quý', '30/09/2026, sau đó mỗi quý'],
      ['30/6/2026, sau đó mỗi quý', '30/06/2026, sau đó mỗi quý'],
      ['31/12/2026', '31/12/2026'],
      ['31/12/2026, sau đó mỗi quý', '31/12/2026, sau đó mỗi quý'],
      ['31/12/2027', '31/12/2027'],
      ['Mỗi quý', 'Mỗi quý'],
      ['Mỗi năm', 'Mỗi năm'],
      ['Không ghi hạn, theo dõi mỗi quý', 'Không ghi hạn, theo dõi mỗi quý'],
    ];
    for (const [vao, ra] of BANG) expect(ngayHaiChuSoTrongChu(vao), vao).toBe(ra);
  });

  it('nhiều ngày trong một câu, ngày ở đầu, giữa, cuối câu; gọi hai lần không đổi thêm', () => {
    expect(ngayHaiChuSoTrongChu('Từ 1/7/2026 đến 5/1/2027.')).toBe('Từ 01/07/2026 đến 05/01/2027.');
    expect(ngayHaiChuSoTrongChu('(hạn 3/2/2027)')).toBe('(hạn 03/02/2027)');
    expect(ngayHaiChuSoTrongChu('1/1/2026')).toBe('01/01/2026');
    expect(ngayHaiChuSoTrongChu('9/9/2026;9/9/2027')).toBe('09/09/2026;09/09/2027');
    for (const chu of ['30/9/2026, sau đó mỗi quý', 'Từ 1/7/2026 đến 5/1/2027.']) {
      const mot = ngayHaiChuSoTrongChu(chu);
      expect(ngayHaiChuSoTrongChu(mot)).toBe(mot);
    }
  });

  it('KHÔNG đụng vào chữ không phải ngày: số văn bản, phân số, số hiệu dài, ngày đã đủ hai chữ số, ngày tháng không hợp lệ', () => {
    for (const chu of [
      '',
      'Văn bản số 15/2026/NQ-HĐND',
      'Kế hoạch 27/KH-TU',
      'Tỷ lệ 3/4 số đơn vị',
      '12/2026',
      '2026/6/30',
      '130/6/2026',
      '30/6/20261',
      '30/13/2026',
      '32/6/2026',
      '0/6/2026',
      '30/0/2026',
      '1/2/3/2026',
      '30/6/2026/1',
      '30/06/2026',
      'Điều 5/6/2026a'.replace('a', '0'),
    ]) {
      expect(ngayHaiChuSoTrongChu(chu), chu).toBe(chu);
    }
  });

  it('không dùng biểu thức nhìn lùi (trình duyệt cũ không hiểu), và không chậm với chuỗi dài bất thường', () => {
    const t0 = performance.now();
    const dai = `${'1/'.repeat(50_000)}2026 ${'9'.repeat(50_000)}/${'1'.repeat(50_000)}`;
    expect(typeof ngayHaiChuSoTrongChu(dai)).toBe('string');
    expect(performance.now() - t0).toBeLessThan(1500);
  });
});
