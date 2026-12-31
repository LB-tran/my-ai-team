// Đợt 7: giờ của hệ thống KHÔNG phụ thuộc múi giờ của máy chủ (ARCHITECTURE.md mục 22.3 điểm 5). Máy chủ thuê thường
// để UTC; máy ở nơi khác có thể để bất kỳ múi nào. Mọi phép tính theo ngày (hôm nay, hạn nộp, nộp sau hạn), giờ tự sao
// lưu và giờ trong tên tệp đều phải theo giờ Việt Nam (UTC+7 cố định).
//
// Đổi process.env.TZ lúc đang chạy không có tác dụng trong luồng thử của Vitest, nên mỗi múi giờ được chạy trong một
// tiến trình con mở với biến TZ đặt sẵn. Tiến trình con in luôn độ lệch múi giờ của chính nó để test chắc rằng múi giờ
// đã thật sự đổi (nếu không, test sẽ xanh giả).
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GOC, TSX_CLI, moiTruongCon, thuMucMoi } from './helpers/dot-6';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

/** [múi giờ, độ lệch (phút) giữa tháng 1, giữa tháng 7 theo getTimezoneOffset()]. */
const MUI_GIO: [string, number, number][] = [
  ['UTC', 0, 0],
  ['America/Los_Angeles', 480, 420],
  ['Pacific/Kiritimati', -840, -840],
  ['Pacific/Pago_Pago', 660, 660],
  ['Asia/Ho_Chi_Minh', -420, -420],
  ['Australia/Lord_Howe', -660, -630],
];

let bo: BoThu;
let thuMucMa: string;

beforeAll(async () => {
  bo = await dungUngDung();
  thuMucMa = thuMucMoi('ma-mui-gio');
});
afterAll(async () => {
  await bo.dong();
});

/** Chạy một đoạn mã TypeScript trong tiến trình con có TZ đặt sẵn; trả đối tượng JSON nó in ra ở dòng cuối. */
function chay<T>(ten: string, ma: string[], tz: string, them: Record<string, string> = {}): T {
  const tep = path.join(thuMucMa, `${ten}.ts`);
  writeFileSync(tep, ma.join('\n'));
  const r = spawnSync(process.execPath, [TSX_CLI, '--tsconfig', path.join(GOC, 'tsconfig.json'), tep], {
    cwd: GOC,
    encoding: 'utf8',
    timeout: 110_000,
    env: { ...moiTruongCon({ tepCsdl: bo.csdl.tep, thuMucTep: thuMucMoi('tep-mg'), thuMucSaoLuu: thuMucMoi('sl-mg') }), TZ: tz, ...them },
  });
  expect(r.status, `${tz}: ${r.stderr}`).toBe(0);
  return JSON.parse(r.stdout.trim().split('\n').at(-1)!) as T;
}

