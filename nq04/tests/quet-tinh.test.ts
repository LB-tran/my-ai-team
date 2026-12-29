// Quét tĩnh mã chạy trên trình duyệt và nội dung kho mã (ARCHITECTURE.md mục 9.2, 9.7, 9.9; quy tắc 4, 5).
// Không cần dựng giao diện, không cần mạng, không cần tệp nào ngoài kho.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const GOC = path.resolve(import.meta.dirname, '..');
/** Các thư mục không thuộc kho mã (đã nằm trong .gitignore) hoặc do công cụ sinh ra. */
const BO_QUA = new Set(['node_modules', 'dist', 'du-lieu', 'coverage', '.git']);
const BO_QUA_DUONG_DAN = new Set(['prisma/generated']);

function lietKe(thuMuc: string, ket: string[] = []): string[] {
  for (const ten of readdirSync(thuMuc)) {
    if (BO_QUA.has(ten)) continue;
    const p = path.join(thuMuc, ten);
    const td = path.relative(GOC, p).split(path.sep).join('/');
    if (BO_QUA_DUONG_DAN.has(td)) continue;
    if (statSync(p).isDirectory()) lietKe(p, ket);
    else ket.push(td);
  }
  return ket;
}

const TAT_CA = lietKe(GOC).filter((t) => t !== '.env' && !/^\.env\.(?!example$)/.test(t));
const doc = (td: string): string => readFileSync(path.join(GOC, td), 'utf8');
const laVanBan = (td: string): boolean => /\.(ts|tsx|mts|js|mjs|cjs|json|md|css|html|sql|prisma|toml|bat|txt|example|gitignore|yml|yaml)$/.test(td) || td === '.gitignore';
const VAN_BAN = TAT_CA.filter(laVanBan);

/** Mã chạy trên trình duyệt. */
const TRINH_DUYET = TAT_CA.filter((t) => /^(app|src\/pages|src\/components|src\/hooks)\//.test(t) && /\.(ts|tsx|html)$/.test(t) && t !== 'app/vite.config.ts');
const KIEU_DANG = TAT_CA.filter((t) => t.startsWith('src/styles/') && t.endsWith('.css'));
/** Bỏ chú thích, để lời giải thích không bị tính là vi phạm. */
const boChuThich = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, '');

function timViPham(ds: string[], mau: RegExp): string[] {
  const ket: string[] = [];
  for (const td of ds) {
    const dong = boChuThich(doc(td)).split('\n');
    dong.forEach((d, i) => {
      if (mau.test(d)) ket.push(`${td}:${i + 1}: ${d.trim().slice(0, 80)}`);
    });
  }
  return ket;
}

