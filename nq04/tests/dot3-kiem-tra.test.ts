// Đợt 3, kiểm tra số liệu tự động theo mục 9 của đặc tả (ARCHITECTURE.md 18.3.4, 18.3.5, 18.8 điểm 7):
// tám điều chặn C1 đến C8 (mỗi điều có ca đạt và ca chặn), bốn cảnh báo W1 đến W4 ở đúng ngưỡng và sát ngưỡng,
// ngưỡng lấy từ cấu hình. Phần đầu thử hàm thuần (trình duyệt và máy chủ dùng chung); phần sau đi qua API thật,
// vì chỉ máy chủ mới là nơi chặn.
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  khoaSoBaoCao,
  kiemTraBaoCao,
  laKyTruocCuoiQuy,
  laSoBaoCaoDu,
  laSoDienThoai,
  laTangGiamManh,
  phanSoBaoCao,
  tinhSoTuTinh,
} from '@/core/bao-cao';
import type { BaoCaoXet } from '@/core/bao-cao';
import { NGUONG_MAC_DINH, canhBaoSoCao, laSoCao, trungVi } from '@/core/canh-bao';
import type { BaoCaoChoXacNhan, BaoCaoQuy, ViecChiTiet } from '@/core/kieu';
import { doi, guiHoanThanh, idNhiemVu, pdfMau, traLaiViec, xacNhanViec } from './helpers/dot-2';
import {
  chiTiet422,
  datBaoCaoKhac,
  datNenDaXacNhan,
  datNgayNghiepVu,
  datNguong,
  dienDu,
  dienVaGui,
  ganTepBaoCao,
  guiBaoCao,
  guiVaXacNhan,
  khoiTaoDot3,
  layBaoCao,
  luuBaoCao,
  maKiem,
  moKy,
  thanLuu,
  traLaiBaoCao,
  veNgayThat,
  veNguongGoc,
  xacNhanBaoCao,
  xemBaoCao,
} from './helpers/dot-3';
import type { GiaTriO, KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

// ---------- Hàm thuần ----------

const O: Record<string, { kieu: 'DEM' | 'TIEN'; donViTinh: string }> = {
  S01: { kieu: 'DEM', donViTinh: 'Cuộc' },
  S02: { kieu: 'DEM', donViTinh: 'Vụ việc' },
  S03: { kieu: 'DEM', donViTinh: 'Người' },
  S04: { kieu: 'DEM', donViTinh: 'Người' },
  S05: { kieu: 'DEM', donViTinh: 'Người' },
  S06: { kieu: 'DEM', donViTinh: 'Lượt' },
  S07: { kieu: 'TIEN', donViTinh: 'Triệu đồng' },
  S08: { kieu: 'TIEN', donViTinh: 'Triệu đồng' },
  S09: { kieu: 'DEM', donViTinh: 'Đơn' },
  S10: { kieu: 'DEM', donViTinh: 'Đơn' },
  S11: { kieu: 'DEM', donViTinh: 'Đơn' },
  S12: { kieu: 'DEM', donViTinh: 'Buổi' },
};

interface Sua {
  so?: Record<string, GiaTriO>;
  truoc?: Record<string, number | null>;
  /** [còn phải thu hồi đầu quý (nghìn đồng), đơn tồn đầu quý]. */
  dau?: [number | null, number | null];
  soBaoCao?: string | null;
  ngayKy?: string | null;
  nguoiLapHoTen?: string | null;
  nguoiLapSdt?: string | null;
  coTep?: boolean;
  ngayGui?: string;
}

/** Báo cáo quý I/2027 đủ điều kiện gửi (mọi ô bằng 0), gửi ngày 05/4/2027; thay bằng những gì `sua` nêu. */
function xet(sua: Sua = {}): BaoCaoXet {
  const [thuHoi, don] = sua.dau ?? [1_000_000, 4];
  const soLieu = Object.entries(O).map(([ma, o]) => {
    const v: GiaTriO = sua.so && ma in sua.so ? sua.so[ma]! : 0;
    const quyTruoc = sua.truoc?.[ma] ?? null;
    const chiTieu = { ma, ...o };
    if (v === null) return { chiTieu, giaTri: null, chuaCoSoLieu: false, lyDoTrong: null, quyTruoc };
    if (typeof v === 'number') return { chiTieu, giaTri: v, chuaCoSoLieu: false, lyDoTrong: null, quyTruoc };
    return { chiTieu, giaTri: null, chuaCoSoLieu: true, lyDoTrong: v.lyDo, quyTruoc };
  });
  const soDau = (giaTri: number | null) => ({ giaTri, tamTinhVi: [], chuaTinhDuocVi: giaTri === null ? 'Chưa có số đầu quý (mẫu).' : null });
  const chon = <K extends keyof Sua>(k: K, macDinh: NonNullable<Sua[K]>) => (k in sua ? sua[k] : macDinh);
  return {
    ky: { tuNgay: '2027-01-01', denNgay: '2027-03-31' },
    soLieu,
    soTuTinh: tinhSoTuTinh(soLieu, { thuHoi: soDau(thuHoi), don: soDau(don) }),
    soBaoCao: chon('soBaoCao', '31-BC/ĐU') as string | null,
    ngayKy: chon('ngayKy', '2027-03-31') as string | null,
    nguoiLapHoTen: chon('nguoiLapHoTen', 'Người lập (mẫu)') as string | null,
    nguoiLapSdt: chon('nguoiLapSdt', '0000000001') as string | null,
    coTep: sua.coTep ?? true,
    ngayGui: sua.ngayGui ?? '2027-04-05',
  };
}
const loiCua = (sua: Sua = {}): string[] => kiemTraBaoCao(xet(sua)).loi.map((m) => `${m.ma}:${m.o}`).sort();
const cauLoiCua = (sua: Sua): string[] => kiemTraBaoCao(xet(sua)).loi.map((m) => m.thongBao);
const canhBaoCua = (sua: Sua = {}, nguong = NGUONG_MAC_DINH): string[] =>
  kiemTraBaoCao(xet(sua), nguong).canhBao.map((m) => `${m.ma}:${m.o}`).sort();

describe('Tám điều chặn của mục 9 (hàm thuần kiemTraBaoCao): mỗi điều có ca đạt và ca chặn', () => {
  it('báo cáo đủ điều kiện: không lỗi, không cảnh báo', () => {
    expect(kiemTraBaoCao(xet())).toEqual({ loi: [], canhBao: [] });
  });

  it('C1: số âm, số lẻ ở ô đếm, số lẻ dưới nghìn đồng ở ô tiền, không phải số, quá giới hạn', () => {
    expect(cauLoiCua({ so: { S01: -1 } })).toEqual(['S01: ô đếm chỉ nhận số nguyên không âm.']);
    expect(loiCua({ so: { S01: 1.5 } })).toEqual(['C1:S01']);
    expect(loiCua({ so: { S09: 0.1 } })).toEqual(['C1:S09']);
    expect(loiCua({ so: { S01: Number.NaN } })).toEqual(['C1:S01']);
    expect(loiCua({ so: { S01: Number.POSITIVE_INFINITY } })).toEqual(['C1:S01']);
    expect(cauLoiCua({ so: { S07: -1 } })).toEqual(['S07: ô tiền chỉ nhận số không âm, tối đa 3 chữ số sau dấu phẩy.']);
    expect(loiCua({ so: { S07: 0.5 } })).toEqual(['C1:S07']);
    expect(cauLoiCua({ so: { S01: 10_000_000 } })).toEqual(['S01: số tối đa là 9.999.999.']);
    expect(cauLoiCua({ so: { S07: 1_000_000_000_000 } })).toEqual(['S07: số tiền tối đa là 999.999.999,999 triệu đồng.']);
    // Ca đạt: 0, số nguyên, đúng giới hạn trên.
    expect(loiCua({ dau: [0, 0], so: { S01: 0, S02: 9_999_999, S07: 999_999_999_999, S08: 1 } })).toEqual([]);
  });

  it('C2: S04 hoặc S05 lớn hơn S03; S10 lớn hơn S09; bằng nhau thì đạt', () => {
    expect(cauLoiCua({ so: { S03: 2, S04: 3 } })).toEqual(['S04 (3 người) lớn hơn S03 (2 người).']);
    expect(cauLoiCua({ so: { S03: 2, S05: 3 } })).toEqual(['S05 (3 người) lớn hơn S03 (2 người).']);
    expect(loiCua({ so: { S03: 2, S04: 3, S05: 3 } })).toEqual(['C2:S04', 'C2:S05']);
    expect(cauLoiCua({ so: { S09: 4, S10: 5 } })).toEqual(['S10 (5 đơn) lớn hơn S09 (4 đơn).']);
    expect(loiCua({ so: { S03: 0, S04: 1 } })).toEqual(['C2:S04']);
    // Ca đạt.
    expect(loiCua({ so: { S03: 2, S04: 2, S05: 2, S09: 4, S10: 4 } })).toEqual([]);
    expect(loiCua({ so: { S03: 5, S04: 3, S05: 4, S09: 9, S10: 0 } })).toEqual([]);
    // S04 + S05 được phép lớn hơn S03 (một người vừa bị kỷ luật vừa bị chuyển): đặc tả chỉ so từng ô với S03.
    expect(loiCua({ so: { S03: 5, S04: 5, S05: 5 } })).toEqual([]);
  });

  it('C3: còn phải thu hồi cuối quý hoặc đơn tồn cuối quý nhỏ hơn 0; bằng 0 thì đạt; câu báo ghi rõ phép tính', () => {
    expect(cauLoiCua({ dau: [1_000_000, 4], so: { S09: 2, S11: 9 } })).toEqual([
      'Đơn tồn cuối quý nhỏ hơn 0: đầu quý 4 + S09 2 \u2212 S11 9 = \u22123.',
    ]);
    expect(cauLoiCua({ dau: [1_000_000, 4], so: { S07: 0, S08: 1_500_000 } })).toEqual([
      'Còn phải thu hồi cuối quý nhỏ hơn 0: đầu quý 1.000 + S07 0 \u2212 S08 1.500 = \u2212500 triệu đồng.',
    ]);
    expect(loiCua({ dau: [0, 0], so: { S08: 1, S11: 1 } })).toEqual(['C3:S08', 'C3:S11']);
    // Lệch đúng một nghìn đồng cũng chặn.
    expect(loiCua({ dau: [1_000_000, 4], so: { S07: 500, S08: 1_000_501 } })).toEqual(['C3:S08']);
    // Ca đạt: vừa đúng bằng 0.
    expect(loiCua({ dau: [1_000_000, 4], so: { S07: 500, S08: 1_000_500, S09: 2, S11: 6 } })).toEqual([]);
  });

  it('C4: ô để trống, hoặc chọn "Chưa có số liệu" mà không ghi lý do; có lý do thì đạt', () => {
    expect(cauLoiCua({ so: { S02: null } })).toEqual(["S02 đang để trống. Nhập số (kể cả 0) hoặc chọn 'Chưa có số liệu' và ghi lý do."]);
    expect(cauLoiCua({ so: { S02: { lyDo: null } } })).toEqual(["S02 đang chọn 'Chưa có số liệu' nhưng chưa ghi lý do."]);
    expect(loiCua({ so: { S02: { lyDo: '' } } })).toEqual(['C4:S02']);
    // Lý do chỉ gồm khoảng trắng (dấu cách, tab, xuống dòng, dấu cách không ngắt) là chưa ghi lý do, ngay ở phép kiểm
    // thuần mà trình duyệt dùng khi gõ, không đợi tới lúc lưu nháp (18.15 điểm 14, ghi chú INFO-47 của lượt 1).
    for (const trang of [' ', '   ', '\t', ' \n ', '\r\n', '\u00a0', ' \u00a0\t\n ']) {
      expect(cauLoiCua({ so: { S02: { lyDo: trang } } }), JSON.stringify(trang)).toEqual(["S02 đang chọn 'Chưa có số liệu' nhưng chưa ghi lý do."]);
    }
    // Có chữ, dù có khoảng trắng bao quanh, thì đạt.
    expect(loiCua({ so: { S02: { lyDo: '  Chờ đối chiếu (mẫu).  ' } } })).toEqual([]);
    expect(loiCua({ so: { S01: null, S07: null, S12: null } })).toEqual(['C4:S01', 'C4:S07', 'C4:S12']);
    // Ca đạt; số 0 là số, không phải ô trống.
    expect(loiCua({ so: { S02: { lyDo: 'Chờ đối chiếu (mẫu).' } } })).toEqual([]);
    expect(loiCua({ so: { S02: 0 } })).toEqual([]);
  });

  it('C5: thiếu tệp báo cáo đã ký số, thiếu họ tên hoặc số điện thoại người lập', () => {
    expect(cauLoiCua({ coTep: false })).toEqual(['Chưa có tệp báo cáo đã ký số (PDF).']);
    expect(cauLoiCua({ nguoiLapHoTen: null })).toEqual(['Chưa ghi họ tên người lập.']);
    expect(loiCua({ nguoiLapHoTen: '   ' })).toEqual(['C5:nguoiLapHoTen']);
    expect(cauLoiCua({ nguoiLapSdt: null })).toEqual(['Chưa ghi số điện thoại người lập.']);
    for (const sai of ['12345678', '123456789012', 'abc', '000000000a', '(000) 000 0001']) {
      expect(cauLoiCua({ nguoiLapSdt: sai }), sai).toEqual(['Số điện thoại người lập chưa đúng: cần từ 9 đến 11 chữ số.']);
    }
    expect(loiCua({ coTep: false, nguoiLapHoTen: null, nguoiLapSdt: null })).toEqual(['C5:nguoiLapHoTen', 'C5:nguoiLapSdt', 'C5:tep']);
    // Ca đạt.
    for (const dung of ['000000001', '0000000001', '00000000001', '000.000.0001', '000 000 0001', '+84000000001', '000-000-0001']) {
      expect(loiCua({ nguoiLapSdt: dung }), dung).toEqual([]);
      expect(laSoDienThoai(dung), dung).toBe(true);
    }
  });

  it('C6: thiếu số báo cáo hoặc ngày ký; số báo cáo không có ký hiệu ("31" thay cho "31-BC/ĐU")', () => {
    expect(cauLoiCua({ soBaoCao: null })).toEqual(['Chưa ghi số báo cáo.']);
    expect(loiCua({ soBaoCao: '  ' })).toEqual(['C6:soBaoCao']);
    for (const sai of ['31', '31-', '31/', '31-123', '31 - 2027', 'BC/ĐU', '-BC/ĐU', '31 BC/ĐU', '1234567-BC/ĐU', 'số 31-BC/ĐU']) {
      expect(cauLoiCua({ soBaoCao: sai }), sai).toEqual(['Số báo cáo phải ghi đủ ký hiệu, ví dụ "31-BC/ĐU".']);
      expect(laSoBaoCaoDu(sai), sai).toBe(false);
    }
    expect(cauLoiCua({ ngayKy: null })).toEqual(['Chưa ghi ngày ký báo cáo.']);
    expect(loiCua({ ngayKy: '2027-02-30' })).toEqual(['C6:ngayKy']);
    expect(loiCua({ ngayKy: '31/03/2027' })).toEqual(['C6:ngayKy']);
    expect(loiCua({ soBaoCao: null, ngayKy: null })).toEqual(['C6:ngayKy', 'C6:soBaoCao']);
    // Ca đạt.
    for (const dung of ['31-BC/ĐU', '31/BC-ĐU', '031-BC/ĐU', '31 - BC/ĐU', ' 31 / bc-đu ', '31-bc/đu', '1-B', '123456-BC/ĐU']) {
      expect(loiCua({ soBaoCao: dung }), dung).toEqual([]);
      expect(laSoBaoCaoDu(dung), dung).toBe(true);
    }
  });

  it('C8: ngày ký trước ngày đầu kỳ hoặc sau ngày gửi; đúng ngày đầu kỳ và đúng ngày gửi thì đạt', () => {
    expect(cauLoiCua({ ngayKy: '2026-12-31' })).toEqual(['Ngày ký 31/12/2026 trước ngày đầu kỳ 01/01/2027.']);
    expect(cauLoiCua({ ngayKy: '2027-04-06', ngayGui: '2027-04-05' })).toEqual(['Ngày ký 06/04/2027 sau ngày gửi 05/04/2027.']);
    expect(loiCua({ ngayKy: '2028-01-01' })).toEqual(['C8:ngayKy']);
    expect(loiCua({ ngayKy: '2020-05-05' })).toEqual(['C8:ngayKy']);
    // Ca đạt.
    expect(loiCua({ ngayKy: '2027-01-01' })).toEqual([]);
    expect(loiCua({ ngayKy: '2027-04-05', ngayGui: '2027-04-05' })).toEqual([]);
    expect(loiCua({ ngayKy: '2027-04-01', ngayGui: '2027-04-05' })).toEqual([]);
  });

  it('nhiều lỗi cùng lúc được báo đủ, không dừng ở lỗi đầu', () => {
    const sua: Sua = { so: { S01: -1, S02: null, S03: 1, S04: 2, S09: 0, S11: 9 }, coTep: false, soBaoCao: '31', ngayKy: '2026-01-01' };
    expect(loiCua(sua)).toEqual(['C1:S01', 'C2:S04', 'C3:S11', 'C4:S02', 'C5:tep', 'C6:soBaoCao', 'C8:ngayKy']);
  });

  it('đơn vị không nhập số: chỉ còn C5, C6, C8 và W4', () => {
    const khongSo = { ...xet(), soLieu: [], soTuTinh: [] };
    expect(kiemTraBaoCao(khongSo)).toEqual({ loi: [], canhBao: [] });
    const thieu = kiemTraBaoCao({ ...khongSo, coTep: false, soBaoCao: '31', ngayKy: '2027-03-01' });
    expect(thieu.loi.map((m) => `${m.ma}:${m.o}`).sort()).toEqual(['C5:tep', 'C6:soBaoCao']);
    expect(thieu.canhBao.map((m) => m.ma)).toEqual(['W4']);
  });
});

describe('C7, khóa dò trùng số báo cáo: chỉ so phần số và năm ký, bỏ qua dấu cách, chữ hoa, ký hiệu', () => {
  it('phanSoBaoCao bỏ số 0 đầu và mọi thứ sau phần số', () => {
    const BANG: [string, string | null][] = [
      ['31-BC/ĐU', '31'],
      ['31', '31'],
      [' 31 / bc-đu ', '31'],
      ['031-BC/ĐU', '31'],
      ['0031/bc', '31'],
      ['31-KH/ĐU', '31'],
      ['310-BC/ĐU', '310'],
      ['3-BC/ĐU', '3'],
      ['0-BC/ĐU', '0'],
      ['BC-31', null],
      ['1234567-BC/ĐU', null],
      ['', null],
    ];
    for (const [vao, ra] of BANG) expect(phanSoBaoCao(vao), vao).toBe(ra);
  });

  it('khoaSoBaoCao: cùng phần số, cùng năm ký là một khóa; khác năm ký là khóa khác', () => {
    const k = khoaSoBaoCao('31-BC/ĐU', '2027-04-08');
    expect(k).toBe('31/2027');
    for (const bienThe of ['31', ' 31 / bc-đu ', '31-bc/đu', '031-BC/ĐU', '31/BC-ĐU', '31 - BC / ĐU', '31-KH/ĐU']) {
      expect(khoaSoBaoCao(bienThe, '2027-12-31'), bienThe).toBe(k);
    }
    expect(khoaSoBaoCao('31-BC/ĐU', '2028-01-04')).toBe('31/2028');
    expect(khoaSoBaoCao('32-BC/ĐU', '2027-04-08')).toBe('32/2027');
    expect(khoaSoBaoCao('310-BC/ĐU', '2027-04-08')).toBe('310/2027');
    expect([khoaSoBaoCao(null, '2027-04-08'), khoaSoBaoCao('31-BC/ĐU', null), khoaSoBaoCao('BC', '2027-04-08'), khoaSoBaoCao('31-BC/ĐU', '2027-13-01')]).toEqual([null, null, null, null]);
  });
});

describe('Bốn cảnh báo của mục 9 (hàm thuần): đúng ngưỡng và sát ngưỡng', () => {
  it('trungVi: mức giữa của dãy; dãy chẵn lấy trung bình hai số giữa', () => {
    expect([trungVi([]), trungVi([7]), trungVi([1, 3]), trungVi([3, 1, 2]), trungVi([10, 2, 2, 2])]).toEqual([0, 7, 2, 2, 2]);
  });

  it('W1, gấp từ 10 lần mức giữa của các đơn vị cùng loại: 100 so với mức giữa 10 thì báo, 99 thì không', () => {
    const khac = Array.from({ length: 19 }, () => 10); // tổng 190: 50% tổng luôn lớn hơn số đang xét
    expect(laSoCao(100, 'DEM', khac)).toBe(true);
    expect(laSoCao(99, 'DEM', khac)).toBe(false);
  });

  it('W1, chiếm từ 50% tổng của loại đơn vị: 160 trên tổng 320 thì báo, 159 trên 319 thì không', () => {
    const khac = [40, 40, 40, 40];
    expect(laSoCao(160, 'DEM', khac)).toBe(true);
    expect(laSoCao(159, 'DEM', khac)).toBe(false);
  });

  it('W1 chỉ áp dụng khi có ít nhất 5 đơn vị có số liệu (kể cả đơn vị đang xét) và số đó từ 10 trở lên', () => {
    expect(laSoCao(1_000, 'DEM', [1, 1, 1])).toBe(false);
    expect(laSoCao(1_000, 'DEM', [1, 1, 1, 1])).toBe(true);
    expect(laSoCao(9, 'DEM', [0, 0, 0, 0])).toBe(false);
    expect(laSoCao(10, 'DEM', [0, 0, 0, 0])).toBe(true);
    for (const v of [null, 0, -5]) expect(laSoCao(v, 'DEM', [0, 0, 0, 0]), String(v)).toBe(false);
    // Ô tiền: ngưỡng "từ 10" là 10 triệu đồng, tức 10.000 nghìn đồng.
    expect(laSoCao(9_999, 'TIEN', [1_000, 1_000, 1_000, 1_000])).toBe(false);
    expect(laSoCao(10_000, 'TIEN', [1_000, 1_000, 1_000, 1_000])).toBe(true);
  });

  it('W1 theo ngưỡng truyền vào (quản trị sửa được): bội số, tỷ trọng, số đơn vị tối thiểu, giá trị tối thiểu', () => {
    const khac = [2, 2, 2, 2];
    expect(laSoCao(20, 'DEM', khac)).toBe(true);
    expect(laSoCao(20, 'DEM', khac, { boiSo: 20, tyTrong: 0.9, soDonViToiThieu: 5, giaTriToiThieu: 10 })).toBe(false);
    expect(laSoCao(40, 'DEM', khac, { boiSo: 20, tyTrong: 0.9, soDonViToiThieu: 5, giaTriToiThieu: 10 })).toBe(true);
    expect(laSoCao(20, 'DEM', khac, { ...NGUONG_MAC_DINH.cao, soDonViToiThieu: 6 })).toBe(false);
    expect(laSoCao(20, 'DEM', [2, 2], { ...NGUONG_MAC_DINH.cao, soDonViToiThieu: 3 })).toBe(true);
    expect(laSoCao(20, 'DEM', khac, { ...NGUONG_MAC_DINH.cao, giaTriToiThieu: 21 })).toBe(false);
  });

  it('câu W1 gửi cho đơn vị chỉ có số của chính đơn vị: không mức giữa, không tổng, không số của đơn vị khác', () => {
    expect(canhBaoSoCao(20, { ma: 'S01', kieu: 'DEM', donViTinh: 'Cuộc' })).toEqual({
      ma: 'W1',
      o: 'S01',
      thongBao: 'S01: số 20 cuộc cao bất thường so với các đơn vị cùng loại. Kiểm tra lại số này.',
    });
    expect(canhBaoSoCao(12_500, { ma: 'S07', kieu: 'TIEN', donViTinh: 'Triệu đồng' }).thongBao).toBe(
      'S07: số 12,5 triệu đồng cao bất thường so với các đơn vị cùng loại. Kiểm tra lại số này.',
    );
  });

  it('W2, tăng hoặc giảm từ 5 lần so với quý trước: 10 thành 50 thì báo, 10 thành 49 thì không; chiều giảm cũng vậy', () => {
    const w2 = (truoc: number | null, nay: number | null, kieu: 'DEM' | 'TIEN' = 'DEM', nguong = NGUONG_MAC_DINH.tangGiam) =>
      laTangGiamManh({ giaTri: nay, quyTruoc: truoc, chiTieu: { kieu } }, nguong);
    expect([w2(10, 50), w2(10, 49), w2(50, 10), w2(49, 10)]).toEqual([true, false, true, false]);
    // Quý trước bằng 0 hoặc chưa có số: không xét. Quý này chưa có số: không xét. Không đổi: không xét.
    expect([w2(0, 500), w2(null, 500), w2(500, null), w2(50, 50)]).toEqual([false, false, false, false]);
    // Quý này bằng 0, quý trước từ 10 trở lên: giảm mạnh (ARCHITECTURE.md 18.15).
    expect([w2(10, 0), w2(9, 0)]).toEqual([true, false]);
    // Số nhỏ không báo: số lớn hơn trong hai số phải từ 10 trở lên.
    expect([w2(1, 9), w2(2, 10), w2(9, 1), w2(10, 2)]).toEqual([false, true, false, true]);
    // Ô tiền: 10 triệu đồng là 10.000 nghìn đồng.
    expect([w2(2_000, 10_000, 'TIEN'), w2(1_999, 9_999, 'TIEN'), w2(10_000, 2_000, 'TIEN')]).toEqual([true, false, true]);
    // Ngưỡng truyền vào.
    expect([w2(10, 30, 'DEM', { boiSo: 3, giaTriToiThieu: 10 }), w2(10, 29, 'DEM', { boiSo: 3, giaTriToiThieu: 10 })]).toEqual([true, false]);
    expect(w2(10, 50, 'DEM', { boiSo: 5, giaTriToiThieu: 51 })).toBe(false);
  });

  it('W2 trong kết quả kiểm tra: câu báo nêu ô, chiều, số trước và số nay của chính đơn vị', () => {
    const k = kiemTraBaoCao(xet({ so: { S01: 50, S09: 10, S07: 10_000 }, truoc: { S01: 10, S09: 50, S07: 2_000, S12: 0 } }));
    expect(k.loi).toEqual([]);
    expect(k.canhBao.map((m) => [m.ma, m.o, m.thongBao])).toEqual([
      ['W2', 'S01', 'S01 tăng mạnh so với quý trước: từ 10 cuộc thành 50 cuộc. Kiểm tra lại số này.'],
      ['W2', 'S07', 'S07 tăng mạnh so với quý trước: từ 2 triệu đồng thành 10 triệu đồng. Kiểm tra lại số này.'],
      ['W2', 'S09', 'S09 giảm mạnh so với quý trước: từ 50 đơn thành 10 đơn. Kiểm tra lại số này.'],
    ]);
    expect(canhBaoCua({ so: { S01: 49 }, truoc: { S01: 10 } })).toEqual([]);
    expect(canhBaoCua({ so: { S01: 30 }, truoc: { S01: 10 } }, { ...NGUONG_MAC_DINH, tangGiam: { boiSo: 3, giaTriToiThieu: 10 } })).toEqual(['W2:S01']);
  });

  it('W4, báo cáo ký trước ngày cuối quý: ký 30/3 thì báo, ký 31/3 trở đi thì không; ký trước đầu kỳ là lỗi C8 chứ không phải W4', () => {
    const ky = { tuNgay: '2027-01-01', denNgay: '2027-03-31' };
    expect([
      laKyTruocCuoiQuy('2027-03-30', ky),
      laKyTruocCuoiQuy('2027-01-01', ky),
      laKyTruocCuoiQuy('2027-03-31', ky),
      laKyTruocCuoiQuy('2027-04-02', ky),
      laKyTruocCuoiQuy('2026-12-31', ky),
      laKyTruocCuoiQuy(null, ky),
    ]).toEqual([true, true, false, false, false, false]);
    const k = kiemTraBaoCao(xet({ ngayKy: '2027-03-30' }));
    expect(k).toEqual({
      loi: [],
      canhBao: [{ ma: 'W4', o: 'ngayKy', thongBao: 'Báo cáo ký trước ngày cuối quý: số liệu có thể chưa đủ cả quý.' }],
    });
    expect(canhBaoCua({ ngayKy: '2027-03-31' })).toEqual([]);
    expect([loiCua({ ngayKy: '2026-12-31' }), canhBaoCua({ ngayKy: '2026-12-31' })]).toEqual([['C8:ngayKy'], []]);
  });
});

// ---------- Qua API thật ----------

let bo: BoThu;
let danCu: DanCu;
let ky: KyDot3;
let qt: Khach;
let td: Khach;
let ld: Khach;
let soDv = 0;

type Loai = 'XA_PHUONG' | 'SO_NGANH' | 'CO_QUAN_RIENG';
async function donViMoi(loai: Loai = 'XA_PHUONG', nen: { thuHoiNghin: number | null; donTon: number | null } = { thuHoiNghin: 1_000_000, donTon: 4 }) {
  const n = ++soDv;
  const tk = await taoDonViCoTaiKhoan(bo.db, `${loai === 'SO_NGANH' ? 'Sở' : 'Xã'} Mẫu kiểm ${n}`, `dux_kt${n}`, { loai });
  await datNenDaXacNhan(bo, ky, tk.donViId!, nen);
  return { tk, id: tk.donViId!, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau) };
}
const hangCho = async (kyId: number, them = ''): Promise<BaoCaoChoXacNhan[]> =>
  doi(await td.get(`/api/tham-dinh/bao-cao-quy?kyId=${kyId}&pageSize=100${them}`));

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  ky = await khoiTaoDot3(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  datNgayNghiepVu('2027-04-01');
  doi(await moKy(qt, ky.quy[1]));
  datNgayNghiepVu('2027-07-01');
  doi(await moKy(qt, ky.quy[2]));
  veNgayThat();
});
afterEach(async () => {
  veNgayThat();
  await veNguongGoc(bo);
});
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

