// Sau đợt 7 (AUDIT.md mục 7.17): hướng dẫn cách B phải đi được từ đầu đến cuối với đúng tình huống ghi ở đầu trang
// (bản thử, thư mục C:\nq04-thu, dữ liệu mẫu). Bản trước đó làm đúng từng bước thì không chạy được: không có bước nạp
// dữ liệu mẫu, lệnh mở đường hầm ghi cổng của bản chính, và bảo mở tệp .env khi chưa có tệp đó.
//
// Tệp này giữ các điều đã hở. Số cổng, ngày giả lập và câu màn hình lấy từ chính tệp lệnh và mã của kho, không chép
// tay vào test:
//   1. Cổng, ngày giả lập, thư mục bản B ghi khớp nap-du-lieu-mau.bat, src/models/env.ts và hướng dẫn cài đặt.
//   2. Thứ tự: nạp dữ liệu mẫu, kiểm trên chính máy, bật chế độ Internet, rồi mới mở đường hầm.
//   3. Năm dòng bật chế độ Internet của bản B đủ để máy chủ nhận; các câu báo thiếu cấu hình trích đúng phần đầu.
//   4. Câu màn hình trích trong bản B có nguyên văn trong tệp .bat và trong mã.
//   5. Cấu hình của bản B sau bước tắt hai giới hạn theo địa chỉ mạng, đo trên ứng dụng thật (CSDL tạm, không mở cổng):
//      khóa theo tài khoản còn, và giới hạn số lần GỌI đăng nhập theo địa chỉ mạng VẪN CÒN.
// Tên máy trong tệp này chỉ là tên ví dụ. Không có mật khẩu hay tên thật nào.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { loiCheDoInternet } from '@/models/env';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { Khach, cauLoi, maLoi } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
/** Đọc tệp của kho; tệp .bat dùng CRLF nên đưa về LF. */
const doc = (...p: string[]): string => readFileSync(path.join(GOC, ...p), 'utf8').replace(/\r\n/g, '\n');

const B = doc('docs', 'dua-len-internet', 'B-may-cua-ban-qua-duong-ham.md');
const CHON_CACH = doc('docs', 'dua-len-internet', '00-chon-cach-nao.md');
const CAI_DAT = doc('docs', 'HUONG-DAN-CAI-DAT.md');
const NAP = doc('nap-du-lieu-mau.bat');
const MA_ENV = doc('src', 'models', 'env.ts');
const MA_MAY_CHU = doc('src', 'api', 'server.ts');
const CAC_TEP_BAT = ['cai-dat.bat', 'nap-du-lieu-mau.bat', 'chay.bat', 'tu-khoi-dong.bat', 'go-tu-khoi-dong.bat'].map((t) => doc(t)).join('\n');
// Mã có các câu máy chủ in hoặc trả về mà bản B trích: cấu hình, khởi động, kiểm tên máy, hai giới hạn "quá nhanh",
// và bảng câu lỗi chung (câu của giới hạn số lần gọi đăng nhập nằm ở đó).
const MA = [MA_ENV, MA_MAY_CHU, doc('src', 'auth', 'middleware.ts'), doc('src', 'api', 'middleware', 'rate-limit.ts'), doc('src', 'core', 'errors.ts')].join('\n');

/** Nhóm bắt đầu tiên của mẫu; không khớp thì dừng ngay với tên thứ đang tìm. */
function mot(mau: RegExp, nguon: string, ten: string): string {
  const giaTri = mau.exec(nguon)?.[1];
  if (giaTri === undefined) throw new Error(`Không tìm thấy ${ten}`);
  return giaTri;
}

