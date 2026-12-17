/**
 * NHÓM 8 — XUẤT EXCEL (ARCHITECTURE.md mục 6.5, 8.10, 13.7).
 *  - header tải tệp đúng, tệp là ZIP/XLSX hợp lệ có 3 sheet, số liệu khớp tổng hợp;
 *  - chống formula injection: không ô chữ nào bắt đầu bằng = + - @ tab CR (kể cả dạng full-width), không có thẻ <f>;
 *  - tên tệp do server sinh, không chịu ảnh hưởng từ đầu vào (kể cả CR/LF trong mã biểu mẫu).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { Response } from 'supertest';
import { actorOf, driveReport, makeIndicator, makePeriod, makeTemplate, makeUnit, prisma, reportOf, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';
import { allStrings, readXlsx } from '../helpers/xlsx';
import type { Workbook } from '../helpers/xlsx';

const app = makeApp();
const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const DANGEROUS = /^[=+\-@\t\r\n＝＋－＠]/;

let w: World;
let sViewer: Sess;
let sOfficer: Sess;
let sA: Sess;
let tplId: string;
let febId: string;
let indS: string;
let indN: string;

const binary = (res: NodeJS.ReadableStream, cb: (err: Error | null, body: Buffer) => void): void => {
  const chunks: Buffer[] = [];
  res.on('data', (c: Buffer) => chunks.push(c));
  res.on('end', () => cb(null, Buffer.concat(chunks)));
};
const download = (url: string, sess: Sess | null = sViewer): Promise<Response> =>
  call(app, 'GET', url, { sess })
    .buffer(true)
    .parse(binary as never) as unknown as Promise<Response>;

const sheet = (wb: Workbook, name: string) => {
  const s = wb.sheets.find((x) => x.name === name);
  if (!s) throw new Error(`Thiếu sheet ${name}; có: ${wb.sheets.map((x) => x.name).join(', ')}`);
  return s;
};
/** Tìm dòng dữ liệu theo giá trị cột "Mã" (cột B). */
const rowByCode = (rows: Array<Array<string | number | null>>, code: string) => rows.find((r) => r[1] === code);

const NAMES = {
  unitA: '=HYPERLINK("http://evil.example","bam vao day")',
  unitB: '+1+1',
  unitBCode: '-2+3',
  unitC: '@SUM(1+1)',
  unitD: '＝1+1',
  unitE: '\t=1+1',
  indS: "=cmd|' /C calc'!A0",
  indSLabel: '-1',
  indN: '＋2＋2',
  template: '=1+1 & "x"',
};

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  const officer = actorOf(w.officer);
  const unitD = await makeUnit(w.k2.id, { code: 'DV_D', name: 'Đơn vị D', sortOrder: 4 });
  const unitE = await makeUnit(w.k2.id, { code: 'DV_E', name: 'Đơn vị E', sortOrder: 5 });
  indS = (await makeIndicator(w.field.id, { code: 'S', name: 'Chỉ tiêu S', aggregation: 'SUM', sortOrder: 10 })).id;
  indN = (await makeIndicator(w.field.id, { code: 'N', name: 'Chỉ tiêu N', aggregation: 'NONE', sortOrder: 20 })).id;
  const tpl = await makeTemplate({ code: 'BM_XUAT', name: 'Biểu mẫu xuất', periodType: 'MONTH', indicators: [{ id: indS, isRequired: true, sortOrder: 10 }, { id: indN, isRequired: false, sortOrder: 20 }], unitTypeIds: [w.k1.id, w.k2.id] });
  tplId = tpl.id;
  const jan = await makePeriod(tplId, officer, { year: 2026, index: 1 });
  const feb = await makePeriod(tplId, officer, { year: 2026, index: 2 });
  febId = feb.id;
  const put = async (periodId: string, unitId: string, user: typeof w.userA, status: 'DRAFT' | 'SUBMITTED' | 'APPROVED', s: number, n?: number) =>
    driveReport((await reportOf(periodId, unitId)).id, { [indS]: s, ...(n === undefined ? {} : { [indN]: n }) }, status, { unit: actorOf(user), reviewer: officer });
  await put(jan.id, w.unitA.id, w.userA, 'APPROVED', 3);
  await put(feb.id, w.unitA.id, w.userA, 'APPROVED', 10, 5);
  await put(feb.id, w.unitB.id, w.userB, 'SUBMITTED', 20, 7);
  await put(feb.id, w.unitC.id, w.userC, 'APPROVED', 5);

  // Cài tên/mã nguy hiểm (mã không tạo được qua API vì schema chỉ nhận [A-Z0-9_-] → ghi thẳng CSDL).
  await prisma.unit.update({ where: { id: w.unitA.id }, data: { name: NAMES.unitA } });
  await prisma.unit.update({ where: { id: w.unitB.id }, data: { name: NAMES.unitB, code: NAMES.unitBCode } });
  await prisma.unit.update({ where: { id: w.unitC.id }, data: { name: NAMES.unitC } });
  await prisma.unit.update({ where: { id: unitD.id }, data: { name: NAMES.unitD } });
  await prisma.unit.update({ where: { id: unitE.id }, data: { name: NAMES.unitE } });
  await prisma.indicator.update({ where: { id: indS }, data: { name: NAMES.indS, unitLabel: NAMES.indSLabel } });
  await prisma.indicator.update({ where: { id: indN }, data: { name: NAMES.indN } });
  await prisma.reportTemplate.update({ where: { id: tplId }, data: { name: NAMES.template } });

  sViewer = await sessionFor(w.viewer);
  sOfficer = await sessionFor(w.officer);
  sA = await sessionFor(w.userA);
  await prisma.auditLog.deleteMany();
});

