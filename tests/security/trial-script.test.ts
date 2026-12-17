/**
 * ĐỢT KIỂM TOÁN LẦN 8 — `scripts/thu-nghiem-docker.sh` (ARCHITECTURE.md mục 14, quyết định 38).
 *
 * Hai lớp kiểm:
 *  1. RÀ TĨNH trên chính tệp script trong kho (chỉ ĐỌC và `bash -n`; không bao giờ chạy script trong kho, để không tạo
 *     hay đụng tệp `.env` thật).
 *  2. CHẠY THẬT trong một thư mục tạm NGOÀI kho: script và `mocks/units.json` được sao sang đó; `PATH` của tiến trình
 *     con chỉ gồm một thư mục chứa lệnh `docker`/`curl` GIẢ (ghi lại tham số, không làm gì) và liên kết tới đúng các
 *     công cụ nền mà script cần. Lệnh `docker` thật (nếu máy có) KHÔNG nằm trong `PATH` đó nên không thể bị gọi.
 *
 * Mật khẩu xuất hiện trong test là giá trị ngẫu nhiên do script sinh trong thư mục tạm — không có bí mật nào viết trong tệp này.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { validatePasswordPolicy } from '@/auth/password';
import { PROJECT_ROOT } from '../setup/test-env';

const SCRIPT_REL = path.join('scripts', 'thu-nghiem-docker.sh');
const SCRIPT = path.join(PROJECT_ROOT, SCRIPT_REL);
const source = fs.readFileSync(SCRIPT, 'utf8');
const lines = source.split('\n');
/** Dòng mã (bỏ dòng trống và dòng chú thích thuần). */
const codeLines = lines.map((text, i) => ({ n: i + 1, text })).filter((l) => l.text.trim() !== '' && !l.text.trim().startsWith('#'));
/** Dòng chỉ in thông báo cho người dùng (say/die) — nội dung trong đó là lời hướng dẫn, không phải lệnh được chạy. */
const isMessage = (text: string): boolean => /^\s*(say|die)\s/.test(text);

/** Tìm một công cụ trong PATH của tiến trình test (đường dẫn tuyệt đối). */
function which(tool: string): string {
  for (const dir of (process.env.PATH ?? '').split(path.delimiter).filter(Boolean)) {
    const full = path.join(dir, tool);
    try {
      fs.accessSync(full, fs.constants.X_OK);
      if (fs.statSync(full).isFile()) return full;
    } catch {
      // thử thư mục kế tiếp
    }
  }
  throw new Error(`[tests] Không tìm thấy công cụ "${tool}" trong PATH (cần để chạy thử script).`);
}

const BASH = which('bash');
/** Công cụ nền script dùng (không có docker, không có curl — hai lệnh đó luôn là bản giả). */
const BASE_TOOLS = ['dirname', 'head', 'od', 'tr', 'grep', 'sed', 'cut', 'tail', 'cat', 'chmod', 'sleep'];

type RunResult = { status: number | null; stdout: string; stderr: string; output: string; calls: string[]; ms: number };

class Sandbox {
  readonly root: string;
  readonly repo: string;
  readonly bin: string;
  readonly envFile: string;
  private readonly shimLog: string;

