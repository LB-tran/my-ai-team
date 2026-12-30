// Quét tĩnh mã chạy trên trình duyệt và nội dung kho mã (ARCHITECTURE.md mục 9.2, 9.7, 9.9; quy tắc 4, 5).
// Không cần dựng giao diện, không cần mạng, không cần tệp nào ngoài kho.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const GOC = path.resolve(import.meta.dirname, '..');
/** Các thư mục không thuộc kho mã (đã nằm trong .gitignore) hoặc do công cụ sinh ra. */
const BO_QUA = new Set(['node_modules', 'dist', 'du-lieu', 'coverage', '.git']);
// 'sao-luu' (đợt 6, mục 21.7): thư mục sao lưu mặc định của máy đang chạy, nằm ở gốc nq04/ và đã có trong .gitignore
// (dòng "/sao-luu/", test bên dưới ghim). So theo đường dẫn từ gốc, không theo tên: một thư mục sao-luu ở chỗ khác vẫn bị quét.
const BO_QUA_DUONG_DAN = new Set(['prisma/generated', 'sao-luu']);
/**
 * Tệp nhị phân DUY NHẤT ngoài phông chữ được phép có trong kho, từ đợt 2 (ARCHITECTURE.md mục 17.3.13): tệp PDF minh họa của dữ liệu mẫu.
 * Ngoại lệ là đúng MỘT đường dẫn, so nguyên văn (không theo mẫu, không theo thư mục), và tệp này bị kiểm chặt ở test riêng bên dưới.
 */
const TEP_PDF_MINH_HOA = 'mocks/tep-minh-hoa.pdf';
/** SHA-256 của tệp trên, đã rà nội dung từng byte. Thay tệp có chủ ý thì rà lại nội dung rồi mới sửa mã băm này. */
const BAM_TEP_PDF_MINH_HOA = 'f9ec45ab930e0b835cbb75faf1f2c59fd63d145e59d832170c9aa7e8c89b2bb6';
/**
 * Đợt 3 (ARCHITECTURE.md mục 18.10): thêm ĐÚNG MỘT tệp PDF minh họa thứ hai, để dữ liệu mẫu có hai báo cáo quý của cùng
 * một đơn vị mang hai tệp khác nội dung (điều chặn C7 cấm dùng lại tệp của kỳ trước). Cũng so nguyên văn một đường dẫn,
 * cũng bị kiểm chặt và ghim mã băm. Đã rà từng byte ở lượt kiểm toán đợt 3: 615 byte, toàn ký tự in được, năm đối tượng,
 * một trang, một dòng chữ.
 */
