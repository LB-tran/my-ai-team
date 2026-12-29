// Hàm thuần: chuẩn hóa chữ (mục 6.1) và kiểm danh sách nhập (mục 6.5). Chỉ dùng tên mẫu.
import { describe, expect, it } from 'vitest';
import { MAU_TEN_DANG_NHAP, boDau, chuanHoaTen, chuanHoaTenDangNhap, khoaTen, laTenDangNhapHopLe, taoTenDangNhapTuTen } from '@/core/chuan-hoa';
import { GHI_CHU_KHAC_THONG_TIN, kiemTraDanhSach, laCoCap, tachMucViecRieng } from '@/core/nhap-danh-sach';
import type { AnhChupHeThong, DongTho } from '@/core/nhap-danh-sach';
import { dauNgayVN, dauThoiGianTep, dinhDangGio, dinhDangNgay } from '@/core/thoi-gian';

const XA = 'Xã, phường';
const SO = 'Sở, ngành';
const CQ = 'Cơ quan có việc riêng';

function dong(soDong: number, d: Partial<Omit<DongTho, 'soDong'>>): DongTho {
  return { soDong, tenDonVi: null, loaiDonVi: XA, tenDangNhap: null, mucViecRieng: null, bieuSoRieng: null, capTaiKhoan: 'Có', ...d };
}
const RONG: AnhChupHeThong = { donVi: [], tenDangNhap: [] };
const maLoi = (kq: ReturnType<typeof kiemTraDanhSach>, i = 0): string[] => kq.dong[i]!.loi.map((l) => l.ma);

describe('chuanHoaTen, boDau', () => {
  it('NFC, bỏ khoảng trắng hai đầu, gộp khoảng trắng', () => {
    expect(chuanHoaTen('  Xã   Mẫu \t 01 \n')).toBe('Xã Mẫu 01');
    expect(chuanHoaTen('Xã Mẫu'.normalize('NFD'))).toBe('Xã Mẫu'.normalize('NFC'));
    expect(chuanHoaTen('Xã\u00a0Mẫu')).toBe('Xã Mẫu');
  });

  it('bỏ dấu, đ → d, chữ thường', () => {
    expect(boDau('Phường Mẫu Đông Ấp 03')).toBe('phuong mau dong ap 03');
    expect(boDau('ĐƯỜNG')).toBe('duong');
  });
});

describe('khoaTen: so trùng tên đơn vị', () => {
  it('hai kiểu đặt dấu thanh của vần oa, oe, uy là một tên', () => {
    const cap: [string, string][] = [
      ['Xã Mẫu Hoà', 'Xã Mẫu Hòa'],
      ['Phường Mẫu Thuỷ', 'Phường Mẫu Thủy'],
      ['Uỷ ban Mẫu', 'Ủy ban Mẫu'],
      ['Xã Mẫu Khoẻ', 'Xã Mẫu Khỏe'],
      ['Xã Mẫu Hoạ', 'Xã Mẫu Họa'],
      ['Xã Mẫu Tuỵ', 'Xã Mẫu Tụy'],
      ['Xã Mẫu Hoá 02', 'Xã Mẫu Hóa 02'],
      ['XÃ MẪU HOÀ', 'xã mẫu hòa'],
    ];
    for (const [a, b] of cap) {
      expect(a).not.toBe(b);
      expect(khoaTen(a), `${a} / ${b}`).toBe(khoaTen(b));
      expect(khoaTen(a.normalize('NFD'))).toBe(khoaTen(b.normalize('NFC')));
    }
  });

  it('không phân biệt hoa thường, khoảng trắng thừa, dạng Unicode', () => {
    expect(khoaTen('  XÃ   MẪU 01 ')).toBe(khoaTen('xã mẫu 01'));
    expect(khoaTen('Xã Mẫu 01'.normalize('NFD'))).toBe(khoaTen('Xã Mẫu 01'));
  });

  it('GIỮ dấu: hai tên chỉ khác dấu là hai đơn vị khác nhau', () => {
    const khac: [string, string][] = [
      ['Xã Mẫu Tân', 'Xã Mẫu Tấn'],
      ['Xã Mẫu Hoa', 'Xã Mẫu Hoà'],
      ['Xã Mẫu Hoà', 'Xã Mẫu Hoá'],
      ['Xã Mẫu Dong', 'Xã Mẫu Đông'],
      ['Xã Mẫu Thuy', 'Xã Mẫu Thuỷ'],
    ];
    for (const [a, b] of khac) expect(khoaTen(a), `${a} / ${b}`).not.toBe(khoaTen(b));
  });

  it('vần có chữ theo sau ("hoàn", "hoằng", "thuyền") không bị đổi thành tên khác', () => {
    for (const s of ['Xã Mẫu Hoàn', 'Xã Mẫu Hoằng', 'Xã Mẫu Thuyền', 'Xã Mẫu Toàn', 'Xã Mẫu Quyết']) {
      expect(khoaTen(s)).toBe(s.toLowerCase().normalize('NFC'));
    }
    expect(khoaTen('Xã Mẫu Hoàn')).not.toBe(khoaTen('Xã Mẫu Hoà n'));
  });
});