  constructor(opts: { curl?: boolean; noopChmod?: boolean; docker?: boolean } = {}) {
    this.root = fs.mkdtempSync(path.join(os.tmpdir(), 'bnc-thu-nghiem-'));
    this.repo = path.join(this.root, 'repo');
    this.bin = path.join(this.root, 'bin');
    this.envFile = path.join(this.repo, '.env');
    this.shimLog = path.join(this.root, 'shim.log');
    // Chốt an toàn: thư mục chạy thử nằm NGOÀI kho mã.
    if (this.root.startsWith(PROJECT_ROOT) || this.envFile === path.join(PROJECT_ROOT, '.env')) throw new Error('[tests] Thư mục chạy thử không được nằm trong kho mã.');
    fs.mkdirSync(path.join(this.repo, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(this.repo, 'mocks'), { recursive: true });
    fs.mkdirSync(this.bin);
    fs.copyFileSync(SCRIPT, path.join(this.repo, SCRIPT_REL));
    fs.copyFileSync(path.join(PROJECT_ROOT, 'mocks', 'units.json'), path.join(this.repo, 'mocks', 'units.json'));
    for (const tool of BASE_TOOLS) {
      if (tool === 'chmod' && opts.noopChmod) this.writeTool('chmod', 'exit 0');
      else fs.symlinkSync(which(tool), path.join(this.bin, tool));
    }
    if (opts.docker !== false) {
      this.writeTool(
        'docker',
        [
          'printf \'%s\\n\' "docker $*" >> "$SHIM_LOG"',
          'case "$1 ${2:-}" in',
          '  "compose version") exit 0 ;;',
          '  "info ") exit "${SHIM_INFO_RC:-0}" ;;',
          '  "volume inspect") exit "${SHIM_VOLUME_RC:-1}" ;;',
          '  "compose up") exit "${SHIM_UP_RC:-0}" ;;',
          '  "compose ps") echo id-gia; exit 0 ;;',
          '  "inspect --format") echo "${SHIM_HEALTH:-healthy}"; exit 0 ;;',
          '  "compose run") exit "${SHIM_SEED_RC:-0}" ;;',
          'esac',
          'exit 0',
        ].join('\n'),
      );
    }
    if (opts.curl !== false) this.writeTool('curl', 'printf \'%s\\n\' "curl $*" >> "$SHIM_LOG"\nexit "${SHIM_CURL_RC:-0}"');
  }

  private writeTool(name: string, body: string): void {
    fs.writeFileSync(path.join(this.bin, name), `#!${BASH}\n${body}\n`, { mode: 0o755 });
  }

  get script(): string {
    return path.join(this.repo, SCRIPT_REL);
  }

  /** Chạy script (stdout/stderr là ống, KHÔNG phải terminal). Môi trường tối thiểu: PATH chỉ có thư mục công cụ giả. */
  run(vars: Record<string, string> = {}, opts: { umask?: string } = {}): RunResult {
    fs.writeFileSync(this.shimLog, '');
    const started = Date.now();
    const args = opts.umask ? ['-c', `umask ${opts.umask}; exec "$0" "$1"`, BASH, this.script] : [this.script];
    const r = spawnSync(BASH, args, { cwd: this.root, encoding: 'utf8', timeout: 60_000, env: { PATH: this.bin, HOME: this.root, SHIM_LOG: this.shimLog, ...vars } });
    const calls = fs.readFileSync(this.shimLog, 'utf8').split('\n').filter(Boolean);
    return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', output: `${r.stdout ?? ''}\n${r.stderr ?? ''}`, calls, ms: Date.now() - started };
  }

  /**
   * Nạp script bằng `source` rồi chạy một đoạn bash — để gọi riêng các hàm sinh ngẫu nhiên/mật khẩu.
   * `$0` được đặt khác đường dẫn script nên chốt `BASH_SOURCE[0] == $0` ở cuối script KHÔNG chạy main.
   */
  runSnippet(snippet: string): RunResult {
    fs.writeFileSync(this.shimLog, '');
    const started = Date.now();
    const r = spawnSync(BASH, ['-c', `source "$1"\n${snippet}`, 'tests-goi-ham', this.script], { cwd: this.root, encoding: 'utf8', timeout: 120_000, env: { PATH: this.bin, HOME: this.root, SHIM_LOG: this.shimLog } });
    return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', output: `${r.stdout ?? ''}\n${r.stderr ?? ''}`, calls: [], ms: Date.now() - started };
  }

  hasEnv(): boolean {
    return fs.existsSync(this.envFile);
  }
  envText(): string {
    return fs.readFileSync(this.envFile, 'utf8');
  }
  env(): Record<string, string> {
    return dotenv.parse(this.envText());
  }
  envMode(): number {
    return fs.statSync(this.envFile).mode & 0o777;
  }
  secrets(): string[] {
    const e = this.env();
    return [e.POSTGRES_PASSWORD, e.SEED_ADMIN_PASSWORD, e.SEED_DEMO_PASSWORD].filter((v): v is string => typeof v === 'string' && v !== '');
  }
  dispose(): void {
    fs.rmSync(this.root, { recursive: true, force: true });
  }
}

const sandboxes: Sandbox[] = [];
function sandbox(opts: ConstructorParameters<typeof Sandbox>[0] = {}): Sandbox {
  const s = new Sandbox(opts);
  sandboxes.push(s);
  return s;
}

/** Tên đăng nhập của mọi tài khoản do seed tạo ở bản thử: quản trị, hai tài khoản Ban, mỗi đơn vị một tài khoản. */
const USERNAMES = ['quantri', 'chuyenvien', 'lanhdao', ...(JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'mocks', 'units.json'), 'utf8')) as Array<{ code: string }>).map((u) => u.code.toLowerCase())];
const SPECIALS = '%&*+-?@_';
const SEED_PASSWORD_RE = /^[A-HJ-NP-Za-km-z2-9%&*+\-?@_]{16}$/;

function expectPolicyOk(password: string): void {
  for (const username of USERNAMES) expect(validatePasswordPolicy(password, { username }), `mật khẩu sinh ra vi phạm chính sách với tên "${username}"`).toEqual([]);
  expect(SEED_PASSWORD_RE.test(password)).toBe(true);
  expect(SPECIALS.includes(password[0]!)).toBe(false);
}

