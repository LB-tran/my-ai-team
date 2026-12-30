// Đợt 2, lượt bổ sung: các điểm sửa sau kiểm toán (ARCHITECTURE.md mục 17.11 điểm 20), kiểm ở mức thành phần và
// thư viện phía trình duyệt. Thành phần được dựng thành HTML tĩnh bằng react-dom/server (không cần trình duyệt);
// app/lib/api-client.ts chạy với fetch, document, XMLHttpRequest giả để đo đúng những gì nó gửi đi và tạo ra.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api, datCsrfToken, datXuLyChung, taiTepLen } from '@app/lib/api-client';
import { boNhoBanNhap, cauVeBanNhap, dangKyLuuNgay, ghiNhoBanNhap, ghiNhoLuuLoi, luuNhapNgay, quenBanNhapDaLuu } from '@app/lib/ban-nhap-da-luu';
import { BangDuLieu } from '@/components/ui/bang-du-lieu';
import { DauHieuViec, NhanTinhTrangViec } from '@/components/ui/nhan-viec';
import { ThanhThe } from '@/components/ui/thanh-the';
import { CAU_NHAC_MAT, LoiNhacMat } from '@/components/ui/thong-bao';
import { dongViec, NhanViec, xongSauHan } from '@/components/viec/hien-viec';
import { CAC_QUYEN, CAC_TINH_TRANG_VIEC } from '@/core/kieu';
import type { NhiemVu, Quyen, TinhTrangViec, ViecHienThi } from '@/core/kieu';
import { TEN_TINH_TRANG_VIEC } from '@/core/nhan';
import { CAC_QUYEN_HAN, coMotTrongCacQuyen, coQuyen, quyenHanCua, trangDauCua } from '@/core/permissions';
import type { QuyenHan } from '@/core/permissions';

