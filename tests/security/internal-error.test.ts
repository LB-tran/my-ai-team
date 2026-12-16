/**
 * NHÓM 10 (tiếp) — LỖI NỘI BỘ 500 (ARCHITECTURE.md mục 7.1, 8.9):
 * lỗi không lường trước phải trả INTERNAL_ERROR chung chung, KHÔNG lộ thông điệp nội bộ / stack / SQL,
 * chi tiết chỉ nằm ở log phía máy chủ, và tiến trình vẫn phục vụ tiếp.
 *
 * Giả lập lỗi bằng cách thay repository lĩnh vực (vi.mock) — không sửa mã tính năng.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const INTERNAL_DETAIL = 'CHI_TIET_NOI_BO_91827 postgresql://bnc:mat-khau-gia@db.noi-bo:5432/bnc SELECT * FROM "User"';

/** Lỗi mà `listUnitTypes` (repository loại đơn vị) sẽ ném ở lần gọi kế tiếp — dùng cho các test 13.14. */
const control = vi.hoisted(() => ({ next: undefined as { value: unknown } | undefined }));

vi.mock('@/models/repositories/unit-type-repository', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/models/repositories/unit-type-repository')>();
  return {
    ...original,
    listUnitTypes: async (...args: Parameters<typeof original.listUnitTypes>) => {
      if (control.next) throw control.next.value;
      return original.listUnitTypes(...args);
    },
  };
});

vi.mock('@/models/repositories/field-repository', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/models/repositories/field-repository')>();
  return {
    ...original,
    // Lỗi bất đồng bộ (promise bị từ chối) — Express 5 phải chuyển tới errorHandler.
    listFields: async () => {
      throw new Error(INTERNAL_DETAIL);
    },
    // Lỗi đồng bộ, không phải đối tượng Error.
    createField: () => {
      throw { toString: () => INTERNAL_DETAIL, secret: INTERNAL_DETAIL };
    },
    // Lỗi mang trường giống AppError nhưng KHÔNG phải AppError → không được tin.
    updateField: async () => {
      const err = new Error(INTERNAL_DETAIL) as Error & { code: string; httpStatus: number; expose: boolean; details: unknown };
      err.code = 'FORBIDDEN';
      err.httpStatus = 200;
      err.expose = true;
      err.details = [{ path: 'x', message: INTERNAL_DETAIL }];
      throw err;
    },
  };
});

import { prisma, resetDb, seedWorld, sessionFor } from '../helpers/db';
import type { Sess, World } from '../helpers/db';
import { NO_STATIC, call, makeApp } from '../helpers/http';

const GENERIC = { error: { code: 'INTERNAL_ERROR', message: 'Có lỗi hệ thống. Vui lòng thử lại sau.' } };
const app = makeApp();
let w: World;
let sAdmin: Sess;

beforeAll(async () => {
  await resetDb();
  w = await seedWorld();
  sAdmin = await sessionFor(w.admin);
});

beforeEach(() => {
  control.next = undefined;
});