// Ba giá trị gốc: lấy từ tệp lệnh và mã, không ghi số vào test.
const CONG_THU = mot(/^>\.env echo PORT=(\d+)$/m, NAP, 'dòng ghi PORT của nap-du-lieu-mau.bat');
const NGAY_GIA_LAP = mot(/^>>\.env echo NGAY_GIA_LAP=(\d{4}-\d{2}-\d{2})$/m, NAP, 'dòng ghi NGAY_GIA_LAP của nap-du-lieu-mau.bat');
const CONG_CHINH = mot(/^\s*PORT: soNguyen\((\d+),/m, MA_ENV, 'cổng mặc định trong src/models/env.ts');

const TEN_MAY = 'may-thu-01.ten-mang-vi-du.ts.net';
const THU_MUC_THU = 'C:\\nq04-thu';
const THU_MUC_CHINH = 'C:\\nq04';

/** Vị trí đầu tiên của một chuỗi trong bản B; không có thì test hỏng ở đây. */
function viTri(chuoi: string): number {
  const o = B.indexOf(chuoi);
  expect(o, `bản B thiếu: ${chuoi}`).toBeGreaterThanOrEqual(0);
  return o;
}

const PHAN = [...B.matchAll(/^## Phần (\d+)\. (.+)$/gm)].map((m) => ({ so: Number(m[1]), ten: m[2] ?? '', o: m.index }));
const MUC_CON = new Set([...B.matchAll(/^### (\d+\.\d+)\. /gm)].map((m) => m[1]));

/** Số của phần có tiêu đề chứa chuỗi đã cho (phải có đúng một phần như vậy). */
function soPhan(chuaChuoi: string): number {
  const khop = PHAN.filter((p) => p.ten.includes(chuaChuoi));
  expect(khop, `bản B phải có đúng một phần có tiêu đề chứa "${chuaChuoi}"`).toHaveLength(1);
  return khop[0]?.so ?? -1;
}

/** Thân của một phần: từ tiêu đề của nó tới tiêu đề phần kế (hoặc hết tệp). */
function thanPhan(so: number): string {
  const i = PHAN.findIndex((p) => p.so === so);
  expect(i, `bản B thiếu Phần ${so}`).toBeGreaterThanOrEqual(0);
  return B.slice(PHAN[i]?.o, PHAN[i + 1]?.o);
}

// Chữ nằm trong dấu ` và từng dòng của khối mã: đó là những chỗ bản B trích màn hình hoặc lệnh.
const KHOI_MA = /^[ \t]*```[a-z]*\n([\s\S]*?)^[ \t]*```/gm;
const DONG_KHOI_MA = [...B.matchAll(KHOI_MA)].flatMap((m) => (m[1] ?? '').split('\n').map((d) => d.trim())).filter((d) => d !== '');
const CHU_TRONG_NHAY = [...B.replace(KHOI_MA, '').matchAll(/`([^`\n]+)`/g)].map((m) => m[1] ?? '');
const CAC_CHO_TRICH = [...new Set([...CHU_TRONG_NHAY, ...DONG_KHOI_MA])];
const KHONG_DAU = (s: string): boolean => /^[\x20-\x7e]+$/.test(s);

describe('Bản B: một tình huống, đúng cổng và thư mục của bản thử', () => {
  it('cổng bản thử (tệp nạp dữ liệu mẫu ghi vào .env) khác cổng mặc định; hướng dẫn cài đặt ghi cùng hai số và hai thư mục đó', () => {
    expect(CONG_THU).not.toBe(CONG_CHINH);
    expect(CAI_DAT).toContain(`| Cổng | ${CONG_CHINH} | ${CONG_THU} |`);
    expect(CAI_DAT).toContain(`| Thư mục | \`${THU_MUC_CHINH}\` | \`${THU_MUC_THU}\` |`);
  });

  it('mọi lệnh mở đường hầm và mọi địa chỉ localhost trong bản B dùng cổng của bản thử; cổng bản chính chỉ có ở câu "không đưa bản chính"', () => {
    const lenhHam = [...B.matchAll(/funnel --bg (\d+)/g)].map((m) => m[1]);
    expect(lenhHam.length).toBeGreaterThanOrEqual(2);
    expect([...new Set(lenhHam)]).toEqual([CONG_THU]);
    expect(DONG_KHOI_MA.filter((d) => d.includes('funnel --bg'))).toEqual([`"C:\\Program Files\\Tailscale\\tailscale.exe" funnel --bg ${CONG_THU}`]);

    const congLocalhost = [...B.matchAll(/localhost:(\d+)/g)].map((m) => m[1]);
    expect(congLocalhost.length).toBeGreaterThanOrEqual(3);
    expect([...new Set(congLocalhost)]).toEqual([CONG_THU]);

    const dongCoCongChinh = B.split('\n').filter((d) => new RegExp(`(?<!\\d)${CONG_CHINH}(?!\\d)`).test(d));
    expect(dongCoCongChinh).toHaveLength(1);
    expect(dongCoCongChinh[0]).toContain('Không đưa bản chính');
  });

  it('bản B nhắc tệp nạp dữ liệu mẫu và nói đúng hai dòng tệp đó ghi vào .env; ngày giả lập trên đầu trang khớp ngày tệp lệnh đặt', () => {
    expect(B).toContain('**nap-du-lieu-mau.bat**');
    expect(B).toContain(`\`PORT=${CONG_THU}\``);
    expect(B).toContain(`\`NGAY_GIA_LAP=${NGAY_GIA_LAP}\``);
    const [nam, thang, ngay] = NGAY_GIA_LAP.split('-');
    expect(B).toContain(`"Số liệu minh họa. Ngày giả lập: ${ngay}/${thang}/${nam}."`);
    // Bản B dặn không tự tạo tệp .env bằng tay: tệp do tệp nạp dữ liệu mẫu tạo.
    expect(thanPhan(soPhan('Nạp dữ liệu mẫu'))).toContain('Không tự tạo tệp `.env` bằng tay');
  });

  it('bản B chỉ thao tác trong thư mục bản thử: không bảo mở hay sửa gì trong thư mục bản chính', () => {
    expect(B).toContain(`\`${THU_MUC_THU}\\.env\``);
    expect(B).not.toContain(`${THU_MUC_CHINH}\\.env`);
    // Dòng nào nhắc thư mục bản chính thì phải nói rõ đó là bản chính.
    const dongBanChinh = B.split('\n').filter((d) => /C:\\nq04(?!-thu)/.test(d));
    expect(dongBanChinh.length).toBeGreaterThanOrEqual(1);
    for (const d of dongBanChinh) expect(d, d).toContain('bản chính');
    // Mọi chỗ "Trong <thư mục>, bấm đúp" đều là thư mục bản thử.
    const bamDup = [...B.matchAll(/Trong `(C:\\[^`]+)`, bấm đúp/g)].map((m) => m[1]);
    expect(bamDup.length).toBeGreaterThanOrEqual(3);
    expect([...new Set(bamDup)]).toEqual([THU_MUC_THU]);
  });

  it('tệp chọn cách trỏ đúng Phần 1 và Phần 2 của bản B', () => {
    expect(CHON_CACH).toContain(`cài bản thử trong \`${THU_MUC_THU}\` theo cách B Phần 1 và 2`);
    expect(PHAN.find((p) => p.so === 1)?.ten).toContain(THU_MUC_THU);
    expect(PHAN.find((p) => p.so === 2)?.ten).toContain('Nạp dữ liệu mẫu');
  });
});

