/**
 * Lớp gọi API cùng origin (tiền tố /api).
 *
 * - JSON, cookie phiên (`credentials: 'same-origin'`).
 * - Tự gắn `X-CSRF-Token` cho POST/PUT/PATCH/DELETE. Token chỉ giữ trong bộ nhớ (không localStorage).
 * - Lỗi luôn là `ApiError { status, code, message, details }` (message tiếng Việt, hiển thị được ngay).
 *
 * Ví dụ:
 *   const user = await api.get<User>('/users/abc');
 *   const page = await api.getPage<User>('/users', { page: 1, search: 'an' });   // { data, meta }
 *   const created = await api.post<CreateUserResult>('/users', body);
 *   await api.post<void>('/auth/logout');                                       // 204 -> undefined
 *   await api.download('/aggregation/periods/ID/export', { include: 'APPROVED' }, 'tong-hop.xlsx');
 */
import type { ApiErrorCode, Paginated } from './api-types';

export const API_BASE = '/api';

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode | (string & {});
  readonly details: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const NETWORK_ERROR_MESSAGE = 'Không kết nối được máy chủ. Vui lòng kiểm tra đường truyền và thử lại.';

/** Lấy thông báo hiển thị từ lỗi bất kỳ (ưu tiên message của server). */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.';
}

// ---------- CSRF (chỉ trong bộ nhớ) ----------
let csrfToken: string | null = null;
export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}
export function getCsrfToken(): string | null {
  return csrfToken;
}

// ---------- Móc xử lý toàn cục (do auth-context đăng ký) ----------
export type ApiEventHandlers = {
  /** Server trả 401 UNAUTHENTICATED ở bất kỳ lời gọi nào. */
  onUnauthenticated?: () => void;
  /** Server trả 403 PASSWORD_CHANGE_REQUIRED. */
  onPasswordChangeRequired?: () => void;
};
let handlers: ApiEventHandlers = {};
export function setApiEventHandlers(next: ApiEventHandlers): void {
  handlers = next;
}

// ---------- Query string ----------
export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export function buildQueryString(params?: object): string {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params as QueryParams)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

// ---------- Lõi ----------
type RequestOptions = {
  query?: object;
  body?: unknown;
  signal?: AbortSignal;
  /** Bỏ qua móc 401/PASSWORD_CHANGE_REQUIRED (dùng cho /auth/me lúc khởi động, /auth/login). */
  skipGlobalHandlers?: boolean;
};

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function defaultMessage(status: number): string {
  if (status === 401) return 'Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.';
  if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.';
  if (status === 404) return 'Không tìm thấy dữ liệu yêu cầu.';
  if (status === 429) return 'Thao tác quá nhanh. Vui lòng thử lại sau ít phút.';
  if (status >= 500) return 'Hệ thống đang gặp sự cố. Vui lòng thử lại sau.';
  return 'Yêu cầu không hợp lệ.';
}

