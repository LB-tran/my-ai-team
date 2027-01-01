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
// Thêm ở lượt soát lại (AUDIT.md mục 7.18; ARCHITECTURE.md mục 22.10 điểm 32):
//   6. D11-01: bước kiểm tự mở lại chỉ đứng sau bước bật tự mở; trước đó không có bước nào bảo khởi động lại máy.
//   7. D11-02: chỗ nào khuyên tắt hai giới hạn theo địa chỉ mạng thì phải nêu giới hạn thứ ba (LOGIN_RATE_LIMIT) còn đó;
//      mức mặc định và khoảng giá trị ghi trong tài liệu khớp src/models/env.ts.
//   8. K2b, K2c, K3: bảng "Nếu cấu hình còn thiếu" đủ SÁU câu; các dòng cửa sổ in ở chế độ Internet trích đúng mã.
//   9. Mục 4.4: các chữ của lệnh `tailscale cert` là một nhóm khai báo riêng (nguồn ngoài kho), chỉ được dùng ở mục 4.4.
// Thêm ở lượt soát lại thứ hai (AUDIT.md mục 7.19; ARCHITECTURE.md mục 22.10 điểm 33):
//  10. D12-01: dòng lệnh nào bắt đầu bằng một đường dẫn Windows đặt trong dấu nháy kép thì phải đứng sau chỉ dẫn mở
//      Command Prompt trong cùng mục, và mục đó không được cho phép PowerShell. Luật này quét mọi tệp hướng dẫn.
//  11. Các chỗ sửa theo ghi chú của mục 7.18 (INFO-163 đến INFO-166, INFO-168, INFO-174) không quay lại dạng cũ.
// Tên máy trong tệp này chỉ là tên ví dụ. Không có mật khẩu hay tên thật nào.
import { readdirSync, readFileSync } from 'node:fs';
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
const MA_LOI = doc('src', 'core', 'errors.ts');
const TU_KHOI_DONG = doc('tu-khoi-dong.bat');
/** Các tệp có thể khuyên tắt giới hạn theo địa chỉ mạng (D11-02). */
const TAI_LIEU_GIOI_HAN: [string, string][] = [
  ['cách A', doc('docs', 'dua-len-internet', 'A-may-chu-thue-mien-phi.md')],
  ['cách B', B],
  ['cách C', doc('docs', 'dua-len-internet', 'C-van-phong-tinh-uy.md')],
  ['tệp chọn cách', CHON_CACH],
  ['bảng kiểm trước khi chạy chính thức', doc('docs', 'dua-len-internet', 'truoc-khi-chay-chinh-thuc.md')],
  ['câu hỏi gửi bộ phận CNTT', doc('docs', 'dua-len-internet', 'cau-hoi-gui-bo-phan-cntt.md')],
  ['hướng dẫn cài đặt', CAI_DAT],
  ['.env.example', doc('.env.example')],
  ['README.md', doc('README.md')],
];
const CAC_TEP_BAT = ['cai-dat.bat', 'nap-du-lieu-mau.bat', 'chay.bat', 'tu-khoi-dong.bat', 'go-tu-khoi-dong.bat'].map((t) => doc(t)).join('\n');
// Mã có các câu máy chủ in hoặc trả về mà bản B trích: cấu hình, khởi động, kiểm tên máy, hai giới hạn "quá nhanh",
// và bảng câu lỗi chung (câu của giới hạn số lần gọi đăng nhập nằm ở đó).
const MA = [MA_ENV, MA_MAY_CHU, doc('src', 'auth', 'middleware.ts'), doc('src', 'api', 'middleware', 'rate-limit.ts'), MA_LOI].join('\n');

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

// Nhóm chữ của lệnh `tailscale cert` (phần mềm của bên khác, không có trong kho nên không so được với tệp nào của kho).
// Khai báo ở đây kèm nguồn để bản B được viết các chữ này trong dấu mã như mọi câu màn hình khác, không phải viết né.
// Nguồn: kho công khai tailscale/tailscale, nhánh chính, tệp cmd/tailscale/cli/cert.go (7.209 byte, tải ngày 01/01/2027),
// hàm runCert, nhánh không có tham số. Mỗi chuỗi dưới là một đoạn liền, nguyên văn, của tệp đó. Mức nguồn: đọc mã, chưa chạy.
// Luật đi kèm (xem describe "mục 4.4" bên dưới): các chữ này chỉ được có trong mục 4.4, và không trùng câu nào của tệp .bat.
const CHU_TAILSCALE_CERT = [
  'Usage: tailscale cert [flags] <domain>',
  'For domain, use',
  'Valid domain options',
  'Tailscale is not running',
  'not enabled',
];
const MUC_4_4 = B.slice(B.indexOf('\n### 4.4. '), B.indexOf('\n## Phần 5. '));

// Mọi tệp hướng dẫn cho người dùng: README.md và mọi tệp .md dưới docs/ (đường dẫn tính từ gốc nq04, dấu gạch chéo xuôi).
const TEP_HUONG_DAN = (readdirSync(path.join(GOC, 'docs'), { recursive: true }) as string[])
  .map((t) => `docs/${t.split(path.sep).join('/')}`)
  .filter((t) => t.endsWith('.md'))
  .concat(['README.md'])
  .sort();
const NGUON = doc('docs', 'dua-len-internet', 'nguon.md');

// D12-01. Dòng lệnh bắt đầu bằng một đường dẫn Windows đặt trong dấu nháy kép, ví dụ "C:\Program Files\...\x.exe" cert.
// Nguồn của luật (ngoài kho): trang about_Operators của Microsoft, mục "Call operator &": PowerShell không chạy một đường
// dẫn đặt trong dấu nháy nếu thiếu toán tử `&`. Đoạn đó viết về tệp kịch bản; áp dụng cho tệp .exe là suy luận.
// Mức nguồn: đọc trang, chưa chạy trên Windows.
const LENH_BAT_DAU_BANG_NHAY = /^"[A-Za-z]:\\/;
const CHI_DAN_COMMAND_PROMPT = /(?:Mở|mở|gõ trong|trong) \*{0,2}Command Prompt\*{0,2}/;
// Câu cho phép PowerShell: một động từ, hoặc chữ "hoặc", "hay", đứng ngay trước chữ PowerShell mà trước nó không có chữ "không".
// "không mở PowerShell", "không dùng PowerShell", "không trong PowerShell", "PowerShell không chạy", "của PowerShell": không khớp.
const CHO_PHEP_POWERSHELL = /(?<!không )(?<!\p{L})(?:mở|dùng|gõ vào|gõ trong|trong|bằng|hoặc|hay) \*{0,2}(?:cửa sổ )?PowerShell/iu;