describe('Bản B: thứ tự các bước', () => {
  it('nạp dữ liệu mẫu, rồi kiểm trên chính máy, rồi bật chế độ Internet, rồi mới mở đường hầm', () => {
    const thuTu = [soPhan('Nạp dữ liệu mẫu'), soPhan('Kiểm bản thử chạy được'), soPhan('Bật chế độ Internet'), soPhan('Mở đường hầm')];
    expect(thuTu).toEqual([...thuTu].sort((a, b) => a - b));
    expect(new Set(thuTu).size).toBe(4);

    const viTriCacBuoc = [viTri('**nap-du-lieu-mau.bat**'), viTri('**Trang Đăng nhập phải hiện.**'), viTri('CHAY_TREN_INTERNET=1'), viTri('funnel --bg')];
    expect(viTriCacBuoc).toEqual([...viTriCacBuoc].sort((a, b) => a - b));
  });

  it('phần mở đường hầm mở đầu bằng điều kiện: chỉ làm khi máy chủ đã in dòng báo chế độ Internet bật', () => {
    const than = thanPhan(soPhan('Mở đường hầm'));
    const dieuKien = than.indexOf('Chỉ làm phần này khi chế độ Internet đã bật');
    expect(dieuKien).toBeGreaterThanOrEqual(0);
    expect(dieuKien).toBeLessThan(than.indexOf('funnel --bg'));
    expect(than.slice(dieuKien, than.indexOf('funnel --bg'))).toContain('`Chế độ Internet: bật`');
    // Lý do phải có điều kiện này: thiếu dòng CHAY_TREN_INTERNET=1 thì máy chủ không báo lỗi gì, cứ chạy ở chế độ thường.
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: false, ALLOWED_HOSTS: [TEN_MAY], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' })).toEqual([]);
  });

  it('các phần đánh số liên tục từ 1; mọi chỗ "Phần N" và "Phần N.M" trong bản B trỏ tới phần có thật của chính nó', () => {
    expect(PHAN.map((p) => p.so)).toEqual(PHAN.map((_, i) => i + 1));
    const troToi = [...B.matchAll(/(HUONG-DAN-CAI-DAT )?Phần (\d+)(?:\.(\d+))?/g)].filter((m) => m[1] === undefined);
    expect(troToi.length).toBeGreaterThanOrEqual(20);
    for (const m of troToi) {
      expect(PHAN.some((p) => p.so === Number(m[2])), m[0]).toBe(true);
      if (m[3] !== undefined) expect(MUC_CON.has(`${m[2]}.${m[3]}`), m[0]).toBe(true);
    }
  });

  it('các chỗ trỏ sang hướng dẫn cài đặt đều có thật và đúng nội dung', () => {
    for (const tieuDe of ['## Phần 1. Chuẩn bị', '## Phần 2. Cài đặt', '## Phần 6. Bản thử và bản chính', '## Phần 10. Khi gặp trục trặc']) {
      expect(CAI_DAT, tieuDe).toContain(`\n${tieuDe}`);
    }
    // "Phần 6 bước 1 đến 4" của bản B là bốn việc đầu của mục tạo bản thử.
    const mucTaoBanThu = CAI_DAT.slice(CAI_DAT.indexOf('### Tạo bản thử và nạp dữ liệu mẫu'), CAI_DAT.indexOf('### Nếu lỡ chạy nap-du-lieu-mau.bat ở bản chính'));
    const viec = [...mucTaoBanThu.matchAll(/^(\d+)\. \*\*([^*]+)\*\*/gm)].map((m) => `${m[1]} ${m[2]}`);
    expect(viec.slice(0, 4)).toEqual(['1 Chép thư mục.', '2 Cài đặt bản thử.', '3 Nạp dữ liệu mẫu.', '4 Ghi lại mật khẩu ngay.']);
    expect(B).toContain('HUONG-DAN-CAI-DAT Phần 6 bước 1: **không chép** thư mục `du-lieu` và tệp `.env`');
    expect(mucTaoBanThu).toContain('**không chép** thư mục `du-lieu` và **không chép** tệp `.env`');
    expect(B).toContain('(HUONG-DAN-CAI-DAT Phần 6 bước 2)');
    expect(B).toContain('**HUONG-DAN-CAI-DAT Phần 6 bước 3 và bước 4**');
    expect(B).toContain('HUONG-DAN-CAI-DAT Phần 10');
  });
});

