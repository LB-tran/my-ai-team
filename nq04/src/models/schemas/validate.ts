// Kiểm dữ liệu vào bằng zod. Kết quả đã parse nằm ở res.locals.validated (Express 5: req.query chỉ đọc).
import type { RequestHandler, Response } from 'express';
import { z } from 'zod';
import type { ZodType } from 'zod';
import { validationError } from '@/core/errors';
import { hienSo } from '@/core/so';
import type { ValidationIssue } from '@/core/errors';

type Phan = 'params' | 'query' | 'body';
export interface KhuonVao {
  params?: ZodType;
  query?: ZodType;
  /** false: thân không phải JSON (tệp tải lên), bỏ qua. */
  body?: ZodType | false;
  /** Bỏ tên khóa bọc ngoài khỏi đường dẫn lỗi của thân, ví dụ "nguong": "nguong.cao.boiSo" thành "cao.boiSo". */
  boTienTo?: string;
}

// Không khai báo thì không nhận khóa nào.
const rong = z.strictObject({});

type LoiZod = {
  code: string;
  path: ReadonlyArray<PropertyKey>;
  message: string;
  keys?: string[];
  minimum?: number | bigint;
  maximum?: number | bigint;
  origin?: string;
};

const noi = (p: ReadonlyArray<PropertyKey>): string => p.map(String).join('.');

// Dịch thông báo mặc định của zod; thông báo tiếng Việt tự đặt được giữ nguyên.
function sangLoi(ds: readonly LoiZod[]): ValidationIssue[] {
  const ra: ValidationIssue[] = [];
  for (const i of ds) {
    if (i.code === 'unrecognized_keys') {
      for (const k of i.keys ?? []) ra.push({ path: noi([...i.path, k]), message: 'Trường này không được phép.' });
      continue;
    }
    let message = i.message;
    if (/^(Invalid|Too |Expected|Unrecognized|Input)/.test(message)) {
      if (i.code === 'invalid_type') {
        message = /received undefined$/.test(message) ? 'Trường này là bắt buộc.' : 'Giá trị không đúng kiểu dữ liệu.';
      } else if (i.code === 'too_small') {
        message = i.origin === 'string' ? 'Trường này không được để trống.' : `Giá trị tối thiểu là ${hienSo(Number(i.minimum))}.`;
      } else if (i.code === 'too_big') {
        message = i.origin === 'string' ? `Tối đa ${hienSo(Number(i.maximum))} ký tự.` : `Giá trị tối đa là ${hienSo(Number(i.maximum))}.`;
      } else if (i.code === 'invalid_value') {
        message = 'Giá trị không nằm trong danh sách cho phép.';
      } else {
        message = 'Giá trị không hợp lệ.';
      }
    }
    ra.push({ path: noi(i.path), message });
  }
  return ra;
}

// Tìm ký tự U+0000 trong mọi chuỗi và tên khóa (không đệ quy, an toàn với JSON lồng sâu).
function timNul(giaTri: unknown, goc: string): string | null {
  const ngan: { v: unknown; path: string }[] = [{ v: giaTri, path: goc }];
  while (ngan.length > 0) {
    const { v, path } = ngan.pop()!;
    if (typeof v === 'string') {
      if (v.includes('\u0000')) return path;
    } else if (v !== null && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (k.includes('\u0000')) return path;
        ngan.push({ v: x, path: `${path}.${k}` });
      }
    }
  }
  return null;
}

// Khóa query để trống (?tuKhoa=) coi như không truyền.
const gonQuery = (q: unknown): unknown =>
  q && typeof q === 'object' ? Object.fromEntries(Object.entries(q).filter(([, v]) => v !== '')) : {};

export function validate(khuon: KhuonVao = {}): RequestHandler {
  return (req, res, next) => {
    const vao: [Phan, unknown, ZodType | false | undefined][] = [
      ['params', req.params, khuon.params],
      ['query', gonQuery(req.query), khuon.query ?? rong],
      ['body', req.body ?? {}, khuon.body ?? rong],
    ];
    const ra: Partial<Record<Phan, unknown>> = {};
    const loi: ValidationIssue[] = [];
    for (const [ten, dauVao, schema] of vao) {
      if (schema === false) continue;
      const nul = timNul(ten === 'query' ? req.query : dauVao, ten);
      if (nul) {
        const cau = 'Giá trị chứa ký tự không hợp lệ.';
        return next(validationError([{ path: nul, message: cau }], cau));
      }
      if (!schema) continue;
      const r = schema.safeParse(dauVao);
      if (r.success) ra[ten] = r.data;
      else {
        const tienTo = ten === 'body' && khuon.boTienTo ? `${khuon.boTienTo}.` : null;
        for (const l of sangLoi(r.error.issues as unknown as LoiZod[])) {
          loi.push(tienTo && l.path.startsWith(tienTo) ? { ...l, path: l.path.slice(tienTo.length) } : l);
        }
      }
    }
    if (loi.length > 0) return next(validationError(loi));
    res.locals.validated = ra;
    return next();
  };
}

function lay<T>(res: Response, ten: Phan): T {
  const v = (res.locals.validated as Partial<Record<Phan, unknown>> | undefined)?.[ten];
  if (v === undefined) throw new Error(`Chưa chạy validate() cho ${ten}`);
  return v as T;
}
export const layThan = <S extends ZodType>(res: Response, _s: S): z.output<S> => lay(res, 'body');
export const layQuery = <S extends ZodType>(res: Response, _s: S): z.output<S> => lay(res, 'query');
export const layThamSo = <S extends ZodType>(res: Response, _s: S): z.output<S> => lay(res, 'params');
