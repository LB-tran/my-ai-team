/**
 * RÀ SOÁT TĨNH TỰ ĐỘNG (hồi quy cho PHẦN B của kiểm toán): quét mã nguồn tìm mẫu nguy hiểm.
 * Chỉ ĐỌC tệp và gọi `git` ở chế độ chỉ đọc.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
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

  it('tệp đang được theo dõi không chứa khóa/bí mật dạng phổ biến hay chuỗi kết nối có mật khẩu thật', () => {
    const tracked = git('ls-files').split('\n').filter((f) => f && !f.endsWith('package-lock.json') && !/\.(png|jpg|jpeg|gif|ico|woff2?|xlsx)$/.test(f));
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
      let content: string;
      try {
        content = read(path.join(ROOT, f));
      } catch {
        continue;
      }
      for (const [label, re] of patterns) if (re.test(content)) found.push(`${f}: ${label}`);
      // Chuỗi kết nối PostgreSQL có mật khẩu: chỉ chấp nhận giá trị giữ chỗ / biến môi trường / ví dụ rõ ràng.
      for (const m of content.matchAll(/postgres(?:ql)?:\/\/([^:@\s/'"`]+):([^@\s'"`]+)@/g)) {
        const password = m[2]!;
        if (!/^(DOI_MAT_KHAU|\$\{[^}]+\}.*|<[^>]+>|\*+|\.\.\.|mat-khau[-a-z]*|password|secret|pw|xxx+|MAT_KHAU.*|\[.*\])$/i.test(password)) found.push(`${f}: chuỗi kết nối có mật khẩu "${password.slice(0, 3)}…"`);
      }
    }
    expect(found).toEqual([]);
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