describe('Bản B: bật chế độ Internet', () => {
  type CauHinh = Parameters<typeof loiCheDoInternet>[0];

  it('khối năm dòng của bản B: đúng năm biến, không thừa không thiếu, và máy chủ nhận cấu hình đó', () => {
    const khoi = mot(/Thêm năm dòng sau[^\n]*\n\n[ \t]*```\n([\s\S]*?)\n[ \t]*```/, B, 'khối năm dòng của bản B');
    const dong = khoi.split('\n').map((d) => d.trim()).filter((d) => d !== '');
    expect(dong).toHaveLength(5);
    const bien = Object.fromEntries(dong.map((d) => [d.slice(0, d.indexOf('=')), d.slice(d.indexOf('=') + 1)]));
    expect(Object.keys(bien).sort()).toEqual(['ALLOWED_HOSTS', 'CHAY_TREN_INTERNET', 'COOKIE_SECURE', 'HOST', 'TRUST_PROXY']);
    expect(bien).toMatchObject({ CHAY_TREN_INTERNET: '1', TRUST_PROXY: '1', HOST: '127.0.0.1', COOKIE_SECURE: 'true' });
    // Chỉ ghi tên, không ghi giao thức, không ghi cổng.
    expect(bien.ALLOWED_HOSTS).toMatch(/^[^:/]+\.ts\.net$/);

    const cauHinh: CauHinh = {
      CHAY_TREN_INTERNET: bien.CHAY_TREN_INTERNET === '1',
      ALLOWED_HOSTS: [TEN_MAY],
      TRUST_PROXY: Number(bien.TRUST_PROXY),
      COOKIE_SECURE: bien.COOKIE_SECURE === 'true',
      HOST: bien.HOST ?? '',
    };
    expect(loiCheDoInternet(cauHinh)).toEqual([]);
    // Dòng máy chủ in khi nhận: bản B trích đúng phần chữ cố định.
    expect(MA_MAY_CHU).toContain('`Chế độ Internet: bật. Tên miền cho phép: ${');
    expect(DONG_KHOI_MA).toContain('Chế độ Internet: bật. Tên miền cho phép: <ten-may>.<ten-mang>.ts.net.');
  });

  it('bảng "Nếu cấu hình còn thiếu": đủ bốn câu máy chủ có thể in, mỗi câu trích đúng phần đầu nguyên văn; khung trên và dưới trích nguyên văn', () => {
    const cauThat = loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [], TRUST_PROXY: 0, COOKIE_SECURE: false, HOST: '0.0.0.0' });
    expect(cauThat).toHaveLength(4);
    const muc = B.slice(viTri('### Nếu cấu hình còn thiếu'), viTri('## Phần 6.'));
    const cauTrich = [...muc.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1] ?? '');
    expect(cauTrich).toHaveLength(4);
    // Bảng ghi rõ: phần đầu là nguyên văn, phần ví dụ hoặc chỉ dẫn dài ở cuối được bỏ bớt (dấu chấm cuối có thể là của bản B).
    for (const that of cauThat) {
      expect(cauTrich.filter((t) => that.startsWith(t.replace(/\.$/, ''))), that).toHaveLength(1);
    }
    for (const khung of ['Chưa mở được hệ thống ở chế độ Internet (CHAY_TREN_INTERNET=1) vì cấu hình chưa đủ:', 'Sửa tệp .env rồi khởi động lại.']) {
      expect(DONG_KHOI_MA).toContain(khung);
      expect(MA_MAY_CHU).toContain(`'${khung}'`);
    }
  });
});