describe('Ngày, giờ và tên tệp: cùng một kết quả ở mọi múi giờ của máy chủ', () => {
  // Các thời điểm nằm sát ranh giới ngày của Việt Nam, của UTC và của bờ Tây nước Mỹ; có ngày đổi giờ mùa hè ở Mỹ.
  const THOI_DIEM: [string, string, string, string, string, string][] = [
    // [thời điểm UTC, ngày, dd/mm/yyyy, HH:mm, dấu tên tệp tải về, dấu tên bản sao lưu]
    ['2026-06-30T16:59:59.999Z', '2026-06-30', '30/06/2026', '23:59', '20260630-2359', '20260630-235959'],
    ['2026-06-30T17:00:00.000Z', '2026-07-01', '01/07/2026', '00:00', '20260701-0000', '20260701-000000'],
    ['2026-07-01T06:59:00.000Z', '2026-07-01', '01/07/2026', '13:59', '20260701-1359', '20260701-135900'],
    ['2026-12-31T17:00:00.000Z', '2027-01-01', '01/01/2027', '00:00', '20270101-0000', '20270101-000000'],
    ['2028-02-28T17:00:00.000Z', '2028-02-29', '29/02/2028', '00:00', '20280229-0000', '20280229-000000'],
    ['2026-03-08T10:30:15.000Z', '2026-03-08', '08/03/2026', '17:30', '20260308-1730', '20260308-173015'],
    ['2026-11-01T09:05:07.000Z', '2026-11-01', '01/11/2026', '16:05', '20261101-1605', '20261101-160507'],
    ['2026-01-01T00:00:00.000Z', '2026-01-01', '01/01/2026', '07:00', '20260101-0700', '20260101-070000'],
  ];
  // Hạn nộp 30/06/2026: gửi tới hết 23:59:59 ngày 30/06 giờ Việt Nam là đúng hạn.
  const GUI_LUC: [string | null, boolean][] = [
    [null, false],
    ['2026-06-29T23:00:00.000Z', false],
    ['2026-06-30T00:00:00.000Z', false],
    ['2026-06-30T16:59:59.999Z', false],
    ['2026-06-30T17:00:00.000Z', true],
    ['2026-07-01T06:59:00.000Z', true],
  ];
  const MA = [
    "import { datDongHo, dauNgayVN, dauThoiGianTep, dinhDangGio, dinhDangNgay } from '@/core/thoi-gian';",
    "import { congNgay, homNay, ngayCua } from '@/core/ngay';",
    "import { dauGiay, gioCuaBan, tenBanSaoLuu } from '@/core/sao-luu';",
    "import { laNopSauHan } from '@/services/mappers';",
    "import * as khach from '@app/lib/dinh-dang';",
    'const vao = JSON.parse(process.env.VAO_THU!);',
    'const homNayLuc = (s: string): string => { datDongHo(() => new Date(s)); const n = homNay(); datDongHo(null); return n; };',
    'console.log(JSON.stringify({',
    "  lech: [new Date('2026-01-15T12:00:00Z').getTimezoneOffset(), new Date('2026-07-15T12:00:00Z').getTimezoneOffset()],",
    '  theoLuc: vao.luc.map((s: string) => { const d = new Date(s); return [s, ngayCua(d), dinhDangNgay(d), dinhDangGio(d), dauThoiGianTep(d), dauGiay(d), tenBanSaoLuu(d)]; }),',
    '  khach: vao.luc.map((s: string) => [khach.dinhDangNgay(s), khach.dinhDangGio(s), khach.dinhDangNgayGio(s)]),',
    "  nopSauHan: vao.gui.map((s: string | null) => laNopSauHan(s === null ? null : new Date(s), '2026-06-30')),",
    "  dauNgay: ['2026-07-01', '2028-02-29', '2026-02-30', '2026-13-01'].map((s) => dauNgayVN(s)?.toISOString() ?? null),",
    "  gioBan: ['nq04-20260701-000000.db', 'nq04-20260630-235959.db', 'nq04-20260230-000000.db'].map((t) => gioCuaBan(t)?.toISOString() ?? null),",
    "  homNay: [homNayLuc('2026-06-30T16:59:59.999Z'), homNayLuc('2026-06-30T17:00:00.000Z'), homNayLuc('2026-12-31T17:00:00.000Z')],",
    "  congNgay: [congNgay('2026-03-07', 1), congNgay('2026-03-08', 1), congNgay('2026-11-01', 1), congNgay('2026-12-31', 1), congNgay('2028-02-28', 1), congNgay('2026-07-01', -1), congNgay('2026-10-04', 1)],",
    '}));',
  ];

  it.each(MUI_GIO)('TZ=%s', (tz, lechThang1, lechThang7) => {
    const ra = chay<{
      lech: number[];
      theoLuc: string[][];
      khach: string[][];
      nopSauHan: boolean[];
      dauNgay: (string | null)[];
      gioBan: (string | null)[];
      homNay: string[];
      congNgay: string[];
    }>(`ngay-${tz.replaceAll('/', '-')}`, MA, tz, { VAO_THU: JSON.stringify({ luc: THOI_DIEM.map((t) => t[0]), gui: GUI_LUC.map((g) => g[0]) }) });
    // Tiến trình con thật sự chạy ở múi giờ này.
    expect(ra.lech).toEqual([lechThang1, lechThang7]);
    // Máy chủ: ngày, giờ, dấu trong tên tệp.
    expect(ra.theoLuc).toEqual(THOI_DIEM.map(([s, ngay, ddmm, gio, tep, giay]) => [s, ngay, ddmm, gio, tep, giay, `nq04-${giay}.db`]));
    // Trình duyệt (app/lib/dinh-dang.ts): cùng ngày, cùng giờ với máy chủ dù máy trạm để múi giờ nào.
    expect(ra.khach).toEqual(THOI_DIEM.map(([, , ddmm, gio]) => [ddmm, gio, `${ddmm} ${gio}`]));
    // Nộp sau hạn tính theo ngày Việt Nam của lúc gửi.
    expect(ra.nopSauHan).toEqual(GUI_LUC.map((g) => g[1]));
    // 0 giờ một ngày theo giờ Việt Nam; ngày không có thật thì null.
    expect(ra.dauNgay).toEqual(['2026-06-30T17:00:00.000Z', '2028-02-28T17:00:00.000Z', null, null]);
    // Đọc ngược giờ từ tên bản sao lưu.
    expect(ra.gioBan).toEqual(['2026-06-30T17:00:00.000Z', '2026-06-30T16:59:59.000Z', null]);
    expect(ra.homNay).toEqual(['2026-06-30', '2026-07-01', '2027-01-01']);
    // Cộng ngày đi qua ngày đổi giờ mùa hè (Mỹ 08/03 và 01/11, Úc 04/10), cuối năm, năm nhuận.
    expect(ra.congNgay).toEqual(['2026-03-08', '2026-03-09', '2026-11-02', '2027-01-01', '2028-02-29', '2026-06-30', '2026-10-05']);
  });
});