describe('Mã chạy trên trình duyệt: không có đường chèn mã (XSS)', () => {
  it('có đủ tệp để quét', () => {
    expect(TRINH_DUYET.length).toBeGreaterThan(50);
    expect(KIEU_DANG.length).toBeGreaterThan(10);
  });

  it('không dùng dangerouslySetInnerHTML, innerHTML, outerHTML, insertAdjacentHTML, document.write, srcdoc', () => {
    expect(timViPham(TRINH_DUYET, /dangerouslySetInnerHTML|\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|document\.write|\bsrcdoc\b|createContextualFragment|DOMParser/)).toEqual([]);
  });

  it('không dùng eval, new Function, setTimeout hay setInterval với chuỗi', () => {
    expect(timViPham(TRINH_DUYET, /\beval\s*\(|new\s+Function\s*\(|set(Timeout|Interval)\s*\(\s*['"`]/)).toEqual([]);
  });

  it('zod chạy ở chế độ không sinh mã (jitless) để không vi phạm CSP script-src', () => {
    const coCauHinh = TRINH_DUYET.filter((t) => /\.config\(\{\s*jitless:\s*true\s*\}\)/.test(boChuThich(doc(t))));
    expect(coCauHinh.length).toBeGreaterThan(0);
  });

  it('jitless được bật TRƯỚC khi bất kỳ lược đồ zod nào được tạo (nếu không, zod thử new Function lúc nạp trang và CSP ghi một vi phạm)', () => {
    // Các lệnh import của ES module chạy hết rồi mới tới thân của tệp nhập. Các trang (qua router) tạo lược đồ zod
    // ngay ở mức mô-đun, nên lệnh z.config(...) đặt trong THÂN app/main.tsx là quá muộn.
    // Đòi hỏi: trong app/main.tsx, mô-đun CỦA ỨNG DỤNG được nhập đầu tiên (không kể thư viện và tệp CSS) là một
    // mô-đun riêng chỉ làm việc bật jitless (mô-đun đó chỉ nhập zod).
    const main = boChuThich(doc('app/main.tsx'));
    const nhap = [...main.matchAll(/^import\s+(?:[^'"]*\sfrom\s+)?['"]([^'"]+)['"];?/gm)].map((m) => m[1]!);
    const dau = nhap.find((n) => /^(\.\/|\.\.\/|@app\/|@\/)/.test(n) && !n.endsWith('.css')) ?? '(không có)';
    const tep = dau.startsWith('./') ? path.posix.join('app', dau) : dau.startsWith('@app/') ? dau.replace('@app/', 'app/') : dau.startsWith('@/') ? dau.replace('@/', 'src/') : null;
    const ungVien = tep === null ? [] : [`${tep}.ts`, `${tep}.tsx`, `${tep}/index.ts`].filter((t) => TAT_CA.includes(t) && /\.config\(\{\s*jitless:\s*true\s*\}\)/.test(boChuThich(doc(t))));
    expect(ungVien, `mô-đun ứng dụng được nhập đầu tiên trong app/main.tsx là '${dau}', không phải mô-đun bật jitless`).toHaveLength(1);
    const noiDung = boChuThich(doc(ungVien[0]!));
    expect(noiDung).toMatch(/\.config\(\{\s*jitless:\s*true\s*\}\)/);
    const nhapCuaNo = [...noiDung.matchAll(/^import\s+(?:[^'"]*\sfrom\s+)?['"]([^'"]+)['"];?/gm)].map((m) => m[1]);
    expect(nhapCuaNo).toEqual(['zod']);
  });

  it('không có thuộc tính style viết thẳng, không gán style bằng mã (CSP style-src không cho phép inline)', () => {
    expect(timViPham(TRINH_DUYET, /\bstyle\s*=\s*[{"']|\.style\.[a-zA-Z]+\s*=|\.style\.setProperty|cssText|setAttribute\(\s*['"]style/)).toEqual([]);
    expect(timViPham(TRINH_DUYET.filter((t) => t.endsWith('.html')), /<style\b|<script(?![^>]*\bsrc=)[^>]*>/i)).toEqual([]);
  });

  it('không có trình xử lý sự kiện viết thẳng trong HTML (onclick="...")', () => {
    expect(timViPham(TRINH_DUYET.filter((t) => t.endsWith('.html')), /\son[a-z]+\s*=/i)).toEqual([]);
  });

  it('không có địa chỉ javascript:, không mở cửa sổ, không chuyển hướng bằng địa chỉ lấy từ dữ liệu', () => {
    expect(timViPham(TRINH_DUYET, /javascript:|window\.open\s*\(|location\.(href|assign|replace)\s*[=(]|\btarget\s*=\s*["']_blank/)).toEqual([]);
  });

  it('không gọi ra ngoài: không có địa chỉ http(s), không phông chữ hay thư viện từ mạng, không WebSocket', () => {
    expect(timViPham(TRINH_DUYET, /https?:\/\/|wss?:\/\/|["'`]\/\/[a-z0-9.-]+\.[a-z]{2,}/i)).toEqual([]);
    expect(timViPham(KIEU_DANG, /https?:\/\/|url\(\s*["']?\/\/|@import\s+url\(\s*["']?http/i)).toEqual([]);
    expect(timViPham(TRINH_DUYET, /new\s+WebSocket|EventSource|sendBeacon|XMLHttpRequest|importScripts|serviceWorker/)).toEqual([]);
  });

  it('mọi tệp url(...) trong CSS là tệp phông nằm trong kho; không nhúng data: (CSP font-src chỉ cho phép cùng nguồn)', () => {
    let so = 0;
    for (const td of KIEU_DANG) {
      for (const m of boChuThich(doc(td)).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
        so++;
        expect(m[1], td).toMatch(/^phong-chu\/[a-z0-9-]+\.woff2$/);
        expect(TAT_CA, td).toContain(path.posix.join(path.posix.dirname(td), m[1]!));
      }
    }
    expect(so).toBeGreaterThan(0);
  });

  it('chỉ gọi máy chủ qua một lớp duy nhất (app/lib/api-client.ts), luôn cùng nguồn và kèm tiền tố /api', () => {
    const goiFetch = timViPham(TRINH_DUYET, /\bfetch\s*\(/).map((d) => d.split(':')[0]);
    expect([...new Set(goiFetch)]).toEqual(['app/lib/api-client.ts']);
    const lop = doc('app/lib/api-client.ts');
    expect(lop).toMatch(/export const API_BASE = '\/api';/);
    expect(lop).toMatch(/fetch\(`\$\{API_BASE\}\$\{path\}/);
    expect(lop).toMatch(/credentials:\s*'same-origin'/);
    expect(lop).not.toMatch(/credentials:\s*'include'|mode:\s*'no-cors'/);
  });
});

describe('Trình duyệt không giữ bí mật', () => {
  it('localStorage chỉ dùng ở một nơi, với đúng một khóa, giá trị là một mốc thời gian (con số)', () => {
    const noiDung = timViPham(TRINH_DUYET, /localStorage/).map((d) => d.split(':')[0]);
    expect([...new Set(noiDung)]).toEqual(['src/hooks/use-het-phien.ts']);
    const s = boChuThich(doc('src/hooks/use-het-phien.ts'));
    const dong = s.split('\n').map((d) => d.trim()).filter((d) => d.includes('localStorage'));
    expect(dong).toEqual(['return Number(localStorage.getItem(KHOA_MOC)) || 0;', 'localStorage.setItem(KHOA_MOC, String(moc));']);
    expect(s).toMatch(/const KHOA_MOC = 'nq04\.hoatDongCuoi';/);
    expect(s).toMatch(/function ghiMoc\(moc: number\): void/);
  });

  it('không dùng sessionStorage, indexedDB, document.cookie, bộ nhớ đệm của trình duyệt, kênh giữa các thẻ', () => {
    expect(timViPham(TRINH_DUYET, /sessionStorage|indexedDB|document\.cookie|\bcaches\.|BroadcastChannel|postMessage|SharedWorker/)).toEqual([]);
  });

  it('token CSRF chỉ nằm trong một biến của mô-đun; không ghi ra đâu khác', () => {
    const lop = boChuThich(doc('app/lib/api-client.ts'));
    expect(lop).toMatch(/let csrfToken: string \| null = null;/);
    const noiDung = timViPham(TRINH_DUYET, /csrfToken/).map((d) => d.split(':')[0]);
    expect([...new Set(noiDung)].sort()).toEqual(['app/lib/api-client.ts', 'app/lib/phien.tsx']);
  });

  it('không in dữ liệu ra bảng điều khiển của trình duyệt', () => {
    expect(timViPham(TRINH_DUYET, /console\.(log|info|debug|warn|error|table|dir)\s*\(/)).toEqual([]);
  });

  it('ô mật khẩu là type="password" (có nút hiện/ẩn), không tự điền mật khẩu mới', () => {
    const bieuMau = doc('src/components/ui/bieu-mau.tsx');
    expect(bieuMau).toMatch(/type=\{hien \? ["']text["'] : ["']password["']\}/);
  });
});

describe('Ranh giới mã: trình duyệt không kéo theo mã máy chủ', () => {
  const NHAP = /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g;

  it('mã trình duyệt chỉ nhập từ src/core (dùng chung), không nhập api, auth, controllers, models, services, scripts', () => {
    const viPham: string[] = [];
    for (const td of [...TRINH_DUYET, 'app/vite.config.ts'].filter((t) => /\.(ts|tsx)$/.test(t))) {
      for (const m of boChuThich(doc(td)).matchAll(NHAP)) {
        const n = m[1]!;
        if (/^@\/(api|auth|controllers|models|services)\b|\/(api|auth|controllers|models|services)\/|^\.\.\/\.\.\/scripts|@prisma|better-sqlite3|argon2|^express|^pino|^docx$|read-excel-file/.test(n)) viPham.push(`${td}: ${n}`);
        if (/^node:/.test(n) && td !== 'app/vite.config.ts') viPham.push(`${td}: ${n}`);
      }
    }
    expect(viPham).toEqual([]);
  });

  it('src/core (dùng chung cho cả trình duyệt) không nhập mô-đun của Node hay thư viện máy chủ', () => {
    const viPham: string[] = [];
    for (const td of TAT_CA.filter((t) => t.startsWith('src/core/'))) {
      for (const m of boChuThich(doc(td)).matchAll(NHAP)) {
        const n = m[1]!;
        if (!/^\.\/|^@\/core\/|^zod$/.test(n)) viPham.push(`${td}: ${n}`);
      }
    }
    expect(viPham).toEqual([]);
  });

  it('trang mẫu thiết kế (src/components/ui/_mau) không nằm trong bản dựng: router không dẫn tới, index.html của ứng dụng không nhắc tới', () => {
    expect(doc('app/router.tsx')).not.toMatch(/_mau/);
    expect(doc('app/main.tsx')).not.toMatch(/_mau/);
    expect(doc('app/index.html')).not.toMatch(/_mau/);
  });

  it('bản dựng không kèm sơ đồ nguồn (sourcemap), không nhúng tệp thành data:', () => {
    const c = doc('app/vite.config.ts');
    expect(c).toMatch(/sourcemap:\s*false/);
    expect(c).toMatch(/assetsInlineLimit:\s*0/);
  });
});

describe('Nhãn trạng thái tài khoản dùng chung một bảng (D1-07)', () => {
  it('bảng nhãn ở src/core/nhan.ts có đúng bốn nhãn; trang Tài khoản, trang chi tiết đơn vị và nhật ký đều lấy chữ từ bảng này', async () => {
    const { TEN_TRANG_THAI_TAI_KHOAN } = await import('@/core/nhan');
    expect(TEN_TRANG_THAI_TAI_KHOAN).toEqual({ BI_KHOA: 'Đã khóa', TAM_KHOA: 'Tạm khóa', CHUA_DANG_NHAP: 'Chưa đăng nhập lần nào', BINH_THUONG: 'Bình thường' });
    for (const td of ['src/components/chung/nhan-tai-khoan.tsx', 'src/components/chung/chu-nhat-ky.ts', 'src/pages/quan-tri/tai-khoan.tsx']) {
      // Dùng bảng (tra theo mã, hoặc đưa cả bảng cho hàm tra), không chỉ nhập cho có.
      expect(boChuThich(doc(td)).replace(/^import .*$/gm, ''), td).toMatch(/TEN_TRANG_THAI_TAI_KHOAN\s*[[,)]/);
    }
    for (const td of ['src/pages/quan-tri/tai-khoan.tsx', 'src/pages/don-vi-chi-tiet.tsx']) expect(boChuThich(doc(td)), td).toMatch(/<NhanTaiKhoan\s/);
  });

  it('không nơi nào trên giao diện tự viết nhãn trạng thái khác bảng ("Bị khóa", "Hoạt động", "Chưa kích hoạt"...)', () => {
    expect(timViPham(TRINH_DUYET.filter((t) => !t.startsWith('src/components/ui/_mau/')), /['"`>]\s*(Bị khóa|Đang khóa|Hoạt động|Chưa kích hoạt|Chưa đăng nhập)\s*['"`<]/)).toEqual([]);
  });

  it('tài liệu dùng thử ghi đúng các nhãn mà giao diện hiện, không còn nhãn cũ "Bị khóa"', async () => {
    const { TEN_TRANG_THAI_TAI_KHOAN } = await import('@/core/nhan');
    const huongDan = doc('docs/HUONG-DAN-DUNG-THU-DOT-1.md');
    for (const nhan of Object.values(TEN_TRANG_THAI_TAI_KHOAN)) expect(huongDan, nhan).toContain(`**${nhan}**`);
    for (const td of VAN_BAN.filter((t) => t.endsWith('.md') && (t === 'README.md' || t.startsWith('docs/')))) {
      expect(doc(td), td).not.toMatch(/\*\*Bị khóa\*\*|trạng thái "Bị khóa"|ghi Bị khóa/);
    }
  });
});

describe('Nhịp báo thao tác của trình duyệt khớp với máy chủ (D1-08)', () => {
  it('nhịp = số nhỏ hơn giữa 5 phút và 1/3 thời gian hết phiên, không dưới 15 giây; không còn nhịp cố định', () => {
    const s = boChuThich(doc('src/hooks/use-het-phien.ts'));
    expect(s).toMatch(/NHIP_BAO_TOI_DA\s*=\s*5\s*\*\s*60_000/);
    expect(s).toMatch(/NHIP_BAO_TOI_THIEU\s*=\s*15_000/);
    expect(s).toMatch(/Math\.max\(\s*NHIP_BAO_TOI_THIEU\s*,\s*Math\.min\(\s*NHIP_BAO_TOI_DA\s*,\s*gioiHan\s*\/\s*3\s*\)\s*\)/);
    // Phía máy chủ: giãn cách ghi mốc hoạt động cũng tính theo 1/3 thời gian hết phiên (tests/phien-csrf.test.ts đo hành vi).
    expect(boChuThich(doc('src/auth/session.ts'))).toMatch(/Math\.min\(\s*PHUT\s*,\s*\(\s*cauHinh\.SESSION_IDLE_MINUTES\s*\*\s*PHUT\s*\)\s*\/\s*3\s*\)/);
  });
});

describe('Giao diện không xếp hạng, không so đơn vị với nhau (đặc tả mục 3.4)', () => {
  it('không có chữ "xếp hạng", "thứ hạng", "đứng đầu", "đứng cuối", "tốt nhất", "kém nhất" trên giao diện', () => {
    expect(timViPham(TRINH_DUYET, /xếp hạng|thứ hạng|đứng đầu|đứng cuối|tốt nhất|kém nhất|bảng xếp|top \d/i)).toEqual([]);
  });
});

describe('Kho mã không chứa bí mật, dữ liệu thật, tệp nhị phân lạ', () => {
  it('.gitignore loại trừ node_modules, dist, .env, du-lieu, prisma/generated; vẫn giữ .env.example', () => {
    const dong = doc('.gitignore').split('\n').map((d) => d.trim());
    for (const can of ['node_modules', 'dist', '.env', '.env.*', '!.env.example', 'prisma/generated', 'du-lieu']) expect(dong, can).toContain(can);
  });

  it('không có tệp cơ sở dữ liệu, bảng tính, văn bản Word, tệp nén, khóa, chứng thư trong kho', () => {
    const la = TAT_CA.filter((t) => /\.(db|sqlite|sqlite3|db-wal|db-shm|xlsx|xls|xlsm|csv|docx|doc|pdf|zip|7z|rar|gz|tar|pem|key|p12|pfx|crt|cer|jks|bak|dump|log)$/i.test(t));
    expect(la).toEqual([]);
  });

  it('tệp nhị phân trong kho chỉ là sáu tệp phông chữ', () => {
    const nhiPhan = TAT_CA.filter((t) => !laVanBan(t));
    expect(nhiPhan.every((t) => /^src\/styles\/phong-chu\/[a-z0-9-]+\.woff2$/.test(t)), nhiPhan.join(', ')).toBe(true);
    expect(nhiPhan).toHaveLength(6);
  });

  it('không có bản băm mật khẩu, khóa riêng, token dịch vụ nào trong tệp văn bản', () => {
    const MAU: [string, RegExp][] = [
      ['bản băm argon2', /\$argon2(id|i|d)\$v=\d+\$m=\d+,t=\d+,p=\d+\$[A-Za-z0-9+/]{8,}/],
      ['bản băm bcrypt', /\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}/],
      ['khóa riêng', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
      ['khóa AWS', /\bAKIA[0-9A-Z]{16}\b/],
      ['token GitHub', /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
      ['khóa API kiểu sk-', /\bsk-[A-Za-z0-9_-]{24,}\b/],
      ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
      ['khóa Slack', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
      ['địa chỉ có sẵn mật khẩu', /[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"`]+:[^\s/@'"`${}]+@[a-z0-9.-]+/i],
    ];
    const viPham: string[] = [];
    for (const td of VAN_BAN) {
      if (td === 'package-lock.json') continue;
      const s = doc(td);
      for (const [ten, mau] of MAU) if (mau.test(s)) viPham.push(`${td}: ${ten}`);
    }
    expect(viPham).toEqual([]);
  });

  it('không gán sẵn mật khẩu, khóa bí mật bằng chuỗi cố định trong mã, cấu hình, tài liệu, tệp chạy', () => {
    // Tên biến kiểu mật khẩu, khóa bí mật được gán một chuỗi cố định từ 6 ký tự trở lên.
    const GAN = /\b(mat_?khau\w*|password\w*|passwd|secret\w*|api_?key|private_?key|token)\b\s*[:=]\s*['"`]([^'"`\s]{6,})['"`]/gi;
    // Chấp nhận: tên biến, kiểu ô nhập, và chuỗi minh họa ghi rõ là ví dụ (có "vi-du", "example", "mau").
    const CHO_PHEP = /^(matKhau\w*|string|x+|\*+|\.\.\.|REDACTED|\[REDACTED\]|password|new-password|current-password|off|text|.*(vi-?du|example|mau).*)$/i;
    const viPham: string[] = [];
    for (const td of VAN_BAN) {
      if (td === 'package-lock.json' || td.startsWith('tests/')) continue;
      for (const m of doc(td).matchAll(GAN)) {
        if (!CHO_PHEP.test(m[2]!)) viPham.push(`${td}: ${m[0].slice(0, 60)}`);
      }
    }
    expect(viPham).toEqual([]);
  });

  it('.env.example: mọi dòng cấu hình đều là chú thích, không có giá trị bí mật; không có biến kiểu SECRET, KEY, PASSWORD', () => {
    const dong = doc('.env.example').split('\n').filter((d) => d.trim() !== '');
    expect(dong.every((d) => d.startsWith('#'))).toBe(true);
    const bien = dong.map((d) => /^#\s*([A-Z][A-Z0-9_]*)=/.exec(d)?.[1]).filter(Boolean);
    expect(bien.sort()).toEqual(['ALLOWED_HOSTS', 'COOKIE_SECURE', 'DATABASE_URL', 'HOST', 'LOGIN_LOCK_MINUTES', 'LOGIN_MAX_FAILURES', 'LOGIN_RATE_LIMIT', 'LOG_LEVEL', 'NODE_ENV', 'PORT', 'SESSION_ABSOLUTE_HOURS', 'SESSION_IDLE_MINUTES', 'TRUST_PROXY']);
  });

  it('tệp test không chứa mật khẩu cố định: mật khẩu thử sinh ngẫu nhiên khi chạy', () => {
    const s = doc('tests/helpers/du-lieu.ts');
    expect(s).toMatch(/export const matKhauMoi = \(\): string =>/);
    expect(s).toMatch(/randomBytes|randomUUID|getRandomValues/);
  });

  it('không có đường dẫn nội bộ của máy phát triển, không có địa chỉ thư, số điện thoại cá nhân trong kho', () => {
    const viPham: string[] = [];
    for (const td of VAN_BAN) {
      if (td === 'package-lock.json' || td.startsWith('src/styles/phong-chu/')) continue;
      const s = doc(td);
      if (/\/home\/[a-z][\w-]*\/|\/Users\/[\w-]+\/|[A-Z]:\\Users\\[\w-]+\\|\/root\/\.|\/tmp\/claude/.test(s)) viPham.push(`${td}: đường dẫn nội bộ`);
      const thu = (s.match(/[\w.+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+/gi) ?? []).filter((x) => !/@(example\.(com|org|vn)|prisma|node-rs|tanstack|types|vitejs|hookform|app\b)/i.test(x) && !/^@/.test(x));
      if (thu.length) viPham.push(`${td}: địa chỉ thư ${thu.length}`);
      if (/(?<![\d.])0(3|5|7|8|9)\d{8}(?!\d)/.test(s)) viPham.push(`${td}: số điện thoại`);
    }
    expect(viPham).toEqual([]);
  });

  it('tên đơn vị xuất hiện trong mã, tài liệu, dữ liệu mẫu đều là tên mẫu (có chữ "Mẫu" hoặc là ví dụ chung chung)', () => {
    // Bắt các cụm "Xã X", "Phường X", "Sở X" viết hoa như tên riêng; chỉ chấp nhận khi X bắt đầu bằng "Mẫu" hoặc nằm trong danh sách ví dụ chung.
    const TEN_RIENG = /(?<![\p{L}])(Xã|Phường|Thị trấn|Huyện|Thị xã)\s+(\p{Lu}[\p{L}\d]*(?:\s+\p{Lu}[\p{L}\d]*){0,3})/gu;
    const CHO_PHEP = /^(Mẫu\b|A\b|B\b|C\b|X\b|Y\b|Thử\b|Ví\b|Một\b|Hai\b|Khác\b|Thật\b|Trùng\b|Lỗi\b|Không\b|Đã\b|Có\b|Chưa\b|Mới\b|Cũ\b|Hoà\b|Hòa\b)/u;
    const viPham: string[] = [];
    for (const td of VAN_BAN) {
      if (td === 'package-lock.json' || td.startsWith('tests/')) continue;
      for (const m of doc(td).matchAll(TEN_RIENG)) {
        if (!CHO_PHEP.test(m[2]!)) viPham.push(`${td}: ${m[0]}`);
      }
    }
    expect(viPham).toEqual([]);
  });
});
