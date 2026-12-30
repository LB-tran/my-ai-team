// Đợt 4, hàm thuần của src/core/tai-san.ts (ARCHITECTURE.md mục 19.3): tình trạng, kiểm biểu, quá hạn, đếm, tên so sánh,
// ba quy tắc "tên gần giống", cặp có thể trùng (kể cả đầu vào ác ý), địa bàn, mã, ngày trong Excel, kiểm cả tệp.
// Mọi tên đều là tên mẫu.
import { describe, expect, it } from 'vitest';
import { CAC_PHUONG_AN } from '@/core/kieu';
import type { PhuongAnXuLy } from '@/core/kieu';
import {
  CAU_DU_SO_MUC,
  CAU_THIEU_HAN,
  CAU_THIEU_PHUONG_AN_KHAC,
  DAU_VI_DU,
  SO_MUC_TOI_DA,
  demTaiSan,
  docNgayExcel,
  kiemBieuTaiSan,
  kiemDiaBan,
  kiemLyDo,
  kiemTepTaiSan,
  loiThemMinhChungTaiSan,
  loiVuotSoMuc,
  maTaiSan,
  quaHanXuLy,
  soCuaMa,
  tenGanGiong,
  tenSoSanh,
  thieuMinhChungKhiXong,
  timCapCoTheTrung,
  tinhTrangKhai,
  tinhTrangTaiSan,
} from '@/core/tai-san';
import type { DongThoTaiSan, MucSoTen, VaoTaiSan } from '@/core/tai-san';

const HOM_NAY = '2027-07-15';
const bieu = (them: Partial<VaoTaiSan> = {}): VaoTaiSan => ({ ten: 'Trụ sở cũ Mẫu 01', hienTrang: 'Bỏ trống (mẫu).', phuongAn: 'CHUA_CO', ...them });
const loiCua = (them: Partial<VaoTaiSan>): string[] => kiemBieuTaiSan(bieu(them), HOM_NAY).loi.map((l) => `${l.path}: ${l.message}`);
const truongLoi = (them: Partial<VaoTaiSan>): string[] => kiemBieuTaiSan(bieu(them), HOM_NAY).loi.map((l) => l.path).sort();

