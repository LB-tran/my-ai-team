/**
 * NHÓM 10 (tiếp) — LỖI NỘI BỘ 500 (ARCHITECTURE.md mục 7.1, 8.9):
 * lỗi không lường trước phải trả INTERNAL_ERROR chung chung, KHÔNG lộ thông điệp nội bộ / stack / SQL,
 * chi tiết chỉ nằm ở log phía máy chủ, và tiến trình vẫn phục vụ tiếp.
 *
 * Giả lập lỗi bằng cách thay repository lĩnh vực (vi.mock) — không sửa mã tính năng.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

const INTERNAL_DETAIL = 'CHI_TIET_NOI_BO_91827 postgresql://bnc:mat-khau-gia@db.noi-bo:5432/bnc SELECT * FROM "User"';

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
