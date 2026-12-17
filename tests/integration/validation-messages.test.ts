/**
 * INFO-03 (kiểm toán lần 1) — thông báo kiểm tra dữ liệu phân biệt "thiếu trường" với "sai kiểu dữ liệu".
 * Trước khi sửa: giá trị sai kiểu (số thay cho chuỗi, null, mảng…) cũng báo "Trường này là bắt buộc.".
 * Kiểm tra thêm: thông báo luôn bằng tiếng Việt, không lộ thông điệp tiếng Anh mặc định của zod.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { call, makeApp } from '../helpers/http';

const app = makeApp();
let w: World;
let sOfficer: Sess;
const REQUIRED = 'Trường này là bắt buộc.';
const WRONG_TYPE = 'Giá trị không đúng kiểu dữ liệu.';
type Err = { error: { code: string; message: string; details: Array<{ path: string; message: string }> } };
const detailsOf = (body: unknown) => (body as Err).error.details;

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sOfficer = await sessionFor(w.officer);
});

describe('INFO-03 — thông báo "bắt buộc" chỉ dùng khi THIẾU trường', () => {
  it('thiếu trường → "Trường này là bắt buộc." cho đúng từng trường thiếu', async () => {
    const one = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code: 'VM1' } });
    expect(one.status).toBe(400);
    expect(one.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: REQUIRED, details: [{ path: 'name', message: REQUIRED }] } });
    const none = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: {} });
    expect(detailsOf(none.body)).toEqual([
      { path: 'code', message: REQUIRED },
      { path: 'name', message: REQUIRED },
    ]);
  });

  it.each([
    ['null', null],
    ['số', 5],
    ['boolean', true],
    ['mảng', ['a']],
    ['đối tượng', { a: 1 }],
  ])('trường có mặt nhưng sai kiểu (%s) → "Giá trị không đúng kiểu dữ liệu.", KHÔNG báo "bắt buộc"', async (_name, value) => {
    const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code: 'VM2', name: value } });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: WRONG_TYPE, details: [{ path: 'name', message: WRONG_TYPE }] } });
  });

  it('kết hợp thiếu + sai kiểu trong cùng một yêu cầu: mỗi trường nhận đúng thông báo của mình (kể cả ở đăng nhập)', async () => {
    const mixed = await call(app, 'POST', '/api/fields', { sess: sOfficer, body: { code: true } });
    expect(detailsOf(mixed.body)).toEqual([
      { path: 'code', message: WRONG_TYPE },
      { path: 'name', message: REQUIRED },
    ]);
    const login = await request(app).post('/api/auth/login').send({ username: 5 });
    expect(login.status).toBe(400);
    expect(detailsOf(login.body)).toEqual([
      { path: 'username', message: WRONG_TYPE },
      { path: 'password', message: REQUIRED },
    ]);
    const loginEmpty = await request(app).post('/api/auth/login').send({});
    expect(detailsOf(loginEmpty.body)).toEqual([
      { path: 'username', message: REQUIRED },
      { path: 'password', message: REQUIRED },
    ]);
  });

  it('thông báo tùy chỉnh của schema vẫn được ưu tiên; phần tử lồng trong mảng báo đúng đường dẫn', async () => {
    const period = await call(app, 'POST', '/api/periods', { sess: sOfficer, body: { templateId: w.template.id, year: '2026', index: null } });
    expect(period.status).toBe(400);
    expect(detailsOf(period.body)).toEqual([
      { path: 'year', message: 'Năm phải là số nguyên.' },
      { path: 'index', message: 'Thứ tự kỳ phải là số nguyên.' },
      { path: 'dueAt', message: REQUIRED },
    ]);
    const tpl = await call(app, 'PUT', `/api/templates/${w.template.id}/indicators`, {
      sess: sOfficer,
      body: { items: [{ indicatorId: w.indReq.id, sortOrder: 10, isRequired: true }, { indicatorId: 7, sortOrder: 20, isRequired: true }, { sortOrder: 30, isRequired: false }] },
    });
    expect(tpl.status).toBe(400);
    expect(detailsOf(tpl.body)).toEqual([
      { path: 'items.1.indicatorId', message: WRONG_TYPE },
      { path: 'items.2.indicatorId', message: REQUIRED },
    ]);
  });

  it('không thông báo nào lộ nguyên văn tiếng Anh mặc định của zod hoặc giá trị người dùng gửi', async () => {
    const marker = 'GIA-TRI-NGUOI-DUNG-5521';
    const bodies: unknown[] = [
      {},
      { code: 1, name: 2 },
      { code: 'x'.repeat(40), name: '' },
      { code: 'VM3', name: 'x', sortOrder: 'abc' },
      { code: 'VM3', name: 'x', sortOrder: -1 },
      { code: 'VM3', name: 'x', isActive: 'yes' },
      { code: 'VM3', name: 'x', [marker]: marker },
      { code: marker.toLowerCase() + ' !', name: [marker] },
    ];
    for (const body of bodies) {
      const res = await call(app, 'POST', '/api/fields', { sess: sOfficer, body });
      expect(res.status).toBe(400);
      for (const d of detailsOf(res.body)) {
        expect(d.message, JSON.stringify(d)).not.toMatch(/^(Invalid|Too |Expected|Unrecognized|Input|Required)/);
        expect(d.message).not.toMatch(/received|expected string|undefined|zod/i);
        expect(d.message).not.toContain(marker);
      }
      expect((res.body as Err).error.message).not.toContain(marker);
    }
  });
});
