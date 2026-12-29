// Đợt 3: tệp nap-du-lieu-mau.bat tự thêm dòng NGAY_GIA_LAP vào tệp .env đã có (ARCHITECTURE.md mục 18.15 điểm 13).
// Máy kiểm thử không có cmd.exe nên đây là kiểm TĨNH trên chính chữ của tệp .bat, cộng một phép thử với đúng bộ đọc
// .env mà phần mềm dùng (dotenv): sau khi nối thêm đúng các dòng mà tệp .bat ghi, tệp .env cũ còn nguyên từng giá trị
// và có thêm ngày giả lập. Phần chạy thật trên Windows do người cài làm theo hướng dẫn.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'dotenv';
import { describe, expect, it } from 'vitest';

const GOC = path.resolve(import.meta.dirname, '..');
const tho = readFileSync(path.join(GOC, 'nap-du-lieu-mau.bat'));
const chu = tho.toString('latin1');
const dong = chu.split('\r\n');
const NGAY_MAU = (JSON.parse(readFileSync(path.join(GOC, 'mocks', 'bao-cao-mau.json'), 'utf8')) as { ngayGiaLap: string }).ngayGiaLap;

/** Chia tệp thành khối theo nhãn; khối đầu (trước nhãn đầu tiên) tên là "". */
function chiaKhoi(): Map<string, string[]> {
  const khoi = new Map<string, string[]>([['', []]]);
  let ten = '';
  for (const d of dong) {
    const m = /^:([A-Za-z_][\w]*)\s*$/.exec(d);
    if (m) {
      ten = m[1]!.toLowerCase();
      expect(khoi.has(ten), `nhãn :${ten} bị lặp`).toBe(false);
      khoi.set(ten, []);
    } else khoi.get(ten)!.push(d);
  }
  return khoi;
}
const KHOI = chiaKhoi();
const lenh = (ten: string): string[] => KHOI.get(ten)!.filter((d) => d.trim() !== '' && !/^rem\b/i.test(d.trim()));
/** Lệnh ghi vào .env: `>.env ...` (ghi đè) hoặc `>>.env ...` (nối thêm). */
const ghiEnv = (ds: string[]): string[] => ds.filter((d) => /(^|\s)>{1,2}\s*"?\.env"?(\s|$)/.test(d));
const laNoiThem = (d: string): boolean => /(^|\s)>>\s*"?\.env"?(\s|$)/.test(d);

describe('nap-du-lieu-mau.bat: cấu trúc', () => {
  it('chỉ có ký tự ASCII, xuống dòng kiểu Windows ở mọi dòng, không có LF trần, không có BOM', () => {
    expect([...tho].filter((b) => b > 0x7e || (b < 0x20 && b !== 0x0d && b !== 0x0a))).toEqual([]);
    expect(chu.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
    expect(chu.endsWith('\r\n')).toBe(true);
    expect(tho.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))).toBe(false);
  });

  it('mọi lệnh goto đều trỏ tới một nhãn có thật; không nhãn nào thừa; mọi khối đều kết thúc bằng exit hoặc goto hoặc chạy tiếp có chủ ý', () => {
    const dich = [...chu.matchAll(/\bgoto\s+:?([A-Za-z_]\w*)/gi)].map((m) => m[1]!.toLowerCase());
    const nhan = [...KHOI.keys()].filter((k) => k !== '');
    for (const d of dich) expect(nhan, `goto ${d}`).toContain(d);
    for (const n of nhan) expect(dich, `nhãn :${n} không ai nhảy tới`).toContain(n);
    // Khối nào không tự dừng thì phải là khối cố ý chạy tiếp xuống khối ngay dưới.
    const CHAY_TIEP: Record<string, string> = { giu_env: 'nap', loi_xoa: 'dung' };
    const thuTu = [...KHOI.keys()];
    for (const [i, ten] of thuTu.entries()) {
      const cuoi = lenh(ten).at(-1) ?? '';
      const tuDung = /^(exit \/b \d+|goto \w+)$/i.test(cuoi.trim());
      if (tuDung) continue;
      expect(CHAY_TIEP[ten], `khối :${ten} chạy lọt xuống khối dưới`).toBe(thuTu[i + 1]);
    }
    // Mọi lối thoát báo lỗi đều trả mã khác 0; lối "thôi" và lối xong trả 0.
    for (const ten of ['chua_cai', 'loi_ghi_env', 'loi_env', 'dung', 'thieu_node', 'loi_thu_muc']) expect(lenh(ten).at(-1), ten).toBe('exit /b 1');
    for (const ten of ['nap', 'thoi']) expect(lenh(ten).at(-1), ten).toBe('exit /b 0');
  });

  it('hỏi gõ C TRƯỚC khi đụng tới .env hay nạp gì; không gõ C thì thoát, không đổi gì', () => {
    const dau = KHOI.get('')!;
    const viTriHoi = dau.findIndex((d) => /^if not "%DONG_Y%"=="1" goto thoi$/.test(d));
    expect(viTriHoi).toBeGreaterThan(0);
    const truoc = dau.slice(0, viTriHoi + 1);
    expect(ghiEnv(truoc)).toEqual([]);
    expect(truoc.join('\n')).not.toMatch(/\bnpm\b|\bdel\b|\bfindstr\b/i);
    expect(lenh('thoi')).toEqual(['echo Da thoi. Khong thay doi gi.', 'pause', 'exit /b 0']);
    // Chuỗi người dùng gõ được so bằng !bien! (không bung %bien% có dấu nháy hay ký tự lạ vào câu lệnh).
    expect(chu).toMatch(/if \/i "!TRA_LOI!"=="C" set "DONG_Y=1"/);
    expect(chu).not.toMatch(/%TRA_LOI%/);
  });
});