describe('Giờ tự sao lưu và "hôm nay đã có bản chưa" tính theo giờ Việt Nam ở mọi múi giờ của máy chủ', () => {
  // Mỗi ca: [nhãn, lúc đã có sẵn một bản (hoặc null), lúc bật lịch, giờ hẹn, số bản sau khi chờ, đầu tên bản mới nhất].
  const CA: [string, string | null, string, number, number, string | null][] = [
    // 02:30 ngày 01/07 giờ Việt Nam (19:30 UTC ngày 30/06; 12:30 ở Los Angeles; 09:30 ngày 01/07 ở Kiritimati).
    ['đã qua giờ hẹn 2 giờ', null, '2026-06-30T19:30:00.000Z', 2, 1, 'nq04-20260701-0230'],
    ['chưa tới giờ hẹn 3 giờ', null, '2026-06-30T19:30:00.000Z', 3, 0, null],
    // 23:59 ngày 30/06 giờ Việt Nam (16:59 UTC; 09:59 ở Los Angeles).
    ['giờ hẹn 23 giờ', null, '2026-06-30T16:59:00.000Z', 23, 1, 'nq04-20260630-2359'],
    // Bản có sẵn lúc 23:50 ngày 30/06 giờ Việt Nam; nay là 02:30 ngày 01/07: sang ngày mới của Việt Nam nên chụp tiếp
    // (theo UTC và theo Los Angeles thì hai lúc này vẫn cùng ngày 30/06).
    ['hôm qua (giờ Việt Nam) đã có bản', '2026-06-30T16:50:00.000Z', '2026-06-30T19:30:00.000Z', 2, 2, 'nq04-20260701-0230'],
    // Bản có sẵn lúc 16:30 ngày 30/06 giờ Việt Nam; nay là 23:30 cùng ngày: không chụp thêm
    // (theo Kiritimati thì hai lúc này đã khác ngày).
    ['hôm nay (giờ Việt Nam) đã có bản', '2026-06-30T09:30:00.000Z', '2026-06-30T16:30:00.000Z', 2, 1, 'nq04-20260630-1630'],
  ];
  const MA = [
    "import { datDongHo } from '@/core/thoi-gian';",
    "import { taoSaoLuuService } from '@/services/sao-luu-service';",
    "import { mkdirSync } from 'node:fs';",
    "import path from 'node:path';",
    'const cho = (ms: number): Promise<void> => new Promise((x) => setTimeout(x, ms));',
    // Đồng hồ thử: bắt đầu ở thời điểm cho trước rồi chạy tiếp như đồng hồ thật.
    'const datLuc = (s: string): void => { const moc = Date.now(); datDongHo(() => new Date(Date.parse(s) + (Date.now() - moc))); };',
    // Thư mục tạm nằm ngoài gói nên tệp được coi là CommonJS: không dùng await ở cấp ngoài cùng.
    'async function chinh(): Promise<void> {',
    'const ra: unknown[] = [];',
    'for (const [i, ca] of (JSON.parse(process.env.VAO_THU!) as [string, string | null, string, number][]).entries()) {',
    "  const goc = path.join(process.env.GOC_SAO_LUU!, 'ca-' + i);",
    '  mkdirSync(goc, { recursive: true });',
    '  const sv = taoSaoLuuService({ tepCsdl: process.env.TEP_THU!, thuMucTep: process.env.THU_MUC_TEP!, thuMucSaoLuu: goc });',
    "  if (ca[1] !== null) { datLuc(ca[1]); await sv.chup({ lyDo: 'lenh' }); }",
    '  datLuc(ca[2]);',
    '  const dung = sv.batLich({ gio: ca[3], choKhoiDongMs: 0, nhipMs: 20 });',
    '  for (let k = 0; k < 150 && (await sv.tinhTrang()).ds.length < (ca[1] === null ? 1 : 2); k++) await cho(20);',
    '  await cho(300);',
    '  await dung();',
    '  ra.push((await sv.tinhTrang()).ds.map((x) => [x.ten, x.lyDo, x.ketQua]));',
    '}',
    'datDongHo(null);',
    "console.log(JSON.stringify({ lech: [new Date('2026-01-15T12:00:00Z').getTimezoneOffset(), new Date('2026-07-15T12:00:00Z').getTimezoneOffset()], ra }));",
    '}',
    'chinh().catch((e: unknown) => { console.error(e); process.exit(1); });',
  ];

  it.each(MUI_GIO.slice(0, 4))('TZ=%s', (tz, lechThang1, lechThang7) => {
    const goc = thuMucMoi('sl-lich-mg');
    const ket = chay<{ lech: number[]; ra: [string, string, string][][] }>(`lich-${tz.replaceAll('/', '-')}`, MA, tz, {
      VAO_THU: JSON.stringify(CA.map(([nhan, truoc, luc, gio]) => [nhan, truoc, luc, gio])),
      GOC_SAO_LUU: goc,
      TEP_THU: bo.csdl.tep,
    });
    expect(ket.lech).toEqual([lechThang1, lechThang7]);
    for (const [i, [nhan, truoc, , , soBan, dauTen]] of CA.entries()) {
      const ds = ket.ra[i]!;
      expect(ds.length, `${tz}, ${nhan}: ${JSON.stringify(ds)}`).toBe(soBan);
      const tuDong = ds.filter((x) => x[1] === 'tu_dong');
      expect(tuDong.length, `${tz}, ${nhan}`).toBe(soBan - (truoc === null ? 0 : 1));
      if (tuDong.length > 0) {
        expect(tuDong[0]![0].startsWith(dauTen!), `${tz}, ${nhan}: ${tuDong[0]![0]}`).toBe(true);
        expect(tuDong[0]![2]).toBe('DAT');
      } else if (dauTen !== null) {
        expect(ds[0]![0].startsWith(dauTen), `${tz}, ${nhan}: ${ds[0]![0]}`).toBe(true);
      }
    }
  });
});