describe('Tên đăng nhập', () => {
  it('chuẩn hóa: bỏ khoảng trắng hai đầu, chữ thường', () => {
    expect(chuanHoaTenDangNhap('  DUX_Mau01 ')).toBe('dux_mau01');
  });

  it('mẫu hợp lệ: 3 đến 50 ký tự a-z 0-9 . _ -, bắt đầu bằng chữ hoặc số', () => {
    expect(MAU_TEN_DANG_NHAP.source).toBe('^[a-z0-9][a-z0-9._-]{2,49}$');
    for (const s of ['abc', 'dux_mau01', 'bnc_nguyen.van-a', '1ab', 'a'.repeat(50)]) expect(laTenDangNhapHopLe(s), s).toBe(true);
    for (const s of ['ab', '', '_abc', '-abc', '.abc', 'Abc', 'xã_mẫu', 'a b c', 'a'.repeat(51), 'abc\n', 'abc/def', "abc'--", 'abc<', 'ab%c']) {
      expect(laTenDangNhapHopLe(s), JSON.stringify(s)).toBe(false);
    }
  });

  it('tự tạo từ tên đơn vị: bỏ dấu, bỏ mọi ký tự ngoài a-z0-9, tối đa 50, không gắn tiền tố', () => {
    expect(taoTenDangNhapTuTen('Xã Mẫu Đông 01')).toBe('xamaudong01');
    expect(taoTenDangNhapTuTen('Sở Mẫu A - B (thử)')).toBe('somauabthu');
    expect(taoTenDangNhapTuTen('Đ1')).toBeNull();
    expect(taoTenDangNhapTuTen('!!!')).toBeNull();
    expect(taoTenDangNhapTuTen(`Xã Mẫu ${'a'.repeat(80)}`)).toHaveLength(50);
    expect(laTenDangNhapHopLe(taoTenDangNhapTuTen('<script>alert(1)</script> Xã Mẫu')!)).toBe(true);
  });
});

describe('Thời gian theo giờ Việt Nam', () => {
  it('ngày dd/mm/yyyy, giờ HH:mm, dấu thời gian tên tệp', () => {
    const d = new Date('2026-12-31T18:05:00.000Z'); // 01/01/2027 01:05 giờ Việt Nam
    expect(dinhDangNgay(d)).toBe('01/01/2027');
    expect(dinhDangGio(d)).toBe('01:05');
    expect(dauThoiGianTep(d)).toBe('20270101-0105');
  });

  it('dauNgayVN: chỉ nhận ngày có thật dạng yyyy-mm-dd', () => {
    expect(dauNgayVN('2027-01-01')!.toISOString()).toBe('2026-12-31T17:00:00.000Z');
    for (const s of ['2027-02-30', '2027-13-01', '01/01/2027', '2027-1-1', '', '2027-01-01T00:00', "2027-01-01' OR 1=1"]) {
      expect(dauNgayVN(s), s).toBeNull();
    }
  });
});