describe('Bản B: câu màn hình trích nguyên văn', () => {
  it('câu không dấu của các tệp .bat: từng câu bản B trích đều có nguyên văn trong tệp lệnh', () => {
    // Chữ không dấu, từ ba từ trở lên, mở đầu bằng chữ hoa, không phải lệnh, đường dẫn hay dòng cấu hình.
    const cau = CAC_CHO_TRICH.filter((s) => KHONG_DAU(s) && s.split(' ').length >= 3 && /^[A-Z]/.test(s) && !/[{}[\]=\\<>]/.test(s));
    expect(cau.length).toBeGreaterThanOrEqual(15);
    for (const c of cau) expect(CAC_TEP_BAT.includes(c), c).toBe(true);
    // Vài câu mốc của luồng phải nằm trong số đó.
    for (const moc of ['CAI DAT XONG.', 'Go C roi nhan Enter', `chay o cong ${CONG_THU}`, 'DANG CHAY HE THONG.', 'NQ04 tu khoi dong']) {
      expect(cau.some((c) => c.includes(moc)), moc).toBe(true);
    }
  });

  it('câu có dấu do máy chủ in: từng câu bản B trích đều có trong mã (chỗ thay bằng số hay tên thì so hai phần quanh nó)', () => {
    const cau = CAC_CHO_TRICH.filter((s) => !KHONG_DAU(s) && s.split(' ').length >= 4 && /^\p{Lu}/u.test(s));
    expect(cau.length).toBeGreaterThanOrEqual(10);
    for (const c of cau) {
      // Bỏ dấu chấm cuối (bảng báo thiếu cấu hình cắt bớt đuôi); cắt ở chỗ điền tên; tách ở chỗ điền số phút.
      const manh = c.replace(/\.$/, '').split('<')[0]?.split(' N ') ?? [];
      expect(manh.length).toBeGreaterThanOrEqual(1);
      for (const m of manh) expect(MA.includes(m.trimEnd()), c).toBe(true);
    }
    expect(cau).toContain('Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.');
  });
});