describe('Máy chủ chặn gửi theo C1 đến C6 và C8 (không tin phần kiểm của trình duyệt)', () => {
  it('C1: máy chủ không nhận số âm, số lẻ, chuỗi, số quá lớn ngay từ lúc lưu nháp (400), nên số sai không vào được CSDL', async () => {
    const { k } = await donViMoi();
    datNgayNghiepVu('2027-04-05');
    const d = await layBaoCao(k, ky.quy[1]);
    const luu = async (ma: string, giaTri: unknown) => {
      const than = thanLuu(d, {}) as { soLieu: { ma: string; giaTri: unknown }[] };
      than.soLieu.find((s) => s.ma === ma)!.giaTri = giaTri;
      return k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: than });
    };
    const SAI: [string, unknown][] = [
      ['S01', -1],
      ['S01', 1.5],
      ['S01', '12'],
      ['S01', true],
      ['S01', 10_000_000],
      ['S01', 1e21],
      ['S07', -1],
      ['S07', 0.5],
      ['S07', 1_000_000_000_000],
      ['S07', '1,5'],
    ];
    for (const [ma, giaTri] of SAI) {
      const res = await luu(ma, giaTri);
      expect(res.status, `${ma}=${String(giaTri)}`).toBe(400);
      expect(res.body.error.code, `${ma}=${String(giaTri)}`).toBe('VALIDATION_ERROR');
    }
    // Không lần nào để lại báo cáo trong CSDL.
    expect((await layBaoCao(k, ky.quy[1])).id).toBeNull();
    // Ca đạt: số nguyên không âm tới đúng giới hạn.
    const ok = doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[1], { so: { S01: 9_999_999, S07: 999_999_999_999 } }));
    expect(ok.soLieu.filter((s) => ['S01', 'S07'].includes(s.chiTieu.ma)).map((s) => s.giaTri)).toEqual([9_999_999, 999_999_999_999]);
  });

  it('C1 lúc gửi: số sai lọt vào CSDL bằng đường khác (không qua API) vẫn bị chặn khi gửi', async () => {
    const { k } = await donViMoi();
    datNgayNghiepVu('2027-04-05');
    const d = await dienDu(k, ky.quy[1], { ngayKy: '2027-04-02' });
    expect(d.kiemTra.loi).toEqual([]);
    await bo.db.soLieu.updateMany({ where: { baoCaoKyId: d.id!, chiTieu: { ma: 'S02' } }, data: { giaTri: BigInt(-5) } });
    const res = await guiBaoCao(k, ky.quy[1]);
    expect(res.status).toBe(422);
    expect(maKiem({ kiemTra: chiTiet422(res) })).toEqual(['C1:S02']);
    expect((await layBaoCao(k, ky.quy[1])).trangThai).toBe('NHAP');
  });

  it('C2 đến C6, C8: lưu nháp được (200), báo đúng mã và đúng câu, gửi bị từ chối (422) và báo cáo vẫn là nháp; sửa xong thì gửi được', async () => {
    const { k } = await donViMoi();
    datNgayNghiepVu('2027-04-05');
    const goc = await dienDu(k, ky.quy[1], { ngayKy: '2027-04-02', soBaoCao: '31-BC/ĐU' });
    expect([goc.kiemTra.loi, goc.chuaGuiDuocVi]).toEqual([[], []]);
    const lyDo = 'Chờ đối chiếu (mẫu).';
    const CA: { ten: string; sua: Parameters<typeof luuBaoCao>[2]; ma: string[]; cau?: string }[] = [
      { ten: 'C2 S04 > S03', sua: { so: { S03: 2, S04: 3 } }, ma: ['C2:S04'], cau: 'S04 (3 người) lớn hơn S03 (2 người).' },
      { ten: 'C2 S05 > S03', sua: { so: { S03: 2, S05: 3 } }, ma: ['C2:S05'], cau: 'S05 (3 người) lớn hơn S03 (2 người).' },
      { ten: 'C2 S10 > S09', sua: { so: { S09: 4, S10: 5 } }, ma: ['C2:S10'], cau: 'S10 (5 đơn) lớn hơn S09 (4 đơn).' },
      { ten: 'C3 đơn tồn âm', sua: { so: { S09: 2, S11: 9 } }, ma: ['C3:S11'], cau: 'Đơn tồn cuối quý nhỏ hơn 0: đầu quý 4 + S09 2 \u2212 S11 9 = \u22123.' },
      {
        ten: 'C3 còn phải thu hồi âm',
        sua: { so: { S07: 0, S08: 1_500_000 } },
        ma: ['C3:S08'],
        cau: 'Còn phải thu hồi cuối quý nhỏ hơn 0: đầu quý 1.000 + S07 0 \u2212 S08 1.500 = \u2212500 triệu đồng.',
      },
      { ten: 'C4 ô trống', sua: { so: { S02: null } }, ma: ['C4:S02'], cau: "S02 đang để trống. Nhập số (kể cả 0) hoặc chọn 'Chưa có số liệu' và ghi lý do." },
      { ten: 'C4 chưa có số liệu, không lý do', sua: { so: { S02: { lyDo: null } } }, ma: ['C4:S02'], cau: "S02 đang chọn 'Chưa có số liệu' nhưng chưa ghi lý do." },
      { ten: 'C4 lý do chỉ có dấu cách', sua: { so: { S02: { lyDo: '   \n ' } } }, ma: ['C4:S02'] },
      { ten: 'C5 thiếu người lập', sua: { nguoiLapHoTen: null }, ma: ['C5:nguoiLapHoTen'], cau: 'Chưa ghi họ tên người lập.' },
      { ten: 'C5 người lập chỉ có dấu cách', sua: { nguoiLapHoTen: '   ' }, ma: ['C5:nguoiLapHoTen'] },
      { ten: 'C5 thiếu số điện thoại', sua: { nguoiLapSdt: null }, ma: ['C5:nguoiLapSdt'], cau: 'Chưa ghi số điện thoại người lập.' },
      { ten: 'C5 số điện thoại sai', sua: { nguoiLapSdt: '12345' }, ma: ['C5:nguoiLapSdt'], cau: 'Số điện thoại người lập chưa đúng: cần từ 9 đến 11 chữ số.' },
      { ten: 'C6 thiếu số báo cáo', sua: { soBaoCao: null }, ma: ['C6:soBaoCao'], cau: 'Chưa ghi số báo cáo.' },
      { ten: 'C6 số không có ký hiệu', sua: { soBaoCao: '31' }, ma: ['C6:soBaoCao'], cau: 'Số báo cáo phải ghi đủ ký hiệu, ví dụ "31-BC/ĐU".' },
      { ten: 'C6 thiếu ngày ký', sua: { ngayKy: null }, ma: ['C6:ngayKy'], cau: 'Chưa ghi ngày ký báo cáo.' },
      { ten: 'C8 ký trước ngày đầu kỳ', sua: { ngayKy: '2026-12-31' }, ma: ['C8:ngayKy'], cau: 'Ngày ký 31/12/2026 trước ngày đầu kỳ 01/01/2027.' },
      { ten: 'C8 ký sau ngày gửi', sua: { ngayKy: '2027-04-06' }, ma: ['C8:ngayKy'], cau: 'Ngày ký 06/04/2027 sau ngày gửi 05/04/2027.' },
    ];
    const SACH = { so: { S02: 0, S03: 0, S04: 0, S05: 0, S07: 0, S08: 0, S09: 0, S10: 0, S11: 0 }, nguoiLapHoTen: goc.nguoiLapHoTen, nguoiLapSdt: goc.nguoiLapSdt, soBaoCao: goc.soBaoCao, ngayKy: goc.ngayKy };
    for (const ca of CA) {
      doi(await luuBaoCao(k, ky.quy[1], SACH));
      const d = doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[1], ca.sua));
      expect(maKiem(d), ca.ten).toEqual(ca.ma);
      if (ca.cau) expect(d.kiemTra.loi.map((m) => m.thongBao), ca.ten).toEqual([ca.cau]);
      const res = await guiBaoCao(k, ky.quy[1], d.phienBan);
      expect(res.status, ca.ten).toBe(422);
      expect(res.body.error.code, ca.ten).toBe('KIEM_TRA_KHONG_DAT');
      expect(maKiem({ kiemTra: chiTiet422(res) }), ca.ten).toEqual(ca.ma);
      const sau = await layBaoCao(k, ky.quy[1]);
      expect([sau.trangThai, sau.guiLuc, sau.phienBan], ca.ten).toEqual(['NHAP', null, d.phienBan]);
    }
    // C5 thiếu tệp.
    doi(await luuBaoCao(k, ky.quy[1], SACH));
    const coTep = await layBaoCao(k, ky.quy[1]);
    const xoa = doi<BaoCaoQuy>(await k.goi('DELETE', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}/tep`, { body: { phienBan: coTep.phienBan } }));
    expect([maKiem(xoa), xoa.kiemTra.loi[0]!.thongBao]).toEqual([['C5:tep'], 'Chưa có tệp báo cáo đã ký số (PDF).']);
    expect((await guiBaoCao(k, ky.quy[1])).status).toBe(422);
    // Chưa có lỗi nào ghi vào nhật ký như một lần gửi.
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'bao_cao.gui', doiTuong: `bao_cao_quy:${goc.id}` } })).toBe(0);
    // Ca đạt: đủ mọi thứ, ký đúng ngày gửi.
    doi(await ganTepBaoCao(k, ky.quy[1], pdfMau('c5-dat')));
    doi(await luuBaoCao(k, ky.quy[1], { ngayKy: '2027-04-05' }));
    const gui = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1]));
    expect([gui.trangThai, gui.kiemTra.loi, gui.duocSua]).toEqual(['DA_GUI', [], false]);
  });

  it('chưa lưu lần nào mà gọi gửi: 422, không tạo báo cáo', async () => {
    const { k, id } = await donViMoi();
    datNgayNghiepVu('2027-04-05');
    const res = await k.post(`/api/bao-cao-quy/cua-toi/${ky.quy[1]}/gui`, { phienBan: 0 });
    expect(res.status).toBe(422);
    expect(chiTiet422(res).loi.map((m) => m.ma)).toContain('C5');
    expect(await bo.db.baoCaoKy.count({ where: { donViId: id } })).toBe(0);
  });
});

describe('C7 qua API: số báo cáo và tệp đã dùng ở kỳ khác của chính đơn vị', () => {
  it('dùng lại số của quý trước với mọi biến thể dấu cách, chữ hoa, ký hiệu: chặn, câu báo nêu số, kỳ và ngày ký; số khác thì đạt', async () => {
    const { k } = await donViMoi();
    datNgayNghiepVu('2027-04-09');
    await guiVaXacNhan(k, td, ky.quy[1], { soBaoCao: '31-BC/ĐU', ngayKy: '2027-04-08', tepNhan: 'c7-quy-1' });

    datNgayNghiepVu('2027-07-05');
    await dienDu(k, ky.quy[2], { soBaoCao: '45-BC/ĐU', ngayKy: '2027-07-02', tepNhan: 'c7-quy-2' });
    const CAU = 'Số 31 đã dùng cho báo cáo quý I/2027, ký ngày 08/04/2027.';
    for (const so of ['31-BC/ĐU', ' 31 / bc-đu ', '31-bc/đu', '031-BC/ĐU', '31/BC-ĐU', '31 - BC / ĐU', '31-KH/ĐU', '0031/b']) {
      const d = doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[2], { soBaoCao: so }));
      expect(d.kiemTra.loi, so).toEqual([{ ma: 'C7', o: 'soBaoCao', thongBao: CAU }]);
      const res = await guiBaoCao(k, ky.quy[2], d.phienBan);
      expect(res.status, so).toBe(422);
      expect(chiTiet422(res).loi, so).toEqual([{ ma: 'C7', o: 'soBaoCao', thongBao: CAU }]);
    }
    // "31" không ký hiệu: vừa thiếu ký hiệu (C6) vừa trùng (C7).
    expect(maKiem(doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[2], { soBaoCao: '31' })))).toEqual(['C6:soBaoCao', 'C7:soBaoCao']);
    // Số khác (kể cả số chứa "31"): không trùng.
    for (const so of ['32-BC/ĐU', '310-BC/ĐU', '131-BC/ĐU', '3-BC/ĐU', '13-BC/ĐU']) {
      expect(doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[2], { soBaoCao: so })).kiemTra.loi, so).toEqual([]);
    }
    expect((await layBaoCao(k, ky.quy[2])).trangThai).toBe('NHAP');
  });

  it('tệp PDF giống hệt tệp đã gửi ở kỳ khác: chặn; đổi tệp thì đạt', async () => {
    const { k } = await donViMoi();
    datNgayNghiepVu('2027-04-09');
    await guiVaXacNhan(k, td, ky.quy[1], { soBaoCao: '31-BC/ĐU', ngayKy: '2027-04-08', tepNhan: 'c7-tep-chung' });
    datNgayNghiepVu('2027-07-05');
    const d = await dienDu(k, ky.quy[2], { soBaoCao: '45-BC/ĐU', ngayKy: '2027-07-02', tepNhan: 'c7-tep-chung' });
    const CAU = 'Tệp này giống hệt tệp đã gửi ở báo cáo quý I/2027. Chọn đúng tệp báo cáo của kỳ này.';
    expect(d.kiemTra.loi).toEqual([{ ma: 'C7', o: 'tep', thongBao: CAU }]);
    const res = await guiBaoCao(k, ky.quy[2], d.phienBan);
    expect(res.status).toBe(422);
    expect(chiTiet422(res).loi).toEqual([{ ma: 'C7', o: 'tep', thongBao: CAU }]);
    // Trùng cả số lẫn tệp: báo cả hai.
    expect(maKiem(doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[2], { soBaoCao: '31/BC' })))).toEqual(['C7:soBaoCao', 'C7:tep']);
    // Thay tệp khác, số khác: gửi được.
    doi(await luuBaoCao(k, ky.quy[2], { soBaoCao: '45-BC/ĐU' }));
    const thay = doi<BaoCaoQuy>(await ganTepBaoCao(k, ky.quy[2], pdfMau('c7-tep-rieng-quy-2')));
    expect(thay.kiemTra.loi).toEqual([]);
    expect(doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[2], thay.phienBan)).trangThai).toBe('DA_GUI');
  });

  it('chỉ so trong một đơn vị: đơn vị khác dùng cùng số, cùng năm, cùng tệp vẫn gửi được và không nhận dấu vết nào về đơn vị kia', async () => {
    const mot = await donViMoi();
    const hai = await donViMoi();
    datNgayNghiepVu('2027-04-09');
    await guiVaXacNhan(mot.k, td, ky.quy[1], { soBaoCao: '77-BC/ĐU', ngayKy: '2027-04-08', tepNhan: 'c7-hai-don-vi' });
    // Đơn vị hai: cùng số, cùng tệp ở cùng kỳ.
    const q1 = await guiVaXacNhan(hai.k, td, ky.quy[1], { soBaoCao: '77-BC/ĐU', ngayKy: '2027-04-08', tepNhan: 'c7-hai-don-vi' });
    expect(q1.kiemTra.loi).toEqual([]);
    // Đơn vị hai ở quý II dùng số và tệp mà đơn vị một đã gửi ở quý I, nhưng chính mình chưa dùng: vẫn đạt.
    datNgayNghiepVu('2027-07-05');
    await guiVaXacNhan(mot.k, td, ky.quy[2], { soBaoCao: '88-BC/ĐU', ngayKy: '2027-07-02', tepNhan: 'c7-hai-don-vi-quy-2' });
    const d = await dienDu(hai.k, ky.quy[2], { soBaoCao: '88-BC/ĐU', ngayKy: '2027-07-02', tepNhan: 'c7-hai-don-vi-quy-2' });
    expect(d.kiemTra.loi).toEqual([]);
    expect(JSON.stringify(d)).not.toContain(mot.tk.tenDonVi);
    expect(doi<BaoCaoQuy>(await guiBaoCao(hai.k, ky.quy[2], d.phienBan)).trangThai).toBe('DA_GUI');
  });

  it('sửa rồi gửi lại trong cùng một kỳ không tính là trùng (cùng số, cùng tệp); báo cáo bị trả lại ở kỳ khác vẫn giữ số đã dùng', async () => {
    const { k, id } = await donViMoi();
    datNgayNghiepVu('2027-04-09');
    const gui = await dienVaGui(k, ky.quy[1], { soBaoCao: '31-BC/ĐU', ngayKy: '2027-04-08', tepNhan: 'c7-gui-lai' });
    const tra = doi<BaoCaoQuy>(await traLaiBaoCao(td, gui.id!, gui.phienBan));
    expect(tra.trangThai).toBe('TRA_LAI');
    // Sửa một ô rồi gửi lại với đúng số và đúng tệp cũ.
    const sua = doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[1], { so: { S01: 3 } }));
    expect(sua.kiemTra.loi).toEqual([]);
    const lai = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1], sua.phienBan));
    expect([lai.trangThai, lai.yKienTraLai, lai.traLaiLuc]).toEqual(['DA_GUI', null, null]);
    // Đổi số khi gửi lại: khóa dò trùng đi theo số mới, số cũ được dùng lại ở kỳ sau.
    const tra2 = doi<BaoCaoQuy>(await traLaiBaoCao(td, lai.id!, lai.phienBan));
    doi(await luuBaoCao(k, ky.quy[1], { soBaoCao: '33-BC/ĐU', phienBan: tra2.phienBan }));
    const lai2 = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1]));
    expect((await bo.db.baoCaoKy.findUniqueOrThrow({ where: { id: lai2.id! } })).khoaSoBaoCao).toBe('33/2027');
    doi(await xacNhanBaoCao(td, lai2.id!, lai2.phienBan));

    datNgayNghiepVu('2027-07-05');
    expect((await dienDu(k, ky.quy[2], { soBaoCao: '31-BC/ĐU', ngayKy: '2027-07-02', tepNhan: 'c7-gui-lai-quy-2' })).kiemTra.loi).toEqual([]);
    expect(maKiem(doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[2], { soBaoCao: '33-BC/ĐU' })))).toEqual(['C7:soBaoCao']);
    // Quý II gửi số 40 rồi bị trả lại: báo cáo trả lại vẫn giữ khóa, nên quý I (nếu được mở sửa) không lấy số 40 được.
    doi(await luuBaoCao(k, ky.quy[2], { soBaoCao: '40-BC/ĐU' }));
    const q2 = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[2]));
    doi(await traLaiBaoCao(td, q2.id!, q2.phienBan));
    const dong = await bo.db.baoCaoKy.findUniqueOrThrow({ where: { donViId_kyId: { donViId: id, kyId: ky.quy[2] } } });
    expect([dong.trangThai, dong.khoaSoBaoCao]).toEqual(['TRA_LAI', '40/2027']);
  });

  it('ký cùng số nhưng khác năm thì không trùng; cùng số cùng năm thì trùng', async () => {
    const { k } = await donViMoi();
    datNgayNghiepVu('2027-04-09');
    await guiVaXacNhan(k, td, ky.quy[1], { soBaoCao: '05-BC/ĐU', ngayKy: '2027-04-08', tepNhan: 'c7-nam-1' });
    datNgayNghiepVu('2027-07-05');
    await guiVaXacNhan(k, td, ky.quy[2], { soBaoCao: '06-BC/ĐU', ngayKy: '2027-07-02', tepNhan: 'c7-nam-2' });
    // Quý III không mở; mở quý IV và báo cáo vào đầu năm 2028.
    datNgayNghiepVu('2028-01-06');
    doi(await moKy(qt, ky.quy[4]));
    const nam2028 = await dienDu(k, ky.quy[4], { soBaoCao: '05-BC/ĐU', ngayKy: '2028-01-05', tepNhan: 'c7-nam-4' });
    expect(nam2028.kiemTra.loi).toEqual([]);
    // Cùng số 05 mà ghi ngày ký trong năm 2027: trùng với quý I.
    const nam2027 = doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[4], { ngayKy: '2027-12-31' }));
    expect(nam2027.kiemTra.loi).toEqual([{ ma: 'C7', o: 'soBaoCao', thongBao: 'Số 5 đã dùng cho báo cáo quý I/2027, ký ngày 08/04/2027.' }]);
    doi(await luuBaoCao(k, ky.quy[4], { ngayKy: '2028-01-05' }));
    expect(doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[4])).trangThai).toBe('DA_GUI');
  });
});

describe('Cảnh báo qua API: vẫn cho gửi, Phòng 2 thấy dấu hiệu; ngưỡng đọc từ bảng cau_hinh', () => {
  it('W1 (chỉ Ban thấy, 18.15 điểm 14): so với đơn vị CÙNG LOẠI đã gửi hoặc đã xác nhận ở CÙNG KỲ; nháp, trả lại, loại khác không tính; ít hơn 5 đơn vị thì không báo', async () => {
    const x = await donViMoi('SO_NGANH');
    datNgayNghiepVu('2027-04-05');
    // W1 chỉ được tính khi người xem là Ban: đo qua màn chi tiết của Phòng 2 (xem được cả báo cáo đang nháp).
    // Mỗi lần đo kèm một lần đọc của chính đơn vị: đơn vị không bao giờ thấy W1, dù Phòng 2 đang thấy.
    const xem = async (): Promise<string[]> => {
      expect(maKiem(await layBaoCao(x.k, ky.quy[1]), 'canhBao'), 'đơn vị không được thấy W1').toEqual([]);
      return maKiem(await xemBaoCao(td, x.id, ky.quy[1]), 'canhBao');
    };
    doi(await luuBaoCao(x.k, ky.quy[1], { so: { S01: 20 } }));
    expect(await xem()).toEqual([]);
    // Ba đơn vị cùng loại đã gửi: tập so mới có 4 đơn vị.
    const khac: number[] = [];
    for (let i = 0; i < 3; i++) {
      const dv = await donViMoi('SO_NGANH');
      khac.push(dv.id);
      await datBaoCaoKhac(bo, ky.quy[1], dv.id, { S01: 2 });
    }
    expect(await xem()).toEqual([]);
    // Bốn đơn vị LOẠI KHÁC đã gửi số rất nhỏ: không tính vào tập so.
    for (let i = 0; i < 4; i++) await datBaoCaoKhac(bo, ky.quy[1], (await donViMoi('XA_PHUONG')).id, { S01: 1 });
    expect(await xem()).toEqual([]);
    // Đơn vị cùng loại thứ tư nhưng mới là NHÁP, rồi TRẢ LẠI: không tính.
    const tu = await donViMoi('SO_NGANH');
    await datBaoCaoKhac(bo, ky.quy[1], tu.id, { S01: 2 }, 'NHAP');
    expect(await xem()).toEqual([]);
    await datBaoCaoKhac(bo, ky.quy[1], tu.id, { S01: 2 }, 'TRA_LAI');
    expect(await xem()).toEqual([]);
    // Cùng đơn vị đó ở KỲ KHÁC đã gửi: không tính.
    await datBaoCaoKhac(bo, ky.quy[2], tu.id, { S01: 2 }, 'DA_GUI');
    expect(await xem()).toEqual([]);
    // Đã gửi ở đúng kỳ: đủ 5 đơn vị, 20 gấp 10 lần mức giữa 2.
    await datBaoCaoKhac(bo, ky.quy[1], tu.id, { S01: 2 }, 'DA_GUI');
    expect(await xem()).toEqual(['W1:S01']);
    await datBaoCaoKhac(bo, ky.quy[1], tu.id, { S01: 2 }, 'DA_XAC_NHAN');
    const d = await xemBaoCao(td, x.id, ky.quy[1]);
    expect(d.kiemTra.canhBao).toEqual([
      { ma: 'W1', o: 'S01', thongBao: 'S01: số 20 cuộc cao bất thường so với các đơn vị cùng loại. Kiểm tra lại số này.' },
    ]);
    // Sát ngưỡng dưới: 9 thì dưới mức tối thiểu 10.
    doi(await luuBaoCao(x.k, ky.quy[1], { so: { S01: 9 } }));
    expect(await xem()).toEqual([]);

    // Ngưỡng lấy từ cấu hình.
    doi(await luuBaoCao(x.k, ky.quy[1], { so: { S01: 20 } }));
    await datNguong(bo, 'nguong.cao.so_don_vi_toi_thieu', 6);
    expect(await xem()).toEqual([]);
    await datNguong(bo, 'nguong.cao.so_don_vi_toi_thieu', 5);
    await datNguong(bo, 'nguong.cao.gia_tri_toi_thieu', 21);
    expect(await xem()).toEqual([]);
    await datNguong(bo, 'nguong.cao.gia_tri_toi_thieu', 10);
    await datNguong(bo, 'nguong.cao.boi_so', 20);
    await datNguong(bo, 'nguong.cao.ty_trong', 0.9);
    expect(await xem()).toEqual([]); // 20 < 20 x 2 và 20 < 90% của 28
    await datNguong(bo, 'nguong.cao.ty_trong', 0.7);
    expect(await xem()).toEqual(['W1:S01']); // 20 >= 70% của 28 = 19,6
    // Giá trị cấu hình hỏng (chuỗi, số âm, thiếu dòng): dùng ngưỡng mặc định, trang không lỗi.
    await datNguong(bo, 'nguong.cao.boi_so', 'mười');
    await datNguong(bo, 'nguong.cao.ty_trong', -1);
    await datNguong(bo, 'nguong.cao.so_don_vi_toi_thieu', undefined);
    expect(await xem()).toEqual(['W1:S01']);
    await veNguongGoc(bo);

    // Cảnh báo không chặn gửi. Phản hồi của lệnh gửi trả cho đơn vị không có W1; Phòng 2 và Lãnh đạo thấy dấu hiệu
    // ở hàng chờ và ở trang chi tiết.
    const gui = await dienVaGui(x.k, ky.quy[1], { so: { S01: 20 }, ngayKy: '2027-04-02' });
    expect([gui.trangThai, maKiem(gui, 'canhBao')]).toEqual(['DA_GUI', []]);
    const dong = (await hangCho(ky.quy[1])).find((b) => b.id === gui.id)!;
    expect(dong.dauHieu).toEqual(['W1']);
    expect(maKiem(await xemBaoCao(td, x.id, ky.quy[1]), 'canhBao')).toEqual(['W1:S01']);
    expect(maKiem(await xemBaoCao(ld, x.id, ky.quy[1]), 'canhBao')).toEqual(['W1:S01']);
    expect(maKiem(await layBaoCao(x.k, ky.quy[1]), 'canhBao')).toEqual([]);
    // Lọc theo dấu hiệu.
    expect((await hangCho(ky.quy[1], '&coDauHieu=true')).map((b) => b.id)).toContain(gui.id);
    expect((await hangCho(ky.quy[1], '&coDauHieu=false')).map((b) => b.id)).not.toContain(gui.id);
    void khac;
  });

  it('W1 không trả cho tài khoản đơn vị ở đường nào (18.15 điểm 14, D5-03): đọc, lưu nháp, gắn tệp, xóa tệp, gửi (422 và 200), danh sách kỳ; Phòng 2 và Lãnh đạo vẫn thấy, câu của Ban không có số hay tên đơn vị khác', async () => {
    const x = await donViMoi('CO_QUAN_RIENG');
    datNgayNghiepVu('2027-04-05');
    const ten: string[] = [];
    for (const so of [7_301, 7_302, 7_303, 7_304]) {
      const dv = await donViMoi('CO_QUAN_RIENG');
      ten.push(dv.tk.tenDonVi);
      await datBaoCaoKhac(bo, ky.quy[1], dv.id, { S06: so, S07: so * 1000 });
    }
    // Tổng của bốn đơn vị kia là 29.210; mức giữa của tập (kể cả số đang xét) là 7.303.
    const LO = ['7301', '7302', '7303', '7304', '7.301', '7.302', '7.303', '7.304', '29210', '29.210', '14605', '14.605', ...ten];
    const W1 = ['W1:S06', 'W1:S07'];
    const banThay = async (k: Khach): Promise<string[]> => maKiem(await xemBaoCao(k, x.id, ky.quy[1]), 'canhBao');
    /** Thân phản hồi trả cho ĐƠN VỊ: không mã W1, không câu "cao bất thường", không dấu vết nào của tập so. */
    const sach = (than: unknown, duong: string): void => {
      const chu = JSON.stringify(than);
      expect(chu.includes('"W1"'), `${duong}: mã W1`).toBe(false);
      expect(chu.includes('cao bất thường'), `${duong}: câu W1`).toBe(false);
      expect(chu.includes('dauHieu'), `${duong}: dauHieu`).toBe(false);
      for (const lo of LO) expect(chu.includes(lo), `${duong}: ${lo}`).toBe(false);
    };
    const DUONG = `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`;

    // 1. PUT lưu nháp: Phòng 2 và Lãnh đạo thấy W1 ở cả hai ô ngay từ bản nháp; đơn vị thì không.
    const luu = await luuBaoCao(x.k, ky.quy[1], { so: { S06: 80_000, S07: 80_000_000 } });
    let d = doi<BaoCaoQuy>(luu);
    expect(d.kiemTra.canhBao).toEqual([]);
    sach(luu.body, 'PUT lưu nháp');
    expect([await banThay(td), await banThay(ld)]).toEqual([W1, W1]);
    // 2. GET chi tiết và GET danh sách kỳ.
    const doc = await x.k.get(DUONG);
    expect(doi<BaoCaoQuy>(doc).kiemTra.canhBao).toEqual([]);
    sach(doc.body, 'GET chi tiết');
    const ds = await x.k.get('/api/bao-cao-quy/cua-toi');
    expect(ds.status).toBe(200);
    sach(ds.body, 'GET danh sách kỳ');
    // 3. PUT gắn tệp, 4. DELETE xóa tệp.
    const gan = await ganTepBaoCao(x.k, ky.quy[1], pdfMau('w1-don-vi-khong-thay'));
    d = doi<BaoCaoQuy>(gan);
    expect([d.tep === null, d.kiemTra.canhBao]).toEqual([false, []]);
    sach(gan.body, 'PUT gắn tệp');
    const xoa = await x.k.goi('DELETE', `${DUONG}/tep`, { body: { phienBan: d.phienBan } });
    d = doi<BaoCaoQuy>(xoa);
    expect([d.tep, d.kiemTra.canhBao]).toEqual([null, []]);
    sach(xoa.body, 'DELETE xóa tệp');
    // 5. POST gửi khi còn lỗi: 422, `details.canhBao` cũng không có W1 (dù Phòng 2 đang thấy).
    const tuChoi = await guiBaoCao(x.k, ky.quy[1], d.phienBan);
    expect([tuChoi.status, tuChoi.body.error.code]).toEqual([422, 'KIEM_TRA_KHONG_DAT']);
    expect(chiTiet422(tuChoi).canhBao).toEqual([]);
    expect(chiTiet422(tuChoi).loi.length).toBeGreaterThan(0);
    sach(tuChoi.body, 'POST gửi 422');
    expect(await banThay(td)).toEqual(W1);
    // 6. POST gửi thành công: phản hồi 200 trả cho đơn vị không có W1; đọc lại sau khi gửi cũng không.
    const du = await dienDu(x.k, ky.quy[1], { so: { S06: 80_000, S07: 80_000_000 }, ngayKy: '2027-04-02' });
    expect([du.kiemTra.loi, du.kiemTra.canhBao]).toEqual([[], []]);
    const gui = await guiBaoCao(x.k, ky.quy[1], du.phienBan);
    expect([doi<BaoCaoQuy>(gui).trangThai, doi<BaoCaoQuy>(gui).kiemTra.canhBao]).toEqual(['DA_GUI', []]);
    sach(gui.body, 'POST gửi 200');
    sach((await x.k.get(DUONG)).body, 'GET sau khi gửi');
    sach((await x.k.get('/api/bao-cao-quy/cua-toi')).body, 'GET danh sách kỳ sau khi gửi');

    // Ban vẫn thấy: hàng chờ có dấu W1, màn chi tiết của Phòng 2 và của Lãnh đạo có hai câu W1.
    expect((await hangCho(ky.quy[1])).find((b) => b.donVi.id === x.id)!.dauHieu).toEqual(['W1']);
    expect([await banThay(td), await banThay(ld)]).toEqual([W1, W1]);
    // Câu W1 trả cho Ban chỉ có số của chính đơn vị đang xem (18.8 điểm 3): không mức giữa, tổng, số hay tên đơn vị khác.
    const cuaBan = await xemBaoCao(td, x.id, ky.quy[1]);
    expect(cuaBan.kiemTra.canhBao.map((m) => m.thongBao)).toEqual([
      'S06: số 80.000 lượt cao bất thường so với các đơn vị cùng loại. Kiểm tra lại số này.',
      'S07: số 80.000 triệu đồng cao bất thường so với các đơn vị cùng loại. Kiểm tra lại số này.',
    ]);
    const chuBan = JSON.stringify(cuaBan);
    for (const lo of LO) expect(chuBan.includes(lo), `Ban: ${lo}`).toBe(false);
    expect(Object.keys(cuaBan.kiemTra).sort()).toEqual(['canhBao', 'loi']);
    for (const m of cuaBan.kiemTra.canhBao) expect(Object.keys(m).sort()).toEqual(['ma', 'o', 'thongBao']);
    // Đơn vị gọi thẳng các đường của Ban: bị từ chối.
    expect((await x.k.get(`/api/don-vi/${x.id}/bao-cao-quy/${ky.quy[1]}`)).status).toBe(403);
    expect((await x.k.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky.quy[1]}`)).status).toBe(403);
  });

  it('phép dò chia đôi của lượt kiểm toán 1 (D5-03) không còn tác dụng: mọi phản hồi trả cho đơn vị giống hệt nhau dù số của các đơn vị cùng loại đổi', async () => {
    // Quý II, loại CO_QUAN_RIENG: chưa test nào đặt báo cáo ở đây, nên tập so do bài này tự dựng.
    datNgayNghiepVu('2027-07-05');
    const KY = ky.quy[2];
    const x = await donViMoi('CO_QUAN_RIENG');
    const khac: number[] = [];
    for (let i = 0; i < 6; i++) khac.push((await donViMoi('CO_QUAN_RIENG')).id);
    const datTapSo = async (so: number[]): Promise<void> => {
      for (const [i, id] of khac.entries()) await datBaoCaoKhac(bo, KY, id, { S01: so[i]! });
    };
    const banThayW1 = async (): Promise<boolean> => maKiem(await xemBaoCao(td, x.id, KY), 'canhBao').includes('W1:S01');
    const luu = async (v: number): Promise<Response> => luuBaoCao(x.k, KY, { so: { S01: v } });
    /** Bỏ `phienBan` (tăng theo từng lần lưu của chính đơn vị); mọi thứ khác phải trùng từng chữ. */
    const boPhienBan = (than: unknown): string => JSON.stringify(than, (khoa, v: unknown) => (khoa === 'phienBan' ? undefined : v));

    /**
     * Người dò: lưu nháp số `giua`, hỏi `thayW1`, thu hẹp khoảng. Trả điểm lật tìm được và các số đã thử.
     * Với Phòng 2 phép dò hội tụ về đúng tổng của các đơn vị khác; với đơn vị thì `thayW1` luôn sai nên không hội tụ.
     */
    const do_ = async (thayW1: (phanHoi: Response) => Promise<boolean>): Promise<{ diemLat: number; daThu: number[]; than: string[] }> => {
      let [lo, hi] = [10, 400];
      const daThu: number[] = [];
      const than: string[] = [];
      while (lo < hi) {
        const giua = Math.floor((lo + hi) / 2);
        const res = await luu(giua);
        expect(res.status).toBe(200);
        daThu.push(giua);
        than.push(boPhienBan(res.body));
        if (await thayW1(res)) hi = giua;
        else lo = giua + 1;
      }
      return { diemLat: lo, daThu, than };
    };
    const donViThayW1 = async (res: Response): Promise<boolean> => JSON.stringify(res.body).includes('W1');

    // Tập so A: sáu đơn vị đã gửi 3, 2, 2, 3, 1, 3 (tổng 14), đúng bộ số đã đo ở lượt kiểm toán 1.
    await datTapSo([3, 2, 2, 3, 1, 3]);
    // Đối chứng: W1 vẫn là một "máy trả lời" với người được xem (Phòng 2): dò ra đúng tổng 14.
    const banA = await do_(() => banThayW1());
    expect(banA.diemLat).toBe(14);
    // Đơn vị dò y hệt: không lần nào thấy W1, khoảng dò chạy hết về cận trên, không dừng ở 14.
    const dvA = await do_(donViThayW1);
    expect(dvA.diemLat).toBe(400);
    // Tập so B: cùng sáu đơn vị nhưng số gấp mười (tổng 140).
    await datTapSo([30, 20, 20, 30, 10, 30]);
    const banB = await do_(() => banThayW1());
    expect(banB.diemLat).toBe(140);
    const dvB = await do_(donViThayW1);
    expect(dvB.diemLat).toBe(400);

    // Điều cốt lõi: cùng dãy số thử, phản hồi trả cho đơn vị ở tập A và tập B giống nhau từng chữ.
    expect(dvB.daThu).toEqual(dvA.daThu);
    expect(dvB.than).toEqual(dvA.than);
    // Và ngay cả với các số mà Phòng 2 thấy khác nhau giữa hai tập (14 đến 139), bốn đường còn lại của đơn vị cũng không đổi.
    const boDuong = async (): Promise<string[]> => {
      const ket: string[] = [];
      for (const v of [14, 57, 139]) {
        ket.push(boPhienBan((await luu(v)).body));
        ket.push(boPhienBan((await x.k.get(`/api/bao-cao-quy/cua-toi/${KY}`)).body));
        ket.push(boPhienBan((await x.k.get('/api/bao-cao-quy/cua-toi')).body));
        const g = await guiBaoCao(x.k, KY);
        expect(g.status).toBe(422);
        ket.push(boPhienBan(g.body));
      }
      return ket;
    };
    await datTapSo([3, 2, 2, 3, 1, 3]);
    doi(await luu(57));
    expect(await banThayW1()).toBe(true);
    const duongA = await boDuong();
    await datTapSo([30, 20, 20, 30, 10, 30]);
    doi(await luu(57));
    expect(await banThayW1()).toBe(false);
    expect(await boDuong()).toEqual(duongA);
    for (const than of [...dvA.than, ...dvB.than, ...duongA]) {
      expect(than.includes('W1') || than.includes('cao bất thường')).toBe(false);
    }
  });

  it('W2, W3, W4 trả cho đơn vị chỉ dựa trên dữ liệu của chính đơn vị: đổi số, ngày ký, việc của đơn vị khác thì phản hồi của đơn vị không đổi', async () => {
    datNgayNghiepVu('2027-04-05');
    const x = await donViMoi('SO_NGANH', { thuHoiNghin: 0, donTon: 100 });
    const y = await donViMoi('SO_NGANH', { thuHoiNghin: 0, donTon: 100 });
    // x: quý I đã xác nhận, một việc khai hoàn thành thiếu minh chứng (W3), quý II nháp tăng mạnh (W2), ký sớm (W4).
    await guiVaXacNhan(x.k, td, ky.quy[1], { so: { S01: 10, S06: 50 }, ngayKy: '2027-04-02' });
    const nv = await idNhiemVu(bo.db, 'CHUNG-02');
    doi(await guiHoanThanh(x.k, nv, '2027-04-01', { phienBan: 0, lyDoCham: 'Chậm do chờ hướng dẫn (mẫu).' }));
    datNgayNghiepVu('2027-07-05');
    await dienDu(x.k, ky.quy[2], { so: { S01: 50, S06: 10 }, ngayKy: '2027-06-29' });
    const xem = async (): Promise<string> => JSON.stringify(await layBaoCao(x.k, ky.quy[2]));
    const truoc = await xem();
    expect(maKiem(JSON.parse(truoc) as BaoCaoQuy, 'canhBao')).toEqual(['W2:S01', 'W2:S06', 'W3:', 'W4:ngayKy']);
    // y làm đủ mọi thứ có thể ảnh hưởng nếu máy chủ lỡ dùng dữ liệu của đơn vị khác: quý I rất lớn đã xác nhận,
    // quý II rất lớn đã gửi, ký sớm, có việc khai hoàn thành thiếu minh chứng.
    datNgayNghiepVu('2027-04-05');
    await guiVaXacNhan(y.k, td, ky.quy[1], { so: { S01: 9_000, S06: 9_000 }, ngayKy: '2027-04-02', tepNhan: 'w234-y-quy-1' });
    doi(await guiHoanThanh(y.k, nv, '2027-04-01', { phienBan: 0, lyDoCham: 'Chậm do chờ hướng dẫn (mẫu).' }));
    datNgayNghiepVu('2027-07-05');
    await dienVaGui(y.k, ky.quy[2], { so: { S01: 1, S06: 90_000 }, ngayKy: '2027-06-20', tepNhan: 'w234-y-quy-2' });
    expect(await xem()).toBe(truoc);
  });

  it('W2: tăng, giảm từ 5 lần so với quý trước của chính đơn vị; ngưỡng đọc từ cấu hình; không chặn gửi', async () => {
    const { k, id } = await donViMoi('XA_PHUONG', { thuHoiNghin: 0, donTon: 100 });
    datNgayNghiepVu('2027-04-05');
    await guiVaXacNhan(k, td, ky.quy[1], { so: { S01: 10, S06: 50, S07: 2_000, S09: 50, S12: 0, S02: 1 }, ngayKy: '2027-04-02' });
    datNgayNghiepVu('2027-07-05');
    const luu = async (so: Record<string, GiaTriO>): Promise<BaoCaoQuy> => doi<BaoCaoQuy>(await luuBaoCao(k, ky.quy[2], { so }));
    // Chỉ xét W2: các đơn vị cùng loại khác trong tệp test này đã gửi số 0 nên W1 có thể cùng hiện (mức giữa bằng 0).
    const w2 = (d: BaoCaoQuy): string[] => maKiem(d, 'canhBao').filter((m) => m.startsWith('W2'));
    await dienDu(k, ky.quy[2], { ngayKy: '2027-07-02' });
    // Giữ nguyên như quý trước: không cảnh báo.
    expect(w2(await luu({ S01: 10, S06: 50, S07: 2_000, S09: 50, S12: 0, S02: 1 }))).toEqual([]);
    // Sát ngưỡng: 49 chưa báo, 50 thì báo; chiều giảm 50 thành 10; ô tiền 2 thành 10 triệu đồng.
    expect(w2(await luu({ S01: 49, S06: 11, S07: 9_999 }))).toEqual([]);
    const d = await luu({ S01: 50, S06: 10, S07: 10_000 });
    expect(d.kiemTra.canhBao.filter((m) => m.ma === 'W2').map((m) => m.thongBao)).toEqual([
      'S01 tăng mạnh so với quý trước: từ 10 cuộc thành 50 cuộc. Kiểm tra lại số này.',
      'S06 giảm mạnh so với quý trước: từ 50 lượt thành 10 lượt. Kiểm tra lại số này.',
      'S07 tăng mạnh so với quý trước: từ 2 triệu đồng thành 10 triệu đồng. Kiểm tra lại số này.',
    ]);
    // Quý trước bằng 0 (S12) hoặc số nhỏ (S02 từ 1 lên 9): không xét. Quý này về 0 từ 50: giảm mạnh.
    expect(w2(await luu({ S01: 10, S06: 50, S07: 2_000, S12: 500, S02: 9 }))).toEqual([]);
    expect(w2(await luu({ S06: 0 }))).toEqual(['W2:S06']);
    // Ngưỡng từ cấu hình: bội số 3 thì 10 thành 30 đã báo; giá trị tối thiểu 31 thì 30 chưa báo.
    await luu({ S01: 30, S06: 50 });
    expect(w2(await layBaoCao(k, ky.quy[2]))).toEqual([]);
    await datNguong(bo, 'nguong.tang_giam.boi_so', 3);
    expect(w2(await layBaoCao(k, ky.quy[2]))).toEqual(['W2:S01']);
    await datNguong(bo, 'nguong.tang_giam.gia_tri_toi_thieu', 31);
    expect(w2(await layBaoCao(k, ky.quy[2]))).toEqual([]);
    await veNguongGoc(bo);
    // Gửi được dù có W2; hàng chờ của Phòng 2 có dấu W2.
    await luu({ S01: 50 });
    const gui = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[2]));
    expect([gui.trangThai, w2(gui)]).toEqual(['DA_GUI', ['W2:S01']]);
    expect((await hangCho(ky.quy[2])).find((b) => b.donVi.id === id)!.dauHieu).toContain('W2');
  });

  it('W3: việc đã khai hoàn thành, đang chờ xác nhận mà không có minh chứng; Phòng 2 xử lý việc đó xong thì hết cảnh báo', async () => {
    const { k, id } = await donViMoi();
    datNgayNghiepVu('2027-04-05');
    expect(maKiem(await layBaoCao(k, ky.quy[1]), 'canhBao')).toEqual([]);
    const nv = await idNhiemVu(bo.db, 'CHUNG-02');
    const v = doi<ViecChiTiet>(await guiHoanThanh(k, nv, '2027-04-01', { phienBan: 0, lyDoCham: 'Chậm do chờ hướng dẫn (mẫu).' }));
    expect([v.trangThai, v.thieuMinhChung]).toEqual(['CHO_XAC_NHAN', true]);
    const d = await layBaoCao(k, ky.quy[1]);
    expect(d.kiemTra.canhBao).toEqual([{ ma: 'W3', o: null, thongBao: 'Còn 1 việc khai hoàn thành nhưng thiếu minh chứng: CHUNG-02.' }]);
    // Không chặn gửi; Phòng 2 thấy ở trang chi tiết.
    const gui = await dienVaGui(k, ky.quy[1], { ngayKy: '2027-04-02' });
    expect([gui.trangThai, maKiem(gui, 'canhBao')]).toEqual(['DA_GUI', ['W3:']]);
    expect(maKiem(await xemBaoCao(td, id, ky.quy[1]), 'canhBao')).toEqual(['W3:']);
    // Việc không có minh chứng thì Phòng 2 không xác nhận hoàn thành được (đợt 2); trả lại việc đó thì hết W3.
    expect((await xacNhanViec(td, v.id!, { phienBan: v.phienBan })).status).toBe(409);
    doi(await traLaiViec(td, v.id!, v.phienBan));
    expect(maKiem(await xemBaoCao(td, id, ky.quy[1]), 'canhBao')).toEqual([]);
  });

  it('W4 và "Nộp sau hạn": ký trước ngày cuối quý vẫn gửi được, hàng chờ có dấu W4; gửi sau hạn nộp có dấu NOP_SAU_HAN', async () => {
    const som = await donViMoi();
    const muon = await donViMoi();
    // Hạn nộp quý I/2027 mặc định là 10/4/2027.
    datNgayNghiepVu('2027-04-10');
    const d = await dienDu(som.k, ky.quy[1], { ngayKy: '2027-03-30' });
    expect(d.kiemTra).toEqual({
      loi: [],
      canhBao: [{ ma: 'W4', o: 'ngayKy', thongBao: 'Báo cáo ký trước ngày cuối quý: số liệu có thể chưa đủ cả quý.' }],
    });
    const gui = doi<BaoCaoQuy>(await guiBaoCao(som.k, ky.quy[1], d.phienBan));
    expect([gui.trangThai, gui.nopSauHan]).toEqual(['DA_GUI', false]);
    datNgayNghiepVu('2027-04-11');
    const tre = await dienVaGui(muon.k, ky.quy[1], { ngayKy: '2027-03-31' });
    expect([tre.trangThai, tre.nopSauHan, tre.kiemTra.canhBao]).toEqual(['DA_GUI', true, []]);
    const cho = await hangCho(ky.quy[1]);
    expect(cho.find((b) => b.donVi.id === som.id)!.dauHieu).toEqual(['W4']);
    expect(cho.find((b) => b.donVi.id === muon.id)!.dauHieu).toEqual(['NOP_SAU_HAN']);
    // Nhật ký ghi đúng cờ nộp sau hạn, không ghi số liệu.
    const nk = await bo.db.nhatKy.findMany({ where: { hanhDong: 'bao_cao.gui', doiTuong: { in: [`bao_cao_quy:${gui.id}`, `bao_cao_quy:${tre.id}`] } }, orderBy: { id: 'asc' } });
    expect(nk.map((n) => n.chiTiet)).toEqual([
      { maDonVi: som.id, tenDonVi: som.tk.tenDonVi, ky: 'quý I/2027', nopSauHan: false },
      { maDonVi: muon.id, tenDonVi: muon.tk.tenDonVi, ky: 'quý I/2027', nopSauHan: true },
    ]);
  });
});