describe('kiemTraDanhSach: bốn trạng thái dòng', () => {
  it('SE_TAO: dòng hợp lệ', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'dux_mau01' })], RONG);
    expect(kq.dong[0]!.trangThai).toBe('SE_TAO');
    expect(kq.dem).toEqual({ tongDong: 1, seTao: 1, daCo: 0, khongCap: 0, loi: 0 });
    expect(kq.seTao).toEqual([{ soDong: 2, ten: 'Xã Mẫu 01', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null, tenDangNhap: 'dux_mau01' }]);
  });

  it('KHONG_CAP: "Cấp tài khoản" khác "Có"; không kiểm lỗi các cột khác, không tạo gì', () => {
    const rac = { tenDonVi: null, loaiDonVi: 'Loại lạ', tenDangNhap: 'Tên Có Dấu', mucViecRieng: 'IV.99', bieuSoRieng: 'Lạ' };
    const kq = kiemTraDanhSach(
      [dong(2, { ...rac, capTaiKhoan: 'Cần xác nhận' }), dong(3, { ...rac, capTaiKhoan: 'Không' }), dong(4, { ...rac, capTaiKhoan: null }), dong(5, { ...rac, capTaiKhoan: 'Có thể' }), dong(6, { ...rac, capTaiKhoan: 'Co' })],
      RONG,
    );
    expect(kq.dong.map((d) => d.trangThai)).toEqual(['KHONG_CAP', 'KHONG_CAP', 'KHONG_CAP', 'KHONG_CAP', 'KHONG_CAP']);
    expect(kq.dong.every((d) => d.loi.length === 0)).toBe(true);
    expect(kq.seTao).toEqual([]);
    expect(kq.dem.khongCap).toBe(5);
  });

  it('"Có" không phân biệt hoa thường, khoảng trắng, dạng Unicode', () => {
    for (const s of ['Có', 'có', 'CÓ', ' Có ', 'Có'.normalize('NFD')]) expect(laCoCap(s), JSON.stringify(s)).toBe(true);
    for (const s of ['Co', 'Không', '', 'Có.', 'x', null]) expect(laCoCap(s), JSON.stringify(s)).toBe(false);
  });

  it('DA_CO: đơn vị cùng tên đã có và tên đăng nhập khớp (hoặc ô trống); không phải lỗi', () => {
    const heThong: AnhChupHeThong = {
      donVi: [{ ten: 'Xã Mẫu Hoà', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null, tenDangNhap: 'dux_mauhoa' }],
      tenDangNhap: ['dux_mauhoa', 'quantri'],
    };
    const kq = kiemTraDanhSach(
      [
        dong(2, { tenDonVi: 'Xã Mẫu Hoà', tenDangNhap: 'dux_mauhoa' }),
        dong(3, { tenDonVi: 'xã mẫu hòa', tenDangNhap: null }),
        dong(4, { tenDonVi: 'Xã Mẫu Hòa', tenDangNhap: 'DUX_MauHoa' }),
      ],
      heThong,
    );
    // Dòng 3 và 4 trùng tên với dòng 2 trong tệp nhưng đều là "đã có": bỏ qua, không báo lỗi.
    expect(kq.dong.map((d) => d.trangThai)).toEqual(['DA_CO', 'DA_CO', 'DA_CO']);
    expect(kq.dong.map((d) => d.tenDangNhap)).toEqual(['dux_mauhoa', 'dux_mauhoa', 'dux_mauhoa']);
    expect(kq.dong.every((d) => d.ghiChu.length === 0 && d.loi.length === 0)).toBe(true);
    expect(kq.seTao).toEqual([]);
  });

  it('DA_CO nhưng loại, mục việc riêng, biểu số riêng khác thông tin đang lưu: thêm ghi chú, không tự sửa', () => {
    const heThong: AnhChupHeThong = {
      donVi: [{ ten: 'Cơ quan Mẫu A', loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.4'], bieuSoRieng: 'CONG_AN', tenDangNhap: 'coquan_maua' }],
      tenDangNhap: ['coquan_maua'],
    };
    const goc = { tenDonVi: 'Cơ quan Mẫu A', tenDangNhap: 'coquan_maua', loaiDonVi: CQ, mucViecRieng: 'IV.4', bieuSoRieng: 'Công an' };
    const kq = kiemTraDanhSach(
      [
        dong(2, goc),
        dong(3, { ...goc, loaiDonVi: SO, mucViecRieng: null, bieuSoRieng: null }),
        dong(4, { ...goc, mucViecRieng: 'IV.5' }),
        dong(5, { ...goc, bieuSoRieng: 'Tòa án' }),
        dong(6, { ...goc, bieuSoRieng: null }),
        dong(7, { ...goc, mucViecRieng: 'rác' }),
      ],
      heThong,
    );
    expect(kq.dong.map((d) => d.trangThai)).toEqual(['DA_CO', 'DA_CO', 'DA_CO', 'DA_CO', 'DA_CO', 'DA_CO']);
    expect(kq.dong[0]!.ghiChu).toEqual([]);
    for (const i of [1, 2, 3, 4, 5]) expect(kq.dong[i]!.ghiChu, `dòng ${i + 2}`).toEqual([GHI_CHU_KHAC_THONG_TIN]);
    expect(GHI_CHU_KHAC_THONG_TIN).toBe('Khác thông tin đang lưu, hệ thống không tự sửa');
  });

  it('LOI: có ít nhất một lỗi; dòng lỗi không nằm trong danh sách sẽ tạo', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: null, tenDangNhap: 'dux_mau01' }), dong(3, { tenDonVi: 'Xã Mẫu 02', tenDangNhap: 'dux_mau02' })], RONG);
    expect(kq.dong.map((d) => d.trangThai)).toEqual(['LOI', 'SE_TAO']);
    expect(kq.dem).toEqual({ tongDong: 2, seTao: 1, daCo: 0, khongCap: 0, loi: 1 });
    expect(kq.seTao.map((d) => d.soDong)).toEqual([3]);
  });
});