describe('Cấu hình của bản B sau bước tắt hai giới hạn theo địa chỉ mạng: điều còn và điều không còn (đo trên ứng dụng thật)', () => {
  let bo: BoThu;
  let dc: DanCu;
  // Mức nhỏ để test chạy nhanh; mặc định của phần mềm là 300 lần mỗi 15 phút, không đặt về 0 được.
  const MUC_GOI_DANG_NHAP = 14;
  // Mọi yêu cầu đi qua đường hầm mà lớp chuyển tiếp không báo địa chỉ thật: không có X-Forwarded-For.
  const DAU = { Host: TEN_MAY, Origin: `https://${TEN_MAY}` };

  beforeAll(async () => {
    bo = await dungUngDung({
      env: {
        CHAY_TREN_INTERNET: true,
        ALLOWED_HOSTS: [TEN_MAY],
        TRUST_PROXY: 1,
        COOKIE_SECURE: true,
        API_GIOI_HAN_IP: 0,
        LOGIN_SAI_GIOI_HAN_IP: 0,
        LOGIN_RATE_LIMIT: MUC_GOI_DANG_NHAP,
      },
    });
    dc = await dungDanCu(bo);
  });
  afterAll(() => bo.dong());

  it('hai dòng của bản B là hai biến có thật, nhận giá trị 0; mức gọi đăng nhập theo địa chỉ thì không nhận 0', () => {
    expect(DONG_KHOI_MA).toContain('API_GIOI_HAN_IP=0');
    expect(DONG_KHOI_MA).toContain('LOGIN_SAI_GIOI_HAN_IP=0');
    expect(MA_ENV).toMatch(/^\s*API_GIOI_HAN_IP: soNguyen\(\d+, 0, /m);
    expect(MA_ENV).toMatch(/^\s*LOGIN_SAI_GIOI_HAN_IP: soNguyen\(\d+, 0, /m);
    expect(MA_ENV).toMatch(/^\s*LOGIN_RATE_LIMIT: soNguyen\(300, 1, /m);
  });

  it('khóa theo tài khoản còn; và khi mọi người bị tính là một địa chỉ thì giới hạn số lần GỌI đăng nhập vẫn chặn người gõ đúng mật khẩu', async () => {
    const goi = (tk: { tenDangNhap: string; matKhau: string }, dau: Record<string, string> = DAU): ReturnType<Khach['dangNhap']> =>
      new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau, dau);
    let soLanGoi = 0;

    // Khóa theo tài khoản: sai đủ số lần thì tạm khóa, sau đó gõ đúng cũng không vào được.
    const sai = { tenDangNhap: dc.donViA.tenDangNhap, matKhau: 'Sai-mat-khau-000' };
    for (let i = 1; i <= bo.env.LOGIN_MAX_FAILURES; i++) {
      const res = await goi(sai);
      soLanGoi++;
      expect(res.status, `lần sai ${i}`).toBe(401);
    }
    const biKhoa = await goi(dc.donViA);
    soLanGoi++;
    expect(biKhoa.status).toBe(401);
    expect(cauLoi(biKhoa)).toContain('tạm khóa');

    // Tài khoản khác, cùng địa chỉ: vẫn vào được cho tới khi địa chỉ đó hết mức gọi đăng nhập.
    while (soLanGoi < MUC_GOI_DANG_NHAP) {
      const res = await goi(dc.thamDinh);
      soLanGoi++;
      expect(res.status, `lần gọi ${soLanGoi}`).toBe(200);
    }
    const quaMuc = await goi(dc.thamDinh);
    expect(quaMuc.status).toBe(429);
    expect(maLoi(quaMuc)).toBe('RATE_LIMITED');
    // Câu báo của giới hạn này KHÁC câu "Thao tác quá nhanh" mà bản B trích cho hai giới hạn kia.
    const cauQuaMuc = mot(/^\s*RATE_LIMITED: '([^']+)',$/m, doc('src', 'core', 'errors.ts'), 'câu RATE_LIMITED trong src/core/errors.ts');
    expect(cauLoi(quaMuc)).toBe(cauQuaMuc);
    expect(cauLoi(quaMuc)).not.toContain('Thao tác quá nhanh');

    // Cùng lúc đó, một địa chỉ khác (lớp chuyển tiếp có báo X-Forwarded-For) không bị ảnh hưởng.
    const diaChiKhac = await goi(dc.thamDinh, { ...DAU, 'X-Forwarded-For': '203.0.113.9' });
    expect(diaChiKhac.status).toBe(200);
  });
});