describe('nap-du-lieu-mau.bat: tệp .env (18.15 điểm 13)', () => {
  it('ngày ghi vào .env đúng bằng ngày giả lập của dữ liệu mẫu và của .env.example', () => {
    const ngay = [...chu.matchAll(/NGAY_GIA_LAP=(\d{4}-\d{2}-\d{2})/g)].map((m) => m[1]);
    expect(ngay.length).toBeGreaterThanOrEqual(3);
    expect(new Set(ngay)).toEqual(new Set([NGAY_MAU]));
    expect(NGAY_MAU).toBe('2027-07-15');
    expect(readFileSync(path.join(GOC, '.env.example'), 'utf8')).toMatch(new RegExp(`^# NGAY_GIA_LAP=${NGAY_MAU}$`, 'm'));
  });

  it('chưa có .env: tạo mới với cổng 3005 và ngày giả lập; nạp lỗi thì chỉ xóa .env do chính lần này tạo', () => {
    const dau = lenh('');
    const tu = dau.indexOf('if exist ".env" goto giu_env');
    expect(tu).toBeGreaterThan(0);
    expect(ghiEnv(dau)).toEqual(['>.env echo PORT=3005', `>>.env echo NGAY_GIA_LAP=${NGAY_MAU}`]);
    expect(dau.indexOf('>.env echo PORT=3005')).toBeGreaterThan(tu);
    expect(dau).toContain('set "TAO_ENV=1"');
    expect(dau.at(-1)).toBe('goto nap');
    // Xóa .env: chỉ trong khối :loi, sau khi đã kiểm cờ TAO_ENV.
    const coDel = [...KHOI.entries()].filter(([, ds]) => ds.some((d) => /\bdel\b/i.test(d))).map(([k]) => k);
    expect(coDel).toEqual(['loi']);
    const loi = lenh('loi');
    expect(loi.indexOf('if not "%TAO_ENV%"=="1" goto dung')).toBeGreaterThan(-1);
    expect(loi.indexOf('del ".env"')).toBeGreaterThan(loi.indexOf('if not "%TAO_ENV%"=="1" goto dung'));
    // Cờ TAO_ENV chỉ được bật ở nhánh tạo mới.
    expect([...KHOI.entries()].filter(([, ds]) => ds.includes('set "TAO_ENV=1"')).map(([k]) => k)).toEqual(['']);
  });

  it('đã có .env: chỉ NỐI THÊM, không ghi đè, không xóa; đã có dòng NGAY_GIA_LAP= thì không thêm; thêm xong kiểm lại, không được thì dừng trước khi nạp', () => {
    const giu = lenh('giu_env');
    const ghi = ghiEnv(giu);
    // Một dòng trống (phòng khi dòng cuối của .env chưa xuống dòng) rồi dòng ngày giả lập.
    expect(ghi).toEqual(['>>.env echo.', `>>.env echo NGAY_GIA_LAP=${NGAY_MAU}`]);
    expect(ghi.every(laNoiThem)).toBe(true);
    expect(giu.join('\n')).not.toMatch(/\bdel\b|\bcopy\b|\bmove\b|\bren\b|\bnpm\b/i);
    const KIEM = 'findstr /b /c:"NGAY_GIA_LAP=" .env >nul 2>nul';
    const viTri = giu.flatMap((d, i) => (d === KIEM ? [i] : []));
    expect(viTri).toHaveLength(2);
    // Kiểm lần một → đã có thì đi nạp ngay, chưa ghi gì.
    expect(giu[viTri[0]! + 1]).toBe('if "%errorlevel%"=="0" goto nap');
    expect(ghiEnv(giu.slice(0, viTri[0]! + 2))).toEqual([]);
    // Kiểm lần hai sau khi ghi → không thấy thì sang nhãn báo lỗi.
    expect(giu.indexOf(ghi[1]!)).toBeLessThan(viTri[1]!);
    expect(giu[viTri[1]! + 1]).toBe('if not "%errorlevel%"=="0" goto loi_ghi_env');
    expect(giu).toContain('set "THEM_NGAY=1"');
    // Nhãn báo lỗi: nói rõ chưa nạp, thoát mã 1, không gọi npm, không xóa gì.
    const loiGhi = lenh('loi_ghi_env');
    expect(loiGhi.join('\n')).toMatch(/Chua nap du lieu\./);
    expect(loiGhi.join('\n')).not.toMatch(/\bnpm\b|\bdel\b|>/i);
    // Nạp lỗi sau khi đã thêm dòng: nói rõ dòng được giữ lại và vì sao vô hại; KHÔNG xóa .env của người dùng.
    expect(lenh('loi')).toContain('if "%THEM_NGAY%"=="1" echo Dong NGAY_GIA_LAP vua them vao .env duoc giu nguyen: chi co tac dung khi co du lieu mau.');
    // Lệnh nạp chỉ có ở khối :nap.
    expect([...KHOI.entries()].filter(([, ds]) => ds.some((d) => /\bnpm\b/i.test(d) && !/^echo\b/i.test(d.trim()))).map(([k]) => k)).toEqual(['nap']);
    expect(lenh('nap')).toContain('call npm run du-lieu-mau');
  });

  it('với đúng bộ đọc .env của phần mềm: nối thêm như tệp .bat thì giá trị cũ còn nguyên và ngày giả lập có hiệu lực, kể cả khi dòng cuối chưa xuống dòng', () => {
    // Các dòng mà nhánh :giu_env ghi, lấy từ chính tệp .bat: `echo.` ghi một dòng trống, `echo <chữ>` ghi chữ rồi CRLF.
    const them = ghiEnv(lenh('giu_env'))
      .map((d) => /^>>\.env echo(\.| (.*))$/.exec(d)!)
      .map((m) => `${m[2] ?? ''}\r\n`)
      .join('');
    expect(them).toBe(`\r\nNGAY_GIA_LAP=${NGAY_MAU}\r\n`);
    /** Mô phỏng `findstr /b /c:"NGAY_GIA_LAP="`: có dòng nào BẮT ĐẦU bằng đúng chuỗi này không (phân biệt hoa thường). */
    const daCo = (env: string): boolean => env.split(/\r?\n/).some((d) => d.startsWith('NGAY_GIA_LAP='));
    const sauBat = (env: string): string => (daCo(env) ? env : env + them);
    const CA: [string, string, Record<string, string>][] = [
      ['dòng cuối chưa xuống dòng', 'PORT=3005', { PORT: '3005', NGAY_GIA_LAP: NGAY_MAU }],
      ['kết thúc bằng CRLF', 'PORT=3005\r\nLOG_LEVEL=warn\r\n', { PORT: '3005', LOG_LEVEL: 'warn', NGAY_GIA_LAP: NGAY_MAU }],
      ['kết thúc bằng LF', 'PORT=3005\nALLOWED_HOSTS=localhost:3005\n', { PORT: '3005', ALLOWED_HOSTS: 'localhost:3005', NGAY_GIA_LAP: NGAY_MAU }],
      ['dòng mẫu còn chú thích', `PORT=3005\r\n# NGAY_GIA_LAP=${NGAY_MAU}\r\n`, { PORT: '3005', NGAY_GIA_LAP: NGAY_MAU }],
      ['chú thích ở dòng cuối, chưa xuống dòng', 'PORT=3005\r\n# ghi chu cua nguoi cai', { PORT: '3005', NGAY_GIA_LAP: NGAY_MAU }],
      ['giá trị có dấu nháy ở dòng cuối', 'PORT=3005\r\nDATABASE_URL="file:./du-lieu/thu.db"', { PORT: '3005', DATABASE_URL: 'file:./du-lieu/thu.db', NGAY_GIA_LAP: NGAY_MAU }],
      ['tệp rỗng', '', { NGAY_GIA_LAP: NGAY_MAU }],
      // Đã có dòng NGAY_GIA_LAP= (kể cả ngày khác hoặc để trống): tệp .bat không đụng; phần nạp sẽ nhắc sửa.
      ['đã có đúng ngày', `PORT=3005\r\nNGAY_GIA_LAP=${NGAY_MAU}\r\n`, { PORT: '3005', NGAY_GIA_LAP: NGAY_MAU }],
      ['đã có ngày khác', 'PORT=3005\r\nNGAY_GIA_LAP=2027-01-20\r\n', { PORT: '3005', NGAY_GIA_LAP: '2027-01-20' }],
      ['đã có nhưng để trống', 'PORT=3005\r\nNGAY_GIA_LAP=\r\n', { PORT: '3005', NGAY_GIA_LAP: '' }],
      // Dòng có khoảng trắng ở đầu không được findstr /b nhận ra: tệp .bat thêm một dòng nữa, dòng sau thắng.
      ['dòng cũ thụt đầu dòng', 'PORT=3005\r\n  NGAY_GIA_LAP=2027-01-20\r\n', { PORT: '3005', NGAY_GIA_LAP: NGAY_MAU }],
    ];
    for (const [ten, truoc, mong] of CA) {
      const sau = sauBat(truoc);
      expect(parse(Buffer.from(sau, 'utf8')), ten).toEqual(mong);
      // Không dòng nào đang có bị sửa: nội dung cũ là phần đầu nguyên vẹn của nội dung mới.
      expect(sau.startsWith(truoc), ten).toBe(true);
      // Chạy tệp .bat lần nữa thì không thêm gì.
      expect(sauBat(sau), ten).toBe(sau);
    }
  });
});
