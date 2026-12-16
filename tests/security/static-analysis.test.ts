/**
 * RÀ SOÁT TĨNH TỰ ĐỘNG (hồi quy cho PHẦN B của kiểm toán): quét mã nguồn tìm mẫu nguy hiểm.
 * Chỉ ĐỌC tệp và gọi `git` ở chế độ chỉ đọc.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function walk(dir: string, exts: string[], out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'generated' || name === 'dist' || name.startsWith('.git')) continue;
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, exts, out);
    else if (exts.some((e) => name.endsWith(e))) out.push(full);
  }
  return out;
}

const rel = (f: string): string => path.relative(ROOT, f);
const read = (f: string): string => readFileSync(f, 'utf8');
/** Bỏ chú thích để không báo nhầm khi tài liệu trong mã nhắc tới từ khóa. */
const stripComments = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

const serverFiles = [...walk(path.join(ROOT, 'src', 'api'), ['.ts']), ...walk(path.join(ROOT, 'src', 'auth'), ['.ts']), ...walk(path.join(ROOT, 'src', 'controllers'), ['.ts']), ...walk(path.join(ROOT, 'src', 'core'), ['.ts']), ...walk(path.join(ROOT, 'src', 'models'), ['.ts']), ...walk(path.join(ROOT, 'src', 'services'), ['.ts']), ...walk(path.join(ROOT, 'prisma'), ['.ts'])];
// app/vite.config.ts là cấu hình công cụ build (proxy dev tới localhost), không nằm trong gói gửi cho trình duyệt.
const clientFiles = [...walk(path.join(ROOT, 'app'), ['.ts', '.tsx', '.html']).filter((f) => path.basename(f) !== 'vite.config.ts'), ...walk(path.join(ROOT, 'src', 'pages'), ['.ts', '.tsx']), ...walk(path.join(ROOT, 'src', 'components'), ['.ts', '.tsx']), ...walk(path.join(ROOT, 'src', 'hooks'), ['.ts', '.tsx'])];

function hits(files: string[], pattern: RegExp): string[] {
  const out: string[] = [];
  for (const f of files) {
    const lines = stripComments(read(f)).split('\n');
    lines.forEach((line, i) => {
      if (pattern.test(line)) out.push(`${rel(f)}:${i + 1}: ${line.trim().slice(0, 120)}`);
    });
  }
  return out;
}

