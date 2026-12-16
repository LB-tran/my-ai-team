/**
 * Middleware kiểm tra dữ liệu vào bằng zod. Kết quả đã parse lưu ở `res.locals.validated`
 * (Express 5: req.query chỉ đọc), lấy bằng `getBody/getQuery/getParams`.
 */
import type { RequestHandler, Response } from 'express';
import type { ZodType, z } from 'zod';
import { validationError } from '@/core/errors';
import type { ValidationIssue } from '@/core/errors';

type Validated = { body?: unknown; query?: unknown; params?: unknown };

type Spec = { body?: ZodType; query?: ZodType; params?: ZodType };

function pathOf(path: ReadonlyArray<PropertyKey>): string {
  return path.map((p) => String(p)).join('.');
}

type LooseIssue = {
  code: string;
  path: ReadonlyArray<PropertyKey>;
  message: string;
  input?: unknown;
  keys?: string[];
  minimum?: number | bigint;
  maximum?: number | bigint;
  origin?: string;
  expected?: string;
};

/** Dịch thông báo mặc định của zod sang tiếng Việt (thông báo tùy chỉnh bằng tiếng Việt giữ nguyên). */
function toIssues(issues: readonly LooseIssue[]): ValidationIssue[] {
  const out: ValidationIssue[] = [];
  const prefix = (p: ReadonlyArray<PropertyKey>): string => pathOf(p);
  for (const i of issues) {
    if (i.code === 'unrecognized_keys') {
      for (const k of i.keys ?? []) out.push({ path: prefix([...i.path, k]), message: 'Trường này không được phép.' });
      continue;
    }
    let message = i.message;
    const isDefaultEnglish = /^(Invalid|Too |Expected|Unrecognized|Input)/.test(message);
    if (isDefaultEnglish) {
      switch (i.code) {
        case 'invalid_type':
          message = /received undefined$/.test(i.message) ? 'Trường này là bắt buộc.' : 'Giá trị không đúng kiểu dữ liệu.';
          break;
        case 'too_small':
          message = i.origin === 'string' ? `Giá trị phải có tối thiểu ${String(i.minimum)} ký tự.` : i.origin === 'array' ? `Cần tối thiểu ${String(i.minimum)} phần tử.` : `Giá trị tối thiểu là ${String(i.minimum)}.`;
          break;
        case 'too_big':
          message = i.origin === 'string' ? `Giá trị tối đa ${String(i.maximum)} ký tự.` : i.origin === 'array' ? `Tối đa ${String(i.maximum)} phần tử.` : `Giá trị tối đa là ${String(i.maximum)}.`;
          break;
        case 'invalid_value':
          message = 'Giá trị không nằm trong danh sách cho phép.';
          break;
        default:
          message = 'Giá trị không hợp lệ.';
      }
    }
    out.push({ path: prefix(i.path), message });
  }
  return out;
}

/** Bỏ các khóa query rỗng (`?search=`) để coi như không truyền. */
function cleanQuery(q: unknown): unknown {
  if (!q || typeof q !== 'object') return {};
  return Object.fromEntries(Object.entries(q as Record<string, unknown>).filter(([, v]) => v !== ''));
}

/**
 * SEC-001 (13.13): PostgreSQL không lưu được U+0000. Duyệt (không đệ quy, an toàn với JSON lồng sâu) mọi chuỗi và
 * tên khóa trong `value`, trả path của chuỗi đầu tiên chứa NUL (hoặc null).
 */
function findNul(value: unknown, root: string): string | null {
  const stack: Array<{ v: unknown; path: string }> = [{ v: value, path: root }];
  while (stack.length > 0) {
    const { v, path } = stack.pop() as { v: unknown; path: string };
    if (typeof v === 'string') {
      if (v.includes('\u0000')) return path;
    } else if (Array.isArray(v)) {
      v.forEach((x, i) => stack.push({ v: x, path: `${path}.${i}` }));
    } else if (v !== null && typeof v === 'object') {
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        if (k.includes('\u0000')) return path;
        stack.push({ v: x, path: `${path}.${k}` });
      }
    }
  }
  return null;
}

export function validate(spec: Spec): RequestHandler {
  return (req, res, next) => {
    // Chạy cho mọi route dùng validate(), kể cả khi route không khai báo schema cho phần đó.
    for (const [name, input] of [['params', req.params], ['query', req.query], ['body', req.body]] as const) {
      const bad = findNul(input, name);
      if (bad) return next(validationError([{ path: bad, message: 'Giá trị chứa ký tự không hợp lệ.' }], 'Giá trị chứa ký tự không hợp lệ.'));
    }
    const issues: ValidationIssue[] = [];
    const validated: Validated = {};
    const run = (key: keyof Spec, input: unknown): void => {
      const schema = spec[key];
      if (!schema) return;
      const r = schema.safeParse(input);
      if (r.success) validated[key] = r.data;
      else issues.push(...toIssues(r.error.issues as unknown as LooseIssue[]));
    };
    run('params', req.params);
    run('query', cleanQuery(req.query));
    // Thân rỗng (POST không dữ liệu) coi như {}.
    run('body', req.body === undefined || req.body === null ? {} : req.body);
    if (issues.length > 0) return next(validationError(issues, issues[0]?.message));
    res.locals.validated = validated;
    return next();
  };
}

function get<T>(res: Response, key: keyof Validated): T {
  const v = (res.locals.validated as Validated | undefined)?.[key];
  if (v === undefined) throw new Error(`Chưa chạy validate() cho ${key}`);
  return v as T;
}
export const getBody = <S extends ZodType>(res: Response, _schema?: S): z.output<S> => get(res, 'body');
export const getQuery = <S extends ZodType>(res: Response, _schema?: S): z.output<S> => get(res, 'query');
export const getParams = <S extends ZodType>(res: Response, _schema?: S): z.output<S> => get(res, 'params');
