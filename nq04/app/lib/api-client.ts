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
  /** Máy chủ dặn chờ bao lâu (header `Retry-After`); undefined khi không dặn. */
  readonly choMs: number | undefined;

  constructor(status: number, code: string, message: string, details?: unknown, choMs?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.choMs = choMs;
  }
}

/** Khi máy chủ không nói rõ phải chờ bao lâu. */
const CHO_MAC_DINH_MS = 60_000;
/* `Retry-After` có thể do lớp đứng trước gửi: kẹp lại, để không hẹn giờ quá sức chứa của trình duyệt (thì chạy ngay)
   và không im nhiều ngày. */
const CHO_IT_NHAT_MS = 1_000;
const CHO_LAU_NHAT_MS = 15 * 60_000;

/** Số giây của `Retry-After` → mili giây đã kẹp; undefined khi không phải số hữu hạn lớn hơn 0. */
function choTuHeader(header: string | null): number | undefined {
  const giay = Number(header ?? '');
  if (!Number.isFinite(giay) || giay <= 0) return undefined;
  return Math.min(Math.max(giay * 1000, CHO_IT_NHAT_MS), CHO_LAU_NHAT_MS);
}

/** Máy chủ từ chối vì gọi quá nhiều hay đang bận (429): không phải lỗi, chờ rồi làm lại. */
export const biGioiHan = (loi: unknown): boolean => loi instanceof ApiError && loi.status === 429;

/** Bị máy chủ giới hạn (429) thì còn phải chờ bao lâu trước khi tự gọi lại; 0 khi không phải lỗi đó. */
export function choTheoMayChu(loi: unknown): number {
  return loi instanceof ApiError && loi.status === 429 ? (loi.choMs ?? CHO_MAC_DINH_MS) : 0;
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
  return new ApiError(res.status, code, message, details, choTuHeader(res.headers?.get('Retry-After') ?? null));
}

/** Hết phiên, phải đổi mật khẩu: xử lý một chỗ cho mọi lệnh gọi. */
function xuLyLoiChung(loi: ApiError): void {
  if (loi.status === 401 && loi.code === 'UNAUTHENTICATED') xuLyChung.matPhien?.();
  else if (loi.code === 'PASSWORD_CHANGE_REQUIRED') xuLyChung.phaiDoiMatKhau?.();
}

type PhuongThuc = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function goi(method: PhuongThuc, path: string, tc: TuyChon = {}): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  let body: BodyInit | undefined;
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;
  if (method === 'POST' || method === 'PUT' || (method === 'DELETE' && tc.body !== undefined)) {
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
    if (!tc.boQuaXuLyChung) xuLyLoiChung(loi);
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

/** Ưu tiên `filename*=UTF-8''...` (tên có dấu), sau đó mới tới `filename=`. */
function tenTepTuHeader(header: string | null): string | null {
  const h = header ?? '';
  let ten: string | undefined;
  const coDau = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(h)?.[1];
  if (coDau) {
    try {
      ten = decodeURIComponent(coDau.trim());
    } catch {
      /* mã hóa hỏng: dùng tên thường */
    }
  }
  ten ??= /filename\s*=\s*"?([^";]+)"?/i.exec(h)?.[1];
  return ten?.replace(/[\\/]/g, '_').trim() || null;
}

/** Trả lời là tệp: blob → liên kết tạm → hủy. Lỗi (401, 404...) đã được `goi` xử lý như mọi lệnh. */
async function taiXuong(method: 'GET' | 'POST', path: string, tenMacDinh: string): Promise<void> {
  const res = await goi(method, path);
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
}

type TuyChonDoc = Pick<TuyChon, 'query' | 'signal' | 'boQuaXuLyChung'>;

export const api = {
  get: async <T>(path: string, tc?: TuyChonDoc) => duLieu<T>(await goi('GET', path, tc)),
  getTrang: async <T>(path: string, tc?: TuyChonDoc) => (await docJson(await goi('GET', path, tc))) as TrangDuLieu<T>,
  post: async <T = void>(path: string, body?: unknown, tc?: Pick<TuyChon, 'boQuaXuLyChung'>) =>
    duLieu<T>(await goi('POST', path, { body, ...tc })),
  guiTep: async <T>(path: string, noiDung: Blob, headers: Record<string, string>) =>
    duLieu<T>(await goi('POST', path, { tep: { noiDung, headers } })),
  put: async <T = void>(path: string, body?: unknown, tc?: Pick<TuyChon, 'boQuaXuLyChung'>) =>
    duLieu<T>(await goi('PUT', path, { body, ...tc })),
  xoa: async <T = void>(path: string, tc?: Pick<TuyChon, 'body' | 'boQuaXuLyChung'>) =>
    duLieu<T>(await goi('DELETE', path, tc)),
  /** POST rồi tải tệp trả về. */
  taiTep: (path: string, tenMacDinh: string) => taiXuong('POST', path, tenMacDinh),
  /** GET rồi tải tệp trả về. */
  taiVe: (path: string, tenMacDinh: string) => taiXuong('GET', path, tenMacDinh),
};

/**
 * Tải một tệp PDF lên dạng thân thô, có phần trăm (ARCHITECTURE.md mục 17.11 điểm 10).
 * Đây là chỗ DUY NHẤT dùng XMLHttpRequest, vì fetch không cho biết tiến trình gửi. Cùng nguồn, cùng header CSRF,
 * cùng kiểu lỗi và cùng xử lý hết phiên như các lệnh gọi khác. `tenTepDaMaHoa` đã qua encodeURIComponent.
 */
export function taiTepLen<T>(
  method: 'POST' | 'PUT',
  path: string,
  tep: Blob,
  tenTepDaMaHoa: string,
  tc: { onTienDo: (phanTram: number) => void; signal: AbortSignal; headers?: Record<string, string> },
): Promise<T> {
  return new Promise<T>((xong, hong) => {
    const daHuy = () => new DOMException('Đã hủy', 'AbortError');
    if (tc.signal.aborted) return hong(daHuy());
    const x = new XMLHttpRequest();
    x.open(method, `${API_BASE}${path}`);
    x.setRequestHeader('Accept', 'application/json');
    x.setRequestHeader('Content-Type', 'application/pdf');
    x.setRequestHeader('X-Ten-Tep', tenTepDaMaHoa);
    if (csrfToken) x.setRequestHeader('X-CSRF-Token', csrfToken);
    for (const [ten, giaTri] of Object.entries(tc.headers ?? {})) x.setRequestHeader(ten, giaTri);
    x.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) tc.onTienDo((e.loaded / e.total) * 100);
    };
    const huy = () => x.abort();
    tc.signal.addEventListener('abort', huy);
    x.onloadend = () => tc.signal.removeEventListener('abort', huy);
    x.onabort = () => hong(daHuy());
    x.onerror = () => hong(new ApiError(0, 'NETWORK_ERROR', CAU_MAT_MANG));
    x.onload = async () => {
      if (x.status >= 200 && x.status < 300) {
        try {
          return xong((JSON.parse(x.responseText) as { data: T }).data);
        } catch {
          return hong(new ApiError(x.status, 'INTERNAL_ERROR', cauMacDinh(500)));
        }
      }
      let loi: ApiError;
      try {
        loi = await docLoi(new Response(x.responseText, { status: x.status }));
      } catch {
        // Mã trạng thái lạ (máy trung gian): Response không nhận. Vẫn phải báo hỏng, không để lượt tải treo.
        loi = new ApiError(x.status, 'INTERNAL_ERROR', cauMacDinh(500));
      }
      xuLyLoiChung(loi);
      hong(loi);
    };
    x.send(tep);
  });
}
