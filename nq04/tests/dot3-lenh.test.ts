// Đợt 3: hai việc tồn từ lượt kiểm toán bổ sung của đợt 2 (ARCHITECTURE.md mục 18.14) và biến NGAY_GIA_LAP.
//   INFO-36: dat-lai-quan-tri, du-lieu-mau gặp tệp CSDL chưa có thì dừng đúng một câu, mã thoát 1, KHÔNG tạo tệp hay thư mục.
//   INFO-37: cấu hình .env sai thì in các dòng báo tiếng Việt ra stderr rồi thoát mã 1, không có vết lỗi của Node;
//            áp cho máy chủ và mọi lệnh trong scripts/.
// Mỗi ca chạy đúng tệp lệnh thật trong một tiến trình con; CSDL và kho tệp nằm trong thư mục tạm NGOÀI kho mã.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { beforeAll, describe, expect, inject, it } from 'vitest';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX = path.join(path.dirname(createRequire(import.meta.url).resolve('tsx/package.json')), 'dist', 'cli.mjs');
const TEP_LENH = {
  'may-chu': path.join('src', 'api', 'server.ts'),
  'cai-dat': path.join('scripts', 'cai-dat.ts'),
  'dat-lai-quan-tri': path.join('scripts', 'dat-lai-quan-tri.ts'),
  'du-lieu-mau': path.join('scripts', 'du-lieu-mau.ts'),
} as const;
type Lenh = keyof typeof TEP_LENH;
const MOI_LENH = Object.keys(TEP_LENH) as Lenh[];

const CAU_LENH = 'Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi chạy lại.';
const CAU_MAY_CHU = 'Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.';
const DAU_CAU_HINH = 'Cấu hình môi trường không hợp lệ:';

interface Ket {
  ma: number | null;
  ra: string;
  loi: string;
}
/** Chạy một lệnh với biến môi trường `them`; stdin đóng ngay (không ai gõ gì). Hạn 100 giây, quá hạn thì hủy đúng tiến trình này. */
function chay(lenh: Lenh, them: Record<string, string>, thamSo: string[] = []): Promise<Ket> {
  return new Promise((xong) => {
    const con = spawn(process.execPath, [TSX, path.join(GOC, TEP_LENH[lenh]), ...thamSo], {
      cwd: GOC,
      stdio: ['pipe', 'pipe', 'pipe'],
      // Cổng 3110: nếu máy chủ lỡ chạy được (mã có lỗi) thì cũng không đụng cổng của ai.
      env: { ...process.env, NODE_ENV: 'test', LOG_LEVEL: 'silent', HOST: '127.0.0.1', PORT: '3110', ...them },
    });
    let ra = '';
    let loi = '';
    con.stdout.on('data', (k: Buffer) => (ra += k.toString('utf8')));
    con.stderr.on('data', (k: Buffer) => (loi += k.toString('utf8')));
    con.stdin.end();
    const hen = setTimeout(() => con.kill('SIGKILL'), 100_000);
    con.on('close', (ma) => {
      clearTimeout(hen);
      xong({ ma, ra, loi });
    });
  });
}

/** Không có vết lỗi của Node: không dòng "at ...", không đường dẫn tệp mã, không tên lớp lỗi, không dòng mã. */
function khongVetLoi(chu: string, nhan: string): void {
  expect(chu, nhan).not.toMatch(/^\s+at /m);
  expect(chu, nhan).not.toMatch(/node:internal|node_modules|file:\/\/|\.ts:\d+|\.js:\d+|\.mjs:\d+/);
  expect(chu, nhan).not.toMatch(/\b(Error|ZodError|TypeError|throw new|Node\.js v\d)/);
  expect(chu, nhan).not.toContain(GOC);
}

let thuMuc: string;
const duongMoi = (): string => path.join(thuMuc, `lenh-dot3-${randomUUID()}`);
const lietKe = (d: string): string[] => (existsSync(d) ? (readdirSync(d, { recursive: true }) as string[]).sort() : []);
const duLieuKho = (): string[] => lietKe(path.join(GOC, 'du-lieu'));
let duLieuTruoc: string[];

beforeAll(() => {
  thuMuc = inject('thuMucTam');
  duLieuTruoc = duLieuKho();
});