const GOC = path.resolve(import.meta.dirname, '..');
const doc = (td: string): string => readFileSync(path.join(GOC, td), 'utf8');
const html = (el: ReactElement): string => renderToStaticMarkup(el);
/** Chữ người dùng đọc được (bỏ thẻ, bỏ ký hiệu trang trí có aria-hidden). */
const chu = (el: ReactElement): string =>
  html(el)
    .replace(/<span[^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

describe('coQuyen(), trangDauCua() với tên quyền lạ: trả lời "không", không ném lỗi (17.11 điểm 20, INFO-35.3)', () => {
  const TEN_LA = [
    '__proto__',
    'constructor',
    'prototype',
    'toString',
    'valueOf',
    'hasOwnProperty',
    'isPrototypeOf',
    '__defineGetter__',
    '__lookupGetter__',
    '',
    ' ',
    'quan_tri',
    'Quan_Tri',
    'QUAN_TRI ',
    ' QUAN_TRI',
    'QUAN_TRI\u0000',
    'ADMIN',
    'ROOT',
    '0',
    'null',
    'undefined',
  ];
  const KHONG_PHAI_CHUOI: unknown[] = [null, undefined, 0, 1, true, false, Number.NaN, {}, Symbol('QUAN_TRI')];

  it('bảng quyền thật không đổi: mỗi quyền có ít nhất một quyền hạn và một trang đầu riêng', () => {
    expect([...CAC_QUYEN].sort()).toEqual(['DON_VI', 'LANH_DAO', 'QUAN_TRI', 'THAM_DINH']);
    for (const q of CAC_QUYEN) {
      expect(quyenHanCua(q).length, q).toBeGreaterThan(0);
      expect(trangDauCua(q), q).toMatch(/^\/[a-z-]+$/);
    }
    expect([trangDauCua('DON_VI'), trangDauCua('THAM_DINH'), trangDauCua('LANH_DAO'), trangDauCua('QUAN_TRI')]).toEqual(['/viec-cua-don-vi', '/tong-quan', '/tong-quan', '/quan-tri']);
  });

  it.each(TEN_LA)('tên %j: không có quyền hạn nào, trang đầu là "/", không ném lỗi', (ten) => {
    const q = ten as Quyen;
    for (const qh of CAC_QUYEN_HAN) {
      expect(() => coQuyen(q, qh), qh).not.toThrow();
      expect(coQuyen(q, qh), qh).toBe(false);
    }
    expect(coMotTrongCacQuyen(q, CAC_QUYEN_HAN)).toBe(false);
    expect(quyenHanCua(q)).toEqual([]);
    expect(trangDauCua(q)).toBe('/');
  });

  it('giá trị không phải chuỗi (null, undefined, số, đối tượng rỗng, ký hiệu): cũng "không", không ném lỗi', () => {
    for (const giaTri of KHONG_PHAI_CHUOI) {
      const q = giaTri as Quyen;
      for (const qh of CAC_QUYEN_HAN) {
        expect(() => coQuyen(q, qh)).not.toThrow();
        expect(coQuyen(q, qh)).toBe(false);
      }
      expect(quyenHanCua(q)).toEqual([]);
      expect(trangDauCua(q)).toBe('/');
    }
  });

  it('quyền thật với tên quyền hạn lạ: "không"', () => {
    for (const q of CAC_QUYEN) {
      for (const ten of [...TEN_LA, 'tai_khoan.quan_ly ', 'TAI_KHOAN.QUAN_LY', '*', 'du_lieu.*']) {
        expect(coQuyen(q, ten as QuyenHan), `${q} / ${JSON.stringify(ten)}`).toBe(false);
      }
    }
  });
});

const nhiemVu = (them: Partial<NhiemVu> = {}): NhiemVu => ({
  id: 1,
  ma: 'CHUNG-01',
  nhomMa: 'CHUNG',
  nhomTen: 'Việc chung',
  laViecChung: true,
  noiDung: 'Nội dung nhiệm vụ dùng cho test',
  tenRutGon: null,
  hanNgay: '2026-06-30',
  chuKy: 'KHONG',
  thoiHanGhi: '30/6/2026',
  canNop: 'Kế hoạch',
  batBuocBanPdf: false,
  chiDanhDauMat: false,
  ...them,
});
const viec = (them: Partial<ViecHienThi> = {}): ViecHienThi => ({
  id: null,
  nhiemVu: nhiemVu(),
  tinhTrang: 'CHUA_CO_SO_LIEU',
  nhomHienThi: 'CO_THOI_HAN',
  trangThai: null,
  deNghi: null,
  daQuaHan: false,
  thieuMinhChung: false,
  biTraLai: false,
  ngayXongThucTe: null,
  lyDoCham: null,
  ngayDuKien: null,
  lyDoKhongPhatSinh: null,
  yKienTraLai: null,
  traLaiLuc: null,
  guiLuc: null,
  xacNhanLuc: null,
  daNhanBanMat: false,
  soMinhChung: 0,
  phienBan: 0,
  ...them,
});

describe('Nhãn "Chưa có số liệu, đã qua thời hạn" (17.11 điểm 20, INFO-27)', () => {
  it('việc chưa khai mà đã qua hạn: nhãn nói rõ đã qua thời hạn; kiểu nhãn vẫn là "chưa có số liệu" (không tính vào "Quá hạn")', () => {
    const el = createElement(NhanTinhTrangViec, { tinhTrang: 'CHUA_CO_SO_LIEU', daQuaHan: true });
    expect(chu(el)).toBe('Chưa có số liệu, đã qua thời hạn');
    expect(html(el)).toBe('<span class="nhan-trang-thai nhan-trang-thai--chua">Chưa có số liệu, đã qua thời hạn</span>');
  });

  it('việc chưa khai còn hạn, hoặc không truyền daQuaHan: vẫn là "Chưa có số liệu"', () => {
    expect(chu(createElement(NhanTinhTrangViec, { tinhTrang: 'CHUA_CO_SO_LIEU', daQuaHan: false }))).toBe('Chưa có số liệu');
    expect(chu(createElement(NhanTinhTrangViec, { tinhTrang: 'CHUA_CO_SO_LIEU' }))).toBe('Chưa có số liệu');
  });

  it('daQuaHan không đổi chữ của bất kỳ tình trạng nào khác', () => {
    for (const tinhTrang of CAC_TINH_TRANG_VIEC.filter((t: TinhTrangViec) => t !== 'CHUA_CO_SO_LIEU')) {
      const co = chu(createElement(NhanTinhTrangViec, { tinhTrang, daQuaHan: true }));
      const khong = chu(createElement(NhanTinhTrangViec, { tinhTrang, daQuaHan: false }));
      expect(co, tinhTrang).toBe(khong);
      expect(co, tinhTrang).toBe(TEN_TINH_TRANG_VIEC[tinhTrang]);
      expect(co, tinhTrang).not.toContain('đã qua thời hạn');
    }
    expect(chu(createElement(NhanTinhTrangViec, { tinhTrang: 'QUA_HAN', chuTrangThai: 'Chưa làm', daQuaHan: true }))).toBe('Quá hạn, chưa làm');
  });

  it('NhanViec lấy đúng daQuaHan của API: cùng một việc chưa khai, trước hạn và sau hạn cho hai nhãn khác nhau', () => {
    expect(chu(createElement(NhanViec, { v: viec({ daQuaHan: false }) }))).toBe('Chưa có số liệu');
    expect(chu(createElement(NhanViec, { v: viec({ daQuaHan: true, nhomHienThi: 'CAN_XU_LY' }) }))).toBe('Chưa có số liệu, đã qua thời hạn');
  });

  it('trang của người của Ban dùng đúng cùng một câu (không có cách viết thứ hai)', () => {
    const ma = [doc('src/components/ui/nhan-viec.tsx'), doc('src/components/viec/ban-viec.tsx')].join('\n');
    expect(ma.match(/Chưa có số liệu, đã qua thời hạn/g)!.length).toBeGreaterThanOrEqual(2);
    expect(ma).not.toMatch(/Chưa có số liệu[,;:]? (?!đã qua thời hạn)(quá hạn|đã quá hạn|qua hạn)/i);
  });
});

describe('Dấu hiệu "Xong sau thời hạn" cho việc đang chờ xác nhận (17.11 điểm 20, INFO-30.4)', () => {
  const choXacNhan = (them: Partial<ViecHienThi> = {}): ViecHienThi =>
    viec({ id: 5, tinhTrang: 'CHO_XAC_NHAN', trangThai: 'CHO_XAC_NHAN', deNghi: 'HOAN_THANH', ngayXongThucTe: '2026-07-01', guiLuc: '2026-07-02T03:00:00.000Z', soMinhChung: 1, phienBan: 3, ...them });

  it('xongSauHan(): chỉ đúng khi đang chờ xác nhận, đề nghị hoàn thành, và ngày xong SAU hạn (đúng ngày hạn thì không)', () => {
    expect(xongSauHan(choXacNhan())).toBe(true);
    expect(xongSauHan(choXacNhan({ ngayXongThucTe: '2026-06-30' }))).toBe(false);
    expect(xongSauHan(choXacNhan({ ngayXongThucTe: '2026-06-29' }))).toBe(false);
    expect(xongSauHan(choXacNhan({ ngayXongThucTe: '2027-01-01' }))).toBe(true);
    expect(xongSauHan(choXacNhan({ ngayXongThucTe: null }))).toBe(false);
    expect(xongSauHan(choXacNhan({ deNghi: 'KHONG_PHAT_SINH', ngayXongThucTe: null }))).toBe(false);
    expect(xongSauHan(choXacNhan({ nhiemVu: nhiemVu({ hanNgay: null }) }))).toBe(false);
    // Đã xác nhận rồi thì nhãn tình trạng tự nói "Hoàn thành chậm"; không lặp dấu hiệu.
    expect(xongSauHan(choXacNhan({ tinhTrang: 'HOAN_THANH_CHAM', trangThai: 'HOAN_THANH', deNghi: null }))).toBe(false);
    expect(xongSauHan(viec({ tinhTrang: 'QUA_HAN', trangThai: 'DANG_LAM', daQuaHan: true }))).toBe(false);
  });

  it('DauHieuViec: hiện đúng chữ "Xong sau thời hạn", kiểu cảnh báo có ký hiệu "!"; không có dấu nào thì không hiện gì', () => {
    const el = createElement(DauHieuViec, { xongSauHan: true });
    expect(chu(el)).toBe('Xong sau thời hạn');
    expect(html(el)).toContain('<span class="nhan-trang-thai nhan-trang-thai--canh"><span class="nhan-trang-thai__ky-hieu" aria-hidden="true">!</span>Xong sau thời hạn</span>');
    expect(html(createElement(DauHieuViec, {}))).toBe('');
    expect(html(createElement(DauHieuViec, { xongSauHan: false, thieuMinhChung: false }))).toBe('');
  });

  it('một dòng việc chờ xác nhận khai xong sau hạn: có "Chờ xác nhận", "đề nghị: hoàn thành", "Xong sau thời hạn"; KHÔNG còn nhãn "Hoàn thành chậm" khi Phòng 2 chưa xác nhận', () => {
    const d = dongViec(choXacNhan());
    const dong = chu(createElement('div', null, d.nhan, d.dauHieu));
    expect(dong).toBe('Chờ xác nhận đề nghị: hoàn thành Xong sau thời hạn');
    expect(dong).not.toContain('Hoàn thành chậm');
    const dungHan = dongViec(choXacNhan({ ngayXongThucTe: '2026-06-30' }));
    expect(chu(createElement('div', null, dungHan.nhan, dungHan.dauHieu))).toBe('Chờ xác nhận đề nghị: hoàn thành');
  });

  it('mã giao diện không còn chỗ nào tự gắn "Hoàn thành chậm" kiểu cảnh báo cạnh việc chờ xác nhận', () => {
    for (const td of ['src/components/viec/hien-viec.tsx', 'src/components/viec/ban-viec.tsx', 'src/pages/cho-xac-nhan.tsx', 'src/pages/viec-cua-don-vi.tsx', 'src/pages/so-lieu-nen.tsx', 'src/pages/don-vi-chi-tiet.tsx']) {
      expect(doc(td), td).not.toMatch(/Hoàn thành chậm/);
    }
    // Chữ "Hoàn thành chậm" chỉ còn ở bảng nhãn dùng chung, cho việc ĐÃ được xác nhận.
    expect(TEN_TINH_TRANG_VIEC.HOAN_THANH_CHAM).toBe('Hoàn thành chậm');
    expect(html(createElement(NhanTinhTrangViec, { tinhTrang: 'HOAN_THANH_CHAM' }))).toContain('nhan-trang-thai--ok');
  });
});

describe('Thanh thẻ: chỉ thẻ đang chọn có aria-controls (17.11 điểm 20, INFO-30.1)', () => {
  const muc = [
    { ma: 'viec', nhan: 'Việc có thời hạn', soDem: 7 },
    { ma: 'so-lieu', nhan: 'Số liệu nền', soDem: 0 },
  ];
  const the = (h: string): string[] => h.match(/<button[^>]*>/g) ?? [];

  it.each(['viec', 'so-lieu'])('đang chọn %s: thẻ đó trỏ tới vùng nội dung của chính nó; thẻ kia không trỏ tới vùng nào (vùng đó không có trong trang)', (dangChon) => {
    const nut = the(html(createElement(ThanhThe, { nhanNhom: 'Loại nội dung chờ', dangChon, onDoi: () => undefined, muc })));
    expect(nut).toHaveLength(2);
    for (const [i, m] of muc.entries()) {
      const chon = m.ma === dangChon;
      expect(nut[i], m.ma).toContain(`id="the-${m.ma}"`);
      expect(nut[i], m.ma).toContain(`aria-selected="${chon}"`);
      expect(nut[i], m.ma).toContain(`tabindex="${chon ? 0 : -1}"`);
      if (chon) expect(nut[i], m.ma).toContain(`aria-controls="noi-dung-${m.ma}"`);
      else expect(nut[i], m.ma).not.toContain('aria-controls');
    }
  });

  it('mã đang chọn không khớp thẻ nào: không thẻ nào có aria-controls; số đếm 0 vẫn hiện là "0"', () => {
    const h = html(createElement(ThanhThe, { nhanNhom: 'N', dangChon: 'khong-co', onDoi: () => undefined, muc }));
    expect(h).not.toContain('aria-controls');
    expect(h).toContain('<span class="thanh-the__so">0</span>');
  });

  it('hai trang dùng thanh thẻ đều đặt id vùng nội dung theo đúng thẻ đang chọn', () => {
    expect(doc('src/pages/cho-xac-nhan.tsx')).toContain('id={`noi-dung-${the}`} role="tabpanel" aria-labelledby={`the-${the}`}');
    expect(doc('src/pages/viec-cua-don-vi.tsx')).toContain('<div id={`noi-dung-${loc}`}>');
  });
});

describe('Mã việc không bị ngắt dòng giữa mã (17.11 điểm 20, INFO-30.2)', () => {
  it('ô đầu dòng là một mã ngắn không có dấu cách: bọc trong .ma-khong-ngat; câu chữ có dấu cách hoặc dài hơn 24 ký tự: để trình duyệt tự ngắt', () => {
    type Dong = { ma: string; nd: string };
    const bang = (ma: string): string =>
      html(
        createElement(BangDuLieu<Dong>, {
          caption: 'Việc mỗi quý: 1 việc, chỉ xem',
          dong: [{ ma, nd: 'Nội dung có dấu cách' }],
          khoaDong: (d: Dong) => d.ma,
          cot: [
            { khoa: 'ma', tieu: 'Mã', hienThi: (d: Dong) => d.ma, cotDau: true },
            { khoa: 'nd', tieu: 'Nội dung', hienThi: (d: Dong) => d.nd },
          ],
        }),
      );
    for (const ma of ['CHUNG-03', 'VPTU-01', 'UBKT-12']) expect(bang(ma), ma).toContain(`<th scope="row"><span class="ma-khong-ngat">${ma}</span></th>`);
    expect(bang('Xã Mẫu 01')).toContain('<th scope="row">Xã Mẫu 01</th>');
    expect(bang('a'.repeat(25))).toContain(`<th scope="row">${'a'.repeat(25)}</th>`);
    // Ô không phải ô đầu dòng không bị bọc.
    expect(bang('CHUNG-03')).toContain('<td class="" data-nhan="Nội dung">Nội dung có dấu cách</td>');
    expect(doc('src/styles/dot-2.css')).toMatch(/\.ma-khong-ngat,[\s\S]{0,80}\{ white-space: nowrap; \}/);
  });
});

describe('Câu cảnh báo của đặc tả mục 12 cạnh bốn ô viết lý do (17.11 điểm 20, INFO-28)', () => {
  const CAU = 'Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo.';

  it('LoiNhacMat: bản gọn và bản thường cùng một câu, đúng nguyên văn đặc tả', () => {
    expect(CAU_NHAC_MAT).toBe(CAU);
    expect(html(createElement(LoiNhacMat, { gon: true }))).toBe(`<p class="loi-nhac-mat loi-nhac-mat--gon">${CAU}</p>`);
    expect(html(createElement(LoiNhacMat, {}))).toBe(`<p class="loi-nhac-mat">${CAU}</p>`);
    // Bản gọn vẫn là chữ 16px trở lên.
    expect(doc('src/styles/dot-2.css')).toMatch(/\.loi-nhac-mat--gon \{[^}]*font: 400 16px\//);
  });

  it('ngay sau mỗi ô "Lý do chậm", "Lý do không phát sinh", "Ý kiến trả lại", "Lý do hủy xác nhận" là câu cảnh báo', () => {
    const sauO = (ma: string, nhan: string): number => {
      const dau = nhan.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Thuộc tính của ô có mũi tên "=>", nên đi tới dấu đóng thẻ "/>" đầu tiên chứ không dừng ở ">" đầu tiên.
      return (ma.match(new RegExp(`<OVietTiep\\s+nhan="${dau}"(?:(?!/>)[\\s\\S])*/>\\s*<LoiNhacMat gon />`, 'g')) ?? []).length;
    };
    const tongO = (ma: string, nhan: string): number => ma.split(`nhan="${nhan}"`).length - 1;
    const capNhat = doc('src/components/viec/cap-nhat-viec.tsx');
    const thamDinh = doc('src/components/viec/thao-tac-tham-dinh.tsx');
    for (const [ma, nhan, so] of [
      [capNhat, 'Lý do chậm (bắt buộc)', 2],
      [capNhat, 'Lý do không phát sinh (bắt buộc)', 1],
      [thamDinh, 'Ý kiến trả lại (bắt buộc khi trả lại)', 1],
      [thamDinh, 'Lý do hủy xác nhận (bắt buộc)', 1],
    ] as const) {
      expect(tongO(ma, nhan), nhan).toBe(so);
      expect(sauO(ma, nhan), nhan).toBe(so);
    }
    // Không còn ô viết tự do nào của hai tệp này đứng một mình.
    for (const ma of [capNhat, thamDinh]) {
      expect((ma.match(/<OVietTiep\b/g) ?? []).length).toBe((ma.match(/<LoiNhacMat gon \/>/g) ?? []).length);
    }
  });
});

// ---------- app/lib/api-client.ts: tải tệp về (D4-01) và tải tệp lên với mã trạng thái lạ (INFO-35.2) ----------

interface TheAGia {
  href: string;
  download: string;
  click: ReturnType<typeof vi.fn>;
  remove: ReturnType<typeof vi.fn>;
}
interface MoiTruongGia {
  fetch: ReturnType<typeof vi.fn>;
  the: TheAGia[];
  gan: ReturnType<typeof vi.fn>;
  tao: ReturnType<typeof vi.spyOn>;
  thuHoi: ReturnType<typeof vi.spyOn>;
  matPhien: ReturnType<typeof vi.fn>;
  phaiDoiMatKhau: ReturnType<typeof vi.fn>;
}

function dungMoiTruong(): MoiTruongGia {
  const the: TheAGia[] = [];
  const gan = vi.fn();
  vi.stubGlobal('document', {
    createElement: (ten: string) => {
      if (ten !== 'a') throw new Error(`api-client tạo thẻ lạ: ${ten}`);
      const a: TheAGia = { href: '', download: '', click: vi.fn(), remove: vi.fn() };
      the.push(a);
      return a;
    },
    body: { appendChild: gan },
  });
  const fetchGia = vi.fn();
  vi.stubGlobal('fetch', fetchGia);
  const matPhien = vi.fn();
  const phaiDoiMatKhau = vi.fn();
  datXuLyChung({ matPhien, phaiDoiMatKhau });
  datCsrfToken('token-cua-phien-thu');
  return { fetch: fetchGia, the, gan, tao: vi.spyOn(URL, 'createObjectURL'), thuHoi: vi.spyOn(URL, 'revokeObjectURL'), matPhien, phaiDoiMatKhau };
}

const PDF = Buffer.from('%PDF-1.4\nnoi dung thu\n%%EOF\n');
const traPdf = (contentDisposition: string | null): Response =>
  new Response(PDF, { status: 200, headers: { 'Content-Type': 'application/pdf', ...(contentDisposition ? { 'Content-Disposition': contentDisposition } : {}) } });
const traLoi = (status: number, code: string, message: string): Response =>
  new Response(JSON.stringify({ error: { code, message } }), { status, headers: { 'Content-Type': 'application/json' } });

describe('Tải tệp về qua api-client: fetch → blob → liên kết tạm → thu hồi (17.11 điểm 20, D4-01)', () => {
  let mt: MoiTruongGia;
  beforeEach(() => {
    vi.useFakeTimers();
    mt = dungMoiTruong();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    datXuLyChung({});
    datCsrfToken(null);
  });

  it('gọi đúng một lệnh GET cùng nguồn tới /api/tep/<id>, kèm cookie, không lưu đệm, KHÔNG gửi X-CSRF-Token, không có thân', async () => {
    mt.fetch.mockResolvedValue(traPdf(`attachment; filename="tep-7.pdf"; filename*=UTF-8''K%E1%BA%BF%20ho%E1%BA%A1ch%2015.pdf`));
    await api.taiVe('/tep/7', 'ten-mac-dinh.pdf');
    expect(mt.fetch).toHaveBeenCalledTimes(1);
    const [diaChi, tuyChon] = mt.fetch.mock.calls[0] as [string, RequestInit];
    expect(diaChi).toBe('/api/tep/7');
    expect(tuyChon.method).toBe('GET');
    expect(tuyChon.credentials).toBe('same-origin');
    expect(tuyChon.cache).toBe('no-store');
    expect(tuyChon.body).toBeUndefined();
    expect(tuyChon.headers).toEqual({ Accept: 'application/json' });
  });

  it('tệp đi qua một liên kết tạm blob: đúng từng byte, tên lấy từ filename* (có dấu), bấm một lần, gỡ khỏi trang, thu hồi địa chỉ sau 1 giây', async () => {
    mt.fetch.mockResolvedValue(traPdf(`attachment; filename="tep-7.pdf"; filename*=UTF-8''K%E1%BA%BF%20ho%E1%BA%A1ch%2015.pdf`));
    await api.taiVe('/tep/7', 'ten-mac-dinh.pdf');
    expect(mt.tao).toHaveBeenCalledTimes(1);
    const blob = mt.tao.mock.calls[0]![0] as Blob;
    expect(blob.type).toBe('application/pdf');
    expect(Buffer.from(await blob.arrayBuffer()).equals(PDF)).toBe(true);
    const diaChiTam = mt.tao.mock.results[0]!.value as string;
    expect(diaChiTam).toMatch(/^blob:/);
    expect(mt.the).toHaveLength(1);
    const a = mt.the[0]!;
    expect(a.href).toBe(diaChiTam);
    expect(a.download).toBe('Kế hoạch 15.pdf');
    expect(mt.gan).toHaveBeenCalledTimes(1);
    expect(a.click).toHaveBeenCalledTimes(1);
    expect(a.remove).toHaveBeenCalledTimes(1);
    // Chưa tới 1 giây thì chưa thu hồi (trình duyệt cần địa chỉ để bắt đầu tải); sau đó phải thu hồi đúng địa chỉ đó.
    vi.advanceTimersByTime(999);
    expect(mt.thuHoi).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(mt.thuHoi).toHaveBeenCalledTimes(1);
    expect(mt.thuHoi).toHaveBeenCalledWith(diaChiTam);
  });

  it.each([
    ['không có header: dùng tên gốc trang đã biết', null, 'ten-goc.pdf'],
    ['chỉ có filename thường', 'attachment; filename="tep-12.pdf"', 'tep-12.pdf'],
    ['filename* hỏng mã hóa: lùi về filename thường', `attachment; filename="tep-12.pdf"; filename*=UTF-8''%E0%A4%A`, 'tep-12.pdf'],
    ['tên có dấu gạch chéo: đổi thành gạch dưới, không thành đường dẫn', `attachment; filename="tep-12.pdf"; filename*=UTF-8''..%2F..%2Fetc%2Fpasswd.pdf`, '.._.._etc_passwd.pdf'],
    ['tên có dấu gạch chéo ngược', `attachment; filename="tep-12.pdf"; filename*=UTF-8''..%5C..%5Cboot.pdf`, '.._.._boot.pdf'],
    ['tên có thẻ HTML: giữ là chữ, chỉ gán vào thuộc tính download', `attachment; filename="tep-12.pdf"; filename*=UTF-8''%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E.pdf`, '<img src=x onerror=alert(1)>.pdf'],
  ])('tên tệp tải về, %s', async (_ten, header, mongDoi) => {
    mt.fetch.mockResolvedValue(traPdf(header));
    await api.taiVe('/tep/12', 'ten-goc.pdf');
    expect(mt.the).toHaveLength(1);
    expect(mt.the[0]!.download).toBe(mongDoi);
    expect(mt.the[0]!.href).toMatch(/^blob:/);
  });

  it('hết phiên (401 UNAUTHENTICATED): báo cho lớp phiên để về trang Đăng nhập, ném ApiError; KHÔNG tạo liên kết, KHÔNG tạo blob', async () => {
    mt.fetch.mockResolvedValue(traLoi(401, 'UNAUTHENTICATED', 'Phiên làm việc đã hết. Đăng nhập lại.'));
    const loi = await api.taiVe('/tep/7', 'x.pdf').catch((e: unknown) => e);
    expect(loi).toBeInstanceOf(ApiError);
    expect([(loi as ApiError).status, (loi as ApiError).code]).toEqual([401, 'UNAUTHENTICATED']);
    expect(mt.matPhien).toHaveBeenCalledTimes(1);
    expect(mt.the).toHaveLength(0);
    expect(mt.tao).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    expect(mt.thuHoi).not.toHaveBeenCalled();
  });

  it('tệp mất trên đĩa hoặc không thuộc phạm vi (404): ném ApiError mang đúng câu của máy chủ để trang hiện; không coi là hết phiên; không tạo liên kết', async () => {
    mt.fetch.mockResolvedValue(traLoi(404, 'NOT_FOUND', 'Tệp không còn trong kho. Báo quản trị.'));
    const loi = (await api.taiVe('/tep/7', 'x.pdf').catch((e: unknown) => e)) as ApiError;
    expect(loi).toBeInstanceOf(ApiError);
    expect([loi.status, loi.code, loi.message]).toEqual([404, 'NOT_FOUND', 'Tệp không còn trong kho. Báo quản trị.']);
    expect(mt.matPhien).not.toHaveBeenCalled();
    expect(mt.the).toHaveLength(0);
    expect(mt.tao).not.toHaveBeenCalled();
  });

  it('còn phải đổi mật khẩu (403 PASSWORD_CHANGE_REQUIRED): chuyển sang đổi mật khẩu, không tải gì', async () => {
    mt.fetch.mockResolvedValue(traLoi(403, 'PASSWORD_CHANGE_REQUIRED', 'Phải đổi mật khẩu trước.'));
    await expect(api.taiVe('/tep/7', 'x.pdf')).rejects.toBeInstanceOf(ApiError);
    expect(mt.phaiDoiMatKhau).toHaveBeenCalledTimes(1);
    expect(mt.the).toHaveLength(0);
  });

  it('mất mạng: ApiError NETWORK_ERROR với câu tiếng Việt; trả lời lỗi không phải JSON: câu mặc định theo mã, không lộ thân trả lời', async () => {
    mt.fetch.mockRejectedValueOnce(new TypeError('fetch failed'));
    const mang = (await api.taiVe('/tep/7', 'x.pdf').catch((e: unknown) => e)) as ApiError;
    expect([mang.status, mang.code, mang.message]).toEqual([0, 'NETWORK_ERROR', 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.']);
    mt.fetch.mockResolvedValueOnce(new Response('<html><body>loi cua may trung gian /duong/dan/noi/bo</body></html>', { status: 502 }));
    const la = (await api.taiVe('/tep/7', 'x.pdf').catch((e: unknown) => e)) as ApiError;
    expect([la.status, la.message]).toEqual([502, 'Hệ thống gặp lỗi. Thử lại sau hoặc báo quản trị.']);
    expect(mt.the).toHaveLength(0);
  });

  it('lệnh tải phiếu bằng POST (đợt 1) dùng chung đường này và vẫn gửi X-CSRF-Token; lệnh GET thì không bao giờ gửi', async () => {
    mt.fetch.mockResolvedValue(traPdf('attachment; filename="phieu.pdf"'));
    await api.taiTep('/quan-tri/tai-khoan/phieu', 'phieu.pdf');
    const [diaChi, tuyChon] = mt.fetch.mock.calls[0] as [string, RequestInit];
    expect([diaChi, tuyChon.method]).toEqual(['/api/quan-tri/tai-khoan/phieu', 'POST']);
    expect((tuyChon.headers as Record<string, string>)['X-CSRF-Token']).toBe('token-cua-phien-thu');
    expect(mt.the[0]!.download).toBe('phieu.pdf');
  });

  it('nơi gọi duy nhất trên giao diện: nút "Tải tệp về" của khối minh chứng, địa chỉ dựng từ mã số tệp; lỗi hiện thành thông báo trên trang', () => {
    const ma = doc('src/components/viec/minh-chung-viec.tsx');
    // Đợt 7: giữ nguyên đối tượng lỗi (để 429 hiện thành "Chờ một lát"), hiện qua thành phần BaoLoi. Tính chất canh ở
    // đây không đổi: địa chỉ dựng từ MÃ SỐ tệp, đi qua api.taiVe, và câu lỗi hiện thành CHỮ trên trang (không chèn HTML).
    expect(ma).toContain('api.taiVe(`/tep/${tepId}`, tenGoc).catch((e: unknown) => setLoiTaiVe(e));');
    expect(ma).toContain('function taiVe(tepId: number, tenGoc: string) {');
    expect(ma).toContain('const [loiTaiVe, setLoiTaiVe] = useState<unknown>(null);');
    expect(ma).toContain('<BaoLoi loi={loiTaiVe} />');
    expect(ma.match(/\bapi\.taiVe\s*\(/g)).toHaveLength(1);
    const baoLoi = doc('src/components/chung/bao-loi.tsx');
    expect(baoLoi).toContain("const cau = typeof loi === 'string' ? loi : thongDiepLoi(loi);");
    expect(baoLoi).toContain('if (biGioiHan(loi)) return <ThongBaoGioiHan cau={cau} />;');
    expect(baoLoi).not.toMatch(/dangerouslySetInnerHTML|innerHTML|createElement|href|window\.|document\./);
    // Không còn đường tải bằng liên kết thường.
    expect(ma).not.toMatch(/createElement\(\s*['"]a['"]|\.href\s*=|\/api\/tep/);
  });
});

/** XMLHttpRequest giả: ghi lại lệnh gọi, để test tự trả lời. */
class XhrGia {
  static cuoi: XhrGia | null = null;
  status = 0;
  responseText = '';
  upload: { onprogress: ((e: unknown) => void) | null } = { onprogress: null };
  onload: (() => unknown) | null = null;
  onerror: (() => void) | null = null;
  onabort: (() => void) | null = null;
  onloadend: (() => void) | null = null;
  lenhMo: [string, string] | null = null;
  header: Record<string, string> = {};
  than: unknown = null;
  constructor() {
    XhrGia.cuoi = this;
  }
  open(method: string, url: string): void {
    this.lenhMo = [method, url];
  }
  setRequestHeader(ten: string, giaTri: string): void {
    this.header[ten] = giaTri;
  }
  send(than: unknown): void {
    this.than = than;
  }
  abort(): void {
    this.onabort?.();
  }
  traLoi(status: number, than: string): void {
    this.status = status;
    this.responseText = than;
    void this.onload?.();
    this.onloadend?.();
  }
}

describe('Tải tệp lên: mã trạng thái lạ không làm lượt tải treo (17.11 điểm 20, INFO-35.2)', () => {
  let mt: MoiTruongGia;
  beforeEach(() => {
    mt = dungMoiTruong();
    vi.stubGlobal('XMLHttpRequest', XhrGia);
    XhrGia.cuoi = null;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    datXuLyChung({});
    datCsrfToken(null);
  });

  /** Kết quả của lượt tải, hoặc 'TREO' nếu sau 300 ms vẫn chưa xong và chưa hỏng. */
  async function tai(status: number, than: string): Promise<unknown> {
    const luot = taiTepLen<{ id: number }>('POST', '/viec-cua-toi/3/minh-chung/tep', new Blob([PDF]), 'a.pdf', { onTienDo: () => undefined, signal: new AbortController().signal });
    XhrGia.cuoi!.traLoi(status, than);
    return Promise.race([luot.then((v) => ({ xong: v }), (e: unknown) => e), new Promise((r) => setTimeout(() => r('TREO'), 300))]);
  }

  it('gửi đúng một lệnh cùng nguồn, có X-CSRF-Token, kiểu PDF, tên tệp đã mã hóa (không đổi so với lượt kiểm trước)', async () => {
    expect(await tai(201, JSON.stringify({ data: { id: 9 } }))).toEqual({ xong: { id: 9 } });
    const x = XhrGia.cuoi!;
    expect(x.lenhMo).toEqual(['POST', '/api/viec-cua-toi/3/minh-chung/tep']);
    expect(x.header).toEqual({ Accept: 'application/json', 'Content-Type': 'application/pdf', 'X-Ten-Tep': 'a.pdf', 'X-CSRF-Token': 'token-cua-phien-thu' });
    expect(x.than).toBeInstanceOf(Blob);
  });

  it.each([304, 204 + 100, 101, 103, 205, 600, 999, 0, 199])('máy trung gian trả mã %i: lượt tải báo HỎNG bằng ApiError có câu tiếng Việt, không treo, không ném lỗi lạc', async (status) => {
    const kq = await tai(status, '');
    expect(kq).not.toBe('TREO');
    expect(kq).toBeInstanceOf(ApiError);
    expect((kq as ApiError).message).toMatch(/^(Hệ thống gặp lỗi\. Thử lại sau hoặc báo quản trị\.|Không thực hiện được\. Tải lại trang rồi thử lại\.)$/);
    expect(mt.matPhien).not.toHaveBeenCalled();
  });

  it('các mã lỗi thường gặp vẫn ra đúng câu của máy chủ: 409, 413, 429, 507; 401 báo hết phiên', async () => {
    for (const [status, code, cau] of [
      [409, 'CONFLICT', 'Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại.'],
      [413, 'PAYLOAD_TOO_LARGE', 'Tệp vượt quá 20 MB.'],
      [429, 'RATE_LIMITED', 'Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp.'],
      [507, 'STORAGE_FULL', 'Dung lượng tệp của đơn vị đã đầy. Xóa bớt tệp không cần hoặc báo Ban Nội chính.'],
    ] as const) {
      const kq = (await tai(status, JSON.stringify({ error: { code, message: cau } }))) as ApiError;
      expect([kq.status, kq.code, kq.message], String(status)).toEqual([status, code, cau]);
    }
    expect(mt.matPhien).not.toHaveBeenCalled();
    const het = (await tai(401, JSON.stringify({ error: { code: 'UNAUTHENTICATED', message: 'Phiên làm việc đã hết. Đăng nhập lại.' } }))) as ApiError;
    expect([het.status, het.code]).toEqual([401, 'UNAUTHENTICATED']);
    expect(mt.matPhien).toHaveBeenCalledTimes(1);
  });

  it('trả lời 2xx mà thân không phải JSON: báo hỏng, không coi là đã lưu', async () => {
    const kq = await tai(200, '<html>trang cua may trung gian</html>');
    expect(kq).toBeInstanceOf(ApiError);
    expect((kq as ApiError).message).toBe('Hệ thống gặp lỗi. Thử lại sau hoặc báo quản trị.');
  });
});

describe('Câu báo hết phiên chỉ nói "đã lưu nháp" khi lượt lưu cuối thành công (17.11 điểm 20, INFO-33.1)', () => {
  const DA_LUU = ' Nội dung đang nhập dở đã được lưu nháp.';
  const CHUA_KIP = ' Nội dung gõ trong vài giây cuối có thể chưa kịp lưu.';
  const go: (() => void)[] = [];
  beforeEach(() => {
    quenBanNhapDaLuu();
    vi.useFakeTimers();
  });
  afterEach(() => {
    for (const g of go.splice(0)) g();
    quenBanNhapDaLuu();
    vi.useRealTimers();
  });

  it('không có bản nháp nào: không thêm câu gì', () => {
    expect(cauVeBanNhap()).toBe('');
  });

  it('có bản nháp đã lưu được: nói đã lưu nháp; bỏ bản nháp đó thì thôi không nói', () => {
    ghiNhoBanNhap('viec:1');
    expect(cauVeBanNhap()).toBe(DA_LUU);
    boNhoBanNhap('viec:1');
    expect(cauVeBanNhap()).toBe('');
  });

  it('lượt lưu gần nhất của MỘT biểu hỏng: không được nói "đã lưu nháp", kể cả khi biểu khác đã lưu được; lưu lại được thì mới nói', () => {
    ghiNhoBanNhap('viec:1');
    ghiNhoBanNhap('so-lieu-nen');
    ghiNhoLuuLoi('viec:1');
    expect(cauVeBanNhap()).toBe(CHUA_KIP);
    ghiNhoBanNhap('viec:1');
    expect(cauVeBanNhap()).toBe(DA_LUU);
    // Chưa từng lưu được lần nào mà lần đầu đã hỏng.
    quenBanNhapDaLuu();
    ghiNhoLuuLoi('viec:2');
    expect(cauVeBanNhap()).toBe(CHUA_KIP);
  });

  it('luuNhapNgay(): gọi mọi biểu đang mở đúng một lần và CHỜ chúng xong rồi mới cho đăng xuất', async () => {
    let xongMot = false;
    const mot = vi.fn(
      () =>
        new Promise<void>((r) =>
          setTimeout(() => {
            xongMot = true;
            ghiNhoBanNhap('viec:1');
            r();
          }, 1200),
        ),
    );
    const hai = vi.fn(() => Promise.resolve());
    go.push(dangKyLuuNgay(mot), dangKyLuuNgay(hai));
    let daXong = false;
    const luot = luuNhapNgay().then(() => {
      daXong = true;
    });
    await vi.advanceTimersByTimeAsync(1000);
    expect([mot.mock.calls.length, hai.mock.calls.length, xongMot, daXong]).toEqual([1, 1, false, false]);
    await vi.advanceTimersByTimeAsync(300);
    await luot;
    expect([xongMot, daXong]).toEqual([true, true]);
    expect(cauVeBanNhap()).toBe(DA_LUU);
  });

  it('mạng treo: chỉ chờ tối đa 5 giây rồi vẫn đăng xuất, và câu báo nói thật là có thể chưa kịp lưu', async () => {
    ghiNhoBanNhap('viec:1');
    go.push(dangKyLuuNgay(() => new Promise<void>(() => undefined)));
    let daXong = false;
    const luot = luuNhapNgay().then(() => {
      daXong = true;
    });
    await vi.advanceTimersByTimeAsync(4900);
    expect(daXong).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    await luot;
    expect(daXong).toBe(true);
    expect(cauVeBanNhap()).toBe(CHUA_KIP);
    // Phiên mới (đăng nhập lại) bắt đầu sạch.
    quenBanNhapDaLuu();
    expect(cauVeBanNhap()).toBe('');
  });

  it('biểu đã đóng (đã gỡ đăng ký) thì không bị gọi; không có biểu nào thì xong ngay', async () => {
    const f = vi.fn(() => Promise.resolve());
    dangKyLuuNgay(f)();
    await luuNhapNgay();
    expect(f).not.toHaveBeenCalled();
    expect(cauVeBanNhap()).toBe('');
  });

  it('sổ nhớ chỉ giữ tên khóa trong bộ nhớ của trang: không ghi vào bộ nhớ trình duyệt, không giữ nội dung bản nháp', () => {
    const ma = doc('app/lib/ban-nhap-da-luu.ts');
    expect(ma).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|caches\b/);
    expect(ma).not.toMatch(/duLieu|noiDung/);
    // Cổng phiên: lưu nốt rồi mới đăng xuất; câu báo lấy từ sổ nhớ.
    const cong = doc('src/components/khung/cong-vao.tsx');
    expect(cong).toContain("void luuNhapNgay().then(() => dangXuat('het-phien'))");
    expect(cong).toContain('state.thongBao += cauVeBanNhap();');
  });
});

describe('"Tải lại dữ liệu" sau lỗi 409 bỏ nội dung đang sửa trước khi nạp lại (17.11 điểm 20, D4-02): rà mã', () => {
  // Hành vi thật được kiểm bằng trình duyệt (AUDIT.md). Ở đây chỉ giữ để lần sửa sau không vô tình nối lại đường cũ.
  it('khối cập nhật việc: xóa lỗi, bỏ nội dung đang sửa và bản nháp, dựng lại khối minh chứng, rồi mới nạp lại', () => {
    const ma = doc('src/components/viec/cap-nhat-viec.tsx');
    const ham = /function taiLaiHet\(\) \{([\s\S]*?)\n {2}\}/.exec(ma)?.[1] ?? '';
    for (const buoc of ['ghi.xoaLoi();', 'boNhap();', 'setThongBao(null);', 'setLanTaiLai((n) => n + 1);', 'onTaiLai();']) expect(ham, buoc).toContain(buoc);
    expect(ham.indexOf('boNhap();')).toBeLessThan(ham.indexOf('onTaiLai();'));
    expect(/function boNhap\(\) \{([\s\S]*?)\n {2}\}/.exec(ma)?.[1]).toContain('setDaSua(false);');
    // Cả hai nút "Tải lại dữ liệu" của khối (lỗi ghi và lỗi của khối minh chứng) đều đi qua hàm này.
    expect(ma).toContain('<LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />');
    expect(ma).toContain('onTaiLai={taiLaiHet}');
    expect(ma).toContain('key={lanTaiLai}');
    expect(ma.match(/onTaiLai=\{onTaiLai\}/g)).toBeNull();
  });

  it('khối thẩm định: xóa lỗi, bỏ ô tích và hai ô viết, rồi mới nạp lại', () => {
    const ma = doc('src/components/viec/thao-tac-tham-dinh.tsx');
    const ham = /function taiLaiHet\(\) \{([\s\S]*?)\n {2}\}/.exec(ma)?.[1] ?? '';
    for (const buoc of ['ghi.xoaLoi();', 'setLoiO({});', 'setBanMat(false);', 'setCamKet(false);', "setYKien('');", "setLyDo('');", 'onTaiLai();']) expect(ham, buoc).toContain(buoc);
    expect(ma).toContain('<LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />');
    expect(ma.match(/onTaiLai=\{onTaiLai\}/g)).toBeNull();
  });

  it('trang Số liệu nền (mẫu đúng từ trước) vẫn giữ cách làm đó', () => {
    const ma = doc('src/pages/so-lieu-nen.tsx');
    const ham = /const taiLaiHet = \(\) => \{([\s\S]*?)\n {2}\};/.exec(ma)?.[1] ?? '';
    for (const buoc of ['ghi.xoaLoi();', 'setLoiO({});', 'nhap.xoa();', 'setSua(null);', 'taiLai();']) expect(ham, buoc).toContain(buoc);
    expect(ma).toContain('<LoiGhi loi={ghi.loi} onTaiLai={taiLaiHet} />');
  });
});