describe('Lỗi nội bộ không lộ chi tiết', () => {
  it.each([
    ['GET', '/api/fields', undefined],
    ['POST', '/api/fields', { code: 'ERR_1', name: 'Lỗi' }],
  ] as const)('%s %s → 500 INTERNAL_ERROR chung chung', async (method, url, body) => {
    const res = await call(app, method, url, { sess: sAdmin, body });
    expect(res.status).toBe(500);
    expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(res.body).toEqual(GENERIC);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    for (const leak of ['CHI_TIET_NOI_BO', 'postgresql://', 'mat-khau-gia', 'SELECT', 'stack', 'node_modules', '.ts:', 'at ']) {
      expect(res.text.includes(leak), `lộ "${leak}"`).toBe(false);
    }
  });

  it('lỗi tự gắn code/httpStatus/details giả dạng AppError vẫn bị coi là lỗi nội bộ', async () => {
    const res = await call(app, 'PATCH', `/api/fields/${w.field.id}`, { sess: sAdmin, body: { name: 'Đổi tên' } });
    expect(res.status).toBe(500);
    expect(res.body).toEqual(GENERIC);
    expect(res.text).not.toContain('CHI_TIET_NOI_BO');
  });

  it('sau lỗi 500, ứng dụng vẫn phục vụ bình thường và không có thay đổi dữ liệu / nhật ký', async () => {
    const fields = await prisma.field.count();
    const audits = await prisma.auditLog.count();
    for (let i = 0; i < 5; i++) expect((await call(app, 'POST', '/api/fields', { sess: sAdmin, body: { code: `ERR_${i}`, name: 'Lỗi' } })).status).toBe(500);
    expect((await call(app, 'GET', '/api/auth/me', { sess: sAdmin })).status).toBe(200);
    expect((await call(app, 'GET', '/api/indicators', { sess: sAdmin })).status).toBe(200);
    expect(await prisma.field.count()).toBe(fields);
    expect(await prisma.auditLog.count()).toBe(audits);
  });

  it('chi tiết lỗi được ghi ở log máy chủ (mức error) nhưng log không chứa cookie/token của request', async () => {
    const lines: string[] = [];
    vi.stubEnv('LOG_LEVEL', 'info');
    vi.resetModules();
    const spy = vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
      lines.push(String(chunk));
      return true;
    }) as never);
    try {
      const { createApp } = await import('@/api/app');
      const logged = createApp({ staticDir: NO_STATIC, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });
      const res = await call(logged, 'GET', '/api/fields?isActive=true', { sess: sAdmin });
      expect(res.status).toBe(500);
      expect(res.body).toEqual(GENERIC);
      await new Promise((r) => setTimeout(r, 30));
      const text = lines.join('');
      const entries = text
        .split('\n')
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => JSON.parse(l) as { level: number; err?: { message?: string } });
      // Có ít nhất một dòng mức error (50) mang thông điệp nội bộ để vận hành chẩn đoán.
      expect(entries.some((e) => e.level >= 50 && String(e.err?.message ?? '').includes('CHI_TIET_NOI_BO_91827'))).toBe(true);
      for (const secret of [sAdmin.token, sAdmin.csrf, 'bnc_sid']) expect(text.includes(secret)).toBe(false);
    } finally {
      spy.mockRestore();
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

// ---------------------------------------------------------------------------------------------
/**
 * QUYẾT ĐỊNH 13.14 (xử lý SEC-002): lỗi KHÔNG phải AppError nhưng mang `status`/`statusCode` số trong 400–499
 * → 400 VALIDATION_ERROR "Yêu cầu không hợp lệ." (không lộ err.message, không log mức error).
 * Mọi lỗi còn lại vẫn phải là 500 INTERNAL_ERROR + log mức error — bản sửa không được "nuốt" lỗi 5xx thật.
 */
describe('13.14 — phân loại lỗi theo status của lỗi (errorHandler)', () => {
  const GENERIC_400 = { error: { code: 'VALIDATION_ERROR', message: 'Yêu cầu không hợp lệ.', details: [] } };
  const withProps = (props: Record<string, unknown>): Error => Object.assign(new Error(INTERNAL_DETAIL), props);
  const hit = () => call(app, 'GET', '/api/unit-types', { sess: sAdmin });
  const LEAKS = ['CHI_TIET_NOI_BO', 'postgresql://', 'mat-khau-gia', 'SELECT', 'stack', 'node_modules', '.ts:'];

  it('đối chứng: không giả lập lỗi thì endpoint trả 200', async () => {
    expect((await hit()).status).toBe(200);
  });

  it.each([
    ['status 400', { status: 400 }],
    ['status 404', { status: 404 }],
    ['status 413', { status: 413 }],
    ['status 418', { status: 418 }],
    ['status 499', { status: 499 }],
    ['statusCode 400 (không có status)', { statusCode: 400 }],
    ['statusCode 415', { statusCode: 415 }],
    ['status 400 kèm expose=true và type lạ', { status: 400, expose: true, type: 'khong.biet' }],
  ])('lỗi mang %s → 400 VALIDATION_ERROR chung; thông điệp nội bộ không lộ ra ngoài', async (_name, props) => {
    control.next = { value: withProps(props) };
    const res = await hit();
    expect(res.status).toBe(400);
    expect(res.body).toEqual(GENERIC_400);
    expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(res.headers['cache-control']).toBe('no-store');
    for (const leak of LEAKS) expect(res.text.includes(leak), `lộ "${leak}"`).toBe(false);
  });

  it.each([
    ['status 500', withProps({ status: 500 })],
    ['status 503', withProps({ status: 503 })],
    ['status 399', withProps({ status: 399 })],
    ['status 600', withProps({ status: 600 })],
    ['status 200', withProps({ status: 200 })],
    ['status 0', withProps({ status: 0 })],
    ['status -404', withProps({ status: -404 })],
    ['status là chuỗi "400"', withProps({ status: '400' })],
    ['status NaN', withProps({ status: Number.NaN })],
    ['status null, statusCode là chuỗi', withProps({ status: null, statusCode: '404' })],
    ['status 500 nhưng statusCode 404 (status được ưu tiên)', withProps({ status: 500, statusCode: 404 })],
    ['httpStatus 404 (trường của AppError, không phải status)', withProps({ httpStatus: 404, code: 'NOT_FOUND', expose: true })],
    ['không có status', new Error(INTERNAL_DETAIL)],
    ['lỗi là chuỗi', INTERNAL_DETAIL],
    ['lỗi là số 404', 404],
    ['lỗi là null', null],
    ['đối tượng thường { message }', { message: INTERNAL_DETAIL }],
    ['lỗi kiểu Prisma (code P2002, không status)', withProps({ code: 'P2002', clientVersion: '7', meta: { target: ['code'] } })],
    ['lỗi kiểu pg (code 22021, severity ERROR)', withProps({ code: '22021', severity: 'ERROR', routine: 'report_invalid_encoding' })],
  ])('%s → vẫn là 500 INTERNAL_ERROR chung chung (không bị hạ thành 4xx)', async (_name, thrown) => {
    control.next = { value: thrown };
    const res = await hit();
    expect(res.status).toBe(500);
    expect(res.body).toEqual(GENERIC);
    for (const leak of LEAKS) expect(res.text.includes(leak), `lộ "${leak}"`).toBe(false);
  });

  it('log máy chủ: lỗi 4xx của framework KHÔNG ghi mức error; lỗi 5xx thật VẪN ghi mức error kèm chi tiết', async () => {
    const lines: string[] = [];
    vi.stubEnv('LOG_LEVEL', 'info');
    vi.resetModules();
    const spy = vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
      lines.push(String(chunk));
      return true;
    }) as never);
    const entries = () =>
      lines
        .join('')
        .split('\n')
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => JSON.parse(l) as { level: number; err?: { message?: string }; res?: { statusCode?: number }; req?: { url?: string } });
    try {
      const { createApp } = await import('@/api/app');
      const logged = createApp({ staticDir: NO_STATIC, rateLimit: { login: { limit: 100_000 }, general: { limit: 1_000_000 } } });

      // (1) URI hỏng thật (Express ném URIError status 400) và thân nén hỏng thật.
      expect((await call(logged, 'GET', '/api/users/%E0%A4%A', { sess: sAdmin })).status).toBe(400);
      // (2) Lỗi nội bộ mang status 404.
      control.next = { value: withProps({ status: 404 }) };
      expect((await call(logged, 'GET', '/api/unit-types', { sess: sAdmin })).status).toBe(400);
      await new Promise((r) => setTimeout(r, 30));
      expect(entries().filter((e) => e.level >= 50)).toEqual([]);
      // Yêu cầu vẫn được ghi ở log truy cập (dưới mức error) → không mất dấu vết.
      expect(entries().some((e) => e.res?.statusCode === 400 && e.level < 50)).toBe(true);

      // (3) Lỗi 5xx thật: vẫn có dòng mức error kèm thông điệp để chẩn đoán.
      control.next = { value: withProps({ status: 503 }) };
      expect((await call(logged, 'GET', '/api/unit-types', { sess: sAdmin })).status).toBe(500);
      await new Promise((r) => setTimeout(r, 30));
      expect(entries().some((e) => e.level >= 50 && String(e.err?.message ?? '').includes('CHI_TIET_NOI_BO_91827'))).toBe(true);
      const text = lines.join('');
      for (const secret of [sAdmin.token, sAdmin.csrf, 'bnc_sid']) expect(text.includes(secret)).toBe(false);
    } finally {
      spy.mockRestore();
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