describe('INFO-36: lệnh phụ gặp tệp CSDL chưa có thì dừng, không tạo tệp, không tạo thư mục (18.14)', () => {
  it('dat-lai-quan-tri và du-lieu-mau: thư mục chưa có → đúng một câu ở stderr, mã 1, stdout trống, thư mục vẫn chưa có', async () => {
    const ca: [Lenh, string[]][] = [
      ['dat-lai-quan-tri', []],
      ['du-lieu-mau', []],
      ['du-lieu-mau', ['--van-nap']],
    ];
    const kq = await Promise.all(
      ca.map(async ([lenh, thamSo]) => {
        const d = duongMoi();
        const tep = path.join(d, 'sau', 'nq04.db');
        return { lenh, thamSo, d, tep, r: await chay(lenh, { DATABASE_URL: `file:${tep}`, THU_MUC_TEP: path.join(d, 'tep') }, thamSo) };
      }),
    );
    for (const { lenh, thamSo, d, tep, r } of kq) {
      const nhan = `${lenh} ${thamSo.join(' ')}`;
      expect([r.ma, r.ra, r.loi], nhan).toEqual([1, '', `${CAU_LENH}\n`]);
      expect([existsSync(tep), existsSync(d)], nhan).toEqual([false, false]);
    }
  }, 120_000);

  it('thư mục đã có nhưng tệp chưa có: vẫn dừng như trên, không để lại tệp rỗng, tệp -journal hay -wal nào', async () => {
    const kq = await Promise.all(
      (['dat-lai-quan-tri', 'du-lieu-mau'] as const).map(async (lenh) => {
        const d = duongMoi();
        mkdirSync(d, { recursive: true });
        const tep = path.join(d, 'nq04.db');
        return { lenh, d, r: await chay(lenh, { DATABASE_URL: `file:${tep}`, THU_MUC_TEP: path.join(d, 'tep') }) };
      }),
    );
    for (const { lenh, d, r } of kq) {
      expect([r.ma, r.ra, r.loi], lenh).toEqual([1, '', `${CAU_LENH}\n`]);
      expect(lietKe(d), lenh).toEqual([]);
    }
  }, 120_000);

  it('sau khi lệnh phụ đã chạy, máy chủ vẫn báo đúng "Chưa có cơ sở dữ liệu" (không còn tệp rỗng làm đổi câu báo), và cũng không tạo gì', async () => {
    const d = duongMoi();
    const tep = path.join(d, 'nq04.db');
    const moiTruong = { DATABASE_URL: `file:${tep}`, THU_MUC_TEP: path.join(d, 'tep') };
    expect((await chay('du-lieu-mau', moiTruong)).ma).toBe(1);
    const r = await chay('may-chu', moiTruong);
    expect([r.ma, r.ra, r.loi]).toEqual([1, '', `${CAU_MAY_CHU}\n`]);
    expect(existsSync(d)).toBe(false);
    khongVetLoi(r.loi, 'máy chủ');
  }, 120_000);
});