async function fetchRaw(method: string, path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  let body: string | undefined;
  if (MUTATING.has(method)) {
    headers['Content-Type'] = 'application/json';
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
    body = JSON.stringify(options.body ?? {});
  }
  try {
    return await fetch(`${API_BASE}${path}${buildQueryString(options.query)}`, {
      method,
      headers,
      body,
      credentials: 'same-origin',
      cache: 'no-store',
      signal: options.signal,
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError(0, 'NETWORK_ERROR', NETWORK_ERROR_MESSAGE);
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  let code = 'INTERNAL_ERROR';
  let message = defaultMessage(response.status);
  let details: unknown;
  try {
    const json: unknown = await response.json();
    const error = (json as { error?: { code?: unknown; message?: unknown; details?: unknown } } | null)?.error;
    if (error) {
      if (typeof error.code === 'string') code = error.code;
      if (typeof error.message === 'string' && error.message) message = error.message;
      details = error.details;
    }
  } catch {
    /* thân phản hồi không phải JSON: dùng thông báo mặc định */
  }
  return new ApiError(response.status, code, message, details);
}

function notifyHandlers(error: ApiError, options: RequestOptions): void {
  if (options.skipGlobalHandlers) return;
  if (error.status === 401 && error.code === 'UNAUTHENTICATED') handlers.onUnauthenticated?.();
  else if (error.code === 'PASSWORD_CHANGE_REQUIRED') handlers.onPasswordChangeRequired?.();
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  try {
    return await response.json();
  } catch {
    throw new ApiError(response.status, 'INTERNAL_ERROR', 'Phản hồi từ máy chủ không đọc được.');
  }
}

async function request(method: string, path: string, options: RequestOptions = {}): Promise<unknown> {
  const response = await fetchRaw(method, path, options);
  if (!response.ok) {
    const error = await toApiError(response);
    notifyHandlers(error, options);
    throw error;
  }
  return readJson(response);
}

async function requestData<T>(method: string, path: string, options?: RequestOptions): Promise<T> {
  const json = (await request(method, path, options)) as { data?: T } | undefined;
  // 204 -> undefined
  return (json === undefined ? undefined : json.data) as T;
}

/** Tên tệp từ Content-Disposition (ưu tiên filename*), loại bỏ ký tự đường dẫn. */
export function parseContentDispositionFilename(header: string | null): string | null {
  if (!header) return null;
  let name: string | null = null;
  const star = /filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/i.exec(header);
  if (star?.[1]) {
    try {
      name = decodeURIComponent(star[1].trim());
    } catch {
      name = null;
    }
  }
  if (!name) {
    const plain = /filename\s*=\s*"([^"]+)"|filename\s*=\s*([^;]+)/i.exec(header);
    name = (plain?.[1] ?? plain?.[2] ?? '').trim() || null;
  }
  if (!name) return null;
  // eslint-disable-next-line no-control-regex
  const cleaned = name.replace(/[\\/\u0000-\u001f]/g, '_').replace(/^\.+/, '').trim();
  return cleaned || null;
}

async function download(
  path: string,
  query?: object,
  fallbackFilename = 'tai-xuong',
  options: Pick<RequestOptions, 'signal'> = {},
): Promise<string> {
  const response = await fetchRaw('GET', path, { query, signal: options.signal });
  if (!response.ok) {
    const error = await toApiError(response);
    notifyHandlers(error, {});
    throw error;
  }
  const blob = await response.blob();
  const filename = parseContentDispositionFilename(response.headers.get('Content-Disposition')) ?? fallbackFilename;
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
  return filename;
}

export const api = {
  /** GET trả `data`. */
  get: <T>(path: string, query?: object, options?: Pick<RequestOptions, 'signal' | 'skipGlobalHandlers'>) =>
    requestData<T>('GET', path, { query, ...options }),
  /** GET danh sách phân trang: trả nguyên `{ data, meta }`. */
  getPage: async <T>(path: string, query?: object, options?: Pick<RequestOptions, 'signal'>) =>
    (await request('GET', path, { query, ...options })) as Paginated<T>,
  post: <T = void>(path: string, body?: unknown, options?: Pick<RequestOptions, 'signal' | 'skipGlobalHandlers'>) =>
    requestData<T>('POST', path, { body, ...options }),
  put: <T = void>(path: string, body?: unknown, options?: Pick<RequestOptions, 'signal'>) =>
    requestData<T>('PUT', path, { body, ...options }),
  patch: <T = void>(path: string, body?: unknown, options?: Pick<RequestOptions, 'signal'>) =>
    requestData<T>('PATCH', path, { body, ...options }),
  delete: <T = void>(path: string, options?: Pick<RequestOptions, 'signal'>) =>
    requestData<T>('DELETE', path, { ...options }),
  /** Tải tệp (GET -> blob -> tải xuống). Trả về tên tệp đã dùng. */
  download,
};
