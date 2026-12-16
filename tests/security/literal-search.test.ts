/**
 * QUYẾT ĐỊNH 13.20 (xử lý INFO-02) — từ khóa tìm kiếm và bộ lọc tiền tố được so khớp THEO NGHĨA ĐEN:
 * `%`, `_` (ký tự đại diện của LIKE) và `\` (ký tự escape) không còn tác dụng đặc biệt.
 * Kiểm tra trên PostgreSQL thật qua API: tìm đơn vị, chỉ tiêu, người dùng và bộ lọc `action` của nhật ký.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { makeIndicator, makeUnit, makeUser, prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, errorCode, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sAdmin: Sess;

type Listed = { data: Array<{ code?: string; username?: string; action?: string }>; meta?: { total: number } };
const enc = encodeURIComponent;
const unitCodes = async (term: string) => {
  const res = await call(app, 'GET', `/api/units?search=${enc(term)}&pageSize=100`, { sess: sAdmin });
  expect(res.status, `units ${JSON.stringify(term)}`).toBe(200);
  return (res.body as Listed).data.map((x) => x.code!).sort();
};
const indicatorCodes = async (term: string) => {
  const res = await call(app, 'GET', `/api/indicators?search=${enc(term)}`, { sess: sAdmin });
  expect(res.status, `indicators ${JSON.stringify(term)}`).toBe(200);
  return (res.body as Listed).data.map((x) => x.code!).sort();
};
const usernames = async (term: string) => {
  const res = await call(app, 'GET', `/api/users?search=${enc(term)}&pageSize=100`, { sess: sAdmin });
  expect(res.status, `users ${JSON.stringify(term)}`).toBe(200);
  return (res.body as Listed).data.map((x) => x.username!).sort();
};
const auditActions = async (action: string) => {
  const res = await call(app, 'GET', `/api/audit-logs?action=${enc(action)}&pageSize=100`, { sess: sAdmin });
  expect(res.status, `audit ${JSON.stringify(action)}`).toBe(200);
  const body = res.body as Listed;
  return { total: body.meta!.total, actions: [...new Set(body.data.map((x) => x.action!))].sort() };
};

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);

  // Đơn vị: mã KHÔNG chứa gạch dưới để phép thử `_` có ý nghĩa.
  await makeUnit(w.k1.id, { code: 'PHANTRAM', name: 'Đơn vị đạt 100% kế hoạch' });
  await makeUnit(w.k1.id, { code: 'GACHDUOI', name: 'Tổ a_b liên ngành' });
  await makeUnit(w.k1.id, { code: 'AXB', name: 'Tổ axb liên ngành' });
  await makeUnit(w.k1.id, { code: 'CHEONGUOC', name: 'Phòng a\\b', shortName: 'P.a\\b' });
  await makeUnit(w.k1.id, { code: 'THUONG', name: 'Đơn vị bình thường' });

  await makeIndicator(w.field.id, { code: 'PCT1', name: 'Tỷ lệ đạt 100% kế hoạch' });
  await makeIndicator(w.field.id, { code: 'GD1', name: 'Nhóm a_b' });
  await makeIndicator(w.field.id, { code: 'AXB1', name: 'Nhóm axb' });
  await makeIndicator(w.field.id, { code: 'CHEO1', name: 'Nhóm a\\b' });
  await makeIndicator(w.field.id, { code: 'THUONG1', name: 'Chỉ tiêu bình thường' });

  await makeUser('BNC_VIEWER', { username: 'tk.phantram', fullName: 'Đạt 100% chỉ tiêu' });
  await makeUser('BNC_VIEWER', { username: 'tk.gachduoi', fullName: 'Tổ a_b công tác' });
  await makeUser('BNC_VIEWER', { username: 'tk.axb', fullName: 'Tổ axb công tác' });
  await makeUser('BNC_VIEWER', { username: 'tk.cheo', fullName: 'Phòng a\\b' });
  await prisma.user.update({ where: { username: 'tk.axb' }, data: { email: 'a_b@example.test' } });
});

describe('13.20 — tìm kiếm đơn vị / chỉ tiêu / người dùng theo nghĩa đen', () => {
  it('`%` chỉ khớp bản ghi thật sự chứa dấu phần trăm (trước đây khớp TẤT CẢ)', async () => {
    expect(await unitCodes('%')).toEqual(['PHANTRAM']);
    expect(await indicatorCodes('%')).toEqual(['PCT1']);
    expect(await usernames('%')).toEqual(['tk.phantram']);
    expect(await unitCodes('100%')).toEqual(['PHANTRAM']);
    expect(await indicatorCodes('0% kế')).toEqual(['PCT1']);
    for (const term of ['%%', 'a%b', '%a%', 'Đơn%vị', '100%%']) {
      expect(await unitCodes(term), term).toEqual([]);
      expect(await indicatorCodes(term), term).toEqual([]);
      expect(await usernames(term), term).toEqual([]);
    }
  });

  it('`_` chỉ khớp dấu gạch dưới thật (trước đây khớp một ký tự bất kỳ)', async () => {
    // `a_b` khớp "a_b", KHÔNG khớp "axb".
    expect(await unitCodes('a_b')).toEqual(['GACHDUOI']);
    expect(await indicatorCodes('a_b')).toEqual(['GD1']);
    // Người dùng: họ tên "Tổ a_b…" và email "a_b@…" (của tk.axb) — cả hai đều chứa a_b theo nghĩa đen.
    expect(await usernames('a_b')).toEqual(['tk.axb', 'tk.gachduoi']);
    expect(await usernames('a_b công')).toEqual(['tk.gachduoi']);
    // Không phân biệt hoa thường vẫn hoạt động sau khi escape.
    expect(await unitCodes('A_B')).toEqual(['GACHDUOI']);
    // `_` đơn lẻ: chỉ các bản ghi có gạch dưới ở mã/tên; bản ghi không có gạch dưới không xuất hiện.
    const units = await unitCodes('_');
    expect(units).toEqual(['DV_A', 'DV_B', 'DV_C', 'GACHDUOI']);
    const inds = await indicatorCodes('_');
    expect(inds).toEqual(['CT_OPT', 'CT_REQ', 'GD1']);
    expect(await usernames('_')).toEqual(['tk.axb', 'tk.gachduoi']);
    for (const term of ['T_ axb', '___', 'DV__', 'a_x']) expect(await unitCodes(term), term).toEqual([]);
  });

  it('`\\` chỉ khớp dấu gạch chéo ngược thật; không gây lỗi "LIKE pattern must not end with escape character"', async () => {
    expect(await unitCodes('\\')).toEqual(['CHEONGUOC']);
    expect(await unitCodes('a\\b')).toEqual(['CHEONGUOC']);
    expect(await unitCodes('P.a\\')).toEqual(['CHEONGUOC']);
    expect(await indicatorCodes('\\')).toEqual(['CHEO1']);
    expect(await indicatorCodes('a\\')).toEqual(['CHEO1']);
    expect(await usernames('\\')).toEqual(['tk.cheo']);
    for (const term of ['\\%', '\\_', '\\\\', 'a\\\\b', '\\a', 'ab\\']) {
      expect(await unitCodes(term), term).toEqual([]);
      expect(await indicatorCodes(term), term).toEqual([]);
      expect(await usernames(term), term).toEqual([]);
    }
  });

  it('tìm kiếm thông thường (tiếng Việt có dấu, không phân biệt hoa thường, theo mã) không bị ảnh hưởng', async () => {
    expect(await unitCodes('bình thường')).toEqual(['THUONG']);
    expect(await unitCodes('BÌNH THƯỜNG')).toEqual(['THUONG']);
    expect(await unitCodes('gachduoi')).toEqual(['GACHDUOI']);
    expect(await unitCodes('dv_a')).toEqual(['DV_A']);
    expect(await indicatorCodes('ct_req')).toEqual(['CT_REQ']);
    expect(await indicatorCodes('Chỉ tiêu bình')).toEqual(['THUONG1']);
    expect(await usernames('TK.PHAN')).toEqual(['tk.phantram']);
    expect(await usernames('  tk.cheo  ')).toEqual(['tk.cheo']);
    expect((await unitCodes('')).length).toBeGreaterThanOrEqual(8); // từ khóa rỗng = không lọc
  });

  it('từ khóa kết hợp ký tự đại diện với mẫu SQLi vẫn chỉ là chuỗi thường', async () => {
    for (const term of ["%' OR '1'='1", "_' UNION SELECT NULL--", "\\'; DROP TABLE \"Unit\";--", "%';--"]) {
      expect(await unitCodes(term), term).toEqual([]);
      expect(await indicatorCodes(term), term).toEqual([]);
      expect(await usernames(term), term).toEqual([]);
    }
    expect(await prisma.unit.count()).toBe(8);
  });
});

describe('13.20 — bộ lọc `action` của nhật ký (tiền tố khi kết thúc bằng dấu chấm)', () => {
  beforeAll(async () => {
    // Tạo các bản ghi nhật ký thật với nhiều mã hành động (có và không có gạch dưới).
    expect((await call(app, 'POST', '/api/fields', { sess: sAdmin, body: { code: 'LS1', name: 'Lĩnh vực tìm kiếm' } })).status).toBe(201);
    expect((await call(app, 'POST', '/api/unit-types', { sess: sAdmin, body: { code: 'KLS', name: 'Khối tìm kiếm' } })).status).toBe(201);
    expect((await call(app, 'PATCH', `/api/units/${w.unitC.id}`, { sess: sAdmin, body: { address: 'Số 1' } })).status).toBe(200);
    const victim = await prisma.user.findUniqueOrThrow({ where: { username: 'tk.cheo' } });
    expect((await call(app, 'POST', `/api/users/${victim.id}/reset-password`, { sess: sAdmin, body: {} })).status).toBe(200);
    expect((await call(app, 'POST', `/api/users/${victim.id}/unlock`, { sess: sAdmin, body: {} })).status).toBe(200);
  });

  it('tiền tố hợp lệ vẫn hoạt động: "unit.", "unit_type.", "user."', async () => {
    expect((await auditActions('unit.')).actions).toEqual(['unit.update']);
    expect((await auditActions('unit_type.')).actions).toEqual(['unit_type.create']);
    expect((await auditActions('user.')).actions).toEqual(['user.reset_password', 'user.unlock']);
    expect((await auditActions('field.')).actions).toEqual(['field.create']);
    expect((await auditActions('user.reset_password')).actions).toEqual(['user.reset_password']);
  });

  it('`%` và `_` trong tiền tố không còn là ký tự đại diện', async () => {
    const all = await call(app, 'GET', '/api/audit-logs?pageSize=100', { sess: sAdmin });
    expect((all.body as Listed).meta!.total).toBeGreaterThanOrEqual(5);
    // Trước khi sửa: "%." khớp mọi hành động; "u%." và "u___." khớp unit./user.; "unit_type." khớp cả "unitXtype.".
    for (const action of ['%.', 'u%.', '%e.', 'u___.', '____.', 'unit%.', 'un_t.', 'user.reset%.', '_ser.']) {
      expect(await auditActions(action), action).toEqual({ total: 0, actions: [] });
    }
    // Gạch dưới thật trong tiền tố chỉ khớp gạch dưới thật.
    expect((await auditActions('unit_type.')).actions).toEqual(['unit_type.create']);
    expect(await auditActions('unit.type.')).toEqual({ total: 0, actions: [] });
  });

  it('`\\` trong bộ lọc không gây lỗi; giá trị không kết thúc bằng dấu chấm được so khớp CHÍNH XÁC (không dùng LIKE)', async () => {
    for (const action of ['\\.', 'unit\\.', '\\\\.', '\\', 'unit\\', '%', '_', 'unit%', 'unit_', 'UNIT.']) {
      const res = await call(app, 'GET', `/api/audit-logs?action=${enc(action)}`, { sess: sAdmin });
      expect(res.status, action).toBe(200);
      expect((res.body as Listed).meta!.total, action).toBe(0);
    }
    const tooLong = await call(app, 'GET', `/api/audit-logs?action=${'a'.repeat(65)}`, { sess: sAdmin });
    expect(tooLong.status).toBe(400);
    expect(errorCode(tooLong)).toBe('VALIDATION_ERROR');
  });
});