/** Các dòng lệnh bắt đầu bằng đường dẫn trong dấu nháy kép của một tệp, kèm phần của mục đứng trước nó và cả mục chứa nó. */
function lenhBatDauBangNhay(noiDung: string): { dong: number; lenh: string; truoc: string; caMuc: string }[] {
  const dong = noiDung.split('\n');
  const ketQua: { dong: number; lenh: string; truoc: string; caMuc: string }[] = [];
  let trongKhoi = false;
  let dauMuc = 0;
  dong.forEach((d, i) => {
    if (/^[ \t]*```/.test(d)) {
      trongKhoi = !trongKhoi;
      return;
    }
    if (!trongKhoi && /^#{1,6} /.test(d)) dauMuc = i;
    if (!trongKhoi || !LENH_BAT_DAU_BANG_NHAY.test(d.trim())) return;
    // Hết mục: tiêu đề kế tiếp nằm ngoài khối mã (khối mã đang mở thì dòng đóng khối luôn tới trước tiêu đề đó).
    let cuoiMuc = dong.length;
    let trong = true;
    for (let j = i + 1; j < dong.length; j++) {
      const sau = dong[j] ?? '';
      if (/^[ \t]*```/.test(sau)) trong = !trong;
      else if (!trong && /^#{1,6} /.test(sau)) {
        cuoiMuc = j;
        break;
      }
    }
    ketQua.push({ dong: i + 1, lenh: d.trim(), truoc: dong.slice(dauMuc, i).join('\n'), caMuc: dong.slice(dauMuc, cuoiMuc).join('\n') });
  });
  return ketQua;
}