describe('Tình trạng (bảng 19.3.4): đủ mọi ô', () => {
  it('tinhTrangTaiSan: năm phương án nhân hai trường hợp ngày xử lý xong', () => {
    const bang: Record<PhuongAnXuLy, [string, string]> = {
      CHUA_CO: ['CHUA_CO_PHUONG_AN', 'DA_XU_LY_XONG'],
      CHUYEN_CONG_NANG: ['DA_CO_PHUONG_AN', 'DA_XU_LY_XONG'],
      DIEU_CHUYEN: ['DA_CO_PHUONG_AN', 'DA_XU_LY_XONG'],
      DAU_GIA_THANH_LY: ['DA_CO_PHUONG_AN', 'DA_XU_LY_XONG'],
      KHAC: ['DA_CO_PHUONG_AN', 'DA_XU_LY_XONG'],
    };
    for (const p of CAC_PHUONG_AN) {
      expect([p, tinhTrangTaiSan({ phuongAn: p, ngayXuLyXong: null })]).toEqual([p, bang[p][0]]);
      expect([p, tinhTrangTaiSan({ phuongAn: p, ngayXuLyXong: '2027-01-02' })]).toEqual([p, bang[p][1]]);
    }
  });

  it('chưa có phương án: không được ghi hạn, ngày xong, phương án khác', () => {
    expect(truongLoi({})).toEqual([]);
    expect(truongLoi({ hanXuLy: '2027-12-31' })).toEqual(['hanXuLy']);
    expect(truongLoi({ ngayXuLyXong: '2027-01-01' })).toEqual(['ngayXuLyXong']);
    expect(truongLoi({ phuongAnKhac: 'Cho thuê (mẫu)' })).toEqual(['phuongAnKhac']);
    expect(truongLoi({ hanXuLy: '2027-12-31', ngayXuLyXong: '2027-01-01', phuongAnKhac: 'x' })).toEqual(['hanXuLy', 'ngayXuLyXong', 'phuongAnKhac']);
  });

  it('đã có phương án: bắt buộc hạn; Phương án khác bắt buộc ghi rõ; phương án thường không ghi ô khác', () => {
    for (const p of ['CHUYEN_CONG_NANG', 'DIEU_CHUYEN', 'DAU_GIA_THANH_LY'] as const) {
      expect(loiCua({ phuongAn: p })).toEqual([`hanXuLy: ${CAU_THIEU_HAN}`]);
      expect(truongLoi({ phuongAn: p, hanXuLy: '2027-12-31' })).toEqual([]);
      expect(truongLoi({ phuongAn: p, hanXuLy: '2027-12-31', phuongAnKhac: 'x' })).toEqual(['phuongAnKhac']);
    }
    expect(loiCua({ phuongAn: 'KHAC', hanXuLy: '2027-12-31' })).toEqual([`phuongAnKhac: ${CAU_THIEU_PHUONG_AN_KHAC}`]);
    expect(loiCua({ phuongAn: 'KHAC', hanXuLy: '2027-12-31', phuongAnKhac: '   ' })).toEqual([`phuongAnKhac: ${CAU_THIEU_PHUONG_AN_KHAC}`]);
    expect(truongLoi({ phuongAn: 'KHAC', hanXuLy: '2027-12-31', phuongAnKhac: 'Cho thuê (mẫu)' })).toEqual([]);
    expect(truongLoi({ phuongAn: 'KHAC', hanXuLy: '2027-12-31', phuongAnKhac: 'x'.repeat(301) })).toEqual(['phuongAnKhac']);
    expect(truongLoi({ phuongAn: 'KHAC', hanXuLy: '2027-12-31', phuongAnKhac: 'x'.repeat(300) })).toEqual([]);
  });

  it('đã xử lý xong: phải có phương án và hạn; ngày xong không sau hôm nay, đúng hôm nay thì được', () => {
    const co = { phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-12-31' } as const;
    expect(truongLoi({ ...co, ngayXuLyXong: HOM_NAY })).toEqual([]);
    expect(truongLoi({ ...co, ngayXuLyXong: '2027-07-14' })).toEqual([]);
    expect(loiCua({ ...co, ngayXuLyXong: '2027-07-16' })).toEqual(['ngayXuLyXong: Ngày xử lý xong không được sau hôm nay (15/07/2027).']);
    expect(truongLoi({ phuongAn: 'DIEU_CHUYEN', ngayXuLyXong: '2027-07-01' })).toEqual(['hanXuLy']);
    expect(truongLoi({ phuongAn: 'CHUA_CO', ngayXuLyXong: '2027-07-01' })).toEqual(['ngayXuLyXong']);
    // Ngày xong sau hạn vẫn lưu được (xong trễ), chỉ cần không sau hôm nay.
    expect(truongLoi({ phuongAn: 'DIEU_CHUYEN', hanXuLy: '2027-01-31', ngayXuLyXong: '2027-07-01' })).toEqual([]);
  });

  it('ngày: chỉ nhận ngày lịch có thật từ 2000-01-01 đến 2100-12-31', () => {
    const co = { phuongAn: 'DIEU_CHUYEN' } as const;
    for (const han of ['2000-01-01', '2100-12-31', '2028-02-29']) expect([han, truongLoi({ ...co, hanXuLy: han })]).toEqual([han, []]);
    for (const han of ['1999-12-31', '2101-01-01', '2027-02-29', '2027-02-31', '2027-13-01', '2027-00-10', '31/12/2027', '2027-1-1', ' 2027-01-01', '2027-01-01T00:00:00Z', '0000-00-00', 'abc']) {
      expect([han, truongLoi({ ...co, hanXuLy: han })]).toEqual([han, ['hanXuLy']]);
    }
    for (const xong of ['2027-02-30', '1999-01-01', 'hôm qua']) {
      expect([xong, truongLoi({ ...co, hanXuLy: '2027-12-31', ngayXuLyXong: xong })]).toEqual([xong, ['ngayXuLyXong']]);
    }
  });

  it('tên và hiện trạng: bắt buộc, có trần; ký tự vô hình và khoảng trắng thừa không làm thành tên', () => {
    expect(truongLoi({ ten: null })).toEqual(['ten']);
    for (const ten of ['', '   ', '\u200B\u200B', '\u00A0 \t', '\uFEFF']) expect([JSON.stringify(ten), truongLoi({ ten })]).toEqual([JSON.stringify(ten), ['ten']]);
    expect(truongLoi({ ten: 'x'.repeat(300) })).toEqual([]);
    expect(truongLoi({ ten: 'x'.repeat(301) })).toEqual(['ten']);
    expect(truongLoi({ hienTrang: null })).toEqual(['hienTrang']);
    expect(truongLoi({ hienTrang: ' \n ' })).toEqual(['hienTrang']);
    expect(truongLoi({ hienTrang: 'x'.repeat(1000) })).toEqual([]);
    expect(truongLoi({ hienTrang: 'x'.repeat(1001) })).toEqual(['hienTrang']);
    const k = kiemBieuTaiSan(bieu({ ten: '  Trụ sở\u200B cũ   Mẫu\t01 ', hienTrang: '  Bỏ trống.  ' }), HOM_NAY);
    expect(k.giaTri).toMatchObject({ ten: 'Trụ sở cũ Mẫu 01', hienTrang: 'Bỏ trống.', phuongAnKhac: null, hanXuLy: null, ngayXuLyXong: null });
  });

  it('minh chứng khi xong, lý do, số minh chứng tối đa', () => {
    expect([thieuMinhChungKhiXong('2027-01-01', 0), thieuMinhChungKhiXong('2027-01-01', 1), thieuMinhChungKhiXong(null, 0)]).toEqual([true, false, false]);
    expect(kiemLyDo('  ', 'Ghi lý do.').loi).toEqual([{ path: 'lyDo', message: 'Ghi lý do.' }]);
    expect(kiemLyDo('\u200B', 'Ghi lý do.').giaTri === null || kiemLyDo('\u200B', 'Ghi lý do.').giaTri !== '').toBe(true);
    expect(kiemLyDo('x'.repeat(500), 'c').giaTri).toHaveLength(500);
    expect(kiemLyDo('x'.repeat(501), 'c').giaTri).toBeNull();
    const muoi = Array.from({ length: 10 }, () => ({ loai: 'VAN_BAN' as const }));
    expect(loiThemMinhChungTaiSan('VAN_BAN', muoi)).toBe('Mỗi mục chỉ ghi tối đa 10 minh chứng.');
    expect(loiThemMinhChungTaiSan('TEP', muoi.slice(0, 9))).toBeNull();
    expect(loiThemMinhChungTaiSan('VAN_BAN_MAT', [{ loai: 'VAN_BAN_MAT' }])).toBe("Mục này đã có dấu 'Gửi theo đường văn bản mật'.");
  });
});

describe('Quá hạn xử lý và đếm (19.3.4, 19.3.6)', () => {
  it('quá hạn: chỉ mục đã có phương án; hết ngày hạn mới là quá hạn', () => {
    const m = (tinhTrang: 'CHUA_CO_PHUONG_AN' | 'DA_CO_PHUONG_AN' | 'DA_XU_LY_XONG', hanXuLy: string | null) => ({ tinhTrang, hanXuLy });
    expect(quaHanXuLy(m('DA_CO_PHUONG_AN', '2027-07-14'), HOM_NAY)).toBe(true);
    expect(quaHanXuLy(m('DA_CO_PHUONG_AN', HOM_NAY), HOM_NAY)).toBe(false);
    expect(quaHanXuLy(m('DA_CO_PHUONG_AN', '2027-07-16'), HOM_NAY)).toBe(false);
    expect(quaHanXuLy(m('DA_XU_LY_XONG', '2020-01-01'), HOM_NAY)).toBe(false);
    expect(quaHanXuLy(m('CHUA_CO_PHUONG_AN', '2020-01-01'), HOM_NAY)).toBe(false);
    expect(quaHanXuLy(m('DA_CO_PHUONG_AN', null), HOM_NAY)).toBe(false);
  });

  it('đếm: tổng bằng ba tình trạng cộng lại; quá hạn nằm trong "đã có phương án"; bỏ qua mục đã bỏ, đã gộp', () => {
    const m = (tinhTrang: 'CHUA_CO_PHUONG_AN' | 'DA_CO_PHUONG_AN' | 'DA_XU_LY_XONG', hanXuLy: string | null, daBo = false, daGop = false) => ({ tinhTrang, hanXuLy, daBo, daGop });
    const d = demTaiSan(
      [
        m('CHUA_CO_PHUONG_AN', null),
        m('CHUA_CO_PHUONG_AN', null),
        m('DA_CO_PHUONG_AN', '2027-12-31'),
        m('DA_CO_PHUONG_AN', '2027-01-31'),
        m('DA_XU_LY_XONG', '2027-01-31'),
        m('DA_CO_PHUONG_AN', '2027-01-31', true),
        m('DA_XU_LY_XONG', '2027-01-31', false, true),
        m('CHUA_CO_PHUONG_AN', null, true, true),
      ],
      HOM_NAY,
    );
    expect(d).toEqual({ tong: 5, chuaCoPhuongAn: 2, daCoPhuongAn: 2, daXuLyXong: 1, quaHan: 1 });
    expect(d.tong).toBe(d.chuaCoPhuongAn + d.daCoPhuongAn + d.daXuLyXong);
    expect(demTaiSan([], HOM_NAY)).toEqual({ tong: 0, chuaCoPhuongAn: 0, daCoPhuongAn: 0, daXuLyXong: 0, quaHan: 0 });
  });

  it('tình trạng khai: chưa khai khác với không có', () => {
    expect([tinhTrangKhai(0, false), tinhTrangKhai(0, true), tinhTrangKhai(1, false), tinhTrangKhai(3, true)]).toEqual(['CHUA_KHAI', 'KHONG_CO', 'CO_MUC', 'CO_MUC']);
  });

  it('mã: ND-, DA- kèm ít nhất bốn chữ số; trần số mục một đơn vị', () => {
    expect([maTaiSan('NHA_DAT', 1), maTaiSan('DU_AN', 1), maTaiSan('NHA_DAT', 9999), maTaiSan('DU_AN', 10000)]).toEqual(['ND-0001', 'DA-0001', 'ND-9999', 'DA-10000']);
    expect([soCuaMa('ND-0001'), soCuaMa('DA-10000'), soCuaMa('XX-0001'), soCuaMa('ND-'), soCuaMa('ND-1e3')]).toEqual([1, 10000, 0, 0, 0]);
    expect(SO_MUC_TOI_DA).toBe(5000);
    expect(loiVuotSoMuc(4999, 1)).toBeNull();
    expect(loiVuotSoMuc(5000, 1)).toBe(CAU_DU_SO_MUC);
    expect(loiVuotSoMuc(4990, 11)).toContain('Chỉ thêm được 10 mục nữa mà tệp có 11 mục');
    expect(loiVuotSoMuc(4990, 10)).toBeNull();
  });
});

describe('Địa bàn (19.3.2)', () => {
  const xa = { id: 7, loai: 'XA_PHUONG' as const };
  const so = { id: 9, loai: 'SO_NGANH' as const };
  const loi = (k: ReturnType<typeof kiemDiaBan>): string | null => k.loi[0]?.message ?? null;

  it('xã, phường: luôn là chính đơn vị; gửi địa bàn khác thì từ chối', () => {
    for (const loai of ['NHA_DAT', 'DU_AN'] as const) {
      expect(kiemDiaBan(loai, xa, undefined).giaTri).toEqual([7]);
      expect(kiemDiaBan(loai, xa, null).giaTri).toEqual([7]);
      expect(kiemDiaBan(loai, xa, [7]).giaTri).toEqual([7]);
      expect(loi(kiemDiaBan(loai, xa, [8]))).toBe('Địa bàn của mục phải là chính đơn vị.');
      expect(loi(kiemDiaBan(loai, xa, [7, 8]))).toBe('Địa bàn của mục phải là chính đơn vị.');
      expect(loi(kiemDiaBan(loai, xa, []))).toBe('Địa bàn của mục phải là chính đơn vị.');
    }
  });

  it('đơn vị khác: nhà, đất đúng một; dự án từ 1 đến 30, không trùng', () => {
    expect(loi(kiemDiaBan('NHA_DAT', so, undefined))).toBe('Chọn xã, phường nơi có mục này.');
    expect(loi(kiemDiaBan('DU_AN', so, []))).toBe('Chọn xã, phường nơi có mục này.');
    expect(kiemDiaBan('NHA_DAT', so, [1]).giaTri).toEqual([1]);
    expect(loi(kiemDiaBan('NHA_DAT', so, [1, 2]))).toBe('Nhà, đất chỉ thuộc một xã, phường.');
    const ba = Array.from({ length: 30 }, (_, i) => i + 1);
    expect(kiemDiaBan('DU_AN', so, ba).giaTri).toEqual(ba);
    expect(loi(kiemDiaBan('DU_AN', so, [...ba, 31]))).toBe('Mỗi dự án ghi tối đa 30 xã, phường.');
    expect(loi(kiemDiaBan('DU_AN', so, [1, 2, 1]))).toBe('Có xã, phường được chọn hai lần.');
  });
});

describe('Tên so sánh và ba quy tắc "tên gần giống" (19.3.7)', () => {
  it('tenSoSanh: bỏ dấu, chữ thường, mọi ký tự không phải chữ số thành dấu cách, gộp dấu cách, cắt hai đầu', () => {
    expect(tenSoSanh('  Trụ sở cũ   Mẫu 01  ')).toBe('tru so cu mau 01');
    expect(tenSoSanh('TRỤ SỞ CŨ MẪU 01')).toBe('tru so cu mau 01');
    expect(tenSoSanh('Trụ-sở_cũ.(Mẫu)/01!')).toBe('tru so cu mau 01');
    expect(tenSoSanh('Đường Đê đoạn Mẫu')).toBe('duong de doan mau');
    // Dạng tổ hợp (NFD) và dạng dựng sẵn (NFC) cho cùng một kết quả.
    expect(tenSoSanh('Tru\u0323 sơ\u0309 cu\u0303 Mâ\u0303u')).toBe(tenSoSanh('Trụ sở cũ Mẫu'));
    expect(tenSoSanh('!!! --- ...')).toBe('');
  });

  it('quy tắc 1: tên so sánh bằng nhau (kể cả tên ngắn)', () => {
    expect(tenGanGiong('nha a', 'nha a')).toBe(true);
    expect(tenGanGiong(tenSoSanh('Trụ sở cũ Mẫu 01'), tenSoSanh('TRU SO CU MAU 01'))).toBe(true);
    expect(tenGanGiong('', '')).toBe(false);
    expect(tenGanGiong('', 'tru so cu mau')).toBe(false);
  });

  it('quy tắc 2: một tên chứa trọn tên kia, tên ngắn hơn dài từ 8 ký tự', () => {
    expect(tenGanGiong('tru so cu', 'tru so cu mau 01 thon dong')).toBe(true); // 9 ký tự
    expect(tenGanGiong('tru so c', 'khu tru so cu rat dai o thon dong')).toBe(true); // đúng 8
    expect(tenGanGiong('tru so ', 'khu tru so cu rat dai o thon dong')).toBe(false);
    expect(tenGanGiong('tru so', 'tru so cu mau 01 thon dong va thon tay')).toBe(false); // 6 ký tự
    expect(tenGanGiong('nha van hoa', 'san bong mau va nha kho mau rat dai')).toBe(false);
  });

  it('quy tắc 3: khoảng cách sửa không quá 20% tên dài hơn, tên ngắn hơn dài từ 8 ký tự', () => {
    // 10 ký tự: được sai tới 2.
    expect(tenGanGiong('abcdefghij', 'abcdefghXj')).toBe(true);
    expect(tenGanGiong('abcdefghij', 'abcdefgXYj')).toBe(true);
    expect(tenGanGiong('abcdefghij', 'abcdefXYZj')).toBe(false);
    // 9 ký tự: floor(9 / 5) = 1.
    expect(tenGanGiong('abcdefghi', 'abcdefghX')).toBe(true);
    expect(tenGanGiong('abcdefghi', 'abcdefgXY')).toBe(false);
    // Thêm, bớt ký tự cũng là một lần sửa.
    expect(tenGanGiong('du an mau 03', 'du an mau 3')).toBe(true);
    // Tên ngắn hơn 8 ký tự: không xét khoảng cách.
    expect(tenGanGiong('abcdefg', 'abcdefX')).toBe(false);
    expect(tenGanGiong('nha 1', 'nha 2')).toBe(false);
  });

  it('đối xứng: tenGanGiong(a, b) bằng tenGanGiong(b, a) trên một lưới tên', () => {
    const ds = ['tru so cu mau 01', 'tru so cu mau 02', 'tru so cu', 'nha van hoa mau', 'nha van hoa mau thon dong', 'x', '', 'abcdefghij', 'abcdefgXYj'];
    for (const a of ds) for (const b of ds) expect([a, b, tenGanGiong(a, b)]).toEqual([a, b, tenGanGiong(b, a)]);
  });
});

describe('Cặp có thể trùng (19.3.7)', () => {
  const m = (id: number, ten: string, diaBanIds: number[], loai: 'NHA_DAT' | 'DU_AN' = 'NHA_DAT'): MucSoTen => ({ id, loai, tenSoSanh: tenSoSanh(ten), diaBanIds });

  it('cùng loại, có địa bàn chung, tên gần giống; kết quả aId < bId, sắp theo id', () => {
    const muc = [
      m(5, 'Trụ sở cũ Mẫu 01', [1]),
      m(2, 'TRU SO CU MAU 01', [1]),
      m(3, 'Trụ sở cũ Mẫu 01', [2]), // khác địa bàn
      m(4, 'Trụ sở cũ Mẫu 01', [1], 'DU_AN'), // khác loại
      m(6, 'Nhà văn hóa Mẫu', [1]),
    ];
    expect(timCapCoTheTrung(muc)).toEqual([{ aId: 2, bId: 5 }]);
  });

  it('cặp đã giữ riêng thì thôi cảnh báo; bỏ quyết định thì cảnh báo lại', () => {
    const muc = [m(1, 'Dự án Mẫu 03', [1], 'DU_AN'), m(2, 'Du an Mau 03', [1], 'DU_AN'), m(3, 'dự án mẫu 03', [1], 'DU_AN')];
    expect(timCapCoTheTrung(muc)).toHaveLength(3);
    expect(timCapCoTheTrung(muc, new Set(['1-2']))).toEqual([{ aId: 1, bId: 3 }, { aId: 2, bId: 3 }]);
    expect(timCapCoTheTrung(muc, new Set(['1-2', '1-3', '2-3']))).toEqual([]);
  });

  it('hai dự án cùng nằm trên nhiều xã chỉ thành một cặp', () => {
    const muc = [m(1, 'Dự án Mẫu 03', [1, 2, 3], 'DU_AN'), m(2, 'Dự án Mẫu 03', [2, 3, 4], 'DU_AN')];
    expect(timCapCoTheTrung(muc)).toEqual([{ aId: 1, bId: 2 }]);
  });

  it('mục không có tên so sánh (toàn dấu câu) không tạo cặp', () => {
    expect(timCapCoTheTrung([m(1, '---', [1]), m(2, '...', [1])])).toEqual([]);
  });

  it('giới hạn nhóm: tới 500 mục vẫn so khoảng cách sửa; quá 500 mục chỉ so bằng nhau và chứa trọn', () => {
    // Hai tên chỉ khác một chữ trong mười hai chữ; các mục còn lại là tên khác hẳn.
    const khac = (i: number): string => `khac han ${String(i).padStart(4, '0')} ${'qwzxvk'[i % 6]!.repeat(6)} ${i * 7919}`;
    const hai = [m(1, 'abcdefghijkl', [1]), m(2, 'abcdefghijkX', [1])];
    const nhom = (n: number): MucSoTen[] => [...hai, ...Array.from({ length: n - 2 }, (_, i) => m(10 + i, khac(i), [1]))];
    expect(timCapCoTheTrung(nhom(500)).filter((c) => c.aId === 1 && c.bId === 2)).toHaveLength(1);
    expect(timCapCoTheTrung(nhom(501)).filter((c) => c.aId === 1 && c.bId === 2)).toHaveLength(0);
    // Nhóm đông vẫn bắt được tên bằng nhau và tên chứa trọn.
    const dong = [...nhom(501), m(9001, 'abcdefghijkl', [1]), m(9002, 'abcdefghijkl thon dong', [1])];
    const cap = timCapCoTheTrung(dong).map((c) => `${c.aId}-${c.bId}`);
    expect(cap).toEqual(expect.arrayContaining(['1-9001', '1-9002', '9001-9002']));
  });
});

describe('Đầu vào ác ý không làm hàm dò trùng chạy quá lâu (19.8, 19.12 điểm 3)', () => {
  const chu = 'abcdefghijklmnopqrstuvwxyz';
  const tenKhac = (i: number, dai: number): string => {
    let s = '';
    let x = (i + 1) * 2654435761;
    while (s.length < dai) {
      x = (Math.imul(x, 1103515245) + 12345) >>> 0;
      s += chu[x % 26];
      if (s.length % 7 === 6) s += ' ';
    }
    return s.slice(0, dai);
  };
  const do_ = (muc: MucSoTen[]): { ms: number; soCap: number } => {
    const t0 = performance.now();
    const soCap = timCapCoTheTrung(muc).length;
    return { ms: performance.now() - t0, soCap };
  };

  it('5.000 mục trùng tên trên một xã: dừng ở trần 20.000 cặp, dưới 2 giây', () => {
    const muc = Array.from({ length: 5000 }, (_, i): MucSoTen => ({ id: i + 1, loai: 'NHA_DAT', tenSoSanh: 'tru so cu mau trung ten', diaBanIds: [1] }));
    const k = do_(muc);
    expect(k.soCap).toBe(20_000);
    expect(k.ms).toBeLessThan(2000);
  });

  it('400 tên dài 300 ký tự gần giống nhau trên một xã: trần công sức giữ thời gian dưới 3 giây', () => {
    const goc = tenKhac(0, 291);
    const muc = Array.from({ length: 400 }, (_, i): MucSoTen => ({ id: i + 1, loai: 'DU_AN', tenSoSanh: `${goc}${String(i).padStart(9, 'x')}`, diaBanIds: [1] }));
    expect(do_(muc).ms).toBeLessThan(3000);
  });

  it('5.000 tên khác nhau, dài 300 ký tự, trên một xã: dưới 10 giây', () => {
    const muc = Array.from({ length: 5000 }, (_, i): MucSoTen => ({ id: i + 1, loai: 'DU_AN', tenSoSanh: tenKhac(i, 300), diaBanIds: [1] }));
    expect(do_(muc).ms).toBeLessThan(10_000);
  });

  // D6-01: một đơn vị cấp tỉnh được khai tới 5.000 dự án, mỗi dự án tới 30 xã. Với 2.000 dự án tên khác nhau cùng nằm trên
  // 30 xã, hàm này chạy hơn 10 giây trên luồng chính; máy chủ không trả lời ai trong lúc đó.
  it('D6-01: 2.000 dự án tên khác nhau cùng nằm trên 30 xã: phải xong dưới 3 giây', () => {
    const xa = Array.from({ length: 30 }, (_, i) => i + 1);
    const muc = Array.from({ length: 2000 }, (_, i): MucSoTen => ({ id: i + 1, loai: 'DU_AN', tenSoSanh: tenKhac(i, 40), diaBanIds: xa }));
    expect(do_(muc).ms).toBeLessThan(3000);
  }, 180_000);
});

describe('Tệp Excel: ngày và kiểm cả tệp (19.3.9)', () => {
  it('docNgayExcel: dd/mm/yyyy; ngày không có và năm ngoài khoảng có câu riêng', () => {
    expect(docNgayExcel('30/06/2027')).toEqual({ ngay: '2027-06-30' });
    expect(docNgayExcel('1/7/2027')).toEqual({ ngay: '2027-07-01' });
    expect(docNgayExcel('31/02/2027')).toEqual({ loi: 'ngày 31/02/2027 không có.' });
    expect(docNgayExcel('01/01/1999')).toEqual({ loi: 'năm phải từ 2000 đến 2100.' });
    expect(docNgayExcel('cuối năm')).toEqual({ loi: 'ngày phải ghi theo dạng dd/mm/yyyy, ví dụ 30/06/2027.' });
    expect(docNgayExcel('=TODAY()')).toEqual({ loi: 'ngày phải ghi theo dạng dd/mm/yyyy, ví dụ 30/06/2027.' });
  });

  const dong = (soDong: number, them: Partial<DongThoTaiSan> = {}): DongThoTaiSan => ({
    soDong,
    loai: 'Nhà, đất dôi dư',
    ten: `Trụ sở cũ Mẫu ${soDong}`,
    diaBan: null,
    hienTrang: 'Bỏ trống (mẫu).',
    phuongAn: 'Chưa có phương án',
    phuongAnKhac: null,
    hanXuLy: null,
    ...them,
  });
  const xa = { id: 7, ten: 'Xã Mẫu A', loai: 'XA_PHUONG' as const };
  const so = { id: 9, ten: 'Sở Mẫu S', loai: 'SO_NGANH' as const };
  const diaBan = [{ id: 7, ten: 'Xã Mẫu A' }, { id: 8, ten: 'Xã Mẫu B' }];

  it('dòng ví dụ bị bỏ qua và chỉ đếm; dòng đúng thành mục sẽ thêm', () => {
    const k = kiemTepTaiSan([dong(2, { ten: `Trụ sở cũ Mẫu ${DAU_VI_DU}` }), dong(3), dong(4, { ten: 'Dự án Mẫu (VÍ DỤ, XÓA DÒNG NÀY)' })], { donVi: xa, diaBan: [], mucDaCo: [], homNay: HOM_NAY });
    expect(k.dem).toEqual({ tongDong: 3, seTao: 1, loi: 0, coTheTrung: 0, boQua: 2 });
    expect(k.seTao).toMatchObject([{ soDong: 3, loai: 'NHA_DAT', diaBanIds: [7], phuongAn: 'CHUA_CO' }]);
  });

  it('câu lỗi nêu đủ dòng, cột và sai gì', () => {
    const k = kiemTepTaiSan(
      [
        dong(2, { loai: 'Nhà' }),
        dong(3, { phuongAn: 'Điều chuyển', hanXuLy: '31/02/2027' }),
        dong(4, { phuongAn: 'Điều chuyển' }),
        dong(5, { phuongAn: 'Phương án khác', hanXuLy: '31/12/2027' }),
        dong(6, { ten: null }),
        dong(7, { diaBan: 'Xã Mẫu B' }),
        dong(8, { phuongAn: 'đấu giá,thanh lý', hanXuLy: '31/12/2027' }),
      ],
      { donVi: xa, diaBan: [], mucDaCo: [], homNay: HOM_NAY },
    );
    const cau = (soDong: number): string[] => k.dong.find((d) => d.soDong === soDong)!.loi.map((l) => l.thongBao);
    expect(cau(2)).toEqual(['Dòng 2, cột Loại: ghi một trong hai loại "Nhà, đất dôi dư", "Dự án, công trình tồn đọng".']);
    expect(cau(3)).toEqual(['Dòng 3, cột Hạn xử lý xong: ngày 31/02/2027 không có.']);
    expect(cau(4)).toEqual(['Dòng 4, cột Hạn xử lý xong: đã có phương án thì phải ghi hạn xử lý xong.']);
    expect(cau(5)).toEqual(['Dòng 5, cột Phương án khác (ghi rõ): chọn Phương án khác thì phải ghi rõ phương án.']);
    expect(cau(6)).toEqual(['Dòng 6, cột Tên: ghi tên dự án hoặc cơ sở nhà, đất.']);
    expect(cau(7)).toEqual(['Dòng 7, cột Địa bàn (xã, phường): để trống hoặc ghi đúng tên đơn vị mình.']);
    expect(cau(8)).toEqual([]);
    expect(k.dem).toMatchObject({ seTao: 1, loi: 6 });
  });

  it('đơn vị cấp tỉnh: tên xã khớp sau chuẩn hóa; tên lạ, nhà đất hai xã, dự án trùng xã đều là lỗi', () => {
    const k = kiemTepTaiSan(
      [
        dong(2, { diaBan: '  xã mẫu a ' }),
        dong(3, { loai: 'Dự án, công trình tồn đọng', diaBan: 'Xã Mẫu A; Xã Mẫu B' }),
        dong(4, { diaBan: 'Xã Mẫu A; Xã Mẫu B' }),
        dong(5, { diaBan: 'Xã Mẫu Z' }),
        dong(6, { diaBan: null }),
        dong(7, { loai: 'Dự án, công trình tồn đọng', diaBan: 'Xã Mẫu A; xã mẫu a' }),
      ],
      { donVi: so, diaBan, mucDaCo: [], homNay: HOM_NAY },
    );
    const cau = (soDong: number): string[] => k.dong.find((d) => d.soDong === soDong)!.loi.map((l) => l.thongBao);
    expect(k.seTao.map((s) => [s.soDong, s.diaBanIds])).toEqual([[2, [7]], [3, [7, 8]]]);
    expect(cau(4)).toEqual(['Dòng 4, cột Địa bàn (xã, phường): nhà, đất chỉ thuộc một xã, phường.']);
    expect(cau(5)[0]).toContain('không có xã, phường tên "Xã Mẫu Z"');
    expect(cau(6)).toEqual(['Dòng 6, cột Địa bàn (xã, phường): chọn xã, phường nơi có mục này.']);
    expect(cau(7)).toEqual(['Dòng 7, cột Địa bàn (xã, phường): có xã, phường được chọn hai lần.']);
  });

  it('ghi chú "có thể trùng": trong tệp và với mục đã khai của chính đơn vị; không chặn', () => {
    const daCo = [{ id: 31, ma: 'ND-0031', loai: 'NHA_DAT' as const, tenSoSanh: tenSoSanh('Trụ sở cũ Mẫu 2'), diaBanIds: [7] }];
    const k = kiemTepTaiSan([dong(2), dong(3, { ten: 'TRU SO CU MAU 2' }), dong(4, { ten: 'Nhà văn hóa Mẫu thôn Đông' })], { donVi: xa, diaBan: [], mucDaCo: daCo, homNay: HOM_NAY });
    expect(k.dong.map((d) => [d.soDong, d.trangThai, d.coTheTrung])).toEqual([
      [2, 'SE_TAO', ['dòng 3 của tệp', 'mục ND-0031']],
      [3, 'SE_TAO', ['dòng 2 của tệp', 'mục ND-0031']],
      [4, 'SE_TAO', []],
    ]);
    expect(k.dem).toEqual({ tongDong: 3, seTao: 3, loi: 0, coTheTrung: 2, boQua: 0 });
  });

  it('không nhập được mục đã xử lý xong: tệp không có cột ngày xong, mọi dòng hợp lệ đều chưa xong', () => {
    const k = kiemTepTaiSan([dong(2, { phuongAn: 'Điều chuyển', hanXuLy: '01/01/2020' })], { donVi: xa, diaBan: [], mucDaCo: [], homNay: HOM_NAY });
    expect(k.seTao).toMatchObject([{ ngayXuLyXong: null, hanXuLy: '2020-01-01', phuongAn: 'DIEU_CHUYEN' }]);
  });
});