describe('Mã nguồn không dùng giờ của máy', () => {
  /** Mọi tệp .ts, .tsx dưới một thư mục của nq04/. */
  function tepNguon(thuMuc: string): string[] {
    const ra: string[] = [];
    const duyet = (p: string): void => {
      for (const ten of readdirSync(p)) {
        const day = path.join(p, ten);
        if (statSync(day).isDirectory()) duyet(day);
        else if (/\.tsx?$/.test(ten)) ra.push(day);
      }
    };
    duyet(path.join(GOC, thuMuc));
    return ra;
  }
  // Các hàm của Date đọc theo múi giờ của máy; new Date(năm, tháng, ...) cũng vậy.
  const GIO_MAY = /\.(getHours|getMinutes|getSeconds|getDate|getDay|getMonth|getFullYear|setHours|setMinutes|setDate|setMonth|setFullYear|getTimezoneOffset|toLocaleDateString|toLocaleTimeString|toDateString|toTimeString)\(|new Date\(\s*\d{4}\s*,|new Date\(\s*[a-zA-Z_.]+\s*,\s*[a-zA-Z_.0-9+ -]+[,)]/;

  it('máy chủ và tệp lệnh (src, scripts, prisma): không gọi hàm nào của Date đọc theo múi giờ máy', () => {
    const vi: string[] = [];
    for (const tep of [...tepNguon('src'), ...tepNguon('scripts'), ...tepNguon('prisma')]) {
      if (tep.includes(`${path.sep}generated${path.sep}`)) continue;
      readFileSync(tep, 'utf8')
        .split('\n')
        .forEach((dong, i) => {
          if (GIO_MAY.test(dong) && !dong.trim().startsWith('//') && !dong.trim().startsWith('*')) vi.push(`${path.relative(GOC, tep)}:${i + 1}`);
        });
    }
    expect(vi).toEqual([]);
  });

  it('trình duyệt (app): chỉ định dạng ngày giờ qua app/lib/dinh-dang.ts, tệp này ghi rõ múi giờ Asia/Ho_Chi_Minh', () => {
    const vi: string[] = [];
    for (const tep of tepNguon('app')) {
      const ten = path.relative(GOC, tep).split(path.sep).join('/');
      const chu = readFileSync(tep, 'utf8');
      chu.split('\n').forEach((dong, i) => {
        if (GIO_MAY.test(dong) && !dong.trim().startsWith('//')) vi.push(`${ten}:${i + 1}`);
      });
      if (ten !== 'app/lib/dinh-dang.ts' && /Intl\.DateTimeFormat|toLocaleString\(\s*['"][a-zA-Z-]+['"]\s*,\s*\{[^}]*(hour|day|month|year)/.test(chu)) vi.push(`${ten}: tự định dạng ngày giờ`);
    }
    expect(vi).toEqual([]);
    const dinhDang = readFileSync(path.join(GOC, 'app', 'lib', 'dinh-dang.ts'), 'utf8');
    expect(dinhDang).toMatch(/const MUI_GIO = 'Asia\/Ho_Chi_Minh';/);
    expect(dinhDang.match(/new Intl\.DateTimeFormat\(/g)).toHaveLength(1);
    expect(dinhDang).toMatch(/new Intl\.DateTimeFormat\('en-GB', \{\s*timeZone: MUI_GIO,/);
  });

  it('giờ tự sao lưu và tên bản sao lưu tính bằng phép cộng 7 giờ rồi đọc theo UTC', () => {
    const dichVu = readFileSync(path.join(GOC, 'src', 'services', 'sao-luu-service.ts'), 'utf8');
    expect(dichVu).toContain('const daToiGio = (d: Date): boolean => new Date(d.getTime() + 7 * GIO).getUTCHours() >= gio;');
    const loi = readFileSync(path.join(GOC, 'src', 'core', 'sao-luu.ts'), 'utf8');
    expect(loi).toContain('const s = new Date(d.getTime() + LECH_VN).toISOString();');
  });
});
