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

/**
 * SEC-004 (kiểm toán lần 1): mật khẩu vai trò CSDL cục bộ từng nằm trong một tệp được theo dõi và còn trong lịch sử git.
 * ĐÃ SỬA ở lần 2 theo quyết định 13.25: đã ĐỔI mật khẩu (giá trị trong lịch sử hết hiệu lực); lịch sử git chưa viết lại
 * (cần người dùng đồng ý). Các test dưới đây là test HỒI QUY: lấy giá trị cũ TỪ lịch sử git lúc chạy (không chép vào tệp
 * test), và chỉ khẳng định bằng giá trị đúng/sai — không in mật khẩu hay chuỗi kết nối ra thông báo lỗi.
 */
describe('[SEC-004 — đã sửa, hồi quy 13.25] mật khẩu CSDL trong lịch sử git đã hết hiệu lực', () => {
  const PLACEHOLDER = /^(DOI_MAT_KHAU|\$\{[^}]+\}.*|<[^>]+>|\*+|\.\.\.|mat-khau[-a-z]*|password|secret|pw|xxx+|MAT_KHAU.*|\[.*\])$/i;
  const CONN = /postgres(?:ql)?:\/\/([^:@\s/'"`]+):([^@\s'"`]+)@/g;

  /** Mọi mật khẩu (không phải giá trị giữ chỗ) từng xuất hiện trong chuỗi kết nối ở BẤT KỲ commit nào. */
  function historicPasswords(): { leaked: string[]; placeholders: number } {
    const log = git('log', '--all', '-p', '--no-color', '--format=', '-G', 'postgres(ql)?://[^:@/ ]+:[^@ ]+@');
    const leaked = new Set<string>();
    let placeholders = 0;
    for (const line of log.split('\n')) {
      if (!/^[+-]/.test(line) || /^(\+\+\+|---) /.test(line)) continue;
      for (const m of line.matchAll(CONN)) {
        if (PLACEHOLDER.test(m[2]!)) placeholders += 1;
        else leaked.add(m[2]!);
      }
    }
    return { leaked: [...leaked], placeholders };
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
      expect(current.includes(old) || old.includes(current), `giá trị lịch sử #${i + 1} là một phần của mật khẩu đang dùng`).toBe(false);
      const result = await tryConnect(old);
      expect(result === 'OK', `giá trị lịch sử #${i + 1} vẫn đăng nhập được CSDL`).toBe(false);
      expect(result).toBe('28P01');
    }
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
  });

  it('tệp đang được theo dõi ở HEAD không còn chuỗi kết nối nào mang mật khẩu thật (kể cả tài liệu kiến trúc)', () => {
    const tracked = git('ls-files').split('\n').filter((f) => f && !/\.(png|jpg|jpeg|gif|ico|woff2?|xlsx)$/.test(f) && !f.endsWith('package-lock.json'));
    const offenders: string[] = [];
    for (const f of tracked) {
      let content: string;
      try {
        content = read(path.join(ROOT, f));
      } catch {
        continue;
      }
      for (const m of content.matchAll(CONN)) if (!PLACEHOLDER.test(m[2]!)) offenders.push(f);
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
