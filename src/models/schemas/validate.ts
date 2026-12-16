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
          message = i.input === undefined ? 'Trường này là bắt buộc.' : 'Giá trị không đúng kiểu dữ liệu.';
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

export function validate(spec: Spec): RequestHandler {
  return (req, res, next) => {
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