describe('Bản B: một tình huống, đúng cổng và thư mục của bản thử', () => {
  it('cổng bản thử (tệp nạp dữ liệu mẫu ghi vào .env) khác cổng mặc định; hướng dẫn cài đặt ghi cùng hai số và hai thư mục đó', () => {
    expect(CONG_THU).not.toBe(CONG_CHINH);
    expect(CAI_DAT).toContain(`| Cổng | ${CONG_CHINH} | ${CONG_THU} |`);
    expect(CAI_DAT).toContain(`| Thư mục | \`${THU_MUC_CHINH}\` | \`${THU_MUC_THU}\` |`);
  });

  it('mọi lệnh mở đường hầm và mọi địa chỉ localhost trong bản B dùng cổng của bản thử; cổng bản chính chỉ có ở câu "không đưa bản chính"', () => {
    // Mọi chỗ bản B viết lệnh mở đường hầm, kể cả chỗ gọi tắt ngoài khối lệnh, phải dùng cổng của bản thử. Khối lệnh thì
    // ghim đúng một dòng ở phép so ngay dưới. Không đòi phải có chỗ gọi tắt: bản B được phép trỏ về Phần 6 thay vì lặp lại lệnh.
    const lenhHam = [...B.matchAll(/funnel --bg (\d+)/g)].map((m) => m[1]);
    expect(lenhHam.length).toBeGreaterThanOrEqual(1);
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
    // "Phần 6, bước 1 đến 4" của bản B là bốn việc đầu của mục tạo bản thử.
    const TEN_MUC = 'Tạo bản thử và nạp dữ liệu mẫu';
    const mucTaoBanThu = CAI_DAT.slice(CAI_DAT.indexOf(`### ${TEN_MUC}`), CAI_DAT.indexOf('### Nếu lỡ chạy nap-du-lieu-mau.bat ở bản chính'));
    const viec = [...mucTaoBanThu.matchAll(/^(\d+)\. \*\*([^*]+)\*\*/gm)].map((m) => `${m[1]} ${m[2]}`);
    expect(viec.slice(0, 4)).toEqual(['1 Chép thư mục.', '2 Cài đặt bản thử.', '3 Nạp dữ liệu mẫu.', '4 Ghi lại mật khẩu ngay.']);
    expect(mucTaoBanThu).toContain('**không chép** thư mục `du-lieu` và **không chép** tệp `.env`');
    // Sửa ở lượt soát lại (AUDIT.md INFO-152, mục 7.18): hướng dẫn cài đặt đánh số "Bước 1" đến "Bước 12" xuyên suốt,
    // nên "Phần 6 bước 1" dễ bị đọc thành "Bước 1" (cài Node.js). Nay mỗi chỗ bản B trỏ tới một bước của Phần 6 phải
    // nêu tên mục con chứa các bước đó, ngay trong cùng câu.
    expect(B).toContain(`theo mục "${TEN_MUC}" của HUONG-DAN-CAI-DAT Phần 6, bước 1. Không chép thư mục \`du-lieu\` và tệp \`.env\`.`);
    expect(B).toContain(`Xem mục "${TEN_MUC}" của HUONG-DAN-CAI-DAT Phần 6, bước 2.`);
    expect(B).toContain(`Làm theo mục **"${TEN_MUC}"** của HUONG-DAN-CAI-DAT Phần 6, bước 3 và bước 4`);
    const troBuocPhan6 = B.split('\n').flatMap((d) => d.split(/(?<=\.) /)).filter((cau) => /HUONG-DAN-CAI-DAT Phần 6,? bước/.test(cau));
    expect(troBuocPhan6.length).toBeGreaterThanOrEqual(3);
    for (const cau of troBuocPhan6) expect(cau, cau).toContain(TEN_MUC);
    // Máy chưa có bản chính: bản B thay Bước 2 của hướng dẫn cài đặt (bước đó đòi thư mục bản chính). Tiêu đề phải có thật.
    expect(B).toContain('Việc này thay cho Bước 2 (Đặt thư mục hệ thống vào ổ đĩa) của hướng dẫn cài đặt');
    expect(CAI_DAT).toContain('\n### Bước 2. Đặt thư mục hệ thống vào ổ đĩa\n');
    expect(CAI_DAT).toContain(`Sau khi giải nén, phải có thư mục \`${THU_MUC_CHINH}\`.`);
    const phan1 = thanPhan(1);
    expect(phan1).toContain('Đổi tên thư mục đó thành `nq04-thu`');
    expect(phan1.indexOf('Máy **chưa có** bản chính')).toBeLessThan(phan1.indexOf('Máy **đã có** bản chính'));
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

  it('bảng "Nếu cấu hình còn thiếu": đủ sáu câu máy chủ có thể in, mỗi câu trích đúng phần đầu nguyên văn; khung trên và dưới trích nguyên văn', () => {
    // Sửa ở lượt soát lại (K2b, K2c): hàm kiểm nay có sáu câu, trước là bốn. Bốn câu cũ lấy từ cấu hình thiếu mọi thứ;
    // hai câu mới lấy từ hai mục ALLOWED_HOSTS ghi sai. Bản B viết chỗ in lại mục là "<mục>".
    // Sửa ở lượt 7.20 (K4 (a), ARCHITECTURE.md mục 22.10 điểm 34): trong câu sai dạng, ký tự ngoài ASCII in được của mục
    // nay được in thành dấu "?", nên mục "<mục>" (có chữ "ụ") không còn được in lại nguyên như trước. Cả hai câu nay tạo
    // từ mục thật chỉ gồm ASCII in được (một mục sai dạng, một mục đúng dạng kèm :443), rồi thay chỗ in lại bằng "<mục>".
    // Điều test canh không đổi: phần bản B trích phải là phần đầu nguyên văn của câu máy chủ in.
    const MUC_SAI = `https://${TEN_MAY}`;
    const MUC_443 = `${TEN_MAY}:443`;
    expect(MUC_SAI.length).toBeLessThanOrEqual(80);
    const haiCauMuc = loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [MUC_SAI, MUC_443], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' });
    expect(haiCauMuc).toHaveLength(2);
    // Mục chỉ gồm ASCII in được thì được in lại đúng từng ký tự, trong dấu nháy kép.
    expect(haiCauMuc[0]).toContain(`"${MUC_SAI}"`);
    expect(haiCauMuc[1]).toContain(`"${MUC_443}"`);
    // K4 (a) đo thẳng: mục có chữ có dấu thì phần in lại không còn chữ đó (nên chỗ điền "<mục>" của bản B không phải là mục thật).
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: ['<mục>'], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' })).toEqual([
      'ALLOWED_HOSTS có mục ghi sai dạng: "<m?c>". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn',
    ]);
    const cauThat = [
      ...loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [], TRUST_PROXY: 0, COOKIE_SECURE: false, HOST: '0.0.0.0' }),
      ...haiCauMuc.map((c) => c.replace(`"${MUC_SAI}"`, '"<mục>"').replace(`"${MUC_443}"`, '"<mục>"')),
    ];
    expect(cauThat).toHaveLength(6);
    expect(new Set(cauThat).size).toBe(6);
    // Không còn câu thứ bảy: mọi câu hàm kiểm có trong mã đều đã nằm trong sáu câu trên.
    expect([...MA_ENV.slice(MA_ENV.indexOf('export function loiCheDoInternet')).matchAll(/loi\.push\(/g)]).toHaveLength(6);
    const muc = B.slice(viTri('### Nếu cấu hình còn thiếu'), viTri('## Phần 6.'));
    const cauTrich = [...muc.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1] ?? '');
    expect(cauTrich).toHaveLength(6);
    // Hai câu mới phải trích tới hết câu chỉ dẫn đầu tiên, không chỉ vài chữ đầu.
    expect(cauTrich).toContain('ALLOWED_HOSTS có mục ghi sai dạng: "<mục>". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *.');
    expect(cauTrich.some((t) => t.startsWith('ALLOWED_HOSTS có mục ghi kèm cổng 443: "<mục>". Bỏ phần :443, chỉ ghi tên miền.'))).toBe(true);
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
    // Riêng nhóm chữ của lệnh `tailscale cert` đã khai báo ở đầu tệp thì không phải câu của tệp .bat: bỏ ra khỏi phép so này.
    // Chỉ bỏ đúng chuỗi đã khai báo (có hay không có dấu chấm cuối); câu tiếng Anh nào khác trong dấu mã vẫn bị so.
    const laChuTailscale = (s: string): boolean => CHU_TAILSCALE_CERT.includes(s.replace(/\.$/, ''));
    const cau = CAC_CHO_TRICH.filter(
      (s) => KHONG_DAU(s) && s.split(' ').length >= 3 && /^[A-Z]/.test(s) && !/[{}[\]=\\<>]/.test(s) && !laChuTailscale(s),
    );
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

describe('Bản B: bước kiểm tự mở lại chỉ đứng sau bước bật tự mở (D11-01)', () => {
  // Bản trước bảo khởi động lại máy và kiểm Phần 8.2 ngay ở Phần 7, khi Phần 8.1 (bật tự mở) chưa làm: bước đó chắc chắn
  // không đạt, và bảng trục trặc lại bảo chạy lại lệnh mở đường hầm.
  const o81 = B.indexOf('\n### 8.1. ');
  const o82 = B.indexOf('\n### 8.2. ');
  const LA_BUOC = /^\s*(?:\d+\.|-) /;

  it('mục 8.1 là bật tự mở, mục 8.2 là kiểm tự mở, theo đúng thứ tự đó; bước khởi động lại máy đầu tiên nằm trong 8.2', () => {
    expect(o81).toBeGreaterThan(0);
    expect(o82).toBeGreaterThan(o81);
    expect(B.slice(o81, o82)).toContain('bấm đúp **tu-khoi-dong.bat**');
    expect(B.slice(o81).split('\n')[1]).toBe('### 8.1. Bật tự mở');
    expect(B.slice(o82).split('\n')[1]).toBe('### 8.2. Kiểm tự mở');
    const buocKhoiDongLai = [...B.matchAll(/^\s*\d+\. Khởi động lại máy\.$/gm)].map((m) => m.index);
    expect(buocKhoiDongLai).toHaveLength(1);
    expect(buocKhoiDongLai[0]).toBeGreaterThan(o82);
  });

  it('trước mục 8.1 không có bước nào bảo khởi động lại máy hay bảo làm Phần 8.2; chỗ nhắc Phần 8.2 phải nói rõ là sau Phần 8.1', () => {
    const truoc81 = B.slice(0, o81).split('\n');
    const buocNhacKhoiDongLai = truoc81.filter((d) => LA_BUOC.test(d) && /khởi động lại máy/i.test(d));
    // Chỉ còn đúng một bước nhắc việc này trước 8.1, và bước đó bảo CHƯA làm.
    expect(buocNhacKhoiDongLai).toEqual(['5. Chưa khởi động lại máy ở bước này. Việc kiểm tự mở lại làm ở Phần 8.2, sau khi đã bật tự mở ở Phần 8.1.']);
    const nhac82 = truoc81.filter((d) => d.includes('Phần 8.2'));
    expect(nhac82.length).toBeGreaterThanOrEqual(1);
    for (const d of nhac82) expect(d, d).toMatch(/Phần 8\.2, sau khi đã bật tự mở ở Phần 8\.1/);
    // Phần kiểm trước khi dùng không còn bước nào mở đầu bằng lệnh khởi động lại.
    expect(thanPhan(soPhan('Kiểm trước khi dùng'))).not.toMatch(/^\s*\d+\. \**Khởi động lại/m);
  });

  it('cảnh báo "mỗi máy chỉ bật tự mở cho một bản" đứng trước mục 8.1 và đúng với tệp lệnh: một tên việc duy nhất, lần sau ghi đè lần trước', () => {
    const tenViec = [...new Set([...TU_KHOI_DONG.matchAll(/-TaskName '([^']+)'/g)].map((m) => m[1]))];
    expect(tenViec).toEqual(['NQ04 tu khoi dong']);
    // Ghi đè: lệnh đăng ký có -Force, và không có chỗ nào đặt tên việc theo thư mục.
    expect(TU_KHOI_DONG).toMatch(/Register-ScheduledTask -TaskName 'NQ04 tu khoi dong' [^\n]*-Force/);
    expect(TU_KHOI_DONG).not.toMatch(/-TaskName "/);
    expect(doc('go-tu-khoi-dong.bat')).toContain("Unregister-ScheduledTask -TaskName 'NQ04 tu khoi dong'");
    const canhBao = B.indexOf('**Mỗi máy chỉ bật tự mở cho một bản.**');
    expect(canhBao).toBeGreaterThan(B.indexOf('\n## Phần 8. '));
    expect(canhBao).toBeLessThan(o81);
    const doan = B.slice(canhBao, B.indexOf('\n', canhBao));
    for (const chu of ['`NQ04 tu khoi dong`', 'lần chạy sau ghi đè lần trước', `\`${THU_MUC_CHINH}\``, `\`${THU_MUC_THU}\``, 'chưa chạy trên Windows thật']) {
      expect(doan, chu).toContain(chu);
    }
  });
});

describe('Ba giới hạn đăng nhập: tài liệu nào khuyên tắt hai giới hạn theo địa chỉ mạng thì phải nêu giới hạn thứ ba còn đó (D11-02)', () => {
  // Gốc của mọi con số: src/models/env.ts (mặc định, nhỏ nhất, lớn nhất) và src/api/middleware/rate-limit.ts (cửa sổ 15 phút).
  const [MAC_DINH, NHO_NHAT, LON_NHAT] = (/^\s*LOGIN_RATE_LIMIT: soNguyen\((\d+), (\d+), (\d+)\),$/m.exec(MA_ENV) ?? []).slice(1).map(Number);
  const MA_GIOI_HAN = doc('src', 'api', 'middleware', 'rate-limit.ts');
  const CAU_BI_CHAN = mot(/^\s*RATE_LIMITED: '([^']+)',$/m, MA_LOI, 'câu RATE_LIMITED trong src/core/errors.ts');

  it('gốc trong mã: mặc định 300, nhỏ nhất 1 (không nhận 0), lớn nhất 100000, cửa sổ 15 phút, đếm mọi lần gọi', () => {
    expect([MAC_DINH, NHO_NHAT, LON_NHAT]).toEqual([300, 1, 100000]);
    const ham = MA_GIOI_HAN.slice(MA_GIOI_HAN.indexOf('export const loginRateLimit'), MA_GIOI_HAN.indexOf('export const gioiHanTepExcel'));
    expect(ham).toContain('windowMs: 15 * 60_000');
    // Không có tùy chọn bỏ qua lần thành công: lần đăng nhập đúng cũng bị đếm (phần đo ở describe cuối tệp).
    expect(ham).not.toMatch(/skipSuccessfulRequests|requestWasSuccessful|skip:/);
  });

  it('mỗi chỗ ghi API_GIOI_HAN_IP=0 trong tài liệu: trong cùng đoạn (hoặc đoạn giải thích liền sau khối lệnh) có nêu LOGIN_RATE_LIMIT và chữ "không đặt về 0 được" hoặc "không tắt được"', () => {
    let soCho = 0;
    for (const [ten, noiDung] of TAI_LIEU_GIOI_HAN) {
      const dong = noiDung.split('\n');
      dong.forEach((d, i) => {
        if (!/API_GIOI_HAN_IP=0/.test(d)) return;
        soCho++;
        // Đoạn đang xét: dòng này và tối đa sáu dòng sau (khối lệnh hai dòng, dòng đóng khối, dòng trống, đoạn "Đánh đổi").
        const doan = dong.slice(i, i + 7).join('\n');
        expect(doan, `${ten}, dòng ${i + 1}`).toContain('LOGIN_RATE_LIMIT');
        expect(doan, `${ten}, dòng ${i + 1}`).toMatch(/không đặt về 0 được|không tắt được/);
      });
    }
    // Đang có: bản B (khối lệnh ở Phần 7 bước 4), cách C (mục 2.3), .env.example (đoạn về CHAY_TREN_INTERNET).
    expect(soCho).toBeGreaterThanOrEqual(3);
    // Câu máy chủ in khi TRUST_PROXY=0 cũng khuyên tắt hai giới hạn kia, nên cũng phải nêu giới hạn thứ ba.
    const cauProxy = loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [TEN_MAY], TRUST_PROXY: 0, COOKIE_SECURE: true, HOST: '127.0.0.1' });
    expect(cauProxy).toHaveLength(1);
    expect(cauProxy[0]).toContain('API_GIOI_HAN_IP=0, LOGIN_SAI_GIOI_HAN_IP=0');
    expect(cauProxy[0]).toContain(`LOGIN_RATE_LIMIT, mặc định ${MAC_DINH} lần mỗi 15 phút) vẫn còn và không đặt về 0 được.`);
  });

  it('mọi con số tài liệu ghi cho LOGIN_RATE_LIMIT khớp mã: mặc định, khoảng giá trị, cửa sổ 15 phút, lần gọi bị chặn đầu tiên', () => {
    let soCau = 0;
    for (const [ten, noiDung] of TAI_LIEU_GIOI_HAN) {
      // Tách câu ở dấu chấm có khoảng trắng theo sau; ô của bảng tách ở dấu |.
      const cau = noiDung.split('\n').flatMap((d) => d.split(/(?<=\.) |\|/)).filter((c) => c.includes('LOGIN_RATE_LIMIT'));
      for (const c of cau) {
        soCau++;
        for (const m of c.matchAll(/mặc định:? (\d+)/g)) expect(Number(m[1]), `${ten}: ${c}`).toBe(MAC_DINH);
        for (const m of c.matchAll(/(\d+) lần (?:gọi đăng nhập )?(?:mỗi|trong) (\d+) phút/g)) {
          expect([Number(m[1]), Number(m[2])], `${ten}: ${c}`).toEqual([MAC_DINH, 15]);
        }
        for (const m of c.matchAll(/từ (\d+) đến (\d+)/g)) expect([Number(m[1]), Number(m[2])], `${ten}: ${c}`).toEqual([NHO_NHAT, LON_NHAT]);
      }
    }
    expect(soCau).toBeGreaterThanOrEqual(9);
    // "Lần gọi thứ 301": đúng một số, bằng mặc định cộng 1, ở mọi tệp có nêu.
    const thu = TAI_LIEU_GIOI_HAN.flatMap(([, noiDung]) => [...noiDung.matchAll(/lần gọi đăng nhập thứ (\d+)/g)].map((m) => Number(m[1])));
    expect(thu.length).toBeGreaterThanOrEqual(3);
    expect([...new Set(thu)]).toEqual([MAC_DINH + 1]);
    // .env.example ghi đúng mặc định ở dòng mẫu.
    expect(doc('.env.example')).toContain(`\n# Mặc định: ${MAC_DINH}\n# LOGIN_RATE_LIMIT=${MAC_DINH}\n`);
  });

  it('bản B nêu đủ ba giới hạn ở bước tắt (Phần 7 bước 4) và ở mục theo dõi; câu người dùng sẽ thấy trích nguyên văn từ mã', () => {
    const phan7 = thanPhan(soPhan('Kiểm trước khi dùng'));
    const danhDoi = phan7.split('\n').find((d) => d.trimStart().startsWith('Đánh đổi:')) ?? '';
    for (const chu of [
      'Giới hạn theo tài khoản (sai 5 lần thì khóa 15 phút) vẫn còn.',
      'Còn một giới hạn theo địa chỉ mạng không tắt được',
      `mỗi địa chỉ được gọi đăng nhập ${MAC_DINH} lần trong 15 phút (dòng \`LOGIN_RATE_LIMIT\`, mặc định ${MAC_DINH})`,
      `từ lần gọi đăng nhập thứ ${MAC_DINH + 1} trong 15 phút`,
      `\`${CAU_BI_CHAN}\``,
      'kể cả người gõ đúng mật khẩu',
      `\`LOGIN_RATE_LIMIT=<số>\` (từ ${NHO_NHAT} đến ${LON_NHAT}), nhưng không đặt về 0 được`,
    ]) {
      expect(danhDoi, chu).toContain(chu);
    }
    // Số lần sai và số phút khóa theo tài khoản trong câu trên là mặc định của mã.
    expect(MA_ENV).toMatch(/^\s*LOGIN_MAX_FAILURES: soNguyen\(5, /m);
    expect(MA_ENV).toMatch(/^\s*LOGIN_LOCK_MINUTES: soNguyen\(15, /m);
    const theoDoi = B.slice(viTri('## Theo dõi sau khi đưa lên'), viTri('## Điều cần biết (rủi ro)'));
    expect(theoDoi).toContain('Còn một giới hạn theo địa chỉ mạng không tắt được');
    expect(theoDoi).toContain(`\`${CAU_BI_CHAN}\``);
    // Không tài liệu nào còn nói "chỉ còn" giới hạn theo tài khoản sau khi tắt hai giới hạn kia.
    for (const [ten, noiDung] of TAI_LIEU_GIOI_HAN) expect(noiDung, ten).not.toMatch(/chỉ còn (?:lại )?giới hạn theo tài khoản/i);
  });
});

describe('Bản B: các dòng cửa sổ in khi chế độ Internet đã bật (K3) trích đúng mã', () => {
  it('khối ba dòng ở Phần 5 bước 5 là ba dòng máy chủ in, chỉ thay tên máy và số cổng bằng chỗ điền', () => {
    const khoi = mot(/Cửa sổ cũng in các dòng sau:\n\n[ \t]*```\n([\s\S]*?)\n[ \t]*```/, B, 'khối "Cửa sổ cũng in các dòng sau" của bản B');
    const dong = khoi.split('\n').map((d) => d.replace(/^ {3}/, ''));
    expect(dong).toEqual([
      'Hệ thống đã chạy ở chế độ Internet. Phần mềm chỉ nhận yêu cầu gửi tới địa chỉ sau, qua lớp HTTPS đứng trước:',
      '  https://<ten-may>.<ten-mang>.ts.net',
      'Mọi địa chỉ khác đều bị từ chối, kể cả http://localhost:<PORT> mở ngay trên máy này.',
    ]);
    const nhanh = MA_MAY_CHU.slice(MA_MAY_CHU.indexOf('if (env.CHAY_TREN_INTERNET) {', MA_MAY_CHU.indexOf('function inDiaChi')), MA_MAY_CHU.indexOf("console.log('Hệ thống đã chạy. Mở trình duyệt"));
    expect(nhanh).toContain(`console.log('${dong[0]}');`);
    expect(nhanh).toContain('console.log(`  https://${muc}`)');
    expect(nhanh).toContain(`\`${(dong[2] ?? '').replace('<PORT>', '${env.PORT}')}\``);
    // Bản B giải thích chỗ điền <PORT> bằng đúng cổng của bản thử.
    expect(B).toContain(`\`<PORT>\` là số cổng của bản, ở bản thử là \`${CONG_THU}\`.`);
  });

  it('bản B không còn bảo tìm dòng "Trên máy này" sau khi bật chế độ Internet; dòng đó chỉ có ở chế độ thường', () => {
    expect(B.slice(viTri('## Phần 5.'))).not.toContain('Trên máy này');
    expect(MA_MAY_CHU).toContain('console.log(`  Trên máy này:  http://${moiGiaoDien ? \'localhost\' : env.HOST}:${env.PORT}`);');
    // Ở chế độ Internet, bản B nói thẳng localhost bị từ chối và trích đúng câu người dùng thấy.
    const buoc6 = B.split('\n').find((d) => d.startsWith('6. Từ lúc này')) ?? '';
    expect(buoc6).toContain(`\`http://localhost:${CONG_THU}\``);
    expect(buoc6).toContain('`Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.`');
  });
});

describe('Bản B mục 4.4: lấy địa chỉ bằng lệnh tailscale cert không kèm tên (nguồn ngoài kho, khai báo ở đầu tệp)', () => {
  it('mục 4.4 có đủ các chữ đã khai báo, trong dấu mã hoặc trong dấu nháy kép; các chữ đó không có ở phần nào khác của bản B', () => {
    expect(MUC_4_4.length).toBeGreaterThan(500);
    for (const chu of CHU_TAILSCALE_CERT) {
      const trongMuc = MUC_4_4.includes(`\`${chu}\``) || MUC_4_4.includes(`\`${chu}.\``) || MUC_4_4.includes(`"${chu}"`);
      expect(trongMuc, `mục 4.4 thiếu chữ: ${chu}`).toBe(true);
      expect(B.replace(MUC_4_4, '').includes(chu), `chữ của lệnh tailscale cert dùng ngoài mục 4.4: ${chu}`).toBe(false);
      // Nhóm khai báo không che câu nào của tệp .bat.
      expect(CAC_TEP_BAT.includes(chu), chu).toBe(false);
    }
  });

  it('lệnh trong mục 4.4 là lệnh cert không kèm tên; mục ghi mức nguồn "đọc mã, chưa chạy thử" và nói lệnh không tạo chứng chỉ', () => {
    const lenh = [...MUC_4_4.matchAll(KHOI_MA)].flatMap((m) => (m[1] ?? '').split('\n').map((d) => d.trim())).filter((d) => d !== '');
    expect(lenh).toEqual(['"C:\\Program Files\\Tailscale\\tailscale.exe" cert']);
    expect(MUC_4_4).toContain('(đọc mã, chưa chạy thử)');
    expect(MUC_4_4).toContain('Lệnh này khi không kèm tên chỉ in hướng dẫn, không tạo chứng chỉ.');
    // Địa chỉ lấy ở đây là thứ điền vào ALLOWED_HOSTS ở Phần 5; Phần 6 có bước so lại với kết quả funnel status.
    expect(MUC_4_4).toContain('Phần này sẽ điền vào dòng `ALLOWED_HOSTS` ở Phần 5.');
    expect(thanPhan(soPhan('Mở đường hầm'))).toMatch(/So địa chỉ vừa ghi với dòng `ALLOWED_HOSTS`/);
    // Bảng nguồn có dòng cho tệp mã đã đọc, ghi đúng mức.
    const nguon = doc('docs', 'dua-len-internet', 'nguon.md');
    const dongNguon = nguon.split('\n').filter((d) => d.startsWith('|') && d.includes('cmd/tailscale/cli/cert.go'));
    expect(dongNguon).toHaveLength(1);
    expect(dongNguon[0]).toContain('**Đọc mã, chưa chạy.**');
  });
});

describe('Lệnh bắt đầu bằng đường dẫn trong dấu nháy kép: gõ trong Command Prompt, không gõ trong PowerShell (D12-01)', () => {
  // Bản trước viết "Mở Command Prompt hoặc PowerShell" ở mục 4.4 và Phần 6, trong khi cả năm lệnh người đọc phải gõ đều bắt
  // đầu bằng một đường dẫn đặt trong dấu nháy kép: người chọn PowerShell gõ đúng lệnh thì lệnh không chạy.
  it('phép thử của chính luật: câu cũ "Mở Command Prompt hoặc PowerShell" bị bắt; các câu cấm và câu giải thích thì không', () => {
    for (const cau of [
      '1. Mở **Command Prompt** hoặc **PowerShell**.',
      'Mở Command Prompt hay PowerShell đều được.',
      'Chạy trên Windows, trong PowerShell (chưa thử):',
      'Gõ lệnh sau bằng PowerShell.',
      'mở cửa sổ PowerShell rồi gõ',
    ]) {
      expect(CHO_PHEP_POWERSHELL.test(cau), cau).toBe(true);
    }
    for (const cau of [
      '1. Mở **Command Prompt** (Dấu nhắc lệnh), không mở PowerShell.',
      'Lý do không dùng PowerShell: mỗi lệnh bắt đầu bằng một đường dẫn đặt trong dấu nháy kép.',
      'PowerShell không chạy đường dẫn như vậy nếu không có toán tử `&` đứng trước.',
      'Dòng nhắc của PowerShell có chữ `PS` ở đầu.',
      'Lệnh của cách B gõ trong Command Prompt, không trong PowerShell.',
    ]) {
      expect(CHO_PHEP_POWERSHELL.test(cau), cau).toBe(false);
    }
  });

  it('mọi tệp hướng dẫn: dòng lệnh nào bắt đầu bằng đường dẫn trong dấu nháy kép cũng đứng sau chỉ dẫn mở Command Prompt trong cùng mục, và mục đó không cho phép PowerShell', () => {
    expect(TEP_HUONG_DAN.length).toBeGreaterThanOrEqual(15);
    expect(TEP_HUONG_DAN).toContain('docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md');
    let soLenh = 0;
    for (const tep of TEP_HUONG_DAN) {
      for (const l of lenhBatDauBangNhay(doc(tep))) {
        soLenh++;
        const cho = `${tep}, dòng ${l.dong}: ${l.lenh}`;
        expect(CHI_DAN_COMMAND_PROMPT.test(l.truoc), `thiếu chỉ dẫn mở Command Prompt phía trên lệnh. ${cho}`).toBe(true);
        expect(CHO_PHEP_POWERSHELL.test(l.caMuc), `mục chứa lệnh còn cho phép PowerShell. ${cho}`).toBe(false);
      }
    }
    // Bản B hiện có năm lệnh như vậy (lấy địa chỉ, mở đường hầm, xem trạng thái, hai cách tắt); đoạn chính sách JSON không tính.
    const cuaB = lenhBatDauBangNhay(B);
    expect(cuaB.length).toBeGreaterThanOrEqual(5);
    expect(soLenh).toBeGreaterThanOrEqual(cuaB.length);
    for (const l of cuaB) expect(l.lenh.startsWith('"C:\\Program Files\\Tailscale\\tailscale.exe" '), l.lenh).toBe(true);
    expect(cuaB.some((l) => l.lenh.includes('"nodeAttrs"'))).toBe(false);
  });

  it('bản B không có câu nào cho phép PowerShell; chỗ duy nhất nói tới việc gõ vào PowerShell là một dòng của bảng trục trặc, và dòng đó bảo mở Command Prompt', () => {
    const dongNhac = B.split('\n').filter((d) => d.includes('PowerShell'));
    expect(dongNhac.length).toBeGreaterThanOrEqual(3);
    const khop = dongNhac.filter((d) => CHO_PHEP_POWERSHELL.test(d));
    expect(khop).toHaveLength(1);
    const dong = khop[0] ?? '';
    expect(B.indexOf(dong)).toBeGreaterThan(viTri('## Khi gặp trục trặc'));
    const o = dong.split('|').map((s) => s.trim());
    expect(o).toHaveLength(4);
    expect(o[1]).toContain('có chữ `PS` ở đầu');
    expect(o[1]).toContain('(đã gõ vào PowerShell)');
    expect(o[2]).toMatch(/mở \*\*Command Prompt\*\* theo Phần 4\.4 bước 1/);
    expect(o[2]).toContain('gõ lại lệnh');
    expect(o[2]).toContain('Chưa thử trên Windows thật');
    // INFO-177 (AUDIT.md mục 7.19): dòng này có hai vế. Vế một cho ca dòng nhắc có chữ PS; vế hai là lối ra cho ca đã ở
    // đúng Command Prompt mà lệnh vẫn không chạy (trước đó ca này bị bảo đóng cửa sổ đúng rồi mở lại, lặp mãi).
    expect(o[2]).toMatch(/^Nếu dòng nhắc có chữ `PS`: đóng cửa sổ đó; mở \*\*Command Prompt\*\* theo Phần 4\.4 bước 1; gõ lại lệnh\./);
    expect(o[2]).toContain('Nếu đã ở Command Prompt mà lệnh vẫn không chạy: chụp màn hình gửi người hỗ trợ.');
  });

  it('mục 4.4 bước 1 chỉ cách mở Command Prompt và nêu lý do kèm nguồn; Phần 6, mục 8.2 và Phần 9 trỏ về đúng cửa sổ đó', () => {
    const buoc1 = MUC_4_4.split('\n').find((d) => d.startsWith('1. ')) ?? '';
    expect(buoc1).toMatch(/^1\. Mở \*\*Command Prompt\*\*/);
    for (const chu of [
      'không mở PowerShell',
      'Cách mở:',
      'gõ `cmd`',
      '(chưa thử trên Windows thật)',
      'theo trang chính thức của Microsoft về toán tử',
      'toán tử `&`',
      'có chữ `PS` ở đầu',
    ]) {
      expect(buoc1, chu).toContain(chu);
    }
    // Bước gõ lệnh của mục 4.4 nhắc lại cửa sổ.
    expect(MUC_4_4.split('\n').find((d) => d.startsWith('2. ')) ?? '').toContain('trong Command Prompt');
    const buoc1Phan6 = thanPhan(soPhan('Mở đường hầm')).split('\n').find((d) => d.startsWith('1. ')) ?? '';
    expect(buoc1Phan6).toMatch(/^1\. Mở \*\*Command Prompt\*\*/);
    expect(buoc1Phan6).toContain('không dùng PowerShell');
    expect(buoc1Phan6).toContain('Phần 4.4 bước 1');
    expect(thanPhan(soPhan('Tắt đường hầm'))).toMatch(/gõ trong \*\*Command Prompt\*\* như ở Phần 6 bước 1/);
    // Mục 8.2: bước xem trạng thái đường hầm sau khi khởi động lại trỏ rõ lệnh và cửa sổ (INFO-165).
    const muc82 = B.slice(B.indexOf('\n### 8.2. '), B.indexOf('\n### 8.3. '));
    const buocTrangThai = muc82.split('\n').filter((d) => d.includes('`funnel status`'));
    expect(buocTrangThai).toHaveLength(1);
    expect(buocTrangThai[0]).toContain('bằng lệnh ở Phần 6 bước 3');
    expect(buocTrangThai[0]).toContain('trong Command Prompt');
  });

  it('bảng nguồn: dòng về Command Prompt không còn chữ "hoặc PowerShell"; dòng nguồn Microsoft ghi đúng mức (khớp trang, chưa chạy, áp dụng cho tệp .exe là suy luận)', () => {
    const dongBang = NGUON.split('\n').filter((d) => d.startsWith('|'));
    const dongCmd = dongBang.filter((d) => d.includes('Command Prompt'));
    expect(dongCmd.length).toBeGreaterThanOrEqual(2);
    for (const d of dongCmd) expect(CHO_PHEP_POWERSHELL.test(d), d).toBe(false);
    const dongMs = dongBang.filter((d) => d.includes('about_Operators'));
    expect(dongMs).toHaveLength(1);
    for (const chu of [
      '`about_Prompts`',
      '**Khớp trang; chưa chạy.**',
      'Trang về toán tử nói về tệp kịch bản; áp dụng cho tệp `.exe` là suy luận.',
      'Chưa thử trên Windows thật.',
      'chưa đọc trang chính thức',
    ]) {
      expect(dongMs[0], chu).toContain(chu);
    }
    // Đầu tệp có đúng một dòng ghi ngày đọc hai trang đó.
    const dau = NGUON.split('\n').filter((d) => d.startsWith('- ') && d.includes('`about_Operators`') && d.includes('`about_Prompts`'));
    expect(dau).toHaveLength(1);
    expect(dau[0]).toMatch(/ngày \d{2}\/\d{2}\/\d{4}/);
  });
});

describe('Các chỗ sửa theo ghi chú của AUDIT.md mục 7.18 không quay lại dạng cũ', () => {
  it('Phần 7 bước 4: thêm hai dòng xong thì làm tiếp bước 5, không quay lại bước 4 (INFO-163); mục theo dõi dùng cùng điều kiện với bước 4 (INFO-164)', () => {
    const phan7 = thanPhan(soPhan('Kiểm trước khi dùng')).split('\n');
    const buoc4 = phan7.find((d) => d.startsWith('4. ')) ?? '';
    expect(buoc4).toContain('Nếu hai dòng ghi cùng một địa chỉ, hoặc có dòng ghi `127.0.0.1`');
    // Bản trước: "rồi làm lại bước này". Làm lại thì nhật ký vẫn ghi như cũ và bước này lại bảo thêm hai dòng: một vòng lặp.
    expect(buoc4).not.toMatch(/làm lại bước này/);
    expect(buoc4).toMatch(/rồi làm tiếp bước 5; không cần làm lại bước 4:$/);
    expect(phan7.some((d) => d.startsWith('5. '))).toBe(true);
    const theoDoi = B.slice(viTri('## Theo dõi sau khi đưa lên'), viTri('## Điều cần biết (rủi ro)'));
    const dongNhatKy = theoDoi.split('\n').find((d) => d.startsWith('- **Nhật ký:**')) ?? '';
    expect(dongNhatKy).toContain('Nếu bước kiểm ở Phần 7 bước 4 cho thấy hai dòng cùng một địa chỉ, hoặc có dòng `127.0.0.1`');
    expect(dongNhatKy).not.toMatch(/cột chỉ ghi `127\.0\.0\.1`/);
  });

  it('mục 8.3: chạy tệp gỡ ở thư mục nào cũng gỡ cùng một việc, có cảnh báo; khớp tệp lệnh gỡ theo tên việc, không theo thư mục (INFO-165)', () => {
    const go = doc('go-tu-khoi-dong.bat');
    expect([...new Set([...go.matchAll(/-TaskName '([^']+)'/g)].map((m) => m[1]))]).toEqual(['NQ04 tu khoi dong']);
    // Tệp gỡ không dùng thư mục của chính nó để chọn việc cần gỡ.
    expect(go).not.toContain('%~dp0');
    const muc83 = B.slice(B.indexOf('\n### 8.3. '), B.indexOf('\n### 8.4. '));
    for (const chu of [
      '**go-tu-khoi-dong.bat**',
      `\`${THU_MUC_THU}\``,
      `\`${THU_MUC_CHINH}\``,
      'chạy ở thư mục nào cũng gỡ cùng một việc',
      '**Cảnh báo:**',
      'kể cả khi việc đó đang mở bản chính',
      'chưa chạy trên Windows thật',
    ]) {
      expect(muc83, chu).toContain(chu);
    }
  });

  it('mục 4.4 có nhánh cho ca chỉ thấy dòng Usage; bản B và bảng nguồn nêu đủ hai dạng tên mạng mặc định (INFO-166); bảng nguồn ghi đúng khoảng dòng của reverseproxy.go (INFO-168)', () => {
    const nhanh = MUC_4_4.split('\n').filter((d) => d.trimStart().startsWith('- '));
    expect(nhanh.some((d) => d.includes('`Usage`') && d.includes('không có dòng gợi ý'))).toBe(true);
    expect(nhanh.some((d) => d.includes('`Valid domain options`') && d.includes('máy này có nhiều tên chứng chỉ'))).toBe(true);
    const dongTenMang = NGUON.split('\n').filter((d) => d.startsWith('|') && d.includes('tailnet DNS name'));
    expect(dongTenMang).toHaveLength(1);
    for (const noi of [MUC_4_4, dongTenMang[0] ?? '']) {
      expect(noi).toContain('`tailNNNN.ts.net`');
      expect(noi).toContain('`tailnet-NNNN.ts.net`');
      expect(noi).toMatch(/tên ngẫu nhiên/);
    }
    // Khối xóa tiêu đề của reverseproxy.go (bản 31.937 byte ghi trong bảng nguồn): từ dòng 523 đến dòng 530.
    expect(NGUON).toContain('`reverseproxy.go` dòng 523 đến 530');
    expect(NGUON).not.toContain('dòng 523 đến 529');
  });

  it('tài liệu cho người dùng (README.md và mọi tệp dưới docs/) không dùng chữ "Leader" (INFO-174)', () => {
    for (const tep of TEP_HUONG_DAN) expect(/\bLeader\b/.test(doc(tep)), tep).toBe(false);
  });
});

describe('Các chỗ sửa theo ghi chú của AUDIT.md mục 7.19 và mục 7.20 không quay lại dạng cũ', () => {
  // INFO-176 (7.19) và INFO-181 (7.20): chỗ gọi tắt một lệnh đường hầm (chỉ ghi `funnel status` hay `funnel --bg <cổng>`, không ghi đường dẫn tệp
  // .exe) phải dẫn người đọc tới lệnh đầy đủ. Lệnh đầy đủ nằm ở Phần 6: bước 2 (mở), bước 3 (xem trạng thái).
  const dongB = B.split('\n');
  const dauPhan6 = dongB.indexOf('## Phần 6. Mở đường hầm của bản thử');
  const dauPhan7 = dongB.findIndex((d) => d.startsWith('## Phần 7. '));
  const dau83 = dongB.findIndex((d) => d.startsWith('### 8.3. '));
  const dau84 = dongB.findIndex((d) => d.startsWith('### 8.4. '));
  const dauPhan9 = dongB.findIndex((d) => d.startsWith('## Phần 9. '));
  const GOI_TAT: [string, string][] = [
    ['`funnel status`', 'Phần 6 bước 3'],
    [`\`funnel --bg ${CONG_THU}\``, 'Phần 6 bước 2'],
  ];

  it('Phần 6 có đúng hai lệnh đầy đủ mà các chỗ gọi tắt trỏ tới: bước 2 là lệnh mở, bước 3 là lệnh xem trạng thái; bước 1 nêu cửa sổ', () => {
    expect([dauPhan6, dauPhan7, dau83, dau84, dauPhan9].every((i) => i > 0)).toBe(true);
    expect(dauPhan7 < dau83 && dau83 < dau84 && dau84 < dauPhan9).toBe(true);
    const phan6 = dongB.slice(dauPhan6, dauPhan7);
    const buoc = (so: number): number => phan6.findIndex((d) => d.startsWith(`${so}. `));
    const lenhMo = phan6.findIndex((d) => d.trim() === `"C:\\Program Files\\Tailscale\\tailscale.exe" funnel --bg ${CONG_THU}`);
    const lenhXem = phan6.findIndex((d) => d.trim() === '"C:\\Program Files\\Tailscale\\tailscale.exe" funnel status');
    expect(phan6[buoc(1)]).toMatch(/^1\. Mở \*\*Command Prompt\*\*/);
    // Lệnh mở nằm giữa bước 2 và bước 3; lệnh xem trạng thái nằm giữa bước 3 và bước 4.
    expect(lenhMo).toBeGreaterThan(buoc(2));
    expect(lenhMo).toBeLessThan(buoc(3));
    expect(lenhXem).toBeGreaterThan(buoc(3));
    expect(lenhXem).toBeLessThan(buoc(4));
  });

  it('ngoài Phần 6, dòng nào gọi tắt lệnh đường hầm cũng ghi chỗ có lệnh đầy đủ ngay trên dòng đó, không có ngoại lệ (INFO-176, INFO-181); chỗ của mục 8.4 trỏ thêm về mục 8.2 bước 4', () => {
    const thieu: string[] = [];
    let soChoTro = 0;
    dongB.forEach((d, i) => {
      if (i >= dauPhan6 && i < dauPhan7) return;
      for (const [goiTat, choTro] of GOI_TAT) {
        if (!d.includes(goiTat)) continue;
        if (d.includes(choTro)) soChoTro++;
        else thieu.push(`dòng ${i + 1}: ${goiTat} thiếu "${choTro}"`);
      }
    });
    expect(thieu).toEqual([]);
    // Ba chỗ của INFO-176 (Phần 9, hai dòng bảng trục trặc), mục 8.2 bước 4, ba dòng bảng trục trặc sửa thêm cùng lượt,
    // và chỗ của mục 8.4 (INFO-181, sửa ở lượt 7.21): tám chỗ.
    expect(soChoTro).toBeGreaterThanOrEqual(8);
    // Ba câu người kiểm đề nghị ở 7.19, nguyên văn.
    expect(B).toContain('Sau khi tắt, kiểm lại bằng lệnh `funnel status` ở Phần 6 bước 3. Địa chỉ không còn mở được từ điện thoại.');
    expect(B).toContain('Kiểm `chay.bat` còn chạy; kiểm `funnel status` (lệnh ở Phần 6 bước 3); kiểm máy không ngủ');
    expect(B).toContain(`bấm đúp \`chay.bat\` và chạy lại lệnh \`funnel --bg ${CONG_THU}\` ở Phần 6 bước 2`);
    // Mục 8.4 (INFO-181 của AUDIT.md mục 7.20, sửa ở lượt 7.21): trước đây mục này được miễn; nay không còn ngoại lệ nào.
    // Câu người kiểm đề nghị, nguyên văn, nằm đúng một lần, trong mục 8.4.
    const CAU_84 = 'Vẫn kiểm bằng lệnh `funnel status` (Phần 6 bước 3) sau khi khởi động lại máy, như ở mục 8.2 bước 4.';
    const dong84 = dongB.map((d, i) => (d.includes(CAU_84) ? i : -1)).filter((i) => i >= 0);
    expect(dong84).toHaveLength(1);
    expect(dong84[0]).toBeGreaterThan(dau84);
    expect(dong84[0]).toBeLessThan(dauPhan9);
    expect(B).not.toContain('Vẫn kiểm bằng `funnel status` sau khi khởi động lại máy.');
    // Chỗ mà câu đó trỏ thêm, mục 8.2 bước 4: đúng là bước 4, có chỗ trỏ về lệnh đầy đủ và tên cửa sổ nhận lệnh.
    const dau82 = dongB.findIndex((d) => d.startsWith('### 8.2. '));
    const buoc4 = dongB.findIndex((d, i) => i > dau82 && i < dau83 && d.includes('`funnel status`'));
    expect(buoc4).toBeGreaterThan(dau82);
    expect(dongB[buoc4]).toMatch(/^4\. /);
    expect(dongB[buoc4]).toContain('Phần 6 bước 3');
    expect(dongB[buoc4]).toContain('trong Command Prompt');
  });

  it('phép thử của chính luật: bỏ chỗ trỏ ở một dòng của bảng trục trặc, hoặc ở dòng của mục 8.4, thì luật bắt được đúng dòng đó', () => {
    const cu = 'kiểm `funnel status` (lệnh ở Phần 6 bước 3)';
    expect(B.split(cu)).toHaveLength(2);
    const hong = B.replace(cu, 'kiểm `funnel status`').split('\n');
    const thieuTro = (dong: string[]): string[] => dong.filter((d, i) => !(i >= dauPhan6 && i < dauPhan7) && d.includes('`funnel status`') && !d.includes('Phần 6 bước 3'));
    // Bản đang có: không dòng nào thiếu (cùng phép lọc với luật ở trên, không ngoại lệ).
    expect(thieuTro(dongB)).toEqual([]);
    const thieu = thieuTro(hong);
    expect(thieu).toHaveLength(1);
    expect(thieu[0]).toContain('Địa chỉ HTTPS không mở được từ ngoài');
    // Mục 8.4 không còn được miễn: đưa câu của mục này về dạng trước lượt 7.21 thì luật bắt được đúng dòng đó.
    const moi84 = 'Vẫn kiểm bằng lệnh `funnel status` (Phần 6 bước 3) sau khi khởi động lại máy, như ở mục 8.2 bước 4.';
    expect(B.split(moi84)).toHaveLength(2);
    const thieu84 = thieuTro(B.replace(moi84, 'Vẫn kiểm bằng `funnel status` sau khi khởi động lại máy.').split('\n'));
    expect(thieu84).toHaveLength(1);
    expect(thieu84[0]).toContain('**Cấu hình Funnel `--bg`**');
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
    let soLanDung = 0;
    while (soLanGoi < MUC_GOI_DANG_NHAP) {
      const res = await goi(dc.thamDinh);
      soLanGoi++;
      soLanDung++;
      expect(res.status, `lần gọi ${soLanGoi}`).toBe(200);
    }
    // Tài liệu ghi "tính cả lần đăng nhập đúng" và "lần gọi thứ <mức + 1> bị chặn": trong đủ <mức> lần gọi vừa rồi có cả
    // lần sai, lần bị khóa và nhiều lần ĐÚNG; lần kế tiếp (thứ mức + 1) là lần đầu bị chặn, dù gõ đúng mật khẩu.
    expect(soLanDung).toBeGreaterThanOrEqual(5);
    expect(soLanGoi).toBe(MUC_GOI_DANG_NHAP);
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