describe('kiemTraDanhSach: tám mã lỗi của mục 6.5', () => {
  it('THIEU_TEN', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: null, tenDangNhap: 'dux_mau01' })], RONG);
    expect(maLoi(kq)).toEqual(['THIEU_TEN']);
    expect(kq.dong[0]!.loi[0]!.thongBao).toBe('Thiếu tên đơn vị.');
  });

  it('TRUNG_TEN_DANG_NHAP: trùng dòng khác trong tệp (nêu số dòng)', () => {
    const kq = kiemTraDanhSach(
      [dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'dux_mau' }), dong(3, { tenDonVi: 'Xã Mẫu 02', tenDangNhap: 'DUX_MAU' }), dong(4, { tenDonVi: 'Xã Mẫu 03', tenDangNhap: ' dux_mau ' })],
      RONG,
    );
    expect(kq.dong.map((d) => d.trangThai)).toEqual(['LOI', 'LOI', 'LOI']);
    expect(maLoi(kq, 0)).toEqual(['TRUNG_TEN_DANG_NHAP']);
    expect(kq.dong[0]!.loi[0]!.thongBao).toBe('Tên đăng nhập trùng với dòng 3, 4 trong tệp.');
    expect(kq.dong[1]!.loi[0]!.thongBao).toBe('Tên đăng nhập trùng với dòng 2, 4 trong tệp.');
  });

  it('TRUNG_TEN_DANG_NHAP: đã thuộc tài khoản khác trong hệ thống (kể cả tài khoản của Ban)', () => {
    const heThong: AnhChupHeThong = { donVi: [], tenDangNhap: ['quantri', 'bnc_canbo_mau'] };
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'QuanTri' }), dong(3, { tenDonVi: 'Xã Mẫu 02', tenDangNhap: 'bnc_canbo_mau' })], heThong);
    expect(maLoi(kq, 0)).toEqual(['TRUNG_TEN_DANG_NHAP']);
    expect(maLoi(kq, 1)).toEqual(['TRUNG_TEN_DANG_NHAP']);
    expect(kq.dong[0]!.loi[0]!.thongBao).toBe('Tên đăng nhập đã thuộc về một tài khoản khác trong hệ thống.');
  });

  it('SAI_LOAI_DON_VI: không phải một trong ba loại, hoặc để trống', () => {
    for (const loai of ['Xã', 'Phường', 'xa phuong', 'Sở ngành', 'Khác', 'XA_PHUONG', null]) {
      const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'dux_mau01', loaiDonVi: loai })], RONG);
      expect(maLoi(kq), String(loai)).toEqual(['SAI_LOAI_DON_VI']);
    }
    // Đúng chữ, khác hoa thường và khoảng trắng quanh dấu phẩy thì nhận.
    for (const loai of ['xã, phường', 'XÃ, PHƯỜNG', 'Xã,phường', 'Xã ,  phường', 'sở, ngành', 'cơ quan có việc riêng']) {
      const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'dux_mau01', loaiDonVi: loai, mucViecRieng: loai.toLowerCase().startsWith('cơ') ? 'IV.2' : null })], RONG);
      expect(kq.dong[0]!.trangThai, loai).toBe('SE_TAO');
    }
  });

  it('TEN_DANG_NHAP_KHONG_HOP_LE: có dấu, có khoảng trắng, quá ngắn, quá dài, ký tự lạ', () => {
    for (const ten of ['xã_mẫu', 'dux mau', 'ab', 'a'.repeat(51), '-dux', 'dux/mau', "dux'--", '<b>dux</b>']) {
      const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: ten })], RONG);
      expect(maLoi(kq), ten).toEqual(['TEN_DANG_NHAP_KHONG_HOP_LE']);
      expect(kq.dong[0]!.trangThai).toBe('LOI');
    }
  });

  it('TEN_DANG_NHAP_KHONG_HOP_LE: ô trống mà không tự tạo được tên từ tên đơn vị', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Đ 1', tenDangNhap: null })], RONG);
    expect(maLoi(kq)).toEqual(['TEN_DANG_NHAP_KHONG_HOP_LE']);
    expect(kq.dong[0]!.loi[0]!.thongBao).toMatch(/Không tự tạo được tên đăng nhập/);
  });

  it('TRUNG_TEN_DON_VI: trùng dòng khác trong tệp, kể cả khác kiểu đặt dấu thanh, hoa thường, khoảng trắng', () => {
    const kq = kiemTraDanhSach(
      [dong(2, { tenDonVi: 'Xã Mẫu Hoà', tenDangNhap: 'dux_a' }), dong(3, { tenDonVi: 'xã  mẫu hòa', tenDangNhap: 'dux_b' }), dong(4, { tenDonVi: 'Xã Mẫu Hoá', tenDangNhap: 'dux_c' })],
      RONG,
    );
    expect(maLoi(kq, 0)).toEqual(['TRUNG_TEN_DON_VI']);
    expect(maLoi(kq, 1)).toEqual(['TRUNG_TEN_DON_VI']);
    expect(kq.dong[0]!.loi[0]!.thongBao).toBe('Tên đơn vị trùng với dòng 3 trong tệp.');
    // "Hoá" (sắc) khác "Hoà" (huyền): là đơn vị khác.
    expect(kq.dong[2]!.trangThai).toBe('SE_TAO');
  });

  it('TRUNG_TEN_DON_VI: đơn vị đã có trong hệ thống với tên đăng nhập khác, hoặc chưa có tài khoản', () => {
    const heThong: AnhChupHeThong = {
      donVi: [
        { ten: 'Xã Mẫu 01', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null, tenDangNhap: 'dux_mau01' },
        { ten: 'Xã Mẫu 02', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null, tenDangNhap: null },
      ],
      tenDangNhap: ['dux_mau01'],
    };
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'dux_khac' }), dong(3, { tenDonVi: 'Xã Mẫu 02', tenDangNhap: 'dux_mau02' }), dong(4, { tenDonVi: 'Xã Mẫu 02' })], heThong);
    expect(maLoi(kq, 0)).toEqual(['TRUNG_TEN_DON_VI']);
    expect(kq.dong[0]!.loi[0]!.thongBao).toBe('Đơn vị này đã có trong hệ thống với tên đăng nhập khác (dux_mau01).');
    expect(maLoi(kq, 1)).toContain('TRUNG_TEN_DON_VI');
    expect(maLoi(kq, 2)).toContain('TRUNG_TEN_DON_VI');
    expect(kq.seTao).toEqual([]);
  });

  it('TEN_QUA_DAI: tên đơn vị dài hơn 200 ký tự', () => {
    const vua = `Xã Mẫu ${'a'.repeat(193)}`;
    expect([...vua]).toHaveLength(200);
    expect(kiemTraDanhSach([dong(2, { tenDonVi: vua, tenDangNhap: 'dux_dai' })], RONG).dong[0]!.trangThai).toBe('SE_TAO');
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: `${vua}b`, tenDangNhap: 'dux_dai' })], RONG);
    expect(maLoi(kq)).toEqual(['TEN_QUA_DAI']);
  });

  it('SAI_MUC_VIEC_RIENG: không tách được thành IV.1 đến IV.13', () => {
    for (const muc of ['IV.14', 'IV.0', 'V.1', 'IV', 'IV.1 IV.2', 'IV.1 va IV.2', 'IV.1 và', 'mục 7', 'IV.1.2', 'IV.-1', '7']) {
      const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Cơ quan Mẫu A', tenDangNhap: 'coquan_maua', loaiDonVi: CQ, mucViecRieng: muc })], RONG);
      expect(maLoi(kq), muc).toEqual(['SAI_MUC_VIEC_RIENG']);
    }
  });

  it('SAI_MUC_VIEC_RIENG: có mục việc riêng mà loại không phải "Cơ quan có việc riêng"; hoặc là cơ quan có việc riêng mà để trống', () => {
    for (const loai of [XA, SO]) {
      const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'dux_mau01', loaiDonVi: loai, mucViecRieng: 'IV.7' })], RONG);
      expect(maLoi(kq), loai).toEqual(['SAI_MUC_VIEC_RIENG']);
    }
    const trong = kiemTraDanhSach([dong(2, { tenDonVi: 'Cơ quan Mẫu A', tenDangNhap: 'coquan_maua', loaiDonVi: CQ, mucViecRieng: null })], RONG);
    expect(maLoi(trong)).toEqual(['SAI_MUC_VIEC_RIENG']);
    expect(trong.dong[0]!.loi[0]!.thongBao).toBe('Cơ quan có việc riêng phải ghi mục việc riêng.');
  });

  it('mục việc riêng hợp lệ: ngăn bằng "và", dấu phẩy, chấm phẩy; bỏ mục lặp; giữ thứ tự', () => {
    expect(tachMucViecRieng('IV.7 và IV.1')).toEqual(['IV.7', 'IV.1']);
    expect(tachMucViecRieng('IV.7, IV.1;IV.13')).toEqual(['IV.7', 'IV.1', 'IV.13']);
    expect(tachMucViecRieng('iv.7 VÀ IV. 1')).toEqual(['IV.7', 'IV.1']);
    expect(tachMucViecRieng('IV.2, IV.2')).toEqual(['IV.2']);
    for (let i = 1; i <= 13; i++) expect(tachMucViecRieng(`IV.${i}`)).toEqual([`IV.${i}`]);
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Cơ quan Mẫu A', tenDangNhap: 'coquan_maua', loaiDonVi: CQ, mucViecRieng: 'IV.7 và IV.1' })], RONG);
    expect(kq.seTao[0]!.mucViecRieng).toEqual(['IV.7', 'IV.1']);
  });

  it('SAI_BIEU_SO_RIENG: không phải Công an, Viện Kiểm sát, Tòa án; hoặc loại không phải "Cơ quan có việc riêng"', () => {
    const goc = { tenDonVi: 'Cơ quan Mẫu A', tenDangNhap: 'coquan_maua', loaiDonVi: CQ, mucViecRieng: 'IV.4' };
    for (const bs of ['Quân đội', 'CA', 'Cong an', 'CONG_AN', 'Tòa']) {
      expect(maLoi(kiemTraDanhSach([dong(2, { ...goc, bieuSoRieng: bs })], RONG)), bs).toEqual(['SAI_BIEU_SO_RIENG']);
    }
    const map: [string, string][] = [['Công an', 'CONG_AN'], ['viện kiểm sát', 'VIEN_KIEM_SAT'], ['TÒA ÁN', 'TOA_AN'], ['Toà án', 'TOA_AN']];
    for (const [bs, ma] of map) {
      const kq = kiemTraDanhSach([dong(2, { ...goc, bieuSoRieng: bs })], RONG);
      expect(kq.seTao[0]!.bieuSoRieng, bs).toBe(ma);
    }
    const saiLoai = kiemTraDanhSach([dong(2, { tenDonVi: 'Sở Mẫu A', tenDangNhap: 'so_maua', loaiDonVi: SO, bieuSoRieng: 'Công an' })], RONG);
    expect(maLoi(saiLoai)).toEqual(['SAI_BIEU_SO_RIENG']);
  });

  it('một dòng có thể mang nhiều lỗi cùng lúc; loại đã sai thì không báo lỗi dây chuyền theo loại', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: null, loaiDonVi: 'Lạ', tenDangNhap: 'Tên Sai', mucViecRieng: 'IV.99', bieuSoRieng: 'Lạ' })], RONG);
    expect(maLoi(kq).sort()).toEqual(['SAI_BIEU_SO_RIENG', 'SAI_LOAI_DON_VI', 'SAI_MUC_VIEC_RIENG', 'TEN_DANG_NHAP_KHONG_HOP_LE', 'THIEU_TEN']);
    const chiLoai = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu 01', loaiDonVi: 'Lạ', tenDangNhap: 'dux_mau01', mucViecRieng: 'IV.7', bieuSoRieng: 'Công an' })], RONG);
    expect(maLoi(chiLoai)).toEqual(['SAI_LOAI_DON_VI']);
  });

  it('mỗi lỗi có câu tiếng Việt', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: null, loaiDonVi: 'Lạ', tenDangNhap: 'Tên Sai', mucViecRieng: 'IV.99', bieuSoRieng: 'Lạ' })], RONG);
    for (const l of kq.dong[0]!.loi) {
      expect(l.thongBao.length).toBeGreaterThan(10);
      expect(l.thongBao).toMatch(/[àáạảãâăđêôơưéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹấầậẩẫắằặẳẵếềệểễốồộổỗớờợởỡứừựửữ]/i);
    }
  });
});