describe('Xuất tổng hợp một kỳ', () => {
  it('header tải tệp đúng; tệp là XLSX hợp lệ với đúng 3 sheet', async () => {
    const res = await download(`/api/aggregation/periods/${febId}/export`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe(XLSX);
    // Tên tệp là token ASCII an toàn nên header có thể ở dạng không nháy (RFC 6266).
    expect(res.headers['content-disposition']).toMatch(/^attachment; filename="?tong-hop-BM_XUAT-2026-02-\d{8}-\d{4}\.xlsx"?$/);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    const buf = res.body as Buffer;
    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(buf.subarray(0, 4).toString('latin1')).toBe('PK\u0003\u0004');
    expect(Number(res.headers['content-length'])).toBe(buf.length);

    const wb = readXlsx(buf);
    expect(wb.files).toContain('[Content_Types].xml');
    expect(wb.files).toContain('xl/workbook.xml');
    expect(wb.sheets.map((s) => s.name)).toEqual(['Tổng hợp', 'Chi tiết theo đơn vị', 'Tiến độ']);
    for (const s of wb.sheets) expect(s.cells.length).toBeGreaterThan(5);
    // Không macro / liên kết ngoài / nội dung nhúng.
    expect(wb.files.some((f) => /vbaProject|externalLink|embeddings|\.bin$/i.test(f))).toBe(false);
  });

  it('số liệu trong tệp khớp kết quả tổng hợp (mặc định chỉ báo cáo đã duyệt); ô số là kiểu số', async () => {
    const wb = readXlsx((await download(`/api/aggregation/periods/${febId}/export`)).body as Buffer);
    const tong = sheet(wb, 'Tổng hợp');
    expect(tong.rows[0]![0]).toBe('BAN NỘI CHÍNH TỈNH ỦY THANH HÓA');
    expect(tong.rows[2]![0]).toBe('Phạm vi số liệu: Chỉ báo cáo đã duyệt. Số báo cáo được tính: 2/5.');
    const header = tong.rows.find((r) => r[0] === 'STT')!;
    expect(header).toEqual(['STT', 'Mã', 'Chỉ tiêu', 'Đơn vị tính', 'Tổng hợp', 'Số báo cáo có số liệu', 'Kỳ trước', 'Cùng kỳ năm trước']);
    // S: A 10 + C 5 = 15 (B đang chờ duyệt không tính); 2 báo cáo; kỳ trước (tháng 1) = 3; cùng kỳ năm trước: trống.
    const s = rowByCode(tong.rows, 'S')!;
    expect(s[4]).toBe(15);
    expect(s[5]).toBe(2);
    expect(s[6]).toBe(3);
    expect(s[7] ?? null).toBeNull();
    // N (không tổng hợp): ô tổng để trống.
    const n = rowByCode(tong.rows, 'N')!;
    expect(n[4] ?? null).toBeNull();
    expect(n[5]).toBe(1);
    const totalCell = tong.cells.find((c) => c.ref === `E${tong.rows.indexOf(s) + 1}`)!;
    expect(totalCell.type).toBe('number');

    // Sheet chi tiết LUÔN theo đơn vị (mục 13.7).
    const chiTiet = sheet(wb, 'Chi tiết theo đơn vị');
    const h2 = chiTiet.rows.find((r) => r[0] === 'STT')!;
    expect(h2.slice(0, 5)).toEqual(['STT', 'Mã', 'Chỉ tiêu', 'Đơn vị tính', 'Tổng hợp']);
    expect(h2.slice(5)).toEqual([`'${NAMES.unitA}`, `'${NAMES.unitB}`, `'${NAMES.unitC}`, `'${NAMES.unitD}`, `'${NAMES.unitE}`]);
    const s2 = rowByCode(chiTiet.rows, 'S')!;
    expect([s2[4], s2[5], s2[6] ?? null, s2[7], s2[8] ?? null, s2[9] ?? null]).toEqual([15, 10, null, 5, null, null]);
    const n2 = rowByCode(chiTiet.rows, 'N')!;
    expect([n2[4] ?? null, n2[5], n2[6] ?? null]).toEqual([null, 5, null]);

    // Sheet tiến độ: mỗi đơn vị một dòng, đúng trạng thái.
    const tienDo = sheet(wb, 'Tiến độ');
    const h3 = tienDo.rows.find((r) => r[0] === 'STT')!;
    expect(h3).toEqual(['STT', 'Mã đơn vị', 'Đơn vị', 'Trạng thái', 'Nộp muộn', 'Thời điểm gửi', 'Thời điểm duyệt/trả']);
    const body = tienDo.rows.slice(tienDo.rows.indexOf(h3) + 1).map((r) => [r[1], r[3]]);
    expect(body).toEqual([
      ['DV_A', 'Đã duyệt'],
      [`'${NAMES.unitBCode}`, 'Đã gửi'],
      ['DV_C', 'Đã duyệt'],
      ['DV_D', 'Chưa nhập'],
      ['DV_E', 'Chưa nhập'],
    ]);
  });

  it('include=SUBMITTED_AND_APPROVED: tính thêm báo cáo đã gửi', async () => {
    const wb = readXlsx((await download(`/api/aggregation/periods/${febId}/export?include=SUBMITTED_AND_APPROVED`)).body as Buffer);
    const tong = sheet(wb, 'Tổng hợp');
    expect(tong.rows[2]![0]).toBe('Phạm vi số liệu: Báo cáo đã gửi và đã duyệt. Số báo cáo được tính: 3/5.');
    expect(rowByCode(tong.rows, 'S')![4]).toBe(35);
    const s2 = rowByCode(sheet(wb, 'Chi tiết theo đơn vị').rows, 'S')!;
    expect([s2[4], s2[5], s2[6], s2[7]]).toEqual([35, 10, 20, 5]);
  });

  it('lọc unitTypeId: chỉ đơn vị thuộc khối xuất hiện ở cả ba sheet', async () => {
    const wb = readXlsx((await download(`/api/aggregation/periods/${febId}/export?unitTypeId=${w.k1.id}`)).body as Buffer);
    expect(rowByCode(sheet(wb, 'Tổng hợp').rows, 'S')![4]).toBe(10);
    const h2 = sheet(wb, 'Chi tiết theo đơn vị').rows.find((r) => r[0] === 'STT')!;
    expect(h2.slice(5)).toEqual([`'${NAMES.unitA}`, `'${NAMES.unitB}`]);
    const tienDo = sheet(wb, 'Tiến độ');
    const h3 = tienDo.rows.find((r) => r[0] === 'STT')!;
    expect(tienDo.rows.slice(tienDo.rows.indexOf(h3) + 1)).toHaveLength(2);
  });
});

describe('Chống formula injection (mục 6.5, 8.10)', () => {
  const urls = (): string[] => [
    `/api/aggregation/periods/${febId}/export?include=SUBMITTED_AND_APPROVED`,
    `/api/aggregation/range/export?templateId=${tplId}&year=2026&fromIndex=1&toIndex=2&include=SUBMITTED_AND_APPROVED`,
  ];

  it('không sheet nào chứa công thức (<f>) hay ô kiểu công thức', async () => {
    for (const url of urls()) {
      const wb = readXlsx((await download(url)).body as Buffer);
      for (const s of wb.sheets) {
        expect(s.xml, `${url} / ${s.name}`).not.toMatch(/<f[\s>/]/);
        expect(s.cells.filter((c) => c.formula !== null)).toEqual([]);
        expect(s.xml).not.toMatch(/\bt="(e|b|d)"/);
      }
    }
  });

  it('KHÔNG ô chữ nào bắt đầu bằng = + - @ tab CR LF (kể cả dạng full-width) — tất cả đã được thêm tiền tố \'', async () => {
    for (const url of urls()) {
      const wb = readXlsx((await download(url)).body as Buffer);
      const strings = allStrings(wb);
      expect(strings.length).toBeGreaterThan(20);
      const offending = strings.filter((s) => DANGEROUS.test(s));
      expect(offending, url).toEqual([]);
    }
  });

  it('mọi giá trị nguy hiểm đã cài đều có mặt ở dạng đã vô hiệu hóa (tiền tố \') và không còn ở dạng gốc', async () => {
    const wb = readXlsx((await download(urls()[0]!)).body as Buffer);
    const strings = new Set(allStrings(wb));
    for (const raw of [NAMES.unitA, NAMES.unitB, NAMES.unitBCode, NAMES.unitC, NAMES.unitD, NAMES.unitE, NAMES.indS, NAMES.indSLabel, NAMES.indN]) {
      expect(strings.has(`'${raw}`), `thiếu dạng đã vô hiệu của ${JSON.stringify(raw)}`).toBe(true);
      expect(strings.has(raw), `còn dạng gốc ${JSON.stringify(raw)}`).toBe(false);
    }
    // Dòng tiêu đề ghép từ tên biểu mẫu (bắt đầu bằng "=") cũng phải được vô hiệu hóa.
    const title = sheet(wb, 'Tổng hợp').rows[1]![0] as string;
    expect(title).toBe(`'${NAMES.template} — Tháng 2/2026`);
  });

  it('tên chứa ký tự XML đặc biệt không phá cấu trúc tệp và giữ nguyên nội dung', async () => {
    const tricky = 'A & B <script>alert(1)</script> "nháy" \'đơn\' ]]>';
    await prisma.unit.update({ where: { id: w.unitC.id }, data: { name: tricky } });
    try {
      const res = await download(`/api/aggregation/periods/${febId}/export`);
      expect(res.status).toBe(200);
      const wb = readXlsx(res.body as Buffer);
      expect(allStrings(wb)).toContain(tricky);
      for (const s of wb.sheets) expect(s.xml).not.toContain('<script>');
    } finally {
      await prisma.unit.update({ where: { id: w.unitC.id }, data: { name: NAMES.unitC } });
    }
  });
});

describe('Xuất lũy kế', () => {
  it('header, 3 sheet, cột "Kỳ" ở sheet tiến độ, số cộng dồn đúng', async () => {
    const res = await download(`/api/aggregation/range/export?templateId=${tplId}&year=2026&fromIndex=1&toIndex=2`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe(XLSX);
    expect(res.headers['content-disposition']).toMatch(/^attachment; filename="?luy-ke-BM_XUAT-2026-1-2-\d{8}-\d{4}\.xlsx"?$/);
    const wb = readXlsx(res.body as Buffer);
    expect(wb.sheets.map((s) => s.name)).toEqual(['Tổng hợp', 'Chi tiết theo đơn vị', 'Tiến độ']);
    const tong = sheet(wb, 'Tổng hợp');
    expect(tong.rows.find((r) => r[0] === 'STT')).toEqual(['STT', 'Mã', 'Chỉ tiêu', 'Đơn vị tính', 'Tổng hợp', 'Số báo cáo có số liệu', 'Ghi chú']);
    // S đã duyệt: tháng 1 (A 3) + tháng 2 (A 10 + C 5) = 18.
    expect(rowByCode(tong.rows, 'S')![4]).toBe(18);
    expect(rowByCode(tong.rows, 'N')![6]).toBe('Không tổng hợp');
    const tienDo = sheet(wb, 'Tiến độ');
    const h = tienDo.rows.find((r) => r[0] === 'STT')!;
    expect(h[1]).toBe('Kỳ');
    const body = tienDo.rows.slice(tienDo.rows.indexOf(h) + 1);
    expect(body).toHaveLength(10);
    expect(new Set(body.map((r) => r[1]))).toEqual(new Set(['Tháng 1/2026', 'Tháng 2/2026']));
  });

  it('tham số sai → 400 JSON (không phải tệp); biểu mẫu/kỳ không tồn tại → 404 JSON', async () => {
    const bad = await call(app, 'GET', `/api/aggregation/range/export?templateId=${tplId}&year=2026&fromIndex=3&toIndex=1`, { sess: sViewer });
    expect(bad.status).toBe(400);
    expect(errorCode(bad)).toBe('VALIDATION_ERROR');
    expect(bad.headers['content-type']).toMatch(/^application\/json/);
    expect(bad.headers['content-disposition']).toBeUndefined();
    const missing = await call(app, 'GET', '/api/aggregation/periods/khong-ton-tai/export', { sess: sViewer });
    expect(missing.status).toBe(404);
    expect(errorCode(missing)).toBe('NOT_FOUND');
    expect(missing.headers['content-disposition']).toBeUndefined();
    const noTpl = await call(app, 'GET', '/api/aggregation/range/export?templateId=x&year=2026&fromIndex=1&toIndex=2', { sess: sViewer });
    expect(noTpl.status).toBe(404);
  });
});

describe('Tên tệp do server sinh; phân quyền; nhật ký', () => {
  it('tham số tên tệp từ client bị từ chối (query strict)', async () => {
    for (const q of ['filename=evil.exe', 'name=..%2F..%2Fetc%2Fpasswd', 'groupBy=UNIT_TYPE']) {
      const res = await call(app, 'GET', `/api/aggregation/periods/${febId}/export?${q}`, { sess: sViewer });
      expect(res.status, q).toBe(400);
      expect(errorCode(res)).toBe('VALIDATION_ERROR');
    }
  });

  it('mã biểu mẫu chứa ký tự nguy hiểm (../, nháy kép, CR/LF) không lọt vào header: tên tệp chỉ gồm ký tự ASCII an toàn', async () => {
    await prisma.reportTemplate.update({ where: { id: tplId }, data: { code: '../x"\r\nSet-Cookie: a=b' } });
    try {
      for (const url of [`/api/aggregation/periods/${febId}/export`, `/api/aggregation/range/export?templateId=${tplId}&year=2026&fromIndex=1&toIndex=2`]) {
        const res = await download(url);
        expect(res.status).toBe(200);
        const cd = res.headers['content-disposition'] as string;
        const name = /^attachment; filename="?([^";]+)"?$/.exec(cd)?.[1];
        expect(name, cd).toBeDefined();
        expect(name).toMatch(/^[A-Za-z0-9_-]+\.xlsx$/);
        expect(name).not.toContain('..');
        expect(res.headers['set-cookie']).toBeUndefined();
        expect(Object.keys(res.headers)).not.toContain('a');
      }
    } finally {
      await prisma.reportTemplate.update({ where: { id: tplId }, data: { code: 'BM_XUAT' } });
    }
  });

  it('đơn vị → 403 FORBIDDEN; chưa đăng nhập → 401; không trả tệp', async () => {
    for (const url of [`/api/aggregation/periods/${febId}/export`, `/api/aggregation/range/export?templateId=${tplId}&year=2026&fromIndex=1&toIndex=2`]) {
      const unit = await call(app, 'GET', url, { sess: sA });
      expect(unit.status).toBe(403);
      expect(errorCode(unit)).toBe('FORBIDDEN');
      expect(unit.headers['content-disposition']).toBeUndefined();
      const anon = await call(app, 'GET', url);
      expect(anon.status).toBe(401);
      expect(errorCode(anon)).toBe('UNAUTHENTICATED');
    }
  });

  it('mỗi lần xuất thành công ghi ĐÚNG 1 nhật ký aggregation.export; xuất thất bại không ghi', async () => {
    await prisma.auditLog.deleteMany();
    const a = await download(`/api/aggregation/periods/${febId}/export?include=SUBMITTED_AND_APPROVED`, sOfficer);
    expect(a.status).toBe(200);
    let logs = await prisma.auditLog.findMany();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ action: 'aggregation.export', actorId: w.officer.id, entityType: 'ReportPeriod', entityId: febId });
    const detail = logs[0]!.detail as { kind: string; include: string; filename: string };
    expect(detail.kind).toBe('PERIOD');
    expect(detail.include).toBe('SUBMITTED_AND_APPROVED');
    expect((a.headers['content-disposition'] as string).replace(/"/g, '')).toBe(`attachment; filename=${detail.filename}`);

    const b = await download(`/api/aggregation/range/export?templateId=${tplId}&year=2026&fromIndex=1&toIndex=2`);
    expect(b.status).toBe(200);
    logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'asc' } });
    expect(logs).toHaveLength(2);
    expect(logs[1]).toMatchObject({ action: 'aggregation.export', actorId: w.viewer.id, entityType: 'ReportTemplate', entityId: tplId });

    await call(app, 'GET', `/api/aggregation/periods/${febId}/export`, { sess: sA });
    await call(app, 'GET', '/api/aggregation/periods/khong-ton-tai/export', { sess: sViewer });
    await call(app, 'GET', `/api/aggregation/periods/${febId}/export?include=SAI`, { sess: sViewer });
    expect(await prisma.auditLog.count()).toBe(2);
  });
});