describe('INFO-37: cấu hình sai thì báo gọn bằng tiếng Việt ở stderr, mã 1, không có vết lỗi của Node (18.14)', () => {
  it('THU_MUC_TEP đặt trong thư mục mã: máy chủ và cả ba lệnh đều in đúng hai dòng, không tạo CSDL, không tạo thư mục', async () => {
    const kq = await Promise.all(
      MOI_LENH.map(async (lenh) => {
        const d = duongMoi();
        const tep = path.join(d, 'nq04.db');
        return { lenh, d, r: await chay(lenh, { DATABASE_URL: `file:${tep}`, THU_MUC_TEP: './src/tep-sai-cho' }) };
      }),
    );
    for (const { lenh, d, r } of kq) {
      expect([r.ma, r.ra], lenh).toEqual([1, '']);
      const dong = r.loi.split('\n');
      expect(dong, lenh).toHaveLength(3);
      expect(dong[0], lenh).toBe(DAU_CAU_HINH);
      // Câu chữ giữ nguyên như đợt 2 (tài liệu đang dẫn nguyên văn).
      expect(dong[1], lenh).toBe(
        '  - THU_MUC_TEP: không được nằm trong thư mục mã hoặc thư mục phục vụ tĩnh của phần mềm: trong thư mục cài đặt nq04 chỉ được dùng du-lieu/. Sửa dòng THU_MUC_TEP trong tệp .env thành ./du-lieu/tep, xóa dòng đó, hoặc trỏ ra một thư mục ngoài nq04.',
      );
      expect(dong[2], lenh).toBe('');
      khongVetLoi(r.loi, lenh);
      expect(existsSync(d), lenh).toBe(false);
    }
    expect(existsSync(path.join(GOC, 'src', 'tep-sai-cho'))).toBe(false);
  }, 120_000);

  it('từng biến sai có một dòng riêng nêu tên biến và lý do; giá trị sai KHÔNG được in lại (có thể là bí mật)', async () => {
    const d = duongMoi();
    const BI_MAT = 'nguoi_dung:Bi-Mat-9f3c@may-chu-khac';
    const ca: [string, Record<string, string>, string[]][] = [
      ['PORT', { PORT: 'abc' }, ['  - PORT: phải là số nguyên từ 1 đến 65535']],
      ['PORT quá lớn', { PORT: '70000' }, ['  - PORT: không được quá 65535']],
      ['NODE_ENV', { NODE_ENV: 'prod' }, ['  - NODE_ENV: phải là development, test hoặc production']],
      ['DATABASE_URL', { DATABASE_URL: `postgres://${BI_MAT}/nq04` }, ['  - DATABASE_URL: phải có dạng file:<đường dẫn>']],
      ['LOG_LEVEL', { LOG_LEVEL: 'verbose' }, ['  - LOG_LEVEL: mức log không hợp lệ']],
      ['NGAY_GIA_LAP không có thật', { NGAY_GIA_LAP: '2027-02-30' }, ['  - NGAY_GIA_LAP: phải là ngày có thật dạng yyyy-mm-dd']],
      ['NGAY_GIA_LAP dạng khác', { NGAY_GIA_LAP: '15/07/2027' }, ['  - NGAY_GIA_LAP: phải là ngày có thật dạng yyyy-mm-dd']],
      ['NGAY_GIA_LAP có giờ', { NGAY_GIA_LAP: '2027-07-15T08:00' }, ['  - NGAY_GIA_LAP: phải là ngày có thật dạng yyyy-mm-dd']],
      [
        'ba biến cùng sai',
        { PORT: '0', SESSION_IDLE_MINUTES: 'muoi', NGAY_GIA_LAP: 'hom-nay' },
        ['  - PORT: phải từ 1 trở lên', '  - SESSION_IDLE_MINUTES: phải là số nguyên từ 1 đến 1440', '  - NGAY_GIA_LAP: phải là ngày có thật dạng yyyy-mm-dd'],
      ],
    ];
    const kq = await Promise.all(
      ca.map(async ([ten, bien, mong], i) => ({
        ten,
        bien,
        mong,
        // Xen kẽ các lệnh để mỗi lệnh đều được thử với ít nhất hai biến sai.
        lenh: MOI_LENH[i % MOI_LENH.length]!,
        r: await chay(MOI_LENH[i % MOI_LENH.length]!, { DATABASE_URL: `file:${path.join(d, `${i}.db`)}`, THU_MUC_TEP: path.join(d, 'tep'), ...bien }),
      })),
    );
    for (const { ten, bien, mong, lenh, r } of kq) {
      const nhan = `${ten} (${lenh})`;
      expect([r.ma, r.ra], nhan).toEqual([1, '']);
      expect(r.loi, nhan).toBe(`${DAU_CAU_HINH}\n${mong.join('\n')}\n`);
      khongVetLoi(r.loi, nhan);
      for (const giaTri of Object.values(bien)) {
        if (giaTri.length >= 5) expect(r.loi, nhan).not.toContain(giaTri);
      }
      expect(r.loi, nhan).not.toContain('Bi-Mat-9f3c');
    }
    expect(existsSync(d)).toBe(false);
  }, 120_000);

  it('NGAY_GIA_LAP để trống hoặc đúng dạng thì qua được bước kiểm cấu hình (lệnh đi tiếp tới bước kiểm CSDL)', async () => {
    const d = duongMoi();
    const kq = await Promise.all(
      ['', '   ', '2027-07-15', '2028-02-29'].map(async (ngay, i) => ({
        ngay,
        r: await chay('dat-lai-quan-tri', { DATABASE_URL: `file:${path.join(d, `${i}.db`)}`, THU_MUC_TEP: path.join(d, 'tep'), NGAY_GIA_LAP: ngay }),
      })),
    );
    for (const { ngay, r } of kq) expect([r.ma, r.ra, r.loi], `"${ngay}"`).toEqual([1, '', `${CAU_LENH}\n`]);
    expect(existsSync(d)).toBe(false);
  }, 120_000);
});

describe('Không lệnh nào ở trên ghi vào thư mục dữ liệu của kho mã', () => {
  it('nq04/du-lieu không đổi sau mọi ca', () => {
    expect(duLieuKho()).toEqual(duLieuTruoc);
  });
});