function git(...args: string[]): string {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

/**
 * Giá trị được coi là "giữ chỗ" ở phần mật khẩu của một chuỗi kết nối: tên giữ chỗ của dự án, biểu thức nội suy
 * (`${...}` của Compose hoặc của template literal), dạng <...>, dấu sao, ba chấm, và vài từ ví dụ hiển nhiên.
 * Mọi giá trị khác bị coi là mật khẩu cụ thể — kể cả giá trị giả trong dữ liệu test (dữ liệu test phải ghép chuỗi
 * kết nối lúc chạy từ hằng có tên, không viết liền).
 */
const PLACEHOLDER = /^(DOI_MAT_KHAU|\$\{[^}]+\}.*|<[^>]+>|\*+|\.\.\.|mat-khau[-a-z]*|password|secret|pw|xxx+|MAT_KHAU.*|\[.*\])$/i;
/** Chuỗi kết nối PostgreSQL có phần mật khẩu: nhóm 1 = tên người dùng, nhóm 2 = mật khẩu. */
const CONN = /postgres(?:ql)?:\/\/([^:@\s/'"`]+):([^@\s'"`]+)@/g;
const NOT_TEXT = /\.(png|jpg|jpeg|gif|ico|woff2?|xlsx)$/;

/** Mật khẩu KHÔNG phải giá trị giữ chỗ trong các chuỗi kết nối của một đoạn văn bản. */
function concretePasswords(content: string): string[] {
  const out: string[] = [];
  for (const m of content.matchAll(CONN)) if (!PLACEHOLDER.test(m[2]!)) out.push(m[2]!);
  return out;
}

/**
 * Tệp phải rà bí mật = tệp ĐANG được theo dõi + tệp CHƯA theo dõi nhưng không bị .gitignore loại trừ (tức là sẽ vào
 * kho ở lần `git add`/commit kế tiếp). Lần 3 chỉ rà `git ls-files`, nên một tệp test mới chưa được theo dõi đã lọt
 * qua và chỉ làm đỏ bộ rà sau khi được commit; phạm vi mới bắt lỗi đó TRƯỚC khi commit.
 */
function untrackedFiles(): string[] {
  return git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean);
}
function repoTextFiles(): string[] {
  const all = new Set([...git('ls-files').split('\n').filter(Boolean), ...untrackedFiles()]);
  return [...all].filter((f) => !f.endsWith('package-lock.json') && !NOT_TEXT.test(f));
}
function readRepoFile(f: string): string | null {
  try {
    return read(path.join(ROOT, f));
  } catch {
    return null; // tệp đã bị xóa khỏi cây làm việc
  }
}

describe('Phạm vi quét', () => {
  it('quét được mã máy chủ và mã client', () => {
    expect(serverFiles.length).toBeGreaterThan(40);
    expect(clientFiles.length).toBeGreaterThan(40);
  });
});

describe('SQL', () => {
  it('không dùng API SQL thô không an toàn ($queryRawUnsafe / $executeRawUnsafe / Prisma.raw)', () => {
    expect(hits(serverFiles, /\$queryRawUnsafe|\$executeRawUnsafe|Prisma\.raw\s*\(|\bsql\.raw\s*\(/)).toEqual([]);
  });

  it('mọi $queryRaw/$executeRaw đều ở dạng tagged template (không gọi như hàm với chuỗi ghép)', () => {
    // Dạng hợp lệ duy nhất: db.$queryRaw`...` hoặc db.$queryRaw<Kiểu>`...` (kiểu generic có thể trải nhiều dòng).
    let total = 0;
    const unsafe: string[] = [];
    for (const f of serverFiles) {
      const src = stripComments(read(f));
      for (const m of src.matchAll(/\$(?:queryRaw|executeRaw)\b/g)) {
        total += 1;
        let i = m.index + m[0].length;
        while (/\s/.test(src[i] ?? '')) i += 1;
        if (src[i] === '<') {
          let depth = 0;
          for (; i < src.length; i++) {
            if (src[i] === '<') depth += 1;
            else if (src[i] === '>' && src[i - 1] !== '=') {
              depth -= 1;
              if (depth === 0) {
                i += 1;
                break;
              }
            }
          }
          while (/\s/.test(src[i] ?? '')) i += 1;
        }
        if (src[i] !== '`') unsafe.push(`${rel(f)}:${src.slice(0, m.index).split('\n').length}`);
      }
    }
    expect(total).toBeGreaterThanOrEqual(5);
    expect(unsafe).toEqual([]);
  });

  it('không ghép chuỗi vào Prisma.sql bằng ${...} ngoài tham số (không có Prisma.sql([ … ]) dạng hàm)', () => {
    expect(hits(serverFiles, /Prisma\.sql\s*\(/)).toEqual([]);
  });
});

describe('XSS / client', () => {
  it('không có sink HTML nguy hiểm', () => {
    expect(hits(clientFiles, /dangerouslySetInnerHTML|\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|document\.write|\beval\s*\(|new Function\s*\(|srcDoc=|setTimeout\s*\(\s*['"`]|setInterval\s*\(\s*['"`]/)).toEqual([]);
  });

  it('không lưu dữ liệu nhạy cảm ở web storage / cookie phía client', () => {
    expect(hits(clientFiles, /localStorage|sessionStorage|indexedDB|document\.cookie/)).toEqual([]);
  });

  it('không tải tài nguyên từ bên ngoài (CDN, font, script) và không có liên kết tới origin khác', () => {
    expect(hits(clientFiles, /https?:\/\/(?!www\.w3\.org\/)/)).toEqual([]);
    expect(hits(clientFiles, /window\.open\s*\(|target=["'{]_blank|postMessage\s*\(/)).toEqual([]);
  });

  it('index.html: không có script nội tuyến hay trình xử lý sự kiện nội tuyến (tương thích CSP script-src self)', () => {
    const html = read(path.join(ROOT, 'app', 'index.html'));
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    expect(scripts.length).toBe(1);
    for (const m of scripts) {
      expect(m[1]).toMatch(/\bsrc="\/[^"/][^"]*"/);
      expect(m[2]!.trim()).toBe('');
    }
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/<style\b|style=/i);
    expect(html).not.toMatch(/<(iframe|object|embed|base)\b/i);
  });

  it('phía client không đọc biến môi trường bí mật (import.meta.env / process.env)', () => {
    expect(hits(clientFiles, /process\.env\.|import\.meta\.env\.(?!DEV\b|PROD\b|MODE\b|BASE_URL\b)/)).toEqual([]);
  });
});

describe('Máy chủ', () => {
  it('biến môi trường chỉ đọc tại một nơi (src/models/env.ts) — không rải process.env trong mã tính năng', () => {
    const offenders = hits(
      serverFiles.filter((f) => !rel(f).startsWith(`prisma${path.sep}`) && rel(f) !== path.join('src', 'models', 'env.ts')),
      /process\.env\./,
    );
    expect(offenders).toEqual([]);
  });

  it('không bật CORS, không tắt xác thực TLS, không dùng thuật toán băm yếu cho bí mật', () => {
    expect(hits(serverFiles, /from ['"]cors['"]|Access-Control-Allow-Origin|rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED/)).toEqual([]);
    expect(hits(serverFiles, /createHash\(\s*['"](md5|sha1)['"]/i)).toEqual([]);
    expect(hits(serverFiles, /Math\.random\s*\(/)).toEqual([]);
  });

  it('không ghi log bằng console trong mã máy chủ (trừ seed/khởi động), không in thân request', () => {
    const offenders = hits(
      serverFiles.filter((f) => !rel(f).startsWith(`prisma${path.sep}`) && rel(f) !== path.join('src', 'api', 'server.ts') && rel(f) !== path.join('src', 'models', 'env.ts')),
      /console\.(log|info|debug|warn|error)\s*\(/,
    );
    expect(offenders).toEqual([]);
    expect(hits(serverFiles, /log(ger)?\.(info|warn|error|debug)\([^)]*req\.body/)).toEqual([]);
  });

  it('không dùng child_process / thực thi lệnh / đọc tệp theo đường dẫn do người dùng cung cấp', () => {
    expect(hits(serverFiles.filter((f) => !rel(f).startsWith(`prisma${path.sep}`)), /child_process|\bexecSync\b|\bspawn\s*\(|\bvm\.run|require\s*\(\s*[^'"`)]/)).toEqual([]);
  });
});

describe('Bí mật & kho mã', () => {
  it('.env không được theo dõi bởi git và được .gitignore loại trừ', () => {
    const tracked = git('ls-files').split('\n').filter(Boolean);
    expect(tracked.filter((f) => /(^|\/)\.env($|\.)/.test(f) && !f.endsWith('.env.example') && f !== 'tests/setup/empty.env')).toEqual([]);
    expect(tracked.filter((f) => /\.(pem|key|p12|pfx|jks)$|(^|\/)id_(rsa|ed25519)/.test(f))).toEqual([]);
    const ignore = read(path.join(ROOT, '.gitignore')).split('\n').map((l) => l.trim());
    expect(ignore).toContain('.env');
    expect(git('check-ignore', '.env').trim()).toBe('.env');
  });

  it('.env chưa từng xuất hiện trong lịch sử commit', () => {
    expect(git('log', '--all', '--oneline', '--', '.env').trim()).toBe('');
  });

  it('.env.example chỉ chứa giá trị giữ chỗ cho mọi bí mật', () => {
    const example = read(path.join(ROOT, '.env.example'));
    const values = Object.fromEntries(
      example
        .split('\n')
        .filter((l) => /^[A-Z_]+=/.test(l))
        .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
    );
    expect(values.SEED_ADMIN_PASSWORD).toBe('');
    expect(values.SEED_DEMO_PASSWORD).toBe('');
    expect(values.POSTGRES_PASSWORD).toBe('DOI_MAT_KHAU');
    expect(values.DATABASE_URL).toBe('postgresql://bnc:DOI_MAT_KHAU@localhost:5432/bnc');
    expect(values.TEST_DATABASE_URL).toBe('postgresql://bnc:DOI_MAT_KHAU@localhost:5432/bnc_test');
    expect(values.SEED_DEMO_DATA).toBe('false');
    expect(values.COOKIE_SECURE).toBe('true');
    expect(values.NODE_ENV).toBe('production');
  });

  it('tệp đang được theo dõi (và tệp chưa theo dõi nhưng sẽ vào kho) không chứa khóa/bí mật dạng phổ biến hay chuỗi kết nối có mật khẩu thật', () => {
    const tracked = repoTextFiles();
    expect(tracked.length).toBeGreaterThan(150);
    const patterns: Array<[string, RegExp]> = [
      ['khóa riêng PEM', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
      ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
      ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
      ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
      ['khóa API dạng sk-', /\bsk-[A-Za-z0-9_-]{20,}\b/],
      ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
      ['hash argon2 thật', /\$argon2id\$v=19\$m=\d+,t=\d+,p=\d+\$[A-Za-z0-9+/]{16,}\$[A-Za-z0-9+/]{20,}/],
    ];
    const found: string[] = [];
    for (const f of tracked) {
      const content = readRepoFile(f);
      if (content === null) continue;
      for (const [label, re] of patterns) if (re.test(content)) found.push(`${f}: ${label}`);
      // Chuỗi kết nối PostgreSQL có mật khẩu: chỉ chấp nhận giá trị giữ chỗ / biến môi trường / ví dụ rõ ràng.
      // (Thông báo chỉ nêu tên tệp và độ dài, không in giá trị.)
      for (const password of concretePasswords(content)) found.push(`${f}: chuỗi kết nối có mật khẩu cụ thể (dài ${password.length})`);
    }
    expect(found).toEqual([]);
  });

  it('phạm vi rà bí mật gồm cả tệp CHƯA được theo dõi (không bị .gitignore loại trừ) — bắt lỗi trước khi commit; không gồm tệp bị loại trừ', () => {
    const files = repoTextFiles();
    for (const f of untrackedFiles().filter((x) => !x.endsWith('package-lock.json') && !NOT_TEXT.test(x))) expect(files, f).toContain(f);
    // Tệp chứa bí mật thật của máy (.env) và sản phẩm build bị .gitignore loại trừ nên không nằm trong phạm vi (và không vào kho).
    expect(files).not.toContain('.env');
    expect(files.some((f) => f.startsWith('node_modules/') || f.startsWith('dist/') || f.startsWith('prisma/generated/'))).toBe(false);
    // Chính các tệp test nằm trong phạm vi.
    expect(files).toContain('tests/security/static-analysis.test.ts');
    expect(files).toContain('tests/security/env-guard.test.ts');
  });

  it('đối chứng bộ nhận diện: chuỗi kết nối mang mật khẩu cụ thể (dù ngắn, dù giả) bị bắt; giá trị giữ chỗ và biểu thức nội suy thì không', () => {
    // Ghép lúc chạy để chính tệp này không chứa chuỗi kết nối viết liền có mật khẩu cụ thể.
    const conn = (user: string, password: string, host: string): string => ['postgresql', '://', user, ':', password, '@', host, ':5432/csdl'].join('');
    for (const pw of ['x', 'ab', 'Mat-Khau-That#2026', 'P4ssw0rd!', 'bnc', '123456', 'doi_mat_khau_roi', '$ecret']) {
      expect(concretePasswords(`DATABASE_URL=${conn('bnc', pw, 'localhost')}`), `độ dài ${pw.length}`).toEqual([pw]);
    }
    // Giá trị giữ chỗ nằm ở TÊN NGƯỜI DÙNG không làm mật khẩu cụ thể thành hợp lệ (đúng trường hợp đã lọt ở lần 3).
    expect(concretePasswords(conn('${PLACEHOLDER}', 'x', '${FAKE.host}'))).toEqual(['x']);
    expect(concretePasswords(conn('DOI_MAT_KHAU', 'x', 'csdl.invalid'))).toEqual(['x']);
    for (const pw of ['DOI_MAT_KHAU', '${POSTGRES_PASSWORD}', '${POSTGRES_PASSWORD:?thiếu biến}', '${password}', '${FAKE_PASSWORD}', '<mat-khau>', '***', '...', 'mat-khau-gia', 'password', 'MAT_KHAU_CUA_BAN', '[mat-khau]']) {
      expect(concretePasswords(conn('bnc', pw, 'db')), pw).toEqual([]);
    }
    // Nhiều chuỗi trong một văn bản, cả hai tiền tố giao thức.
    expect(concretePasswords(`${conn('a', 'DOI_MAT_KHAU', 'h')} ${conn('a', 'that1', 'h').replace('postgresql', 'postgres')} ${conn('b', 'that2', 'h')}`)).toEqual(['that1', 'that2']);
  });
});

/**
 * SEC-004 (kiểm toán lần 1): mật khẩu vai trò CSDL cục bộ từng nằm trong một tệp được theo dõi và còn trong lịch sử git.
 * ĐÃ SỬA ở lần 2 theo quyết định 13.25: đã ĐỔI mật khẩu (giá trị trong lịch sử hết hiệu lực); lịch sử git chưa viết lại
 * (cần người dùng đồng ý). Các test dưới đây là test HỒI QUY: lấy giá trị cũ TỪ lịch sử git lúc chạy (không chép vào tệp
 * test), và chỉ khẳng định bằng giá trị đúng/sai — không in mật khẩu hay chuỗi kết nối ra thông báo lỗi.
 */
describe('[SEC-004 — đã sửa, hồi quy 13.25] mật khẩu CSDL trong lịch sử git đã hết hiệu lực', () => {
  /**
   * QUY TẮC CHO GIÁ TRỊ LỊCH SỬ (sửa ở lần 4). Lịch sử git không được viết lại, nên mọi giá trị không phải giữ chỗ
   * từng nằm trong một chuỗi kết nối ở bất kỳ commit nào sẽ còn mãi trong kết quả quét. Hiện có đúng 2 giá trị:
   *   (1) mật khẩu vai trò CSDL cục bộ của SEC-004 (13 ký tự, trong ARCHITECTURE.md ở các commit cũ) — đã bị vô hiệu;
   *   (2) một giá trị GIẢ dài 1 ký tự trong tests/security/env-guard.test.ts tại commit b26441d (phần mật khẩu của
   *       một chuỗi kết nối giả; tệp đã được sửa ở lần 4 nhưng dòng cũ còn trong lịch sử).
   * Với MỖI giá trị lịch sử, không ngoại lệ: phải KHÁC mật khẩu đang dùng và KHÔNG đăng nhập được CSDL (28P01).
   * Phép so "là một phần của nhau" chỉ áp dụng cho giá trị dài từ MIN_FRAGMENT ký tự: một đoạn 1–3 ký tự nằm trong
   * một mật khẩu ngẫu nhiên dài là chuyện ngẫu nhiên (với bảng chữ cái khoảng 62–64 ký tự: một ký tự cho trước nằm
   * trong khoảng 1/3 số mật khẩu dài 24–32 ký tự; một đoạn 4 ký tự cho trước chỉ cỡ một đến hai phần triệu) và
   * không tiết lộ gì đáng kể, nên so nó với mật khẩu đang dùng chỉ sinh báo động giả phụ thuộc vào mật khẩu của
   * từng máy. Bù lại, giá trị ngắn hơn ngưỡng PHẢI thuộc danh sách giá trị giả đã biết
   * (KNOWN_FAKE_SHORT), và TỔNG số giá trị lịch sử không được vượt KNOWN_HISTORIC_VALUES: bất kỳ giá trị mới nào lọt
   * vào lịch sử (kể cả mật khẩu của hệ thống khác, vốn không thể kiểm bằng cách thử đăng nhập CSDL cục bộ) đều làm
   * test đỏ để buộc rà soát — nếu là bí mật thật thì phải vô hiệu nó; chỉ khi đã xác minh mới được nâng con số này.
   * Việc mật khẩu đang dùng không nằm ở đâu trong kho (trọn vẹn) do test `git grep` bên dưới bảo đảm riêng.
   */
  const MIN_FRAGMENT = 4;
  const KNOWN_FAKE_SHORT = new Set(['x']);
  const KNOWN_HISTORIC_VALUES = 2;

  /**
   * Mọi mật khẩu (không phải giá trị giữ chỗ) từng xuất hiện trong chuỗi kết nối ở BẤT KỲ commit nào — và cả trong
   * phần thay đổi CHƯA commit (diff so với HEAD + tệp chưa theo dõi nhưng sẽ vào kho): những dòng đó sẽ thành lịch
   * sử ở lần commit tới, nên được tính trước để test không đổi màu sau khi commit.
   */
  function historicPasswords(): { leaked: string[]; placeholders: number; pending: number } {
    const pattern = 'postgres(ql)?://[^:@/ ]+:[^@ ]+@';
    const log = git('log', '--all', '-p', '--no-color', '--format=', '-G', pattern);
    const leaked = new Set<string>();
    let placeholders = 0;
    let pending = 0;
    const scanDiff = (text: string, isPending: boolean): void => {
      for (const line of text.split('\n')) {
        if (!/^[+-]/.test(line) || /^(\+\+\+|---) /.test(line)) continue;
        for (const m of line.matchAll(CONN)) {
          if (PLACEHOLDER.test(m[2]!)) placeholders += 1;
          else {
            leaked.add(m[2]!);
            if (isPending) pending += 1;
          }
        }
      }
    };
    scanDiff(log, false);
    // Thay đổi chưa commit của tệp đang theo dõi (kể cả đã `git add`), rồi toàn bộ nội dung tệp chưa theo dõi.
    scanDiff(git('diff', 'HEAD', '--no-color', '-G', pattern), true);
    for (const f of untrackedFiles().filter((x) => !NOT_TEXT.test(x))) {
      for (const pw of concretePasswords(readRepoFile(f) ?? '')) {
        leaked.add(pw);
        pending += 1;
      }
    }
    return { leaked: [...leaked], placeholders, pending };
  }

  /** Thử kết nối CSDL kiểm thử bằng mật khẩu cho trước. Trả mã lỗi PostgreSQL (hoặc 'OK'). Không ném lỗi chứa bí mật. */
  async function tryConnect(password: string): Promise<string> {
    const url = new URL(process.env.DATABASE_URL ?? '');
    const client = new pg.Client({ host: url.hostname, port: Number(url.port || 5432), user: decodeURIComponent(url.username), password, database: decodeURIComponent(url.pathname.slice(1)), connectionTimeoutMillis: 5000 });
    try {
      await client.connect();
      await client.query('SELECT 1');
      return 'OK';
    } catch (e) {
      return String((e as { code?: string }).code ?? 'ERR');
    } finally {
      await client.end().catch(() => undefined);
    }
  }

  const currentPassword = (): string => decodeURIComponent(new URL(process.env.DATABASE_URL ?? '').password);

  it('đối chứng: phép quét lịch sử hoạt động (thấy các chuỗi kết nối giữ chỗ) và xác thực CSDL thật sự kiểm tra mật khẩu', async () => {
    expect(historicPasswords().placeholders).toBeGreaterThan(0);
    expect(await tryConnect(currentPassword())).toBe('OK');
    // Mật khẩu sai bất kỳ bị từ chối với mã 28P01 (invalid_password) → máy chủ không ở chế độ "trust".
    expect(await tryConnect(`sai-${Date.now().toString(36)}-khong-dung`)).toBe('28P01');
  });

  it('mọi mật khẩu từng lọt vào lịch sử git đều KHÁC mật khẩu hiện tại và KHÔNG còn đăng nhập được CSDL', async () => {
    const { leaked } = historicPasswords();
    const current = currentPassword();
    // (Nếu sau này lịch sử được viết lại thì danh sách rỗng — test vẫn đạt.)
    for (let i = 0; i < leaked.length; i++) {
      const old = leaked[i]!;
      expect(old === current, `giá trị lịch sử #${i + 1} trùng mật khẩu đang dùng`).toBe(false);
      // Quan hệ chứa nhau chỉ có nghĩa với đoạn đủ dài; giá trị ngắn hơn phải là giá trị giả đã biết (xem quy tắc ở trên).
      if (old.length >= MIN_FRAGMENT) {
        expect(current.includes(old) || old.includes(current), `giá trị lịch sử #${i + 1} (dài ${old.length}) là một phần của mật khẩu đang dùng`).toBe(false);
      } else {
        expect(KNOWN_FAKE_SHORT.has(old), `giá trị lịch sử #${i + 1} (dài ${old.length}) ngắn hơn ${MIN_FRAGMENT} ký tự nhưng không thuộc danh sách giá trị giả đã biết`).toBe(true);
      }
      const result = await tryConnect(old);
      expect(result === 'OK', `giá trị lịch sử #${i + 1} vẫn đăng nhập được CSDL`).toBe(false);
      expect(result).toBe('28P01');
    }
  });

  it('chốt chặn rò rỉ MỚI vào lịch sử: số giá trị không phải giữ chỗ trong lịch sử git không vượt số đã biết và đã rà soát', () => {
    const { leaked } = historicPasswords();
    // Chỉ khẳng định bằng số lượng và độ dài — không in giá trị.
    expect(leaked.length, `lịch sử có ${leaked.length} giá trị (độ dài: ${leaked.map((v) => v.length).sort((a, b) => a - b).join(', ')}); đã biết ${KNOWN_HISTORIC_VALUES}`).toBeLessThanOrEqual(KNOWN_HISTORIC_VALUES);
    expect(leaked.filter((v) => v.length < MIN_FRAGMENT).every((v) => KNOWN_FAKE_SHORT.has(v))).toBe(true);
    // Mật khẩu đang dùng đủ dài để một đoạn ngắn hơn ngưỡng không thể là "một phần đáng kể" của nó.
    expect(currentPassword().length).toBeGreaterThanOrEqual(MIN_FRAGMENT * 6);
  });

  it('quy tắc so đoạn: đoạn từ 4 ký tự của mật khẩu đang dùng bị coi là rò rỉ một phần; đoạn 1–3 ký tự không bị so (đối chứng trên giá trị dựng lúc chạy)', () => {
    const current = currentPassword();
    const related = (old: string): boolean => old.length >= MIN_FRAGMENT && (current.includes(old) || old.includes(current));
    // Rò rỉ một phần thật: mọi đoạn dài ≥ 4 cắt từ mật khẩu đang dùng, và chuỗi chứa trọn mật khẩu.
    for (const len of [MIN_FRAGMENT, 8, current.length - 1]) {
      for (const start of [0, 1, current.length - len]) expect(related(current.slice(start, start + len)), `đoạn dài ${len}`).toBe(true);
    }
    expect(related(`tien-to-${current}-hau-to`)).toBe(true);
    // Đoạn 1–3 ký tự (kể cả khi tình cờ nằm trong mật khẩu) không được so — chính là trường hợp giá trị giả 1 ký tự.
    for (const len of [1, 2, 3]) expect(related(current.slice(0, len))).toBe(false);
    // Giá trị dài không liên quan thì không bị bắt nhầm.
    expect(related(`khong-lien-quan-${Date.now().toString(36)}`)).toBe(false);
  });

  it('mật khẩu CSDL đang dùng không nằm trong bất kỳ tệp được theo dõi nào, ở bất kỳ commit nào; đủ mạnh (≥ 24 ký tự)', () => {
    const current = currentPassword();
    expect(current.length).toBeGreaterThanOrEqual(24);
    const revs = git('rev-list', '--all').split('\n').filter(Boolean);
    expect(revs.length).toBeGreaterThan(0);
    // Truyền mẫu qua stdin (-f -) để bí mật không xuất hiện trong tham số dòng lệnh.
    let found = false;
    try {
      execFileSync('git', ['grep', '-q', '-F', '-f', '-', ...revs], { cwd: ROOT, input: `${current}\n`, stdio: ['pipe', 'ignore', 'ignore'] });
      found = true; // mã thoát 0 = có khớp
    } catch (e) {
      // mã thoát 1 = không khớp; mã khác = lỗi thật của git.
      expect((e as { status?: number }).status).toBe(1);
    }
    expect(found, 'mật khẩu CSDL đang dùng xuất hiện trong kho mã').toBe(false);
    // Cây làm việc: cả tệp chưa theo dõi nhưng sẽ vào kho ở lần commit tới (không in tên giá trị, chỉ tên tệp).
    const inWorkingTree = repoTextFiles().filter((f) => (readRepoFile(f) ?? '').includes(current));
    expect(inWorkingTree, 'mật khẩu CSDL đang dùng xuất hiện trong tệp của cây làm việc').toEqual([]);
  });

  it('tệp đang được theo dõi ở HEAD (và tệp chưa theo dõi nhưng sẽ vào kho) không còn chuỗi kết nối nào mang mật khẩu thật (kể cả tài liệu kiến trúc)', () => {
    const offenders: string[] = [];
    for (const f of repoTextFiles()) {
      const content = readRepoFile(f);
      if (content !== null && concretePasswords(content).length > 0) offenders.push(f);
    }
    expect(offenders).toEqual([]);
  });
});

describe('Vận hành', () => {
  it('Dockerfile: image chạy thật dùng user không phải root, không COPY .env, cài bằng npm ci', () => {
    const docker = read(path.join(ROOT, 'Dockerfile'));
    const runtime = docker.slice(docker.indexOf('AS runtime'));
    expect(runtime).toMatch(/^USER node$/m);
    expect(runtime.indexOf('USER node')).toBeLessThan(runtime.indexOf('CMD ['));
    expect(runtime).toMatch(/npm ci --omit=dev/);
    expect(docker).not.toMatch(/COPY\s+\.env|ARG\s+\w*(PASSWORD|SECRET|TOKEN)|ENV\s+\w*(PASSWORD|SECRET|TOKEN)/i);
    expect(docker).not.toMatch(/npm install\b/);
    const ignore = read(path.join(ROOT, '.dockerignore')).split('\n').map((l) => l.trim());
    expect(ignore).toEqual(expect.arrayContaining(['.env', '.env.*', '.git', 'node_modules']));
  });

  it('docker-compose: CSDL không publish cổng; bí mật bắt buộc lấy từ biến môi trường; app mặc định chỉ bind 127.0.0.1', () => {
    const compose = read(path.join(ROOT, 'docker-compose.yml'));
    const dbBlock = compose.slice(compose.indexOf('\n  db:'), compose.indexOf('\n  migrate:'));
    expect(dbBlock).not.toMatch(/^\s+ports:/m);
    expect(dbBlock).toContain('POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?');
    expect(compose).toContain('"${APP_BIND_ADDRESS:-127.0.0.1}:${APP_PORT:-3000}:3000"');
    expect(compose).toContain('COOKIE_SECURE: ${COOKIE_SECURE:-true}');
    expect(compose).toMatch(/NODE_ENV: production/);
    // Không có mật khẩu viết cứng trong chuỗi kết nối.
    const urls = compose.split('\n').filter((l) => /^\s+DATABASE_URL:/.test(l));
    expect(urls).toHaveLength(2);
    for (const line of urls) expect(line.trim()).toMatch(/^DATABASE_URL: postgresql:\/\/\$\{POSTGRES_USER:\?[^}]+\}:\$\{POSTGRES_PASSWORD:\?[^}]+\}@db:5432\/\$\{POSTGRES_DB:\?[^}]+\}$/);
    // Service app không nhận biến SEED_* (mật khẩu seed không nằm trong môi trường tiến trình chạy thật).
    const appBlock = compose.slice(compose.indexOf('\n  app:'), compose.indexOf('\nvolumes:'));
    expect(appBlock).not.toMatch(/SEED_/);
  });
});

// ---------------------------------------------------------------------------------------------
// Kiểm toán lần 2 — cấu hình triển khai theo các quyết định 13.18, 13.19 và phần tăng cường container (INFO-09).
// Lưu ý: đây là kiểm tra TĨNH trên tệp cấu hình. Docker thật chưa được dựng trong môi trường kiểm toán.
describe('Vận hành (lần 2): mặc định an toàn của docker-compose / Dockerfile / .env.example', () => {
  const compose = read(path.join(ROOT, 'docker-compose.yml'));
  const block = (name: string, next: string): string => compose.slice(compose.indexOf(`\n  ${name}:`), compose.indexOf(next));
  const migrate = block('migrate', '\n  app:');
  const appBlock = block('app', '\nvolumes:');
  const envExample = Object.fromEntries(
    read(path.join(ROOT, '.env.example'))
      .split('\n')
      .filter((l) => /^[A-Z_]+=/.test(l))
      .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
  );

  it('13.19: TRUST_PROXY mặc định 1 ở docker-compose và .env.example; mặc định trong mã nguồn vẫn là 0', () => {
    expect(appBlock).toContain('TRUST_PROXY: ${TRUST_PROXY:-1}');
    expect(envExample.TRUST_PROXY).toBe('1');
    const envSrc = read(path.join(ROOT, 'src', 'models', 'env.ts'));
    expect(envSrc).toMatch(/TRUST_PROXY: intFromString\(0, 0, 10\)/);
    // Cổng ứng dụng mặc định chỉ bind loopback → client không thể tự gửi X-Forwarded-For thẳng tới ứng dụng.
    expect(appBlock).toContain('"${APP_BIND_ADDRESS:-127.0.0.1}:${APP_PORT:-3000}:3000"');
    expect(envExample.APP_BIND_ADDRESS).toBe('127.0.0.1');
  });

  it('13.18: service migrate chạy với NODE_ENV=production và SEED_DEMO_ALLOW_PRODUCTION mặc định false; .env.example mặc định false', () => {
    expect(migrate).toMatch(/^\s+NODE_ENV: production$/m);
    expect(migrate).toContain('SEED_DEMO_ALLOW_PRODUCTION: ${SEED_DEMO_ALLOW_PRODUCTION:-false}');
    expect(migrate).toContain('SEED_DEMO_DATA: ${SEED_DEMO_DATA:-false}');
    expect(envExample.SEED_DEMO_ALLOW_PRODUCTION).toBe('false');
    expect(envExample.SEED_DEMO_DATA).toBe('false');
    const envSrc = read(path.join(ROOT, 'src', 'models', 'env.ts'));
    expect(envSrc).toMatch(/SEED_DEMO_ALLOW_PRODUCTION: boolFromString\.default\(false\)/);
    // Seed kiểm tra điều kiện từ chối TRƯỚC mọi thao tác ghi (đầu hàm main).
    const seed = read(path.join(ROOT, 'prisma', 'seed.ts'));
    const main = seed.slice(seed.indexOf('async function main()'));
    const guard = main.indexOf('env.SEED_DEMO_DATA && env.isProduction && !env.SEED_DEMO_ALLOW_PRODUCTION');
    expect(guard).toBeGreaterThan(0);
    expect(guard).toBeLessThan(main.indexOf('await seedAdmin()'));
    expect(main).toMatch(/process\.exitCode = 1/);
    // Lệnh `up` thông thường không chạy seed: CMD của tầng migrate chỉ là migrate deploy.
    const docker = read(path.join(ROOT, 'Dockerfile'));
    const migrateStage = docker.slice(docker.indexOf('AS migrate'), docker.indexOf('AS runtime'));
    expect(migrateStage).toMatch(/^CMD \["npx", "prisma", "migrate", "deploy"\]$/m);
    expect(migrateStage).not.toMatch(/seed|migrate reset|db push/);
  });

  it('INFO-09: service app chạy với hệ tệp gốc chỉ đọc, /tmp là tmpfs, bỏ mọi capability, chặn leo quyền', () => {
    expect(appBlock).toMatch(/^\s{4}read_only: true$/m);
    expect(appBlock).toMatch(/^\s{4}tmpfs:\n\s{6}- \/tmp$/m);
    expect(appBlock).toMatch(/^\s{4}cap_drop:\n\s{6}- ALL$/m);
    expect(appBlock).toMatch(/^\s{4}security_opt:\n\s{6}- no-new-privileges:true$/m);
    expect(migrate).toMatch(/^\s{4}cap_drop:\n\s{6}- ALL$/m);
    expect(migrate).toMatch(/^\s{4}security_opt:\n\s{6}- no-new-privileges:true$/m);
  });

  it('INFO-09: tầng migrate của Dockerfile chạy bằng user không phải root', () => {
    const docker = read(path.join(ROOT, 'Dockerfile'));
    const migrateStage = docker.slice(docker.indexOf('AS migrate'), docker.indexOf('AS runtime'));
    expect(migrateStage).toMatch(/^USER node$/m);
    expect(migrateStage.indexOf('USER node')).toBeLessThan(migrateStage.indexOf('CMD ['));
    expect(docker).not.toMatch(/^USER (root|0)\b/m);
  });

  it('không có cấu hình nới lỏng container: privileged, cap_add, host network/pid, mount docker.sock, hay tắt seccomp/apparmor', () => {
    const active = compose
      .split('\n')
      .filter((l) => !/^\s*#/.test(l))
      .join('\n');
    expect(active).not.toMatch(/privileged:\s*true|cap_add:|network_mode:\s*["']?host|pid:\s*["']?host|docker\.sock|seccomp[:=]unconfined|apparmor[:=]unconfined|userns_mode:\s*["']?host/);
    // Chỉ service app publish cổng; migrate không publish và không tự khởi động lại.
    expect(migrate).not.toMatch(/^\s+ports:/m);
    expect(migrate).toMatch(/restart: "no"/);
    expect((active.match(/^\s+ports:/gm) ?? []).length).toBe(1);
  });

  it('tài liệu vận hành nhắc đúng tên biến mới và cảnh báo liên quan (đối chiếu chéo với cấu hình)', () => {
    const deploy = read(path.join(ROOT, 'docs', 'TRIEN_KHAI.md'));
    const readme = read(path.join(ROOT, 'README.md'));
    for (const name of ['SEED_DEMO_ALLOW_PRODUCTION', 'TRUST_PROXY']) {
      expect(deploy, name).toContain(name);
      expect(`${readme}\n${deploy}`, name).toContain(name);
    }
    // Tài liệu không hướng dẫn lệnh phá dữ liệu trên hệ thống thật như một bước thường quy, và không chứa mật khẩu mẫu dùng được.
    expect(deploy).not.toMatch(/SEED_DEMO_ALLOW_PRODUCTION=true[^\n]*(khuyến nghị|nên đặt)/i);
  });
});


// ---------------------------------------------------------------------------------------------
describe('Vận hành (lần 3): giá trị giữ chỗ trong cấu hình thật (quyết định 28) và câu SQL giữ chỗ (quyết định 26)', () => {
  const compose = read(path.join(ROOT, 'docker-compose.yml'));
  const block = (name: string, next: string): string => compose.slice(compose.indexOf(`\n  ${name}:`), compose.indexOf(next));
  const envExample = read(path.join(ROOT, '.env.example'));
  const envSource = stripComments(read(path.join(ROOT, 'src', 'models', 'env.ts')));

  it('28: chuỗi giữ chỗ mà env.ts kiểm tra chính là giá trị mẫu của POSTGRES_PASSWORD trong .env.example', () => {
    const sample = /^POSTGRES_PASSWORD=(.+)$/m.exec(envExample)?.[1];
    expect(sample).toBe('DOI_MAT_KHAU');
    expect(envSource).toMatch(/NODE_ENV === 'production' && data\.DATABASE_URL\.includes\('DOI_MAT_KHAU'\)/);
    // Thông báo lỗi là chuỗi tĩnh: không nội suy biến nào (nên không thể in chuỗi kết nối).
    const thrown = /DATABASE_URL\.includes\('DOI_MAT_KHAU'\)\) \{\s*throw new Error\(('[^']*')\);/.exec(envSource)?.[1];
    expect(thrown).toBeDefined();
    expect(thrown).not.toContain('${');
  });

  it('28: cả service migrate và app của Compose đều chạy NODE_ENV=production và ghép DATABASE_URL từ POSTGRES_PASSWORD → để nguyên giá trị mẫu thì bị từ chối', () => {
    for (const [name, next] of [['migrate', '\n  app:'], ['app', '\nvolumes:']] as const) {
      const b = block(name, next);
      expect(b, name).toMatch(/^\s+NODE_ENV: production$/m);
      expect(b, name).toMatch(/^\s+DATABASE_URL: postgresql:\/\/\$\{POSTGRES_USER:\?[^}]*\}:\$\{POSTGRES_PASSWORD:\?[^}]*\}@db:5432\/\$\{POSTGRES_DB:\?[^}]*\}$/m);
    }
    // Tài liệu nêu hành vi từ chối và cách xử lý.
    expect(envExample).toMatch(/từ chối khởi động/);
    expect(read(path.join(ROOT, 'docs', 'TRIEN_KHAI.md'))).toMatch(/DOI_MAT_KHAU/);
  });

  it('26: câu SQL giữ chỗ trong auth-service là tagged template; mọi tham số thời gian đều được ép ::timestamp(3), số nguyên ép ::int; không nội suy tên bảng/cột', () => {
    const src = stripComments(read(path.join(ROOT, 'src', 'auth', 'auth-service.ts')));
    const m = /\$queryRaw<[^`]*>`([^`]*)`/.exec(src);
    expect(m).not.toBeNull();
    const sql = m![1]!;
    const params = [...sql.matchAll(/\$\{([^}]+)\}(::[a-z]+(?:\(\d+\))?)?/g)].map((x) => ({ name: x[1]!.trim(), cast: x[2] ?? '' }));
    expect(params.length).toBeGreaterThanOrEqual(8);
    for (const p of params) {
      if (['now', 'stale', 'until'].includes(p.name)) expect(p.cast, p.name).toBe('::timestamp(3)');
      else if (p.name === 'max') expect(p.cast, p.name).toBe('::int');
      else expect(p.name).toBe('userId');
    }
    // Tham số chỉ xuất hiện ở vị trí GIÁ TRỊ (sau toán tử so sánh hoặc dấu =), không ở vị trí định danh.
    for (const x of sql.matchAll(/(\S+)\s+\$\{/g)) expect(['=', '<', '<=', '>=', '>']).toContain(x[1]);
    expect(sql).not.toMatch(/now\(\)|CURRENT_TIMESTAMP|AT TIME ZONE/i);
  });
});