describe('kiemTraDanhSach: tên đăng nhập để trống thì tự tạo, trùng thì thêm số', () => {
  it('tự tạo từ tên đơn vị, đánh dấu tenDangNhapTuTao', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu Đông' })], RONG);
    expect(kq.dong[0]).toMatchObject({ trangThai: 'SE_TAO', tenDangNhap: 'xamaudong', tenDangNhapTuTao: true });
    expect(kq.seTao[0]!.tenDangNhap).toBe('xamaudong');
  });

  it('hai đơn vị khác nhau cho ra cùng tên không dấu: dòng sau thêm 2, 3...', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu Tân' }), dong(3, { tenDonVi: 'Xã Mẫu Tấn' }), dong(4, { tenDonVi: 'Xã Mẫu Tần' })], RONG);
    expect(kq.dong.map((d) => d.tenDangNhap)).toEqual(['xamautan', 'xamautan2', 'xamautan3']);
    expect(kq.dong.every((d) => d.trangThai === 'SE_TAO' && d.tenDangNhapTuTao)).toBe(true);
    expect(new Set(kq.seTao.map((d) => d.tenDangNhap)).size).toBe(3);
  });

  it('trùng với tên đã có trong hệ thống thì thêm số', () => {
    const heThong: AnhChupHeThong = { donVi: [], tenDangNhap: ['xamautan', 'xamautan2'] };
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu Tân' })], heThong);
    expect(kq.dong[0]!.tenDangNhap).toBe('xamautan3');
  });

  it('tên ghi sẵn được xử lý trước: tên tự tạo tránh cả tên ghi sẵn ở dòng ĐỨNG SAU', () => {
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: 'Xã Mẫu Tân' }), dong(3, { tenDonVi: 'Xã Mẫu Khác', tenDangNhap: 'xamautan' }), dong(4, { tenDonVi: 'Xã Mẫu Nữa', tenDangNhap: 'XaMauTan2' })], RONG);
    expect(kq.dong.map((d) => [d.trangThai, d.tenDangNhap, d.tenDangNhapTuTao])).toEqual([
      ['SE_TAO', 'xamautan3', true],
      ['SE_TAO', 'xamautan', false],
      ['SE_TAO', 'xamautan2', false],
    ]);
  });

  it('tên dài 50 ký tự mà trùng: cắt bớt để vừa số thêm vào, vẫn hợp lệ', () => {
    const ten = `Xã Mẫu ${'a'.repeat(60)}`;
    const kq = kiemTraDanhSach([dong(2, { tenDonVi: ten }), dong(3, { tenDonVi: `${ten}b` })], RONG);
    const [a, b] = kq.dong.map((d) => d.tenDangNhap!);
    expect(a).toHaveLength(50);
    expect(b).toHaveLength(50);
    expect(b!.endsWith('2')).toBe(true);
    expect(a).not.toBe(b);
    expect(laTenDangNhapHopLe(b!)).toBe(true);
  });

  it('kết quả không phụ thuộc lần chạy: cùng đầu vào cho cùng đầu ra (để so lại lúc thực hiện)', () => {
    const tho = [dong(2, { tenDonVi: 'Xã Mẫu Tân' }), dong(3, { tenDonVi: 'Xã Mẫu Tấn' }), dong(4, { tenDonVi: 'Xã Mẫu 01', tenDangNhap: 'dux_mau01' })];
    expect(kiemTraDanhSach(tho, RONG)).toEqual(kiemTraDanhSach(tho, RONG));
  });

  it('nhiều dòng trùng nhau: câu báo chỉ nêu vài dòng đầu (kết quả không phình theo bình phương)', () => {
    const tho = Array.from({ length: 300 }, (_, i) => dong(i + 2, { tenDonVi: `Xã Mẫu ${i}`, tenDangNhap: 'dux_trung' }));
    const kq = kiemTraDanhSach(tho, RONG);
    expect(kq.dem.loi).toBe(300);
    expect(kq.dong[0]!.loi[0]!.thongBao).toBe('Tên đăng nhập trùng với dòng 3, 4, 5, 6, 7 và 294 dòng khác trong tệp.');
    expect(JSON.stringify(kq).length).toBeLessThan(200_000);
  });
});