const TEP_PDF_MINH_HOA_2 = 'mocks/tep-minh-hoa-2.pdf';
const BAM_TEP_PDF_MINH_HOA_2 = 'e615f5df6697f4af5b1da913aff719ad26c0cb018258e71013296e9205dbea18';
const CAC_TEP_PDF_MINH_HOA: readonly string[] = [TEP_PDF_MINH_HOA, TEP_PDF_MINH_HOA_2];
/** Dòng chữ duy nhất được vẽ trong từng tệp. */
const DONG_CHU_PDF = {
  [TEP_PDF_MINH_HOA]: 'BT /F1 20 Tf 60 740 Td (TEP MINH HOA - KHONG PHAI VAN BAN THAT) Tj ET',
  [TEP_PDF_MINH_HOA_2]: 'BT /F1 14 Tf 40 760 Td (TEP MINH HOA 2 - KHONG PHAI VAN BAN THAT) Tj ET',
} as const;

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
// Đợt 7 (ARCHITECTURE.md mục 22.4): thêm ba loại tệp chữ của thư mục scripts/may-chu (tệp lệnh shell, tệp dịch vụ, tệp mẫu Caddy).
const laVanBan = (td: string): boolean => /\.(ts|tsx|mts|js|mjs|cjs|json|md|css|html|sql|prisma|toml|bat|txt|example|gitignore|yml|yaml|sh|service|mau)$/.test(td) || td === '.gitignore' || td === '.gitattributes';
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
    expect(timViPham(TRINH_DUYET, /new\s+WebSocket|EventSource|sendBeacon|importScripts|serviceWorker/)).toEqual([]);
    // XMLHttpRequest: cấm ở mọi tệp, trừ đúng một tệp (test ngay dưới).
    expect(timViPham(TRINH_DUYET.filter((t) => t !== 'app/lib/api-client.ts'), /XMLHttpRequest|ActiveXObject/)).toEqual([]);
  });

  it('XMLHttpRequest chỉ có ở MỘT hàm taiTepLen của app/lib/api-client.ts (17.11 điểm 10): cùng nguồn, tiền tố /api, có X-CSRF-Token, chỉ POST hoặc PUT, không mở đường nào khác', () => {
    const lop = boChuThich(doc('app/lib/api-client.ts'));
    // Đúng một đối tượng XHR, đúng một lần open(), nằm trong thân hàm taiTepLen (hàm cuối tệp).
    expect(lop.match(/XMLHttpRequest/g)).toHaveLength(1);
    const dau = lop.indexOf('export function taiTepLen<T>(');
    expect(dau).toBeGreaterThan(0);
    expect(lop.indexOf('XMLHttpRequest')).toBeGreaterThan(dau);
    const ham = lop.slice(dau);
    expect(ham.match(/\bexport\b/g)).toHaveLength(1);
    expect(ham).toMatch(/^export function taiTepLen<T>\(\s*method: 'POST' \| 'PUT',\s*path: string,\s*tep: Blob,\s*tenTepDaMaHoa: string,/);
    expect(ham.match(/\.open\(/g)).toHaveLength(1);
    // Địa chỉ luôn là /api + đường dẫn: không nhận địa chỉ đầy đủ, không có tham số thứ ba (đồng bộ), không tên, mật khẩu.
    expect(ham).toContain('x.open(method, `${API_BASE}${path}`);');
    expect(lop).toMatch(/export const API_BASE = '\/api';/);
    // Token CSRF của phiên, cùng biến với các lệnh fetch.
    expect(ham).toContain("if (csrfToken) x.setRequestHeader('X-CSRF-Token', csrfToken);");
    // Đúng bốn header ghi cứng, đều là hằng hoặc tham số đã mã hóa; kiểu thân cố định là PDF.
    expect([...ham.matchAll(/setRequestHeader\('([^']+)'/g)].map((m) => m[1]).sort()).toEqual(['Accept', 'Content-Type', 'X-CSRF-Token', 'X-Ten-Tep']);
    expect(ham).toContain("x.setRequestHeader('Content-Type', 'application/pdf');");
    // Đợt 3 (mục 18.5): thêm ĐÚNG MỘT lối đặt header theo tên do nơi gọi đưa vào (để gửi X-Phien-Ban của báo cáo quý). Lối này
    // đặt SAU bốn header ghi cứng, và mọi nơi gọi có truyền `headers` được ghim ở dưới: chỉ một nơi, đúng một header, giá trị
    // là con số phiên bản. Thêm nơi gọi hay thêm header thì phải rà rồi mới sửa test này.
    expect(ham.match(/setRequestHeader\(/g)).toHaveLength(5);
    expect(ham).toContain('for (const [ten, giaTri] of Object.entries(tc.headers ?? {})) x.setRequestHeader(ten, giaTri);');
    expect(ham.indexOf('Object.entries(tc.headers')).toBeGreaterThan(ham.indexOf("x.setRequestHeader('X-CSRF-Token', csrfToken)"));
    // Không gửi cookie sang nguồn khác, không đọc phản hồi dạng tài liệu, không đổi kiểu phản hồi.
    expect(ham).not.toMatch(/withCredentials|responseXML|responseType|overrideMimeType|responseURL|getResponseHeader|getAllResponseHeaders/);
    // Phản hồi chỉ được đọc như JSON, không đưa vào DOM.
    expect(ham).toMatch(/JSON\.parse\(x\.responseText\)/);

    // Nơi gọi: đúng ba tệp giao diện. Minh chứng của việc (hai đường dẫn nhận PDF của mục 17.5), tệp báo cáo quý (một đường
    // dẫn của mục 18.5) và, từ đợt 4, tệp minh chứng của một mục dự án, nhà đất (một đường dẫn của mục 19.5).
    // Đường dẫn dựng từ mã số chứ không từ chữ người dùng gõ.
    const noiGoi = timViPham(TRINH_DUYET.filter((t) => t !== 'app/lib/api-client.ts'), /\btaiTepLen\s*[<(]/).map((d) => d.split(':')[0]);
    expect([...new Set(noiGoi)].sort()).toEqual([
      'src/components/bao-cao/tep-bao-cao.tsx',
      'src/components/tai-san/minh-chung-tai-san.tsx',
      'src/components/viec/minh-chung-viec.tsx',
    ]);
    // Đợt 4: mã số mục là con số (kiểu number của TypeScript), đường dẫn cố định, tên tệp qua maHoaTenPdf, không header riêng.
    const taiSan = boChuThich(doc('src/components/tai-san/minh-chung-tai-san.tsx'));
    expect(taiSan.match(/\btaiTepLen\s*[<(]/g)).toHaveLength(1);
    expect(taiSan).toMatch(/interface Props \{\s*mucId: number;/);
    expect(taiSan).toContain('const goc = `/tai-san-cua-toi/${mucId}/minh-chung`;');
    expect(taiSan).toContain("taiTepLen<TaiSanChiTiet>('PUT', `${goc}/tep`, tep, maHoaTenPdf(tep.name), {");
    expect(taiSan).not.toMatch(/\bheaders\s*:/);
    const giaoDien = boChuThich(doc('src/components/viec/minh-chung-viec.tsx'));
    expect(giaoDien.match(/\btaiTepLen\s*[<(]/g)).toHaveLength(1);
    expect(giaoDien).toContain("? (['POST', `${goc}/minh-chung/tep`] as const)");
    expect(giaoDien).toContain(": (['PUT', `/minh-chung/${dongId}/tep`] as const);");
    expect(giaoDien).toContain('const goc = `/viec-cua-toi/${nv.id}`;');
    expect(giaoDien).toContain('taiTepLen<ViecChiTiet>(method, path, tep, maHoaTenPdf(tep.name), {');
    // Lượt tải minh chứng không truyền header riêng nào.
    expect(giaoDien).not.toMatch(/\bheaders\s*:/);
    const baoCao = boChuThich(doc('src/components/bao-cao/tep-bao-cao.tsx'));
    expect(baoCao.match(/\btaiTepLen\s*[<(]/g)).toHaveLength(1);
    expect(baoCao).toContain('const goc = `/bao-cao-quy/cua-toi/${d.ky.id}/tep`;');
    expect(baoCao).toContain("taiTepLen<BaoCaoQuy>('PUT', goc, tep, maHoaTenPdf(tep.name), {");
    // Header riêng duy nhất trong cả phần trình duyệt: X-Phien-Ban, giá trị là con số phiên bản máy chủ đã trả.
    expect(baoCao.match(/\bheaders\s*:/g)).toHaveLength(1);
    expect(baoCao).toContain("headers: { 'X-Phien-Ban': String(d.phienBan) },");
    expect(timViPham(TRINH_DUYET.filter((t) => t !== 'app/lib/api-client.ts'), /X-Phien-Ban/).map((d) => d.split(':')[0])).toEqual(['src/components/bao-cao/tep-bao-cao.tsx']);
    // Tên tệp đi qua encodeURIComponent trước khi thành header (không chèn được dòng header mới). Từ đợt 3 hàm này dùng chung
    // cho cả hai nơi gọi, nằm ở một tệp riêng; không nơi nào tự định nghĩa bản khác.
    const tepPdf = boChuThich(doc('src/components/chung/tep-pdf.ts'));
    expect(tepPdf).toMatch(/export function maHoaTenPdf\(ten: string\): string \{[\s\S]{0,200}return encodeURIComponent\(/);
    expect(timViPham(TRINH_DUYET, /function maHoaTenPdf\b/).map((d) => d.split(':')[0])).toEqual(['src/components/chung/tep-pdf.ts']);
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

  it('tải tệp về (17.11 điểm 20, D4-01) chỉ đi qua MỘT hàm taiXuong của api-client: blob tạm, thu hồi sau khi bấm; không nơi nào khác tạo liên kết tải, giữ blob, hay viết thẳng địa chỉ /api', () => {
    const khac = TRINH_DUYET.filter((t) => t !== 'app/lib/api-client.ts');
    // Ngoài api-client: không tạo địa chỉ blob, không gán href/download bằng mã, không tự dựng thẻ <a>, không đọc tệp thành chuỗi để giữ lại.
    expect(timViPham(khac, /createObjectURL|revokeObjectURL|\.download\s*=|\.href\s*=|createElement\(\s*['"`]a['"`]\s*\)|FileReader|readAsDataURL|readAsText|\.arrayBuffer\s*\(|\.blob\s*\(/)).toEqual([]);
    // Ngoài api-client: không viết thẳng địa chỉ /api (kể cả trong href của liên kết), mọi lệnh gọi phải qua lớp chung để có xử lý 401 và 404.
    expect(timViPham(khac, /['"`]\/api\b|href=\{?[`'"]\/api/)).toEqual([]);
    // Không thẻ <a download> viết thẳng trong giao diện.
    expect(timViPham(khac, /<a\b[^>]*\bdownload\b/)).toEqual([]);

    const lop = boChuThich(doc('app/lib/api-client.ts'));
    // Đúng một nơi tạo, đúng một nơi thu hồi, cùng một biến; đúng một thẻ <a>, gỡ ngay sau khi bấm.
    expect(lop.match(/createObjectURL/g)).toHaveLength(1);
    expect(lop.match(/revokeObjectURL/g)).toHaveLength(1);
    const ham = /async function taiXuong\(method: 'GET' \| 'POST', path: string, tenMacDinh: string\): Promise<void> \{([\s\S]*?)\n\}/.exec(lop)?.[1] ?? '';
    for (const dong of [
      'const res = await goi(method, path);',
      'const url = URL.createObjectURL(blob);',
      "const a = document.createElement('a');",
      'a.href = url;',
      "a.download = tenTepTuHeader(res.headers.get('Content-Disposition')) ?? tenMacDinh;",
      'a.click();',
      'a.remove();',
      'setTimeout(() => URL.revokeObjectURL(url), 1000);',
    ]) {
      expect(ham, dong).toContain(dong);
    }
    expect(ham.indexOf('a.click();')).toBeLessThan(ham.indexOf('URL.revokeObjectURL(url)'));
    // Thẻ <a> không mở thẻ mới, không mang địa chỉ nào khác ngoài blob vừa tạo; blob không được cất đi đâu.
    expect(ham).not.toMatch(/target|window\.open|location|innerHTML|localStorage|sessionStorage|indexedDB|caches|\bcache\b/);
    expect(lop.match(/\.href\s*=/g)).toHaveLength(1);
    expect(lop.match(/\.download\s*=/g)).toHaveLength(1);
    // Tên tệp từ header: bỏ dấu gạch chéo để không thành đường dẫn.
    expect(lop).toContain("return ten?.replace(/[\\\\/]/g, '_').trim() || null;");
    // Hai lối vào: tải phiếu (POST, đợt 1) và tải tệp minh chứng (GET, đợt 2). Không lối nào nhận địa chỉ đầy đủ.
    expect(lop).toContain("taiTep: (path: string, tenMacDinh: string) => taiXuong('POST', path, tenMacDinh),");
    expect(lop).toContain("taiVe: (path: string, tenMacDinh: string) => taiXuong('GET', path, tenMacDinh),");
    expect(lop.match(/\btaiXuong\(/g)).toHaveLength(3);
    // Nơi gọi api.taiVe: đúng sáu chỗ. Ba chỗ của đợt 2, đợt 3 (minh chứng của việc; tệp báo cáo quý ở màn nhập và màn chỉ
    // xem) tải qua GET /api/tep/:id, địa chỉ dựng từ mã số tệp máy chủ trả về, không từ chữ người dùng gõ. Chỗ thứ tư (đợt 4)
    // là hàm bọc taiTepTaiSan của src/components/tai-san/chung.ts; mọi nơi gọi hàm bọc này được ghim ngay dưới. Đợt 5 thêm
    // hai chỗ: tệp kế hoạch và tệp báo cáo quý trên Hồ sơ đơn vị của Ban (GET /api/tep/:id, mã số tệp máy chủ trả về), và
    // khối "Xuất báo cáo" (bốn đường dẫn cố định cộng mã kỳ hoặc năm dạng số).
    const noiGoi = timViPham(khac, /\bapi\.taiVe\s*\(/).sort();
    expect(noiGoi).toHaveLength(6);
    expect(noiGoi[0]).toMatch(/^src\/components\/bao-cao\/chi-xem\.tsx:\d+: .*api\.taiVe\(`\/tep\/\$\{tep\.id\}`, tep\.tenGoc\)/);
    expect(noiGoi[1]).toMatch(/^src\/components\/bao-cao\/tep-bao-cao\.tsx:\d+: .*api\.taiVe\(`\/tep\/\$\{d\.tep\.id\}`, d\.tep\.tenGoc\)/);
    expect(noiGoi[2]).toMatch(/^src\/components\/tai-san\/chung\.ts:\d+: .*api\.taiVe\(duongDan, tenMacDinh\)\.catch\(/);
    expect(noiGoi[3]).toMatch(/^src\/components\/tong-hop\/ho-so-ban\.tsx:\d+: .*api\.taiVe\(`\/tep\/\$\{id\}`, ten\)\.catch\(/);
    expect(noiGoi[4]).toMatch(/^src\/components\/tong-hop\/xuat\.tsx:\d+: .*api\.taiVe\(`\$\{duong\}\$\{thamSo\}`, ten\)/);
    expect(noiGoi[5]).toMatch(/^src\/components\/viec\/minh-chung-viec\.tsx:\d+: .*api\.taiVe\(`\/tep\/\$\{tepId\}`, tenGoc\)/);
    // Hồ sơ đơn vị của Ban (đợt 5): hàm tải chỉ nhận mã số tệp (kiểu number) và tên gốc; hai nơi gọi đều lấy mã số từ dữ
    // liệu máy chủ trả về (tệp minh chứng của việc ban hành kế hoạch, tệp báo cáo của từng quý).
    const hoSoBan = boChuThich(doc('src/components/tong-hop/ho-so-ban.tsx'));
    expect(hoSoBan).toContain('const tai = (id: number, ten: string) => {');
    expect(hoSoBan).toContain('if (tep) tai(tep.id, tep.tenGoc);');
    expect(hoSoBan).toContain('<Nut onClick={() => tai(q.tep!.id, q.tep!.tenGoc)}>Tải tệp {tenKy(q.ky)}</Nut>');
    expect(hoSoBan.match(/\btai\(/g)).toHaveLength(2);
    expect(hoSoBan.match(/\bapi\.taiVe\s*\(/g)).toHaveLength(1);
    // Khối "Xuất báo cáo" (đợt 5): đường dẫn lấy từ một bảng hằng bốn dòng; tham số chỉ là mã kỳ hoặc năm, đều là số
    // nguyên lấy từ danh sách kỳ máy chủ trả về (số âm là "cả năm"), không có chữ nào người dùng gõ đi vào địa chỉ.
    const xuat = boChuThich(doc('src/components/tong-hop/xuat.tsx'));
    const bangTep = /const TEP = \{([\s\S]*?)\} as const;/.exec(xuat)?.[1] ?? '';
    expect([...bangTep.matchAll(/\['([^']+)', '([^']+)'\]/g)].map((m) => m[1])).toEqual([
      '/xuat/so-lieu.xlsx',
      '/xuat/nhiem-vu.xlsx',
      '/tai-san/xuat-excel',
      '/xuat/bao-cao.docx',
    ]);
    expect(xuat).toContain("const thamSo = loai === 'excel-dan-nha-dat' ? '' : kyChon > 0 ? `?kyId=${kyChon}` : `?nam=${-kyChon}`;");
    expect(xuat).toContain('const [chon, setChon] = useState<number | null>(null);');
    expect(xuat).toContain('const kyChon = luaChon.some((l) => l.id === chon) ? chon! : (ky?.id ?? luaChon[0]?.id ?? 0);');
    expect(xuat.match(/\bapi\.\w+\s*\(/g)).toEqual(['api.taiVe(']);
    // Bốn đường dẫn ấy ở máy chủ đều đòi quyền xem toàn tỉnh ngay sau đường dẫn (trước mọi bước khác) và đi qua bộ chặn
    // xuất tệp dùng chung. Hành vi 401, 403 thật được đo ở tests/phan-quyen.test.ts và tests/dot5-quyen.test.ts.
    const tuyen5 = boChuThich(doc('src/api/routes/dot-5.ts'));
    expect(tuyen5).toContain("const xem = requirePermission('du_lieu.xem_tat_ca');");
    for (const d of ['/xuat/so-lieu.xlsx', '/xuat/nhiem-vu.xlsx', '/xuat/bao-cao.docx']) {
      const dong = tuyen5.split('\n').find((x) => x.includes(`'${d}'`)) ?? '';
      expect(dong.trim().startsWith(`r.get('${d}', xem, `), d).toBe(true);
      expect(dong, d).toMatch(/, gioiHan, motLuot\(th\.\w+\)\);$/);
    }
    const tuyen4 = boChuThich(doc('src/api/routes/dot-4.ts'));
    const dong4 = tuyen4.split('\n').find((x) => x.includes("'/tai-san/xuat-excel'")) ?? '';
    expect(dong4.trim().startsWith("r.get('/tai-san/xuat-excel', xem, ")).toBe(true);
    expect(dong4).toMatch(/xuatTep\.gioiHan, xuatTep\.motLuot\(ts\.xuatExcel\)\);$/);
    // Hàm bọc của đợt 4: chỉ chuyển nguyên đường dẫn và tên mặc định sang api.taiVe (GET qua lớp chung, tiền tố /api cố định).
    const chung = boChuThich(doc('src/components/tai-san/chung.ts'));
    // Đợt 7: hàm báo lỗi nhận nguyên đối tượng lỗi (để 429 hiện thành "Chờ một lát"). Đường tải không đổi: thân hàm chỉ
    // xóa lỗi cũ rồi gọi api.taiVe với đúng hai tham số nhận vào; không mở địa chỉ, không tạo thẻ, không đụng DOM.
    expect(chung).toContain('export function taiTepTaiSan(duongDan: string, tenMacDinh: string, baoLoi: (loi: unknown) => void): void {\n  baoLoi(null);\n  api.taiVe(duongDan, tenMacDinh).catch(baoLoi);\n}');
    expect(chung.match(/\bapi\.\w+\s*\(/g)).toEqual(['api.taiVe(']);
    expect(chung).not.toMatch(/window\.|document\.|location\b|createElement|innerHTML|\.href\b|fetch\s*\(/);
    // Đúng ba nơi gọi hàm bọc: tệp minh chứng (mã số tệp máy chủ trả về), tệp mẫu (đường dẫn cố định), tệp xuất danh mục
    // (đường dẫn cố định; bộ lọc đi qua URLSearchParams nên chữ trên thanh địa chỉ không thoát ra khỏi phần tham số).
    const goiBoc = timViPham(khac.filter((t) => t !== 'src/components/tai-san/chung.ts'), /\btaiTepTaiSan\s*\(/).sort();
    expect(goiBoc.map((d) => d.split(':')[0])).toEqual(['src/components/tai-san/minh-chung-tai-san.tsx', 'src/pages/tai-san-nhap-excel.tsx', 'src/pages/tai-san-toan-tinh.tsx']);
    expect(boChuThich(doc('src/components/tai-san/minh-chung-tai-san.tsx'))).toContain('if (tep) taiTepTaiSan(`/tep/${tep.id}`, tep.tenGoc, setLoiTaiVe);');
    expect(boChuThich(doc('src/pages/tai-san-nhap-excel.tsx'))).toContain("taiTepTaiSan('/tai-san-cua-toi/tep-mau', 'mau-du-an-nha-dat.xlsx', setLoiMau)");
    expect(boChuThich(doc('src/pages/tai-san-toan-tinh.tsx'))).toContain("taiTepTaiSan(`/tai-san/xuat-excel${chuoi ? `?${chuoi}` : ''}`, 'danh-muc-du-an-nha-dat.xlsx', setLoiXuat);");
    expect(boChuThich(doc('src/pages/tai-san-toan-tinh.tsx'))).toContain('const chuoi = new URLSearchParams(loc).toString();');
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

/**
 * Kiểm nội dung tệp PDF minh họa: trả về danh sách điều vi phạm (rỗng là đạt). Chưa tính mã băm.
 * Máy chủ không phân tích PDF (mục 17.3.7), còn tệp này được chép vào kho tệp của bản thử và người dùng thử sẽ mở nó,
 * nên nó phải là một trang chữ thuần, không nén, đọc được bằng mắt.
 */
function loiTepPdfMinhHoa(b: Buffer, tep: keyof typeof DONG_CHU_PDF = TEP_PDF_MINH_HOA): string[] {
  const loi: string[] = [];
  const kiem = (dat: boolean, cau: string): void => {
    if (!dat) loi.push(cau);
  };
  const s = b.toString('latin1');

  // Kích thước: đủ để qua bộ kiểm của kho tệp (từ 100 byte, mục 17.3.7), và nhỏ tới mức không giấu được gì đáng kể.
  kiem(b.length >= 100 && b.length <= 2048, `kích thước ${b.length} byte, ngoài khoảng 100 đến 2.048`);
  // Dạng tệp: như bộ kiểm của kho tệp đòi (5 byte đầu, %%EOF ở cuối), và không có gì nối sau %%EOF.
  kiem(s.startsWith('%PDF-1.'), 'không bắt đầu bằng %PDF-1.');
  kiem(s.endsWith('%%EOF\n'), 'không kết thúc bằng %%EOF');
  kiem(s.split('%%EOF').length === 2, 'có hơn một %%EOF');

  // Git coi tệp này là văn bản (không có byte 0) nên có thể đổi kiểu xuống dòng khi lấy mã về trên Windows; khi đó tệp hỏng và mã băm lệch.
  kiem(!b.includes(0x0d), 'có ký tự CR: tệp đã bị đổi kiểu xuống dòng (cần đánh dấu là nhị phân trong .gitattributes)');
  // Chỉ có ký tự in được và xuống dòng; ngoại lệ duy nhất là bốn byte đánh dấu nhị phân của dòng 2 ở tệp thứ nhất.
  // Tệp thứ hai không có dòng đánh dấu đó: không byte nào ngoài ký tự in được.
  const dong = s.split('\n');
  if (tep === TEP_PDF_MINH_HOA) {
    kiem(/^%[\x80-\xff]{4}$/.test(dong[1] ?? ''), 'dòng 2 không phải dấu nhị phân bốn byte');
    kiem(/^[\x20-\x7e\n]*$/.test([dong[0], ...dong.slice(2)].join('\n')), 'có byte không in được ngoài dòng 2');
  } else {
    kiem(/^[\x20-\x7e\n]*$/.test(s), 'có byte không in được');
  }

  // Tên PDF không viết ở dạng mã hóa (#xx), nên hai phép so tên dưới đây không bị lách bằng cách viết /J#61vaScript.
  kiem(!s.includes('#'), 'có ký tự #');
  // Danh sách trắng: MỌI tên PDF có trong tệp. Tên nào ngoài danh sách (hành động, biểu mẫu, tệp đính kèm, bộ lọc nén...) đều là vi phạm.
  const TEN_DUOC_PHEP = new Set(['BaseFont', 'Catalog', 'Contents', 'Count', 'F1', 'Font', 'Helvetica', 'Kids', 'Length', 'MediaBox', 'Page', 'Pages', 'Parent', 'Resources', 'Root', 'Size', 'Subtype', 'Type', 'Type1']);
  const tenLa = [...new Set([...s.matchAll(/\/([^\s/<>[\]()%{}]*)/g)].map((m) => m[1]!))].filter((t) => !TEN_DUOC_PHEP.has(t));
  kiem(tenLa.length === 0, `tên PDF ngoài danh sách cho phép: ${tenLa.join(', ')}`);
  // Danh sách cấm ghi rõ (thừa so với danh sách trắng; để người đọc thấy ngay những thứ không bao giờ được có, kể cả viết thường).
  const CAM = ['JavaScript', 'JS', 'OpenAction', 'AA', 'Launch', 'EmbeddedFile', 'EmbeddedFiles', 'Filespec', 'URI', 'GoToR', 'GoToE', 'SubmitForm', 'ImportData', 'RichMedia', 'XFA', 'AcroForm', 'Encrypt', 'ObjStm', 'XObject', 'Filter', 'Annots', 'Names', 'Action', 'Sound', 'Movie', 'Rendition'];
  for (const cam of CAM) kiem(!new RegExp(`/${cam}(?![A-Za-z0-9])`, 'i').test(s), `có /${cam}`);
  kiem(!/https?:|file:|\\\\|javascript:|<script/i.test(s), 'có địa chỉ mạng, đường dẫn hay mã kịch bản');

  // Đúng năm đối tượng, một trang, MỘT luồng nội dung không nén, và luồng đó chỉ vẽ một dòng chữ nói rõ đây không phải văn bản thật.
  kiem((s.match(/^\d+ \d+ obj$/gm) ?? []).length === 5, 'không đúng năm đối tượng');
  kiem((s.match(/\/Type \/Page(?![A-Za-z])/g) ?? []).length === 1 && s.includes('/Count 1 '), 'không đúng một trang');
  const luong = [...s.matchAll(/\nstream\n([\s\S]*?)\nendstream\n/g)];
  kiem(luong.length === 1 && s.split('endstream').length === 2, 'không đúng một luồng nội dung');
  kiem(luong[0]?.[1] === DONG_CHU_PDF[tep], 'luồng nội dung không phải đúng dòng chữ minh họa');
  return loi;
}

describe('Kho mã không chứa bí mật, dữ liệu thật, tệp nhị phân lạ', () => {
  it('.gitignore loại trừ node_modules, dist, .env, du-lieu, prisma/generated, /sao-luu/ (đợt 6); vẫn giữ .env.example', () => {
    const dong = doc('.gitignore').split('\n').map((d) => d.trim());
    for (const can of ['node_modules', 'dist', '.env', '.env.*', '!.env.example', 'prisma/generated', 'du-lieu', '/sao-luu/']) expect(dong, can).toContain(can);
  });

  it('không có tệp cơ sở dữ liệu, bảng tính, văn bản Word, tệp nén, khóa, chứng thư trong kho; tệp PDF chỉ là hai tệp minh họa của dữ liệu mẫu', () => {
    const la = TAT_CA.filter((t) => /\.(db|sqlite|sqlite3|db-wal|db-shm|xlsx|xls|xlsm|csv|docx|doc|pdf|zip|7z|rar|gz|tar|pem|key|p12|pfx|crt|cer|jks|bak|dump|log)$/i.test(t));
    expect(la.filter((t) => !CAC_TEP_PDF_MINH_HOA.includes(t))).toEqual([]);
    expect(la.sort()).toEqual([...CAC_TEP_PDF_MINH_HOA].sort());
  });

  it('tệp nhị phân trong kho chỉ là sáu tệp phông chữ và đúng hai tệp PDF minh họa', () => {
    const nhiPhan = TAT_CA.filter((t) => !laVanBan(t));
    const phongChu = nhiPhan.filter((t) => !CAC_TEP_PDF_MINH_HOA.includes(t));
    expect(phongChu.every((t) => /^src\/styles\/phong-chu\/[a-z0-9-]+\.woff2$/.test(t)), phongChu.join(', ')).toBe(true);
    expect(phongChu).toHaveLength(6);
    expect(nhiPhan.filter((t) => CAC_TEP_PDF_MINH_HOA.includes(t)).sort()).toEqual([...CAC_TEP_PDF_MINH_HOA].sort());
    expect(nhiPhan).toHaveLength(8);
  });

  it('.gitattributes (17.11 điểm 9): tệp PDF, Excel, Word, phông chữ là nhị phân; .bat không bị đổi xuống dòng; không có bộ lọc hay lệnh nào', () => {
    expect(TAT_CA).toContain('.gitattributes');
    const dong = doc('.gitattributes').split('\n').map((d) => d.trim()).filter((d) => d !== '' && !d.startsWith('#'));
    const quyTac = new Map(dong.map((d) => [d.split(/\s+/)[0]!, d.split(/\s+/).slice(1).join(' ')]));
    expect(quyTac.size).toBe(dong.length);
    for (const duoi of ['*.pdf', '*.xlsx', '*.docx', '*.woff2']) expect(quyTac.get(duoi), duoi).toBe('binary');
    expect(quyTac.get('*.bat')).toBe('-text');
    // Đợt 7 (mục 22.4): tệp chạy trên máy chủ Ubuntu phải giữ LF dù người lấy mã dùng Windows (bash không chạy được tệp CRLF,
    // systemd và Caddy đọc sai dòng). Ảnh (nếu sau này có) là nhị phân.
    for (const duoi of ['*.sh', '*.service', '*.mau']) expect(quyTac.get(duoi), duoi).toBe('text eol=lf');
    for (const duoi of ['*.png', '*.jpg', '*.ico']) expect(quyTac.get(duoi), duoi).toBe('binary');
    const mayChu = TAT_CA.filter((t) => /\.(sh|service|mau)$/.test(t));
    expect(mayChu.sort()).toEqual(['Caddyfile.mau', 'cai-may-chu.sh', 'cap-nhat-may-chu.sh', 'lenh.sh', 'nq04.service'].map((t) => `scripts/may-chu/${t}`));
    for (const td of mayChu) {
      const b = readFileSync(path.join(GOC, td)).toString('latin1');
      expect(b.includes('\r'), `${td}: có ký tự CR`).toBe(false);
      expect(b.endsWith('\n'), `${td}: thiếu xuống dòng cuối tệp`).toBe(true);
      if (td.endsWith('.sh')) expect(b.startsWith('#!/usr/bin/env bash\n'), `${td}: dòng đầu`).toBe(true);
    }
    // Chỉ các thuộc tính về xuống dòng và nhị phân. filter=, diff=, merge=, export-subst, ident có thể chạy lệnh hoặc đổi nội dung.
    for (const [mau, thuocTinh] of quyTac) expect(thuocTinh, mau).toMatch(/^(binary|-text|text eol=(lf|crlf))$/);
    // Mọi tệp nhị phân thật đang có trong kho đều được một dòng che.
    for (const td of TAT_CA.filter((t) => !laVanBan(t))) expect(quyTac.get(`*${path.extname(td)}`), td).toBe('binary');
    // Bốn tệp .bat đang là CRLF và không lẫn LF trần: -text giữ nguyên từng byte.
    const bat = TAT_CA.filter((t) => t.endsWith('.bat'));
    expect(bat.length).toBeGreaterThanOrEqual(4);
    for (const td of bat) {
      const b = readFileSync(path.join(GOC, td)).toString('latin1');
      expect(b.includes('\r\n'), td).toBe(true);
      expect(/(^|[^\r])\n/.test(b), `${td}: có dòng kết thúc bằng LF trần`).toBe(false);
    }
  });

  it('tệp PDF minh họa (ngoại lệ duy nhất ở hai test trên): nhỏ, một trang chữ, không có thành phần chạy được hay trỏ ra ngoài, đúng mã băm đã rà', () => {
    const b = readFileSync(path.join(GOC, TEP_PDF_MINH_HOA));
    expect(loiTepPdfMinhHoa(b)).toEqual([]);
    // Ghim nội dung: mọi thay đổi của tệp, dù một byte, phải được rà lại rồi mới sửa mã băm ở đầu tệp test này.
    expect(createHash('sha256').update(b).digest('hex')).toBe(BAM_TEP_PDF_MINH_HOA);
  });

  it('tệp PDF minh họa thứ hai (đợt 3): cùng bộ kiểm, cùng danh sách trắng tên PDF, không byte nào ngoài ký tự in được, đúng mã băm đã rà; khác nội dung với tệp thứ nhất', () => {
    const b = readFileSync(path.join(GOC, TEP_PDF_MINH_HOA_2));
    expect(loiTepPdfMinhHoa(b, TEP_PDF_MINH_HOA_2)).toEqual([]);
    expect(createHash('sha256').update(b).digest('hex')).toBe(BAM_TEP_PDF_MINH_HOA_2);
    // Hai tệp phải khác mã băm: dữ liệu mẫu dùng chúng cho hai kỳ liền nhau của cùng đơn vị, trùng thì C7 chặn lượt nạp.
    expect(BAM_TEP_PDF_MINH_HOA_2).not.toBe(BAM_TEP_PDF_MINH_HOA);
    // Bộ kiểm không cho tệp này đội lốt tệp kia, và bắt được biến thể nguy hiểm trên chính tệp thứ hai.
    const goc = b.toString('latin1');
    expect(loiTepPdfMinhHoa(b, TEP_PDF_MINH_HOA).length).toBeGreaterThan(0);
    expect(loiTepPdfMinhHoa(readFileSync(path.join(GOC, TEP_PDF_MINH_HOA)), TEP_PDF_MINH_HOA_2).length).toBeGreaterThan(0);
    const BIEN_THE: [string, string][] = [
      ['tự chạy khi mở', goc.replace('/Type /Catalog', '/Type /Catalog /OpenAction 6 0 R')],
      ['mã JavaScript', goc.replace('5 0 obj\n', '6 0 obj\n<< /S /JavaScript /JS (app.alert(1)) >>\nendobj\n5 0 obj\n')],
      ['liên kết ra ngoài', goc.replace('5 0 obj\n', '6 0 obj\n<< /S /URI /URI (http://example.com/) >>\nendobj\n5 0 obj\n')],
      ['luồng nén', goc.replace('<< /Length 71 >>', '<< /Length 71 /Filter /FlateDecode >>')],
      ['dòng chữ khác', goc.replace('KHONG PHAI VAN BAN THAT', 'VAN BAN CHINH THUC')],
      ['byte nhị phân', goc.replace('%PDF-1.4\n', '%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n')],
      ['dữ liệu nối sau %%EOF', `${goc}<script>alert(1)</script>\n`],
      ['xuống dòng kiểu Windows', goc.replaceAll('\n', '\r\n')],
    ];
    for (const [ten, noiDung] of BIEN_THE) {
      expect(noiDung, ten).not.toBe(goc);
      expect(loiTepPdfMinhHoa(Buffer.from(noiDung, 'latin1'), TEP_PDF_MINH_HOA_2).length, ten).toBeGreaterThan(0);
    }
  });

  it('bộ kiểm tệp PDF minh họa bắt được từng biến thể nguy hiểm (để ngoại lệ không thành chỗ lọt, kể cả khi có người sửa mã băm)', () => {
    const goc = readFileSync(path.join(GOC, TEP_PDF_MINH_HOA)).toString('latin1');
    const thay = (a: string, b: string): string => {
      expect(goc.includes(a), `không thấy "${a}" trong tệp gốc`).toBe(true);
      return goc.replace(a, b);
    };
    const DOI_TUONG_5 = '5 0 obj\n';
    const themDoiTuong = (than: string): string => thay(DOI_TUONG_5, `6 0 obj\n${than}\nendobj\n${DOI_TUONG_5}`);
    const BIEN_THE: [string, string][] = [
      ['tự chạy khi mở (/OpenAction)', thay('/Type /Catalog', '/Type /Catalog /OpenAction 6 0 R')],
      ['mã JavaScript', themDoiTuong('<< /S /JavaScript /JS (app.alert(1)) >>')],
      ['mã JavaScript viết thường', themDoiTuong('<< /s /javascript /js (app.alert(1)) >>')],
      ['tên viết dạng mã hóa #xx', themDoiTuong('<< /S /J#61vaScript /J#53 (app.alert(1)) >>')],
      ['liên kết ra ngoài (/URI)', themDoiTuong('<< /S /URI /URI (http://example.com/) >>')],
      ['chạy chương trình (/Launch)', themDoiTuong('<< /S /Launch /F (cmd.exe) >>')],
      ['mở tệp khác (/GoToR)', themDoiTuong('<< /S /GoToR /F (khac.pdf) >>')],
      ['gửi biểu mẫu (/SubmitForm)', themDoiTuong('<< /S /SubmitForm /F (http://example.com/) >>')],
      ['nhập dữ liệu (/ImportData)', themDoiTuong('<< /S /ImportData /F (du-lieu.fdf) >>')],
      ['hành động phụ (/AA)', thay('/Type /Page ', '/Type /Page /AA << /O 6 0 R >> ')],
      ['biểu mẫu (/AcroForm, /XFA)', thay('/Type /Catalog', '/Type /Catalog /AcroForm << /XFA 6 0 R >>')],
      ['tệp đính kèm (/EmbeddedFile)', themDoiTuong('<< /Type /EmbeddedFile /Length 0 >>\nstream\n\nendstream')],
      ['nội dung đa phương tiện (/RichMedia)', themDoiTuong('<< /Type /Annot /Subtype /RichMedia >>')],
      ['chú thích (/Annots)', thay('/Type /Page ', '/Type /Page /Annots [6 0 R] ')],
      ['luồng nén, không đọc được bằng mắt (/Filter)', thay('<< /Length 70 >>', '<< /Length 70 /Filter /FlateDecode >>')],
      ['luồng thứ hai', themDoiTuong('<< /Length 2 >>\nstream\nq\nendstream')],
      ['đối tượng thứ sáu, dù vô hại', themDoiTuong('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')],
      ['mã hóa (/Encrypt)', thay('/Root 1 0 R', '/Root 1 0 R /Encrypt 6 0 R')],
      ['dòng chữ khác', thay('KHONG PHAI VAN BAN THAT', 'VAN BAN CHINH THUC')],
      ['địa chỉ mạng trong dòng chữ', thay('KHONG PHAI VAN BAN THAT', 'http://example.com')],
      ['dữ liệu nối sau %%EOF', `${goc}<script>alert(1)</script>\n`],
      ['hai lần %%EOF (bản cập nhật nối thêm)', `${goc}${goc.slice(goc.indexOf('1 0 obj'))}`],
      ['xuống dòng kiểu Windows (CRLF)', goc.replaceAll('\n', '\r\n')],
      ['byte 0', thay('%PDF-1.4\n', '%PDF-1.4\n%\u0000\n')],
      ['byte nhị phân giữa tệp', thay('5 0 obj\n', '%\u00ff\u00fe\u0001\n5 0 obj\n')],
      ['tệp phình quá 2.048 byte', thay('%PDF-1.4\n', `%PDF-1.4\n%${'x'.repeat(2048)}\n`)],
      ['không phải PDF', goc.replace('%PDF-', 'PK\u0003\u0004')],
      ['tệp rỗng', ''],
    ];
    for (const [tenBienThe, noiDung] of BIEN_THE) {
      expect(noiDung, tenBienThe).not.toBe(goc);
      expect(loiTepPdfMinhHoa(Buffer.from(noiDung, 'latin1')).length, tenBienThe).toBeGreaterThan(0);
    }
    expect(loiTepPdfMinhHoa(Buffer.from(goc, 'latin1'))).toEqual([]);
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
    // Đợt 3 (mục 18.9) thêm đúng một biến: NGAY_GIA_LAP. Không phải bí mật; chỉ có hiệu lực ở bản thử có dữ liệu mẫu.
    // Đợt 6 (mục 21.7, 21.13) thêm đúng ba biến của sao lưu; không biến nào là bí mật.
    // Đợt 7 (mục 22.2, 22.3) thêm đúng năm biến: bật chế độ Internet, ba giới hạn số lần gọi, trần tải tệp cùng lúc; không biến nào là bí mật.
    expect(bien.sort()).toEqual(['ALLOWED_HOSTS', 'API_GIOI_HAN_IP', 'API_GIOI_HAN_TAI_KHOAN', 'CHAY_TREN_INTERNET', 'COOKIE_SECURE', 'DATABASE_URL', 'HOST', 'LOGIN_LOCK_MINUTES', 'LOGIN_MAX_FAILURES', 'LOGIN_RATE_LIMIT', 'LOGIN_SAI_GIOI_HAN_IP', 'LOG_LEVEL', 'NGAY_GIA_LAP', 'NODE_ENV', 'PORT', 'SAO_LUU_GIU_SO_BAN', 'SAO_LUU_TU_DONG_GIO', 'SESSION_ABSOLUTE_HOURS', 'SESSION_IDLE_MINUTES', 'TEP_MOI_DON_VI_MB', 'TEP_TAI_CUNG_LUC', 'TEP_TONG_GB', 'THU_MUC_SAO_LUU', 'THU_MUC_TEP', 'TRUST_PROXY']);
    // Ba biến của kho tệp (mục 17.8): giá trị mẫu là đúng mặc định của kiến trúc, kho tệp nằm trong du-lieu/ (đã có trong .gitignore).
    const giaTri = new Map(dong.map((d) => /^#\s*([A-Z][A-Z0-9_]*)=(.*)$/.exec(d)).filter((m) => m !== null).map((m) => [m[1]!, m[2]!.trim()]));
    expect(giaTri.get('THU_MUC_TEP')).toBe('./du-lieu/tep');
    expect(giaTri.get('TEP_MOI_DON_VI_MB')).toBe('300');
    expect(giaTri.get('TEP_TONG_GB')).toBe('40');
    // Ba biến của sao lưu: giá trị mẫu là đúng mặc định của mã (src/models/env.ts, src/models/duong-dan.ts).
    expect(giaTri.get('THU_MUC_SAO_LUU')).toBe('./sao-luu');
    expect(giaTri.get('SAO_LUU_TU_DONG_GIO')).toBe('1');
    expect(giaTri.get('SAO_LUU_GIU_SO_BAN')).toBe('30');
    // Năm biến của đợt 7: giá trị mẫu của bốn biến số là đúng mặc định của mã (src/models/env.ts); dòng mẫu của chế độ
    // Internet ghi 1 (cách bật), còn mặc định là 0 và phần chú giải phải nói rõ điều đó cùng bốn điều kiện từ chối chạy.
    expect(giaTri.get('API_GIOI_HAN_IP')).toBe('3000');
    expect(giaTri.get('API_GIOI_HAN_TAI_KHOAN')).toBe('600');
    expect(giaTri.get('LOGIN_SAI_GIOI_HAN_IP')).toBe('100');
    expect(giaTri.get('TEP_TAI_CUNG_LUC')).toBe('20');
    expect(giaTri.get('CHAY_TREN_INTERNET')).toBe('1');
    const viTriInternet = dong.findIndex((d) => /^#\s*CHAY_TREN_INTERNET=/.test(d));
    const chuGiaiInternet = dong.slice(viTriInternet - 5, viTriInternet).join(' ');
    expect(chuGiaiInternet).toMatch(/Mặc định: 0/);
    for (const can of ['ALLOWED_HOSTS', 'TRUST_PROXY=0', 'COOKIE_SECURE=false', 'HOST', '127.0.0.1']) expect(chuGiaiInternet, can).toContain(can);
    // Ngày giả lập mẫu là đúng ngày của dữ liệu mẫu (mục 18.3.7, 18.10); dòng này đang là chú thích (đã kiểm ở trên), và
    // phần chú giải phải nói rõ bản chính để trống và chỉ có hiệu lực khi có dữ liệu mẫu.
    expect(giaTri.get('NGAY_GIA_LAP')).toBe('2027-07-15');
    const viTri = dong.findIndex((d) => /^#\s*NGAY_GIA_LAP=/.test(d));
    const chuGiai = dong.slice(viTri - 2, viTri).join(' ');
    expect(chuGiai).toMatch(/bản chính/);
    expect(chuGiai).toMatch(/Chỉ có hiệu lực khi hệ thống đang có dữ liệu mẫu/);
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
      // Bỏ các mã băm SHA-256 (đúng 64 chữ số hệ 16) trước khi dò: trong mã băm có thể ngẫu nhiên có 10 chữ số liền nhau.
      if (/(?<![\d.])0(3|5|7|8|9)\d{8}(?!\d)/.test(s.replace(/\b[0-9a-f]{64}\b/g, ''))) viPham.push(`${td}: số điện thoại`);
    }
    expect(viPham).toEqual([]);
  });

  // Mục 22.10 điểm 1: kho mã công khai, tên miền thật dự kiến không được nằm trong kho. Tệp test này KHÔNG chứa tên đó
  // dưới bất kỳ dạng nào (kể cả mã băm: tên dễ đoán thì mã băm công khai cũng là lộ). Phép quét dùng danh sách CHO PHÉP:
  // chỉ tên ví dụ mới được có mặt.
  const tenMienTrong = (s: string): string[] => [...new Set((s.toLowerCase().match(/(?<![a-z0-9_.@-])[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,24}(?![a-z0-9_-])/g) ?? []))];
  it('tên miền trong kho chỉ là tên ví dụ (22.10 điểm 1): mọi tên đuôi .vn và mọi tên bắt đầu bằng nq04 đều thuộc vi-du.vn hoặc đuôi dành cho ví dụ', () => {
    const viPham: string[] = [];
    let soTenVn = 0;
    for (const td of VAN_BAN) {
      if (td === 'package-lock.json' || td.startsWith('src/styles/phong-chu/')) continue;
      const s = doc(td);
      for (const ten of tenMienTrong(s)) {
        const duoiVn = ten.endsWith('.vn');
        const dauNq04 = /^nq04\.(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(ten);
        if (!duoiVn && !dauNq04) continue;
        soTenVn++;
        // Tên ví dụ: thuộc vi-du.vn, hoặc thuộc các đuôi dành riêng cho ví dụ và thử nghiệm (RFC 2606, RFC 6761).
        const laViDu = ten === 'vi-du.vn' || ten.endsWith('.vi-du.vn') || ten === 'example.vn' || /\.(example|invalid|test|localhost)$/.test(ten);
        if (!laViDu) viPham.push(`${td}: tên miền không phải tên ví dụ (${ten.split('.').length} nhãn)`);
      }
    }
    expect(viPham).toEqual([]);
    // Phép quét có nhìn thấy tên ví dụ (nếu về 0 là biểu thức dò đã hỏng).
    expect(soTenVn).toBeGreaterThanOrEqual(10);
    expect(doc('scripts/may-chu/cai-may-chu.sh')).toContain('(ví dụ nq04.vi-du.vn)');
  });

  it('phép quét tên miền bắt được tên lạ ở mọi dạng viết (để phép quét trên không thành hình thức)', () => {
    const TEN_GIA = ['so-noi-vu', 'tinh-mau', 'gov', 'vn'].join('.');
    for (const s of [`mở https://${TEN_GIA}/dang-nhap`, `ALLOWED_HOSTS=${TEN_GIA.toUpperCase()}`, `${TEN_GIA} {`, `Host: ${TEN_GIA}:443`, `"${TEN_GIA}"`, `(${TEN_GIA}).`]) {
      expect(tenMienTrong(s), s).toContain(TEN_GIA);
    }
    // nq04.db.truoc-phuc-hoi-... (tên tệp dữ liệu cũ) chỉ cho ra "nq04.db", không thành tên ba nhãn.
    expect(tenMienTrong('xem nq04.vi-du.vn, thu.vi-du.vn và nq04.db.truoc-phuc-hoi-1')).toEqual(['nq04.vi-du.vn', 'thu.vi-du.vn', 'nq04.db']);
    // Phần sau dấu @ của địa chỉ thư đã có phép quét riêng, không tính ở đây.
    expect(tenMienTrong('a@example.vn')).toEqual([]);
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
