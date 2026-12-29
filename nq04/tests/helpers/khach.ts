// Một "trình duyệt" tối giản cho test: giữ cookie phiên và CSRF token, gọi API qua Supertest.
import type { Express } from 'express';
import request from 'supertest';
import type { Response, Test } from 'supertest';

export const COOKIE = 'nq04_sid';
export const KIEU_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const KIEU_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export type PhuongThuc = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface TuyChonGoi {
  body?: unknown;
  headers?: Record<string, string>;
  /** false: không gửi X-CSRF-Token; chuỗi: gửi giá trị này. Mặc định: token của phiên (với phương thức ghi). */
  csrf?: boolean | string;
  /** false: không gửi cookie phiên. Chuỗi: gửi giá trị cookie này. */
  cookie?: boolean | string;
  /** Thân thô với Content-Type tùy ý. */
  tho?: { kieu: string; noiDung: Buffer | string };
  /** Nhận thân phản hồi dạng Buffer (tệp tải về). */
  nhiPhan?: boolean;
}

/** Mọi phản hồi đi qua Khach được ghi vào đây khi bật, để quét bí mật. */
export interface BanGhi {
  phuongThuc: string;
  url: string;
  status: number;
  than: string;
  header: string;
}
let soGhi: BanGhi[] | null = null;
export function batGhiPhanHoi(): BanGhi[] {
  soGhi = [];
  return soGhi;
}
export function tatGhiPhanHoi(): void {
  soGhi = null;
}

export function dongSetCookie(res: Response): string[] {
  const tho = res.headers['set-cookie'] as unknown;
  if (!tho) return [];
  return Array.isArray(tho) ? (tho as string[]) : [String(tho)];
}

/** Dòng Set-Cookie của cookie phiên, nếu có. */
export function setCookiePhien(res: Response): string | undefined {
  return dongSetCookie(res).find((c) => c.startsWith(`${COOKIE}=`));
}

export const maLoi = (res: Response): string | undefined =>
  (res.body as { error?: { code?: string } } | undefined)?.error?.code;
export const cauLoi = (res: Response): string | undefined =>
  (res.body as { error?: { message?: string } } | undefined)?.error?.message;

export class Khach {
  token: string | null = null;
  csrf: string | null = null;

  constructor(readonly app: Express) {}

  get daDangNhap(): boolean {
    return this.token !== null;
  }

  /** Nhận cookie và CSRF token từ phản hồi đăng nhập hoặc đổi mật khẩu. */
  private nhanPhien(res: Response): void {
    const dong = setCookiePhien(res);
    if (dong) {
      const giaTri = dong.split(';')[0]!.slice(COOKIE.length + 1);
      this.token = giaTri === '' ? null : decodeURIComponent(giaTri);
    }
    const csrf = (res.body as { data?: { csrfToken?: unknown } } | undefined)?.data?.csrfToken;
    if (typeof csrf === 'string') this.csrf = csrf;
  }

  async goi(phuongThuc: PhuongThuc, url: string, tc: TuyChonGoi = {}): Promise<Response> {
    const tacNhan = request(this.app);
    let t: Test;
    switch (phuongThuc) {
      case 'GET':
        t = tacNhan.get(url);
        break;
      case 'POST':
        t = tacNhan.post(url);
        break;
      case 'PUT':
        t = tacNhan.put(url);
        break;
      case 'PATCH':
        t = tacNhan.patch(url);
        break;
      case 'DELETE':
        t = tacNhan.delete(url);
        break;
      case 'HEAD':
        t = tacNhan.head(url);
        break;
      case 'OPTIONS':
        t = tacNhan.options(url);
        break;
    }
    if (typeof tc.cookie === 'string') t = t.set('Cookie', `${COOKIE}=${tc.cookie}`);
    else if (tc.cookie !== false && this.token) t = t.set('Cookie', `${COOKIE}=${this.token}`);
    const laGhi = !['GET', 'HEAD', 'OPTIONS'].includes(phuongThuc);
    if (typeof tc.csrf === 'string') t = t.set('X-CSRF-Token', tc.csrf);
    else if (laGhi && tc.csrf !== false && this.csrf) t = t.set('X-CSRF-Token', this.csrf);
    for (const [k, v] of Object.entries(tc.headers ?? {})) t = t.set(k, v);
    if (tc.nhiPhan) t = t.responseType('blob');
    let res: Response;
    if (tc.tho) res = await t.set('Content-Type', tc.tho.kieu).send(tc.tho.noiDung);
    else if (laGhi && tc.body !== undefined) res = await t.send(tc.body as object);
    else res = await t;
    if (soGhi) {
      const than = Buffer.isBuffer(res.body) ? res.body.toString('latin1') : (res.text ?? JSON.stringify(res.body ?? ''));
      soGhi.push({ phuongThuc, url, status: res.status, than, header: JSON.stringify(res.headers) });
    }
    return res;
  }

  get(url: string, tc: TuyChonGoi = {}): Promise<Response> {
    return this.goi('GET', url, tc);
  }
  post(url: string, body?: unknown, tc: TuyChonGoi = {}): Promise<Response> {
    return this.goi('POST', url, { ...tc, ...(body === undefined ? {} : { body }) });
  }

  /** Đăng nhập qua API thật. Thành công thì giữ cookie và CSRF token. */
  async dangNhap(tenDangNhap: string, matKhau: string, headers: Record<string, string> = {}): Promise<Response> {
    const res = await this.goi('POST', '/api/auth/login', { body: { tenDangNhap, matKhau }, headers, cookie: false, csrf: false });
    if (res.status === 200) this.nhanPhien(res);
    return res;
  }

  async doiMatKhau(matKhauHienTai: string, matKhauMoi: string): Promise<Response> {
    const res = await this.post('/api/auth/change-password', { matKhauHienTai, matKhauMoi });
    if (res.status === 200) this.nhanPhien(res);
    return res;
  }

  async dangXuat(): Promise<Response> {
    const res = await this.post('/api/auth/logout');
    if (res.status === 204) {
      this.token = null;
      this.csrf = null;
    }
    return res;
  }

  /** Tải tệp Excel lên bước xem trước. */
  taiTepLen(tep: Buffer, tenTep = 'danh-sach.xlsx', tc: TuyChonGoi = {}): Promise<Response> {
    return this.goi('POST', '/api/quan-tri/nhap-danh-sach/xem-truoc', {
      tho: { kieu: KIEU_XLSX, noiDung: tep },
      ...tc,
      headers: { 'X-Ten-Tep': encodeURIComponent(tenTep), ...(tc.headers ?? {}) },
    });
  }

  /** Bản sao dùng chung phiên (một thẻ trình duyệt khác của cùng người). */
  banSao(): Khach {
    const k = new Khach(this.app);
    k.token = this.token;
    k.csrf = this.csrf;
    return k;
  }
}

/** Đăng nhập và đòi phải thành công. */
export async function vao(app: Express, tenDangNhap: string, matKhau: string): Promise<Khach> {
  const k = new Khach(app);
  const res = await k.dangNhap(tenDangNhap, matKhau);
  if (res.status !== 200) throw new Error(`Đăng nhập ${tenDangNhap} thất bại: ${res.status} ${JSON.stringify(res.body)}`);
  return k;
}