/** Trạng thái tệp .env THẬT của kho (chỉ kích thước và thời điểm sửa — không đọc nội dung) để chứng minh test không đụng tới. */
const realEnvStat = (): string => {
  try {
    const st = fs.statSync(path.join(PROJECT_ROOT, '.env'));
    return `${st.size}:${st.mtimeMs}:${st.mode}`;
  } catch {
    return 'không có';
  }
};
let realEnvBefore = '';
beforeAll(() => {
  realEnvBefore = realEnvStat();
});
afterAll(() => {
  for (const s of sandboxes) s.dispose();
  expect(realEnvStat()).toBe(realEnvBefore);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const EXPECTED_CALLS_FRESH = ['docker compose version', 'docker info', 'docker volume inspect bnc_db_data', 'docker compose up -d --build', 'curl -fs -o /dev/null --max-time 5 http://127.0.0.1:3000/api/healthz', 'docker compose run --rm migrate npm run db:seed'];

// =============================================================================================
describe('38 — rà tĩnh scripts/thu-nghiem-docker.sh', () => {
  it('cú pháp bash hợp lệ (bash -n) và bật set -euo pipefail trước mọi lệnh', () => {
    const r = spawnSync(BASH, ['-n', SCRIPT], { encoding: 'utf8' });
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(lines[0]).toBe('#!/usr/bin/env bash');
    // Dòng mã đầu tiên (sau shebang và phần chú thích đầu tệp) là lệnh bật các chế độ an toàn.
    expect(codeLines[0]?.text).toBe('set -euo pipefail');
    // Không nơi nào tắt lại các chế độ an toàn.
    expect(codeLines.filter((l) => /\bset\s+\+[euo]|set\s+\+o\s+(errexit|nounset|pipefail)/.test(l.text))).toEqual([]);
  });

  it('không bật chế độ gỡ lỗi của shell, không eval, không nạp (source) tệp .env, không tải rồi chạy mã từ mạng', () => {
    const banned: Array<[string, RegExp]> = [
      ['set -x / xtrace / verbose', /\bset\s+-[a-zA-Z]*[xv]|\bset\s+-o\s+(xtrace|verbose)|\bbash\s+-x\b|PS4=/],
      ['eval', /(^|[\s;&|(])eval\s/],
      ['source / . tệp', /(^|[\s;&|(])(source|\.)\s+["$./~A-Za-z]/],
      ['ống vào trình thông dịch', /\|\s*(ba|z|da|k)?sh\b|\|\s*(python3?|node|perl)\b/],
      ['tải từ mạng', /\b(wget|nc|ncat|telnet|ssh|scp|git clone|npm (i|install)|npx|pip3? install)\b/],
      ['chạy lệnh qua bash -c / sh -c', /\b(ba)?sh\s+-c\b/],
    ];
    for (const [label, re] of banned) expect(codeLines.filter((l) => re.test(l.text)).map((l) => `${l.n}: ${l.text.trim()}`), label).toEqual([]);
    // curl chỉ được dùng để hỏi /api/healthz trên loopback, không ghi ra tệp, không nối ống.
    const curls = codeLines.filter((l) => /\bcurl\b/.test(l.text) && !isMessage(l.text) && !/command -v curl/.test(l.text));
    expect(curls.map((l) => l.text.trim())).toEqual(['if curl -fs -o /dev/null --max-time 5 "$url"; then']);
    expect(source).toContain('local url="http://127.0.0.1:${CONG}/api/healthz"');
  });

  it('lệnh docker được CHẠY chỉ gồm danh sách đã biết; không lệnh nào xóa volume/dữ liệu hay dừng dịch vụ', () => {
    const invoked = codeLines
      .filter((l) => /\bdocker\b/.test(l.text) && !isMessage(l.text))
      .map((l) => (/command -v docker\b/.test(l.text) ? 'docker (command -v)' : (/docker[^|;)]*/.exec(l.text)?.[0] ?? '')))
      .map((c) => c.replace(/\s*(>\/dev\/null|2>\/dev\/null|2>&1).*$/, '').trim());
    expect([...new Set(invoked)].sort()).toEqual(
      [
        'docker (command -v)',
        'docker compose ps -q app',
        'docker compose run --rm migrate npm run db:seed',
        'docker compose up -d --build',
        'docker compose version',
        'docker info',
        'docker inspect --format \'{{.State.Health.Status}}\' "$cid"',
        'docker volume inspect "$PG_VOLUME"',
      ].sort(),
    );
    // "down -v" và các lệnh phá hủy khác chỉ xuất hiện trong LỜI HƯỚNG DẪN in ra cho người dùng, không bao giờ được chạy.
    const destructive = /down\b|--volumes|\bvolume\s+(rm|prune)|\bprune\b|\brm\s+-[a-zA-Z]*[rf]|\brmdir\b|\bmkfs|\bdd\s+if=|\bshred\b|\btruncate\b/;
    expect(codeLines.filter((l) => destructive.test(l.text) && !isMessage(l.text)).map((l) => `${l.n}: ${l.text.trim()}`)).toEqual([]);
    expect(codeLines.filter((l) => /down -v/.test(l.text)).every((l) => isMessage(l.text))).toBe(true);
  });

  it('không tự đổi chế độ hiển thị cổng, không publish cổng ra ngoài loopback, không dùng sudo', () => {
    expect(codeLines.filter((l) => /\bgh\s|visibility|--publish|\s-p\s+\d|0\.0\.0\.0|\[::\]/.test(l.text) && !isMessage(l.text))).toEqual([]);
    expect(codeLines.filter((l) => /\bsudo\b/.test(l.text) && !isMessage(l.text))).toEqual([]);
    expect(source).toMatch(/^APP_BIND_ADDRESS=127\.0\.0\.1$/m);
    expect(codeLines.filter((l) => /APP_BIND_ADDRESS/.test(l.text)).map((l) => l.text)).toEqual(['APP_BIND_ADDRESS=127.0.0.1']);
  });

  it('không có bí mật viết cứng: mật khẩu chỉ lấy từ bộ sinh ngẫu nhiên; không chuỗi kết nối CSDL; nguồn ngẫu nhiên là /dev/urandom', () => {
    expect(source).not.toMatch(/postgres(ql)?:\/\//i);
    expect(source).not.toContain('DATABASE_URL');
    const assigns = codeLines.filter((l) => /^\s*(ADMIN_PW|DEMO_PW|PW_CSDL|MAT_KHAU_SINH)\+?=/.test(l.text)).map((l) => l.text.trim());
    expect(assigns.sort()).toEqual(['ADMIN_PW=""', 'ADMIN_PW="$MAT_KHAU_SINH"', 'DEMO_PW=""', 'DEMO_PW="$MAT_KHAU_SINH"', 'MAT_KHAU_SINH=""', 'MAT_KHAU_SINH=""', 'MAT_KHAU_SINH+="$tmp"', 'PW_CSDL=""', 'PW_CSDL="${raw:0:40}"'].sort());
    expect(source.match(/^(POSTGRES_PASSWORD|SEED_ADMIN_PASSWORD|SEED_DEMO_PASSWORD)=.*$/gm)).toEqual(['POSTGRES_PASSWORD=${PW_CSDL}', 'SEED_ADMIN_PASSWORD=${ADMIN_PW}', 'SEED_DEMO_PASSWORD=${DEMO_PW}']);
    // Chỉ một nguồn ngẫu nhiên; không dùng $RANDOM, date, tiến trình, hay bộ sinh giả ngẫu nhiên khác.
    expect(codeLines.filter((l) => /\/dev\/urandom/.test(l.text) && !isMessage(l.text))).toHaveLength(2);
    expect(codeLines.filter((l) => /\$\{?RANDOM|\$\{?SRANDOM|\bshuf\b|\bdate\s|\$\$|\/dev\/random\b|\bopenssl\b|\buuidgen\b|\bmktemp\b/.test(l.text))).toEqual([]);
    // Biến mật khẩu không được export và không bao giờ là tham số dòng lệnh của một chương trình ngoài.
    expect(codeLines.filter((l) => /\bexport\b/.test(l.text)).map((l) => l.text.trim())).toEqual(['export LC_ALL=C']);
  });

  it('tạo .env: umask 077 và noclobber trong cùng subshell với lệnh ghi (không có khe hở quyền, không ghi đè), rồi chmod 600', () => {
    const at = lines.findIndex((l) => l.includes('cat > "$ENV_FILE" <<EOF'));
    expect(at).toBeGreaterThan(0);
    expect(lines[at]!.trim()).toBe('( umask 077; set -C; cat > "$ENV_FILE" <<EOF');
    // Chỉ MỘT nơi ghi vào tệp .env; không nơi nào ghi nối (>>) hay ghi đè cưỡng bức (>|), không sed -i, không mv/cp/tee.
    expect(codeLines.filter((l) => />\|?\s*"?\$\{?ENV_FILE|>>\s*"?\$\{?ENV_FILE/.test(l.text))).toHaveLength(1);
    expect(codeLines.filter((l) => /(^|[\s;&|(])(tee|mv|cp|install|ln|sed\s+-i|truncate)\s/.test(l.text) && !isMessage(l.text))).toEqual([]);
    expect(codeLines.filter((l) => /chmod/.test(l.text)).map((l) => l.text.trim())).toEqual(['chmod 600 "$ENV_FILE"']);
    // Nhánh "đã có .env" trả về TRƯỚC khi tới đoạn ghi.
    const exists = lines.findIndex((l) => l.includes('if [[ -e "$ENV_FILE" ]]; then'));
    expect(exists).toBeGreaterThan(0);
    expect(exists).toBeLessThan(at);
    expect(lines.slice(exists, at).some((l) => l.trim() === 'return 0')).toBe(true);
  });

  it('mật khẩu chỉ được in trong nhánh "vừa sinh .env VÀ stdout là terminal"; mật khẩu CSDL không bao giờ được in', () => {
    const printing = lines.map((text, i) => ({ i, text })).filter((l) => /\$\{?(ADMIN_PW|DEMO_PW|MAT_KHAU_SINH|PW_CSDL)\b/.test(l.text) && /^\s*(say|die|printf|echo)\b/.test(l.text));
    expect(printing.map((l) => l.text.trim())).toEqual(['say "Mật khẩu quản trị (CHỈ HIỆN MỘT LẦN, hãy ghi lại ngay): ${ADMIN_PW}"', 'say "Mật khẩu tài khoản mẫu (dùng chung): ${DEMO_PW}"']);
    for (const l of printing) {
      const guard = lines.slice(0, l.i).reverse().find((t) => /^\s*(if|else|elif|fi)\b/.test(t));
      expect(guard?.trim()).toBe('if (( NEW_ENV )) && [[ -t 1 ]]; then');
    }
    expect(lines.filter((l) => /PW_CSDL/.test(l) && /^\s*(say|die|printf|echo)\b/.test(l))).toEqual([]);
  });
});

// =============================================================================================
describe('38 — chạy thật với docker giả: chế độ localhost (ngoài Codespaces)', () => {
  let s: Sandbox;
  let first: RunResult;
  beforeAll(() => {
    s = sandbox();
    first = s.run();
  });

  it('thoát mã 0, chạy đúng trình tự: kiểm tra docker → tạo .env → up --build → chờ healthz → seed', () => {
    expect(first.stderr).toBe('');
    expect(first.status).toBe(0);
    expect(first.calls).toEqual(EXPECTED_CALLS_FRESH);
    expect(first.stdout).toContain('=== BẢN THỬ ĐÃ SẴN SÀNG ===');
    expect(first.stdout).toContain('Địa chỉ truy cập: http://localhost:3000');
  });

  it('.env có quyền 600 và đúng cấu hình localhost: một origin, TRUST_PROXY=0, COOKIE_SECURE=false, cổng trên loopback', () => {
    expect(s.envMode()).toBe(0o600);
    const e = s.env();
    expect(e).toMatchObject({
      NODE_ENV: 'production',
      PORT: '3000',
      APP_ORIGIN: 'http://localhost:3000',
      TRUST_PROXY: '0',
      COOKIE_SECURE: 'false',
      POSTGRES_DB: 'bnc',
      POSTGRES_USER: 'bnc',
      APP_BIND_ADDRESS: '127.0.0.1',
      APP_PORT: '3000',
      SEED_ADMIN_USERNAME: 'quantri',
      SEED_DEMO_DATA: 'true',
      SEED_DEMO_ALLOW_PRODUCTION: 'true',
      LOGIN_MAX_FAILURES: '5',
      LOGIN_LOCK_MINUTES: '15',
      SESSION_IDLE_MINUTES: '30',
      SESSION_ABSOLUTE_HOURS: '8',
      LOG_LEVEL: 'info',
    });
    // Không có khóa lạ, không có chuỗi kết nối.
    expect(Object.keys(e).sort()).toEqual(
      ['APP_BIND_ADDRESS', 'APP_ORIGIN', 'APP_PORT', 'COOKIE_SECURE', 'LOGIN_LOCK_MINUTES', 'LOGIN_MAX_FAILURES', 'LOG_LEVEL', 'NODE_ENV', 'PORT', 'POSTGRES_DB', 'POSTGRES_PASSWORD', 'POSTGRES_USER', 'SEED_ADMIN_PASSWORD', 'SEED_ADMIN_USERNAME', 'SEED_DEMO_ALLOW_PRODUCTION', 'SEED_DEMO_DATA', 'SEED_DEMO_PASSWORD', 'SESSION_ABSOLUTE_HOURS', 'SESSION_IDLE_MINUTES', 'TRUST_PROXY'].sort(),
    );
    expect(s.envText()).not.toMatch(/postgres(ql)?:\/\//);
    // Chú thích cảnh báo "chỉ dùng cho bản thử" có trong tệp.
    expect(s.envText()).toMatch(/CHỈ DÙNG CHO BẢN THỬ/);
    expect(s.envText()).toMatch(/Không dùng lại tệp này cho hệ thống thật/);
  });

  it('mật khẩu sinh ra đạt chính sách của ứng dụng (với MỌI tên đăng nhập của bản thử); mật khẩu CSDL chỉ gồm chữ và số', () => {
    const e = s.env();
    expectPolicyOk(e.SEED_ADMIN_PASSWORD!);
    expectPolicyOk(e.SEED_DEMO_PASSWORD!);
    expect(e.POSTGRES_PASSWORD).toMatch(/^[A-Za-z0-9]{40}$/);
    expect(new Set(s.secrets()).size).toBe(3);
    // Giá trị trong .env không cần dấu nháy: mỗi dòng bí mật đúng dạng KHÓA=giá trị, không khoảng trắng, không # $ ' " \.
    for (const k of ['POSTGRES_PASSWORD', 'SEED_ADMIN_PASSWORD', 'SEED_DEMO_PASSWORD']) expect(s.envText()).toMatch(new RegExp(`^${k}=[A-Za-z0-9%&*+?@_-]+$`, 'm'));
  });

  it('không in bí mật hay chuỗi kết nối khi stdout không phải terminal; không truyền bí mật cho docker/curl qua tham số', () => {
    for (const secret of s.secrets()) {
      expect(first.output.includes(secret)).toBe(false);
      expect(first.calls.join('\n').includes(secret)).toBe(false);
    }
    expect(first.output).not.toMatch(/postgres(ql)?:\/\//);
    expect(first.output).toContain('Mật khẩu: xem trong .env');
    expect(first.output).not.toContain('CHỈ HIỆN MỘT LẦN');
  });

  it('cấu hình do script sinh được chính bộ kiểm tra của ứng dụng (src/models/env.ts) chấp nhận ở chế độ production', async () => {
    const e = s.env();
    for (const k of ['NODE_ENV', 'PORT', 'APP_ORIGIN', 'TRUST_PROXY', 'COOKIE_SECURE', 'SESSION_IDLE_MINUTES', 'SESSION_ABSOLUTE_HOURS', 'LOGIN_MAX_FAILURES', 'LOGIN_LOCK_MINUTES', 'LOG_LEVEL', 'SEED_ADMIN_USERNAME', 'SEED_ADMIN_PASSWORD', 'SEED_DEMO_DATA', 'SEED_DEMO_PASSWORD', 'SEED_DEMO_ALLOW_PRODUCTION']) vi.stubEnv(k, e[k]!);
    // Compose ghép DATABASE_URL từ POSTGRES_* (docker-compose.yml); mật khẩu chỉ gồm chữ và số nên không cần mã hóa.
    vi.stubEnv('DATABASE_URL', ['postgresql://', e.POSTGRES_USER, ':', e.POSTGRES_PASSWORD, '@db:5432/', e.POSTGRES_DB].join(''));
    vi.resetModules();
    const { env } = await import('@/models/env');
    expect(env.isProduction).toBe(true);
    expect(env.APP_ORIGINS).toEqual(['http://localhost:3000']);
    expect(env.TRUST_PROXY).toBe(0);
    expect(env.COOKIE_SECURE).toBe(false);
    expect(env.SEED_DEMO_DATA).toBe(true);
    expect(env.SEED_DEMO_ALLOW_PRODUCTION).toBe(true);
    expect(new URL(env.DATABASE_URL).password).toBe(e.POSTGRES_PASSWORD);
  });

  it('chạy lại: .env giữ nguyên từng byte và nguyên quyền; không in bí mật; không kiểm tra/xóa volume; vẫn thoát 0', () => {
    const before = { text: s.envText(), mode: s.envMode(), mtime: fs.statSync(s.envFile).mtimeMs };
    const again = s.run();
    expect(again.status).toBe(0);
    expect(again.stdout).toContain('Đã có .env: giữ nguyên, không ghi đè.');
    expect({ text: s.envText(), mode: s.envMode(), mtime: fs.statSync(s.envFile).mtimeMs }).toEqual(before);
    for (const secret of s.secrets()) expect(again.output.includes(secret)).toBe(false);
    expect(again.calls).toEqual(EXPECTED_CALLS_FRESH.filter((c) => !c.startsWith('docker volume')));
    expect(again.output).not.toContain('CẢNH BÁO');
    // Lần thứ ba, lần này trong "Codespaces": .env cũ vẫn nguyên, chỉ có cảnh báo kèm dòng mẫu; script không tự sửa.
    const third = s.run({ CODESPACE_NAME: 'ten-gia-abc123', GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'app.github.dev' });
    expect(third.status).toBe(0);
    expect(s.envText()).toBe(before.text);
    expect(third.stdout).toContain('CẢNH BÁO: APP_ORIGIN trong .env không khớp địa chỉ hiện tại.');
    expect(third.stdout).toContain('    APP_ORIGIN=https://ten-gia-abc123-3000.app.github.dev,https://localhost:3000,http://localhost:3000');
    for (const secret of s.secrets()) expect(third.output.includes(secret)).toBe(false);
  });
});

// =============================================================================================
describe('38 + 43 — chạy thật với docker giả: chế độ Codespaces (giả lập bằng biến môi trường)', () => {
  const NAME = 'ten-codespace-gia-x7k2';
  const DOMAIN = 'app.github.dev';
  let s: Sandbox;
  let r: RunResult;
  beforeAll(() => {
    s = sandbox();
    r = s.run({ CODESPACE_NAME: NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: DOMAIN });
  });

  it('thoát 0; APP_ORIGIN là ba origin đúng thứ tự (địa chỉ chuyển tiếp đứng đầu); TRUST_PROXY=1; COOKIE_SECURE=true; cổng vẫn trên loopback', () => {
    expect(r.status).toBe(0);
    expect(s.envMode()).toBe(0o600);
    const e = s.env();
    expect(e.APP_ORIGIN).toBe(`https://${NAME}-3000.${DOMAIN},https://localhost:3000,http://localhost:3000`);
    expect(e.TRUST_PROXY).toBe('1');
    expect(e.COOKIE_SECURE).toBe('true');
    expect(e.APP_BIND_ADDRESS).toBe('127.0.0.1');
    expect(e.APP_PORT).toBe('3000');
    expect(r.stdout).toContain(`Địa chỉ truy cập: https://${NAME}-3000.${DOMAIN}`);
    expect(s.envText()).toMatch(/Triển khai thật chỉ dùng đúng MỘT origin/);
    for (const secret of s.secrets()) expect(r.output.includes(secret)).toBe(false);
    expectPolicyOk(e.SEED_ADMIN_PASSWORD!);
    expectPolicyOk(e.SEED_DEMO_PASSWORD!);
  });

  it('danh sách origin do script ghi được src/models/env.ts chấp nhận và nạp thành đúng ba phần tử', async () => {
    vi.stubEnv('APP_ORIGIN', s.env().APP_ORIGIN!);
    vi.resetModules();
    const { env } = await import('@/models/env');
    expect(env.APP_ORIGINS).toEqual([`https://${NAME}-3000.${DOMAIN}`, 'https://localhost:3000', 'http://localhost:3000']);
    expect(env.APP_ORIGIN).toBe(`https://${NAME}-3000.${DOMAIN}`);
  });

  it('cổng khác (APP_PORT=8080): cả ba origin và địa chỉ healthz dùng đúng cổng đó', () => {
    const p = sandbox();
    const out = p.run({ CODESPACE_NAME: NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: DOMAIN, APP_PORT: '8080' });
    expect(out.status).toBe(0);
    expect(p.env().APP_ORIGIN).toBe(`https://${NAME}-8080.${DOMAIN},https://localhost:8080,http://localhost:8080`);
    expect(p.env().APP_PORT).toBe('8080');
    expect(p.env().PORT).toBe('3000');
    expect(out.calls).toContain('curl -fs -o /dev/null --max-time 5 http://127.0.0.1:8080/api/healthz');
  });

  it('chỉ có MỘT trong hai biến của Codespaces → coi như ngoài Codespaces (một origin localhost)', () => {
    for (const vars of [{ CODESPACE_NAME: NAME }, { GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: DOMAIN }, { CODESPACE_NAME: '', GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: DOMAIN }] as Array<Record<string, string>>) {
      const p = sandbox();
      expect(p.run(vars).status).toBe(0);
      expect(p.env().APP_ORIGIN).toBe('http://localhost:3000');
      expect(p.env().TRUST_PROXY).toBe('0');
    }
  });
});

// =============================================================================================
describe('38 — không bao giờ ghi đè .env, không có khe hở quyền, đóng khi gặp bất thường', () => {
  it('.env đã có (nội dung bất kỳ, quyền 644) → không đổi nội dung, không đổi quyền, không sinh mật khẩu mới', () => {
    for (const vars of [{}, { CODESPACE_NAME: 'ten-gia', GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'app.github.dev' }] as Array<Record<string, string>>) {
      const s = sandbox();
      const original = '# tệp có sẵn của người dùng\nAPP_ORIGIN=https://dia-chi-cu.example\nGIA_TRI_RIENG=giu-nguyen\n';
      fs.writeFileSync(s.envFile, original, { mode: 0o644 });
      fs.chmodSync(s.envFile, 0o644);
      const r = s.run(vars);
      expect(r.status).toBe(0);
      expect(s.envText()).toBe(original);
      expect(s.envMode()).toBe(0o644);
      expect(r.stdout).toContain('Đã có .env: giữ nguyên, không ghi đè.');
      expect(r.calls.some((c) => c.startsWith('docker volume'))).toBe(false);
    }
  });

  it('.env là liên kết tượng trưng treo (đích chưa tồn tại) → từ chối, KHÔNG tạo tệp ở đích, không chạy docker compose up', () => {
    const s = sandbox();
    const target = path.join(s.root, 'dich-ngoai-y-muon.txt');
    fs.symlinkSync(target, s.envFile);
    const r = s.run();
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('LỖI: Không ghi được tệp .env.');
    expect(fs.existsSync(target)).toBe(false);
    expect(r.calls.some((c) => c.includes('compose up'))).toBe(false);
  });

  it('tệp tạo ra ĐÃ có quyền 600 ngay từ lúc tạo: umask của người dùng là 000 và chmod bị vô hiệu → vẫn 600', () => {
    const s = sandbox({ noopChmod: true });
    const r = s.run({}, { umask: '000' });
    expect(r.status).toBe(0);
    expect(s.envMode()).toBe(0o600);
  });

  it('chưa có .env nhưng còn volume dữ liệu cũ → dừng với hướng dẫn; không tạo .env; không tự xóa volume; không up', () => {
    const s = sandbox();
    const r = s.run({ SHIM_VOLUME_RC: '0' });
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('còn dữ liệu thử cũ (volume bnc_db_data)');
    expect(s.hasEnv()).toBe(false);
    expect(r.calls).toEqual(['docker compose version', 'docker info', 'docker volume inspect bnc_db_data']);
  });

  it.each([
    ['không có lệnh docker', { docker: false }, {}, "Chưa tìm thấy lệnh 'docker'"],
    ['dịch vụ Docker không trả lời', {}, { SHIM_INFO_RC: '1' }, 'dịch vụ Docker chưa trả lời'],
  ] as Array<[string, ConstructorParameters<typeof Sandbox>[0], Record<string, string>, string]>)('%s → thoát mã lỗi TRƯỚC khi tạo .env', (_name, opts, vars, message) => {
    const s = sandbox(opts);
    const r = s.run(vars);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain(message);
    expect(s.hasEnv()).toBe(false);
    expect(r.calls.some((c) => c.includes('compose up') || c.includes('compose run'))).toBe(false);
  });

  it.each([['0'], ['65536'], ['abc'], ['-1'], ['3000;id'], ['3000 '], ['30 00'], ['3000\nAPP_BIND_ADDRESS=0.0.0.0'], ['$(id)'], ['3e3'], ['0x50'], ['99999999999999999999']])('APP_PORT không hợp lệ (%j) → từ chối trước khi ghi .env', (port) => {
    const s = sandbox();
    const r = s.run({ APP_PORT: port });
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('APP_PORT không hợp lệ');
    expect(s.hasEnv()).toBe(false);
    expect(r.calls.some((c) => c.includes('compose up'))).toBe(false);
  });

  it('build/khởi động thất bại → thoát mã lỗi, không chạy seed; .env đã tạo vẫn quyền 600 và không bị in ra', () => {
    const s = sandbox();
    const r = s.run({ SHIM_UP_RC: '1' });
    expect(r.status).toBe(1);
    expect(r.output).toContain('Build hoặc khởi động thất bại');
    expect(r.calls.some((c) => c.includes('compose run'))).toBe(false);
    expect(s.envMode()).toBe(0o600);
    for (const secret of s.secrets()) expect(r.output.includes(secret)).toBe(false);
  });

  it('ứng dụng không trả lời healthz trong thời hạn → thoát mã lỗi kèm hướng dẫn xem log, không chạy seed', () => {
    const s = sandbox();
    const r = s.run({ SHIM_CURL_RC: '7', THU_NGHIEM_HEALTH_TIMEOUT: '1' });
    expect(r.status).toBe(1);
    expect(r.output).toContain('Ứng dụng chưa trả lời sau 1 giây');
    expect(r.output).toContain('docker compose logs --tail=100 migrate app');
    expect(r.calls.some((c) => c.includes('compose run'))).toBe(false);
    expect(r.ms).toBeLessThan(20_000);
    for (const secret of s.secrets()) expect(r.output.includes(secret)).toBe(false);
  });

  it('seed thất bại → thoát mã lỗi; không có curl thì dùng trạng thái health của container (vẫn chỉ lệnh docker đọc)', () => {
    const s = sandbox({ curl: false });
    const fail = s.run({ SHIM_SEED_RC: '1' });
    expect(fail.status).toBe(1);
    expect(fail.stderr).toContain('Nạp dữ liệu ban đầu thất bại');
    expect(fail.calls).toEqual(['docker compose version', 'docker info', 'docker volume inspect bnc_db_data', 'docker compose up -d --build', 'docker compose ps -q app', "docker inspect --format {{.State.Health.Status}} id-gia", 'docker compose run --rm migrate npm run db:seed']);
    const ok = s.run();
    expect(ok.status).toBe(0);
    expect(ok.stdout).toContain('theo trạng thái health của container');
  });
});

// =============================================================================================
describe('38 — chất lượng sinh ngẫu nhiên và mật khẩu (gọi thẳng các hàm của script)', () => {
  it('rand_index dùng lấy mẫu loại bỏ: byte ≥ ngưỡng (256 − 256 mod n) bị bỏ, không lấy số dư lệch', () => {
    const s = sandbox();
    // n = 65 → ngưỡng 195: các byte 255, 200, 195 phải bị loại; 194 → 194 mod 65 = 64; 65 → 0; 0 → 0.
    // n = 24 → ngưỡng 240: 240 bị loại; 239 → 23. n = 8, 16 → ngưỡng 256: không byte nào bị loại.
    const r = s.runSnippet(
      [
        'RB=(255 200 195 194 65 0); RB_POS=0',
        'rand_index 65; printf "%s " "$RIDX"; rand_index 65; printf "%s " "$RIDX"; rand_index 65; printf "%s|%s\\n" "$RIDX" "$RB_POS"',
        'RB=(240 255 239 24); RB_POS=0',
        'rand_index 24; printf "%s " "$RIDX"; rand_index 24; printf "%s|%s\\n" "$RIDX" "$RB_POS"',
        'RB=(255 7 8); RB_POS=0',
        'rand_index 8; printf "%s " "$RIDX"; rand_index 8; printf "%s " "$RIDX"; rand_index 16; printf "%s|%s\\n" "$RIDX" "$RB_POS"',
      ].join('\n'),
    );
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout.trim().split('\n')).toEqual(['64 0 0|6', '23 0|4', '7 7 8|3']);
    expect(s.hasEnv()).toBe(false);
  });

  it('hết byte trong bộ đệm thì nạp lại từ /dev/urandom; mọi chỉ số nằm trong [0, n) và đủ mọi giá trị xuất hiện', () => {
    const s = sandbox();
    const r = s.runSnippet('for n in 3 8 24 25 65; do for (( k = 0; k < 8000; k++ )); do rand_index "$n"; printf "%s:%s\\n" "$n" "$RIDX"; done; done');
    expect(r.status).toBe(0);
    const seen = new Map<number, Map<number, number>>();
    for (const line of r.stdout.trim().split('\n')) {
      const [n, v] = line.split(':').map(Number) as [number, number];
      if (!seen.has(n)) seen.set(n, new Map());
      seen.get(n)!.set(v, (seen.get(n)!.get(v) ?? 0) + 1);
    }
    for (const n of [3, 8, 24, 25, 65]) {
      const counts = seen.get(n)!;
      expect([...counts.keys()].every((v) => Number.isInteger(v) && v >= 0 && v < n)).toBe(true);
      expect(counts.size).toBe(n);
      // Kiểm thô về độ đều (không phải phép thử thống kê chặt): không giá trị nào lệch quá 60% so với kỳ vọng 8000/n
      // (với n = 65 biên này cách kỳ vọng hơn 6 độ lệch chuẩn nên không đỏ ngẫu nhiên).
      for (const c of counts.values()) {
        expect(c).toBeGreaterThan((8000 / n) * 0.4);
        expect(c).toBeLessThan((8000 / n) * 1.6);
      }
    }
  });

  it('300 mật khẩu quản trị/mẫu: tất cả đạt chính sách của ứng dụng với mọi tên đăng nhập, đủ 16 ký tự, không trùng nhau', () => {
    const s = sandbox();
    const r = s.runSnippet('load_usernames; printf "N:%s\\n" "${#TEN_DANG_NHAP[@]}"; printf "U:%s\\n" "${TEN_DANG_NHAP[@]}"; for (( k = 0; k < 300; k++ )); do tao_mat_khau 16; printf "P:%s\\n" "$MAT_KHAU_SINH"; done');
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    const out = r.stdout.trim().split('\n');
    // Danh sách tên đăng nhập mà script tự đọc từ mocks/units.json trùng với danh sách tài khoản seed tạo.
    expect(out.filter((l) => l.startsWith('U:')).map((l) => l.slice(2)).sort()).toEqual([...USERNAMES].sort());
    expect(out[0]).toBe(`N:${USERNAMES.length}`);
    const passwords = out.filter((l) => l.startsWith('P:')).map((l) => l.slice(2));
    expect(passwords).toHaveLength(300);
    expect(new Set(passwords).size).toBe(300);
    for (const pw of passwords) expectPolicyOk(pw);
    // Cả bốn nhóm ký tự và phần lớn bảng 65 ký tự đều được dùng tới (không kẹt ở một vùng nhỏ).
    expect(new Set(passwords.join('')).size).toBeGreaterThanOrEqual(60);
  });

  it('bộ kiểm chính sách của script (dat_chinh_sach) từ chối đúng các mật khẩu mà ứng dụng từ chối', () => {
    const s = sandbox();
    // Giá trị GIẢ dùng để thử bộ kiểm — không phải mật khẩu của hệ thống nào.
    const samples: Array<[string, boolean]> = [
      ['Ngan#1aB', false], // quá ngắn
      ['khongcochuhoa#2026x', false],
      ['KHONGCOCHUTHUONG#2026X', false],
      ['KhongCoChuSo#abcdef', false],
      ['KhongCoKyTuDacBiet2026', false],
      ['Co-Ten-quantri-2026#X', false], // chứa tên đăng nhập quản trị
      ['Co-Ten-CHUYENVIEN-26#x', false], // chứa tên tài khoản mẫu (khác hoa thường)
      ['Co-Ten-So_Y_Te-2026#xY', false], // chứa mã đơn vị
      ['Hop-Le#2026-kiem-toan', true],
    ];
    const script = ['load_usernames', ...samples.map(([pw]) => `if dat_chinh_sach '${pw}'; then echo dat; else echo khong; fi`)].join('\n');
    const r = s.runSnippet(script);
    expect(r.status).toBe(0);
    expect(r.stdout.trim().split('\n')).toEqual(samples.map(([, ok]) => (ok ? 'dat' : 'khong')));
    // Đối chiếu với chính sách thật của ứng dụng trên cùng các mẫu.
    for (const [pw, ok] of samples) expect(USERNAMES.every((username) => validatePasswordPolicy(pw, { username }).length === 0)).toBe(ok);
  });

  it('mật khẩu CSDL: 40 ký tự chữ và số, không trùng nhau qua 50 lần sinh', () => {
    const s = sandbox();
    const r = s.runSnippet('for (( k = 0; k < 50; k++ )); do tao_mat_khau_csdl; printf "%s\\n" "$PW_CSDL"; done');
    expect(r.status).toBe(0);
    const list = r.stdout.trim().split('\n');
    expect(list).toHaveLength(50);
    expect(new Set(list).size).toBe(50);
    for (const pw of list) expect(/^[A-Za-z0-9]{40}$/.test(pw)).toBe(true);
  });
});
