/**
 * Lớp gọi máy chủ cùng nguồn (tiền tố /api), theo ARCHITECTURE.md mục 7.1 và 8.2.
 *
 * - Cookie phiên đi kèm; tự gắn `X-CSRF-Token` cho yêu cầu thay đổi dữ liệu.
 * - Token CSRF chỉ nằm trong bộ nhớ.
 * - Lỗi luôn là `ApiError { status, code, message, details }`, `message` hiện được ngay.
 */

export const API_BASE = '/api';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface TrangDuLieu<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number };
}

const CAU_MAT_MANG = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';

export function thongDiepLoi(loi: unknown): string {
  if (loi instanceof ApiError) return loi.message;
  return 'Có lỗi xảy ra. Thử lại sau ít phút.';
}

let csrfToken: string | null = null;
export function datCsrfToken(token: string | null): void {
  csrfToken = token;
}

export interface XuLyChung {
  /** Máy chủ trả 401 UNAUTHENTICATED. */
  matPhien?: () => void;
  /** Máy chủ trả 403 PASSWORD_CHANGE_REQUIRED. */
  phaiDoiMatKhau?: () => void;
}
let xuLyChung: XuLyChung = {};
export function datXuLyChung(x: XuLyChung): void {
  xuLyChung = x;
}

interface TuyChon {
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  /** Thân gửi nguyên dạng tệp, kèm header riêng. */
  tep?: { noiDung: Blob; headers: Record<string, string> };
  signal?: AbortSignal;
  /** Không kích hoạt xử lý chung 401/403 (dùng cho đăng nhập, /auth/me, đăng xuất). */
  boQuaXuLyChung?: boolean;
}

function chuoiTruyVan(query: TuyChon['query']): string {
  const p = new URLSearchParams();
  for (const [khoa, giaTri] of Object.entries(query ?? {})) {
    if (giaTri !== undefined && giaTri !== '') p.set(khoa, String(giaTri));
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

function cauMacDinh(status: number): string {
  if (status === 401) return 'Phiên làm việc đã hết. Đăng nhập lại.';
  if (status === 403) return 'Tài khoản không có quyền thực hiện thao tác này.';
  if (status === 404) return 'Không tìm thấy dữ liệu.';
  if (status === 413) return 'Tệp hoặc dữ liệu gửi lên quá lớn.';
  if (status === 429) return 'Thao tác quá nhiều lần. Chờ ít phút rồi thử lại.';
  if (status >= 500) return 'Hệ thống gặp lỗi. Thử lại sau hoặc báo quản trị.';
  return 'Không thực hiện được. Tải lại trang rồi thử lại.';
}

async function docLoi(res: Response): Promise<ApiError> {
  let code = res.status === 429 ? 'RATE_LIMITED' : 'INTERNAL_ERROR';
  let message = cauMacDinh(res.status);
  let details: unknown;
  try {
    const json = (await res.json()) as { error?: { code?: unknown; message?: unknown; details?: unknown } } | null;
    const e = json?.error;
    if (e) {
      if (typeof e.code === 'string') code = e.code;
      if (typeof e.message === 'string' && e.message) message = e.message;
      details = e.details;
    }
  } catch {
    /* thân không phải JSON: giữ câu mặc định */
  }
  return new ApiError(res.status, code, message, details);
}

async function goi(method: 'GET' | 'POST', path: string, tc: TuyChon = {}): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  let body: BodyInit | undefined;
  if (method === 'POST') {
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
    if (tc.tep) {
      Object.assign(headers, tc.tep.headers);
      body = tc.tep.noiDung;
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(tc.body ?? {});
    }
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}${chuoiTruyVan(tc.query)}`, {
      method,
      headers,
      body,
      credentials: 'same-origin',
      cache: 'no-store',
      signal: tc.signal,
    });
  } catch (nguyenNhan) {
    if (nguyenNhan instanceof DOMException && nguyenNhan.name === 'AbortError') throw nguyenNhan;
    throw new ApiError(0, 'NETWORK_ERROR', CAU_MAT_MANG);
  }
  if (!res.ok) {
    const loi = await docLoi(res);
    if (!tc.boQuaXuLyChung) {
      if (loi.status === 401 && loi.code === 'UNAUTHENTICATED') xuLyChung.matPhien?.();
      else if (loi.code === 'PASSWORD_CHANGE_REQUIRED') xuLyChung.phaiDoiMatKhau?.();
    }
    throw loi;
  }
  return res;
}

async function docJson(res: Response): Promise<unknown> {
  if (res.status === 204) return undefined;
  try {
    return await res.json();
  } catch {
    throw new ApiError(res.status, 'INTERNAL_ERROR', 'Không đọc được trả lời của máy chủ. Thử lại sau.');
  }
}

async function duLieu<T>(res: Response): Promise<T> {
  const json = (await docJson(res)) as { data?: T } | undefined;
  return (json === undefined ? undefined : json.data) as T;
}

function tenTepTuHeader(header: string | null): string | null {
  const khop = /filename\s*=\s*"?([^";]+)"?/i.exec(header ?? '');
  const ten = khop?.[1]?.replace(/[\\/]/g, '_').trim();
  return ten || null;
}

type TuyChonDoc = Pick<TuyChon, 'query' | 'signal' | 'boQuaXuLyChung'>;

export const api = {
  get: async <T>(path: string, tc?: TuyChonDoc) => duLieu<T>(await goi('GET', path, tc)),
  getTrang: async <T>(path: string, tc?: TuyChonDoc) => (await docJson(await goi('GET', path, tc))) as TrangDuLieu<T>,
  post: async <T = void>(path: string, body?: unknown, tc?: Pick<TuyChon, 'boQuaXuLyChung'>) =>
    duLieu<T>(await goi('POST', path, { body, ...tc })),
  guiTep: async <T>(path: string, noiDung: Blob, headers: Record<string, string>) =>
    duLieu<T>(await goi('POST', path, { tep: { noiDung, headers } })),
  /** POST rồi tải tệp trả về: blob → liên kết tạm → hủy. */
  taiTep: async (path: string, tenMacDinh: string): Promise<void> => {
    const res = await goi('POST', path);
    let blob: Blob;
    try {
      blob = await res.blob();
    } catch {
      throw new ApiError(0, 'NETWORK_ERROR', CAU_MAT_MANG);
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = tenTepTuHeader(res.headers.get('Content-Disposition')) ?? tenMacDinh;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
